import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "os";
import { join } from "path";

import { validateCmd } from "../src/commands/validate.js";

// SWE-83 — validate is offline, errors exit nonzero even in JSON mode,
// and a valid file never claims to be synchronized.

const realCwd = process.cwd();
let stderrBuf = "", stdoutBuf = "";
const realWrite = process.stderr.write;
const realStdout = process.stdout.write;
let exitCode: number | null = null;
const realExit = process.exit;

function inDir(yaml: string | null): void {
  const dir = mkdtempSync(join(tmpdir(), "gu-val-"));
  if (yaml !== null) writeFileSync(join(dir, "getuser.yaml"), yaml);
  process.chdir(dir);
}

beforeEach(() => {
  stderrBuf = ""; stdoutBuf = ""; exitCode = null;
  process.stderr.write = ((s: string) => { stderrBuf += s; return true; }) as never;
  process.stdout.write = ((s: string | Uint8Array) => {
    if (typeof s === "string" && !/[\x00-\x08\x0b-\x1f]/.test(s)) stdoutBuf += s;
    return realStdout.call(process.stdout, s);
  }) as never;
  process.exit = ((c: number) => { exitCode = c; throw new Error("exit"); }) as never;
});
afterEach(() => {
  process.chdir(realCwd);
  process.stderr.write = realWrite;
  process.stdout.write = realStdout;
  process.exit = realExit;
});

test("json mode with errors exits 2 — the reproduced regression", () => {
  inDir("distribution: {}\n");
  try { validateCmd(["validate", "--json"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  const parsed = JSON.parse(stdoutBuf.split("\n}\n")[0] + "\n}") as { valid: boolean; errors: unknown[] };
  assert.equal(parsed.valid, false);
  assert.ok(parsed.errors.length > 0);
});

test("json mode on a valid file exits 0 with valid: true", () => {
  inDir("project: prj_x\n");
  validateCmd(["validate", "--json"]);
  assert.equal(exitCode, null); // never exits on success
  assert.match(stdoutBuf, /"valid": true/);
});

test("text mode errors exit 2 with path and way out", () => {
  inDir("project: prj_x\ndistribution:\n  approval: maybe\n");
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  assert.match(stderrBuf, /distribution\.approval/);
  assert.match(stderrBuf, /required or auto/);
});

test("a valid file never claims synchronization", () => {
  inDir("project: prj_x\n");
  validateCmd(["validate"]);
  assert.doesNotMatch(stderrBuf, /sync/i);
  assert.match(stderrBuf, /valid locally/);
});

test("missing file exits 2", () => {
  inDir(null);
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
});

test("unparseable yaml is an error, not a crash", () => {
  inDir("project: [unclosed\n");
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  assert.match(stderrBuf, /YAML|syntax/);
});

test("contradiction: auto approval with zero budget", () => {
  inDir("project: prj_x\ndistribution:\n  approval: auto\n  budget:\n    monthly: 0\n");
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  assert.match(stderrBuf, /contradicts itself/);
});

test("contradiction: learn false with declared portraits", () => {
  inDir("project: prj_x\nusers:\n  learn: false\n  known:\n    - id: dev_solo\n");
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  assert.match(stderrBuf, /one source of truth/);
});

test("bad currency code is caught", () => {
  inDir("project: prj_x\ndistribution:\n  budget:\n    monthly: 50\n    currency: euros\n");
  try { validateCmd(["validate"]); } catch { /* exit */ }
  assert.equal(exitCode, 2);
  assert.match(stderrBuf, /3-letter code/);
});

test("zero network calls — validate is offline", () => {
  const realFetch = globalThis.fetch;
  let called = 0;
  globalThis.fetch = (async () => { called++; return new Response("{}"); }) as typeof fetch;
  inDir("project: prj_x\n");
  validateCmd(["validate"]);
  globalThis.fetch = realFetch;
  assert.equal(called, 0);
});
