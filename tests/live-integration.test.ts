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
  assert.ok(Array.isArray(doc.signals), "the document carries the persisted signals");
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
