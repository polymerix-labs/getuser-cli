import { test } from "node:test";
import assert from "node:assert/strict";
import { PID, run, seen, stripProbes } from "./fixtures/routing.js";

test("learn reject dismisses; learn act drafts one action", async () => {
  const rej = run(["learn", "reject", "lrn_1", "--reason", "no"]);
  assert.equal(rej.status, 0, rej.stderr);
  let s = stripProbes(await seen());
  assert.deepEqual(s.map((x) => `${x.method} ${x.url}`),
    [`POST /v1/projects/${PID}/learnings/lrn_1/dismiss`]);

  const act = run(["learn", "act", "lrn_1"]);
  assert.equal(act.status, 0, act.stderr);
  s = stripProbes(await seen());
  assert.deepEqual(s.map((x) => `${x.method} ${x.url}`), [
    `GET /v1/projects/${PID}/learnings`,
    `POST /v1/projects/${PID}/actions`,
  ]);
});

test("learn reject without an id makes zero requests", async () => {
  const r = run(["learn", "reject", "--reason", "why"]);
  assert.notEqual(r.status, 0);
  const s = await seen();
  assert.equal(s.length, 0, `no request may leave — got ${JSON.stringify(s)}`);
});

test("unknown commands have no help, handler or HTTP side effects", async () => {
  for (const name of ["login", "init", "onboard", "release", "insights", "instrument",
    "users", "threads", "today", "tasks", "live", "report", "evidence", "connect",
    "connections", "credits", "pause", "resume", "network", "portfolio", "placements",
    "plan", "launch", "constructor"]) {
    const r = run([name, "--help"]);
    assert.equal(r.status, 2, name);
    assert.equal(r.stdout, "");
    assert.ok(r.stderr.includes(`no "${name}" command`), r.stderr);
    assert.deepEqual(await seen(), []);
  }
});
