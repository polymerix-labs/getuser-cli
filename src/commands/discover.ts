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
type MatchDetail = {
  observed?: string; goal?: string; market_fit?: string; value?: string;
  timing?: string; counterevidence?: string; next_step?: string;
};
type Card = {
  id: string; channel: string; community?: string; age?: string; seen_at?: string; author?: string;
  excerpt?: string; link?: string; problem?: string; intent?: string;
  need?: string; decision?: string; fit?: string;
  matched_capabilities?: string[]; blocking_limitations?: string[];
  rationale?: string; confidence?: number; next_step?: string;
  qualification?: string; match_detail?: MatchDetail;
  source_visibility?: string;
};
type Run = { id: string; trigger: string; status: string; scanned: number; recorded: number; finished_at?: string };
type Journey = { phase?: string; detail?: string };
type State = {
  review: boolean;
  summary: Summary | null;
  cards: Card[];
  runs: Run[];
  scanning: boolean;
  engine: Record<string, unknown>;
  journey: Journey | null;
  novelties: Set<string>;
  announced: Set<string>;
};

const DECISION_MARK: Record<string, string> = {
  recommend: ok("★"), show: hi("◆"), help: ok("●"),
  follow_up: warn("↺"), learn: dim("·"), skip: dim("—"), ask: hi("?"),
};
const FIT_LABEL: Record<string, string> = {
  exact: ok("exact fit"), adjacent: warn("adjacent"), off_topic: dim("off topic"),
  undecided: dim("undecided"),
};
const QUALIFICATION_LABEL: Record<string, string> = {
  very_strong: ok("very strong prospect"), strong: ok("strong prospect"),
  weak: warn("weak prospect"), insufficient: dim("insufficient fit"),
  off_target: dim("off target"),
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

async function fetchCards(pid: string, review: boolean): Promise<Card[]> {
  const res = await api(`/v1/projects/${pid}/discover/cards?limit=25${review ? "&review=true" : ""}`) as { cards: Card[] };
  return res.cards;
}

async function load(pid: string, review: boolean): Promise<State> {
  const [summary, cards, runs] = await Promise.all([
    api(`/v1/projects/${pid}/discover/summary`).catch(() => null) as Promise<Summary | null>,
    fetchCards(pid, review),
    api(`/v1/projects/${pid}/discovery`) as Promise<{ runs: Run[] }>,
  ]);
  const visitKey = review ? `${pid}:review` : pid;
  const since = lastVisit(visitKey);
  const novelties = new Set<string>();
  if (since) {
    for (const c of cards) {
      const seen = c.seen_at ?? c.age;
      if (seen && new Date(seen) > new Date(since)) novelties.add(c.id);
    }
  } else {
    for (const c of cards) novelties.add(c.id);
  }
  markVisit(visitKey);
  const last = runs.runs[0];
  return {
    summary, cards, review,
    runs: runs.runs,
    scanning: !!last && !last.finished_at && last.status !== "failed",
    engine: {}, journey: null, novelties, announced: new Set<string>(),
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
  const qual = c.qualification
    ? `  ${QUALIFICATION_LABEL[c.qualification] ?? c.qualification}` : "";
  const fresh = isNew ? hi(" new") : "";
  const where = [c.author && stripCtl(c.author), c.channel, c.community].filter(Boolean).join(" · ");
  const out = [
    `  ${mark} ${bold(excerptOf(c) || "(no excerpt)")}${fresh}`,
    `    ${dim(where)}${c.age ? ` ${dim("·")} ${ago(c.age)}` : ""}  ${fit}${qual}`,
  ];
  const lines: string[] = [];
  if (c.problem) lines.push(`problem: ${c.problem}`);
  if (c.intent) lines.push(`intent: ${c.intent}`);
  if (c.need) lines.push(`need: ${c.need}`);
  const md = c.match_detail;
  if (md?.observed) lines.push(`observed: ${md.observed}`);
  if (md?.goal) lines.push(`goal: ${md.goal}`);
  if (md?.market_fit && md.market_fit !== "none") {
    lines.push(`market fit: ${md.market_fit}`);
  }
  if (md?.value) lines.push(`value: ${md.value}`);
  if (md?.timing) lines.push(`timing: ${md.timing}`);
  if (md?.counterevidence) lines.push(`limits: ${md.counterevidence}`);
  if (md?.next_step) lines.push(`approach: ${md.next_step}`);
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
  banner(state.review ? "Possible fits and people to revisit." : "Who's looking for what you built.");
  if (state.review) say(dim("These discussions do not count toward qualified results."));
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
  if (!state.cards.length) {
    if (state.review) {
      say("No additional discussions to review.");
      return;
    }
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
  head(state.review ? "For review" : "Demand cards", state.novelties.size ? hi(`${state.novelties.size} new since your last visit`) : undefined);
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
    initial: () => load(pid, argv.includes("--review")),
    apply: applyEvent,
    render: state => renderBody(state, resolveMode(argv) === "live" && !!process.stderr.isTTY),
    liveSummary: state => [state.summary ? counters(state.summary) : "Discussion counts unavailable"],
    refreshSummary: async state => {
      state.summary = await api(`/v1/projects/${pid}/discover/summary`).catch(() => null) as Summary | null;
    },
    refreshItems: async (state, ev) => {
      // A qualified opportunity must become a real card without a
      // resync — reload only the bounded card projection.
      if (ev.type !== "opportunity.qualified") return;
      const fresh = await fetchCards(pid, state.review).catch(() => null);
      if (!fresh) return;
      const known = new Set(state.cards.map((c) => c.id));
      for (const c of fresh) if (!known.has(c.id)) state.novelties.add(c.id);
      state.cards = fresh;
    },
    append: (state, ev) => {
      if (ev.type === "opportunity.qualified") {
        const card = ev.signal_id
          ? state.cards.find((c) => c.id === ev.signal_id) : undefined;
        if (card && !state.announced.has(card.id)) {
          state.announced.add(card.id);
          return cardLines(card, state.novelties.has(card.id));
        }
        return [`  ${warn("★")} ${bold(`new opportunity — ${ev.decision ?? "review"}`)} ${dim("· just arrived")}`];
      }
      if (ev.type === "signal.found" && ev.excerpt) {
        return [`  ${ok("+")} ${bold(stripCtl(ev.excerpt).slice(0, 72))} ${dim(`· ${ev.source ?? "?"}`)}`];
      }
      return null;
    },
    items: (state) => state.cards.map((c) => ({
      id: c.id,
      line: `${DECISION_MARK[c.decision ?? ""] ?? dim("·")} ${excerptOf(c) || "(no excerpt)"}${state.novelties.has(c.id) ? hi(" new") : ""}`,
      open: cardLines(c, state.novelties.has(c.id)),
    })),
    toJson: (state) => ({ summary: state.summary, cards: state.cards, runs: state.runs, journey: state.journey }),
    engineStatus: (state, snap) => {
      state.engine = snap;
      state.journey = (snap.journey as Journey | undefined) ?? null;
      if (snap.status === "running") state.scanning = true;
    },
    footer: footerFor,
  });
}
