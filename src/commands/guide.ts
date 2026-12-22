import { api, ApiError } from "../api.js";
import { readToken } from "../creds.js";
import { localLink, FILE } from "../yaml.js";
import { isJson, printJson, info, say, speak, note, next, banner, dim, bold, fail } from "../out.js";
import type { Run } from "../types.js";

// Bare `getuser` — where things stand and what to do next.
// The continuous experience: inbox items, drafted interventions waiting
// for a yes, live runs — no plan anywhere.

type Inbox = { items: { kind: string; title: string; read?: boolean }[]; count: number; empty: boolean };
type Actions = { actions: { id: string; type: string; channel?: string }[] };
type TodayTask = { id?: string; title?: string; status?: string; kind?: string;
                   source_ref?: { type?: string; id?: string } | null };
type Engines = { discover?: unknown; product?: unknown; learn?: unknown };
type Brief = {
  first_brief: boolean; window_since: string | null; snapshot_at: string;
  budget_minutes: number; total_minutes: number;
  window: { kind: string; title: string; channel?: string }[];
  tasks: { id: string; title: string; type?: string; channel?: string;
           est_minutes: number; priority?: string;
           source_ref?: { type?: string; id?: string } | null }[];
  open_tasks?: number;
  empty_day: boolean;
};


// Bare `getuser` accepts exactly two flags. Everything else is a usage
// error before authentication, onboarding, browser opening or any HTTP
// request — an unknown option must never become a product launch (SWE-91).
export function validateBareArgs(argv: string[]): void {
  let url: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") continue;
    if (a === "--url") {
      if (url !== undefined) fail(2, "usage: getuser [--json] [--url <http(s)-url>] — duplicate --url.");
      const value = argv[i + 1];
      if (!value || value.startsWith("-")) {
        fail(2, "usage: getuser [--json] [--url <http(s)-url>] — --url requires a valid URL.");
      }
      try {
        const parsed = new URL(value);
        if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) throw new Error("bad protocol");
      } catch {
        fail(2, `usage: getuser [--json] [--url <http(s)-url>] — "${value}" is not a valid http(s) URL.`);
      }
      url = value;
      i++;
      continue;
    }
    if (a.startsWith("-")) {
      fail(2, `unknown option ${a} — bare getuser accepts only --json and --url <http(s)-url>.`);
    }
    fail(2, `unexpected argument ${a} — usage: getuser [--json] [--url <http(s)-url>].`);
  }
}

function validBrief(b: Brief | null): b is Brief {
  return !!b && Array.isArray(b.window) && Array.isArray(b.tasks)
    && typeof b.budget_minutes === "number" && typeof b.total_minutes === "number";
}

