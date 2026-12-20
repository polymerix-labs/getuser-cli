import { api, BASE } from "../api.js";
import { isJson, printJson, info, head, say, speak, note, banner, bold, dim, hi, ok, warn, accent } from "../out.js";
import { plural, flag, pos } from "../types.js";
import { needProject } from "./project.js";
import { runView, type StreamStatus } from "../live/view.js";
import type { FooterState } from "../live/footer.js";
import type { StreamEvent } from "../live/sse.js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

// What Getuser believes about your product — a living profile (SWE-77).
// One unified view in the contract's order: state + version, value
// proposition and audiences, what changed since your last visit,
// capabilities / limits / hypotheses / unknowns, impact on demand,
// actions. --changes opens the SAME history, not a parallel one.
// Opening this view never triggers a snapshot — it reads what exists.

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
type ChangeEvent = { topic: string; capability_key: string; detail?: string };
type ChangeSet = { at: string | null; events: ChangeEvent[] };
type ImpactRow = {
  limitation: string; conversation_ids: string[]; conversations: number; signals_held: number;
};
type Delivery = { id: string; state: string; ref?: string; capability_key?: string; at?: string };

type State = {
  profile: Profile;
  changes: ChangeSet[];
  impact: ImpactRow[];
  deliveries: Delivery[];
  engine: Record<string, unknown>;
  sinceChanges: ChangeSet[];
  firstVisit: boolean;
};

