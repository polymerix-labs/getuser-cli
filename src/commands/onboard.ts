import { createInterface } from "node:readline/promises";
import { api, ApiError } from "../api.js";
import { readToken } from "../creds.js";
import { FILE, localLink, writeExclusive } from "../yaml.js";
import {
  isJson, printJson, info, fail, head, say, speak, note, next, banner,
  bold, dim, hi, ok, warn, spinner, step,
} from "../out.js";
import { flag, host, openUrl, sleep } from "../types.js";
import { ensureAuth } from "./session.js";
import { detectProject, normalizeRepo, sanitizeUrl, syncConfig, reportSync, yamlFile,
  chooseYamlRecovery, repairYamlLink, isGenericFolder,
  probeProject, tryAccountProjects, tryIdentity, canAskUser } from "./project.js";
import { collectLocalSources } from "../sources.js";
import { discover } from "./discover.js";
import { writeSelection, writeFolderException, yamlFingerprint } from "../state.js";
import { readFileSync } from "node:fs";
import { spinnerFrame } from "../live/footer.js";

// SWE-53 — `getuser` is the single entrypoint. The flow itself lives
// server-side (onboarding_flows): this file renders the current step and
// posts its outcome back. A crash, a second machine, an old CLI — the
// next `getuser` resumes at exactly the right step; the server is the
// only authority on ordering.

export type Flow = {
  step: string; next: string | null; done: boolean;
  context: Record<string, unknown>; console_url: string;
  flow_id?: string; org_id?: string | null;
};

type Channel = {
  id: string; label: string; status: string;
  connect: { type: string };
  capabilities: { can_discover?: boolean; discovers_publicly?: boolean };
};

