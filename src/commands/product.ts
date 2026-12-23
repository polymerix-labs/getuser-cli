import { api, ApiError, BASE } from "../api.js";
import { isJson, printJson, info, head, say, speak, note, banner, bold, dim, hi, ok, warn, accent, fail } from "../out.js";
import { flag, plural, pos } from "../types.js";
import { needProject } from "./project.js";
import { runView, type StreamStatus } from "../live/view.js";
import { stripCtl } from "../live/cells.js";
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
  corrected?: boolean; hypothesis?: boolean; key?: string;
  revision?: string; corrected_by?: string;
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
  limitation: string; conversation_ids: string[];
  conversation_refs?: ConvoRef[];
  conversations: number; signals_held: number;
};
type ConvoRef = {
  id: string; state?: string; channel?: string; ref?: string;
  counterpart?: string; last_message_at?: string; blocking?: boolean;
};
type RelatedRow = {
  subject: string; conversation_refs: ConvoRef[]; blocked: number;
};
type Delivery = {
  change_ref: string; refs?: string[]; stage?: string;
  delivery_stage?: string; channel?: string; version?: string;
  environment?: string; available?: boolean;
  verified_at?: string | null;
  proof?: { kind?: string; ref?: string; at?: string; environment?: string } | null;
  invalidated_at?: string | null; invalidation_reason?: string | null;
};

type State = {
  profile: Profile;
  changes: ChangeSet[];
  impact: ImpactRow[];
  deliveries: Delivery[];
  related: RelatedRow[];
  deliveriesMore: string | null;
  changesMore: string | null;
  // a failed read is not an empty result — each resource marks itself
  // unavailable and keeps its last valid data on refresh
  errors: { changes?: string; impact?: string; deliveries?: string };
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
  const errors: State["errors"] = {};
  const err = (e: unknown) => (e instanceof Error ? e.message : String(e)).split("\n")[0].slice(0, 80);
  const [changesRes, impactRes, deliveriesRes] = await Promise.all([
    (api(`/v1/projects/${pid}/product/changes`) as Promise<{ changes: ChangeSet[]; next_cursor?: string }>)
      .catch((e): { changes: ChangeSet[]; next_cursor?: string } => { errors.changes = err(e); return { changes: [] }; }),
    (api(`/v1/projects/${pid}/product/impact`) as Promise<{ impact: ImpactRow[]; related?: RelatedRow[] }>)
      .catch((e): { impact: ImpactRow[]; related?: RelatedRow[] } => { errors.impact = err(e); return { impact: [] }; }),
    (api(`/v1/projects/${pid}/deliveries`) as Promise<{ deliveries: Delivery[]; next_cursor?: string }>)
      .catch((e): { deliveries: Delivery[]; next_cursor?: string } => { errors.deliveries = err(e); return { deliveries: [] }; }),
  ]);
  const since = lastVisit(pid);
  const sinceChanges = since
    ? changesRes.changes.filter((c) => c.at && new Date(c.at) > new Date(since))
    : [];
  markVisit(pid);
  return {
    profile, changes: changesRes.changes, impact: impactRes.impact,
    deliveries: deliveriesRes.deliveries ?? [],
    related: impactRes.related ?? [],
    deliveriesMore: deliveriesRes.next_cursor ?? null,
    changesMore: changesRes.next_cursor ?? null,
    errors, engine: {}, sinceChanges, firstVisit: !since,
  };
}

