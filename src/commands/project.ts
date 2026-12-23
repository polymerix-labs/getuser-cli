import { existsSync, lstatSync, readFileSync, readdirSync, mkdirSync, writeFileSync, renameSync } from "node:fs";
import { execSync } from "node:child_process";
import { relative, join } from "node:path";
import { homedir } from "node:os";
import { api, ApiError } from "../api.js";
import { hashConfig, readSyncState, writeSyncState } from "../syncstate.js";
import { parseDocument, stringify, isMap } from "yaml";
import { readConfig, writeRaw, FILE, localLink } from "../yaml.js";
import { flag } from "../types.js";
import { fail, warn, info, dim, say, note, hi, ok, next, banner, speak } from "../out.js";
import { readSelection, writeSelection, readFolderException, writeFolderException,
  yamlFingerprint, readIdentity, writeIdentity } from "../state.js";
import { readToken } from "../creds.js";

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

type Me = { user_id: string; orgs: { org_id: string; role?: string }[] };
type ProjectRow = { id: string; name?: string; url?: string; subpath?: string; org_id?: string };

async function currentIdentity(): Promise<Me> {
  return api("/v1/me") as Promise<Me>;
}

async function listProjects(orgId: string): Promise<ProjectRow[]> {
  const res = await api("/v1/projects") as { projects?: ProjectRow[] };
  return (res.projects ?? []).filter((p) => !p.org_id || p.org_id === orgId);
}

// An authorized read is the only proof of access — a 403/404 means this
// account cannot use the project here; anything else (outage, 429, 5xx)
// is NOT a verdict and must propagate, never trigger a fallback.
async function verifyProject(pid: string): Promise<boolean> {
  try {
    await api(`/v1/projects/${pid}/sdk`);
    return true;
  } catch (err) {
    if (err instanceof ApiError && (err.status === 403 || err.status === 404)) return false;
    throw err;
  }
}

// Cheap pre-flight probe for diagnostics: true = usable with this
// account, false = the account gets an explicit 403/404. Any other
// failure throws — an outage is never proof of inaccessibility.
export async function probeProject(pid: string): Promise<boolean> {
  return verifyProject(pid);
}

// The account's usable projects, for pickers — me + org + filtered list.
// Fatal variant for interactive paths: no org means the account cannot
// act at all, so this exits with the resume action.
export async function accountProjects(): Promise<{
  me: Me; org: { org_id: string }; projects: ProjectRow[];
}> {
  const { me, org } = await makeIdentity()();
  return { me, org, projects: await listProjects(org.org_id) };
}

// Non-fatal variant for best-effort bookkeeping: any failure (no org,
// network, 5xx) returns null — the caller simply skips the write.
export async function tryAccountProjects(): Promise<{
  me: Me; org: { org_id: string }; projects: ProjectRow[];
} | null> {
  const id = await tryIdentity();
  if (!id) return null;
  try {
    return { me: id.me, org: id.org, projects: await listProjects(id.org.org_id) };
  } catch {
    return null;
  }
}

// Raw bytes of the local file for the folder-exception fingerprint —
// null when the file cannot be read as bytes at all.
function yamlBytes(): string | null {
  try { return readFileSync(FILE, "utf8"); } catch { return null; }
}

// The account+org this session acts for — fetched lazily, once.
export function makeIdentity(): () => Promise<{ me: Me; org: { org_id: string } }> {
  let cached: Promise<{ me: Me; org: { org_id: string } }> | null = null;
  return () => {
    if (!cached) {
      cached = (async () => {
        const me = await currentIdentity();
        const org = me.orgs?.[0];
        if (!org) fail(3, "No organization is available for this account yet.");
        return { me, org };
      })();
    }
    return cached;
  };
}

// Record that THIS folder deliberately ignores its getuser.yaml in favor
// of `pid` — scoped to account, org, canonical folder and the exact file
// bytes. The file itself is never touched.
export function noteFolderException(pid: string, identity: { me: Me; org: { org_id: string } }): void {
  const bytes = yamlBytes();
  if (bytes === null) return;
  writeFolderException(process.cwd(), identity.me.user_id, identity.org.org_id, pid, yamlFingerprint(bytes));
}

// Interactive recovery for a getuser.yaml that cannot name a project:
// invalid YAML, or valid YAML without a project link. Returns the chosen
// mode; "cancel" means stop without any write.
export async function chooseYamlRecovery(
  problem: "invalid" | "unlinked" | "special",
  ask: (q: string) => Promise<string>,
  opts: { allowRepair?: boolean } = {},
): Promise<"separate" | "repair" | "cancel"> {
  const why = problem === "invalid"
    ? "I can't read it — the YAML is broken."
    : problem === "special"
      ? "it's a link or special file — I won't read or write through it."
      : "it has no project link.";
  const repair = problem === "special" || opts.allowRepair === false
    ? "" : " · [2] repair it after a backup";
  const answer = (await ask(
    `\n  ${FILE} is here but ${why} Your file hasn't been changed.\n`
    + `  ${dim(`[1] continue without linking this folder${repair} · [Enter] stop`)}`,
  )).trim();
  if (answer === "1") return "separate";
  if (answer === "2" && problem !== "special" && opts.allowRepair !== false) return "repair";
  return "cancel";
}

