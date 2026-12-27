// Standalone stub API for the routing tests — must run in its own
// process: the tests drive the CLI with spawnSync, which would block a
// stub living in the test runner's event loop.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

// SWE-92 — onboarding scenarios are scriptable: tests write a JSON control
// file whose path is passed as STUB_CONTROL; every request re-reads it so
// scenarios can evolve mid-run (device-login style sequencing included).
function control() {
  try {
    return process.env.STUB_CONTROL ? JSON.parse(readFileSync(process.env.STUB_CONTROL, "utf8")) : {};
  } catch { return {}; }
}

const PID = "prj_smoke";
// STUB_STATUS=401 makes every API call unauthorized (expired-session test).
const FORCED = process.env.STUB_STATUS ? Number(process.env.STUB_STATUS) : 0;
// Device-login simulation: two pending answers then the token. With
// STUB_DENY_LOGIN=1 the first exchange is a refusal; a later attempt can
// still complete, proving that a refusal is not a terminal state.
let exchanges = 0;
let denyLogin = process.env.STUB_DENY_LOGIN === "1";
// SWE-05 — set once the stream emits opportunity.qualified; the cards
// endpoint then serves the late card, mirroring a verdict persisted
// after the view's first load.
let qualifiedSent = false;
const LOGIN_ROUTES = [
  [/^POST \/v1\/sessions\/device$/, () => ({
    device_code: "dc_test", user_code: "UC-TEST",
    verification_uri: "http://localhost/verify", interval: 0, expires_in: 30 })],
  [/^POST \/v1\/sessions\/exchange$/, () => {
    if (denyLogin) {
      denyLogin = false;
      return { __status: 400, code: "access_denied" };
    }
    exchanges += 1;
    return exchanges < 3
      ? { __status: 400, code: "authorization_pending" }
      : { access_token: "tok_new" };
  }],
];

const onboarding = [
  [/^GET \/v1\/onboarding$/, () => control().flow
    ?? { step: "done", done: true, context: {}, console_url: "http://localhost/console" }],
  [/^POST \/v1\/onboarding\/advance$/, (body) => ({
    step: body.step, done: body.step === "done",
    next: body.step === "done" ? null : "next",
    context: body.context ?? {}, console_url: "http://localhost/console" })],
  [/^POST \/v1\/projects\/[^/]+\/discovery\/scan$/, () => ({ run_id: "run_1" })],
  // Polled by the onboarding channels step while the console is open.
  [/^GET \/v1\/projects\/[^/]+\/onboarding$/, () => control().project_onboarding
    ?? { state: "skipped" }],
  // SWE-71 — identity scenarios resolve per consented URL: an unmapped
  // identity conflicts loudly instead of silently linking the wrong project.
  [/^POST \/v1\/projects\/resolve$/, (body) => {
    const byUrl = control().resolve_by_url;
    if (byUrl) {
      const hit = byUrl[`${body?.url ?? ""}\n${body?.subpath ?? ""}`]
        ?? byUrl[body?.url ?? ""];
      return hit ?? { __status: 409, code: "project_conflict" };
    }
    return control().resolve
      ?? { project_id: PID, resolved: false, sdk: { token: "sdk_tok" } };
  }],
  [/^GET \/v1\/channels$/, () => control().channels ?? { channels: [
    { id: "hackernews", label: "Hacker News", status: "ready",
      connect: { type: "none" }, capabilities: { can_discover: true } },
    { id: "reddit", label: "Reddit", status: "ready",
      connect: { type: "oauth" }, capabilities: { can_discover: true } }] }],
  [/^GET \/v1\/connections/, () => control().connections ?? { connections: [] }],
  [/^GET \/v1\/projects\/[^/]+\/sdk$/, () => control().sdk ?? { state: "receiving" }],
  [/^GET \/v1\/projects\/[^/]+\/engines$/, () => control().engines ?? {
    project_id: PID, at: new Date().toISOString(),
    discover: { status: "idle" }, product: { status: "ready" }, learn: { status: "idle" } }],
  [/^GET \/v1\/projects\/[^/]+\/brief/, () => {
    if (control().brief_status) return { __status: control().brief_status, code: "brief_unavailable" };
    return control().brief ?? {
      first_brief: false, window_since: null, snapshot_at: new Date().toISOString(),
      budget_minutes: 30, total_minutes: 0, window: [], tasks: [], empty_day: true };
  }],
  [/^GET \/v1\/projects\/[^/]+\/product$/, () => {
    const p = control().product
      ?? { status: "ready", tagline: "Import merge requests from anywhere",
           product_type: "devtool",
           capabilities: [
             { claim: "gitlab-support", status: "available", source: "src/gitlab.ts" },
             { claim: "indexing-speed", status: "partial", source: "bench/index.md" },
             { claim: "exports-csv", status: "available", source: "src/csv.ts" },
             { claim: "exports-parquet", status: "unknown" },
           ],
           limitations: [{ claim: "local-only", status: "unsupported" }],
           audiences: ["platform teams"], hypotheses: [], unknowns: ["bitbucket interest"],
           sources: ["README.md"], corrected: 1, needs_review: [],
           last_synced_at: new Date(Date.now() - 3600e3).toISOString() };
    mergeControlCaps();
    return { ...p, capabilities: withRevisions(p.capabilities),
             limitations: withRevisions(p.limitations),
             corrected: capHistory.length || p.corrected || 0,
             corrections: capHistory.map((h) => ({
               capability_key: h.capability_key, patch: h.patch,
               reason: h.reason, corrected_by: "usr_test",
               state: "applied",
               revision: Number((h.applied_revision ?? "x.0").split(".")[1]),
               updated_at: h.at })) };
  }],
  [/^GET \/v1\/projects\/[^/]+\/inbox/, () => control().inbox ?? { items: [], count: 0, empty: true }],
  [/^GET \/v1\/projects\/[^/]+\/actions$/, () => control().actions ?? { actions: [] }],
  [/^GET \/v1\/projects\/[^/]+\/runs$/, () => ({ runs: [] })],
  [/^GET \/v1\/projects\/[^/]+\/today/, () => control().today ?? { tasks: [] }],
];

