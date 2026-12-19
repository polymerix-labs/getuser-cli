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
  return spawnSync(tsx, [entry, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
    cwd: mkdtempSync(join(tmpdir(), "gu-smoke-")),
  });
}

test("--version prints the version", () => {
  const r = run(["--version"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /getuser \d+\.\d+\.\d+/);
});

test("--help lists the command journey", () => {
  const r = run(["--help"]);
  assert.equal(r.status, 0);
  for (const cmd of ["init", "release", "plan", "threads", "launch", "connect", "login"]) {
    assert.match(r.stderr + r.stdout, new RegExp(`getuser ${cmd}`));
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
  const r = run(["login"], { GETUSER_API: "http://127.0.0.1:1" });
  assert.equal(r.status, 5);
  assert.match(r.stderr + r.stdout, /Could not reach Getuser/);
});
