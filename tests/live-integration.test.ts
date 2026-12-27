// SWE-75 — end-to-end proof on the real binary against the stub API:
// mode resolution before the network, snapshot-first --live --json
// framing, finite modes that never open a stream, and deduplicated
// reconnection across server-side closes.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bin, prefix } from "./fixtures/cli.js";

const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");

let stub: ChildProcess;
let base: string;
let home: string;
let controlFile: string;

before(async () => {
  controlFile = join(mkdtempSync(join(tmpdir(), "gu-lctl-")), "control.json");
  writeFileSync(controlFile, JSON.stringify({ stream: { events: 3 } }));
  stub = spawn(process.execPath, [stubFile], {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, STUB_CONTROL: controlFile },
  });
  base = await new Promise<string>((resolve, reject) => {
    stub.stdout!.on("data", (d: Buffer) => {
      const m = /ready (\d+)/.exec(d.toString());
      if (m) resolve(`http://127.0.0.1:${m[1]}`);
    });
    stub.on("exit", () => reject(new Error("stub exited")));
  });
  home = mkdtempSync(join(tmpdir(), "gu-lhome-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
});

after(() => stub.kill());

function setControl(c: unknown) {
  writeFileSync(controlFile, JSON.stringify(c));
}

// The stub's keep-alive sockets can be closed by the server exactly as
// undici decides to reuse them — a transient `fetch failed`, not a real
// outage. One bounded retry keeps the diagnostics honest.
async function stubGet(path: string): Promise<Response> {
  try { return await fetch(`${base}${path}`); }
  catch {
    await new Promise((r) => setTimeout(r, 100));
    return fetch(`${base}${path}`, { headers: { connection: "close" } });
  }
}

async function seenRequests(): Promise<{ method: string; url: string }[]> {
  const res = await stubGet("/__seen");
  return res.json() as Promise<{ method: string; url: string }[]>;
}

// needProject resolves the destination first (identity + authorized
// probe reads). Sequence assertions strip that leading prefix — the
// command's own calls are still checked exactly.
function stripProbes<T extends { method: string; url: string }>(journal: T[]): T[] {
  const out = [...journal];
  while (out.length && out[0].method === "GET"
    && (out[0].url === "/v1/me" || /^\/v1\/projects\/[^/]+\/sdk$/.test(out[0].url))) {
    out.shift();
  }
  return out;
}

async function streamConnections(project?: string): Promise<
  { project: string; engine: string; lastEventId: string | null }[]> {
  const res = await stubGet("/__streams");
  const all = await res.json() as
    { project: string; engine: string; lastEventId: string | null }[];
  return project ? all.filter((c) => c.project === project) : all;
}

let projectSeq = 0;
function projectDir(): { cwd: string; pid: string } {
  const cwd = mkdtempSync(join(tmpdir(), "gu-lproj-"));
  const pid = `prj_smoke_${++projectSeq}`;
  writeFileSync(join(cwd, "getuser.yaml"), `project: ${pid}\n`);
  return { cwd, pid };
}

function env(): NodeJS.ProcessEnv {
  return { ...process.env, HOME: home, GETUSER_API: base, NO_COLOR: "1" };
}

function run(args: string[], cwd: string, timeout = 12000) {
  return spawnSync(bin, [...prefix, ...args], {
    encoding: "utf8", timeout, cwd, env: env(),
  });
}

test("--once never opens a stream", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--once"], cwd);
  assert.equal(r.status, 0, `stderr: ${r.stderr.slice(-400)}`);
  assert.match(r.stderr, /Who's looking for what you built/);
  const conns = await streamConnections();
  assert.equal(conns.length, 0, "a finite render must not touch the stream endpoint");
});

test("--once --live is rejected with exit 2 before any network", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--once", "--live"], cwd);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /mutually exclusive/);
  const conns = await streamConnections();
  assert.equal(conns.length, 0);
});

