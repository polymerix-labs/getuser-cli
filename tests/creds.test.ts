import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, statSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// creds.ts resolves $HOME at import time — set it before the dynamic import.
let home: string;
let creds: typeof import("../src/creds.js");
let credsFile: string;

before(async () => {
  home = mkdtempSync(join(tmpdir(), "gu-home-"));
  process.env.HOME = home;
  creds = await import("../src/creds.js");
  credsFile = join(home, ".config", "getuser", "credentials.json");
});
after(() => rmSync(home, { recursive: true, force: true }));

test("readToken: null before any write", () => {
  assert.equal(creds.readToken(), null);
});

test("writeToken: creates a 0600 file readToken can read", () => {
  creds.writeToken("gu_tok_secret");
  assert.equal(creds.readToken(), "gu_tok_secret");
  assert.equal(statSync(credsFile).mode & 0o777, 0o600);
});

test("readToken: corrupt file returns null, not a throw", () => {
  writeFileSync(credsFile, "not json{{{");
  assert.equal(creds.readToken(), null);
  writeFileSync(credsFile, '{"other": 1}');
  assert.equal(creds.readToken(), null);
});

test("clearToken: removes the file, readToken null again", () => {
  creds.writeToken("gu_tok_x");
  creds.clearToken();
  assert.equal(creds.readToken(), null);
  creds.clearToken(); // idempotent — no file, no throw
});
