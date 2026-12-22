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
import { detectProject, normalizeRepo, sanitizeUrl, syncConfig, reportSync, yamlFile } from "./project.js";
import { collectLocalSources } from "../sources.js";
import { discover } from "./discover.js";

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
  capabilities: { can_discover?: boolean };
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
    url = (await ask(
      `\n  ${warn("No git remote.")} Paste the repository or product URL (or Enter to stop — run getuser again later): `))
      .trim();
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
  await speak(
    `You're shipping ${bold(d.name)} — ${d.kind}${d.stack.length ? ` built on ${d.stack.join(" and ")}` : ""}.`
    + (d.description ? `\n"${d.description}" — good, a pitch is half the battle.` : ""));
  const picked = await pickIdentity(d, argv, ask);
  if (!picked) return flow;
  await speak(`${host(picked.url)}${d.readme ? ` and ${d.readme}` : ""} — that is all I need to work out who this is for.`, { delay: 8 });
  return advance("repo_identified", { repo_url: picked.url, name: d.name, subpath: picked.subpath });
}

type Ask = (q: string) => Promise<string>;

async function projectStep(flow: Flow, ask: Ask): Promise<Flow> {
  const d = detectProject();

  // SWE-93 — inspect the file BEFORE anything goes remote. An unreadable
  // or project-less getuser.yaml stops here with zero requests; a linked
  // folder is sent up front so the server can never create a duplicate
  // identity underneath it. Bytes, comments and the SDK key stay the
  // user's — exclusive create, never an overwrite.
  const link = localLink();
  if (link.state === "invalid") {
    fail(4, `${FILE} is here but I can't read it — I left every byte untouched.`
      + ` Fix the YAML or move the file aside, then run getuser again.`);
  }
  if (link.state === "unlinked") {
    fail(4, `${FILE} already exists here without a project link — I left it untouched.`
      + ` Move it aside or add the project id yourself, then run getuser again.`);
  }

  const ctxUrl = sanitizeUrl(String(flow.context.repo_url ?? ""));
  const ctxSubpath = String(flow.context.subpath ?? "");
  const folderUrl = d.repo ? sanitizeUrl(d.repo) : null;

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

  const name = d.name;
  let res: { project_id: string; name?: string; url?: string; resolved: boolean; sdk?: { token?: string } };
  try {
    res = await api("/v1/projects/resolve", {
      method: "POST",
      body: {
        name, url, subpath,
        ...(link.state === "linked" ? { linked_project_id: link.project } : {}),
      },
    }) as typeof res;
  } catch (err) {
    if (err instanceof ApiError && err.code === "project_conflict") {
      const resolvedTo = (err.body as { detail?: { project_id?: string } }).detail?.project_id;
      fail(4, `This folder is already linked to ${link.state === "linked" ? link.project : "another project"}`
        + `${resolvedTo ? ` — this repo resolves to ${resolvedTo}` : ""}. I left ${FILE} untouched.`
        + ` Edit the project id yourself if you really mean to switch.`);
    }
    throw err;
  }
  if (link.state === "linked") {
    // Server guarantees linked resolves only ever return the linked
    // project — defend anyway if they ever disagree.
    if (res.project_id !== link.project) {
      fail(4, `This folder is already linked to ${link.project} — I left ${FILE} untouched.`
        + ` Edit the project id yourself if you really mean to switch.`);
    }
    await step(`Already linked — ${FILE} points to ${res.project_id}`);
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
  }
  if (!res.resolved) reportSync(await syncConfig(res.project_id, url || undefined, ask));
  // Keep the flow's identity in step with what was actually linked, so
  // a later resume in THIS folder never re-derives a stale answer.
  return advance("project_resolved", { project_id: res.project_id, repo_url: url, subpath });
}

// Local evidence collection — offered when the server cannot read the
// repo (no GitHub remote, other forge, private repo with no App), and
// once more as the remedy when a remote read produced nothing. The
// manifest is shown BEFORE consent; the default is no.
async function offerLocalSources(
  pid: string, ask: Ask,
): Promise<boolean> {
  const collected = collectLocalSources(process.cwd());
  if (!collected.files.length) {
    note("I found no readable source files in this folder.");
    return false;
  }
  const kb = Math.max(1, Math.round(collected.bytes / 1024));
  head("Read this folder", "only these files leave your machine, only for the analysis");
  for (const f of collected.files.slice(0, 15)) say(dim(`  ${f.path}`));
  if (collected.files.length > 15) {
    say(dim(`  … and ${collected.files.length - 15} more`));
  }
  if (collected.skippedSecrets) {
    say(dim(`  ${collected.skippedSecrets} file(s) skipped — they looked sensitive`));
  }
  const a = (await ask(
    `\n  Send ${collected.files.length} file(s), ~${kb} KB, to Getuser for the product analysis? ${dim("[y]es · Enter/[n]o")} `,
  )).trim().toLowerCase();
  if (a !== "y" && a !== "yes") {
    note("Nothing sent — the analysis needs the repository or these files. `getuser` resumes here.");
    return false;
  }
  await api(`/v1/projects/${pid}/sources`, {
    method: "POST", body: { files: collected.files },
  });
  await step(`${collected.files.length} file(s) sent for analysis`);
  return true;
}