test("--json is one document, finite, machine-clean", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.ok(doc.summary && Array.isArray(doc.cards), "the document carries persisted summary + cards");
  const conns = await streamConnections();
  assert.equal(conns.length, 0);
});

test("--live --json: snapshot line first, then one JSON event per line with cursor", async () => {
  setControl({ stream: { events: 2, close_after: 3 } });
  const { cwd } = projectDir();
  const child = spawn(bin, [...prefix, "discover", "--live", "--json"], {
    cwd, env: env(), stdio: ["ignore", "pipe", "pipe"],
  });
  const lines: string[] = [];
  child.stdout!.on("data", (d: Buffer) => {
    for (const l of d.toString().split("\n")) if (l.trim()) lines.push(l);
  });
  // Give it time for the snapshot + two events + a reconnect cycle.
  await new Promise((r) => setTimeout(r, 5000));
  child.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));

  assert.ok(lines.length >= 2, `expected snapshot + events, got: ${lines.join(" | ").slice(0, 300)}`);
  const first = JSON.parse(lines[0]);
  assert.equal(first.type, "snapshot", "the FIRST line is always the snapshot");
  const typed = lines.slice(1).map((l) => JSON.parse(l));
  const events = typed.filter((e) => e.type === "event");
  assert.ok(events.length >= 2, "the stream delivered the stub's events");
  assert.ok(events.every((e) => typeof e.cursor === "string" && e.cursor.startsWith("v2.")),
    "every event line carries its opaque cursor");
  assert.ok(typed.some((e) => e.type === "stream_cursor" && String(e.cursor).startsWith("v2.")),
    "the snapshot frame's bound is published as a typed line");
  assert.ok(events.some((e) => e.event?.uid), "events carry the stable uid");
});

test("reconnect after server close resumes with Last-Event-ID and dedupes overlap", async () => {
  // close_after 2: the server closes mid-feed, the client must reopen.
  // replay_overlap: the overlap row comes back — and must not be re-emitted.
  setControl({ stream: { events: 3, close_after: 2, replay_overlap: true } });
  const { cwd } = projectDir();
  const child = spawn(bin, [...prefix, "discover", "--live", "--json"], {
    cwd, env: env(), stdio: ["ignore", "pipe", "pipe"],
  });
  const lines: string[] = [];
  child.stdout!.on("data", (d: Buffer) => {
    for (const l of d.toString().split("\n")) if (l.trim()) lines.push(l);
  });
  await new Promise((r) => setTimeout(r, 6000));
  child.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));

  const conns = await streamConnections();
  assert.ok(conns.length >= 2, `expected reconnections, got ${conns.length}`);
  assert.ok(conns.some((c) => c.lastEventId?.startsWith("v2.")),
    `at least one reconnection resumed with the opaque Last-Event-ID: ${JSON.stringify(conns)}`);

  const events = lines.slice(1).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter((e) => e?.type === "event");
  const uids = events.map((e) => e.event.uid);
  assert.equal(new Set(uids).size, uids.length,
    `no uid ever surfaces twice across reconnections: ${uids.join(",")}`);
});

// SWE-76 — qualified demand cards on the real binary.

test("--once renders server aggregates and full cards", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--once"], cwd);
  assert.equal(r.status, 0, `stderr: ${r.stderr.slice(-400)}`);
  // server-side aggregates — never a page-length count
  assert.match(r.stderr, /examined\s+23/);
  assert.match(r.stderr, /to review\s+1/);
  assert.match(r.stderr, /blockers\s+1/);
  // the card carries the full comparison
  assert.match(r.stderr, /benchmarks Cursor costs/);
  assert.match(r.stderr, /exact fit/);
  assert.match(r.stderr, /problem: cursor cost opacity/);
  assert.match(r.stderr, /matches cost-tracking/);
  // case B: partial fit shows the limit honestly, no lying pitch
  assert.match(r.stderr, /limited by offline mode/);
  assert.match(r.stderr, /revisit when the blocker ships/);
});

