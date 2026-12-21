import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bin, prefix } from "./fixtures/cli.js";

// SWE-92 — regressions reproduced on the real binary: project identity,
// resume after the first scan, and protection of an existing config.
// These run the actual entrypoint (or the packed artifact via SMOKE_BIN)
// against the stub API, in a disposable HOME — never the developer's.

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
  return {
    cwd,
    result: spawnSync(bin, [...prefix, ...args], {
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

test("a done flow never copies its project into a fresh folder", async () => {
  await seen(); // drain
  setControl({ flow: { step: "done", done: true, context: { project_id: "prj_A" },
    console_url: "http://x" } });
  const { cwd, result } = run([], { answers: "" });
  assert.equal(existsSync(join(cwd, "getuser.yaml")), false,
    `yaml must not be written — stderr: ${result.stderr.slice(0, 200)}`);
  const calls = await seen();
  assert.ok(!calls.some((c) => c.url.startsWith("/v1/projects/")),
    "no project data may be read for a project this folder never consented to");
  assert.ok(!calls.some((c) => c.url === "/v1/projects/resolve"),
    "a refusal sends no resolve — the folder's identity was never given");
});

test("a done flow resolves THIS folder's identity, never prj_A", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  spawnSync("git", ["init", "-q"], { cwd });
  spawnSync("git", ["remote", "add", "origin", "git@github.com:acme/other.git"], { cwd });
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "other-app" }));
  setControl({ flow: { step: "done", done: true, org_id: "org_test",
    context: { project_id: "prj_A", repo_url: "https://github.com/acme/app" },
    console_url: "http://x" } });
  const { result } = run([], { cwd,
    answers: "https://github.com/acme/other\n" });
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.ok(resolveCall, `resolve ran for THIS folder — got ${JSON.stringify(calls.map((c) => c.url))}`);
  const body = resolveCall!.body as { url?: string; linked_project_id?: string };
  assert.equal(body.url, "https://github.com/acme/other",
    "the folder's own repo is resolved — the flow's repo_url is not reused");
  assert.equal(body.linked_project_id, undefined,
    "no linked id — the server decides the identity, nothing is inherited");
  const yaml = readFileSync(join(cwd, "getuser.yaml"), "utf8");
  assert.match(yaml, /project: prj_smoke/, "the resolved project is written");
  assert.ok(!yaml.includes("prj_A"), "the previous flow's project is never copied");
  assert.match(result.stderr, /org_test/,
    "the organization is presented before the identity is resolved");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 300)}`);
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

test("a done flow never overwrites a config that has no project link", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  const original = "# my hand-written rules\ndistribution:\n  approval: required\n";
  writeFileSync(join(cwd, "getuser.yaml"), original);
  setControl({ flow: { step: "done", done: true, context: { project_id: "prj_A" },
    console_url: "http://x" } });
  const { result } = run([], { cwd, answers: "y\n" });
  assert.equal(result.status, 4,
    `conflict must exit 4 — stderr: ${result.stderr.slice(0, 200)}`);
  assert.equal(readFileSync(join(cwd, "getuser.yaml"), "utf8"), original,
    "the relink path must never overwrite hand-written rules");
  const calls = await seen();
  assert.ok(!calls.some((c) => c.url === "/v1/projects/resolve"),
    "no resolve — the local file stopped us before any request");
});

test("an unreadable yaml stops resolution before any request", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  const original = "project: [unclosed\n  : : :";
  writeFileSync(join(cwd, "getuser.yaml"), original);
  setControl({ flow: { step: "repo_identified", done: false,
    context: { repo_url: "https://github.com/acme/app", name: "app" }, console_url: "http://x" } });
  const { result } = run([], { cwd });
  assert.equal(result.status, 4,
    `invalid yaml must exit 4 — stderr: ${result.stderr.slice(0, 200)}`);
  assert.equal(readFileSync(join(cwd, "getuser.yaml"), "utf8"), original);
  const calls = await seen();
  assert.ok(!calls.some((c) => c.url.startsWith("/v1/projects")),
    `zero project calls — file inspection comes first — got ${JSON.stringify(calls.map((c) => `${c.method} ${c.url}`))}`);
});

test("a linked folder reports the conflict without a duplicate project", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  const original = "project: prj_A\nsdk:\n  token: gu_pub_keep\n";
  writeFileSync(join(cwd, "getuser.yaml"), original);
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://github.com/acme/app", name: "app" }, console_url: "http://x" },
    resolve: { __status: 409, code: "project_conflict",
      detail: { project_id: "prj_B", linked_project_id: "prj_A" } },
  });
  const { result } = run([], { cwd });
  assert.equal(result.status, 4, `conflict exit 4 — stderr: ${result.stderr.slice(0, 200)}`);
  assert.equal(readFileSync(join(cwd, "getuser.yaml"), "utf8"), original, "file untouched");
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.ok(resolveCall, "resolve was attempted carrying the existing link");
  assert.equal((resolveCall!.body as { linked_project_id?: string }).linked_project_id, "prj_A",
    "the folder's link is sent so the server can never create a second identity");
  assert.ok(!calls.some((c) => c.url.endsWith("/config")), "no config sync after a conflict");
});

test("a linked folder resolving to its own project advances cleanly", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  const original = "project: prj_A\nsdk:\n  token: gu_pub_keep\n";
  writeFileSync(join(cwd, "getuser.yaml"), original);
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://github.com/acme/app", name: "app" }, console_url: "http://x" },
    resolve: { project_id: "prj_A", resolved: true },
  });
  const { result } = run([], { cwd, answers: "\n" });
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.equal((resolveCall!.body as { linked_project_id?: string }).linked_project_id, "prj_A");
  assert.equal(readFileSync(join(cwd, "getuser.yaml"), "utf8"), original,
    "the file is not rewritten when it already links the resolved project");
  assert.notEqual(result.status, 4, `no conflict — stderr: ${result.stderr.slice(0, 200)}`);
});

test("a sub-project inside a repo is asked its scope and sends the subpath", async () => {
  await seen();
  const root = mkdtempSync(join(tmpdir(), "gu-mono-"));
  spawnSync("git", ["init", "-q"], { cwd: root });
  spawnSync("git", ["remote", "add", "origin", "git@github.com:acme/mono.git"], { cwd: root });
  const cwd = join(root, "packages", "app");
  mkdirSync(cwd, { recursive: true });
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "mono-sub" }));
  setControl({
    flow: { step: "signed_in", done: false, context: {}, console_url: "http://x" },
    resolve: { project_id: "prj_sub", resolved: false, sdk: { token: "sdk_t" } },
  });
  const { result } = run([], { cwd,
    answers: "https://github.com/acme/mono\ny\n\n" });
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.ok(resolveCall, `resolve ran — calls: ${JSON.stringify(calls.map((c) => `${c.method} ${c.url}`))}`);
  assert.equal((resolveCall!.body as { subpath?: string }).subpath, "packages/app",
    "the chosen sub-path is transmitted as part of the project identity");
  assert.ok(existsSync(join(cwd, "getuser.yaml")), "yaml written for the sub-project");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 300)}`);
});

