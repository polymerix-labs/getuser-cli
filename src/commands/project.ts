import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { relative } from "node:path";
import { api, ApiError } from "../api.js";
import { hashConfig, readSyncState, writeSyncState } from "../syncstate.js";
import { stringify } from "yaml";
import { readConfig, projectId, writeRaw, FILE } from "../yaml.js";
import { fail, warn, info, dim } from "../out.js";

// Reading the project on disk: repository, stack, and the local config file.

const STACKS: [string, string][] = [
  ["next", "Next.js"], ["nuxt", "Nuxt"], ["@remix-run/react", "Remix"], ["astro", "Astro"],
  ["svelte", "Svelte"], ["vue", "Vue"], ["react-native", "React Native"], ["expo", "Expo"],
  ["react", "React"], ["electron", "Electron"], ["fastify", "Fastify"], ["express", "Express"],
  ["hono", "Hono"], ["typescript", "TypeScript"],
];

export function gitRemote(): string | undefined {
  try {
    const raw = execSync("git remote get-url origin", { stdio: ["pipe", "pipe", "pipe"] }).toString().trim()
      .replace(/^git@github\.com:/, "https://github.com/").replace(/\.git$/, "");
    // Never carry embedded credentials — a private remote like
    // https://user:token@host/repo must not leak into display or API (SWE-92).
    try {
      const u = new URL(raw);
      u.username = "";
      u.password = "";
      return u.toString().replace(/\/$/, "");
    } catch { return raw; }
  } catch { return undefined; }
}

// SWE-93 — the git root and where this folder sits inside it. In a
// monorepo the user must choose: this sub-project or the whole repo.
export function gitRoot(): string | undefined {
  try {
    return execSync("git rev-parse --show-toplevel", { stdio: ["pipe", "pipe", "pipe"] })
      .toString().trim() || undefined;
  } catch { return undefined; }
}

// Strip embedded credentials from ANY url before it is displayed or
// transmitted — pasted URLs and --url flags count too, not just remotes.
// Handles http(s) and ssh:// forms; bare host/path carries none.
export function sanitizeUrl(url: string): string {
  try {
    const u = new URL(url);
    u.username = "";
    u.password = "";
    return u.toString().replace(/\/$/, "");
  } catch {
    // scp-style git@host:path or host/path — no userinfo possible.
    return url.replace(/^(\w+:\/\/)[^/\s]*@/, "$1");
  }
}

// SWE-93 — same-repo comparison for "is this folder the repo the flow
// collected?": host/path, case-insensitive, .git and trailing slash
// ignored — mirrors domain/onboarding.normalize_repo_url.
export function normalizeRepo(url: string | null | undefined): string {
  let u = (url ?? "").trim().toLowerCase();
  if (!u) return "";
  if (u.startsWith("git@")) u = u.slice(4).replace(":", "/");
  for (const scheme of ["https://", "http://", "ssh://", "git://"]) {
    if (u.startsWith(scheme)) { u = u.slice(scheme.length); break; }
  }
  const at = u.indexOf("@");
  const slash = u.indexOf("/");
  if (at !== -1 && (slash === -1 || at < slash)) u = u.slice(at + 1);
  if (u.startsWith("www.")) u = u.slice(4);
  u = u.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return u.endsWith(".git") ? u.slice(0, -4) : u;
}

