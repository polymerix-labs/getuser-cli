import { api } from "../api.js";
import { isJson, printJson, info, head, say, speak, note, banner, bold, dim, hi, ok, warn, accent } from "../out.js";
import { plural } from "../types.js";
import { needProject } from "./project.js";
import { BASE } from "../api.js";
import { runView, type StreamStatus } from "../live/view.js";
import type { FooterState } from "../live/footer.js";
import type { StreamEvent } from "../live/sse.js";

// What Getuser believes about your product — the trust anchor. Every claim
// carries a source or is labelled a hypothesis; corrections made anywhere
// show up here.

type Capability = {
  claim: string; status: string; source?: string; source_kind?: string;
  corrected?: boolean; hypothesis?: boolean;
};
type Profile = {
  status: string; tagline?: string; product_type?: string;
  capabilities: Capability[]; limitations: Capability[];
  audiences: string[]; hypotheses: Capability[]; unknowns: string[];
  sources: (string | { path?: string; kind?: string })[]; corrected: number;
  needs_review: string[]; last_synced_at: string | null;
};
type Changes = { changes: { at: string | null; events: { topic: string; capability_key: string; detail?: string }[] }[] };

const STATUS_MARK: Record<string, string> = {
  available: ok("●"), partial: hi("◐"), experimental: accent("◆"),
  planned: dim("○"), unknown: warn("?"),
};

function ago(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function src(c: Capability): string {
  return c.source ? ` ${dim(`· ${c.source}`)}` : "";
}

type State = { profile: Profile; engine: Record<string, unknown> };

async function load(pid: string): Promise<State> {
  const raw = await api(`/v1/projects/${pid}/product`) as Partial<Profile>;
  // Absence of data is a normal state, never a crash: a partial profile
  // renders what exists and labels what does not.
  const profile: Profile = {
    status: raw.status ?? "none",
    tagline: raw.tagline,
    product_type: raw.product_type,
    capabilities: raw.capabilities ?? [],
    limitations: raw.limitations ?? [],
    audiences: raw.audiences ?? [],
    hypotheses: raw.hypotheses ?? [],
    unknowns: raw.unknowns ?? [],
    sources: raw.sources ?? [],
    corrected: raw.corrected ?? 0,
    needs_review: raw.needs_review ?? [],
    last_synced_at: raw.last_synced_at ?? null,
  };
  return { profile, engine: {} };
}

function footerFor(state: State, stream: StreamStatus): FooterState {
  if (stream.kind === "denied") return { mode: "denied" };
  if (stream.kind === "offline") return { mode: "offline", sinceSeconds: stream.retryInSeconds };
  if (stream.kind === "reconnecting") return { mode: "reconnecting", attemptIn: stream.inSeconds };
  if (stream.kind === "connecting") return { mode: "connecting" };
  const eng = state.engine as { status?: string; reason?: string };
  if (eng.status === "analyzing" || eng.status === "running") {
    return { mode: "working", source: "product", stage: "analyzing", counter: `${state.profile.capabilities.length} capabilities` };
  }
  return {
    mode: "idle",
    lastChange: state.profile.last_synced_at ? `synced ${ago(state.profile.last_synced_at)}` : "no sync yet",
  };
}

export async function product(argv: string[]): Promise<void> {
  const pid = needProject();
  if (argv.includes("--changes")) return showChanges(pid, argv);
  await runView<State>(argv, {
    base: BASE, project: pid, engine: "product",
    shortcuts: "q quit — analysis continues server-side",
  }, {
    initial: () => load(pid),
    apply: (state, ev: StreamEvent) => {
      // Product events mean the persisted profile changed — re-reading
      // it never triggers computation, it just reads newer rows.
      if (ev.type === "capability.changed" || ev.type === "snapshot.ready"
        || ev.type === "delivery.verified" || ev.type === "delivery.invalidated"
        || ev.type === "snapshot.degraded") {
        void loadAndMerge(state);
        return `${ev.type.replace(".", " ")}`;
      }
      return null;
    },
    render: (state) => { void renderProfile(state.profile); },
    toJson: (state) => state.profile,
    engineStatus: (state, snap) => { state.engine = snap; },
    footer: footerFor,
  });
}

let merging = false;
async function loadAndMerge(state: State): Promise<void> {
  if (merging) return;
  merging = true;
  try {
    const fresh = await api(`/v1/projects/${needProject()}/product`) as Profile;
    state.profile = fresh;
  } catch { /* the old render stays — never blank on a failed refresh */ }
  finally { merging = false; }
}

async function renderProfile(p: Profile): Promise<void> {
  banner("What I believe about your product.");
  info("");
  if (p.status === "none") {
    await speak("No product data yet — I haven't analyzed anything. Connect a repo in the console and I'll build the profile.");
    info("");
    return;
  }
  if (p.status === "failed") {
    await speak("My last analysis failed — I'm still showing nothing rather than guessing. Try reconnecting the source.");
    info("");
    return;
  }
  if (p.tagline) await speak(bold(p.tagline));
  head("Capabilities", p.last_synced_at ? dim(`synced ${ago(p.last_synced_at)}`) : undefined);
  if (!p.capabilities.length) {
    say(`${dim("none found yet")} — the analysis ran but found no capability.`);
  }
  for (const c of p.capabilities) {
    const marks = [STATUS_MARK[c.status] ?? STATUS_MARK.unknown, bold(c.claim),
      c.hypothesis ? ` ${warn("· hypothesis")}` : "",
      c.corrected ? ` ${ok("· corrected")}` : "", src(c)];
    say(marks.join(" "));
  }
  if (p.limitations.length) {
    info("");
    head("Limitations");
    for (const c of p.limitations) say(`${warn("✗")} ${c.claim}${src(c)}`);
  }
  if (p.hypotheses.length) {
    info("");
    head("Hypotheses — claims without shipped evidence");
    for (const c of p.hypotheses) say(`${warn("?")} ${c.claim}${src(c)}`);
  }
  if (p.audiences.length) {
    info("");
    say(`${bold("Audiences:")} ${p.audiences.join(" · ")}`);
  }
  if (p.unknowns.length) {
    info("");
    head("Still unknown");
    for (const u of p.unknowns) say(`${dim("·")} ${u}`);
  }
  info("");
  const bits = [`${plural(p.sources.length, "source")}`];
  if (p.corrected) bits.push(`${p.corrected} correction${p.corrected > 1 ? "s" : ""} applied`);
  if (p.needs_review.length) bits.push(`${p.needs_review.length} correction${p.needs_review.length > 1 ? "s" : ""} need review`);
  note(`${bits.join(" · ")}. --changes for history, --json for machines.`);
  info("");
}

async function showChanges(pid: string, argv: string[]): Promise<void> {
  const data = await api(`/v1/projects/${pid}/product/changes`) as Changes;
  if (isJson(argv)) return printJson(data);
  banner("How my picture of your product changed.");
  info("");
  if (!data.changes.length) {
    await speak("No changes recorded yet — the profile has one stable version.");
  } else {
    for (const ch of data.changes) {
      head(ch.at ? new Date(ch.at).toLocaleString() : "unknown time");
      const ICON: Record<string, string> = {
        "product.capability.added": ok("+"),
        "product.capability.changed": hi("~"),
        "product.capability.removed": warn("-"),
      };
      for (const e of ch.events) {
        say(`${ICON[e.topic] ?? "·"} ${e.capability_key}${e.detail ? ` ${dim(`— ${e.detail}`)}` : ""}`);
      }
    }
  }
  info("");
}