test("a private source never leaks its excerpt", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--once"], cwd);
  assert.equal(r.status, 0);
  assert.ok(!r.stderr.includes("private excerpt that must never render"),
    "the private excerpt must not appear anywhere");
  assert.match(r.stderr, /private source/);
});

test("--json carries summary and cards as one document", async () => {
  const { cwd } = projectDir();
  const r = run(["discover", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.equal(doc.summary.examined.count, 23);
  assert.equal(doc.summary.opportunities.count, 1);
  assert.equal(doc.cards.length, 3);
  assert.equal(doc.cards[0].fit, "exact");
  assert.equal(doc.cards[1].blocking_limitations[0], "offline mode");
});

test("--live reloads the card projection on opportunity.qualified", async () => {
  // A verdict persisted while the view is open must surface as a real
  // card — not only a "new opportunity" line — without a resync.
  setControl({ stream: { events: 2, close_after: 3, qualified_event: true } });
  const { cwd } = projectDir();
  const child = spawn(bin, [...prefix, "discover", "--live"], {
    cwd, env: env(), stdio: ["ignore", "pipe", "pipe"],
  });
  let stderr = "";
  child.stderr!.on("data", (d: Buffer) => { stderr += d.toString(); });
  await new Promise((r) => setTimeout(r, 4000));
  child.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));

  assert.match(stderr, /Late signal that qualified while the view was open/,
    "the qualified card itself must render, not just an event line");
  const reqs = await seenRequests();
  const cardReads = reqs.filter((r) => r.url.includes("/discover/cards"));
  assert.ok(cardReads.length >= 2,
    `expected the initial load plus a bounded reload, got ${cardReads.length}`);
});