export function detectProject(): {
  name: string; kind: string; description?: string; stack: string[];
  repo?: string; readme?: string; root?: string; subpath: string;
} {
  const pkg = existsSync("package.json") ? JSON.parse(readFileSync("package.json", "utf8")) : null;
  const deps = { ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) };
  const other = [["Cargo.toml", "Rust crate"], ["pyproject.toml", "Python project"], ["go.mod", "Go module"],
    ["Gemfile", "Ruby project"], ["pubspec.yaml", "Flutter app"]].find(([f]) => existsSync(f));
  const root = gitRoot();
  const subpath = root ? relative(root, process.cwd()) : "";
  return {
    name: pkg?.name ?? process.cwd().split("/").pop() ?? "app",
    kind: pkg ? (pkg.bin ? "a command-line tool" : "a Node package")
      : other ? `a ${other[1].toLowerCase()}` : "a project with no manifest — I am going by the folder name",
    description: pkg?.description,
    stack: STACKS.filter(([dep]) => dep in deps).map(([, label]) => label),
    repo: gitRemote(),
    readme: readdirSync(".").find((f) => /^readme(\.md|\.mdx|\.rst|\.txt)?$/i.test(f)),
    root,
    subpath: subpath === "." ? "" : subpath,
  };
}

// getuser.yaml is the source of truth: compare before pushing — never
// a blind rewrite (SWE-72). The SDK key never travels: it stays in the
// local file for the SDK's own use.
export type ConfigSync =
  | "synced"     // local file and accepted remote revision are identical
  | "pushed"     // local changes accepted as a new revision
  | "conflict"   // remote moved under us — surfaced, nothing overwritten
  | "adopted"    // user chose to keep the remote — local file rewritten
  | "reconciled" // user saw the diff and pushed local over it, consented
  | "invalid"    // local rules rejected — last safe config kept remotely
  | "denied"     // read access refused
  | "absent";    // no local file — nothing to sync

const SENSITIVE = /^(sdk|sdk_key|api_key|token|secret|password)$/i;
const clean = (cfg: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(cfg).filter(([k]) => !SENSITIVE.test(k)));

// Per-key diff for conflict resolution — values are rule values only:
// sensitive keys were already stripped before this ever runs.
function diffRules(local: Record<string, unknown>,
                   remote: Record<string, unknown>): { key: string; local: unknown; remote: unknown }[] {
  return [...new Set([...Object.keys(local), ...Object.keys(remote)])].sort()
    .filter((k) => JSON.stringify(local[k]) !== JSON.stringify(remote[k]))
    .map((key) => ({ key, local: local[key], remote: remote[key] }));
}

// Answers come through one seam: the caller's ask (onboard shares its
// readline), else a self-contained TTY readline, else scripted
// GETUSER_ANSWERS lines — no answer means cancel: a pipeline never
// resolves a conflict implicitly.
async function defaultAsk(): Promise<(q: string) => Promise<string>> {
  if (process.stdin.isTTY) {
    const { createInterface } = await import("node:readline/promises");
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    return Object.assign((q: string) => rl.question(q), { close: () => rl.close() });
  }
  const lines = (process.env.GETUSER_ANSWERS ?? "").split("\n");
  return async (q: string) => { process.stderr.write(q + "\n"); return lines.shift() ?? ""; };
}

