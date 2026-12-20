import { createInterface } from "node:readline/promises";
import { ApiError, api } from "../api.js";
import { isJson, printJson, info, fail, say, speak, step, next, banner, note, spinner, box, bold, dim, ok, warn } from "../out.js";
import { sleep, eur, flag, type Plan, type Run } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";
import { DEPRECATED_NOTE, preview } from "./plan.js";

// Approve and publish — the human's yes, then the agent executes.
// Deprecated (SWE-47): continuous projects approve drafted interventions
// via `getuser threads --approve`. This command still serves legacy
// projects during the deprecation window.

export async function launch(argv: string[]): Promise<void> {
  await ensureAuth();
  if (!isJson(argv)) {
    note(`${warn("deprecated")} ${DEPRECATED_NOTE}`);
    info("");
  }
  let planId = argv[1] && !argv[1].startsWith("--") ? argv[1] : flag(argv, "--plan");
  if (!planId) {
    const pid = needProject();
    const { plans } = await api(`/v1/projects/${pid}/plans`) as { plans: { id: string; state: string }[] };
    planId = plans.find((x) => x.state === "ready")?.id;
    if (!planId) fail(4, "No plan is waiting for approval. Your drafts live in getuser threads now.");
  }
  let p: Plan;
  try {
    p = await api(`/v1/plans/${planId}`) as Plan;
  } catch (e) {
    if (e instanceof ApiError && e.code === "plan_deprecated") {
      fail(4, `${e.message}  Try: getuser threads --approve <id> · getuser inbox`);
    }
    throw e;
  }
  if (p.state !== "ready") {
    fail(4, p.state === "launched" ? `${planId} is already out — getuser live shows it.`
      : `${planId} is not ready to launch (${p.state}). Run getuser plan.`);
  }
  const channels = p.providers?.length ? p.providers : p.channel ? [p.channel] : [];
  if (!channels.length) {
    fail(4, "Nothing in this plan is mine to publish yet. Your next steps: getuser threads — or connect an account and run getuser plan.");
  }
  const json = isJson(argv);
  if (!json) {
    banner("One last look before the world sees it.");
    info("");
    for (const ch of channels) box(`${ch}`, preview(p.contents?.[ch] ?? {}));
    say(`Cost: ${p.max_total_cents ? `up to ${eur(p.max_total_cents)}, held from your wallet` : bold("nothing")}.`);
  }
  if (!argv.includes("--yes") && process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    const answer = await rl.question(`\n  Publish this to ${channels.join(" + ")}? ${dim("[y/N]")} `);
    rl.close();
    if (answer.trim().toLowerCase() !== "y") fail(4, "Kept to ourselves — nothing was published.");
  }
  let res: { run_id: string; state: string; reserved_cents: number; runs?: { run_id: string; provider?: string }[] };
  try {
    res = await api(`/v1/plans/${planId}/launch`, {
      method: "POST", body: { approved_hash: flag(argv, "--approve") ?? p.content_hash },
      headers: { "idempotency-key": crypto.randomUUID() },
    }) as typeof res;
  } catch (e) {
    if (e instanceof ApiError && e.code === "plan_deprecated") {
      fail(4, `${e.message}  Try: getuser threads --approve <id> · getuser inbox`);
    }
    throw e;
  }
  if (json) return printJson(res);

  info("");
  let published = 0;
  for (const r of res.runs?.length ? res.runs : [{ run_id: res.run_id, provider: channels[0] }]) {
    const spin = spinner(`Publishing to ${r.provider}`);
    let run = { state: "reserved" } as Run;
    for (let i = 0; i < 12 && ["reserved", "queued"].includes(run.state); i++) {
      await sleep(1500);
      run = await api(`/v1/runs/${r.run_id}`) as Run;
    }
    spin.stop();
    if (["active", "delivered"].includes(run.state)) {
      published++;
      await step(String(r.provider), `${ok("it's live")}${run.external_id ? dim(` · ${run.external_id}`) : ""}`);
    } else if (run.state === "scheduled") {
      await step(String(r.provider), `held for ${run.scheduled_at}`);
    } else {
      await step(String(r.provider), `${run.state} — not confirmed yet, getuser live will tell`, "warn");
    }
  }
  info("");
  await speak(
    published
      ? "Publication confirmed. Check the channel's response with getuser report."
      : "It's in motion — I'll confirm each channel as it lands.",
  );
  if (p.needs?.some((n) => n.type === "sdk_install")) {
    await speak(dim("Until you give me eyes I see the channel's numbers but not what visitors do in your product — getuser instrument."), { delay: 6 });
  }
  info("");
  next([["getuser live", "watch it"], ["getuser report", "what it brought"]]);
  note("\n  You can close this terminal. I keep working.");
  info("");
}
