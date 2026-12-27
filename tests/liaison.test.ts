import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, readFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const realFetch = globalThis.fetch;
let calls: { method: string; path: string; body: Record<string, unknown> }[] = [];
let dir: string;
let home: string;
const cliRoot = process.cwd();
let step = "signed_in";
let context: Record<string, unknown> = {};
const original = "# keep this comment\nproject: prj_old\nusers:\n  known:\n    - id: do-not-transfer\n  learn: false\nsdk:\n  token: fake-old-sdk\nunknown:\n  keep: true\n";

beforeEach(async () => {
  process.env.GETUSER_API = "https://api.test";
  process.env.GETUSER_NO_BROWSER = "1";
  process.env.GETUSER_ANALYSIS_WAIT_MS = "100";
  delete process.env.GETUSER_ANSWERS;
  home = mkdtempSync(join(tmpdir(), "liaison-home-"));
  process.env.HOME = home;
  process.env.XDG_CONFIG_HOME = join(home, ".config");
  dir = mkdtempSync(join(tmpdir(), "liaison-projects-"));
  process.chdir(dir);
  writeFileSync("getuser.yaml", original);
  writeFileSync("package.json", JSON.stringify({ name: "atlas" }));
  const { writeToken } = await import("../src/creds.js");
  writeToken(`gu_tok_test_${home}`);
  step = "signed_in"; context = {}; calls = [];
  globalThis.fetch = (async (input: string, init: RequestInit = {}) => {
    const url = new URL(String(input)); assert.equal(url.origin, "https://api.test");
    const auth = new Headers(init.headers).get("authorization");
    assert.ok(auth?.startsWith("Bearer "));
    const path = url.pathname;
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method: init.method ?? "GET", path, body });
    const org = "org_a";
    let value: unknown = {}, status = 200;
    if (path === "/v1/me") value = { user_id: "usr_a", orgs: [{ org_id: org, role: "owner" }] };
    else if (path === "/v1/projects") value = { projects: [
      { id: "prj_a", name: "Alpha", url: "https://example.test/alpha" },
      { id: "prj_b", name: "Beta", url: "https://example.test/beta" },
      { id: "prj_new", name: "Atlas", url: "https://example.test/atlas" }] };
    else if (path === "/v1/projects/prj_old/sdk") { status = 404; value = { code: "not_found" }; }
    else if (path === "/v1/projects/prj_old") { status = 404; value = { code: "not_found" }; }
    else if (["/v1/projects/prj_a", "/v1/projects/prj_b", "/v1/projects/prj_new"].includes(path))
      value = { id: path.split("/").pop(), org_id: org };
    else if (path === "/v1/onboarding") value = { flow_id: "obf_test", step, context,
      done: step === "done", org_id: org, console_url: "https://console.test" };
    else if (path === "/v1/onboarding/advance") {
      step = (body as { step: string }).step;
      context = { ...context, ...(body as { context: Record<string, unknown> }).context };
      value = { flow_id: "obf_test", step, context, done: step === "done", org_id: org, console_url: "https://console.test" };
    } else if (path === "/v1/projects/resolve") {
      if ((body as { linked_project_id?: string }).linked_project_id) {
        status = 409; value = { code: "project_conflict", detail: { linked_project_id: "prj_old" } };
      } else {
        value = { project_id: "prj_new", name: "Atlas", resolved: true, sdk: { token: "gu_pub_new" } };
      }
    } else if (path.endsWith("/config")) value = { config: {}, revision: 0 };
    else if (path.endsWith("/product")) value = { status: "ready", tagline: "A useful product", capabilities: [], audiences: [], sources: [] };
    else if (path.endsWith("/discovery/scan")) value = { run_id: "dr_test" };
    else if (path.endsWith("/discovery")) value = { runs: [] };
    else if (path.endsWith("/discover/cards")) {
      if (url.searchParams.get("review") === "true") calls.at(-1)!.path += "?review=true";
      value = { cards: [] };
    }
    else if (path.endsWith("/discover/summary")) value = { opportunities: 0 };
    else if (path === "/v1/channels") value = { channels: [] };
    else if (path === "/v1/connections") value = { connections: [] };
    else if (path.endsWith("/sdk")) value = { state: "inactive" };
    else if (path.endsWith("/engines")) value = { discovery: { status: "idle" } };
    else if (path.endsWith("/inbox")) value = { items: [], count: 0, empty: true };
    else if (path.endsWith("/actions")) value = { actions: [] };
    else if (path.endsWith("/runs")) value = { runs: [] };
    else if (path.endsWith("/today")) value = { tasks: [] };
    else if (path.endsWith("/brief")) value = { first_brief: false, snapshot_at: "2026-01-01T00:00:00Z",
      budget_minutes: 30, total_minutes: 0, window: [], tasks: [], window_since: null };
    else throw new Error(`Unexpected request ${path}`);
    return new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  for (const [key, value] of Object.entries({ HOME: home, XDG_CONFIG_HOME: join(home, ".config"),
    GETUSER_API: undefined, GETUSER_ANSWERS: undefined, GETUSER_NO_BROWSER: undefined,
    GETUSER_ANALYSIS_WAIT_MS: undefined })) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
  rmSync(dir, { recursive: true, force: true }); rmSync(home, { recursive: true, force: true });
  process.chdir(join(dir, ".."));
});

