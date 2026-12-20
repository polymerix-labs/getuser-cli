import { api } from "../api.js";
import { isJson, printJson, info, say, speak, head, note, banner, bold, dim, ok, warn, hi, accent } from "../out.js";
import { eur, flag, type Run } from "../types.js";
import { needProject } from "./project.js";

// Follow: what is out there right now, and what each launch brought.

export async function live(argv: string[]): Promise<void> {
  const pid = needProject();
  const render = async () => {
    const [sdk, runs, pending, wallet] = await Promise.all([
      api(`/v1/projects/${pid}/sdk`) as Promise<{ state: string }>,
      api(`/v1/projects/${pid}/runs`) as Promise<{ runs: Run[] }>,
      api(`/v1/projects/${pid}/actions?state=pending_approval`) as Promise<{ actions: { id: string; channel: string; type: string }[] }>,
      api(`/v1/wallet?project=${pid}`) as Promise<{ available_cents: number; reserved_cents: number }>,
    ]);
    if (isJson(argv)) return printJson({ sdk, ...runs, ...pending, wallet });
    banner("What is out there right now.");
    info("");
    if (!runs.runs.length) await speak("Nothing yet — getuser threads shows what's drafted, getuser discover what I see.");
    for (const r of runs.runs) {
      const dot = ["active", "delivered"].includes(r.state) ? ok("●") : r.state === "failed" ? warn("●") : hi("●");
      say(`${dot} ${bold(String(r.provider ?? "?"))}  ${r.state}  ${dim(`${eur(r.reserved_cents)} reserved · ${r.id}`)}`);
    }
    for (const a of pending.actions) {
      say(`${accent("◇")} ${a.channel} ${a.type} is waiting for your yes — getuser threads --approve ${a.id}`);
    }
    info("");
    say(`Your wallet: ${bold(eur(wallet.available_cents))} available · ${eur(wallet.reserved_cents)} held for running launches.`);
    say(sdk.state === "receiving" ? `${ok("●")} I can see — real usage is flowing in.`
      : `${dim("○")} I'm publishing blind (SDK ${sdk.state}) — getuser instrument gives me eyes.`);
    info("");
  };
  await render();
  if (argv.includes("--watch")) setInterval(() => void render().catch(() => undefined), 5000);
}

export async function report(argv: string[]): Promise<void> {
  const pid = needProject();
  const runId = flag(argv, "--run");
  const data = await api(runId ? `/v1/runs/${runId}` : `/v1/projects/${pid}/runs`) as Record<string, unknown>;
  if (isJson(argv)) return printJson(data);
  const runs = (data.runs ?? [data]) as Run[];
  banner("What each launch brought.");
  info("");
  if (!runs.length) { await speak("No launch yet."); info(""); return; }
  for (const r of runs) {
    const m = r.metrics ?? {};
    head(String(r.provider ?? "?"), `${r.state} · ${r.id}`);
    const nums = ["views", "reactions", "comments"].filter((k) => m[k] !== undefined);
    say(nums.length ? nums.map((k) => `${bold(String(m[k]))} ${k}`).join("   ")
      : dim("The channel hasn't reported numbers yet — I re-read them every few minutes."));
    if (m.source === "dev_fake") note("Development mode: this publish was simulated, nothing reached the real channel.");
    note(`${eur(r.reserved_cents)} reserved${r.spent_cents ? ` · ${eur(r.spent_cents)} spent` : " · nothing spent"}`);
  }
  info("");
}
