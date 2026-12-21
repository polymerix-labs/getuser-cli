// SWE-72 — config synchronization against a revisioned stub API:
// compare before push, never a blind rewrite, conflicts surfaced,
// SDK key never transmitted, invalid rules rejected.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");
const PID = "prj_smoke";

type Seen = { method: string; url: string; body: Record<string, unknown> };
let stub: ChildProcess;
let base: string;
let home: string;
let workdir: string;
let prevCwd: string;
let controlFile: string;

before(async () => {
  controlFile = join(mkdtempSync(join(tmpdir(), "gu-ctl-")), "control.json");
  stub = spawn(process.execPath, [stubFile], {
    stdio: ["ignore", "pipe", "inherit"],
    env: { ...process.env, STUB_CONTROL: controlFile },
  });
  base = await new Promise<string>((resolve, reject) => {
    stub.stdout!.on("data", (d: Buffer) => {
      const m = /ready (\d+)/.exec(d.toString());
      if (m) resolve(`http://127.0.0.1:${m[1]}`);
    });
    stub.on("exit", () => reject(new Error("stub exited")));
  });
  process.env.GETUSER_API = base;
  home = mkdtempSync(join(tmpdir(), "gu-home-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  process.env.HOME = home;
  prevCwd = process.cwd();
  workdir = mkdtempSync(join(tmpdir(), "gu-cfgsync-"));
  process.chdir(workdir);
});

after(() => {
  process.chdir(prevCwd);
  stub.kill();
});

async function seen(): Promise<Seen[]> {
  const res = await fetch(`${base}/__seen`);
  return res.json() as Promise<Seen[]>;
}

function writeConfig(content: string) {
  writeFileSync(join(workdir, "getuser.yaml"), content);
}

test("first sync pushes the rules without the sdk key", async () => {
  writeConfig(`project: ${PID}\nscan_budget: 10\nsdk: secret_key_xyz\n`);
  const { syncConfig } = await import("../src/commands/project.js");
  const state = await syncConfig(PID);
  assert.equal(state, "pushed");
  const s = await seen();
  const push = s.find((r) => r.method === "POST" && r.url.endsWith("/config"));
  assert.ok(push, "a config push happened");
  const cfg = (push!.body as { config: Record<string, unknown> }).config;
  assert.equal(cfg.scan_budget, 10);
  assert.ok(!("sdk" in cfg), "the sdk key never travels");
  assert.equal((push!.body as { base_revision?: number }).base_revision, 0);
});

test("an unchanged second sync writes nothing", async () => {
  writeConfig(`project: ${PID}\nscan_budget: 10\n`);
  const { syncConfig } = await import("../src/commands/project.js");
  await seen(); // drain
  // The remote already holds scan_budget 10 from the previous test run —
  // push once to align, then verify the identical re-sync is a no-op.
  await syncConfig(PID);
  await seen();
  const state = await syncConfig(PID);
  assert.equal(state, "synced");
  const s = await seen();
  assert.ok(!s.some((r) => r.method === "POST" && r.url.endsWith("/config")),
    "no blind rewrite on identical content");
});

test("two workstations: the second sees the conflict, nothing overwritten", async () => {
  const { syncConfig } = await import("../src/commands/project.js");
  const homeA = mkdtempSync(join(tmpdir(), "gu-wsA-"));
  const homeB = mkdtempSync(join(tmpdir(), "gu-wsB-"));
  for (const h of [homeA, homeB]) {
    mkdirSync(join(h, ".config", "getuser"), { recursive: true });
    writeFileSync(join(h, ".config", "getuser", "credentials.json"),
      JSON.stringify({ access_token: "test" }));
  }

  // Both workstations start reconciled on the same remote state. A has
  // no accepted base yet and the remote is non-empty — it sees the
  // divergence, reviews the diff, and reconciles with consent.
  writeConfig(`project: ${PID}\nscan_budget: 10\nrequires_approval: true\n`);
  process.env.HOME = homeA;
  process.env.GETUSER_ANSWERS = "r";
  assert.equal(await syncConfig(PID), "reconciled"); // first push of this ruleset
  delete process.env.GETUSER_ANSWERS;
  process.env.HOME = homeB;
  assert.equal(await syncConfig(PID), "synced"); // B adopts, base reconciled

  // A raises the budget — accepted as a new revision.
  process.env.HOME = homeA;
  writeConfig(`project: ${PID}\nscan_budget: 30\nrequires_approval: true\n`);
  assert.equal(await syncConfig(PID), "pushed");

  // B — still reconciled on the OLD revision — edits approval and pushes.
  process.env.HOME = homeB;
  writeConfig(`project: ${PID}\nscan_budget: 10\nrequires_approval: false\n`);
  const state = await syncConfig(PID);
  assert.equal(state, "conflict",
    "the second workstation must see the conflict, not merge blindly");

  // The remote never lost the budget raise, approval never flipped.
  const remote = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  const cfg = (remote as { config: Record<string, unknown> }).config;
  assert.equal(cfg.scan_budget, 30, "no silent budget rollback");
  assert.equal(cfg.requires_approval, true, "no implicit approval change");

  // A third virgin HOME never replaces the accepted revision — with no
  // reconciled base and a non-empty remote it sees the conflict too.
  const homeE = mkdtempSync(join(tmpdir(), "gu-wsE-"));
  mkdirSync(join(homeE, ".config", "getuser"), { recursive: true });
  writeFileSync(join(homeE, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  process.env.HOME = homeE;
  process.env.GETUSER_ANSWERS = ""; // decline to resolve — cancel
  writeConfig(`project: ${PID}\nscan_budget: 55\n`);
  assert.equal(await syncConfig(PID), "conflict");
  delete process.env.GETUSER_ANSWERS;
  const remote2 = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  assert.equal((remote2 as { config: { scan_budget: number } }).config.scan_budget, 30,
    "a fresh HOME never implicitly overwrites the accepted config");
  process.env.HOME = homeA;
});

test("pure remote divergence with no local edits is a conflict, never an overwrite", async () => {
  const { syncConfig } = await import("../src/commands/project.js");
  const homeC = mkdtempSync(join(tmpdir(), "gu-wsC-"));
  mkdirSync(join(homeC, ".config", "getuser"), { recursive: true });
  writeFileSync(join(homeC, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));

  // C reconciles on the current remote, then the remote moves elsewhere
  // while C edits nothing.
  process.env.HOME = homeC;
  const remote0 = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  const rules = Object.entries((remote0 as { config: Record<string, unknown> }).config)
    .filter(([k]) => k !== "repository" && k !== "project")
    .map(([k, v]) => `${k}: ${v}`).join("\n");
  writeConfig(`project: ${PID}\n${rules}\n`);
  assert.equal(await syncConfig(PID), "synced");

  // Someone else pushes a change (workstation A persona).
  const homeD = mkdtempSync(join(tmpdir(), "gu-wsD-"));
  mkdirSync(join(homeD, ".config", "getuser"), { recursive: true });
  writeFileSync(join(homeD, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  process.env.HOME = homeD;
  writeConfig(`project: ${PID}\nscan_budget: 99\nrequires_approval: true\n`);
  process.env.GETUSER_ANSWERS = "r"; // D consents on the shown diff
  assert.equal(await syncConfig(PID), "reconciled");
  delete process.env.GETUSER_ANSWERS;

  // C syncs again without having touched a single rule.
  process.env.HOME = homeC;
  writeConfig(`project: ${PID}\n${rules}\n`);
  const state = await syncConfig(PID);
  assert.equal(state, "conflict",
    "remote-only divergence surfaces — the remote is never blindly overwritten");
  const remote1 = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  assert.equal((remote1 as { config: { scan_budget: number } }).config.scan_budget, 99);
});

test("invalid rules are rejected — last safe config stays", async () => {
  const before = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  const safe = (before as { config: Record<string, unknown> }).config;
  writeConfig(`project: ${PID}\nscan_budget: unlimited\n`);
  const { syncConfig } = await import("../src/commands/project.js");
  const state = await syncConfig(PID);
  assert.equal(state, "invalid");
  const after = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  assert.deepEqual((after as { config: Record<string, unknown> }).config, safe,
    "the invalid push never replaced the safe config");
});

test("keep-remote resolution rewrites the file, sdk token preserved", async () => {
  const { syncConfig } = await import("../src/commands/project.js");
  const homeF = mkdtempSync(join(tmpdir(), "gu-wsF-"));
  mkdirSync(join(homeF, ".config", "getuser"), { recursive: true });
  writeFileSync(join(homeF, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  process.env.HOME = homeF;

  // F carries a divergent ruleset plus its sdk token — the token must
  // survive adoption; it never travels and is never lost.
  writeConfig(`project: ${PID}\nsdk:\n  token: f_token_123\nscan_budget: 1\n`);
  process.env.GETUSER_ANSWERS = "k";
  const state = await syncConfig(PID);
  delete process.env.GETUSER_ANSWERS;
  assert.equal(state, "adopted");

  const remote = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  const remoteCfg = (remote as { config: Record<string, unknown> }).config;
  const { readConfig } = await import("../src/yaml.js");
  const local = readConfig() as Record<string, unknown>;
  assert.equal((local.sdk as { token: string }).token, "f_token_123",
    "the local sdk token survives adoption");
  const { sdk: _s, ...rules } = local;
  assert.deepEqual(rules,
    Object.fromEntries(Object.entries(remoteCfg).filter(([k]) => k !== "repository")),
    "local rules now equal the remote rules");

  // Reconciled — a follow-up sync is a clean no-op.
  assert.equal(await syncConfig(PID), "synced");
});

test("denied read surfaces denied — a refusal is not a push", async () => {
  const { syncConfig } = await import("../src/commands/project.js");
  writeFileSync(controlFile, JSON.stringify({ forced_status: 403 }));
  writeConfig(`project: ${PID}\nscan_budget: 77\n`);
  try {
    assert.equal(await syncConfig(PID), "denied");
  } finally {
    writeFileSync(controlFile, "{}");
  }
  // Refusal replayed away — the same push then lands normally.
  process.env.GETUSER_ANSWERS = "r"; // remote diverged while we were locked out
  const s = await syncConfig(PID);
  delete process.env.GETUSER_ANSWERS;
  assert.ok(["reconciled", "pushed"].includes(s), s);
});

test("malformed yaml is invalid — the safe remote config stays", async () => {
  writeConfig("project: [unclosed\n");
  const { syncConfig } = await import("../src/commands/project.js");
  const state = await syncConfig(PID);
  assert.equal(state, "invalid");
  const remote = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  assert.ok((remote as { config: Record<string, unknown> }).config, "remote untouched");
});

test("crash after write: no local base yet, but local equals remote — synced, no second POST", async () => {
  const { syncConfig } = await import("../src/commands/project.js");
  const homeG = mkdtempSync(join(tmpdir(), "gu-wsG-"));
  mkdirSync(join(homeG, ".config", "getuser"), { recursive: true });
  writeFileSync(join(homeG, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
  process.env.HOME = homeG;

  // G reconciles its rules, then "crashes" before the sync-state lands
  // — the remote already has them, the local base file was never written.
  const remote = await fetch(`${base}/v1/projects/${PID}/config`).then((r) => r.json());
  const rules = Object.entries((remote as { config: Record<string, unknown> }).config)
    .filter(([k]) => k !== "repository" && k !== "project")
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n");
  writeConfig(`project: ${PID}\n${rules}\n`);

  await seen(); // drain
  const state = await syncConfig(PID);
  assert.equal(state, "synced",
    "local == remote after a post-write crash resumes as synced, never a conflict");
  const s = await seen();
  assert.ok(!s.some((r) => r.method === "POST" && r.url.endsWith("/config")),
    "no blind repush after a crash mid-write");
});
