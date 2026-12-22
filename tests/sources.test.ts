import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectLocalSources, MAX_FILES } from "../src/sources.js";

function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), "gu-src-"));
  writeFileSync(join(dir, "README.md"), "# app\n");
  writeFileSync(join(dir, "package.json"), "{}\n");
  writeFileSync(join(dir, ".env"), "KEY=x\n");
  writeFileSync(join(dir, "id_rsa"), "key\n");
  writeFileSync(join(dir, "package-lock.json"), "{}\n");
  mkdirSync(join(dir, "docs"));
  writeFileSync(join(dir, "docs", "guide.md"), "# guide\n");
  writeFileSync(join(dir, "docs", "keys.md"), "ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123\n");
  mkdirSync(join(dir, "src"));
  writeFileSync(join(dir, "src", "main.py"), "print(1)\n");
  mkdirSync(join(dir, "node_modules", "x"), { recursive: true });
  writeFileSync(join(dir, "node_modules", "x", "index.js"), "x\n");
  mkdirSync(join(dir, ".github", "workflows"), { recursive: true });
  writeFileSync(join(dir, ".github", "workflows", "ci.yml"), "on: push\n");
  mkdirSync(join(dir, "tests"));
  writeFileSync(join(dir, "tests", "test_a.py"), "assert True\n");
  writeFileSync(join(dir, "bin.dat"), "x\x00\xff\xfe\n");
  return dir;
}

test("collectLocalSources picks evidence, drops junk and secrets", () => {
  const dir = fixture();
  try {
    const { files, skippedSecrets } = collectLocalSources(dir);
    const paths = files.map((f) => f.path);
    for (const keep of [
      "README.md", "package.json", "docs/guide.md",
      ".github/workflows/ci.yml", "src/main.py", "tests/test_a.py",
    ]) {
      assert.ok(paths.includes(keep), `expected ${keep}`);
    }
    for (const junk of [".env", "id_rsa", "package-lock.json", "bin.dat"]) {
      assert.ok(!paths.includes(junk), `refused ${junk}`);
    }
    assert.ok(!paths.some((p) => p.includes("node_modules")));
    assert.equal(skippedSecrets, 1); // docs/keys.md content
    for (const f of files) assert.match(f.sha256, /^[a-f0-9]{64}$/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("collectLocalSources caps files and total bytes", () => {
  const dir = mkdtempSync(join(tmpdir(), "gu-src-cap-"));
  try {
    mkdirSync(join(dir, "docs"));
    for (let i = 0; i < MAX_FILES + 5; i++) {
      writeFileSync(join(dir, "docs", `page-${i}.md`), "x".repeat(1024));
    }
    const { files, bytes } = collectLocalSources(dir);
    assert.ok(files.length <= MAX_FILES);
    assert.ok(bytes <= 128 * 1024);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