const STATUS_MARK: Record<string, string> = {
  available: ok("●"), partial: hi("◐"), experimental: accent("◆"),
  planned: dim("○"), unknown: warn("?"),
};
const SUPPORT_LABEL: Record<string, string> = {
  available: "available", partial: "partial", experimental: "experimental",
  planned: "planned", unknown: "unverified",
};
const CHANGE_ICON: Record<string, string> = {
  "product.capability.added": ok("+ added"),
  "product.capability.changed": hi("~ changed"),
  "product.capability.removed": warn("- removed"),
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

// --- visits — "what changed while you were building" means since YOUR
// last visit, never a fake novelty list on first run --------------------

function visitsFile(): string {
  return join(homedir(), ".config", "getuser", "product-visits.json");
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
  const [changesRes, impactRes, deliveriesRes] = await Promise.all([
    api(`/v1/projects/${pid}/product/changes`).catch(() => ({ changes: [] })) as Promise<{ changes: ChangeSet[] }>,
    api(`/v1/projects/${pid}/product/impact`).catch(() => ({ impact: [] })) as Promise<{ impact: ImpactRow[] }>,
    api(`/v1/projects/${pid}/deliveries`).catch(() => ({ deliveries: [] })) as Promise<{ deliveries: Delivery[] }>,
  ]);
  const since = lastVisit(pid);
  const sinceChanges = since
    ? changesRes.changes.filter((c) => c.at && new Date(c.at) > new Date(since))
    : [];
  markVisit(pid);
  return {
    profile, changes: changesRes.changes, impact: impactRes.impact,
    deliveries: deliveriesRes.deliveries ?? [], engine: {},
    sinceChanges, firstVisit: !since,
  };
}

function deliveryStage(key: string, deliveries: Delivery[]): string | null {
  const d = deliveries.find((x) => x.capability_key === key || x.ref === key);
  if (!d) return null;
  return {
    commit: "in development", pr_open: "in development", merged: "merged",
    released: "deployed", verified: "verified", rollback: "rolled back",
  }[d.state] ?? d.state;
}

function renderChanges(sets: ChangeSet[], deliveries: Delivery[], empty: string): void {
  if (!sets.length) {
    note(empty, 4);
    return;
  }
  for (const ch of sets) {
    for (const e of ch.events) {
      const icon = CHANGE_ICON[e.topic] ?? dim("·");
      const stage = deliveryStage(e.capability_key, deliveries);
      const stageTxt = stage ? ` ${dim(`· ${stage}`)}` : "";
      const when = ch.at ? ` ${dim(`· ${ago(ch.at)}`)}` : "";
      say(`  ${icon} ${bold(e.capability_key)}${e.detail ? ` — ${e.detail}` : ""}${stageTxt}${when}`, 4);
    }
  }
}

async function renderBody(state: State): Promise<void> {
  const p = state.profile;
  banner("What I believe about your product.");
  info("");

  // 1 — state + version. Failed keeps showing the last valid dated
  // version; none explains what is missing and how to unblock.
  if (p.status === "none") {
    await speak("No product data yet — I'm waiting for the first analysis. Connect a source in the console; opening this view never triggers one.");
    info("");
    return;
  }
  if (p.status === "failed") {
    say(`${warn("✗")} the last analysis failed — showing nothing rather than guessing. Reconnect the source or retry from the console.`);
    info("");
    return;
  }
  say(`${dim("state:")} ${ok(p.status)}${p.last_synced_at ? ` ${dim(`· synced ${ago(p.last_synced_at)}`)}` : ""}`);

  // 2 — value proposition + audiences
  if (p.tagline) await speak(bold(p.tagline));
  if (p.audiences.length) say(`${bold("Audiences:")} ${p.audiences.join(" · ")}`);
  info("");

  // 3 — what changed while you were building. First visit: dated
  // baseline, never a fake novelty list.
  if (state.firstVisit) {
    head("What changed while you were building");
    note(`baseline established ${new Date().toISOString().slice(0, 10)} — this is the reference state, changes appear from your next visit.`, 4);
  } else {
    head("What changed while you were building",
      state.sinceChanges.length ? hi(`${state.sinceChanges.length} set${state.sinceChanges.length > 1 ? "s" : ""}`) : dim("nothing new"));
    renderChanges(state.sinceChanges, state.deliveries, "");
  }
  info("");

  // 4 — capabilities / limits / hypotheses / unknowns
  head("Capabilities");
  if (!p.capabilities.length) {
    say(`${dim("none found yet")} — the analysis ran but found no capability.`);
  }
  for (const c of p.capabilities) {
    const label = SUPPORT_LABEL[c.status] ?? "unverified";
    const marks = [STATUS_MARK[c.status] ?? STATUS_MARK.unknown, bold(c.claim),
      ` ${dim(`· ${label}`)}`,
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
  if (p.unknowns.length) {
    info("");
    head("Still unknown — missing information stays unknown");
    for (const u of p.unknowns) say(`${dim("·")} ${u}`);
  }

  // 5 — impact on demand: conversations are conversations, people are
  // people; the two counts are never merged.
  const held = state.impact.filter((r) => r.conversations > 0 || r.signals_held > 0);
  if (held.length) {
    info("");
    head("Impact on your users");
    for (const r of held) {
      const convos = r.conversations
        ? `${bold(String(r.conversations))} ${plural(r.conversations, "conversation")}`
        : "";
      const sigs = r.signals_held > r.conversations
        ? ` ${dim(`(+${r.signals_held - r.conversations} demand not yet in inbox)`)}` : "";
      say(`${warn("✗")} ${bold(r.limitation)} holds back ${convos || dim("no conversation")}${sigs}`);
      if (r.conversation_ids.length) {
        say(`  ${dim(`review: ${r.conversation_ids.slice(0, 6).join(" ")}`)}`, 4);
      }
    }
  }

  // 6 — actions + footer hints
  info("");
  const bits = [`${plural(p.sources.length, "source")}`];
  if (p.corrected) bits.push(`${p.corrected} correction${p.corrected > 1 ? "s" : ""} applied`);
  if (p.needs_review.length) bits.push(`${p.needs_review.length} correction${p.needs_review.length > 1 ? "s" : ""} need review`);
  note(`${bits.join(" · ")}. correct with: getuser product correct <capability> --status <s> --reason <why>. --changes for full history.`);
  info("");
}

function footerFor(state: State, stream: StreamStatus): FooterState {
  if (stream.kind === "denied") return { mode: "denied" };
  if (stream.kind === "offline") return { mode: "offline", sinceSeconds: stream.retryInSeconds };
  if (stream.kind === "reconnecting") return { mode: "reconnecting", attemptIn: stream.inSeconds };
  if (stream.kind === "connecting") return { mode: "connecting" };
  const eng = state.engine as { status?: string };
  if (eng.status === "analyzing" || eng.status === "running") {
    return { mode: "working", source: "product", stage: "analyzing", counter: `${state.profile.capabilities.length} capabilities` };
  }
  return {
    mode: "idle",
    lastChange: state.profile.last_synced_at ? `synced ${ago(state.profile.last_synced_at)}` : "no sync yet",
  };
}

let merging = false;
async function mergeProfile(state: State, pid: string): Promise<void> {
  if (merging) return;
  merging = true;
  try {
    const fresh = await load(pid);
    state.profile = fresh.profile;
    state.changes = fresh.changes;
    state.impact = fresh.impact;
    state.deliveries = fresh.deliveries;
    // note: fresh load re-marks the visit — the since-list of the
    // CURRENT view is preserved, because the user hasn't seen these yet.
  } catch { /* the old render stays — never blank on a failed refresh */ }
  finally { merging = false; }
}

export async function product(argv: string[]): Promise<void> {
  const pid = needProject();

  // Correction flow — pick a claim, motivated correction, preview,
  // confirm. Non-interactive form: flags carry everything.
  if (pos(argv)[0] === "correct") {
    const key = pos(argv)[1];
    if (!key || key === "correct") {
      const { fail } = await import("../out.js");
      fail(2, "getuser product correct <capability-key> --status <status> --reason <why>");
    }
    const status = flag(argv, "--status") ?? "";
    const reason = flag(argv, "--reason") ?? "";
    if (!status || !reason) {
      const { fail } = await import("../out.js");
      fail(2, "a correction needs --status and --reason — an unmotivated correction is not auditable");
    }
    const p = await api(`/v1/projects/${pid}/product`) as Profile;
    const current = [...p.capabilities, ...p.limitations].find((c) => c.claim === key || c.claim?.startsWith(key));
    // preview — the diff before anything is written
    banner("Correction preview — nothing written yet.");
    info("");
    say(`  claim:    ${bold(key)}`);
    say(`  before:   ${current ? current.status : dim("unknown claim — will be created as a correction")}`);
    say(`  after:    ${hi(status)}`);
    say(`  reason:   ${reason}`);
    info("");
    if (!argv.includes("--yes")) {
      const { fail } = await import("../out.js");
      fail(2, "preview only — re-run with --yes to apply. corrections always show their diff first.");
    }
    const res = await api(`/v1/projects/${pid}/product/capabilities/${encodeURIComponent(key)}`, {
      method: "PATCH", body: { patch: { status, reason } },
    }) as { state?: string };
    say(`  ${ok("✓")} correction recorded${res.state === "needs_review" ? " — pending review" : " and applied"}. it survives the next snapshot or comes back explained, never silently dropped.`);
    info("");
    return;
  }

  if (argv.includes("--changes")) return showChanges(pid, argv);

  await runView<State>(argv, {
    base: BASE, project: pid, engine: "product",
    shortcuts: "q quit — analysis continues server-side",
  }, {
    initial: () => load(pid),
    apply: (state, ev: StreamEvent) => {
      if (ev.type === "capability.changed" || ev.type === "snapshot.ready"
        || ev.type === "delivery.verified" || ev.type === "delivery.invalidated"
        || ev.type === "snapshot.degraded") {
        void mergeProfile(state, pid);
        return `${ev.type.replace(/\./g, " ")}`;
      }
      return null;
    },
    render: (state) => { void renderBody(state); },
    append: (_state, ev) => {
      // an injected event updates the affected line incrementally —
      // never a double count on replay (dedupe is upstream, by uid)
      if (ev.type === "delivery.verified") {
        return [`  ${ok("✓")} ${bold("delivery verified")} ${dim(`· ${ev.source ?? ""}`)}`];
      }
      if (ev.type === "capability.changed" && ev.excerpt) {
        return [`  ${hi("~")} ${bold(ev.excerpt.slice(0, 72))} ${dim("· just changed")}`];
      }
      return null;
    },
    toJson: (state) => ({
      profile: state.profile, changes: state.changes, impact: state.impact,
      deliveries: state.deliveries,
    }),
    engineStatus: (state, snap) => { state.engine = snap; },
    footer: footerFor,
  });
}

async function showChanges(pid: string, argv: string[]): Promise<void> {
  // --changes opens the SAME history the main view renders — one record.
  const data = await api(`/v1/projects/${pid}/product/changes`) as { changes: ChangeSet[] };
  if (isJson(argv)) return printJson(data);
  banner("How my picture of your product changed.");
  info("");
  if (!data.changes.length) {
    await speak("No changes recorded yet — the profile has one stable version.");
  } else {
    for (const ch of data.changes) {
      head(ch.at ? new Date(ch.at).toLocaleString() : "unknown time");
      for (const e of ch.events) {
        say(`${CHANGE_ICON[e.topic] ?? "·"} ${e.capability_key}${e.detail ? ` ${dim(`— ${e.detail}`)}` : ""}`);
      }
    }
  }
  info("");
}