// The resolution contract (SWE-72): show the redacted diff, offer
// keep-remote / reconcile-mine / cancel. Consent is on the version just
// shown — a reconcile pushes with the displayed remote revision as base,
// so a remote that moved again still comes back a conflict.
async function resolveConflict(
  pid: string, repoUrl: string | undefined,
  localRules: Record<string, unknown>, remoteRules: Record<string, unknown>,
  remoteRevision: number, ask?: (q: string) => Promise<string>,
): Promise<ConfigSync> {
  const diff = diffRules(localRules, remoteRules);
  info(warn(`  ⚠ ${FILE} diverged from the accepted remote configuration (revision ${remoteRevision}):`));
  for (const d of diff) {
    const l = d.local === undefined ? dim("(absent)") : JSON.stringify(d.local);
    const r = d.remote === undefined ? dim("(absent)") : JSON.stringify(d.remote);
    info(`      ${d.key}: ${dim("local")} ${l}  ${dim("→ remote")} ${r}`);
  }
  const askFn = ask ?? await defaultAsk();
  const answer = (await askFn(
    `    ${dim("[k]eep remote · [r]econcile mine over it · [Enter] keep both, decide later")} `,
  )).trim().toLowerCase();
  if (!ask) (askFn as { close?: () => void }).close?.();

  if (answer === "k" || answer === "keep") {
    // Adopt the remote rules: rewrite the file keeping only the project
    // link and the local-only sdk token, then reconcile the base.
    const cfg = readConfig() ?? {};
    const next: Record<string, unknown> = { project: cfg.project };
    if (cfg.sdk) next.sdk = cfg.sdk;
    Object.assign(next, remoteRules);
    writeRaw(stringify(next));
    writeSyncState(pid, { revision: remoteRevision, hash: hashConfig(remoteRules) });
    info(`  ${dim("kept the remote rules — local file updated to match.")}`);
    return "adopted";
  }
  if (answer === "r" || answer === "reconcile") {
    try {
      const body: Record<string, unknown> = {
        config: { ...localRules, ...(repoUrl ? { repository: repoUrl } : {}) },
        base_revision: remoteRevision,
      };
      if (repoUrl) body.repository = repoUrl;
      const res = await api(`/v1/projects/${pid}/config`, {
        method: "POST", body,
      }) as { revision?: number };
      writeSyncState(pid, { revision: res.revision ?? remoteRevision + 1, hash: hashConfig(localRules) });
      info(`  ${dim(`reconciled — local rules accepted as revision ${res.revision ?? remoteRevision + 1}.`)}`);
      return "reconciled";
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        info(warn("  ⚠ the remote moved again — nothing written. Run getuser to see the fresh diff."));
        return "conflict";
      }
      if (err instanceof ApiError && err.status === 422) return "invalid";
      throw err;
    }
  }
  info(`  ${dim("nothing written — the remote config stays in effect until you reconcile.")}`);
  return "conflict";
}

export async function syncConfig(
  pid: string, repository?: string,
  ask?: (q: string) => Promise<string>,
): Promise<ConfigSync> {
  if (!existsSync(FILE)) return "absent";
  let config: Record<string, unknown>;
  try {
    const { sdk: _sdk, ...rest } = readConfig() ?? {};
    config = rest;
  } catch {
    return "invalid"; // malformed YAML — the last safe config stays
  }

  // Only transmit the URL the user consented to during onboarding.
  const repoUrl = repository;

  // 1. Fetch the accepted remote revision — to compare, never to rebase
  // silently: the base of a push is what the user reconciled with.
  let remote: { config?: Record<string, unknown>; revision?: number };
  try {
    remote = await api(`/v1/projects/${pid}/config`) as typeof remote;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 403 || err.status === 401)) return "denied";
    throw err;
  }
  const strip = (cfg: Record<string, unknown>) => {
    const out = { ...cfg };
    // The repository key is owned by onboarding consent, not by rule
    // edits: it never makes the pair diverge on its own.
    delete out.repository;
    return out;
  };
  const localRules = strip(clean(config as Record<string, unknown>));
  const remoteRules = strip(clean(remote.config ?? {}));
  const localHash = hashConfig(localRules);
  const state = readSyncState(pid);

  // 2. Identical rules — nothing to write, unless the consented
  // repository URL never made it: consent is part of the sync contract.
  const remoteRepo = (remote.config ?? {}).repository;
  const repoPending = repoUrl && remoteRepo !== repoUrl;
  if (JSON.stringify(remoteRules) === JSON.stringify(localRules) && !repoPending) {
    writeSyncState(pid, { revision: remote.revision ?? 0, hash: localHash });
    return "synced";
  }

  // 3. Divergence we cannot silently absorb: either the remote moved
  // while local rules sat untouched, or there is NO reconciled base at
  // all (fresh HOME) and the remote is non-empty — an implicit push
  // would overwrite rules nobody here consented to lose. Surface the
  // diff and let the user resolve: keep remote / reconcile / cancel.
  const remoteRev = remote.revision ?? 0;
  const rulesDiffer = JSON.stringify(remoteRules) !== JSON.stringify(localRules);
  const noBase = !state && Object.keys(remoteRules).length > 0;
  const remoteMoved = !!state && state.hash === localHash && state.revision !== remoteRev;
  if (rulesDiffer && !repoPending && (remoteMoved || noBase)) {
    return resolveConflict(pid, repoUrl, localRules, remoteRules,
      remoteRev, ask);
  }

  // 4. Push with the RECONCILED revision as base — a remote that moved
  // under us comes back as a 409 and nothing is overwritten. With no
  // reconciliation evidence (fresh setup), the honest base is the
  // revision we just compared against.
  const base = state?.revision ?? remote.revision ?? 0;
  try {
    const body: Record<string, unknown> = {
      config: { ...localRules, ...(repoUrl ? { repository: repoUrl } : {}) },
      base_revision: base,
    };
    if (repoUrl) body.repository = repoUrl;
    const res = await api(`/v1/projects/${pid}/config`, {
      method: "POST", body,
    }) as { revision?: number };
    writeSyncState(pid, { revision: res.revision ?? base + 1, hash: localHash });
    return "pushed";
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      // The remote moved between our GET and POST — re-read it and put
      // the fresh diff + resolution choices in front of the user.
      try {
        const fresh = await api(`/v1/projects/${pid}/config`) as typeof remote;
        const freshRules = strip(clean(fresh.config ?? {}));
        return await resolveConflict(pid, repoUrl, localRules, freshRules,
          fresh.revision ?? base + 1, ask);
      } catch (e) {
        if (e instanceof ApiError && (e.status === 403 || e.status === 401)) return "denied";
        return "conflict";
      }
    }
    if (err instanceof ApiError && err.status === 422) return "invalid";
    throw err;
  }
}

