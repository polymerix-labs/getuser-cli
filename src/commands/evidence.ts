import { api } from "../api.js";
import { isJson, printJson, info, fail, head, say, dim, bold, ok, warn, hi, wrap, cols } from "../out.js";
import { pos } from "../types.js";
import { needProject } from "./project.js";

// `getuser evidence` — the proof registry. Every publishable claim is
// listed with its verification state; proposed metrics are marked,
// never dressed up as observed results.

type Evidence = {
  id: string; kind: string; title: string; verification: string;
  state: string; capability_key?: string; product_version?: string;
  content?: { text?: string; metrics?: { label: string; value: string; observed?: boolean }[] };
  publishable?: boolean; publishable_reason?: string;
};

const MARK: Record<string, string> = {
  verified: ok("✓"), proposed: warn("◐"), stale: dim("✗"),
};

export async function evidence(args: string[]) {
  const project = needProject();
  const [sub, evId] = pos(args);

  if (sub === "show" && evId) {
    const data = (await api(
      `/v1/projects/${project}/evidence/${evId}`)) as { evidence: Evidence };
    if (isJson(args)) { printJson(data); return; }
    const ev = data.evidence;
    head(`${bold(ev.title)} ${dim(`[${ev.kind}]`)}`);
    say(`  ${MARK[ev.verification] ?? ev.verification} ${ev.verification}` +
        (ev.capability_key ? dim(` · capability ${ev.capability_key}`) : "") +
        (ev.product_version ? dim(` · v${ev.product_version}`) : ""));
    say(`  ${ev.publishable ? ok("publishable") : dim(`not publishable — ${ev.publishable_reason}`)}`);
    if (ev.content?.text)
      for (const line of wrap(`  ${ev.content.text}`, cols()))
        say(line);
    for (const m of ev.content?.metrics ?? [])
      say(`    ${m.observed ? ok("observed") : warn("proposed")} ${m.label}: ${m.value}`);
    info("");
    return;
  }

  if (sub === "verify" && evId) {
    const data = (await api(
      `/v1/projects/${project}/evidence/${evId}/verify`,
      { method: "POST" })) as { evidence_id: string };
    if (isJson(args)) { printJson(data); return; }
    say(ok(`evidence ${evId} verified`));
    return;
  }

  if (sub === "stale" && evId) {
    const data = await api(
      `/v1/projects/${project}/evidence/${evId}/stale`,
      { method: "POST" });
    if (isJson(args)) { printJson(data); return; }
    say(ok(`evidence ${evId} marked stale`));
    return;
  }

  if (["show", "verify", "stale"].includes(sub ?? ""))
    fail(4, `getuser evidence ${sub} <evidence_id>`);

  if (sub === "generate") {
    const data = (await api(
      `/v1/projects/${project}/evidence/generate`,
      { method: "POST", body: { context: {} } })) as
        { evidence_id?: string; insufficient?: boolean };
    if (isJson(args)) { printJson(data); return; }
    if (data.insufficient)
      say(dim("insufficient evidence — silence over invention"));
    else say(ok(`evidence drafted: ${data.evidence_id} (proposed — verify before use)`));
    return;
  }

  if (sub)
    fail(4, `getuser evidence show|verify|stale|generate — no action "${sub}"`);

  const data = (await api(
    `/v1/projects/${project}/evidence`)) as { evidence: Evidence[] };
  if (isJson(args)) { printJson(data); return; }
  if (!data.evidence.length) {
    say(dim("no evidence yet — `getuser evidence generate` drafts from the product profile"));
    return;
  }
  for (const ev of data.evidence)
    say(`${MARK[ev.verification] ?? " "} ${bold((ev.kind ?? "").padEnd(16))} ${ev.verification.padEnd(9)} ${dim((ev.capability_key ?? "").padEnd(14))} ${ev.title}`);
  info("");
}
