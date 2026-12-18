import { existsSync } from "node:fs";
import { api } from "../api.js";
import { readToken } from "../creds.js";
import { projectId, FILE } from "../yaml.js";
import { isJson, printJson, info, speak, asks, next, banner } from "../out.js";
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
  const [sdk, plans, runs, cx] = await Promise.all([
    api(`/v1/projects/${pid}/sdk`) as Promise<{ state: string }>,
    api(`/v1/projects/${pid}/plans`) as Promise<{ plans: { id: string; state: string; payload?: Plan }[] }>,
    api(`/v1/projects/${pid}/runs`) as Promise<{ runs: Run[] }>,
    api(`/v1/connections?project=${pid}`) as Promise<{ connections: { provider: string }[] }>,
  ]);
  if (isJson(argv)) return printJson({ project: pid, sdk, plans, runs, connections: cx });
  const ready = plans.plans.find((p) => p.state === "ready");
  const live = runs.runs.filter((r) => ["reserved", "active", "order_open", "scheduled"].includes(r.state));
  banner(pid);
  info("");
  const bits: string[] = [];
  bits.push(live.length
    ? `Your launch${live.length > 1 ? "es" : ""} on ${live.map((r) => `${r.provider ?? "?"} (${r.state})`).join(" and ")} ${live.length > 1 ? "are" : "is"} ${live.some((r) => r.state === "active") ? "live" : "in motion"}.`
    : "Nothing is out there yet.");
  if (ready) bits.push(`A plan is waiting for your yes — ${ready.payload?.channel ?? ready.id}.`);
  bits.push(cx.connections.length
    ? `I can publish to ${cx.connections.map((c) => c.provider).join(", ")}.`
    : "I have nowhere to publish yet — no channel is connected.");
  if (sdk.state !== "receiving") bits.push("And I'm publishing blind — I can't see your users yet.");
  await speak(bits.join(" "));
  asks(ready?.payload?.needs ?? []);
  info("");
  next(ready ? [[`getuser launch ${ready.id}`, "read it once more, approve, publish"]]
    : live.length ? [["getuser live", "follow what is running"], ["getuser report", "what it brought"]]
    : !cx.connections.length ? [["getuser connect <channel>", "e.g. devto, bluesky, reddit, telegram"]]
    : [["getuser plan", "ask me for my next move"]]);
  info("");
}