// Back up the exact bytes of getuser.yaml into the private CLI config
// dir, then repair it for `pid`. A readable file keeps its comments,
// rules and unknown fields — only `project` and the fresh `sdk.token`
// change (an old secret never travels). An unreadable file gets a fresh
// safe configuration instead of an approximate transformation. A failed
// backup aborts the repair before anything is written.
export function repairYamlLink(pid: string, token: string): string {
  const bytes = yamlBytes();
  if (bytes === null) fail(4, `${FILE} can't be read — I left it untouched.`);
  const dir = join(homedir(), ".config", "getuser", "backups");
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backup = join(dir, `getuser-${stamp}-${process.pid}.yaml`);
  writeFileSync(backup, bytes, { flag: "wx", mode: 0o600 });
  if (readFileSync(backup, "utf8") !== bytes) {
    fail(4, "I couldn't verify the backup — nothing was changed.");
  }
  info(`  ${dim(`previous ${FILE} backed up to ${backup}`)}`);
  let repaired: string;
  try {
    const doc = parseDocument(bytes);
    if (!isMap(doc.contents)) throw new Error("not a mapping");
    doc.setIn(["project"], pid);
    if (token) doc.setIn(["sdk", "token"], token); else doc.deleteIn(["sdk", "token"]);
    repaired = String(doc);
  } catch {
    repaired = yamlFile(pid, token);
  }
  // The file may have changed while the user answered the prompt — a
  // repair computed on stale bytes must never land. Re-read and compare
  // before the atomic rename; any drift aborts with the backup kept.
  let current: string | null = null;
  let becameSpecial = true;
  try {
    becameSpecial = lstatSync(FILE).isSymbolicLink();
    current = readFileSync(FILE, "utf8");
  } catch { /* unreadable now — treated as drift below */ }
  if (becameSpecial || current !== bytes) {
    fail(4, `${FILE} changed while I was asking — I left it untouched.`
      + ` The backup is at ${backup}.`);
  }
  const tmp = `${FILE}.${process.pid}.tmp`;
  writeFileSync(tmp, repaired, { mode: 0o600 });
  renameSync(tmp, FILE);
  return backup;
}

// A folder is "generic" when nothing identifies a product: no git
// remote, no git root, no manifest. Such folders never receive a
// getuser.yaml implicitly — the account-level selection is enough.
export function isGenericFolder(d: ReturnType<typeof detectProject>): boolean {
  if (d.repo || d.root) return false;
  return !["package.json", "Cargo.toml", "pyproject.toml", "go.mod", "Gemfile", "pubspec.yaml"]
    .some((f) => existsSync(f));
}

async function askProjectChoice(projects: ProjectRow[], ask?: (q: string) => Promise<string>): Promise<ProjectRow | null> {
  if (!projects.length) return null;
  const lines = projects.slice(0, 8).map((p, i) =>
    `  ${hi(String(i + 1).padStart(2))}  ${p.name ?? p.id}  ${dim(p.url ?? "no url")}${p.subpath ? dim(` · ${p.subpath}`) : ""}`);
  info("");
  for (const line of lines) say(line);
  const askFn = ask ?? await defaultAsk();
  const answer = (await askFn(`\n  Which project should this folder use? ${dim("[1-" + projects.length + "] · Enter to cancel")} `)).trim();
  if (!ask) (askFn as { close?: () => void }).close?.();
  const idx = Number(answer) - 1;
  if (!Number.isInteger(idx) || idx < 0 || idx >= projects.length) return null;
  return projects[idx] ?? null;
}

async function selectProject(pid: string, me: Me, orgId: string): Promise<void> {
  writeSelection(me.user_id, orgId, pid);
}

// Can this run ask the user anything? A TTY always can; a pipe can only
// when answers were scripted (GETUSER_ANSWERS). Bare pipes get a clean
// failure with the resume action — never a blocking menu, never a guess.
export function canAskUser(): boolean {
  return !!process.stdin.isTTY || (process.env.GETUSER_ANSWERS ?? "").trim() !== "";
}

// Identity for READ paths must never kill the process: a missing org or
// an unreachable /v1/me degrades to "no account context" — the caller
// then falls back to the file or fails with a resume action. Only the
// interactive pickers use the fatal makeIdentity().
export async function tryIdentity(): Promise<{ me: Me; org: { org_id: string } } | null> {
  const token = readToken();
  if (!token) return null;
  const fp = yamlFingerprint(token);
  const cached = readIdentity(fp);
  if (cached) {
    return { me: { user_id: cached.user_id, orgs: [{ org_id: cached.org_id }] },
             org: { org_id: cached.org_id } };
  }
  try {
    const me = await api("/v1/me") as Me;
    const org = me.orgs?.[0];
    if (!org) return null;
    writeIdentity(fp, me.user_id, org.org_id);
    return { me, org };
  } catch {
    return null;
  }
}

