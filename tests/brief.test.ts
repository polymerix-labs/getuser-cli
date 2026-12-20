import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "os";
import { join } from "path";

import { guide } from "../src/commands/guide.js";

// SWE-82 — the daily brief renders a finite day and only moves the
// window after a successful render.

let calls: { url: string; init: RequestInit }[] = [];
const realFetch = globalThis.fetch;
const realCwd = process.cwd();
let stderrBuf = "", stdoutBuf = "";
const realWrite = process.stderr.write;
const realStdout = process.stdout.write;

const BRIEF = {
  project_id: "prj_test", first_brief: false,
  window_since: "2026-02-28T10:00:00Z", snapshot_at: "2026-03-01T12:00:00Z",
  budget_minutes: 30, total_minutes: 13,
  window: [
    { kind: "reply", title: "ana answered about offline mode", channel: "hn" },
    { kind: "follow_up", title: "release answers the objection (offline-inference)", channel: "reddit" },
  ],
  tasks: [
    { id: "t1", title: "reply to ana", channel: "hn", est_minutes: 8, priority: "high" },
    { id: "t2", title: "approve the follow-up draft", channel: "reddit", est_minutes: 3 },
    { id: "t3", title: "read the new opportunity", est_minutes: 2 },
  ],
  empty_day: false,
};

function wire(over: { brief?: unknown } = {}) {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (/\/brief\?/.test(url))
      return new Response(JSON.stringify(over.brief ?? BRIEF), { status: 200 });
    if (/\/brief\/rendered/.test(url))
      return new Response(JSON.stringify({ recorded: true }), { status: 200 });
    if (/v1\/onboarding/.test(url))
      return new Response(JSON.stringify({ done: true, context: {} }), { status: 200 });
    if (/\/sdk/.test(url)) return new Response(JSON.stringify({ state: "receiving" }), { status: 200 });
    if (/\/inbox/.test(url)) return new Response(JSON.stringify({ items: [], count: 0, empty: true }), { status: 200 });
    if (/\/actions/.test(url)) return new Response(JSON.stringify({ actions: [] }), { status: 200 });
    if (/\/runs/.test(url)) return new Response(JSON.stringify({ runs: [] }), { status: 200 });
    if (/\/today/.test(url)) return new Response(JSON.stringify({ tasks: [] }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const dir = mkdtempSync(join(tmpdir(), "gu-brief-"));
  writeFileSync(join(dir, "getuser.yaml"), "project: prj_test\n");
  process.chdir(dir);
}

const realHome = process.env.HOME;
beforeEach(() => {
  const home = mkdtempSync(join(tmpdir(), "gu-home-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
                JSON.stringify({ access_token: "tok_test" }));
  process.env.HOME = home;
  stderrBuf = ""; stdoutBuf = "";
  process.stderr.write = ((s: string) => { stderrBuf += s; return true; }) as never;
  // selective capture: the node runner writes its own binary completion
  // events through process.stdout too — those chunks carry control bytes
  // and must reach the real stdout, or the runner loses the test outcomes
  process.stdout.write = ((s: string | Uint8Array) => {
    const str = typeof s === "string" ? s : "";
    const binary = typeof s !== "string" || /[\x00-\x08\x0b-\x1f]/.test(str);
    if (!binary) stdoutBuf += str;
    return realStdout.call(process.stdout, s);
  }) as never;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  process.chdir(realCwd);
  process.stderr.write = realWrite;
  process.stdout.write = realStdout;
  process.env.HOME = realHome;
});


function firstJsonDocument(buf: string): unknown {
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = 0; i < buf.length; i++) {
    const c = buf[i];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (c === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (c === "{") depth++;
    if (c === "}") { depth--; if (depth === 0) { end = i; break; } }
  }
  return JSON.parse(buf.slice(0, end + 1));
}

test("window novelties render with their channel", async () => {
  wire();
  await guide(["getuser"]);
  assert.match(stderrBuf, /While you were building/);
  assert.match(stderrBuf, /ana answered about offline mode/);
  assert.match(stderrBuf, /offline-inference/);
});

test("tasks render with minutes and the honest total", async () => {
  wire();
  await guide(["getuser"]);
  assert.match(stderrBuf, /What matters today/);
  assert.match(stderrBuf, /8m\s+reply to ana/);
  assert.match(stderrBuf, /13 of 30 minutes — then back to code/);
});

test("a successful render confirms the snapshot back", async () => {
  wire();
  await guide(["getuser"]);
  await new Promise((r) => setTimeout(r, 50));
  const conf = calls.find((c) => /brief\/rendered/.test(c.url));
  assert.ok(conf, "render confirmed");
  const body = JSON.parse(String(conf.init.body));
  assert.equal(body.snapshot_at, "2026-03-01T12:00:00Z");
});

test("--json never consumes the window", async () => {
  wire();
  await guide(["getuser", "--json"]);
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(calls.filter((c) => /brief\/rendered/.test(c.url)).length, 0);
  const parsed = firstJsonDocument(stdoutBuf) as { brief: { total_minutes: number } };
  assert.equal(parsed.brief.total_minutes, 13);
});

test("first brief says so honestly", async () => {
  wire({ brief: { ...BRIEF, first_brief: true, window_since: null } });
  await guide(["getuser"]);
  assert.match(stderrBuf, /first brief/);
});

test("empty window and empty day are valid answers, not padding", async () => {
  wire({ brief: { ...BRIEF, window: [], tasks: [], empty_day: true, total_minutes: 0 } });
  await guide(["getuser"]);
  assert.match(stderrBuf, /nothing new since your last brief/);
  assert.match(stderrBuf, /never padded/);
});

test("brief endpoint failure falls back without blanking", async () => {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (/\/brief\?/.test(url)) return new Response("boom", { status: 500 });
    if (/v1\/onboarding/.test(url))
      return new Response(JSON.stringify({ done: true, context: {} }), { status: 200 });
    if (/\/sdk/.test(url)) return new Response(JSON.stringify({ state: "receiving" }), { status: 200 });
    if (/\/inbox/.test(url)) return new Response(JSON.stringify({ items: [], count: 0, empty: true }), { status: 200 });
    if (/\/actions/.test(url)) return new Response(JSON.stringify({ actions: [] }), { status: 200 });
    if (/\/runs/.test(url)) return new Response(JSON.stringify({ runs: [] }), { status: 200 });
    if (/\/today/.test(url)) return new Response(JSON.stringify({ tasks: [] }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const dir = mkdtempSync(join(tmpdir(), "gu-brief-"));
  writeFileSync(join(dir, "getuser.yaml"), "project: prj_test\n");
  process.chdir(dir);
  await guide(["getuser"]);
  assert.match(stderrBuf, /Nothing needs you right now|inbox/);
  assert.equal(calls.filter((c) => /brief\/rendered/.test(c.url)).length, 0);
});