// Questions go through one seam. TTY → readline; non-TTY (CI, pipes,
// tests) → scripted answers from GETUSER_ANSWERS, or "" — required
// answers left empty stop the flow with resume instructions instead of
// blocking a pipeline.
async function makeAsk(): Promise<(q: string) => Promise<string>> {
  if (!process.stdin.isTTY) {
    const lines = (process.env.GETUSER_ANSWERS ?? "").split("\n");
    return async (q: string) => { process.stderr.write(q + "\n"); return lines.shift() ?? ""; };
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const ask = async (q: string) => rl.question(q);
  return Object.assign(ask, { close: () => rl.close() });
}

async function advance(step: string, context: Record<string, unknown>): Promise<Flow> {
  try {
    return await api("/v1/onboarding/advance", {
      method: "POST", body: { step, context },
    }) as Flow;
  } catch (err) {
    // The server rejected a jump — resync on its truth, never on ours.
    if (err instanceof ApiError && err.code === "invalid_advance") {
      return await api("/v1/onboarding") as Flow;
    }
    throw err;
  }
}

// SWE-93 — errors stay distinct: 401 re-auth, outage, and "no flow"
// must never collapse into one silent null. The server always returns
// a flow for a signed-in user, so a thrown error means something real
// went wrong and the top-level handler classifies it.
export async function getFlow(): Promise<Flow> {
  return await api("/v1/onboarding") as Flow;
}

// Monorepo scope: this folder or the whole repo. Enter confirms on a
// TTY; a pipeline needs an explicit scripted answer — never guessed.
async function pickScope(d: ReturnType<typeof detectProject>,
                         ask: (q: string) => Promise<string>): Promise<string | null> {
  if (!d.subpath) return "";
  const root = d.root ? ` (repo root ${d.root})` : "";
  const a = (await ask(
    `\n  This looks like a sub-project inside a bigger repo${root} — link ${hi(d.subpath)} only, or the whole repo? ${dim("[Enter/y] this folder · [r] whole repo · [s]top")} `,
  )).trim().toLowerCase();
  if (a === "r" || a === "root") return "";
  if ((a === "" && process.stdin.isTTY) || ["y", "yes", "sub", "this"].includes(a)) return d.subpath;
  note("Nothing sent — run `getuser` and I resume at this question.");
  return null;
}

// Which repository does THIS folder point to — --url override, the
// detected remote, or a pasted URL when there is no remote. Running
// `getuser` inside the project folder IS the consent: the remote links
// without a confirmation round-trip. Shared by onboarding and the
// done-flow relink: identity is always resolved for the folder under
// our feet, never inherited from a stored flow (SWE-93).
async function pickIdentity(
  d: ReturnType<typeof detectProject>, argv: string[],
  ask: (q: string) => Promise<string>,
): Promise<{ url: string; subpath: string } | null> {
  let url = flag(argv, "--url") ?? (d.repo || undefined);
  if (!url) {
    say(`${warn("No Git remote.")} Paste the repository or product URL and press Enter.`);
    say(dim("Press Enter without a URL to stop and resume later."));
    const animate = process.stdin.isTTY && process.stderr.isTTY && !process.env.CI
      && !process.env.GETUSER_NO_MOTION && !process.env.NO_COLOR && !process.argv.includes("--json");
    let tick = 0;
    const timer = animate ? setInterval(() => {
      process.stderr.write(`\r  ${spinnerFrame(++tick)} URL: `);
    }, 120) : undefined;
    const stop = () => {
      if (timer) clearInterval(timer);
    };
    if (timer) process.stdin.once("data", stop);
    try {
      url = (await ask(`  ${timer ? spinnerFrame(0) : ">"} URL: `)).trim();
    } finally {
      stop();
      process.stdin.removeListener("data", stop);
    }
    if (!url) {
      note("Nothing to identify yet — run `getuser` inside your project (or with --url) and I resume from here.");
      return null;
    }
  }
  // Credentials never travel — the consented URL is sanitised before it
  // is displayed or posted, wherever it came from (SWE-93).
  const cleanUrl = sanitizeUrl(url);
  if (cleanUrl !== url) note("I stripped the credentials out of that URL — they never leave this machine.");
  // The monorepo scope only exists relative to THIS folder's git repo —
  // a pasted URL pointing elsewhere carries no subpath.
  const folderRepo = d.repo ? normalizeRepo(d.repo) : "";
  const subpath = folderRepo && normalizeRepo(cleanUrl) === folderRepo
    ? await pickScope(d, ask)
    : "";
  if (subpath === null) return null;
  return { url: cleanUrl, subpath };
}

async function repoStep(flow: Flow, argv: string[], ask: (q: string) => Promise<string>): Promise<Flow> {
  const d = detectProject();
  head("Let me look around", "this stays on your machine");
  const generic = isGenericFolder(d);
  await speak(generic
    ? "This folder doesn't look like a project — no git remote, no manifest."
      + " Tell me what you're building and I'll find its home."
    : `You're shipping ${bold(d.name)} — ${d.kind}${d.stack.length ? ` built on ${d.stack.join(" and ")}` : ""}.`
      + (d.description ? `\n"${d.description}" — good, a pitch is half the battle.` : ""));

  // Diagnose getuser.yaml BEFORE asking for a URL — a broken link must
  // surface now, not after the user does the work. The file is only
  // ever read here; every write stays behind an explicit choice.
  const link = localLink();
  let presetMode: "separate" | "repair" | null = null;
  let presetProject: ProjectRow | null = null;
  if (link.state === "invalid" || link.state === "unlinked" || link.state === "special") {
    const decision = await chooseYamlRecovery(link.state, ask);
    if (decision === "cancel") return flow;
    presetMode = decision;
  } else if (link.state === "linked") {
    // One cheap probe: an explicit denial means the link cannot stand.
    // Anything inconclusive (outage, 5xx) is NOT a verdict — the URL
    // step proceeds and projectStep's resolve stays authoritative.
    let denied = false;
    try { denied = !(await probeProject(link.project)); }
    catch { /* unknown — let the resolve decide later */ }
    if (denied) {
      const acc = await tryAccountProjects();
      if (acc) {
        const choice = await offerLinkChoice(ask, link.project,
          `This folder is linked to ${hi(link.project)} but that project isn't accessible here.`,
          async () => acc);
        if (choice.kind === "picked") {
          presetMode = "separate";
          presetProject = choice.project;
        } else if (choice.kind === "cancel") {
          return flow;
        }
        // keep/unavailable → proceed; projectStep handles the conflict.
      }
    }
  }

  // A project already picked in the diagnostic carries its URL — asking
  // for it again would be a pointless round-trip.
  const picked = presetProject?.url
    ? { url: sanitizeUrl(presetProject.url), subpath: presetProject.subpath ?? "" }
    : await pickIdentity(d, argv, ask);
  if (!picked) return flow;
  await speak(`${host(picked.url)}${d.readme ? ` and ${d.readme}` : ""} — that is all I need to work out who this is for.`, { delay: 8 });
  return advance("repo_identified", {
    repo_url: picked.url,
    // A generic folder's name is never a product name — derive it from
    // the consented URL instead of sending "projects" or "Desktop".
    name: generic ? (nameFromUrl(picked.url) || d.name) : d.name,
    subpath: picked.subpath,
    ...(presetMode ? { link_mode: presetMode } : {}),
    ...(presetProject ? { project_id: presetProject.id } : {}),
  });
}

type Ask = (q: string) => Promise<string>;
type ProjectRow = { id: string; name?: string; url?: string; subpath?: string };

// A generic folder has no product identity — the name sent to resolve
// comes from the consented URL (repo or host), never from folder names
// like "projects" or "Desktop".
function nameFromUrl(url: string): string {
  try {
    const u = new URL(url.includes("://") ? url : `https://${url}`);
    const seg = u.pathname.split("/").filter(Boolean).pop();
    const base = (seg ?? u.hostname).replace(/\.git$/, "")
      .replace(/[-_]+/g, " ").trim();
    return base || u.hostname;
  } catch {
    return "";
  }
}

// The three-way answer to "the folder's link cannot stand": pick another
// accessible project (continue without touching the file), keep the link
// and let the server decide, or stop. `unavailable` means the account's
// project list could not be read — callers fall back to the safe refusal.
type LinkChoice = { kind: "picked"; project: ProjectRow } | { kind: "keep" } | { kind: "cancel" } | { kind: "unavailable" };

async function offerLinkChoice(
  ask: Ask, excludeId: string | null, intro: string,
  loadIds: () => Promise<{ me: { user_id: string }; org: { org_id: string }; projects: ProjectRow[] }>,
): Promise<LinkChoice> {
  // A bare pipe with no scripted answers cannot answer the picker —
  // don't even spend the project-list request; the caller stops cleanly.
  if (!canAskUser()) return { kind: "cancel" };
  let ids: Awaited<ReturnType<typeof loadIds>>;
  try {
    ids = await loadIds();
  } catch {
    return { kind: "unavailable" };
  }
  const choices = ids.projects.filter((p) => p.id !== excludeId).slice(0, 6);
  const list = choices.map((p, i) => `  ${i + 1}. ${p.name ?? p.id}  ${dim(p.url ?? "")}`).join("\n");
  const answer = (await ask(
    `\n  ${intro}\n  ${dim("Your file is unchanged. What should I do?")}\n`
    + (list ? `${list}\n` : "")
    + `  ${dim("[Enter] stop · [number] use a different project · [k]eep the link")}`,
  )).trim().toLowerCase();
  if (answer === "k" || answer === "keep") return { kind: "keep" };
  const idx = Number(answer) - 1;
  if (Number.isInteger(idx) && idx >= 0 && idx < choices.length) {
    return { kind: "picked", project: choices[idx]! };
  }
  return { kind: "cancel" };
}

async function projectStep(flow: Flow, ask: Ask): Promise<Flow> {
  const d = detectProject();
  const link = localLink();
  const mode = String(flow.context.link_mode ?? "");
  const preset = String(flow.context.project_id ?? "");

  // getuser.yaml that cannot name a project gets a decision BEFORE any
  // project request — continue separately, repair after backup, or stop.
  const yamlIssue = link.state === "invalid" || link.state === "unlinked" || link.state === "special";
  let effectiveMode = mode;
  if (yamlIssue && !effectiveMode) {
    effectiveMode = await chooseYamlRecovery(link.state, ask);
    if (effectiveMode === "cancel") {
      fail(4, `${FILE} is here but ${link.state === "invalid" ? "I can't read it"
        : link.state === "special" ? "it's a link or special file"
        : "it has no project link"}`
        + " — I left it untouched. Run getuser interactively to choose, or move the file aside.");
    }
  }

  let idsCache: { me: { user_id: string }; org: { org_id: string }; projects: ProjectRow[] } | null = null;
  const loadIds = async () => {
    if (!idsCache) {
      const acc = await tryAccountProjects();
      if (!acc) throw new Error("account context unavailable");
      idsCache = acc;
    }
    return idsCache;
  };

  const ctxUrl = sanitizeUrl(String(flow.context.repo_url ?? ""));
  const ctxSubpath = String(flow.context.subpath ?? "");
  const folderUrl = d.repo ? sanitizeUrl(d.repo) : null;
  const linkedPid = link.state === "linked" ? link.project : null;
  const separate = effectiveMode === "separate";

  const yamlHash = link.state === "special" ? null : (() => {
    try { return yamlFingerprint(readFileSync(FILE, "utf8")); } catch { return null; }
  })();
  const finishSeparate = async (pid: string, url: string, subpath: string): Promise<Flow> => {
    let ids: Awaited<ReturnType<typeof loadIds>>;
    try {
      ids = await loadIds();
    } catch {
      fail(4, "I couldn't reach your account to record the project choice"
        + " — nothing was written. Run getuser again.");
    }
    writeSelection(ids.me.user_id, ids.org.org_id, pid);
    if (yamlHash !== null) {
      writeFolderException(process.cwd(), ids.me.user_id, ids.org.org_id, pid, yamlHash);
    }
    return advance("project_resolved", { project_id: pid, repo_url: url, subpath });
  };

  // A project explicitly picked before the URL step wins: the folder
  // stays unlinked, the file untouched, no second resolve needed.
  if (preset && mode === "separate") {
    return finishSeparate(preset, String(flow.context.repo_url ?? ""),
      String(flow.context.subpath ?? ""));
  }

  // SWE-93 — this step can run in a DIFFERENT folder than the one that
  // collected repo_url. When the folder's own repo disagrees with the
  // flow, or the folder sits in a different sub-project of the same
  // repo, the choice is asked — never inherited from the flow.
  let url = ctxUrl;
  let subpath = ctxSubpath;
  if (folderUrl && normalizeRepo(folderUrl) !== normalizeRepo(ctxUrl)) {
    const a = (await ask(
      `\n  This folder's repo is ${hi(host(folderUrl))} but setup collected ${hi(host(ctxUrl))} — which should this folder link? ${dim("[Enter/y] setup repo · [f] this folder's repo · [s]top")} `,
    )).trim().toLowerCase();
    if (a === "f" || a === "folder" || a === "this") {
      url = folderUrl;
      const scope = await pickScope(d, ask);
      if (scope === null) return flow;
      subpath = scope;
    } else if (!(a === "" && process.stdin.isTTY) && !["y", "yes", "setup"].includes(a)) {
      note("Nothing sent — run `getuser` and I resume at this question.");
      return flow;
    }
  } else if (ctxSubpath
      && d.subpath !== ctxSubpath
      && !d.subpath.startsWith(ctxSubpath + "/")) {
    // Same repo but this folder is NOT inside the sub-project the flow
    // linked (it moved, or sits at the repo root) — re-ask the scope
    // instead of silently reusing a stale subpath. A whole-repo link
    // (ctxSubpath "") matches every folder of the repo.
    const scope = await pickScope(d, ask);
    if (scope === null) return flow;
    subpath = scope;
  }

  const name = isGenericFolder(d) ? (nameFromUrl(url) || d.name) : d.name;
  const resolveBody: Record<string, unknown> = { name, url, subpath };
  // The old link travels only while it still governs — an explicit
  // separate/repair choice omits it on purpose, never by accident.
  if (linkedPid && !separate && effectiveMode !== "repair") {
    resolveBody.linked_project_id = linkedPid;
  }

  let res: { project_id: string; name?: string; url?: string; resolved: boolean; sdk?: { token?: string } };
  try {
    res = await api("/v1/projects/resolve", {
      method: "POST", body: resolveBody,
    }) as typeof res;
  } catch (err) {
    if (err instanceof ApiError && err.code === "project_conflict") {
      const resolvedTo = (err.body as { detail?: { project_id?: string } }).detail?.project_id;
      const choice = await offerLinkChoice(ask, linkedPid, linkedPid
        ? `This folder is linked to ${hi(linkedPid)} but that project isn't accessible here.`
          + `${resolvedTo ? ` The URL resolves to ${hi(resolvedTo)}.` : ""}`
        : "This folder's configuration cannot stand — pick the project to work with.",
        loadIds);
      if (choice.kind === "picked") return finishSeparate(choice.project.id, url, subpath);
      if (choice.kind === "keep") {
        try {
          res = await api("/v1/projects/resolve", {
            method: "POST",
            body: { ...resolveBody,
              ...(linkedPid ? { linked_project_id: linkedPid } : {}) },
          }) as typeof res;
        } catch (err2) {
          if (err2 instanceof ApiError && err2.code === "project_conflict") {
            note("The linked project still conflicts — nothing was written.");
            return flow;
          }
          throw err2;
        }
      } else {
        if (choice.kind === "unavailable") {
          fail(4, `This folder is already linked to ${linkedPid ?? "another project"}`
            + `${resolvedTo ? ` — this repo resolves to ${resolvedTo}` : ""}.`
            + ` I left ${FILE} untouched.`);
        }
        note("Stopped — run `getuser` again to resume.");
        // A scripted session (tests, CI) stops cleanly; a bare pipe gets
        // the explicit refusal code the contract expects.
        if (process.env.GETUSER_ANSWERS === undefined) {
          fail(4, "The project conflict is unresolved — nothing was written.");
        }
        return flow;
      }
    } else {
      throw err;
    }
  }

  if (separate) {
    // The file stays byte-identical; the choice lives in the private
    // per-account state and is honored by every later command.
    return finishSeparate(res.project_id, url, subpath);
  }

  if (linkedPid && res.project_id !== linkedPid) {
    // The URL resolved to a different project than the link — the same
    // explicit choice applies: keep the link, work separately, or stop.
    const choice = await offerLinkChoice(ask, linkedPid,
      `This folder is linked to ${hi(linkedPid)} but this URL resolves to ${hi(res.project_id)}.`,
      loadIds);
    if (choice.kind === "picked") return finishSeparate(choice.project.id, url, subpath);
    if (choice.kind === "keep") {
      return advance("project_resolved", {
        project_id: linkedPid, repo_url: ctxUrl, subpath: ctxSubpath,
      });
    }
    if (choice.kind === "unavailable") {
      fail(4, `This folder is already linked to ${linkedPid} — I left ${FILE} untouched.`
        + ` Edit the project id yourself if you really mean to switch.`);
    }
    note("Stopped — run `getuser` again to resume.");
    if (process.env.GETUSER_ANSWERS === undefined) {
      fail(4, "The project link conflict is unresolved — nothing was written.");
    }
    return flow;
  }

  if (effectiveMode === "repair" && link.state !== "special") {
    // Repair = backup the exact bytes, then a fresh safe file for the
    // resolved project — rules, comments and keys never cross products.
    repairYamlLink(res.project_id, res.sdk?.token ?? "");
    await step(`${FILE} repaired`, "the previous file is backed up privately");
    if (!res.resolved) reportSync(await syncConfig(res.project_id, url || undefined, ask));
    return advance("project_resolved", { project_id: res.project_id, repo_url: url, subpath });
  }

  if (linkedPid) {
    // res.project_id === linkedPid here — a different resolution was
    // handled by the choice above, never silently.
    await step(`Already linked — ${FILE} points to ${res.project_id}`);
  } else if (isGenericFolder(d)) {
    // A generic folder (no git, no manifest) never receives a file —
    // the account-level selection is the record.
    let ids: Awaited<ReturnType<typeof loadIds>>;
    try {
      ids = await loadIds();
    } catch {
      fail(4, "I couldn't reach your account to record the project choice"
        + " — nothing was written. Run getuser again.");
    }
    writeSelection(ids.me.user_id, ids.org.org_id, res.project_id);
    await step(`Project connected — ${res.project_id}`, "nothing was added to this folder");
  } else {
    try {
      writeExclusive(yamlFile(res.project_id, res.sdk?.token ?? ""));
    } catch {
      fail(4, `${FILE} appeared while I was resolving — I left it untouched.`
        + ` Check the file, then run getuser again.`);
    }
    await step(`${FILE} written`, res.resolved
      ? "linked to the project that already exists for this repo — never a duplicate"
      : "your distribution rules, in Git with your code");
    try {
      const id = await tryIdentity();
      if (id) writeSelection(id.me.user_id, id.org.org_id, res.project_id);
    } catch { /* the yaml is the record here — selection is best-effort */ }
  }
  if (!res.resolved) reportSync(await syncConfig(res.project_id, url || undefined, ask));
  return advance("project_resolved", { project_id: res.project_id, repo_url: url, subpath });
}

type ProductRead = { status: string; pending_refresh?: boolean };

const MAX_ANALYSIS_ATTEMPTS = 3;

async function getProduct(pid: string): Promise<ProductRead> {
  return api(`/v1/projects/${pid}/product`) as Promise<ProductRead>;
}

// The folder under our feet may be uploaded ONLY when it is the exact
// scope the project was resolved on — same remote, same subpath — and
// the session is interactive. Pipes, CI and a --url pointing at a
// different repo never move local bytes.
function localScopeDir(flow: Flow): string | null {
  if (!process.stdin.isTTY || process.env.GETUSER_NO_LOCAL_SOURCES) return null;
  const d = detectProject();
  const repoUrl = String(flow.context.repo_url ?? "");
  if (!repoUrl || !d.repo) return null;
  if (normalizeRepo(d.repo).toLowerCase() !== repoUrl.toLowerCase()) return null;
  const subpath = String(flow.context.subpath ?? d.subpath ?? "");
  if (d.root) return subpath ? `${d.root}/${subpath}` : d.root;
  return subpath === (d.subpath || "") ? process.cwd() : null;
}

// Automatic filtered upload — no manifest, no question: launching
// `getuser` in this folder already authorized the analysis, and the
// exclusions are stated as it happens. The API re-verifies everything.
async function sendLocalSources(pid: string, dir: string): Promise<boolean> {
  const collected = collectLocalSources(dir);
  if (!collected.files.length) return false;
  say(dim(`Sending ${collected.files.length} selected project file(s) to Getuser for the analysis: docs, code and config only; secrets and binaries stay on this machine.`));
  try {
    await api(`/v1/projects/${pid}/sources`, {
      method: "POST", body: { files: collected.files },
    });
    return true;
  } catch (e) {
    note(`Local sources were refused: ${e instanceof ApiError ? e.message : "the analysis needs a readable remote instead."}`);
    return false;
  }
}

// One analysis drive shared by the profile and verify steps: wait out
// work already queued, then demand — remote read first when the repo
// is reachable from the server, the filtered local upload when it is
// not or it durably failed. A transient "failed" with a queued retry
// means keep waiting, never re-demand.
async function analyzeUntilSettled(
  pid: string, flow: Flow,
): Promise<"ready" | "running" | "failed"> {
  const ANALYSIS_PHASE_MS = Number(process.env.GETUSER_ANALYSIS_WAIT_MS ?? 90_000);
  const poll = async (ms: number): Promise<"ready" | "running" | "failed"> => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const p = await getProduct(pid);
      if (p.status === "ready") return "ready";
      if (p.status === "failed" && !p.pending_refresh) return "failed";
      await sleep(Math.min(1500, Math.max(0, end - Date.now())));
    }
    return "running";
  };

  const first = await getProduct(pid);
  if (first.status === "ready") return "ready";

  // Work already queued — join it, never stack a second demand.
  if (first.pending_refresh) {
    const joined = await poll(ANALYSIS_PHASE_MS);
    if (joined !== "failed") return joined;
  }

  if (String(flow.context.repo_url ?? "").includes("github.com")) {
    if (!first.pending_refresh) {
      await api(`/v1/projects/${pid}/snapshot`, { method: "POST" })
        .catch(() => undefined);
    }
    const state = await poll(ANALYSIS_PHASE_MS);
    if (state !== "failed") return state;
  }

  const dir = localScopeDir(flow);
  if (dir !== null) {
    const uploaded = await sendLocalSources(pid, dir);
    if (uploaded) return poll(ANALYSIS_PHASE_MS);
  }
  return "failed";
}