const discovery = [
  [/^GET \/v1\/projects\/[^/]+\/discovery$/, () => ({
    runs: [{ id: "dr_1", trigger: "schedule", status: "finished",
      scanned: 12, recorded: 3, finished_at: "2026-02-01T11:00:00Z" }] })],
  [/^GET \/v1\/projects\/[^/]+\/signals/, () => ({
    signals: [{ id: "sig_1", channel: "hackernews", external_id: "hn_1",
      title: "Looking for a tool that does exactly this",
      decision: "recommend", last_seen_at: "2026-02-01T11:30:00Z" }] })],
];

const discoverV2 = [
  [/^GET \/v1\/projects\/[^/]+\/discover\/summary/, () => ({
    project_id: "prj_smoke", period_days: 7, since: "2026-02-01T00:00:00Z",
    unit: "discussion", dedupe: "channel+external_id",
    examined: { count: 23, available: true },
    scanned_total: { count: 140, available: true },
    relevant: { count: 6, available: true },
    qualified: { count: 2, available: true },
    opportunities: { count: 1, available: true },
    product_blockers: { count: 1, available: true },
    blocker_list: ["offline mode"],
  })],
  [/^GET \/v1\/projects\/[^/]+\/discover\/cards/, () => {
    const late = qualifiedSent ? [{
      id: "sig_late", channel: "hackernews", community: "askhn",
      age: new Date(Date.now() - 600e3).toISOString(),
      seen_at: new Date(Date.now() - 600e3).toISOString(),
      excerpt: "Late signal that qualified while the view was open",
      link: "https://news.ycombinator.com/item?id=9",
      problem: "late qualified need", intent: "question", need: "late need",
      decision: "help", fit: "adjacent", qualification: "strong",
      matched_capabilities: ["cost-tracking"], blocking_limitations: [],
      rationale: "qualified after the first load", confidence: 0.8,
      next_step: "helpful_reply", conversation_id: "cnv_late",
      conversation_state: "awaiting_review",
    }] : [];
    return {
    project_id: "prj_smoke",
    cards: [{
      id: "sig_c1", channel: "hackernews", community: "askhn",
      age: new Date(Date.now() - 3600e3).toISOString(),
      excerpt: "Is there a tool that benchmarks Cursor costs automatically?",
      link: "https://news.ycombinator.com/item?id=1",
      problem: "cursor cost opacity", intent: "question", need: "cost benchmark",
      decision: "recommend", fit: "exact",
      matched_capabilities: ["cost-tracking"], blocking_limitations: [],
      rationale: "direct fit — cost benchmark is the core capability",
      confidence: 0.9, next_step: "review",
    }, {
      id: "sig_c2", channel: "reddit", community: "r/selfhosted",
      age: new Date(Date.now() - 7200e3).toISOString(),
      excerpt: "Can I run this fully offline with Ollama?",
      link: "https://reddit.com/r/x/2",
      problem: "offline requirement", intent: "question",
      decision: "follow_up", fit: "adjacent",
      matched_capabilities: [], blocking_limitations: ["offline mode"],
      rationale: "partial — offline unsupported, do not pitch",
      confidence: 0.5, next_step: "revisit_when_unblocked",
    }, {
      id: "sig_c3", channel: "slack", community: "private-workspace",
      age: new Date(Date.now() - 400e3).toISOString(),
      excerpt: "private excerpt that must never render",
      decision: "help", fit: "adjacent",
      source_visibility: "private",
    }, ...late],
    };
  }],
];

