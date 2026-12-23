import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { maybeOfferUpdate, versionNewer } from "../src/update.js";

const realHome = process.env.HOME;
function freshHome(): string {
  const h = mkdtempSync(join(tmpdir(), "gu-update-"));
  process.env.HOME = h;
  return h;
}
function restore(): void {
  if (realHome === undefined) delete process.env.HOME; else process.env.HOME = realHome;
}
const cacheOf = (h: string) =>
  JSON.parse(readFileSync(join(h, ".config", "getuser", "update-check.json"), "utf8"));

test("versionNewer compares numeric triples", () => {
  assert.equal(versionNewer("0.28.0", "0.27.1"), true);
  assert.equal(versionNewer("0.27.1", "0.28.0"), false);
  assert.equal(versionNewer("1.0.0", "0.99.99"), true);
  assert.equal(versionNewer("0.27.1", "0.27.1"), false);
  assert.equal(versionNewer("0.27.1-rc1", "0.27.1"), false);
});

test("custom API or opt-out env skips the check entirely", async () => {
  freshHome();
  let fetched = 0;
  const fetchFn = (async () => { fetched++; return new Response("{}"); }) as typeof fetch;
  await maybeOfferUpdate({ env: { GETUSER_API: "http://x" }, fetchFn, tty: true });
  await maybeOfferUpdate({ env: { GETUSER_NO_UPDATE_CHECK: "1" }, fetchFn, tty: true });
  await maybeOfferUpdate({ env: { CI: "1" }, fetchFn, tty: true });
  assert.equal(fetched, 0);
  restore();
});

test("a newer version prompts; yes installs, no is remembered for a day", async () => {
  const h = freshHome();
  const fetchFn = (async () => new Response(JSON.stringify({ version: "9.9.9" }))) as typeof fetch;
  const installs: number[] = [];
  const install = () => { installs.push(1); return 0; };
  // A bare Enter is not consent either — only y/yes installs.
  const answers = [""];
  const ask = async () => answers.shift() ?? "";
  const base = { env: {}, fetchFn, install, ask, tty: true, now: Date.now() };

  await maybeOfferUpdate(base);
  assert.equal(installs.length, 0, "declined — nothing installed");
  assert.equal(cacheOf(h).declined, "9.9.9");

  // Same version declined within 24h — no second prompt.
  let asked = 0;
  await maybeOfferUpdate({ ...base, ask: async () => { asked++; return "y"; } });
  assert.equal(asked, 0);
  assert.equal(installs.length, 0);

  // A different (newer-looking) version asks again — simulate by clearing
  // the declined marker the way a fresh release would.
  const c = cacheOf(h);
  delete c.declined; delete c.declined_at; delete c.checked_at;
  const { writeFileSync, mkdirSync } = await import("node:fs");
  mkdirSync(join(h, ".config", "getuser"), { recursive: true });
  writeFileSync(join(h, ".config", "getuser", "update-check.json"), JSON.stringify(c));
  await maybeOfferUpdate({ ...base, ask: async () => "y" });
  assert.equal(installs.length, 1, "accepted — installer ran");
  restore();
});

test("non-TTY gets one note per version and never a prompt", async () => {
  freshHome();
  const fetchFn = (async () => new Response(JSON.stringify({ version: "9.9.9" }))) as typeof fetch;
  let asked = 0;
  const install = () => { throw new Error("must not install without consent"); };
  await maybeOfferUpdate({ env: {}, fetchFn, install, tty: false,
                           ask: async () => { asked++; return "y"; } });
  await maybeOfferUpdate({ env: {}, fetchFn, install, tty: false,
                           ask: async () => { asked++; return "y"; } });
  assert.equal(asked, 0);
  restore();
});

test("registry failure is silent and writes no cache decision", async () => {
  freshHome();
  const fetchFn = (async () => { throw new Error("offline"); }) as typeof fetch;
  await maybeOfferUpdate({ env: {}, fetchFn, tty: true,
                           ask: async () => { throw new Error("must not ask"); } });
  assert.equal(existsSync(join(process.env.HOME!, ".config", "getuser", "update-check.json")), false);
  restore();
});
