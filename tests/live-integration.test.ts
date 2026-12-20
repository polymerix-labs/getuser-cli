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

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = process.env.SMOKE_ENTRY ?? join(process.cwd(), "src", "index.ts");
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

async function streamConnections(): Promise<{ engine: string; lastEventId: number | null }[]> {
  const res = await fetch(`${base}/__streams`);
  return res.json() as Promise<{ engine: string; lastEventId: number | null }[]>;
}

function projectDir(): string {
  const cwd = mkdtempSync(join(tmpdir(), "gu-lproj-"));
  writeFileSync(join(cwd, "getuser.yaml"), "project: prj_smoke\n");
  return cwd;
}

function env(): NodeJS.ProcessEnv {
  return { ...process.env, HOME: home, GETUSER_API: base, NO_COLOR: "1" };
}

function run(args: string[], cwd: string, timeout = 12000) {
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  return spawnSync(bin, [entry, ...args], {
    encoding: "utf8", timeout, cwd, env: env(),
  });
}

test("--once never opens a stream", async () => {
  const cwd = projectDir();
  const r = run(["discover", "--once"], cwd);
  assert.equal(r.status, 0, `stderr: ${r.stderr.slice(-400)}`);
  assert.match(r.stderr, /Who's looking for what you built/);
  const conns = await streamConnections();
  assert.equal(conns.length, 0, "a finite render must not touch the stream endpoint");
});

test("--once --live is rejected with exit 2 before any network", async () => {
  const cwd = projectDir();
  const r = run(["discover", "--once", "--live"], cwd);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /mutually exclusive/);
  const conns = await streamConnections();
  assert.equal(conns.length, 0);
});