function answers(...values: string[]) { process.env.GETUSER_ANSWERS = values.join("\n"); }
async function onboard() { return (await import("../src/commands/onboard.js")).onboard(["--url", "https://example.test/atlas"]); }
async function guide() { return (await import("../src/commands/guide.js")).guide(["--url", "https://example.test/atlas"]); }
async function target() { return (await (await import("../src/commands/project.js")).needProject()).pid; }

test("L01/L02: conflict offers safe recovery and keeps the old file byte-for-byte", async () => {
  answers("3", "", "", "", "");
  await onboard();
  assert.equal(readFileSync("getuser.yaml", "utf8"), original);
  assert.ok(calls.some(c => c.path === "/v1/onboarding/advance"
    && (c.body.context as { project_id?: string }).project_id === "prj_new"));
  assert.equal(await target(), "prj_new");
  assert.ok(!calls.some(c => c.path.endsWith("/snapshot") || c.path.endsWith("/sources")));
});

test("L01: generic folder gets a named product and no implicit YAML", async () => {
  answers("1", "3", "", "", "", "");
  await guide();
  assert.equal(readFileSync("getuser.yaml", "utf8"), original);
  assert.ok(calls.some(c => c.path === "/v1/onboarding/advance"));
  assert.equal((calls.find(c => c.path === "/v1/onboarding/advance")?.body.context as { name: string }).name, "atlas");
});

test("L02/L14: inaccessible link does not promise deletion or write", async () => {
  answers("3", "1"); await onboard();
  assert.equal(readFileSync("getuser.yaml", "utf8"), original);
  assert.ok(!calls.some(c => c.path === "/v1/projects/resolve" && (c.body as { linked_project_id?: string }).linked_project_id === "prj_old" && c.method === "POST"));
});

test("L08: another session does not reuse this folder's selection", async () => {
  answers("3", "", "", "", ""); await guide();
  assert.equal(await target(), "prj_new");
  const creds = await import("../src/creds.js"); creds.clearToken();
  writeFileSync("getuser.yaml", original);
  const { writeToken } = await import("../src/creds.js"); writeToken("gu_tok_test_other");
  calls = []; answers("1", "\n\n\n\n"); await guide();
  assert.equal(await target(), "prj_new");
});

test("L13: cancel and EOF never write", async () => {
  for (const answer of ["", "4", "3"]) {
    answers(answer); await onboard();
    assert.equal(readFileSync("getuser.yaml", "utf8"), original);
    assert.ok(!calls.some(c => c.path === "/v1/projects/resolve" && (c.body as { linked_project_id?: string }).linked_project_id === "prj_old" && c.method === "POST"));
  }
});

test("L17: a different product can be selected without changing YAML", async () => {
  answers("2", "", "", "", "");
  await (await import("../src/commands/onboard.js")).onboard(["--url", "https://example.test/beta"]);
  assert.equal(await target(), "prj_b");
  assert.equal(readFileSync("getuser.yaml", "utf8"), original);
});

