import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// SWE-65 — every positional subcommand must reach the HTTP method + path
// it names, with exactly one intended mutation. A stub API in a separate
// process records every request; tests fetch the journal via /__seen so a
// silent fallback or a misrouted call fails the assertion.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
// SMOKE_ENTRY lets the packed-artifact gate (npm run smoke:pack) point the
// same suite at the installed dist/index.js instead of the TS source.
const entry = process.env.SMOKE_ENTRY
  ?? join(process.cwd(), "src", "index.ts");
const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");
const PID = "prj_smoke";

type Seen = { method: string; url: string; body: unknown };
let stub: ChildProcess;
let base: string;
let home: string;

before(async () => {
  stub = spawn(process.execPath, [stubFile], { stdio: ["ignore", "pipe", "inherit"] });
  base = await new Promise<string>((resolve, reject) => {
    stub.stdout!.on("data", (d: Buffer) => {
      const m = /ready (\d+)/.exec(d.toString());
      if (m) resolve(`http://127.0.0.1:${m[1]}`);
    });
    stub.on("exit", () => reject(new Error("stub exited")));
  });
  home = mkdtempSync(join(tmpdir(), "gu-home-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
});

after(() => stub.kill());

async function seen(): Promise<Seen[]> {
  const res = await fetch(`${base}/__seen`);
  return res.json() as Promise<Seen[]>;
}

function run(args: string[]) {
  const cwd = mkdtempSync(join(tmpdir(), "gu-route-"));
  writeFileSync(join(cwd, "getuser.yaml"), `project: ${PID}\n`);
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  return spawnSync(bin, [entry, ...args], {
    encoding: "utf8",
    env: { ...process.env, HOME: home, GETUSER_API: base },
    cwd,
  });
}

function last(seen: Seen[]): Seen {
  assert.ok(seen.length, "expected at least one API request");
  return seen[seen.length - 1];
}

test("tasks new creates exactly one task", async () => {
  const r = run(["tasks", "new", "My task", "--reason", "why"]);
  assert.equal(r.status, 0, r.stderr);
  const s = await seen();
  assert.equal(s.length, 1);
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/tasks`);
  assert.equal((last(s).body as { title: string }).title, "My task");
});

test("tasks <id> done transitions; unknown verb does not silently list", async () => {
  const ok = run(["tasks", "tsk_1", "done", "--reason", "r"]);
  assert.equal(ok.status, 0, ok.stderr);
  let s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/tasks/tsk_1/transition`);
  assert.equal((last(s).body as { to: string }).to, "completed");

  const bad = run(["tasks", "tsk_1", "bogusverb"]);
  assert.notEqual(bad.status, 0);
  s = await seen();
  assert.equal(s.length, 0, "no request on an unknown verb");
});

test("network join/propose/consent/end hit their routes", async () => {
  const j = run(["network", "join", "--slots", "a,b"]);
  assert.equal(j.status, 0, j.stderr);
  let s = await seen();
  assert.equal(last(s).method, "PUT");
  assert.equal(last(s).url, `/v1/projects/${PID}/network/membership`);
  assert.deepEqual((last(s).body as { slots: string[] }).slots, ["a", "b"]);

  const prop = run(["network", "propose", "--guest", "prj_x", "--slot", "s"]);
  assert.equal(prop.status, 0, prop.stderr);
  s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/network/recommendations`);

  const consent = run(["network", "consent", "rec_1"]);
  assert.equal(consent.status, 0, consent.stderr);
  s = await seen();
  assert.equal(last(consent.seen ?? s).method, "POST");
  assert.equal(last(s).url, "/v1/network/rec_1/consent");
  assert.equal((last(s).body as { approve: boolean }).approve, true);

  const end = run(["network", "end", "rec_1"]);
  assert.equal(end.status, 0, end.stderr);
  s = await seen();
  assert.equal(last(s).url, "/v1/network/rec_1/end");
});

test("placements quote POSTs a quote — never GETs placements/placements", async () => {
  const q = run(["placements", "quote", "--provider", "ph"]);
  assert.equal(q.status, 0, q.stderr);
  let s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/placements/quotes`);
  assert.ok(!s.some((r) => r.url === "/v1/placements/placements"));

  const a = run(["placements", "approve", "ord_1", "--amount", "500"]);
  assert.equal(a.status, 0, a.stderr);
  s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, "/v1/placements/ord_1/approve");

  const c = run(["placements", "cancel", "ord_1"]);
  assert.equal(c.status, 0, c.stderr);
  s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, "/v1/placements/ord_1/cancel");
});

