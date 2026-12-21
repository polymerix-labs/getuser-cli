import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registry, publicCommands } from "../src/registry.js";
import { grammars } from "../src/argv.js";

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
test("the public surface is exactly the contract", () => {
  const shown = ["explore", "setup", "preferences"]
    .flatMap((s) => publicCommands(s as never).map(([n]) => n));
  assert.deepEqual([...shown].sort(), [...PUBLIC, ...SECONDARY].sort());
});

test("the registry has no hidden commands or aliases", () => {
  assert.deepEqual(Object.keys(registry).sort(), [...PUBLIC, ...SECONDARY].sort());
  for (const spec of Object.values(registry)) assert.equal(typeof spec.run, "function");
});

test("every registered command has exactly one strict argv grammar", () => {
  assert.deepEqual(Object.keys(grammars).sort(), Object.keys(registry).sort());
});

test("unknown command exits 2", () => {
  const r = run(["definitely-not-a-command"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr + r.stdout, /no "definitely-not-a-command" command/);
});