function deliveryStage(key: string, deliveries: Delivery[]): string | null {
  const d = deliveries.find((x) => x.change_ref === key
    || (x.refs ?? []).includes(key));
  if (!d) return null;
  const label = (d.delivery_stage ?? d.stage ?? "").replace(/_/g, " ");
  if (d.invalidated_at) return `${label} · rolled back`;
  return label || null;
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
  if (state.errors.changes) {
    head("What changed while you were building");
    say(`${warn("✗")} change history unavailable — ${dim(state.errors.changes)}`);
  } else if (state.firstVisit) {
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
  if (state.errors.impact) {
    info("");
    head("Impact on your users");
    say(`${warn("✗")} impact unavailable — ${dim(state.errors.impact)}`);
  } else {
    const held = state.impact.filter((r) => r.conversations > 0 || r.signals_held > 0);
    if (held.length) {
      info("");
      head("Impact on your users");
      for (const r of held) {
        const convos = r.conversations
          ? bold(plural(r.conversations, "conversation"))
          : "";
        const sigs = r.signals_held > r.conversations
          ? ` ${dim(`(+${r.signals_held - r.conversations} demand not yet in inbox)`)}` : "";
        say(`${warn("✗")} ${bold(r.limitation)} holds back ${convos || dim("no conversation")}${sigs}`);
      }
      note(`select a limitation and press Enter to review the held conversations`, 4);
    }
  }

  // 6 — actions + footer hints
  info("");
  const bits = [`${plural(p.sources.length, "source")}`];
  if (p.corrected) bits.push(`${p.corrected} correction${p.corrected > 1 ? "s" : ""} applied`);
  if (p.needs_review.length) bits.push(`${p.needs_review.length} correction${p.needs_review.length > 1 ? "s" : ""} need review`);
  if (state.deliveriesMore) bits.push("deliveries continue beyond this page");
  if (state.errors.deliveries) bits.push(`deliveries unavailable — ${state.errors.deliveries}`);
  note(`${bits.join(" · ")}. Correct a claim: getuser product correct <capability> --status <s> --reason <why> · --changes for full history.`);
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
    state.related = fresh.related;
    state.deliveriesMore = fresh.deliveriesMore;
    state.changesMore = fresh.changesMore;
    state.errors = fresh.errors;
    // note: fresh load re-marks the visit — the since-list of the
    // CURRENT view is preserved, because the user hasn't seen these yet.
  } catch { /* the old render stays — never blank on a failed refresh */ }
  finally { merging = false; }
}

