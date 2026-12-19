import { existsSync } from "node:fs";
import { api } from "../api.js";
import { readToken } from "../creds.js";
import { projectId, FILE } from "../yaml.js";
import { isJson, printJson, info, say, speak, note, next, banner } from "../out.js";
import { renderPhase, legend } from "./plan.js";
import type { Plan, Run } from "../types.js";

// Bare `getuser` — where things stand and what to do next.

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
  const [sdk, plans, runs] = await Promise.all([
    api(`/v1/projects/${pid}/sdk`) as Promise<{ state: string }>,
    api(`/v1/projects/${pid}/plans`) as Promise<{ plans: { id: string; state: string; payload?: Plan }[] }>,
    api(`/v1/projects/${pid}/runs`) as Promise<{ runs: Run[] }>,
  ]);
  if (isJson(argv)) return printJson({ project: pid, sdk, plans, runs });
  const live = runs.runs.filter((r) => ["reserved", "active", "order_open", "scheduled"].includes(r.state));
  const drafted = plans.plans.find((p) => p.payload?.strategy);
  const accepted = plans.plans.find((p) => p.payload?.strategy && p.payload.accepted_at);
  const publishable = plans.plans.find((p) => p.state === "ready" && p.payload?.providers?.length);
  const threads = drafted?.payload?.threads?.length ?? 0;
  banner(pid);
  info("");
  const steps: [string, string][] = [];
  if (accepted) {
    const phases = accepted.payload!.strategy!.phases;
    const week = Math.floor((Date.now() - Date.parse(accepted.payload!.accepted_at!)) / (7 * 86_400_000)) + 1;
    const phase = phases[Math.min(week, phases.length) - 1];
    say("Your plan, this week:");
    info("");
    note(legend(renderPhase(phase)), 4);
    if (threads) steps.push(["getuser threads", `${threads} ${threads === 1 ? "reply" : "replies"} ready to post`]);
    if (publishable) steps.push([`getuser launch ${publishable.id}`, "review what I can publish now"]);
    steps.push(["getuser plan", "new threads and this week's drafts"]);
  } else {
    say(drafted ? "A plan is drafted, not accepted yet." : "No distribution plan yet.");
    steps.push(["getuser plan", "your distribution plan"]);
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
