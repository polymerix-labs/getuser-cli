// Legacy compatibility — TRANSITIONAL ONLY. These tests cover retired
// commands (network, placements) kept alive temporarily so existing
// scripts do not break during the migration. They are NOT part of the
// publish gate: the public artifact must never depend on the permanent
// existence of these handlers (SWE-90). When the compatibility window
// closes, this file is deleted and the routes must refuse without
// mutating.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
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
