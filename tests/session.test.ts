import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// SWE-71 — browser-simulated sign-in and expired-session recovery,
// against the real entrypoint in a subprocess.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = join(process.cwd(), "src", "index.ts");
const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");

async function startStub(env: Record<string, string> = {}):
  Promise<{ base: string; stub: ChildProcess }> {
  const stub = spawn(process.execPath, [stubFile], {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, ...env },
  });
  const base = await new Promise<string>((resolve, reject) => {
    stub.stdout!.on("data", (d: Buffer) => {
      const m = /ready (\d+)/.exec(d.toString());
      if (m) resolve(`http://127.0.0.1:${m[1]}`);
    });
    stub.on("exit", () => reject(new Error("stub exited")));
  });
  return { base, stub };
}

function makeHome(): string {
  const home = mkdtempSync(join(tmpdir(), "gu-sess-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  return home;
}
const credsFile = (home: string) =>
  join(home, ".config", "getuser", "credentials.json");

function run(args: string[], base: string, home: string) {
  const cwd = mkdtempSync(join(tmpdir(), "gu-sessw-"));
  writeFileSync(join(cwd, "getuser.yaml"), "project: prj_smoke\n");
  return spawnSync(tsx, [entry, ...args], {
    encoding: "utf8",
    env: { ...process.env, HOME: home, GETUSER_API: base, GETUSER_NO_BROWSER: "1" },
    cwd,
  });
}

test("device sign-in: pending polls then stores the token", async () => {
  const { base, stub } = await startStub();
  try {
    const home = makeHome();
    const r = run(["login"], base, home);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(credsFile(home)), "token written");
    assert.equal(JSON.parse(readFileSync(credsFile(home), "utf8")).access_token, "tok_new");
  } finally {
    stub.kill();
  }
});

test("an expired session is cleared so the next run can sign in", async () => {
  const { base, stub } = await startStub({ STUB_STATUS: "401" });
  try {
    const home = makeHome();
    writeFileSync(credsFile(home), JSON.stringify({ access_token: "stale" }));
    const r = run(["inbox"], base, home);
    assert.equal(r.status, 3, r.stdout + r.stderr);
    assert.match(r.stderr, /session expired/);
    assert.ok(!existsSync(credsFile(home)), "stale token dropped — no 401 loop");
  } finally {
    stub.kill();
  }
});

test("a denied sign-in exits 3 without a token and a later run can sign in", async () => {
  const { base, stub } = await startStub({ STUB_DENY_LOGIN: "1" });
  try {
    const home = makeHome();
    const denied = run(["login"], base, home);
    assert.equal(denied.status, 3, denied.stdout + denied.stderr);
    assert.match(denied.stderr, /run getuser again/i);
    assert.equal(existsSync(credsFile(home)), false, "a refusal must not persist a token");

    const retry = run(["login"], base, home);
    assert.equal(retry.status, 0, retry.stderr);
    assert.equal(JSON.parse(readFileSync(credsFile(home), "utf8")).access_token, "tok_new");
  } finally {
    stub.kill();
  }
});
