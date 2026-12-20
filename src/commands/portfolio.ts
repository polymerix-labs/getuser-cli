import { api } from "../api.js";
import {
  isJson, printJson, head, say, bold, dim, warn,
} from "../out.js";

// SWE-63 — cross-project comparison. Every row shows how much data it
// stands on before its traction — a thin row never reads like a
// measured one.

type Row = {
  project_id: string; name: string; stage: string;
  data_quality: { label: string; sessions: number; signals: number };
  traction: { activation_rate: number; activations: number;
              attributed_sources: number };
};

export async function portfolio(argv: string[]): Promise<void> {
  const r = await api("/v1/portfolio") as {
    projects: Row[];
    recommendation: { kind: string; project_id?: string; name?: string;
                      detail: string; caveat?: string | null };
    caveat: string };
  if (isJson(argv)) return printJson(r);

  head("Portfolio");
  for (const p of r.projects) {
    const q = p.data_quality;
    say(`${bold(p.name)} ${dim(p.project_id)} · ${p.stage}`);
    say(`    ${q.label} (${q.sessions} sessions, ${q.signals} signals)`
        + ` · ${p.traction.activations} activations`
        + ` · rate ${(p.traction.activation_rate * 100).toFixed(1)}%`
        + ` · ${p.traction.attributed_sources} source(s)`);
  }
  const rec = r.recommendation;
  say("");
  say(rec.kind === "focus"
      ? `  → focus: ${bold(rec.name ?? "")} — ${rec.detail}`
      : `  → ${rec.detail}`);
  if (rec.caveat) say(warn(`  ${rec.caveat}`));
  say(dim(`\n  ${r.caveat}`));
}