test("novelties since last visit are marked, second visit drops the mark", async () => {
  // Isolated HOME: the very first visit ever marks everything as new.
  const freshHome = mkdtempSync(join(tmpdir(), "gu-novhome-"));
  mkdirSync(join(freshHome, ".config", "getuser"), { recursive: true });
  writeFileSync(join(freshHome, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  const { cwd } = projectDir();
  const opts = {
    encoding: "utf8" as const, timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  };
  const first = spawnSync(bin, [...prefix, "discover", "--once"], opts);
  assert.equal(first.status, 0);
  assert.match(first.stderr, /new since your last visit/);
  const second = spawnSync(bin, [...prefix, "discover", "--once"], opts);
  assert.equal(second.status, 0);
  const lines = second.stderr.split("\n").filter((l) => l.includes("new since"));
  assert.equal(lines.length, 0, "no novelty banner when nothing changed");
});

// SWE-77 — living product profile on the real binary.

test("product --once renders state, proposition, capabilities and impact in contract order", async () => {
  const { cwd } = projectDir();
  const r = run(["product", "--once"], cwd);
  assert.equal(r.status, 0, `stderr: ${r.stderr.slice(-400)}`);
  const out = r.stderr;
  // order: state before proposition before capabilities before impact
  const stateIdx = out.indexOf("state:");
  const propIdx = out.indexOf("Import merge requests");
  const capIdx = out.indexOf("Capabilities");
  const impactIdx = out.indexOf("Impact on your users");
  assert.ok(stateIdx >= 0 && propIdx > stateIdx && capIdx > propIdx && impactIdx > capIdx,
    `contract order violated: state=${stateIdx} prop=${propIdx} caps=${capIdx} impact=${impactIdx}`);
  // support level distinct from delivery state
  assert.match(out, /gitlab-support/);
  assert.match(out, /· partial/);
  // impact: conversations counted, never merged with people
  assert.match(out, /local-only.*holds back/);
  assert.match(out, /2 conversations/);
  // unknown stays unknown
  assert.match(out, /bitbucket interest/);
});

test("first visit establishes a dated baseline, never fake novelties", async () => {
  const freshHome = mkdtempSync(join(tmpdir(), "gu-prodhome-"));
  mkdirSync(join(freshHome, ".config", "getuser"), { recursive: true });
  writeFileSync(join(freshHome, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  const { cwd } = projectDir();
  const first = spawnSync(bin, [...prefix, "product", "--once"], {
    encoding: "utf8", timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  });
  assert.equal(first.status, 0);
  assert.match(first.stderr, /baseline established/);
  assert.match(first.stderr, /reference state/);
  assert.ok(!first.stderr.includes("nothing new"), "first visit is not a fake empty diff either");
  // second visit: real since-computation — changes are 2d old, so nothing new
  const second = spawnSync(bin, [...prefix, "product", "--once"], {
    encoding: "utf8", timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  });
  assert.match(second.stderr, /What changed while you were building/);
  assert.match(second.stderr, /nothing new/);
});

test("opening product never triggers a snapshot POST", async () => {
  const { cwd } = projectDir();
  await streamConnections(); // drain
  const r = run(["product", "--once"], cwd);
  assert.equal(r.status, 0);
  const seen = await seenRequests();
  assert.ok(!seen.some((s) => s.method === "POST" && s.url.includes("snapshot")),
    "the view must never trigger computation");
});

test("product correct applies on the previewed revision — real PATCH, decodable body", async () => {
  const { cwd } = projectDir();
  await seenRequests(); // drain
  const r = run(["product", "correct", "exports-parquet", "--status", "planned",
    "--reason", "roadmap says Q3", "--yes"], cwd);
  assert.equal(r.status, 0, r.stderr.slice(-500));
  const seen = stripProbes(await seenRequests());
  assert.equal(seen[0].method, "GET");
  assert.match(seen[0].url, /\/product$/);
  const patch = seen.find((s) => s.method === "PATCH")!;
  assert.ok(patch, "a confirmed preview must issue exactly one PATCH");
  assert.match(patch.url, /capabilities\/exports-parquet$/);
  const body = patch.body as Record<string, unknown>;
  assert.deepEqual(body.patch, { status: "planned" });
  assert.equal(body.reason, "roadmap says Q3");
  // The PATCH consents to the revision served at preview (snap_1.0).
  assert.equal(body.expected_revision, "snap_1.0");
});

test("product correct without --yes in a pipe previews and writes nothing", async () => {
  const { cwd } = projectDir();
  await seenRequests();
  const r = run(["product", "correct", "exports-csv", "--status", "partial",
    "--reason", "still stabilizing"], cwd);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /preview only|re-run with --yes/);
  const seen = await seenRequests();
  assert.ok(!seen.some((s) => s.method === "PATCH"),
    "an unconfirmed preview must never write");
});

test("product correct: ambiguous prefix in a pipe refuses — zero PATCH", async () => {
  const { cwd } = projectDir();
  await seenRequests();
  const r = run(["product", "correct", "exports", "--status", "partial",
    "--reason", "why", "--yes"], cwd);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /exports-csv[\s\S]*exports-parquet|matches/);
  const seen = await seenRequests();
  assert.ok(!seen.some((s) => s.method === "PATCH"),
    "an ambiguous pick must never write");
});

test("product correct: unknown claim and invalid status fail before writing", async () => {
  const { cwd } = projectDir();
  await seenRequests();
  const bad = run(["product", "correct", "gitlab-support", "--status", "magical",
    "--reason", "x", "--yes"], cwd);
  assert.equal(bad.status, 2);
  assert.deepEqual(await seenRequests(), [], "argv-invalid: zero HTTP");
  const r = run(["product", "correct", "nonexistent-claim", "--status", "planned",
    "--reason", "why", "--yes"], cwd);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /unknown capability/);
  const seen = await seenRequests();
  assert.ok(!seen.some((s) => s.method === "PATCH"));
});

test("product correct: 409 → re-read the current version, exit 4, no auto-reapply", async () => {
  const { cwd } = projectDir();
  await seenRequests();
  // Another workstation lands a write between preview and PATCH:
  // the stub makes the revision diverge at PATCH time only.
  setControl({ cap_revision_at_patch: {
    "exports-csv": { revision: "snap_2.0", status: "partial" } } });
  const r = run(["product", "correct", "exports-csv", "--status", "planned",
    "--reason", "roadmap", "--yes"], cwd);
  assert.equal(r.status, 4, `conflict must exit 4 — stderr: ${r.stderr.slice(-400)}`);
  assert.match(r.stderr, /snap_2\.0/);
  const seen = stripProbes(await seenRequests());
  const order = seen.map((s) => `${s.method} ${s.url.replace(/.*\/v1\/projects\/[^/]+/, "")}`);
  assert.deepEqual(order, ["GET /product",
                           "PATCH /product/capabilities/exports-csv",
                           "GET /product"],
    "409 must trigger exactly one re-read, never a retried write");
  // Voluntary re-apply on the re-read version now succeeds.
  setControl({});
  const retry = run(["product", "correct", "exports-csv", "--status", "planned",
    "--reason", "roadmap", "--yes"], cwd);
  assert.equal(retry.status, 0, retry.stderr.slice(-400));
  const seen2 = await seenRequests();
  const patch = seen2.find((s) => s.method === "PATCH")!;
  assert.equal((patch.body as Record<string, unknown>).expected_revision, "snap_2.0");
});

test("product --json carries profile, changes, impact, deliveries", async () => {
  const { cwd } = projectDir();
  const r = run(["product", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.equal(doc.profile.status, "ready");
  assert.equal(doc.impact[1].conversations, 2);
  assert.equal(doc.deliveries[0].delivery_stage, "verified");
  assert.equal(doc.deliveries[0].proof.ref, "v1.4.0");
  assert.ok(Array.isArray(doc.changes));
});

// --- SWE-75 contract on the real binary: opaque cursors, isolation, resync ---

function spawnLive(args: string[], cwd: string): { child: ChildProcess; lines: string[] } {
  const child = spawn(bin, [...prefix, ...args], {
    cwd, env: env(), stdio: ["ignore", "pipe", "pipe"],
  });
  const lines: string[] = [];
  child.stdout!.on("data", (d: Buffer) => {
    for (const l of d.toString().split("\n")) if (l.trim()) lines.push(l);
  });
  return { child, lines };
}

async function killAfter(child: ChildProcess, ms: number): Promise<void> {
  await new Promise((r) => setTimeout(r, ms));
  child.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));
}

test("the opaque v2 cursor survives across processes and resumes", async () => {
  setControl({ stream: { events: 6, close_after: 3 } });
  const { cwd, pid } = projectDir();
  await streamConnections(); // drain

  const first = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(first.child, 2500);

  const second = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(second.child, 2500);

  const conns = await streamConnections(pid);
  assert.ok(conns.length >= 3, `expected several connections, got ${conns.length}`);
  assert.equal(conns[0].lastEventId, null, "the very first run has no bound");
  // every later connection — including a second PROCESS — resumes on
  // the persisted opaque bound.
  assert.ok(conns.slice(1).every((c) => c.lastEventId?.startsWith("v2.")),
    `every later connection resumes on the persisted opaque bound: ${JSON.stringify(conns)}`);

  // No uid ever surfaces twice across the whole sequence.
  const uids = [...first.lines, ...second.lines]
    .map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter((e) => e?.type === "event").map((e) => e.event.uid);
  assert.equal(new Set(uids).size, uids.length, `no duplicate uid: ${uids.join(",")}`);
});

test("a different identity on the same HOME never reuses the bound", async () => {
  setControl({ stream: { events: 3, close_after: 3 } });
  const { cwd, pid } = projectDir();
  await streamConnections(); // drain

  const first = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(first.child, 2000);

  // Identity change: same HOME, different access token → a new observer.
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "someone_else" }));

  const second = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(second.child, 2000);

  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));

  const conns = await streamConnections(pid);
  assert.ok(conns.filter((c) => c.lastEventId === null).length >= 2,
    `each run's first connection must send no bound — and the second identity never inherited the first's: ${JSON.stringify(conns)}`);
});

