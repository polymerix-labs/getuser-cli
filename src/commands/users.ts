import { api } from "../api.js";
import { readConfig, setIn, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, head, say, speak, note, banner, bold, dim, hi, ok, accent } from "../out.js";
import { flag, plural } from "../types.js";
import { needProject } from "./project.js";

// Understand: who uses the product, and what usage taught the agent.

export async function users(argv: string[]): Promise<void> {
  const pid = needProject();
  const data = await api(`/v1/projects/${pid}/users`) as {
    declared: { id: string; role?: string; confirmed: boolean }[];
    learned: { id: string; role?: string; data: Record<string, unknown> }[];
    aggregates: { sessions: string; errors: string };
  };
  const pin = flag(argv, "--pin");
  if (pin) {
    const portrait = data.learned.find((p) => p.id === pin);
    if (!portrait) fail(4, `No learned portrait called ${pin}.`);
    const known = readConfig()?.users?.known ?? [];
    setIn(["users", "known"], [...known, { id: pin, role: portrait.role }]);
    info(`  ${ok("✓")} ${pin} is now a declared user in ${FILE} — I'll treat it as confirmed, not guessed.`);
    return;
  }
  if (isJson(argv)) return printJson(data);
  banner("Who actually uses what you built.");
  info("");
  await speak(`Last 30 days: ${bold(plural(Number(data.aggregates.sessions), "session"))}, ${bold(plural(Number(data.aggregates.errors), "error"))}.`);
  const all = [...data.declared.map((d) => ({ ...d, origin: "declared by you" })),
    ...data.learned.map((l) => ({ ...l, origin: "learned from usage", confirmed: false }))];
  if (!all.length) {
    info("");
    await speak("No portrait yet — they appear once I can see real sessions. That needs the SDK: getuser instrument.");
  } else {
    head("What I've learned about them");
    for (const p of all) say(`${hi("●")} ${bold(p.id)}  ${dim(p.origin)}${p.role ? `\n  ${p.role}` : ""}`);
    info("");
    note("Recognise one? getuser users --pin <id> makes it official.");
  }
  info("");
}

// ── insights — SWE-51: four questions, honest answers ─────────────

type Learning = {
  id: string; kind: string; subject: string; claim: string;
  status: string; sample_size: number; confidence: number;
  evidence_refs: { type: string; id: string }[];
  period_start: string | null; period_end: string | null;
  recommendation: { action_type: string; channel: string | null; basis: string } | null;
};

type LearningsResponse = {
  project_id: string; learnings: Learning[]; console_url?: string;
};

// A number without its population is a lie — always "n=X".
function meta(l: Learning): string {
  const bits = [`n=${l.sample_size}`];
  if (l.period_start) {
    const days = Math.round(
      (Date.parse(l.period_end ?? "") - Date.parse(l.period_start)) / 86400_000);
    if (days > 0) bits.push(`${days}d`);
  }
  return dim(bits.join(" · "));
}

const STATUS_MARK: Record<string, string> = {
  supported: "●",          // measured
  hypothesis: "○",         // an honest guess
  insufficient_data: "·",  // we looked — not enough to say
  invalidated: "✕",
};

function show(l: Learning, consoleUrl?: string): void {
  const mark = l.status === "supported" ? hi(STATUS_MARK[l.status]!)
    : dim(STATUS_MARK[l.status] ?? "?");
  say(`${mark} ${l.claim}  ${meta(l)}`);
  const ev = l.evidence_refs.length;
  const tail = [
    l.status === "hypothesis" ? "hypothesis" :
    l.status === "insufficient_data" ? "insufficient data" : "",
    ev ? plural(ev, "source") : "",
    consoleUrl ? dim(`${consoleUrl}#${l.id}`) : "",
  ].filter(Boolean).join(dim(" · "));
  if (tail) note(tail, 4);
}

