import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "os";
import { join } from "path";

import { insights } from "../src/commands/users.js";

// SWE-81 — learn rendering proofs: the attribution table with
// independent totals, the honest unknown, the period header, the
// contradiction history.

let calls: { url: string; init: RequestInit }[] = [];
const realFetch = globalThis.fetch;
const realCwd = process.cwd();
let stderrBuf = "", stdoutBuf = "";
const realWrite = process.stderr.write;
const realStdout = process.stdout.write;

const LEARNINGS = {
  project_id: "prj_test",
  learnings: [
    { id: "lrn_1", kind: "recurring_need", subject: "offline inference",
      claim: "teams ask for fully-offline inference",
      status: "supported", sample_size: 14, confidence: 0.8,
      evidence_refs: [{ type: "conversation", id: "c1" }],
      period_start: "2025-01-01T00:00:00Z", period_end: "2025-01-31T00:00:00Z",
      recommendation: { action_type: "reply", channel: "hn",
                        basis: "14 mentions, 4 blocked conversations" } },
    { id: "lrn_2", kind: "objection_theme", subject: "pricing",
      claim: "price objected mainly by solo devs",
      status: "hypothesis", sample_size: 3, confidence: 0.4,
      evidence_refs: [], period_start: null, period_end: null,
      recommendation: null },
  ],
};
const ATTRIBUTION = {
  project_id: "prj_test", state: "measured", window_days: 30,
  sources: {
    hn: { sessions: 120, trial: 18, activation: 9, purchase: 2, retained: 1 },
    reddit: { sessions: 80, trial: 6, activation: 2, purchase: 0, retained: 0 },
  },
};

function wire(over: { learnings?: unknown; attribution?: unknown } = {}) {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (/learnings/.test(url))
      return new Response(JSON.stringify(over.learnings ?? LEARNINGS), { status: 200 });
    if (/attribution/.test(url))
      return new Response(JSON.stringify(over.attribution ?? ATTRIBUTION), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const dir = mkdtempSync(join(tmpdir(), "gu-learn-"));
  writeFileSync(join(dir, "getuser.yaml"), "project: prj_test\n");
  process.chdir(dir);
}

beforeEach(() => {
  stderrBuf = ""; stdoutBuf = "";
  process.stderr.write = ((s: string) => { stderrBuf += s; return true; }) as never;
  process.stdout.write = ((s: string) => { stdoutBuf += s; return true; }) as never;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  process.chdir(realCwd);
  process.stderr.write = realWrite;
  process.stdout.write = realStdout;
});

test("distribution table per channel with independent totals", async () => {
  wire();
  await insights(["learn", "--once"]);
  assert.match(stderrBuf, /source\s+sessions\s+trial\s+active\s+paying/);
  assert.match(stderrBuf, /hn\s+120\s+18\s+9\s+2/);
  assert.match(stderrBuf, /reddit\s+80\s+6\s+2\s+0/);
  // totals computed independently: 200 sessions, 24 trials, 11 active, 2 paying
  assert.match(stderrBuf, /total\s+200\s+24\s+11\s+2/);
});

test("period header states the window", async () => {
  wire();
  await insights(["learn", "--once"]);
  assert.match(stderrBuf, /window: last 30 days/);
});

test("uninstrumented shows honest unknown, never a fake zero table", async () => {
  wire({ attribution: { project_id: "prj_test", state: "unknown",
                        reason: "no_instrumentation", window_days: 30 } });
  await insights(["learn", "--once"]);
  assert.match(stderrBuf, /Unknown — nothing instrumented yet/);
  assert.doesNotMatch(stderrBuf, /total\s+0\s+0\s+0\s+0/);
  // market learnings still render — no invented zeros either way
  assert.match(stderrBuf, /fully-offline inference/);
});

test("measured and hypothesis are visually distinct with population", async () => {
  wire();
  await insights(["learn", "--once"]);
  assert.match(stderrBuf, /● teams ask for fully-offline inference\s+n=14/);
  assert.match(stderrBuf, /○ price objected mainly by solo devs\s+n=3/);
});

test("--history reaches the API", async () => {
  wire();
  await insights(["learn", "--once", "--history"]);
  const lrn = calls.find((c) => /learnings/.test(c.url));
  assert.match(lrn!.url, /history=true/);
});

test("superseded claims render in the changed-its-mind section", async () => {
  wire({ learnings: { project_id: "prj_test", learnings: [
    ...LEARNINGS.learnings,
    { id: "lrn_0", kind: "recurring_need", subject: "cloud only",
      claim: "cloud deployment is enough for most",
      status: "invalidated", sample_size: 5, confidence: 0.3,
      evidence_refs: [], period_start: null, period_end: null,
      superseded_at: "2025-01-15T00:00:00Z", recommendation: null },
  ] } });
  await insights(["learn", "--once", "--history"]);
  assert.match(stderrBuf, /What changed its mind/);
  assert.match(stderrBuf, /cloud deployment is enough/);
});

test("a session is not a person — the caution is visible", async () => {
  wire();
  await insights(["learn", "--once"]);
  assert.match(stderrBuf, /a session is not a person/);
});

test("no reading triggers any computation — zero writes on the wire", async () => {
  wire();
  await insights(["learn", "--once"]);
  assert.equal(calls.filter((c) => c.init?.method === "POST").length, 0);
});
