import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "os";
import { join } from "path";

import { inbox } from "../src/commands/inbox.js";

// SWE-79 decision proofs — non-interactive: the whole act happens
// without leaving the inbox, and nothing sends without an explicit yes.

let calls: { url: string; init: RequestInit }[] = [];
const realFetch = globalThis.fetch;
const realCwd = process.cwd();
let stderrBuf = "", stdoutBuf = "";
const realWrite = process.stderr.write;
const realStdout = process.stdout.write;
let routes: { match: RegExp; body: unknown; status?: number }[] = [];

const DRAFT_ITEM = { key: "draft:act_1", kind: "draft",
  title: "draft reply — tokenless logout", channel: "reddit",
  why: "awaiting your approval", age_hours: 2,
  ref: { action_id: "act_1", conversation_id: "cnv_9", type: "reply" } };
const ACTION = { id: "act_1", type: "reply", state: "pending_approval",
  channel: "reddit", budget_cents: 0,
  content: { body: "We hit the same wall — Tokless rotates the token on every request." },
  target: { url: "https://reddit.com/r/webdev/t9", subject: "tokenless logout" },
  conversation_id: "cnv_9" };

beforeEach(() => {
  calls = [];
  routes = [
    { match: /\/inbox\?/, body: { items: [DRAFT_ITEM], count: 1, empty: false } },
    { match: /\/actions\/act_1\/approve/, body: { state: "approved" } },
    { match: /\/actions\/act_1\/edit/, body: { state: "pending_approval", reapproval_required: true } },
    { match: /\/actions\/act_1\/cancel/, body: { state: "cancelled" } },
    { match: /\/actions\/act_1$/, body: { action: ACTION } },
  ];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const r = routes.find((x) => x.match.test(url));
    return new Response(JSON.stringify(r?.body ?? {}), { status: r?.status ?? 200 });
  }) as typeof fetch;
  const dir = mkdtempSync(join(tmpdir(), "gu-decide-"));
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

test("review shows destination, cost, final content — no send", async () => {
  await inbox(["inbox", "review", "draft:act_1", "--no-interactive"]);
  assert.match(stderrBuf, /reddit\.com\/r\/webdev\/t9/);
  assert.match(stderrBuf, /final content/);
  assert.match(stderrBuf, /Tokless rotates the token/);
  assert.match(stderrBuf, /cost:\s+none/);
  assert.equal(calls.filter((c) => c.init?.method === "POST").length, 0);
});

test("approve without --yes refuses, exit 2, zero writes", async () => {
  const origExit = process.exit;
  let code = 0;
  process.exit = ((c: number) => { code = c; throw new Error("exit"); }) as never;
  try { await inbox(["inbox", "approve", "draft:act_1"]); } catch { /* exit */ }
  process.exit = origExit;
  assert.equal(code, 2);
  assert.match(stderrBuf, /refusing to send/);
  assert.equal(calls.filter((c) => /approve/.test(c.url)).length, 0);
});

test("approve --yes sends with an Idempotency-Key", async () => {
  await inbox(["inbox", "approve", "draft:act_1", "--yes", "--no-interactive"]);
  const ap = calls.find((c) => /approve/.test(c.url));
  assert.ok(ap, "approval posted");
  const headers = (ap.init.headers ?? {}) as Record<string, string>;
  assert.match(headers["Idempotency-Key"], /^cli-/);
  assert.match(stderrBuf, /approved/);
});

test("approved is not pretend-delivered — follow-up is honest", async () => {
  await inbox(["inbox", "approve", "draft:act_1", "--yes"]);
  assert.match(stderrBuf, /delivery proof appears/);
});

test("edit posts content and warns the approval no longer stands", async () => {
  await inbox(["inbox", "edit", "act_1", "--content", "rewritten body", "--no-interactive"]);
  const ed = calls.find((c) => /edit/.test(c.url));
  assert.ok(ed);
  assert.match(stderrBuf, /previous approval no longer stands/);
});

test("edit without content exits 2, zero writes", async () => {
  const origExit = process.exit;
  let code = 0;
  process.exit = ((c: number) => { code = c; throw new Error("exit"); }) as never;
  try { await inbox(["inbox", "edit", "act_1"]); } catch { /* exit */ }
  process.exit = origExit;
  assert.equal(code, 2);
  assert.equal(calls.filter((c) => c.init?.method === "POST").length, 0);
});

test("cancel posts and confirms no trace", async () => {
  await inbox(["inbox", "cancel", "act_1"]);
  assert.ok(calls.find((c) => /cancel/.test(c.url)));
  assert.match(stderrBuf, /cancelled/);
});

test("--json review is pure output", async () => {
  await inbox(["inbox", "review", "act_1", "--json"]);
  const parsed = JSON.parse(stdoutBuf);
  assert.equal(parsed.action.id, "act_1");
  assert.equal(stderrBuf, "");
});