async function profileStep(flow: Flow): Promise<Flow> {
  const pid = String(flow.context.project_id);
  const attempts = Number(flow.context.analysis_attempts ?? 0);
  // Bounded: after MAX failed drives a rerun writes nothing — the
  // same blind demand is never fired on every launch.
  if (attempts >= MAX_ANALYSIS_ATTEMPTS) {
    note("The product analysis keeps failing. Check that the repository is readable or contact support.");
    return flow;
  }
  const spin = spinner("Analyzing your product");
  const state = await analyzeUntilSettled(pid, flow);
  spin.stop();
  if (state === "ready") {
    await step("Product understood");
    return advance("profile_ready", { profile_status: "ready" });
  }
  const next = attempts + 1;
  if (state === "running") {
    note("The analysis is still running. `getuser` picks it up right here.");
    return flow;
  }
  note("The analysis did not finish. `getuser` resumes right here.");
  return advance("project_resolved", { analysis_attempts: next });
}

async function verifyStep(flow: Flow, ask: (q: string) => Promise<string>): Promise<Flow> {
  const pid = String(flow.context.project_id);
  let p = await api(`/v1/projects/${pid}/product`) as {
    status: string; tagline?: string; product_type?: string;
    capabilities?: { claim: string; status?: string; source?: string }[];
    limitations?: { claim: string }[]; audiences?: (string | { segment: string })[];
    unknowns?: unknown[]; sources?: unknown[];
  };
  // SWE-94 — nothing is confirmed before the profile actually landed:
  // an empty or failed read stops here and the flow resumes later.
  // Flows parked here before the local-upload fix recover through the
  // same drive — never a blind remote retry that ignores the upload.
  if (p.status !== "ready") {
    const attempts = Number(flow.context.analysis_attempts ?? 0);
    if (attempts < MAX_ANALYSIS_ATTEMPTS) {
      const spin = spinner("Analyzing your product");
      const state = await analyzeUntilSettled(pid, flow);
      spin.stop();
      if (state === "ready") {
        const fresh = await api(`/v1/projects/${pid}/product`) as typeof p;
        if (fresh.status === "ready") p = fresh;
        else return flow;
      } else {
        if (state === "running") {
          note("Still analyzing your product. `getuser` resumes right here.");
          return flow;
        }
        note("The analysis did not finish. `getuser` resumes right here.");
        return advance("profile_ready",
          { analysis_attempts: attempts + 1 });
      }
    } else {
      note("The product analysis keeps failing. Check that the repository is readable or contact support.");
      return flow;
    }
  }
  info("");
  head("What I understood");
  if (p.tagline) say(`"${p.tagline}"`);
  for (const c of (p.capabilities ?? []).slice(0, 4)) {
    say(`${ok("●")} ${c.claim}${c.source ? dim(` — ${c.source}`) : ""}`);
  }
  for (const l of (p.limitations ?? []).slice(0, 2)) {
    say(`${warn("▲")} ${l.claim}`);
  }
  if (p.unknowns?.length) {
    say(dim(`${p.unknowns.length} thing${p.unknowns.length > 1 ? "s" : ""} I couldn't source yet — corrections land as overlays, never silent edits.`));
  }
  const audiences = (p.audiences ?? []).map((a) => typeof a === "string" ? a : a?.segment).filter(Boolean);
  if (audiences.length) say(dim(`for ${audiences.slice(0, 3).join(", ")}`));
  info("");
  const productUrl = `${flow.console_url}/app/projects/${pid}/product`;
  const a = (await ask(
    `  Looks right? ${dim("[Y]es · [e]dit · [l]earn more · Enter to stop")} `,
  )).trim().toLowerCase();
  if (a === "l" || a === "learn") {
    openUrl(productUrl);
    note("Correct it in the console — `getuser` resumes at this question.");
    return flow;
  }
  if (a === "e" || a === "edit") {
    openUrl(productUrl);
    note(`Correct it in the console (${productUrl}) — \`getuser\` resumes here.`);
    return flow;
  }
  if (a !== "y" && a !== "yes") {
    note("Stopped — run `getuser` and I resume at this question.");
    return flow;
  }
  return advance("profile_verified", { verified: true });
}