async function profileStep(flow: Flow, ask: Ask): Promise<Flow> {
  const pid = String(flow.context.project_id);
  const repoUrl = String(flow.context.repo_url ?? "");
  const serverCanRead = repoUrl.includes("github.com");
  let status = "none";

  if (!serverCanRead) {
    // No readable remote — the folder itself is the evidence, and the
    // upload already queues the analysis on those exact bytes.
    const sent = await offerLocalSources(pid, ask);
    if (!sent) void api(`/v1/projects/${pid}/snapshot`, { method: "POST" }).catch(() => undefined);
  } else {
    void api(`/v1/projects/${pid}/snapshot`, { method: "POST" }).catch(() => undefined);
  }

  const spin = spinner("Reading the product — source, README, manifests");
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const p = await api(`/v1/projects/${pid}/product`) as { status: string };
    status = p.status;
    if (status === "ready" || status === "failed") break;
    await sleep(1500);
  }
  spin.stop();

  if ((status === "failed" || status === "absent") && serverCanRead) {
    // Private repo with no App connected, or an unreachable remote —
    // the folder under our feet is still readable, with consent.
    const sent = await offerLocalSources(pid, ask);
    if (sent) {
      const spin2 = spinner("Reading the product — the files you approved");
      const deadline2 = Date.now() + 60_000;
      while (Date.now() < deadline2) {
        const p = await api(`/v1/projects/${pid}/product`) as { status: string };
        status = p.status;
        if (status === "ready" || status === "failed") break;
        await sleep(1500);
      }
      spin2.stop();
    }
  }

  if (status === "ready") await step("Product understood");
  else note("I'm still reading — the profile fills in as it lands.");
  return advance("profile_ready", { profile_status: status });
}

async function verifyStep(flow: Flow, ask: (q: string) => Promise<string>): Promise<Flow> {
  const pid = String(flow.context.project_id);
  const p = await api(`/v1/projects/${pid}/product`) as {
    status: string; tagline?: string; product_type?: string;
    capabilities?: { claim: string; status?: string; source?: string }[];
    limitations?: { claim: string }[]; audiences?: { segment: string }[];
    unknowns?: unknown[]; sources?: unknown[];
  };
  // SWE-94 — nothing is confirmed before the profile actually landed:
  // an empty or failed read stops here and the flow resumes later.
  if (p.status !== "ready") {
    if (p.status === "failed") {
      // A failed refresh gets one fresh demand — the server dedupes it
      // while pending, so reruns never stack snapshots (SWE-94).
      void api(`/v1/projects/${pid}/snapshot`, { method: "POST" }).catch(() => undefined);
      say(dim("The last profile refresh failed — I queued a new one; run `getuser` again shortly."));
    } else {
      say(dim("Still reading your product — run `getuser` again once the profile lands."));
    }
    return flow;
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
  if (p.audiences?.length) {
    say(dim(`for ${p.audiences.slice(0, 3).map((a) => a.segment).join(", ")}`));
  }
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
  const queried = discoverable.filter(
    (c) => c.connect.type === "none" || connected.has(c.id));
  const skipped = discoverable.filter(
    (c) => c.connect.type !== "none" && !connected.has(c.id));
  info("");
  head("How I find your users");
  await speak(
    `I listen on ${bold(String(queried.length))} networks already — ${queried.slice(0, 5).map((c) => c.label).join(", ")}${queried.length > 5 ? "…" : ""}.`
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
      body: { name: d.name, url: picked.url, subpath: picked.subpath },
    }) as { project_id: string; resolved: boolean; sdk?: { token?: string } };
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
      switch (current.step) {
        case "signed_in": current = await repoStep(current, argv, ask); break;
        case "repo_identified": current = await projectStep(current, ask); break;
        case "project_resolved": current = await profileStep(current, ask); break;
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