export function needProject(): string {
  const pid = existsSync(FILE) ? projectId() : null;
  if (!pid) fail(2, `No ${FILE} in this folder — run "getuser" inside your project.`);
  return pid;
}

export const yamlFile = (pid: string, token: string): string => `# getuser.yaml — how Getuser distributes this product.
# Written on the first getuser run. Every value is a default; change
# it and the agent follows on its next discovery scan.

# Your project. Safe to commit.
project: ${pid}

# Publishable key for the tracking SDK. It is designed to ship in client
# code and can only send anonymous events. Unused until you install the SDK
# (getuser sdk) — the agent asks for it when it needs measurements.
sdk:
  token: ${token}

distribution:
  budget:
    # Spending ceiling for paid channels, in EUR. 0 = free channels only:
    # the agent cannot commit money until you raise this AND add credits.
    monthly: 0
  # true = spread an intervention over up to 3 channels and measure which converts.
  test: false
  # Publish at a chosen time instead of right after you approve:
  # schedule:
  #   at: 2030-01-15T09:00:00Z

# Manual review is the default. Setting distribution.approval to auto
# allows eligible zero-cost actions to publish without a confirmation.

# What you already did by hand (written by the init interview). The agent
# records prior channels separately from account access. Add history
# inside the existing distribution block, not as a second distribution key.
#   history:
#     - provider: devto
#       url: https://dev.to/you/your-first-post
`;


// Surface a sync outcome the user must see — conflicts and rejections
// are facts they act on, never silent states (SWE-72). Quiet states
// (synced, pushed, absent) stay out of the way.
export function reportSync(state: ConfigSync): void {
  if (state === "conflict") {
    info(warn(`  ⚠ ${FILE} diverged from the accepted remote configuration — `
      + "someone else changed the rules. Nothing was overwritten. "
      + "Review the remote config in the console, reconcile, and run again."));
  } else if (state === "invalid") {
    info(warn(`  ⚠ ${FILE} carries an invalid rule — the last safe `
      + "configuration is still in effect. Run \"getuser validate\"."));
  } else if (state === "denied") {
    info(warn("  ⚠ configuration read access denied — sync skipped."));
  }
}