// SWE-106 — per-capability optimistic-lock revisions: every served claim
// carries `revision`; a PATCH must repeat the revision it previewed.
// capState is mutable: control().cap_state seeds another workstation's
// write (revision bump + status), and a successful PATCH bumps it too —
// a retry of the same expected_revision is a 409, never a second write.
const capState = new Map();
const capHistory = [];
// Action content revisions (SWE-108) — module-level because control()
// re-reads its file on every request.
const actionRevs = new Map();
const actionRev = (aid) =>
  actionRevs.get(aid) ?? control().action_revisions?.[aid] ?? `rev_${aid}`;
const actionApprovals = new Map();
const mergeControlCaps = () => {
  for (const [k, v] of Object.entries(control().cap_state ?? {})) {
    capState.set(k, v);
  }
};
const revOf = (key) => capState.get(key)?.revision ?? "snap_1.0";
const withRevisions = (caps) => (caps ?? []).map((c) => {
  const key = c.key ?? c.claim;
  const st = capState.get(key) ?? {};
  return { ...c, key, revision: st.revision ?? "snap_1.0",
           ...(st.status ? { status: st.status } : {}) };
});

const productV2 = [
  [/^GET \/v1\/projects\/[^/]+\/product\/capabilities\/[^/]+\/corrections/, (req) => {
    const key = decodeURIComponent(req.url.match(/capabilities\/([^/]+)\/corrections/)[1]);
    return { project_id: "prj_smoke", capability_key: key,
             corrections: capHistory.filter((h) => h.capability_key === key) };
  }],
  [/^PATCH \/v1\/projects\/[^/]+\/product\/capabilities\/[^/]+/, (req) => {
    if (control().patch_status) {
      return { __status: control().patch_status, code: "patch_unavailable" };
    }
    const key = decodeURIComponent(req.url.match(/capabilities\/([^/?]+)/)[1]);
    mergeControlCaps();
    // cap_revision_at_patch: another workstation's write landing between
    // the client's preview GET and this PATCH — the revision moved.
    for (const [k, v] of Object.entries(control().cap_revision_at_patch ?? {})) {
      capState.set(k, v);
    }
    const expected = req.parsed?.expected_revision;
    if (expected === undefined) {
      return { __status: 422, code: "invalid_expected_revision" };
    }
    const current = revOf(key);
    if (expected !== current) {
      return { __status: 409, code: "revision_conflict",
               detail: { current_revision: current } };
    }
    const [snap, n] = current.split(".");
    const next = `${snap}.${Number(n) + 1}`;
    capState.set(key, { revision: next, status: req.parsed?.patch?.status });
    capHistory.unshift({ capability_key: key, patch: req.parsed?.patch,
      reason: req.parsed?.reason, expected_revision: expected,
      applied_revision: next, at: new Date().toISOString() });
    return { capability_key: key, state: "applied", revision: next };
  }],
  [/^GET \/v1\/projects\/[^/]+\/product\/changes/, (req) => {
    // the bound is real: page 1 carries next_cursor, page 2 ends it
    const older = req.url.includes("cursor=");
    return {
      changes: [{
        at: new Date(Date.now() - 86400e3 * (older ? 9 : 2)).toISOString(),
        events: [
          { topic: "product.capability.added",
            capability_key: older ? "first-import" : "gitlab-support",
            detail: older ? "initial import" : "GitLab MR import shipped" },
          ...(older ? [] : [{ topic: "product.capability.changed",
            capability_key: "indexing-speed",
            detail: "2x faster on large repos" }]),
        ],
      }],
      ...(older ? {} : { next_cursor: "pg2" }),
    };
  }],
  [/^GET \/v1\/projects\/[^/]+\/product\/impact/, () => control().impact ?? ({
    project_id: "prj_smoke",
    impact: [
      { limitation: "bitbucket", conversation_ids: [], conversation_refs: [], conversations: 0, signals_held: 0 },
      { limitation: "local-only", conversation_ids: ["cnv_1", "cnv_2"],
        conversation_refs: [
          { id: "cnv_1", state: "awaiting_review", channel: "gitlab", ref: "mr!117", counterpart: "ana", last_message_at: "2026-02-01T11:00:00Z" },
          { id: "cnv_2", state: "drafted", channel: "gitlab", ref: "mr!121", counterpart: "bob", last_message_at: "2026-02-01T10:00:00Z" },
        ],
        conversations: 2, signals_held: 3 },
    ],
    related: [
      { subject: "gitlab-support", blocked: 2,
        conversation_refs: [
          { id: "cnv_3", state: "engaged", channel: "gitlab", ref: "mr!101", blocking: false },
          { id: "cnv_4", state: "engaged", channel: "gitlab", ref: "mr!104", blocking: false },
          { id: "cnv_1", state: "awaiting_review", channel: "gitlab", ref: "mr!117", blocking: true },
          { id: "cnv_2", state: "drafted", channel: "gitlab", ref: "mr!121", blocking: true },
        ] },
    ],
  })],
  [/^GET \/v1\/projects\/[^/]+\/deliveries/, () => control().deliveries ?? ({
    deliveries: [
      { change_ref: "gitlab-support", refs: ["v1.4.0", "gitlab-support"],
        stage: "deployed", delivery_stage: "verified", channel: "library",
        version: "1.4.0", available: true, verified_at: "2026-01-30T12:00:00Z",
        proof: { kind: "release", ref: "v1.4.0", at: "2026-01-30T12:00:00Z" },
        updated_at: "2026-01-30T12:00:00Z" },
      { change_ref: "indexing-speed", refs: ["pr-42"], stage: "merged",
        delivery_stage: "merged", channel: "unknown", version: null,
        available: false, verified_at: null, proof: null,
        updated_at: "2026-01-29T09:00:00Z" },
    ],
  })],
  [/^PATCH \/v1\/projects\/[^/]+\/product\/capabilities\//, () => ({ state: "applied" })],
];

const canned = [
  // Account-level reads used by the CLI's destination resolution:
  // identity and the org's project list.
  [/^GET \/v1\/me$/, () => control().me
    ?? { user_id: "usr_test", orgs: [{ org_id: "org_test", role: "owner" }] }],
  [/^GET \/v1\/projects$/, () => control().projects ?? { projects: [
    { id: PID, name: "Smoke", url: "https://example.test/smoke", org_id: "org_test" }] }],
  // SWE-108 — an action carries an immutable content revision; approve
  // binds to the revision actually read (expected_revision), a stale
  // one 409s with the current revision. action_revision_at_approve
  // simulates another workstation's write landing between the client's
  // read and its POST.
  [/^GET \/v1\/projects\/[^/]+\/actions\/[^/]+$/, (req) => {
    const aid = decodeURIComponent(req.url.split("/").pop());
    const rev = actionRev(aid);
    const act = (control().actions?.actions ?? control().actions ?? [])
      .find((a) => a.id === aid) ?? {};
    return { action: { id: aid, type: "reply", state: "pending_approval",
                       content: { text: "we just shipped that" },
                       target: { external_id: "hn_42" },
                       budget_cents: 0, currency: "EUR", ...act },
             revision: rev,
             target: act.target ?? { external_id: "hn_42" },
             identity: { channel: "hackernews", connected: true,
                         send_as: ["devtester"] },
             cost: { budget_cents: 0, currency: "EUR" } };
  }],
  [/^POST \/v1\/projects\/[^/]+\/actions\/[^/]+\/approve/, (req) => {
    const aid = decodeURIComponent(req.url.split("/")[5]);
    if (!req.headers["idempotency-key"])
      return { __status: 400, code: "missing_idempotency_key",
               retryable: false };
    const expected = req.parsed?.expected_revision;
    if (typeof expected !== "string" || !expected)
      return { __status: 422, code: "invalid_expected_revision",
               retryable: false };
    const prior = actionApprovals.get(aid);
    if (prior)
      return prior.key === req.headers["idempotency-key"]
        ? { __status: 202, ...prior.result }
        : { __status: 409, code: "already_approved", retryable: false };
    // another workstation's write lands between read and POST
    for (const [k, v] of Object.entries(control().action_revision_at_approve ?? {}))
      actionRevs.set(k, v);
    const current = actionRev(aid);
    if (expected !== current)
      return { __status: 409, code: "revision_conflict", retryable: false,
               detail: { current_revision: current } };
    const result = { action_id: aid, state: "approved",
                     snapshot: `snap_${current}` };
    actionApprovals.set(aid, { key: req.headers["idempotency-key"], result });
    return { __status: 202, ...result };
  }],
  [/^POST \/v1\/projects\/[^/]+\/actions\/[^/]+\/edit/, (req) => {
    const aid = decodeURIComponent(req.url.split("/")[5]);
    actionRevs.set(aid,
      `rev_${aid}_${Math.random().toString(36).slice(2, 8)}`);
    actionApprovals.delete(aid);  // an edit voids the previous consent
    return { action_id: aid, state: "pending_approval",
             reapproval_required: true };
  }],
  [/^GET \/v1\/me$/, { user_id: "usr_1",
    orgs: [{ org_id: "org_1", role: "owner" }] }],
  [/^GET \/v1\/projects$/, {
    projects: [{ id: "prj_smoke", name: "smoke", url: null,
      created_at: "2026-01-01T00:00:00Z" }] }],
  [/^GET \/v1\/projects\/[^/]+$/, () => ({
    id: "prj_smoke", name: "smoke", url: null, paused: false,
    continuous_mode: false, onboarding: { state: "done" },
    created_at: "2026-01-01T00:00:00Z" })],
  [/^GET \/v1\/projects\/[^/]+\/attribution$/, { state: "unknown" }],
  [/^GET \/v1\/projects\/[^/]+\/learnings$/, {
    learnings: [{ id: "lrn_1", status: "recommend", kind: "demand",
      subject: "s", claim: "c", evidence_refs: ["ev_1"],
      recommendation: { action_type: "reply", channel: "devto", basis: "b" } }],
  }],
  [/^GET \/v1\/projects\/[^/]+\/notifications\/prefs$/, {
    prefs: { frequency: "weekly", hour: 9, timezone: "UTC",
      categories: ["replies"], updated_at: null },
  }],
  [/^PUT \/v1\/projects\/[^/]+\/notifications\/prefs$/, {
    prefs: { frequency: "daily", hour: 8, timezone: "Europe/Paris",
      categories: ["replies", "tasks"], updated_at: "2026-02-01T12:00:00Z" },
  }],
  [/^GET \/v1\/projects\/[^/]+\/notifications\/digest$/, { digest: null }],
  [/^PUT \/v1\/projects\/[^/]+\/public-space\/progress$/, {
    progress_visibility: { calendar: true, score: true, outcomes: false },
  }],
  [/^GET \/v1\/projects\/[^/]+\/public-space$/, {
    space: { slug: "demo", enabled: true },
    available_fields: [] }],
  [/^GET \/v1\/projects\/[^/]+\/public-updates$/, { updates: [] }],
  [/^GET \/v1\/projects\/[^/]+\/evidence$/, { evidence: [] }],
];

// SWE-72 — revisioned config semantics mirroring the backend domain:
// identical push noop, stale base 409, invalid 422, accept bumps revision.
const configs = new Map();
const SENSITIVE = /^(sdk|sdk_key|api_key|token|secret|password)$/i;
const cleanCfg = (cfg) => Object.fromEntries(
  Object.entries(cfg ?? {}).filter(([k]) => !SENSITIVE.test(k)));

// Pre-seeded remote revisions for divergence scenarios — the control
// file's config_seed (map pid → {config, revision}, or a single object
// applied to any pid) initializes the row before the first access.
function configCur(pid) {
  if (!configs.has(pid)) {
    const seedCtl = control().config_seed;
    const seed = seedCtl?.[pid] ?? (seedCtl && !seedCtl.config ? undefined : seedCtl);
    if (seed) configs.set(pid, { config: seed.config ?? seed, revision: seed.revision ?? 1 });
  }
  return configs.get(pid) ?? { config: {}, revision: 0 };
}

function configGet(pid) {
  const cur = configCur(pid);
  return { project_id: pid, config: cur.config, revision: cur.revision };
}

function configPush(pid, body) {
  const cur = configCur(pid);
  const incoming = { ...(body?.config ?? {}) };
  if (body?.repository) incoming.repository = body.repository;
  if (typeof incoming.scan_budget === "string")
    return { __status: 422, code: "invalid_config" };
  const same = JSON.stringify(cleanCfg(cur.config)) === JSON.stringify(cleanCfg(incoming));
  if (same && cur.revision > 0)
    return { project_id: pid, config: cur.config, revision: cur.revision, unchanged: true };
  const empty = Object.keys(cur.config).length === 0;
  if (!empty && body?.base_revision !== cur.revision)
    return { __status: 409, code: "config_conflict", revision: cur.revision };
  const clean = cleanCfg(incoming);
  const next = { config: clean, revision: cur.revision + 1 };
  configs.set(pid, next);
  return { project_id: pid, config: clean, revision: next.revision, stripped: [] };
}

const requests = [];
const streamConnections = [];
createServer((req, res) => {
  // Browser surfaces (console dev server) call the stub cross-origin —
  // reflect the origin so credentialed fetches are allowed in tests.
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("access-control-allow-credentials", "true");
    res.setHeader("access-control-allow-methods",
                  "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("access-control-allow-headers",
                  "content-type, authorization, idempotency-key, last-event-id");
  }
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const raw = Buffer.concat(chunks).toString();
    if (req.url === "/__seen") {
      res.setHeader("content-type", "application/json");
      return res.end(JSON.stringify(requests.splice(0)));
    }
    // SWE-75 — unified stream endpoint, v2 contract (opaque cursors).
    //   control().stream = {
    //     events: N,            // event rows after the snapshot
    //     close_after: N,       // server-side close after N frames (~60 s)
    //     replay_overlap: bool, // re-send the last row after a reconnect
    //     status: N,            // answer with this HTTP status (403/404/…)
    //     resync_on_expired: N, // cursor < N or unparseable → resync + full reload
    //     hold_silent: bool,    // send the snapshot, then stay silent forever
    //   }
    // Cursor ids are opaque `v2.<seq>` strings, echoed back verbatim by
    // clients via Last-Event-ID — mirroring the real server's contract.
    const streamMatch = req.url.match(/^\/v1\/projects\/([^/]+)\/streams\/(discover|product|learn)$/);
    if (streamMatch) {
      const engine = streamMatch[2];
      const cfg = control().stream ?? {};
      if (cfg.status) {
        res.statusCode = cfg.status;
        return res.end("stream unavailable");
      }
      const total = cfg.events ?? 2;
      const closeAfter = cfg.close_after ?? total;
      const overlap = cfg.replay_overlap ?? false;
      const rawLast = req.headers["last-event-id"] ?? null;
      const decoded = typeof rawLast === "string" ? rawLast.match(/^v2\.(\d+)$/) : null;
      const lastId = decoded ? Number(decoded[1]) : 0;
      streamConnections.push({ project: streamMatch[1], engine, lastEventId: rawLast });
      res.writeHead(200, {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
        connection: "keep-alive",
      });
      // An expired or foreign bound is never resumed blindly: the server
      // says resync, drops the bound, and reloads the full projection.
      const resync = cfg.resync_on_expired != null && rawLast != null
        && (!decoded || lastId < cfg.resync_on_expired);
      const base = resync ? 0 : (lastId ? Math.min(lastId, total) : 0);
      let seq = base;
      if (resync) res.write(`event: resync\ndata: {}\n\n`);
      res.write(`event: snapshot\nid: v2.${seq}\ndata: ${JSON.stringify({ cursor: `v2.${seq}`, state: { status: "idle", engine }, version: "1" })}\n\n`);
      let sent = 1;
      const tick = () => {
        if (cfg.hold_silent) return;
        if (sent >= closeAfter || seq >= total) return res.end();
        seq += 1;
        const n = seq > total ? total : seq;
        // With replay_overlap the final row is re-sent — mirroring the
        // contract's 5-second overlap window after a reconnect.
        const uidSeq = overlap && sent === closeAfter - 1 && seq > 1 ? seq - 1 : seq;
        // unicode_excerpt: the repertoire a hostile excerpt carries —
        // combining accent, emoji, CJK, and an injected escape sequence.
        const excerpt = cfg.unicode_excerpt && seq === base + 1
          ? "café ☕  demand — \u001b[31minjected\u001b[0m"
          : `signal number ${n}`;
        if (cfg.qualified_event && !qualifiedSent && seq === base + 1) {
          qualifiedSent = true;
          res.write(`event: opportunity.qualified\nid: v2.q${seq}\ndata: ${JSON.stringify({
            uid: `sev_qual_${seq}`, engine, at: "2026-02-01T12:00:00Z",
            decision: "help", signal_id: "sig_late",
            source: "hackernews", ref: "ref_late" })}\n\n`);
        }
        res.write(`event: signal.found\nid: v2.${seq}\ndata: ${JSON.stringify({
          uid: `sev_${engine}_${uidSeq}`, engine, at: "2026-02-01T12:00:00Z",
          excerpt, source: "hackernews", ref: `ref_${n}` })}\n\n`);
        sent += 1;
        if (seq >= total || sent >= closeAfter) return res.end();
        setTimeout(tick, 5);
      };
      setTimeout(tick, 5);
      return;
    }
    if (req.url === "/__streams") {
      res.setHeader("content-type", "application/json");
      return res.end(JSON.stringify(streamConnections.splice(0)));
    }
    requests.push({ method: req.method, url: req.url,
      ...(req.headers["idempotency-key"]
          ? { idem: req.headers["idempotency-key"] } : {}),
      body: raw ? JSON.parse(raw) : null });
    const loginHit = LOGIN_ROUTES.find(([re]) => re.test(`${req.method} ${req.url}`));
    const obHit = onboarding.find(([re]) => re.test(`${req.method} ${req.url}`));
    const dHit = discovery.find(([re]) => re.test(`${req.method} ${req.url}`));
    const d2Hit = discoverV2.find(([re]) => re.test(`${req.method} ${req.url}`));
    const pHit = productV2.find(([re]) => re.test(`${req.method} ${req.url}`));
    const hit = canned.find(([re]) => re.test(`${req.method} ${req.url}`));
    res.setHeader("content-type", "application/json");
    const forced = Number(control().forced_status ?? FORCED);
    // Optional scoping: forced_routes limits the forced status to URLs
    // containing one of the given substrings (e.g. only /config denied).
    const forcedRoutes = control().forced_routes;
    const forcedHit = !forcedRoutes || forcedRoutes.some((frag) => req.url.includes(frag));
    if (forced && forcedHit && !loginHit) {
      res.statusCode = forced;
      return res.end(JSON.stringify({ code: "unauthorized" }));
    }
    if (loginHit) {
      const val = loginHit[1]();
      const status = val.__status ?? 200;
      delete val.__status;
      res.statusCode = status;
      return res.end(JSON.stringify(val));
    }
    const parsed = raw ? JSON.parse(raw) : {};
    req.parsed = parsed;
    const cfgMatch = /^\/v1\/projects\/([^/]+)\/config$/.exec(req.url);
    if (cfgMatch) {
      const val = req.method === "GET" ? configGet(cfgMatch[1])
        : req.method === "POST" ? configPush(cfgMatch[1], parsed) : {};
      const status = val.__status ?? 200;
      delete val.__status;
      res.statusCode = status;
      return res.end(JSON.stringify(val));
    }
    const val = obHit ? obHit[1](parsed)
      : pHit ? pHit[1](req)
      : d2Hit ? d2Hit[1]()
      : dHit ? dHit[1]()
      : hit ? (typeof hit[1] === "function" ? hit[1](req) : hit[1]) : {};
    const status = val?.__status ?? 200;
    if (val && typeof val === "object") delete val.__status;
    res.statusCode = status;
    res.end(JSON.stringify(val));
  });
}).listen(0, "127.0.0.1", function () {
  console.log(`ready ${this.address().port}`);
});
