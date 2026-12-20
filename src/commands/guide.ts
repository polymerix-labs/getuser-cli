import { existsSync } from "node:fs";
import { api } from "../api.js";
import { readToken } from "../creds.js";
import { projectId, FILE } from "../yaml.js";
import { isJson, printJson, info, say, speak, note, next, banner, dim, bold } from "../out.js";
import type { Run } from "../types.js";

// Bare `getuser` — where things stand and what to do next.
// The continuous experience: inbox items, drafted interventions waiting
// for a yes, live runs — no plan anywhere.

type Inbox = { items: { kind: string; title: string; read?: boolean }[]; count: number; empty: boolean };
type Actions = { actions: { id: string; type: string; channel: string }[] };

export async function guide(argv: string[]): Promise<void> {
  const pid = existsSync(FILE) ? projectId() : null;
  if (!readToken() || !pid) {
    banner();
    info("");
    await speak(
      "Find your first users without leaving your terminal. Start in your project "
      + "to see who might need it, where they're asking for help, and what to do next.",
    );
    info("");
    next([["getuser init", pid ? "sign in and continue" : "run it inside your project — about 30 seconds"]]);
    info("");
    return;
  }
  const [sdk, inbox, pending, runs, day] = await Promise.all([
    api(`/v1/projects/${pid}/sdk`) as Promise<{ state: string }>,
    api(`/v1/projects/${pid}/inbox?limit=30`) as Promise<Inbox>,
    api(`/v1/projects/${pid}/actions?state=pending_approval`) as Promise<Actions>,
    api(`/v1/projects/${pid}/runs`) as Promise<{ runs: Run[] }>,
    api(`/v1/projects/${pid}/today?minutes=30`) as Promise<{ tasks: unknown[] }>,
  ]);
  if (isJson(argv)) return printJson({ project: pid, sdk, inbox, pending, runs, today: day });
  const live = runs.runs.filter((r) => ["reserved", "active", "order_open", "scheduled"].includes(r.state));
  const unread = inbox.items.filter((i) => !i.read);
  const drafts = pending.actions.filter((a) => ["reply", "follow_up", "post"].includes(a.type));
  banner(pid);
  info("");
  const steps: [string, string][] = [];
  if (day.tasks.length) {
    say(`${bold(String(day.tasks.length))} ready ${day.tasks.length === 1 ? "task" : "tasks"} today — each one says why.`);
    steps.push(["getuser today", "your ~30 minutes of distribution"]);
  }
  if (drafts.length) {
    say(`${bold(String(drafts.length))} ${drafts.length === 1 ? "reply is" : "replies are"} drafted — your yes sends them.`);
    steps.push(["getuser threads", "read and approve"]);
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
    say(`Out there now: ${live.map((r) => `${r.provider ?? "?"} (${r.state})`).join(", ")} — getuser live.`);
  }
  if (sdk.state !== "receiving") {
    info("");
    note("I can't see your users yet, so I can't tell which place works — getuser instrument.");
  }
  info("");
  next(steps);
  info("");
}