const QUESTIONS: { title: string; kinds: string[]; empty: string }[] = [
  { title: "Who needs this", kinds: ["recurring_need", "audience"],
    empty: "No demand signal yet — discovery is still listening." },
  { title: "Why some don't adopt", kinds: ["objection_theme", "feedback"],
    empty: "No objection recorded yet." },
  { title: "What produced real usage", kinds: ["channel_performance", "feature_adoption", "acquisition_cost"],
    empty: "Unknown — nothing instrumented yet (getuser instrument)." },
];

export async function insights(argv: string[]): Promise<void> {
  const pid = needProject();

  // Reject — the reason feeds learning, the row is never deleted.
  if (argv[0] === "reject") {
    const id = argv[1];
    if (!id) fail(4, "getuser insights reject <learning-id> --reason <why>");
    const reason = flag(argv, "--reason");
    const r = await api(`/v1/projects/${pid}/learnings/${id}/dismiss`,
      { method: "POST", body: JSON.stringify({ reason: reason ?? null }) }) as { dismissed: boolean };
    info(`  ${ok("✓")} dismissed ${id}${reason ? ` — ${reason}` : ""}. I'll remember why.`);
    return;
  }

  // Convert to a task — an action draft; approval stays with you.
  if (argv[0] === "act") {
    const id = argv[1];
    if (!id) fail(4, "getuser insights act <learning-id>");
    const data = await api(`/v1/projects/${pid}/learnings`) as LearningsResponse;
    const l = data.learnings.find((x) => x.id === id);
    if (!l) fail(4, `No live learning called ${id}.`);
    if (!l.recommendation) fail(4, `${id} has nothing actionable (${l.status}) — keep learning first.`);
    const body: Record<string, unknown> = {
      type: l.recommendation.action_type,
      channel: flag(argv, "--channel") ?? l.recommendation.channel,
      target: { subject: l.subject },
      content: { note: `from learning: ${l.claim}` },
      evidence_ref: l.id,
    };
    if (!body.channel) fail(4, "Which channel? pass --channel <name>.");
    const a = await api(`/v1/projects/${pid}/actions`,
      { method: "POST", body: JSON.stringify(body) }) as { id?: string };
    info(`  ${ok("✓")} drafted action ${a.id ?? ""} (${l.recommendation.action_type} on ${body.channel}) — approve it in getuser inbox.`);
    return;
  }

  const [data, attribution] = await Promise.all([
    api(`/v1/projects/${pid}/learnings`) as Promise<LearningsResponse>,
    api(`/v1/projects/${pid}/attribution`) as Promise<{
      state: string;
      sources?: Record<string, { sessions: number; trial: number; activation: number; purchase: number; retained: number }>;
    }>,
  ]);
  if (isJson(argv)) return printJson({ ...data, attribution });

  banner("What the market taught me.");
  info("");
  note(`${hi("●")} measured   ${dim("○")} hypothesis   ${dim("·")} insufficient data — never a fake zero`);
  info("");

  for (const q of QUESTIONS) {
    head(q.title);
    const rows = data.learnings.filter((l) => q.kinds.includes(l.kind));
    if (!rows.length) note(q.empty, 4);
    for (const l of rows) show(l, data.console_url);
    info("");
  }

  // What to test next — every suggestion shows why.
  head("What to test next", "reject with a reason — it teaches me");
  const actionable = data.learnings
    .filter((l) => l.recommendation)
    .sort((a, b) => b.confidence - a.confidence);
  if (!actionable.length) {
    note("Nothing to act on yet — that's a valid answer, not a bug.", 4);
  }
  for (const l of actionable) {
    const rec = l.recommendation!;
    say(`${accent("◆")} ${bold(rec.action_type)}${rec.channel ? ` on ${rec.channel}` : ""}  ${dim(`— ${l.claim}`)}`);
    note(`${l.id} · ${rec.basis} · getuser insights act ${l.id} | reject ${l.id} --reason "..."`, 4);
  }
  info("");
}
