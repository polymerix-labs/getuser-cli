import { api, BASE } from "../api.js";
import { isJson, printJson, info, fail, head, say, speak, banner, bold, dim, hi, ok, warn } from "../out.js";
import { needProject } from "./project.js";
import { runView, type StreamStatus } from "../live/view.js";
import type { FooterState } from "../live/footer.js";
import type { StreamEvent } from "../live/sse.js";

// Discovery: what's already been seen, and — when following — what
// arrives while you watch. The search runs server-side; closing the
// terminal never cancels it. Snapshot, cursor, keyboard and footer are
// the shared SWE-75 machinery — nothing here reimplements them.

type Signal = {
  id: string; channel: string; external_id: string; title?: string;
  context?: { title?: string; place?: string };
  canonical_url?: string; classification?: { class?: string; problem?: string };
  decision?: string; last_seen_at?: string;
};
type Run = { id: string; trigger: string; status: string; scanned: number; recorded: number; finished_at?: string };

type State = {
  runs: Run[];
  signals: Signal[];
  scanning: boolean;
  engine: Record<string, unknown>;
};

const DECISION_MARK: Record<string, string> = {
  recommend: ok("★"), show: hi("◆"), help: ok("●"),
  follow_up: warn("↺"), learn: dim("·"), skip: dim("—"), ask: hi("?"),
};

async function load(pid: string): Promise<State> {
  const [runs, feed] = await Promise.all([
    api(`/v1/projects/${pid}/discovery`) as Promise<{ runs: Run[] }>,
    api(`/v1/projects/${pid}/signals?limit=25`) as Promise<{ signals: Signal[] }>,
  ]);
  const last = runs.runs[0];
  return {
    runs: runs.runs,
    signals: feed.signals,
    scanning: !!last && !last.finished_at && last.status !== "failed",
    engine: {},
  };
}

async function renderBody(state: State): Promise<void> {
  banner("Who's looking for what you built.");
  info("");
  const last = state.runs[0];
  if (last) {
    say(`${dim("last scan:")} ${last.status} — ${last.scanned} read, ${last.recorded} kept ${dim(`(${last.trigger})`)}`);
    info("");
  }
  if (!state.signals.length) {
    await speak("No signals yet — discovery runs between your sessions; check back or keep watching.");
    info("");
    return;
  }
  head("Recent signals");
  for (const s of state.signals) {
    const mark = DECISION_MARK[s.decision ?? ""] ?? dim("·");
    const cls = s.classification?.class ? ` ${dim(s.classification.class)}` : "";
    const title = s.context?.title ?? s.title ?? s.external_id;
    say(`${mark} ${bold(title.slice(0, 72))}${cls} ${dim(`· ${s.channel}`)}`);
  }
  info("");
}

function applyEvent(state: State, ev: StreamEvent): string | null {
  const engine = ev.engine as string | undefined;
  void engine;
  switch (ev.type ?? "") {
    case "search.started":
      state.scanning = true;
      return "scan started";
    case "search.finished":
      state.scanning = false;
      return `scan finished — ${(ev as unknown as { scanned?: number }).scanned ?? "?"} read`;
    case "channel.progress":
      return ev.source ? `${ev.source} scanned` : null;
    case "signal.found": {
      const title = ev.excerpt ?? ev.ref ?? "new signal";
      const channel = ev.source ?? "?";
      // Dedupe by stable identity: overlap replays never double a row.
      if (!state.signals.some((s) => s.external_id === ev.ref || s.canonical_url === ev.ref)) {
        state.signals.unshift({
          id: ev.uid, channel, external_id: ev.ref ?? ev.uid,
          title, decision: ev.decision ?? undefined,
        });
        state.signals = state.signals.slice(0, 25);
      }
      return `signal: ${title.slice(0, 60)}`;
    }
    case "opportunity.qualified":
      return `opportunity qualified — ${ev.decision ?? "review"}`;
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
    return { mode: "working", source: "discovery", stage: "scanning", counter: `${state.signals.length} signals` };
  }
  const last = state.runs[0];
  return {
    mode: "idle",
    lastChange: last ? `${last.status} — ${last.recorded} kept` : "no scan yet",
    at: last?.finished_at?.slice(11, 16),
  };
}

export async function discover(argv: string[]): Promise<void> {
  const pid = needProject();
  await runView<State>(argv, {
    base: BASE, project: pid, engine: "discover",
    shortcuts: "q quit — scan continues server-side",
  }, {
    initial: () => load(pid),
    apply: applyEvent,
    render: (state) => { void renderBody(state); },
    append: (state, ev) => {
      // Incremental rows for the events that change the visible list —
      // the rest of the screen stays exactly where it was.
      if (ev.type === "signal.found") {
        const title = (ev.excerpt ?? ev.ref ?? "new signal").slice(0, 72);
        return [`  ${ok("+")} ${bold(title)} ${dim(`· ${ev.source ?? "?"}`)}`];
      }
      if (ev.type === "opportunity.qualified") {
        return [`  ${warn("★")} ${bold(`opportunity — ${ev.decision ?? "review"}`)} ${dim(`· ${ev.source ?? ""}`)}`];
      }
      if (ev.type === "search.finished") return [`  ${dim("— scan finished, watching for the next one")}`];
      return null;
    },
    toJson: (state) => ({ runs: state.runs, signals: state.signals }),
    engineStatus: (state, snap) => { state.engine = snap; if (snap.status === "running") state.scanning = true; },
    footer: footerFor,
  });
}