test("--json is one document, finite, machine-clean", async () => {
  const cwd = projectDir();
  const r = run(["discover", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.ok(doc.summary && Array.isArray(doc.cards), "the document carries persisted summary + cards");
  const conns = await streamConnections();
  assert.equal(conns.length, 0);
});

test("--live --json: snapshot line first, then one JSON event per line with cursor", async () => {
  setControl({ stream: { events: 2, close_after: 3 } });
  const cwd = projectDir();
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  const child = spawn(bin, [entry, "discover", "--live", "--json"], {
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
  const events = lines.slice(1).map((l) => JSON.parse(l));
  assert.ok(events.every((e) => e.type === "event" && typeof e.cursor === "number"),
    "every following line is an event with its cursor");
  assert.ok(events.some((e) => e.event?.uid), "events carry the stable uid");
});

test("reconnect after server close resumes with Last-Event-ID and dedupes overlap", async () => {
  // close_after 2: the server closes mid-feed, the client must reopen.
  // replay_overlap: the overlap row comes back — and must not be re-emitted.
  setControl({ stream: { events: 3, close_after: 2, replay_overlap: true } });
  const cwd = projectDir();
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  const child = spawn(bin, [entry, "discover", "--live", "--json"], {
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
  assert.ok(conns.some((c) => c.lastEventId && c.lastEventId > 0),
    "at least one reconnection resumed with Last-Event-ID");

  const events = lines.slice(1).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter((e) => e?.type === "event");
  const uids = events.map((e) => e.event.uid);
  assert.equal(new Set(uids).size, uids.length,
    `no uid ever surfaces twice across reconnections: ${uids.join(",")}`);
});

// SWE-76 — qualified demand cards on the real binary.

test("--once renders server aggregates and full cards", async () => {
  const cwd = projectDir();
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
  const cwd = projectDir();
  const r = run(["discover", "--once"], cwd);
  assert.equal(r.status, 0);
  assert.ok(!r.stderr.includes("private excerpt that must never render"),
    "the private excerpt must not appear anywhere");
  assert.match(r.stderr, /private source/);
});

test("--json carries summary and cards as one document", async () => {
  const cwd = projectDir();
  const r = run(["discover", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.equal(doc.summary.examined.count, 23);
  assert.equal(doc.summary.opportunities.count, 1);
  assert.equal(doc.cards.length, 3);
  assert.equal(doc.cards[0].fit, "exact");
  assert.equal(doc.cards[1].blocking_limitations[0], "offline mode");
});

test("novelties since last visit are marked, second visit drops the mark", async () => {
  // Isolated HOME: the very first visit ever marks everything as new.
  const freshHome = mkdtempSync(join(tmpdir(), "gu-novhome-"));
  mkdirSync(join(freshHome, ".config", "getuser"), { recursive: true });
  writeFileSync(join(freshHome, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  const cwd = projectDir();
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  const opts = {
    encoding: "utf8" as const, timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  };
  const first = spawnSync(bin, [entry, "discover", "--once"], opts);
  assert.equal(first.status, 0);
  assert.match(first.stderr, /new since your last visit/);
  const second = spawnSync(bin, [entry, "discover", "--once"], opts);
  assert.equal(second.status, 0);
  const lines = second.stderr.split("\n").filter((l) => l.includes("new since"));
  assert.equal(lines.length, 0, "no novelty banner when nothing changed");
});

// SWE-77 — living product profile on the real binary.

test("product --once renders state, proposition, capabilities and impact in contract order", async () => {
  const cwd = projectDir();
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
  const cwd = projectDir();
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  const first = spawnSync(bin, [entry, "product", "--once"], {
    encoding: "utf8", timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  });
  assert.equal(first.status, 0);
  assert.match(first.stderr, /baseline established/);
  assert.match(first.stderr, /reference state/);
  assert.ok(!first.stderr.includes("nothing new"), "first visit is not a fake empty diff either");
  // second visit: real since-computation — changes are 2d old, so nothing new
  const second = spawnSync(bin, [entry, "product", "--once"], {
    encoding: "utf8", timeout: 12000, cwd,
    env: { ...process.env, HOME: freshHome, GETUSER_API: base, NO_COLOR: "1" },
  });
  assert.match(second.stderr, /What changed while you were building/);
  assert.match(second.stderr, /nothing new/);
});

test("opening product never triggers a snapshot POST", async () => {
  const cwd = projectDir();
  await streamConnections(); // drain
  const r = run(["product", "--once"], cwd);
  assert.equal(r.status, 0);
  const res = await fetch(`${base}/__seen`);
  const seen = await res.json() as { method: string; url: string }[];
  assert.ok(!seen.some((s) => s.method === "POST" && s.url.includes("snapshot")),
    "the view must never trigger computation");
});

test("correction requires motivation and previews before writing", async () => {
  const cwd = projectDir();
  // no reason → refused before writing
  const bare = run(["product", "correct", "gitlab-support", "--status", "experimental"], cwd);
  assert.equal(bare.status, 2);
  assert.match(bare.stderr, /--reason/);
  // with reason but no --yes → preview, nothing written
  const preview = run(["product", "correct", "gitlab-support", "--status", "experimental", "--reason", "only beta quality"], cwd);
  assert.equal(preview.status, 2);
  assert.match(preview.stderr, /Correction preview/);
  assert.match(preview.stderr, /before:\s+available/);
  assert.match(preview.stderr, /after:\s+experimental/);
  // with --yes → the PATCH goes out
  const apply = run(["product", "correct", "gitlab-support", "--status", "experimental", "--reason", "only beta quality", "--yes"], cwd);
  assert.equal(apply.status, 0, apply.stderr.slice(-300));
  assert.match(apply.stderr, /correction recorded/);
});

test("product --json carries profile, changes, impact, deliveries", async () => {
  const cwd = projectDir();
  const r = run(["product", "--json"], cwd);
  assert.equal(r.status, 0);
  const doc = JSON.parse(r.stdout);
  assert.equal(doc.profile.status, "ready");
  assert.equal(doc.impact[1].conversations, 2);
  assert.equal(doc.deliveries[0].state, "verified");
  assert.ok(Array.isArray(doc.changes));
});