async function explainStep(flow: Flow): Promise<Flow> {
  const pid = String(flow.context.project_id);
  const [channels, conns] = await Promise.all([
    api("/v1/channels") as Promise<{ channels: Channel[] }>,
    api(`/v1/connections?project=${pid}`) as Promise<{ connections: { provider: string }[] }>,
  ]);
  const connected = new Set(conns.connections.map((c) => c.provider));
  const discoverable = channels.channels.filter(
    (c) => c.status === "ready" && c.capabilities.can_discover);
  const queried = discoverable.filter((c) => c.capabilities.discovers_publicly || connected.has(c.id));
  const skipped = discoverable.filter((c) => c.capabilities.discovers_publicly === false && !connected.has(c.id));
  info("");
  head("How I find your users");
  await speak(
    (queried.length ? `I can search ${queried.map((c) => c.label).join(", ")}.`
      : "I look for public discussions about the problems your product solves.")
    + (skipped.length
      ? ` ${bold(String(skipped.length))} more unlock once connected — people ask for products like yours there too.`
      : "")
    + `\n${dim("Connecting never means publishing — every post waits for your explicit yes.")}`);
  return advance("discovery_explained", {
    queried: queried.length, skipped: skipped.map((c) => c.id),
  });
}

async function channelsStep(flow: Flow, ask: (q: string) => Promise<string>): Promise<Flow> {
  const pid = String(flow.context.project_id);
  // Channel connection is optional — Enter opens the console, s skips.
  // Non-interactive runs skip on empty: a pipeline must never open a browser.
  const a = (await ask(
    `\n  Connect a channel now in the console? ${dim("[Enter] open · [s]kip — you can always connect later")} `,
  )).trim().toLowerCase();
  const wantsOpen = a === "o" || a === "open" || (!a && !!process.stdin.isTTY);
  if (!wantsOpen) {
    return advance("channels_done", { channels: "skipped" });
  }
  openUrl(`${flow.console_url}?onboarding=${pid}`);
  const spin = spinner("Waiting in the console — connect, or press Ctrl-C to skip");
  const deadline = Date.now() + 180_000;
  let state = "pending";
  try {
    while (Date.now() < deadline) {
      const ob = await api(`/v1/projects/${pid}/onboarding`) as { state: string };
      state = ob.state;
      if (["connected", "completed", "skipped", "abandoned"].includes(state)) break;
      await sleep(2000);
    }
  } finally {
    spin.stop();
  }
  const outcome = state === "connected" || state === "completed" ? "connected" : "skipped";
  await step(outcome === "connected" ? "Channel connected" : "Skipped for now");
  return advance("channels_done", { channels: outcome });
}

