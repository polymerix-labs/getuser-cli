import { api, BASE } from "../api.js";
import { info, head, say, speak, banner, bold, dim, hi, ok, warn, accent } from "../out.js";
import { needProject } from "./project.js";
import { resolveMode, runView, type StreamStatus } from "../live/view.js";
import { stripCtl } from "../live/cells.js";
import type { FooterState } from "../live/footer.js";
import type { StreamEvent } from "../live/sse.js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

// Discover: qualified demand, shown immediately — history and follow
// reunited (SWE-76). Counts are server-side aggregates over the period,
// never the length of the display page; cards carry the full comparison
// — problem, intent, need, capabilities vs limits, fit, decision and
// the honest next step. Missing data stays absent, never invented.

type Counter = { count: number | null; available: boolean };
type Summary = {
  period_days: number; since: string; unit: string;
  examined: Counter; scanned_total: Counter; relevant: Counter;
  qualified: Counter; opportunities: Counter; product_blockers: Counter;
  blocker_list: string[];
};
type Card = {
  id: string; channel: string; community?: string; age?: string;
  excerpt?: string; link?: string; problem?: string; intent?: string;
  need?: string; decision?: string; fit?: string;
  matched_capabilities?: string[]; blocking_limitations?: string[];
  rationale?: string; confidence?: number; next_step?: string;
  source_visibility?: string;
};
type Run = { id: string; trigger: string; status: string; scanned: number; recorded: number; finished_at?: string };
// A15/A17 — reversible early leads: a real person + situation projected
// from the provisional read, explicitly "to confirm". Never a card,
// never a recommendation, no action attached.
type Lead = {
  id: string; signal_id?: string; participant?: string; channel?: string;
  place?: string; excerpt?: string; motive?: string; basis?: string;
  kind?: string; status?: string; created_at?: string; expires_at?: string;
};

type Journey = { phase?: string; detail?: string };
type State = {
  summary: Summary | null;
  cards: Card[];
  leads: Lead[];
  runs: Run[];
  scanning: boolean;
  engine: Record<string, unknown>;
  journey: Journey | null;
  novelties: Set<string>;
};

const DECISION_MARK: Record<string, string> = {
  recommend: ok("★"), show: hi("◆"), help: ok("●"),
  follow_up: warn("↺"), learn: dim("·"), skip: dim("—"), ask: hi("?"),
};
const FIT_LABEL: Record<string, string> = {
  exact: ok("exact fit"), adjacent: warn("adjacent"), off_topic: dim("off topic"),
  undecided: dim("undecided"),
};

// --- novelties since last visit — persisted per project ---------------

function visitsFile(): string {
  return join(homedir(), ".config", "getuser", "discover-visits.json");
}
function lastVisit(pid: string): string | null {
  try { return (JSON.parse(readFileSync(visitsFile(), "utf8")) as Record<string, string>)[pid] ?? null; }
  catch { return null; }
}
function markVisit(pid: string): void {
  let all: Record<string, string> = {};
  try { all = JSON.parse(readFileSync(visitsFile(), "utf8")) as Record<string, string>; } catch { /* first */ }
  all[pid] = new Date().toISOString();
  mkdirSync(join(homedir(), ".config", "getuser"), { recursive: true });
  writeFileSync(visitsFile(), JSON.stringify(all, null, 2));
}

async function load(pid: string): Promise<State> {
  const [summary, cardsRes, runs] = await Promise.all([
    api(`/v1/projects/${pid}/discover/summary`).catch(() => null) as Promise<Summary | null>,
    api(`/v1/projects/${pid}/discover/cards?limit=25`).catch(() => ({ cards: [] })) as Promise<{ cards: Card[]; leads?: Lead[] }>,
    api(`/v1/projects/${pid}/discovery`) as Promise<{ runs: Run[] }>,
  ]);
  const since = lastVisit(pid);
  const novelties = new Set<string>();
  if (since) {
    for (const c of cardsRes.cards) {
      if (c.age && new Date(c.age) > new Date(since)) novelties.add(c.id);
    }
  } else {
    for (const c of cardsRes.cards) novelties.add(c.id);
  }
  markVisit(pid);
  const last = runs.runs[0];
  return {
    summary, cards: cardsRes.cards, leads: cardsRes.leads ?? [],
    runs: runs.runs,
    scanning: !!last && !last.finished_at && last.status !== "failed",
    engine: {}, journey: null, novelties,
  };
}

function excerptOf(c: Card): string {
  // A private source never leaks an excerpt — the card shows the meta,
  // never the content.
  if (c.source_visibility && c.source_visibility !== "public_indexed") {
    return dim("· private source — excerpt withheld");
  }
  return c.excerpt ? stripCtl(c.excerpt).slice(0, 90) : "";
}

