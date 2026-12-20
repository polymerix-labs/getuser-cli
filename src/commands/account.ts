import { api } from "../api.js";
import { isJson, printJson, info, fail, say, kv, note, banner, bold, dim, ok, hi } from "../out.js";
import { eur, flag, openUrl } from "../types.js";
import { needProject } from "./project.js";

// Account control: the wallet, and pausing the agent's work.

export async function credits(argv: string[]): Promise<void> {
  const pid = needProject();
  if (argv[1] === "add") {
    const cents = Math.round(parseFloat(argv[2] ?? "") * 100);
    if (!Number.isFinite(cents) || cents <= 0) fail(2, "How much?  getuser credits add 20");
    const res = await api("/v1/wallet/topups", {
      method: "POST", body: { project_id: pid, amount_cents: cents, currency: "EUR" },
    }) as { checkout_url: string | null; state: string };
    if (res.checkout_url) { say(`Complete the payment here: ${hi(res.checkout_url)}`); openUrl(res.checkout_url); }
    else info(`  ${ok("✓")} ${eur(cents)} added (${res.state}).`);
    return;
  }
  const wallet = await api(`/v1/wallet?project=${pid}`) as { available_cents: number; reserved_cents: number };
  if (isJson(argv)) return printJson(wallet);
  banner("Your wallet — the most I can ever spend.");
  info("");
  kv([["Available", bold(eur(wallet.available_cents))], ["Reserved", `${eur(wallet.reserved_cents)} ${dim("held for running interventions, released if they fail")}`]]);
  info("");
  note(wallet.available_cents ? "Paid channels are also capped by distribution.budget.monthly in getuser.yaml."
    : "Empty: I use free channels only. getuser credits add 20 opens paid reach.");
  info("");
}

export async function pause(argv: string[]): Promise<void> {
  const pid = needProject();
  const runId = flag(argv, "--run");
  const res = runId
    ? await api(`/v1/runs/${runId}/pause`, { method: "POST", body: {} })
    : await api(`/v1/projects/${pid}/pause`, { method: "POST", body: {} });
  if (isJson(argv)) return printJson(res);
  info(`  ${ok("✓")} Pausing ${runId ?? "the whole project"} — I draft nothing new until getuser resume.`);
}

export async function resume(argv: string[]): Promise<void> {
  const pid = needProject();
  const res = await api(`/v1/projects/${pid}/resume`, { method: "POST", body: {} });
  if (isJson(argv)) return printJson(res);
  info(`  ${ok("✓")} Resumed — I'm allowed to work again.`);
}