test("L21: a product connected without a file links the same ID when a repo attaches later", async () => {
  // Phase 1 — generic folder: no yaml is ever created; the account
  // selection is the only record.
  rmSync("getuser.yaml"); rmSync("package.json");
  answers("3", "", "", "", "");
  await guide();
  assert.equal(await target(), "prj_new");
  // The account finished onboarding in the generic folder — the flow is
  // done; attaching a repo later is a folder-level act, not a new flow.
  step = "done";
  // Phase 2 — a real repo folder attaches later: the same project is
  // resolved (never duplicated), the file appears only because the user
  // ran getuser inside the repo, and linking triggers no scan or sync.
  const repo = mkdtempSync(join(tmpdir(), "liaison-repo-"));
  writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "atlas" }));
  const { execSync } = await import("node:child_process");
  execSync("git init -q && git remote add origin https://example.test/atlas.git", { cwd: repo });
  process.chdir(repo);
  calls = [];
  await onboard();
  const repaired = readFileSync(join(repo, "getuser.yaml"), "utf8");
  assert.match(repaired, /prj_new/);
  const resolve = calls.find(c => c.path === "/v1/projects/resolve");
  assert.equal((resolve?.body as { linked_project_id?: string }).linked_project_id, undefined);
  assert.ok(!calls.some(c => c.path.endsWith("/snapshot") || c.path.endsWith("/sources")));
  rmSync(repo, { recursive: true, force: true });
});

test("L09: repair keeps comments and swaps only the link and fresh token", async () => {
  writeFileSync("getuser.yaml", "# hand rules\ndistribution:\n  approval: required\nsdk:\n  token: fake-old-sdk\n");
  answers("2", "", "", "", "");
  await onboard();
  const repaired = readFileSync("getuser.yaml", "utf8");
  assert.ok(repaired.includes("# hand rules"));
  assert.ok(repaired.includes("approval: required"));
  assert.match(repaired, /project: prj_new/);
  assert.ok(!repaired.includes("fake-old-sdk"));
  const { readdirSync } = await import("node:fs");
  const backups = readdirSync(join(home, ".config", "getuser", "backups"));
  assert.ok(backups.length > 0, "the previous bytes survive privately");
});

test("L10: a symlinked getuser.yaml is diagnosed, never followed or overwritten", async () => {
  rmSync("getuser.yaml");
  const real = join(dir, "real.yaml");
  writeFileSync(real, original);
  symlinkSync(real, "getuser.yaml");
  answers("1", "3", "", "", "");
  await guide();
  // The link and its target are byte-identical; the choice lives in the
  // account selection only.
  assert.equal(readFileSync(real, "utf8"), original);
  const { lstatSync } = await import("node:fs");
  assert.ok(lstatSync("getuser.yaml").isSymbolicLink(), "still a symlink — never replaced");
  assert.equal(await target(), "prj_new");
});

test("L16: a changed YAML revokes the folder exception — the link governs again", async () => {
  answers("3", "", "", "", "");
  await guide();
  assert.equal(await target(), "prj_new");
  // The user edits the file: the recorded exception was scoped to the
  // old bytes, so the (now valid) link takes over again.
  writeFileSync("getuser.yaml", "project: prj_a\n# edited by hand\n");
  assert.equal(await target(), "prj_a");
});

test("L22: discover and inbox target the selected project without YAML", async () => {
  answers("3", "", "", "", ""); await guide();
  const { discover } = await import("../src/commands/discover.js");
  await discover(["--json"]);
  assert.ok(calls.some(c => c.path === "/v1/projects/prj_new/inbox" || c.path === "/v1/projects/prj_new/discover/summary"));
});

test("discover review requests the separate server selection", async () => {
  answers("3", "", "", "", ""); await guide();
  const { discover } = await import("../src/commands/discover.js");
  await discover(["--json", "--review"]);
  assert.ok(calls.some(c => c.path === "/v1/projects/prj_new/discover/cards?review=true"));
});
