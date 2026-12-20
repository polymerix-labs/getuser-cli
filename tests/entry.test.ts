import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// SWE-92 — regressions reproduced on the real binary: project identity,
// resume after the first scan, and protection of an existing config.
// These run the actual entrypoint (or the packed artifact via SMOKE_ENTRY)
// against the stub API, in a disposable HOME — never the developer's.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = process.env.SMOKE_ENTRY ?? join(process.cwd(), "src", "index.ts");
const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");

type Seen = { method: string; url: string; body: unknown };
let stub: ChildProcess;
let base: string;
let home: string;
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
  home = mkdtempSync(join(tmpdir(), "gu-ehome-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
});

after(() => stub.kill());

function setControl(c: unknown) {
  writeFileSync(controlFile, JSON.stringify(c));
}

async function seen(): Promise<Seen[]> {
  const res = await fetch(`${base}/__seen`);
  return res.json() as Promise<Seen[]>;
}

function run(args: string[], opts: { answers?: string; cwd?: string } = {}) {
  const cwd = opts.cwd ?? mkdtempSync(join(tmpdir(), "gu-entry-"));
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  return {
    cwd,
    result: spawnSync(bin, [entry, ...args], {
      encoding: "utf8",
      timeout: 15000,
      env: {
        ...process.env, HOME: home, GETUSER_API: base,
        GETUSER_NO_BROWSER: "1",
        ...(opts.answers !== undefined ? { GETUSER_ANSWERS: opts.answers } : {}),
      },
      cwd,
    }),
  };
}

test("a finished flow never links a fresh folder without consent", async () => {
  await seen(); // drain
  setControl({ flow: { step: "done", done: true, context: { project_id: "prj_A" },
    console_url: "http://x" } });
  const { cwd, result } = run([], { answers: "" });
  assert.equal(existsSync(join(cwd, "getuser.yaml")), false,
    `yaml must not be written — stderr: ${result.stderr.slice(0, 200)}`);
  const calls = await seen();
  assert.ok(!calls.some((c) => c.url.startsWith("/v1/projects/")),
    "no project data may be read for a project this folder never consented to");
});

test("an explicit scripted yes links the folder", async () => {
  setControl({ flow: { step: "done", done: true, context: { project_id: "prj_A" },
    console_url: "http://x" } });
  const { cwd, result } = run([], { answers: "y\n" });
  assert.equal(existsSync(join(cwd, "getuser.yaml")), true,
    `expected the link after an explicit yes — stderr: ${result.stderr.slice(0, 300)}`);
  assert.match(readFileSync(join(cwd, "getuser.yaml"), "utf8"), /project: prj_A/);
});

test("resuming at first_discovery never triggers a second scan", async () => {
  await seen();
  setControl({ flow: { step: "first_discovery", done: false,
    context: { project_id: "prj_A" }, console_url: "http://x" } });
  const { result } = run([], { answers: "" });
  const calls = await seen();
  assert.ok(!calls.some((c) => c.method === "POST" && c.url.includes("discovery/scan")),
    `scan must not be re-triggered — got ${JSON.stringify(calls.map((c) => `${c.method} ${c.url}`))}`);
  assert.ok(calls.some((c) => c.method === "POST" && c.url === "/v1/onboarding/advance"),
    "the flow should resume and advance");
  assert.notEqual(result.status, 5, `no unknown-step crash — stderr: ${result.stderr.slice(0, 200)}`);
});

test("an existing config without a project link is never overwritten", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  const original = "# my hand-written rules\ndistribution:\n  approval: required\n";
  writeFileSync(join(cwd, "getuser.yaml"), original);
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://github.com/acme/app", name: "app" }, console_url: "http://x" },
    resolve: { project_id: "prj_B", resolved: false, sdk: { token: "sdk_tok" } },
  });
  const { result } = run([], { cwd, answers: "" });
  assert.equal(readFileSync(join(cwd, "getuser.yaml"), "utf8"), original,
    "the file bytes must be untouched");
  assert.notEqual(result.status, 0, "the conflict must stop the flow");
  const calls = await seen();
  assert.ok(!calls.some((c) => c.url.endsWith("/config")),
    "no config sync may happen for a project this folder never joined");
});

test("resolving a project transmits the consented URL, not the git remote", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "alt-app" }));
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://example.com/chosen-by-user", name: "alt-app" },
      console_url: "http://x" },
  });
  const { result } = run([], { cwd, answers: "\ns\n" });
  const calls = await seen();
  const cfg = calls.find((c) => c.method === "POST" && c.url.endsWith("/config"));
  assert.ok(cfg, "the consented repository is pushed with the config");
  assert.equal((cfg!.body as { repository?: string })?.repository,
    "https://example.com/chosen-by-user",
    "only the consented URL may leave the machine");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 200)}`);
});
