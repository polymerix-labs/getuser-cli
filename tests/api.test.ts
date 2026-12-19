import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { api, ApiError, BASE } from "../src/api.js";

let calls: { url: string; init: RequestInit }[] = [];
let response: { ok: boolean; status: number; body: string };
const realFetch = globalThis.fetch;

beforeEach(() => {
  calls = [];
  response = { ok: true, status: 200, body: "{}" };
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(response.body, { status: response.status });
  }) as typeof fetch;
});
afterEach(() => { globalThis.fetch = realFetch; });

test("api: hits BASE + path with a json body and bearer token", async () => {
  await api("/v1/x", { method: "POST", body: { a: 1 }, token: "gu_tok_x" });
  assert.equal(calls[0].url, `${BASE}/v1/x`);
  const h = calls[0].init.headers as Record<string, string>;
  assert.equal(h.authorization, "Bearer gu_tok_x");
  assert.equal(h["content-type"], "application/json");
  assert.equal(JSON.parse(calls[0].init.body as string).a, 1);
});

test("api: auth=false sends no authorization header", async () => {
  await api("/v1/x", { auth: false });
  assert.equal((calls[0].init.headers as Record<string, string>).authorization, undefined);
});

test("api: error body code wins over http status", async () => {
  response = { ok: false, status: 403, body: '{"code":"forbidden_scope","message":"nope"}' };
  try {
    await api("/v1/x", { token: "t" });
    assert.fail("should throw");
  } catch (e) {
    assert.ok(e instanceof ApiError);
    assert.equal(e.status, 403);
    assert.equal(e.code, "forbidden_scope");
  }
});

test("api: non-json error body falls back to http_<status>", async () => {
  response = { ok: false, status: 502, body: "bad gateway" };
  const err = await api("/v1/x", { auth: false }).catch((e) => e);
  assert.equal(err.code, "http_502");
  assert.equal((err.body as { raw: string }).raw, "bad gateway");
});

test("api: GET sends no body", async () => {
  await api("/v1/x", { auth: false });
  assert.equal(calls[0].init.body, undefined);
});