function ago(iso?: string): string {
  if (!iso) return "";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

function counter(c: Counter | undefined, label: string): string | null {
  if (!c) return null;
  if (!c.available) return `${label} ${warn("unavailable")}`;
  return `${label} ${bold(String(c.count))}`;
}

function cardLines(c: Card, isNew: boolean): string[] {
  const mark = DECISION_MARK[c.decision ?? ""] ?? dim("·");
  const fit = c.fit ? FIT_LABEL[c.fit] ?? c.fit : "";
  const fresh = isNew ? hi(" new") : "";
  const where = [c.channel, c.community].filter(Boolean).join(" · ");
  const out = [
    `  ${mark} ${bold(excerptOf(c) || "(no excerpt)")}${fresh}`,
    `    ${dim(where)}${c.age ? ` ${dim("·")} ${ago(c.age)}` : ""}  ${fit}`,
  ];
  const lines: string[] = [];
  if (c.problem) lines.push(`problem: ${c.problem}`);
  if (c.intent) lines.push(`intent: ${c.intent}`);
  if (c.need) lines.push(`need: ${c.need}`);
  if (lines.length) out.push(`    ${dim(lines.join("  ·  "))}`);
  const cmp: string[] = [];
  if (c.matched_capabilities?.length) cmp.push(`matches ${c.matched_capabilities.join(", ")}`);
  if (c.blocking_limitations?.length) cmp.push(warn(`limited by ${c.blocking_limitations.join(", ")}`));
  if (cmp.length) out.push(`    ${cmp.join("  ·  ")}`);
  if (c.rationale) out.push(`    ${dim(`why: ${c.rationale}`)}`);
  const actions: string[] = [];
  if (c.next_step === "review") actions.push(`${accent("review")} → inbox`);
  if (c.next_step === "open_inbox") actions.push(`${accent("inbox")} already open`);
  if (c.next_step === "revisit_when_unblocked") actions.push(dim("revisit when the blocker ships"));
  if (c.link) actions.push(dim(`open: ${c.link.slice(0, 60)}`));
  if (actions.length) out.push(`    ${actions.join("   ")}`);
  return out;
}

function renderCard(c: Card, isNew: boolean): void {
  for (const l of cardLines(c, isNew)) say(l, 0);
}

function leadLines(l: Lead): string[] {
  const kind = l.kind === "sourced" ? ok("sourced") : dim("exploratory");
  const where = [l.channel, l.place].filter(Boolean).join(" · ");
  const out = [
    `  ${warn("◇")} ${bold(stripCtl(l.excerpt ?? l.motive ?? "(no excerpt)"))} ${dim("· to confirm")}`,
    `    ${dim(where)}${l.participant ? ` ${dim("·")} ${l.participant}` : ""}  ${kind}`,
  ];
  if (l.motive && l.excerpt) out.push(`    ${dim(`why: ${l.motive}`)}`);
  if (l.basis) out.push(`    ${dim(`capability: ${l.basis}`)}`);
  return out;
}

function renderLead(l: Lead): void {
  for (const line of leadLines(l)) say(line, 0);
}

function counters(s: Summary): string {
  return [
    counter(s.examined, "examined"),
    counter(s.relevant, "relevant"),
    counter(s.qualified, "qualified"),
    counter(s.opportunities, "to review"),
    counter(s.product_blockers, "blockers"),
  ].filter(Boolean).join(dim("  ·  "));
}

// F14/F15 — the journey phase explains an empty screen in the server's
// own words: what is being waited for, what is missing, what was
// explored. Never a invented market verdict.
const PHASE_LINE: Record<string, string> = {
  awaiting_sources: "Add your product sources — discovery matches against your product profile.",
  insufficient_profile: "Your product profile is still being analyzed — early matches run on a provisional read.",
  searching: "A search is in progress — results appear as they are evaluated.",
  qualifying: "Collected signals are being qualified — cards appear when decisions land.",
  budget_exhausted: "Today's search budget is spent — the next scan resumes at the next UTC day.",
  source_unavailable: "Every source failed on the last pass — Getuser retries on schedule.",
  degraded: "The last scan hit provider errors — retrying on schedule.",
  finished_no_match: "Searches ran and nobody expressed a matching problem — an honest result, not a market verdict.",
  watch_active: "Watching — new discussions are picked up on schedule.",
  paused: "Discovery is paused.",
};

async function renderBody(state: State, live: boolean): Promise<void> {
  banner("Who's looking for what you built.");
  info("");
  const s = state.summary;
  if (s) {
    say(`${dim(`last ${s.period_days} days — ${s.unit}s, dedup ${"channel+external_id"}`)}`);
    if (!live) say(counters(s));
    if (s.scanned_total && !s.scanned_total.available) {
      say(dim("read volume unavailable — no finished scan in the period; an empty scan is not a market conclusion"));
    }
    info("");
  }
  const phase = state.journey?.phase;
  if (phase && PHASE_LINE[phase]) {
    say(dim(`· ${PHASE_LINE[phase]}`));
    info("");
  }
  if (state.leads.length) {
    head("Early leads — to confirm", dim("provisional read · awaiting your full product profile"));
    for (const l of state.leads) {
      renderLead(l);
      info("");
    }
  }
  if (!state.cards.length) {
    await speak(state.scanning ? "Searching for discussions. Results will appear as they are evaluated."
      : phase === "awaiting_sources"
        ? "Connect your product sources first — Getuser needs a profile to match demand against."
        : phase === "insufficient_profile"
          ? "Your product analysis is still running — the first wave already works from a provisional read."
          : phase === "budget_exhausted"
            ? "Today's search budget is spent. The next scan resumes automatically at the next UTC day — you can also wait for the schedule."
            : phase === "finished_no_match"
              ? "Searches ran and found no matching demand yet. That is an honest result — try a scan after your next release, or widen what the product does."
              : "No qualified demand yet — discovery runs between your sessions. A silent scan is not a verdict on the market.");
    info("");
    return;
  }
  head("Demand cards", state.novelties.size ? hi(`${state.novelties.size} new since your last visit`) : undefined);
  for (const c of state.cards) {
    renderCard(c, state.novelties.has(c.id));
    info("");
  }
}

function applyEvent(state: State, ev: StreamEvent): string | null {
  switch (ev.type ?? "") {
    case "search.started":
      state.scanning = true;
      return "scan started";
    case "search.finished":
      state.scanning = false;
      return "scan finished";
    case "channel.progress":
      return ev.source ? `${ev.source} scanned` : null;
    case "signal.found":
      return ev.excerpt ? `signal: ${ev.excerpt.slice(0, 60)}` : "signal found";
    case "lead.projected":
      return "early lead — to confirm";
    case "opportunity.qualified":
      return `opportunity qualified — ${ev.decision ?? "review"}`;
    case "search.wave": {
      if (ev.action === "continue" || ev.action === "admitted") {
        return `wave ${ev.wave ?? "?"} ${ev.action === "admitted" ? "admitted" : "continues"}`;
      }
      return `wave chain stopped${ev.reason ? ` — ${ev.reason}` : ""}`;
    }
    default:
      return null;
  }
}

function footerFor(state: State, stream: StreamStatus): FooterState {
  if (stream.kind === "denied") return { mode: "denied" };
  if (stream.kind === "offline") return { mode: "offline", sinceSeconds: stream.retryInSeconds };
  if (stream.kind === "reconnecting") return { mode: "reconnecting", attemptIn: stream.inSeconds };
  if (stream.kind === "connecting") return { mode: "connecting" };
  const eng = state.engine as { status?: string; reason?: string; next_at?: string };
  if (eng.status === "paused") return { mode: "paused", reason: eng.reason };
  if (eng.status === "quota") return { mode: "quota", resumeAt: eng.next_at };
  if (state.scanning) {
    return { mode: "working", source: "discovery", stage: "scanning", counter: `${state.cards.length} cards` };
  }
  const last = state.runs[0];
  return {
    mode: "idle",
    lastChange: last ? `${last.status} — ${last.recorded} kept` : "no scan yet",
    at: last?.finished_at?.slice(11, 16),
  };
}

export async function discover(
  argv: string[],
  view: { returnOnQuit?: boolean } = {},
): Promise<void> {
  const { pid } = await needProject();
  await runView<State>(argv, {
    base: BASE, project: pid, engine: "discover",
    shortcuts: "q quit — scan continues server-side",
    returnOnQuit: view.returnOnQuit,
  }, {
    initial: () => load(pid),
    apply: applyEvent,
    render: state => renderBody(state, resolveMode(argv) === "live" && !!process.stderr.isTTY),
    liveSummary: state => [state.summary ? counters(state.summary) : "Discussion counts unavailable"],
    refreshSummary: async state => {
      state.summary = await api(`/v1/projects/${pid}/discover/summary`).catch(() => null) as Summary | null;
    },
    append: (_state, ev) => {
      if (ev.type === "opportunity.qualified") {
        return [`  ${warn("★")} ${bold(`new opportunity — ${ev.decision ?? "review"}`)} ${dim("· just arrived")}`];
      }
      if (ev.type === "signal.found" && ev.excerpt) {
        return [`  ${ok("+")} ${bold(stripCtl(ev.excerpt).slice(0, 72))} ${dim(`· ${ev.source ?? "?"}`)}`];
      }
      if (ev.type === "lead.projected") {
        return [`  ${warn("◇")} ${bold("early lead — to confirm")} ${dim(`· ${ev.source ?? "?"}`)}`];
      }
      return null;
    },
    items: (state) => state.cards.map((c) => ({
      id: c.id,
      line: `${DECISION_MARK[c.decision ?? ""] ?? dim("·")} ${excerptOf(c) || "(no excerpt)"}${state.novelties.has(c.id) ? hi(" new") : ""}`,
      open: cardLines(c, state.novelties.has(c.id)),
    })),
    toJson: (state) => ({ summary: state.summary, cards: state.cards, leads: state.leads, runs: state.runs, journey: state.journey }),
    engineStatus: (state, snap) => {
      state.engine = snap;
      state.journey = (snap.journey as Journey | undefined) ?? null;
      if (snap.status === "running") state.scanning = true;
    },
    footer: footerFor,
  });
}