test("credentials pasted inside a URL never leave the machine", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "app" }));
  setControl({
    flow: { step: "signed_in", done: false, context: {}, console_url: "http://x" },
    resolve: { project_id: "prj_A", resolved: false, sdk: { token: "sdk_t" } },
  });
  const { result } = run([], { cwd,
    answers: "https://user:secret@gitlab.com/acme/app\n\n" });
  const calls = await seen();
  const bodies = JSON.stringify(calls.map((c) => c.body));
  assert.ok(!bodies.includes("secret") && !bodies.includes("user@"),
    `credentials stripped from every request body — got ${bodies.slice(0, 300)}`);
  const adv = calls.find((c) => c.url === "/v1/onboarding/advance");
  assert.equal((adv!.body as { context: { repo_url: string } }).context.repo_url,
    "https://gitlab.com/acme/app");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 300)}`);
});

test("a resumed flow asks when the folder's repo differs from the collected one", async () => {
  await seen();
  const cwd = mkdtempSync(join(tmpdir(), "gu-entry-"));
  spawnSync("git", ["init", "-q"], { cwd });
  spawnSync("git", ["remote", "add", "origin", "git@github.com:acme/other.git"], { cwd });
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "other-app" }));
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://github.com/acme/app", name: "app", subpath: "" },
      console_url: "http://x" },
    resolve: { project_id: "prj_other", resolved: false, sdk: { token: "sdk_t" } },
  });
  // "f" picks the folder's own repo over the flow's collected one.
  const { result } = run([], { cwd, answers: "f\n" });
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.ok(resolveCall, `resolve ran — got ${JSON.stringify(calls.map((c) => c.url))}`);
  assert.equal((resolveCall!.body as { url?: string }).url,
    "https://github.com/acme/other",
    "the folder's repo is resolved, not the repo collected in another folder");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 300)}`);
});

test("a different sub-project of the same repo re-asks the scope", async () => {
  await seen();
  const root = mkdtempSync(join(tmpdir(), "gu-mono-"));
  spawnSync("git", ["init", "-q"], { cwd: root });
  spawnSync("git", ["remote", "add", "origin", "git@github.com:acme/mono.git"], { cwd: root });
  const cwd = join(root, "packages", "new");
  mkdirSync(cwd, { recursive: true });
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "new-sub" }));
  setControl({
    flow: { step: "repo_identified", done: false,
      context: { repo_url: "https://github.com/acme/mono", name: "x", subpath: "apps/old" },
      console_url: "http://x" },
    resolve: { project_id: "prj_new", resolved: false, sdk: { token: "sdk_t" } },
  });
  // The flow linked apps/old; this folder is packages/new — "r" chooses
  // the whole repo rather than silently reusing the stale subpath.
  const { result } = run([], { cwd, answers: "r\n" });
  const calls = await seen();
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.ok(resolveCall, `resolve ran — got ${JSON.stringify(calls.map((c) => c.url))}`);
  assert.equal((resolveCall!.body as { subpath?: string }).subpath, "",
    "the stale subpath is never transmitted — the scope was re-asked");
  assert.equal(result.status ?? 0, 0, `flow error: ${result.stderr.slice(0, 300)}`);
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