test("evidence show/verify/stale reach the evidence id", async () => {
  for (const [verb, method, suffix] of [
    ["show", "GET", ""], ["verify", "POST", "/verify"], ["stale", "POST", "/stale"],
  ] as const) {
    const r = run(["evidence", verb, "ev_1"]);
    assert.equal(r.status, 0, r.stderr);
    const s = await seen();
    assert.equal(last(s).method, method);
    assert.equal(last(s).url, `/v1/projects/${PID}/evidence/ev_1${suffix}`);
  }
  const bare = run(["evidence", "show"]);
  assert.notEqual(bare.status, 0);
  const s = await seen();
  assert.equal(s.length, 0);
});

test("learn reject dismisses; learn act drafts one action", async () => {
  const rej = run(["learn", "reject", "lrn_1", "--reason", "no"]);
  assert.equal(rej.status, 0, rej.stderr);
  let s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/learnings/lrn_1/dismiss`);

  const act = run(["learn", "act", "lrn_1"]);
  assert.equal(act.status, 0, act.stderr);
  s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/actions`);
});

test("release posts the shipped version once", async () => {
  const r = run(["release", "1.4.0"]);
  assert.equal(r.status, 0, r.stderr);
  const s = await seen();
  const posts = s.filter((x) => x.url === "/v1/releases");
  assert.equal(posts.length, 1);
  assert.equal(posts[0].method, "POST");
  assert.equal((posts[0].body as { version: string }).version, "1.4.0");
});

test("launch <plan_id> publishes that plan, not a list", async () => {
  const r = run(["launch", "pl_1", "--yes"]);
  assert.equal(r.status, 0, r.stderr);
  const s = await seen();
  const posts = s.filter((x) => x.url === "/v1/plans/pl_1/launch");
  assert.equal(posts.length, 1);
  assert.equal(posts[0].method, "POST");
  assert.equal((posts[0].body as { approved_hash: string }).approved_hash, "h");
});

test("connect without a provider fails before any request", async () => {
  const r = run(["connect"]);
  assert.notEqual(r.status, 0);
  const s = await seen();
  assert.equal(s.length, 0);
});

test("threads --approve still approves one action (regression)", async () => {
  const r = run(["threads", "--approve", "act_1"]);
  assert.equal(r.status, 0, r.stderr);
  const s = await seen();
  assert.equal(last(s).method, "POST");
  assert.equal(last(s).url, `/v1/projects/${PID}/actions/act_1/approve`);
});

// SWE-89 — reads must never mutate, option values must never become
// verbs or identifiers, and a task literally titled "done" is created,
// never transitioned.
test("tasks --json and --state are reads, never errors or mutations", async () => {
  const json = run(["tasks", "--json"]);
  assert.equal(json.status, 0, `stderr: ${json.stderr.slice(0, 200)}`);
  const s1 = await seen();
  assert.ok(s1.some((r) => r.method === "GET" && r.url === `/v1/projects/${PID}/tasks`));
  assert.ok(!s1.some((r) => r.method === "POST"));

  const state = run(["tasks", "--state", "ready"]);
  assert.equal(state.status, 0);
  const s2 = await seen();
  assert.ok(s2.some((r) => r.url === `/v1/projects/${PID}/tasks?state=ready`));
  assert.ok(!s2.some((r) => r.method === "POST"));
});

test("tasks new done creates a task titled done — never a transition", async () => {
  const r = run(["tasks", "new", "done", "--reason", "why"]);
  assert.equal(r.status, 0, `stderr: ${r.stderr.slice(0, 200)}`);
  const s = await seen();
  const posts = s.filter((x) => x.method === "POST");
  assert.equal(posts.length, 1);
  assert.equal(posts[0].url, `/v1/projects/${PID}/tasks`);
  assert.equal((posts[0].body as { title?: string }).title, "done");
  assert.ok(!s.some((x) => x.url.includes("transition")));
});

test("learn reject without an id makes zero requests", async () => {
  const r = run(["learn", "reject", "--reason", "why"]);
  assert.notEqual(r.status, 0);
  const s = await seen();
  assert.equal(s.length, 0, `no request may leave — got ${JSON.stringify(s)}`);
});

test("evidence unknown verb fails without any request; --json reads", async () => {
  const bad = run(["evidence", "bogusverb"]);
  assert.notEqual(bad.status, 0);
  const s1 = await seen();
  assert.equal(s1.length, 0);

  const json = run(["evidence", "--json"]);
  assert.equal(json.status, 0, `stderr: ${json.stderr.slice(0, 200)}`);
  const s2 = await seen();
  assert.ok(s2.some((r) => r.method === "GET"));
  assert.ok(!s2.some((r) => r.method === "POST"));
});