export async function guide(argv: string[]): Promise<void> {
  // SWE-53 — `getuser` is the single entrypoint: no token → onboarding,
  // unfinished flow → resume at the server's step, done but unlinked
  // folder → re-link and continue to the daily view.
  if (!readToken()) {
    const { onboard } = await import("./onboard.js");
    return onboard(argv);
  }
  const { getFlow, runFlow } = await import("./onboard.js");
  // SWE-93 — getFlow throws on 401/outage/etc; those stay distinct and
  // are classified by the top-level handler, never mistaken for no flow.
  let flow: Awaited<ReturnType<typeof getFlow>>;
  try {
    flow = await getFlow();
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      // The stored token died since the last run — sign in inside THIS
      // invocation instead of ending on "run getuser again". onboard()
      // runs ensureAuth → device login → the server-owned flow resumes
      // from its confirmed state; a second 401 still exits via index.ts.
      const { clearToken } = await import("../creds.js");
      clearToken();
      const { onboard } = await import("./onboard.js");
      return onboard(argv);
    }
    throw err;
  }
  if (!flow.done) return runFlow(flow, argv);
  const link = localLink();
  if (link.state === "invalid") {
    fail(4, `${FILE} is here but I can't read it — I left every byte untouched.`
      + ` Fix the YAML or move the file aside, then run getuser again.`);
  }
  if (link.state === "unlinked") {
    fail(4, `${FILE} already exists here without a project link — I left it untouched.`
      + ` Move it aside or add the project id yourself, then run getuser again.`);
  }
  let pid = link.state === "linked" ? link.project : null;
  if (!pid) {
    // SWE-93 — a finished flow never hands its project to this folder:
    // resolve THIS folder's own identity, or stop when there is none.
    // A refusal writes nothing and sends no request.
    const { linkUnlinkedFolder } = await import("./onboard.js");
    pid = await linkUnlinkedFolder(argv);
  }
  if (!pid) {
    banner();
    info("");
    await speak("This folder isn't linked to a project — and there's nothing to resume.");
    next([["getuser --url <repo-or-site>", "link this folder to a project"]]);
    info("");
    return;
  }
  // SWE-72 — every linked `getuser` run is the authorized local occasion
  // to reconcile the rules file: compare, push edits, or surface the
  // divergence — never a blind rewrite, never silently stale.
  const { syncConfig, reportSync } = await import("./project.js");
  reportSync(await syncConfig(pid));
  const [sdk, engines, inbox, pending, runs, day] = await Promise.all([
    api(`/v1/projects/${pid}/sdk`) as Promise<{ state: string }>,
    api(`/v1/projects/${pid}/engines`) as Promise<Engines>,
    api(`/v1/projects/${pid}/inbox?limit=30`) as Promise<Inbox>,
    api(`/v1/projects/${pid}/actions?state=pending_approval`) as Promise<Actions>,
    api(`/v1/projects/${pid}/runs`) as Promise<{ runs: Run[] }>,
    api(`/v1/projects/${pid}/today?minutes=30`) as Promise<{ tasks: TodayTask[] }>,
  ]);
  let brief: Brief | null = null;
  try {
    const candidate = await api(`/v1/projects/${pid}/brief?minutes=30`) as Brief;
    brief = validBrief(candidate) ? candidate : null;
  } catch { /* the flat brief below still renders — never blank on one endpoint */ }
  if (isJson(argv)) return printJson({ project: pid, engines, sdk, inbox, pending, runs, today: day, brief });
  const live = (runs.runs ?? []).filter((r) => ["reserved", "active", "order_open", "scheduled"].includes(r.state));
  const unread = (inbox.items ?? []).filter((i) => !i.read);
  const drafts = (pending.actions ?? []).filter((a) => ["reply", "follow_up", "post"].includes(a.type));
  banner(pid);
  info("");
  if (brief) {
    renderBrief(brief);
    // the window moves only after the render succeeded — a crash above
    // consumes nothing, and nothing mid-render is lost
    if (!isJson(argv)) {
      void api(`/v1/projects/${pid}/brief/rendered`,
        { method: "POST", body: { snapshot_at: brief.snapshot_at } }).catch(() => undefined);
    }
    info("");
    const steps: [string, string][] = [];
    const convTasks = brief.tasks.filter(
      (t) => t.source_ref?.type === "conversation" && t.source_ref.id);
    if (brief.window.length || convTasks.length)
      steps.push(["getuser inbox", "act on the new replies and opportunities"]);
    if (brief.tasks.length > convTasks.length)
      note("acting on individual tasks from the brief is not available yet — this gap is explicit, never rerouted to Inbox.");
    if (!steps.length && !brief.tasks.length)
      steps.push(["getuser discover", "see what the market is doing while nothing needs you"]);
    if (steps.length) next(steps.filter((s2, i) => steps.findIndex((o) => o[0] === s2[0]) === i));
    info("");
    return;
  }
  const steps: [string, string][] = [];
  const tasks = day.tasks ?? [];
  if (tasks.length) {
    say(`${bold(String(tasks.length))} ready ${tasks.length === 1 ? "task" : "tasks"} today — each one says why.`);
    for (const t of tasks.slice(0, 5)) if (t.title) say(`• ${t.title}`, 4);
    if (tasks.some((t) => t.source_ref?.type === "conversation" && t.source_ref.id))
      note("open one: getuser inbox --conversation <cnv_… id>", 4);
    else
      note("acting on individual tasks from the brief is not available yet — this gap is explicit, never rerouted to Inbox.", 4);
  }
  if (drafts.length) {
    say(`${bold(String(drafts.length))} ${drafts.length === 1 ? "reply is" : "replies are"} drafted — your yes sends them.`);
    steps.push(["getuser inbox", "read and approve"]);
  }
  if (unread.length) {
    say(`${bold(String(unread.length))} unread in your inbox — replies, opportunities, objections.`);
    steps.push(["getuser inbox", "keyboard-driven triage"]);
  }
  if (!drafts.length && !unread.length) {
    say("Nothing needs you right now — I keep listening between your sessions.");
    steps.push(["getuser discover --live", "watch me find people asking for it"]);
    steps.push(["getuser discover", "signals seen so far"]);
  }
  if (live.length) {
    info("");
    say(`Out there now: ${live.map((r) => `${r.provider ?? "?"} (${r.state})`).join(", ")}.`);
  }
  if (sdk.state !== "receiving") {
    info("");
    note("I can't see your users yet, so I can't tell which place works.");
    steps.push(["getuser sdk", "measure real product usage"]);
  }
  info("");
  // One suggestion per destination — the brief is a finite day, not a
  // menu that repeats itself (SWE-91).
  next(steps.filter((s2, i) => steps.findIndex((o) => o[0] === s2[0]) === i));
  info("");
}

function renderBrief(b: {
  first_brief: boolean; window_since: string | null;
  budget_minutes: number; total_minutes: number;
  window: { kind: string; title: string; channel?: string }[];
  tasks: { id: string; title: string; channel?: string; est_minutes: number;
           source_ref?: { type?: string; id?: string } | null }[];
  open_tasks?: number;
  empty_day: boolean;
}): void {
  say(bold("While you were building"));
  if (b.first_brief) {
    note("first brief — everything below is the whole story so far", 4);
  } else if (!b.window.length) {
    note("nothing new since your last brief — I kept listening", 4);
  }
  for (const w of b.window.slice(0, 10)) {
    say(`  ${dim((w.channel ?? "").padEnd(10))} ${w.title}`, 0);
  }
  if (b.window.length > 10)
    note(`+${b.window.length - 10} more in the window`, 4);
  info("");
  say(bold("What matters today"), 0);
  if (b.empty_day) {
    note("nothing fits the day — a valid answer, never padded", 4);
  }
  for (const t of b.tasks) {
    const cid = t.source_ref?.type === "conversation" ? t.source_ref.id : null;
    say(`  ${dim(`${t.est_minutes}m`.padStart(4))}  ${t.title}${t.channel ? dim(`  · ${t.channel}`) : ""}${cid ? dim(`  · ${cid}`) : ""}`, 0);
  }
  if (b.tasks.some((t) => t.source_ref?.type === "conversation" && t.source_ref.id))
    note("open one: getuser inbox --conversation <cnv_… id above>", 4);
  if (!b.empty_day)
    note(`${b.total_minutes} of ${b.budget_minutes} minutes — then back to code`, 4);
  if ((b.open_tasks ?? 0) > b.tasks.length)
    note(`${b.open_tasks} open ${b.open_tasks === 1 ? "task" : "tasks"} in total — the console holds the full list`, 4);
  info("");
}