test("an expired bound gets a resync frame and a full projection reload", async () => {
  setControl({ stream: { events: 4, close_after: 3 } });
  const { cwd, pid } = projectDir();
  await streamConnections(); // drain

  const first = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(first.child, 2000);

  // The server drops every bound below v2.6 — ours is expired. The
  // fresh projection replays up to v2.8, which is above the floor, so
  // the NEXT reconnect resumes normally: exactly one resync.
  setControl({ stream: { events: 8, close_after: 8, resync_on_expired: 6 } });
  const second = spawnLive(["discover", "--live", "--json"], cwd);
  await killAfter(second.child, 2500);
  setControl({ stream: { events: 3 } });

  const typed = second.lines.map((l) => { try { return JSON.parse(l); } catch { return null; } });
  const resyncs = typed.filter((e) => e?.type === "resync");
  assert.equal(resyncs.length, 1,
    `exactly one resync — the bound is invalidated once, not in a loop: ${second.lines.join(" | ").slice(0, 400)}`);
  // After the resync the full projection is reloaded — the replayed
  // rows are fresh truth, not dedupe violations.
  const after = typed.slice(typed.findIndex((e) => e?.type === "resync") + 1);
  const uids = after.filter((e) => e?.type === "event").map((e) => e.event.uid);
  assert.ok(uids.includes("sev_discover_1") && uids.includes("sev_discover_8"),
    `the reload replays the whole projection: ${uids.join(",")}`);
  const conns = await streamConnections(pid);
  const lastBound = conns.at(-1)?.lastEventId ?? "";
  assert.ok(Number(lastBound.replace(/^v2\./, "")) >= 6,
    `the new bound advanced past the expiry floor: ${lastBound}`);
});