async function firstScanStep(flow: Flow, argv: string[]): Promise<Flow> {
  const pid = String(flow.context.project_id);
  // SWE-94 — the intent is keyed flow+project+step and recorded
  // server-side: a retry after a lost ACK replays to the SAME run_id,
  // never a second scan. State is per identity+project, not per terminal.
  const intent = `${flow.flow_id ?? "flow"}:${pid}:first_discovery`;
  const scan = await api(`/v1/projects/${pid}/discovery/scan`, {
    method: "POST", body: { intent },
  }) as { run_id?: string };
  const next = await advance("first_discovery",
    { run_id: scan.run_id ?? null, scan_intent: intent });
  return watchFirstScan(next, argv);
}

// Resumable on its own: the scan already runs server-side, so a crash or
// Ctrl-C during the live watch must never trigger a second one (SWE-92).
async function watchFirstScan(flow: Flow, argv: string[]): Promise<Flow> {
  if (process.stdin.isTTY && !isJson(argv)) {
    // SWE-94 — q / Ctrl-C inside the live view RETURNS here so the flow
    // still advances to done; quitting must not kill the process before
    // the ACK (the scan itself continues server-side either way).
    await discover(["--live"], { returnOnQuit: true });
  }
  return flow.done ? flow : advance("done", {});
}

