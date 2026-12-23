import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { inbox } from "../src/commands/inbox.js";

// The command is exercised directly: fetch is stubbed, cwd is a tmp
// dir holding a getuser.yaml — needProject() reads it.

let calls: { url: string; init: RequestInit }[] = [];
let body = "";
const realFetch = globalThis.fetch;
const realCwd = process.cwd();
let stderrBuf = "";
const realWrite = process.stderr.write;
let stdoutBuf = "";
const realStdout = process.stdout.write;

const EMPTY = { items: [], count: 0, empty: true,
                message: "You're done for today. Keep building." };
const ITEMS = { items: [
  { key: "reply:cnv_1", kind: "reply", title: "answered",
    channel: "reddit", why: "the counterpart replied", age_hours: 0.2,
    url: "https://reddit.com/r/x/t1" },
  { key: "opportunity:cnv_2", kind: "opportunity",
    title: "looking for a changelog tool", channel: "hn",
    why: "asked for exactly this", age_hours: 3.5 },
], count: 2, empty: false };

beforeEach(() => {
  calls = [];
  body = JSON.stringify(EMPTY);
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body, { status: 200 });
  }) as typeof fetch;
  const dir = mkdtempSync(join(tmpdir(), "gu-inbox-"));
  writeFileSync(join(dir, "getuser.yaml"), "project: prj_test\n");
  process.chdir(dir);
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

test("--json is pure parseable output, nothing else", async () => {
  body = JSON.stringify(ITEMS);
  await inbox(["--json"]);
  const parsed = JSON.parse(stdoutBuf);
  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.items[0].kind, "reply");
  assert.equal(stdoutBuf.trim(), JSON.stringify(parsed, null, 2).trim());
  assert.equal(stderrBuf, ""); // zero decoration on stdout path
});

test("non-tty renders the list with kinds and ages", async () => {
  body = JSON.stringify(ITEMS);
  await inbox(["--no-interactive"]);
  assert.match(stderrBuf, /Inbox/);
  assert.match(stderrBuf, /Reply received/);
  assert.match(stderrBuf, /New opportunity/);
  assert.match(stderrBuf, /reddit/);
});

test("empty inbox renders the done-for-today message", async () => {
  await inbox(["--no-interactive"]);
  assert.match(stderrBuf, /Keep building/);
});

test("--unread and --kind reach the query string", async () => {
  await inbox(["--unread", "--kind", "reply", "--json"]);
  // needProject may probe identity/link access first — assert on the
  // inbox request itself, not on call order.
  const inboxCall = calls.find((c) => c.url.includes("/inbox"));
  assert.ok(inboxCall, "an inbox request was made");
  assert.match(inboxCall!.url, /unread=true/);
  assert.match(inboxCall!.url, /kind=reply/);
});
