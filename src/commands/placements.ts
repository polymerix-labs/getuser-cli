import { api } from "../api.js";
import {
  isJson, printJson, head, say, bold, dim, ok, fail,
} from "../out.js";
import { needProject } from "./project.js";

// SWE-60 — paid placements: quote → preview → approve (hard cap) →
// track delivery + settlement. Every amount is an estimate until the
// order reconciles; placements are always labeled sponsored.

type Order = {
  id: string; run_id: string | null; provider: string; state: string;
  sponsored: boolean; quote?: { total_cents?: number; currency?: string;
    media_cents?: number; service_cents?: number; expires_at?: string };
  approved_cents: number | null; external_ref: string | null;
  delivery: Record<string, unknown> | null;
  settled_cents: number | null; reconciled_at: string | null;
  attributed_activations?: number; created_at: string | null;
};

const cents = (c?: number | null, cur = "EUR") =>
  c == null ? "—" : `${(c / 100).toFixed(2)} ${cur}`;
const flag = (argv: string[], name: string): string | null => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

function row(o: Order): void {
  const q = o.quote ?? {};
  say(`  ${bold(o.provider)} ${dim(o.id)}`);
  say(`    state ${o.state} · quoted ${cents(q.total_cents, q.currency)}`
      + ` · approved ${cents(o.approved_cents)}`
      + ` · settled ${cents(o.settled_cents)}`
      + ` ${dim("sponsored")}`);
  if (o.external_ref) say(`    ref ${o.external_ref}`);
  if (o.attributed_activations != null) {
    say(`    attributed activations ${o.attributed_activations}`);
  }
  if (o.delivery) say(`    delivery proof captured`);
}

export async function placements(argv: string[]): Promise<void> {
  const pid = needProject();
  const sub = argv.find(a => !a.startsWith("-"));

  if (sub === "quote") {
    const provider = flag(argv, "--provider");
    if (!provider) {
      fail(2, "usage: getuser placements quote --provider <id> "
          + "[--brief '<json>'] [--key <idempotency>]");
    }
    const briefRaw = flag(argv, "--brief");
    const headers: Record<string, string> = {};
    const key = flag(argv, "--key");
    if (key) headers["idempotency-key"] = key;
    const r = await api(`/v1/projects/${pid}/placements/quotes`, {
      method: "POST", headers,
      body: JSON.stringify({
        provider, brief: briefRaw ? JSON.parse(briefRaw) : {} }),
    }) as Order;
    if (isJson(argv)) return printJson(r);
    head("Placement quote");
    row(r);
    say(dim(`\n  approve with: getuser placements approve ${r.id} `
            + `--amount ${r.quote?.total_cents}`));
    say(dim("  estimate only — final cost reconciles on delivery."));
    return;
  }

  if (sub === "approve") {
    const id = flag(argv, "--order") ?? argv[argv.indexOf("approve") + 1];
    const amount = flag(argv, "--amount");
    if (!id || !amount) {
      fail(2, "usage: getuser placements approve <order_id> --amount <cents>");
    }
    const r = await api(`/v1/placements/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({ amount_cents: Number(amount) }),
    }) as Order;
    if (isJson(argv)) return printJson(r);
    ok(`approved ${cents(r.approved_cents)} — that is the spend ceiling.`);
    row(r);
    return;
  }

  if (sub === "cancel") {
    const id = flag(argv, "--order") ?? argv[argv.indexOf("cancel") + 1];
    if (!id) {
      fail(2, "usage: getuser placements cancel <order_id>");
    }
    const r = await api(`/v1/placements/${id}/cancel`,
                        { method: "POST" }) as Order;
    if (isJson(argv)) return printJson(r);
    ok(`cancelled — reservation released.`);
    row(r);
    return;
  }

  if (sub) {
    const r = await api(`/v1/placements/${sub}`) as Order;
    if (isJson(argv)) return printJson(r);
    head(`Placement ${sub}`);
    row(r);
    return;
  }

  const r = await api(`/v1/projects/${pid}/placements`) as {
    placements: Order[] };
  if (isJson(argv)) return printJson(r);
  head("Placements");
  if (!r.placements.length) {
    say(dim("  none yet — getuser placements quote --provider <id>"));
    return;
  }
  for (const o of r.placements) row(o);
}