export async function needProject(
  argv: string[] = [],
  opts: { allowLink?: boolean } = {},
): Promise<{ pid: string; linked: boolean }> {
  const link = localLink();
  // A special file (symlink, fifo…) is never read through — no
  // fingerprint, no exception, no repair.
  const yamlHash = link.state === "special" ? null : (() => {
    const bytes = yamlBytes();
    return bytes === null ? null : yamlFingerprint(bytes);
  })();
  let identCache: Promise<{ me: Me; org: { org_id: string } } | null> | null = null;
  const identity = () => (identCache ??= tryIdentity());

  // A recorded "this folder ignores its yaml for project X" decision
  // outranks the file as long as the bytes are unchanged — the whole
  // point is that the stale link must not regain priority next run.
  if (link.state !== "absent" && yamlHash !== null) {
    const id = await identity();
    if (id) {
      const sel = readSelection(id.me.user_id, id.org.org_id);
      if (sel && readFolderException(process.cwd(), id.me.user_id, id.org.org_id, sel.project_id, yamlHash)
          && await verifyProject(sel.project_id)) {
        return { pid: sel.project_id, linked: false };
      }
    }
  }

  if (link.state === "invalid" || link.state === "unlinked" || link.state === "special") {
    // The file cannot name a project — the account selection still can.
    const id = await identity();
    if (id) {
      const sel = readSelection(id.me.user_id, id.org.org_id);
      if (sel && await verifyProject(sel.project_id)) return { pid: sel.project_id, linked: false };
    }
    if (!canAskUser()) {
      fail(4, `${FILE} ${link.state === "invalid" ? "is here but I can't read it"
        : link.state === "special" ? "is a link or special file"
        : "has no project link"}`
        + ` — I left it untouched. Run "getuser" interactively to choose,`
        + ` or move the file aside.`);
    }
    if (!id) fail(4, "I couldn't reach your account — run \"getuser\" to continue.");
    const ask = argv.includes("--json") ? undefined : await defaultAsk();
    const decision = await chooseYamlRecovery(link.state, ask ?? (async () => ""), { allowRepair: false });
    if (decision === "cancel") {
      fail(4, `${FILE} left untouched — run "getuser" to repair it or keep working without a link.`);
    }
    const projects = await listProjects(id.org.org_id);
    const picked = await askProjectChoice(projects, ask);
    if (!picked) fail(4, "No project selected — run \"getuser\" to choose one.");
    await selectProject(picked.id, id.me, id.org.org_id);
    // A special file gets no exception — its target could change under
    // us, so the choice stays account-level only.
    if (link.state !== "special") noteFolderException(picked.id, id);
    return { pid: picked.id, linked: false };
  }

  const linkedPid = link.state === "linked" ? link.project : null;
  if (linkedPid && await verifyProject(linkedPid)) {
    return { pid: linkedPid, linked: true };
  }

  // A real repository folder with no file: only the bare walkthrough may
  // create the link — and it does so BEFORE the account selection,
  // because the folder's own repo is the stronger identity here.
  if (!linkedPid && opts.allowLink) {
    const d = detectProject();
    if (d.repo || flag(argv, "--url")) {
      const { linkUnlinkedFolder } = await import("./onboard.js");
      const pid = await linkUnlinkedFolder(argv);
      // null = the user stopped at the identity prompt — fall through
      // to the account selection instead of failing outright.
      if (pid) return { pid, linked: false };
    }
  }

  const id = await identity();
  if (id) {
    const sel = readSelection(id.me.user_id, id.org.org_id);
    if (sel && await verifyProject(sel.project_id)) {
      if (linkedPid) noteFolderException(sel.project_id, id);
      return { pid: sel.project_id, linked: false };
    }
  }

  // Nothing usable yet. Listing projects is itself a request — a bare
  // pipe with no way to answer fails BEFORE it, with the resume action.
  if (!canAskUser()) {
    fail(4, linkedPid
      ? `This folder is linked to ${linkedPid} but that project isn't accessible here`
        + " — run \"getuser\" to choose what this folder should use."
      : "No project is linked or selected — run \"getuser\" to choose one.");
  }
  if (!id) fail(4, "I couldn't reach your account — run \"getuser\" to choose a project.");
  const projects = await listProjects(id.org.org_id);
  const ask = argv.includes("--json") ? undefined : await defaultAsk();
  const picked = await askProjectChoice(projects, ask);
  if (!picked) {
    fail(4, "No usable project is linked or selected — run \"getuser\" to choose one.");
  }
  await selectProject(picked.id, id.me, id.org.org_id);
  if (link.state !== "absent") noteFolderException(picked.id, id);
  return { pid: picked.id, linked: false };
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