test("a refused stream (403) exits 3 and never retries", async () => {
  setControl({ stream: { status: 403 } });
  const { cwd } = projectDir();
  const r = run(["discover", "--live"], cwd, 8000);
  assert.equal(r.status, 3, `expected documented exit 3, got ${r.status} stderr: ${r.stderr.slice(-200)}`);
  setControl({ stream: { events: 3 } });
});

test("a definitely unavailable stream (404) exits 5", async () => {
  setControl({ stream: { status: 404 } });
  const { cwd } = projectDir();
  const r = run(["discover", "--live"], cwd, 8000);
  assert.equal(r.status, 5, `expected documented exit 5, got ${r.status}`);
  setControl({ stream: { events: 3 } });
});

test("a refused initial read exits 3 in finite modes too", async () => {
  setControl({ forced_status: 403, forced_routes: ["/discover"] });
  const { cwd } = projectDir();
  const r = run(["discover", "--json"], cwd);
  assert.equal(r.status, 3, `denied must be documented exit 3, got ${r.status}`);
  setControl({ stream: { events: 3 } });
});

test("a silent stream never pretends unavailability — data stays aged, not failed", async () => {
  setControl({ stream: { events: 3, hold_silent: true } });
  const { cwd } = projectDir();
  const { child, lines } = spawnLive(["discover", "--live", "--json"], cwd);
  let exited = false;
  child.on("exit", () => { exited = true; });
  await new Promise((r) => setTimeout(r, 2500));
  assert.equal(exited, false, "a silent stream is not an unavailability — the view stays up");
  assert.ok(lines.length >= 1 && JSON.parse(lines[0]).type === "snapshot",
    "the snapshot document was emitted before the silence");
  child.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 300));
  setControl({ stream: { events: 3 } });
});
