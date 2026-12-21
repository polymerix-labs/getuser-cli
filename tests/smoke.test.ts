import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// End-to-end: run the real entrypoint in a subprocess so process.exit
// codes are observable.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = join(process.cwd(), "src", "index.ts");

function run(args: string[], env: Record<string, string> = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "gu-smoke-"));
  return spawnSync(tsx, [entry, ...args], {
    encoding: "utf8",
    env: { ...process.env, HOME: cwd, GETUSER_NO_BROWSER: "1", ...env },
    cwd,
  });
}

test("--version prints the version", () => {
  const r = run(["--version"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /getuser \d+\.\d+\.\d+/);
});

test("--help lists the public contract, nothing retired", () => {
  const r = run(["--help"]);
  assert.equal(r.status, 0);
  for (const cmd of ["discover", "inbox", "learn", "product", "progress", "sdk", "validate", "notifications", "share", "logout"]) {
    assert.match(r.stderr + r.stdout, new RegExp(`getuser ${cmd}\\b`));
  }
  for (const retired of ["init", "onboard", "login", "release", "plan", "launch", "threads", "today", "tasks", "live", "report", "users", "insights", "instrument", "evidence", "connect", "connections", "credits", "network", "portfolio", "placements"]) {
    assert.doesNotMatch(r.stderr + r.stdout, new RegExp(`getuser ${retired}\\b`));
  }
});

test("unknown command exits 2 and shows help", () => {
  const r = run(["frobnicate"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr + r.stdout, /no "frobnicate" command/);
});

test("validate without getuser.yaml exits 2", () => {
  const r = run(["validate"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr + r.stdout, /getuser\.yaml/);
});

test("unreachable API exits 5 with a readable message", () => {
  const r = run([], { GETUSER_API: "http://127.0.0.1:1" });
  assert.equal(r.status, 5);
  assert.match(r.stderr + r.stdout, /Could not reach Getuser/);
});