export async function product(argv: string[]): Promise<void> {
  // Invalid argv fails before ANY request — needProject's destination
  // probes must not fire for a command that cannot run anyway.
  if (pos("product", argv)[0] === "correct") validateCorrectArgs(argv);
  const { pid } = await needProject();

  if (pos("product", argv)[0] === "correct") return correct(pid, argv);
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
    render: renderBody,
    items: (state) => [
      ...state.profile.capabilities.map((c) => {
      const label = SUPPORT_LABEL[c.status] ?? "unverified";
      const mark = STATUS_MARK[c.status] ?? STATUS_MARK.unknown;
      const open = [
        `  ${mark} ${bold(c.claim)}`,
        `    ${dim(`status: ${label}`)}${src(c)}`,
      ];
      if (c.hypothesis) open.push(`    ${warn("· hypothesis — no shipped evidence")}`);
      if (c.corrected) open.push(`    ${ok("· corrected by you")}`);
      const del = state.deliveries.find((d) => d.change_ref === c.claim
        || (d.refs ?? []).includes(c.claim));
      if (del) {
        const stage = (del.delivery_stage ?? del.stage ?? "").replace(/_/g, " ");
        const v = del.version ? `@${del.version}` : "";
        open.push(`    ${dim(`delivery: ${stage} ${v} · ${del.change_ref}`)}`);
        if (del.proof?.ref) {
          open.push(`    ${dim(`proof: ${del.proof.kind ?? "event"} · ${del.proof.ref}${del.proof.at ? ` · ${del.proof.at.slice(0, 10)}` : ""}`)}`);
        }
      }
      // Review conversations — the threads filtered to this claim,
      // blocked ones marked. Returning keeps the same selection.
      const rel = state.related.find((r) => r.subject === c.claim);
      if (rel && rel.conversation_refs.length) {
        open.push(`    ${bold("Conversations")} ${dim(`(${rel.conversation_refs.length} thread${rel.conversation_refs.length > 1 ? "s" : ""}${rel.blocked ? `, ${rel.blocked} blocked` : ""})`)}`);
        for (const cv of rel.conversation_refs) {
          open.push(`    ${cv.blocking ? warn("▸ blocked") : dim("▸")} ${dim(`${cv.channel ?? "?"} · ${cv.ref ?? cv.id}`)}${cv.state ? ` · ${cv.state}` : ""}`);
        }
      }
      return { id: `cap:${c.claim}`, line: `${mark} ${c.claim}`, open };
    }),
    // Held-back limitations are selectable too: Enter opens the filtered
    // conversation list for exactly this blocker — review, never a dump.
    ...state.impact
      .filter((r) => r.conversations > 0)
      .map((r) => {
        const refs = r.conversation_refs ?? [];
        const open = [
          `  ${warn("✗")} ${bold(r.limitation)} — ${plural(r.conversations, "conversation")} blocked`,
          ...(refs.length
            ? refs.map((cv) =>
                `    ${dim(`${cv.channel ?? "?"} · ${cv.ref ?? cv.id}`)}${cv.state ? ` · ${cv.state}` : ""}${cv.counterpart ? ` ${dim(`· ${cv.counterpart}`)}` : ""}${cv.last_message_at ? ` ${dim(`· ${ago(cv.last_message_at)}`)}` : ""}`)
            : r.conversation_ids.map((id) => `    ${dim(id)}`)),
          `    ${dim(`open any thread in getuser inbox — filtered to these ${r.conversation_ids.length} id(s)`)}`,
        ];
        return {
          id: `lim:${r.limitation}`,
          line: `${warn("✗")} ${r.limitation} ${dim(`· ${plural(r.conversations, "conversation")} held`)}`,
          open,
        };
      }),
    ],
    append: (_state, ev) => {
      // an injected event updates the affected line incrementally —
      // never a double count on replay (dedupe is upstream, by uid)
      if (ev.type === "delivery.verified") {
        return [`  ${ok("✓")} ${bold("delivery verified")} ${dim(`· ${ev.source ?? ""}`)}`];
      }
      if (ev.type === "capability.changed" && ev.excerpt) {
        return [`  ${hi("~")} ${bold(stripCtl(ev.excerpt).slice(0, 72))} ${dim("· just changed")}`];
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
  // The bound is explicit: a next_cursor continues the page, it is
  // never silently truncated.
  const ci = argv.indexOf("--cursor");
  const cursor = ci >= 0 ? argv[ci + 1] : null;
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const data = await api(`/v1/projects/${pid}/product/changes${qs}`) as
    { changes: ChangeSet[]; next_cursor?: string };
  if (isJson(argv)) return printJson(data);
  banner("How my picture of your product changed.");
  info("");
  if (!data.changes.length) {
    await speak(cursor ? "End of the recorded history." : "No changes recorded yet — the profile has one stable version.");
  } else {
    for (const ch of data.changes) {
      head(ch.at ? new Date(ch.at).toLocaleString() : "unknown time");
      for (const e of ch.events) {
        say(`${CHANGE_ICON[e.topic] ?? "·"} ${e.capability_key}${e.detail ? ` ${dim(`— ${e.detail}`)}` : ""}`);
      }
    }
  }
  if (data.next_cursor) {
    note(`history continues — getuser product --changes --cursor ${data.next_cursor}`, 4);
  }
  info("");
}

// ── SWE-106 — correction: select unambiguously, preview, consent on the
// shown revision, 409 → re-read (never an automatic overwrite) ────────

const CORRECTABLE_STATUSES = ["available", "partial", "experimental",
  "planned", "unsupported", "unknown"];

function validateCorrectArgs(argv: string[]): void {
  const query = pos("product", argv)[1];
  const status = flag(argv, "--status");
  const reason = flag(argv, "--reason");
  if (!query || !status || !reason) {
    fail(2, "usage: getuser product correct <capability> --status <s> --reason <why> — a correction without a motif is not auditable");
  }
  if (!CORRECTABLE_STATUSES.includes(status!)) {
    fail(2, `usage: --status must be one of: ${CORRECTABLE_STATUSES.join(", ")}`);
  }
}

async function correct(pid: string, argv: string[]): Promise<void> {
  validateCorrectArgs(argv);
  const query = pos("product", argv)[1]!;
  const status = flag(argv, "--status")!;
  const reason = flag(argv, "--reason")!;
  const yes = argv.includes("--yes");
  const profile = await api(`/v1/projects/${pid}/product`) as
    { capabilities: Capability[]; limitations: Capability[] };
  const caps = [...(profile.capabilities ?? []),
                ...(profile.limitations ?? [])];

  // Resolution: exact key wins; a unique prefix resolves; several
  // matches need an explicit human pick — refusal writes nothing.
  let matches = caps.filter((c) => c.key === query || c.claim === query);
  if (!matches.length) {
    matches = caps.filter((c) =>
      (c.key ?? "").startsWith(query!) || c.claim.startsWith(query!));
  }
  if (!matches.length) {
    fail(2, `unknown capability "${query}" — candidates: ${
      caps.map((c) => c.key ?? c.claim).join(", ") || "none"}`);
  }
  let cap: Capability;
  if (matches.length === 1) {
    cap = matches[0];
  } else if (!process.stdin.isTTY) {
    fail(2, `"${query}" matches ${matches.map((m) => m.key ?? m.claim).join(", ")} — repeat with the full key; nothing was written`);
  } else {
    const picked = await pickClaim(matches);
    if (!picked) fail(2, "selection cancelled — nothing was written");
    cap = picked;
  }
  const key = cap.key ?? cap.claim;

  // Preview before/after + the exact scope and revision being consented.
  say(`  ${bold("Correction preview")}`);
  say(`  claim:    ${cap.claim}`);
  say(`  before:   ${cap.status}${cap.corrected ? ` ${dim("(already corrected)")}` : ""}`);
  say(`  after:    ${status}`);
  say(`  scope:    key ${key} · revision ${cap.revision ?? "unversioned"}`);
  say(`  reason:   ${reason}`);
  if (!yes) {
    if (!process.stdin.isTTY) {
      fail(2, "preview only — re-run with --yes to apply; corrections always show their diff first");
    }
    const answer = await promptLine("type yes to apply the correction: ");
    if (answer.trim() !== "yes") {
      fail(2, "correction refused — nothing was written");
    }
  }

  try {
    const res = await api(
      `/v1/projects/${pid}/product/capabilities/${encodeURIComponent(key)}`,
      { method: "PATCH",
        body: { patch: { status }, reason,
                expected_revision: cap.revision } }) as
      { state: string; revision?: string };
    say(`  ${ok("✓")} correction applied — it survives the next snapshot or comes back explained. revision ${res.revision ?? "?"}`);
    info("");
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) {
      // 409 → re-read, show the current truth, stop. No auto-reapply.
      const fresh = await api(`/v1/projects/${pid}/product`) as
        { capabilities: Capability[]; limitations: Capability[] };
      const cur = [...(fresh.capabilities ?? []),
                   ...(fresh.limitations ?? [])]
        .find((c) => (c.key ?? c.claim) === key);
      say(`  ${warn("the version you previewed changed")} — now ${cur?.status ?? "?"} (revision ${cur?.revision ?? "?"})`);
      fail(4, "re-read done — confirm on the shown version and re-run; nothing was overwritten");
    }
    throw e;
  }
}

function pickClaim(matches: Capability[]): Promise<Capability | null> {
  const stdin = process.stdin;
  const out = process.stderr;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");
  let sel = 0;
  const draw = () => {
    out.write("\x1b[2J\x1b[H");
    say(`  ${bold("Ambiguous — pick the claim to correct:")}`);
    matches.forEach((m, i) => {
      say(`  ${i === sel ? hi("▸") : " "} ${m.key ?? m.claim} ${dim(`— ${m.claim} (${m.status})`)}`);
    });
    say(dim("  [↑/k ↓/j] move · [enter] select · [q/esc] cancel"));
  };
  draw();
  return new Promise((resolve) => {
    const done = (v: Capability | null) => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeAllListeners("data");
      out.write("\x1b[2J\x1b[H");
      resolve(v);
    };
    stdin.on("data", (k: string) => {
      if (k === "" || k === "q" || k === "\x1b") return done(null);
      if (k === "\x1b[A" || k === "k") sel = Math.max(0, sel - 1);
      else if (k === "\x1b[B" || k === "j") sel = Math.min(matches.length - 1, sel + 1);
      else if (k === "\r") return done(matches[sel]);
      draw();
    });
  });
}

function promptLine(label: string): Promise<string> {
  return new Promise((res) => {
    const stdin = process.stdin;
    process.stderr.write(`  ${label}`);
    stdin.resume();
    stdin.setEncoding("utf8");
    let buf = "";
    const onData = (chunk: string) => {
      // Canonical mode delivers the whole line as one chunk — iterate.
      for (const k of chunk) {
        if (k === "\u0003") {
          fail(2, "correction refused — nothing was written");
        }
        if (k === "\r" || k === "\n") {
          stdin.removeListener("data", onData);
          stdin.pause();
          process.stderr.write("\n");
          res(buf);
          return;
        } else if (k === "\u007f") buf = buf.slice(0, -1);
        else buf += k;
      }
    };
    stdin.on("data", onData);
  });
}
