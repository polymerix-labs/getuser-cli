import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { aliases, registry } from "../src/registry.js";

// SWE-91 — the migration table is part of the executable contract. Every
// name in the registry must be documented, with a destination, a concrete
// example, its current limitation and a withdrawal criterion.

const doc = readFileSync(join(process.cwd(), "MIGRATION.md"), "utf8");

function tableRows(): string[][] {
  return doc.split("\n")
    .filter((l) => l.startsWith("| `"))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
}

function namesInCell(cell: string): string[] {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

test("every registry command and alias appears exactly once in MIGRATION.md", () => {
  const documented = new Set<string>();
  for (const row of tableRows())
    for (const name of namesInCell(row[0] ?? "")) {
      assert.equal(documented.has(name), false, `${name} documented twice`);
      documented.add(name);
    }
  for (const name of Object.keys(registry))
    assert.ok(documented.has(name), `${name} missing from MIGRATION.md`);
  assert.equal(documented.size, Object.keys(registry).length,
    "the inventory documents every registry name exactly once — 31 originals plus learn/sdk");
  assert.deepEqual(Object.keys(aliases).sort(), ["insights", "instrument"],
    "the transitional aliases are exactly the registry aliases");
});

test("each migration row carries destination, status/limits, withdrawal criterion and example", () => {
  const rows = tableRows();
  assert.ok(rows.length >= Object.keys(registry).length, `expected at least ${Object.keys(registry).length} rows, got ${rows.length}`);
  for (const row of rows) {
    assert.ok(row.length >= 5, `row has too few columns: ${row.join(" | ")}`);
    const [legacy, destination, status, limits, withdrawal, example] = row;
    assert.ok(legacy, "legacy name missing");
    assert.ok(destination.length > 3, `${legacy}: destination missing`);
    assert.ok(/transitional|alias|retired|public/i.test(status), `${legacy}: status must be explicit`);
    assert.ok(limits.length > 10, `${legacy}: current limits missing`);
    assert.ok(/after|when|proven|verified|parity|public|not applicable/i.test(withdrawal),
      `${legacy}: withdrawal criterion missing`);
    assert.match(example, /getuser/, `${legacy}: concrete migration example missing`);
  }
});