// SWE-93 — a finished flow is NOT a link. A folder without getuser.yaml
// resolves its OWN identity (detected remote, pasted URL or --url) before
// anything is written; the project_id of a previous flow is never
// copied — the server's resolve decides the real identity.
export async function linkUnlinkedFolder(argv: string[]): Promise<string | null> {
  const ask = await makeAsk();
  try {
    const d = detectProject();
    const picked = await pickIdentity(d, argv, ask);
    if (!picked) return null;
    const res = await api("/v1/projects/resolve", {
      method: "POST",
      body: { name: isGenericFolder(d) ? (nameFromUrl(picked.url) || d.name) : d.name,
              url: picked.url, subpath: picked.subpath },
    }) as { project_id: string; resolved: boolean; sdk?: { token?: string } };
    if (isGenericFolder(d)) {
      // A generic folder never receives a file — the resolved project
      // becomes the account-level selection instead.
      const id = await tryIdentity();
      if (id) writeSelection(id.me.user_id, id.org.org_id, res.project_id);
      info(`  ${dim(`project ${res.project_id} selected — nothing was added to this folder`)}\n`);
      return res.project_id;
    }
    try {
      writeExclusive(yamlFile(res.project_id, res.sdk?.token ?? ""));
    } catch {
      fail(4, `${FILE} appeared while I was resolving — I left it untouched.`
        + ` Check the file, then run getuser again.`);
    }
    if (!res.resolved) reportSync(await syncConfig(res.project_id, picked.url, ask));
    info(`  ${dim(`linked ${FILE} to ${res.project_id}`)}\n`);
    return res.project_id;
  } finally {
    (ask as { close?: () => void }).close?.();
  }
}

