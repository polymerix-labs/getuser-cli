import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registry, publicCommands } from "../src/registry.js";

// SWE-70 — the registry is the contract: routing, help and migration
// hints are all derived from it.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = join(process.cwd(), "src", "index.ts");

function run(args: string[]) {
  return spawnSync(tsx, [entry, ...args], {
    encoding: "utf8",
    cwd: mkdtempSync(join(tmpdir(), "gu-reg-")),
  });
}

const PUBLIC = ["discover", "inbox", "learn", "product", "progress", "sdk", "validate"];
const SECONDARY = ["notifications", "share", "logout"];
const LEGACY = [
  "login", "init", "onboard", "release", "insights", "instrument",
  "users", "threads", "today", "tasks", "live", "report", "evidence",
  "connect", "connections", "credits", "pause", "resume",
  "network", "portfolio", "placements", "plan", "launch",
];

test("the public surface is exactly the contract", () => {
  const shown = ["explore", "setup", "preferences"]
    .flatMap((s) => publicCommands(s as never).map(([n]) => n));
  assert.deepEqual([...shown].sort(), [...PUBLIC, ...SECONDARY].sort());
});

test("every registered name has a handler; legacy names carry a note", () => {
  for (const [name, spec] of Object.entries(registry)) {
    assert.equal(typeof spec.run, "function", name);
    if (spec.summary) assert.ok(spec.section, `${name} has a summary but no section`);
    else assert.ok(spec.note, `hidden command ${name} must explain where it went`);
  }
  for (const name of LEGACY) {
    assert.ok(registry[name], `${name} is missing from the registry`);
    assert.ok(registry[name].note, `${name} has no migration note`);
    assert.equal(registry[name].summary, undefined, `${name} must stay out of --help`);
  }
});

test("aliases resolve to the real handlers", () => {
  assert.equal(registry.learn.run, registry.insights.run);
  assert.equal(registry.sdk.run, registry.instrument.run);
});

test("legacy invocation announces its replacement on stderr", () => {
  // `validate`-adjacent check that does not need the API: a retired
  // command prints its note before any failure.
  const r = run(["insights", "--help-is-not-a-flag-but-notes-print-anyway"]);
  assert.match(r.stderr, /getuser learn/);
});

test("unknown command exits 2", () => {
  const r = run(["definitely-not-a-command"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr + r.stdout, /no "definitely-not-a-command" command/);
});
