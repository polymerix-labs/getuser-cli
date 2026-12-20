import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { api, ApiError } from "../api.js";
import { readToken } from "../creds.js";
import { FILE, projectId, writeRaw } from "../yaml.js";
import {
  isJson, printJson, info, fail, head, say, speak, note, next, banner,
  bold, dim, hi, ok, warn, spinner, step,
} from "../out.js";
import { flag, host, openUrl, sleep } from "../types.js";
import { ensureAuth } from "./session.js";
import { detectProject, syncConfig, reportSync, yamlFile } from "./project.js";
import { discover } from "./discover.js";

// SWE-53 — `getuser` is the single entrypoint. The flow itself lives
// server-side (onboarding_flows): this file renders the current step and
// posts its outcome back. A crash, a second machine, an old CLI — the
// next `getuser` resumes at exactly the right step; the server is the
// only authority on ordering.

export type Flow = {
  step: string; next: string | null; done: boolean;
  context: Record<string, unknown>; console_url: string;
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

export async function getFlow(): Promise<Flow | null> {
  try {
    return await api("/v1/onboarding") as Flow;
  } catch {
    return null;
  }
}

async function repoStep(flow: Flow, argv: string[], ask: (q: string) => Promise<string>): Promise<Flow> {
  const d = detectProject();
  head("Let me look around", "this stays on your machine");
  await speak(
    `You're shipping ${bold(d.name)} — ${d.kind}${d.stack.length ? ` built on ${d.stack.join(" and ")}` : ""}.`
    + (d.description ? `\n"${d.description}" — good, a pitch is half the battle.` : ""));
  // Nothing leaves this machine without consent: a detected git remote is
  // confirmed before it is transmitted — SWE-71.
  let url = flag(argv, "--url");
  if (!url && d.repo) {
    const a = (await ask(
      `\n  I'll link ${hi(host(d.repo))} to your account. ${dim("[Enter] confirm · paste another URL · [s]top")} `,
    )).trim();
    if (/^https?:\/\//i.test(a)) url = a;
    else if (!a && process.stdin.isTTY) url = d.repo;
    else {
      note("Nothing sent — run `getuser` and I resume at this question.");
      return flow;
    }
  }
  if (!url) {
    url = (await ask(
      `\n  ${warn("No git remote.")} Paste the repository or product URL (or Enter to stop — run getuser again later): `))
      .trim();
    if (!url) {
      note("Nothing to identify yet — run `getuser` inside your project (or with --url) and I resume from here.");
      return flow;
    }
  }
  await speak(`${host(url)}${d.readme ? ` and ${d.readme}` : ""} — that is all I need to work out who this is for.`, { delay: 8 });
  return advance("repo_identified", { repo_url: url, name: d.name });
}

async function projectStep(flow: Flow): Promise<Flow> {
  const url = String(flow.context.repo_url ?? "");
  const name = String(flow.context.name ?? detectProject().name);
  const res = await api("/v1/projects/resolve", {
    method: "POST", body: { name, url },
  }) as { project_id: string; name?: string; url?: string; resolved: boolean; sdk?: { token?: string } };
  if (existsSync(FILE) && projectId() === res.project_id) {
    await step(`Already linked — ${FILE} points to ${res.project_id}`);
  } else if (existsSync(FILE)) {
    // SWE-92 — never overwrite an existing file: not when it links another
    // project, and not when it holds hand-written rules without a project
    // key yet. Bytes, comments and the SDK key are the user's.
    fail(4, projectId()
      ? `This folder is already linked to ${projectId()} — I left ${FILE} untouched.`
        + ` Edit the project id yourself if you really mean to switch.`
      : `${FILE} already exists here without a project link — I left it untouched.`
        + ` Move it aside or add the project id yourself, then run getuser again.`);
  } else {
    writeRaw(yamlFile(res.project_id, res.sdk?.token ?? ""));
    await step(`${FILE} written`, res.resolved
      ? "linked to the project that already exists for this repo — never a duplicate"
      : "your distribution rules, in Git with your code");
  }
  if (!res.resolved) reportSync(await syncConfig(res.project_id, url || undefined));
  return advance("project_resolved", { project_id: res.project_id });
}

async function profileStep(flow: Flow): Promise<Flow> {
  const pid = String(flow.context.project_id);
  void api(`/v1/projects/${pid}/snapshot`, { method: "POST" }).catch(() => undefined);
  const spin = spinner("Reading the product — source, README, manifests");
  let status = "none";
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const p = await api(`/v1/projects/${pid}/product`) as { status: string };
    status = p.status;
    if (status === "ready" || status === "failed") break;
    await sleep(1500);
  }
  spin.stop();
  if (status === "ready") await step("Product understood");
  else note("I'm still reading — the profile fills in as it lands.");
  return advance("profile_ready", { profile_status: status });
}

async function verifyStep(flow: Flow, ask: (q: string) => Promise<string>): Promise<Flow> {
  const pid = String(flow.context.project_id);
  const p = await api(`/v1/projects/${pid}/product`) as {
    status: string; tagline?: string; product_type?: string;
    capabilities?: { claim: string }[]; audiences?: { segment: string }[];
  };
  info("");
  head("What I understood");
  if (p.status === "ready") {
    if (p.tagline) say(`"${p.tagline}"`);
    for (const c of (p.capabilities ?? []).slice(0, 4)) say(`${ok("●")} ${c.claim}`);
    if (p.audiences?.length) {
      say(dim(`for ${p.audiences.slice(0, 3).map((a) => a.segment).join(", ")}`));
    }
  } else {
    say(dim("Profile not ready yet — nothing to verify for now."));
  }
  info("");
  const a = (await ask(`  Looks right? ${dim("[Y]es · [e]dit · Enter to stop")} `)).trim().toLowerCase();
  if (a === "e" || a === "edit") {
    note(`Correct it in the console (${flow.console_url}) — CLI correction is temporarily unavailable in this version. \`getuser\` resumes here.`);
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
  const scan = await api(`/v1/projects/${pid}/discovery/scan`, { method: "POST" }) as { run_id?: string };
  const next = await advance("first_discovery", { run_id: scan.run_id ?? null });
  return watchFirstScan(next, argv);
}

// Resumable on its own: the scan already runs server-side, so a crash or
// Ctrl-C during the live watch must never trigger a second one (SWE-92).
async function watchFirstScan(flow: Flow, argv: string[]): Promise<Flow> {
  if (process.stdin.isTTY && !isJson(argv)) {
    await discover(["--live"]);
  }
  return flow.done ? flow : advance("done", {});
}

// A finished flow knows a project — but nothing proves THIS folder is that
// project. Linking requires an explicit yes; automation must opt in with a
// scripted answer, never silently inherit the previous project (SWE-92).
export async function confirmRelink(pid: string): Promise<boolean> {
  const q = `\n  A previous setup finished for ${hi(pid)} — link THIS folder to it? ${dim("[y]es · [Enter/n]o")} `;
  if (!process.stdin.isTTY) {
    const lines = (process.env.GETUSER_ANSWERS ?? "").split("\n");
    const a = (lines.shift() ?? "").trim().toLowerCase();
    process.stderr.write(q + "\n");
    if (!["y", "yes"].includes(a)) {
      note(`Nothing written — run getuser --url <repo-or-site> to link this folder explicitly, or run getuser interactively to confirm.`);
      return false;
    }
    return true;
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const a = (await rl.question(q)).trim().toLowerCase();
  rl.close();
  return ["y", "yes"].includes(a);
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
        case "repo_identified": current = await projectStep(current); break;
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
    "Find your first users without leaving your terminal. One browser "
    + "sign-in, then I set everything up — you can leave at any point, "
    + "`getuser` resumes exactly where we stopped.");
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