// Drive the flow from wherever the server left off. Each case handles
// ONE step and returns the fresh flow; an unanswered prompt returns the
// flow unchanged so the caller stops — `getuser` resumes later.
export async function runFlow(flow: Flow, argv: string[]): Promise<void> {
  const ask = await makeAsk();
  try {
    let current = flow;
    while (!current.done) {
      const before = current.step;
      // The live view owns raw input; readline must not echo its shortcuts.
      if (before === "channels_done" || before === "first_discovery") {
        (ask as { close?: () => void }).close?.();
      }
      switch (current.step) {
        case "signed_in": current = await repoStep(current, argv, ask); break;
        case "repo_identified": current = await projectStep(current, ask); break;
        case "project_resolved": current = await profileStep(current); break;
        case "profile_ready": current = await verifyStep(current, ask); break;
        case "profile_verified": current = await explainStep(current); break;
        case "discovery_explained": current = await channelsStep(current, ask); break;
        case "channels_done": current = await firstScanStep(current, argv); break;
        case "first_discovery": current = await watchFirstScan(current, argv); break;
        default: fail(5, `Unknown onboarding step ${current.step} — the service and this CLI disagree; upgrade getuser.`);
      }
      // Unchanged step = a prompt was left unanswered — stop here;
      // `getuser` resumes from this exact step later. A 409 resync can
      // also move us backward; the loop re-dispatches on the new step.
      if (!current.done && current.step === before) return;
    }
    if (current.done) {
      info("");
      await speak(`${ok("✓")} You're set. I keep listening between your sessions — answers land in your inbox.`);
      info("");
      next([["getuser inbox", "what deserves your attention"],
            ["getuser", "your daily brief"]]);
      info("");
    }
  } finally {
    (ask as { close?: () => void }).close?.();
  }
}

export async function onboard(argv: string[]): Promise<void> {
  banner();
  info("");
  await speak(
    "Find your first users from your terminal. Run `getuser` again to resume setup.");
  info("");
  await ensureAuth();
  const flow = await api("/v1/onboarding") as Flow;
  if (isJson(argv)) return printJson(flow);
  if (flow.done) {
    // Signed-in second machine: the flow is done but this folder may
    // not be linked yet — relink and show the daily view.
    const { guide } = await import("./guide.js");
    return guide(argv);
  }
  return runFlow(flow, argv);
}
