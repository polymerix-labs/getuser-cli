import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validate, readConfig, writeRaw, setIn, projectId } from "../src/yaml.js";

let dir: string;
let cwd: string;

beforeEach(() => {
  cwd = process.cwd();
  dir = mkdtempSync(join(tmpdir(), "gu-yaml-"));
  process.chdir(dir);
});
afterEach(() => {
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});

const paths = (errors: { path: string }[]) => errors.map((e) => e.path).sort();

test("validate: missing project is the only required field", () => {
  assert.deepEqual(paths(validate({})), ["project"]);
  assert.deepEqual(validate({ project: "pl_abc" }), []);
});

test("validate: catches each bad field independently", () => {
  const bad = validate({
    project: "pl_abc",
    url: 42,
    users: { known: "nope" },
    distribution: { approval: "maybe", test: "yes", budget: { monthly: -5 }, schedule: { at: "someday" } },
    privacy: { mode: "open" },
  });
  assert.deepEqual(paths(bad), [
    "distribution.approval",
    "distribution.budget.monthly",
    "distribution.schedule.at",
    "distribution.test",
    "privacy.mode",
    "url",
    "users.known",
  ]);
});

test("validate: accepts a fully-populated valid config", () => {
  const good = {
    project: "pl_abc",
    url: "https://x.dev",
    users: { known: [{ id: "u1", role: "dev", problem: "no users" }], learn: true },
    distribution: { trigger: "release", approval: "auto", budget: { currency: "EUR", monthly: 100 }, test: false, schedule: { at: "2030-01-01" } },
    network: { listed: false, host: false },
    privacy: { mode: "consented" },
  };
  assert.deepEqual(validate(good), []);
});

test("validate: non-object returns a root error", () => {
  assert.equal(validate(null)[0].path, ".");
  assert.equal(validate("hi")[0].path, ".");
});

test("readConfig: null when no file; parses when present", () => {
  assert.equal(readConfig(), null);
  writeRaw("project: pl_test\nurl: https://a.dev\n");
  assert.equal(readConfig()?.project, "pl_test");
});

test("setIn edits one value and preserves comments", () => {
  writeRaw("# keep me\nproject: pl_old\nurl: https://a.dev\n");
  setIn(["distribution", "approval"], "auto");
  const cfg = readConfig();
  assert.equal(cfg?.project, "pl_old");
  assert.equal((cfg?.distribution as { approval: string }).approval, "auto");
  assert.match(readFileSync("getuser.yaml", "utf8"), /# keep me/);
});

test("projectId: file value or null", () => {
  assert.equal(projectId(), null);
  writeRaw("project: pl_xyz\n");
  assert.equal(projectId(), "pl_xyz");
});
