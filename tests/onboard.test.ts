import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// SWE-53 — the entrypoint drives a server-owned flow. fetch is mocked
// per route; GETUSER_ANSWERS scripts the prompts (non-TTY contract).

const realFetch = globalThis.fetch;
const calls: { method: string; url: string; body?: unknown }[] = [];
let routes: Record<string, unknown> = {};

function mockFetch() {
  calls.length = 0;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const path = new URL(url).pathname + new URL(url).search;
    calls.push({ method: init.method ?? "GET", url: path, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const key = `${init.method ?? "GET"} ${new URL(url).pathname}`;
    const val = routes[key] ?? routes[`GET ${new URL(url).pathname}`] ?? { code: "not_found" };
    const status = (val as { status?: number }).status ?? (key in routes ? 200 : 404);
    return new Response(JSON.stringify(val), { status, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
}

let dir: string;
const env: Record<string, string | undefined> = {};

beforeEach(async () => {
  // SWE-92 — isolate HOME before ANY credential write. The developer's real
  // ~/.config/getuser must never be touched by this suite.
  const home = mkdtempSync(join(tmpdir(), "gu-obhome-"));
  setEnv("HOME", home);
  const { writeToken } = await import("../src/creds.js");
  writeToken("tok_test");
  dir = mkdtempSync(join(tmpdir(), "gu-ob-"));
  process.chdir(dir);
  writeFileSync("package.json", JSON.stringify({ name: "acme-app" }));
  mockFetch();
});
afterEach(() => {
  globalThis.fetch = realFetch;
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  for (const k of Object.keys(env)) delete env[k];
  rmSync(dir, { recursive: true, force: true });
  process.chdir(join(dir, ".."));
});
function setEnv(k: string, v: string | undefined) {
  if (!(k in env)) env[k] = process.env[k];
  if (v === undefined) delete process.env[k]; else process.env[k] = v;
}

const FLOW = (step: string, context: Record<string, unknown> = {}, done = false) =>
  ({ flow_id: "obf_1", step, next: null, done, context, console_url: "http://console.test" });

// The real advance merges the posted context — the double must too.
let ctx: Record<string, unknown> = {};
const advanceReply = (init: RequestInit) => {
  const body = JSON.parse(String(init.body)) as { step: string; context?: Record<string, unknown> };
  ctx = { ...ctx, ...(body.context ?? {}) };
  return new Response(JSON.stringify(FLOW(body.step, ctx, body.step === "done")), { status: 200 });
};

test("onboard: full run walks repo → project → profile → done", async () => {
  const steps = ["signed_in", "repo_identified", "project_resolved", "profile_ready",
    "profile_verified", "discovery_explained", "channels_done", "first_discovery", "done"];
  let i = 0;
  ctx = {};
  routes = {
    "GET /v1/onboarding": FLOW("signed_in"),
    "POST /v1/onboarding/advance": { dyn: true },
    "POST /v1/projects/resolve": { status: 201, project_id: "prj_1", resolved: false, sdk: { token: "gu_pub_x" } },
    "GET /v1/projects/prj_1/product": { status: "ready", tagline: "ship fast", capabilities: [{ claim: "does x" }], audiences: [] },
    "POST /v1/projects/prj_1/snapshot": {},
    "GET /v1/projects/prj_1/config": { config: {}, revision: 0 },
    "POST /v1/projects/prj_1/config": { revision: 1 },
    "GET /v1/channels": { channels: [
      { id: "hackernews", label: "HN", status: "ready", connect: { type: "oauth" }, capabilities: { can_discover: true, discovers_publicly: true } },
      { id: "x", label: "X", status: "ready", connect: { type: "oauth" }, capabilities: { can_discover: true, discovers_publicly: false } },
    ] },
    "GET /v1/connections": { connections: [] },
    "POST /v1/projects/prj_1/discovery/scan": { run_id: "dr_1" },
    // needProject verifies the written link before discover runs.
    "GET /v1/me": { user_id: "usr_1", orgs: [{ org_id: "org_1", role: "owner" }] },
    "GET /v1/projects/prj_1/sdk": { state: "receiving" },
    "GET /v1/projects": { projects: [{ id: "prj_1", org_id: "org_1" }] },
  };
  // advance returns the next step in order.
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const key = `${init.method ?? "GET"} ${u.pathname}`;
    calls.push({ method: init.method ?? "GET", url: u.pathname + u.search, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (key === "POST /v1/onboarding/advance") {
      i += 1;
      return advanceReply(init);
    }
    const val = routes[key];
    const status = typeof (val as { http?: number })?.http === "number"
      ? (val as { http: number }).http : (key in routes ? 200 : 404);
    return new Response(JSON.stringify(val ?? { code: "not_found" }), { status });
  }) as typeof fetch;

  setEnv("GETUSER_ANSWERS", "y"); // profile looks right
  const { runFlow } = await import("../src/commands/onboard.js");
  await runFlow(FLOW("signed_in"), ["--url", "https://github.com/acme/app"]);

  const advanced = calls.filter((c) => c.url === "/v1/onboarding/advance").map((c) => (c.body as { step: string }).step);
  assert.deepEqual(advanced, steps.slice(1));
  assert.deepEqual(calls.find(c => (c.body as { step?: string })?.step === "discovery_explained")?.body,
    { step: "discovery_explained", context: { queried: 1, skipped: ["x"] } });
  assert.ok(existsSync("getuser.yaml"), "yaml written");
});

test("onboard: resume from mid-flow only runs remaining steps", async () => {
  routes = {};
  const { runFlow } = await import("../src/commands/onboard.js");
  const posted: string[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const key = `${init.method ?? "GET"} ${u.pathname}`;
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (key === "POST /v1/onboarding/advance") {
      const s = (JSON.parse(String(init.body)) as { step: string }).step;
      posted.push(s);
      return advanceReply(init);
    }
    if (key === "GET /v1/channels") return new Response(JSON.stringify({ channels: [] }), { status: 200 });
    if (key === "GET /v1/connections") return new Response(JSON.stringify({ connections: [] }), { status: 200 });
    if (key === "POST /v1/projects/prj_1/discovery/scan") return new Response(JSON.stringify({ run_id: "dr_1" }), { status: 200 });
    return new Response("{}", { status: 404 });
  }) as typeof fetch;
  ctx = { project_id: "prj_1" };
  await runFlow(FLOW("profile_verified", { project_id: "prj_1" }), []);
  assert.deepEqual(posted, ["discovery_explained", "channels_done", "first_discovery", "done"]);
});

test("onboard: resolved project writes yaml, skips config push", async () => {
  routes = {
    "POST /v1/projects/resolve": { status: 200, project_id: "prj_9", name: "app", resolved: true },
  };
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const key = `${init.method ?? "GET"} ${u.pathname}`;
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (key === "POST /v1/onboarding/advance") {
      // End the flow right after resolution — this test only cares
      // about the resolve path.
      const s = (JSON.parse(String(init.body)) as { step: string }).step;
      ctx = { ...ctx };
      return new Response(JSON.stringify(FLOW(s, ctx, s === "project_resolved")), { status: 200 });
    }
    const val = routes[key];
    return new Response(JSON.stringify(val ?? {}), { status: 200 });
  }) as typeof fetch;
  ctx = { repo_url: "github.com/a/b", name: "app" };
  await runFlow(FLOW("repo_identified", { repo_url: "github.com/a/b", name: "app" }), []);
  assert.ok(existsSync("getuser.yaml"));
  assert.ok(!calls.some((c) => c.url.endsWith("/config")), "no config push on resolve — server config is already true");
});

test("onboard: unanswered required prompt stops without advancing", async () => {
  setEnv("GETUSER_ANSWERS", ""); // no answers scripted
  const { runFlow } = await import("../src/commands/onboard.js");
  // No git remote in tmp dir → repo_step must ask; empty answer → stop.
  await runFlow(FLOW("signed_in"), []);
  assert.ok(!calls.some((c) => c.url.includes("advance")), "flow did not advance");
});

test("onboard: scripted answer carries the repo url", async () => {
  setEnv("GETUSER_ANSWERS", "https://gitlab.com/acme/app");
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const key = `${init.method ?? "GET"} ${u.pathname}`;
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (key === "POST /v1/onboarding/advance") {
      // Only asserting what the repo step posted — end the flow here.
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("signed_in"), []);
  const adv = calls.find((c) => c.url === "/v1/onboarding/advance");
  assert.equal((adv?.body as { context: { repo_url: string } }).context.repo_url, "https://gitlab.com/acme/app");
});

test("onboard: 409 invalid_advance resyncs on the server's step", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  let gets = 0;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const key = `${init.method ?? "GET"} ${u.pathname}`;
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (key === "POST /v1/onboarding/advance") {
      return new Response(JSON.stringify({ code: "invalid_advance" }), { status: 409 });
    }
    if (key === "GET /v1/onboarding") {
      gets += 1;
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("signed_in"), ["--url", "https://github.com/a/b"]);
  assert.equal(gets, 1, "re-GET the flow on 409");
});

// ---- SWE-71 additions ----------------------------------------------------

test("onboard: a detected remote links without a confirmation prompt", async () => {
  const { execSync } = await import("node:child_process");
  execSync("git init -q && git remote add origin git@github.com:acme/app.git", { cwd: dir });
  setEnv("GETUSER_ANSWERS", ""); // running getuser here IS the consent
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/onboarding/advance")
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("signed_in"), []);
  const adv = calls.find((c) => c.url === "/v1/onboarding/advance");
  assert.equal((adv?.body as { step: string }).step, "repo_identified");
  assert.equal((adv?.body as { context: { repo_url: string } }).context.repo_url,
    "https://github.com/acme/app");
});

test("onboard: --url overrides the detected remote", async () => {
  const { execSync } = await import("node:child_process");
  execSync("git init -q && git remote add origin git@github.com:acme/app.git", { cwd: dir });
  setEnv("GETUSER_ANSWERS", "");
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/onboarding/advance")
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("signed_in"), ["--url", "https://gitlab.com/acme/fork"]);
  const adv = calls.find((c) => c.url === "/v1/onboarding/advance");
  assert.equal((adv?.body as { context: { repo_url: string } }).context.repo_url,
    "https://gitlab.com/acme/fork");
});

test("onboard: an existing yaml for another project is never overwritten", async () => {
  writeFileSync("getuser.yaml", "project: prj_other\nsdk:\n  token: gu_pub_keep\n");
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/resolve")
      return new Response(JSON.stringify({ project_id: "prj_1", resolved: false, sdk: { token: "gu_pub_new" } }), { status: 201 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const realExit = process.exit;
  let exitCode: number | null = null;
  process.exit = ((code: number) => { exitCode = code; throw new Error(`exit ${code}`); }) as never;
  try {
    await runFlow(FLOW("repo_identified", { repo_url: "github.com/a/b", name: "app" }), []);
  } catch (e) {
    if (!String(e).startsWith("Error: exit")) throw e;
  } finally {
    process.exit = realExit;
  }
  assert.equal(exitCode, 4);
  const content = (await import("node:fs")).readFileSync("getuser.yaml", "utf8");
  assert.match(content, /prj_other/);
  assert.match(content, /gu_pub_keep/, "sdk key preserved");
});

test("onboard: a project-less yaml stops resolution before any request", async () => {
  writeFileSync("getuser.yaml", "# hand rules\ndistribution:\n  approval: required\n");
  const { runFlow } = await import("../src/commands/onboard.js");
  const realExit = process.exit;
  let exitCode: number | null = null;
  process.exit = ((code: number) => { exitCode = code; throw new Error(`exit ${code}`); }) as never;
  try {
    await runFlow(FLOW("repo_identified", { repo_url: "github.com/a/b", name: "app" }), []);
  } catch (e) {
    if (!String(e).startsWith("Error: exit")) throw e;
  } finally {
    process.exit = realExit;
  }
  assert.equal(exitCode, 4);
  assert.ok(!calls.some((c) => c.url.includes("resolve")),
    "resolve must not fire — the file is inspected before any remote call");
});

test("onboard: a linked folder sends its link and never rewrites the file", async () => {
  const original = "project: prj_A\nsdk:\n  token: gu_pub_keep\n";
  writeFileSync("getuser.yaml", original);
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/resolve")
      return new Response(JSON.stringify({ project_id: "prj_A", resolved: true }), { status: 200 });
    if (u.pathname === "/v1/onboarding/advance")
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("repo_identified", { repo_url: "github.com/a/b", name: "app" }), []);
  const resolveCall = calls.find((c) => c.url === "/v1/projects/resolve");
  assert.equal((resolveCall?.body as { linked_project_id?: string }).linked_project_id, "prj_A",
    "the folder's link travels with the resolve");
  assert.equal((await import("node:fs")).readFileSync("getuser.yaml", "utf8"), original,
    "file bytes untouched");
});

test("onboard: a project_conflict from resolve exits 4 without writes", async () => {
  const original = "project: prj_A\nsdk:\n  token: gu_pub_keep\n";
  writeFileSync("getuser.yaml", original);
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/resolve")
      return new Response(JSON.stringify({ code: "project_conflict", detail: { project_id: "prj_B" } }), { status: 409 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  const realExit = process.exit;
  let exitCode: number | null = null;
  process.exit = ((code: number) => { exitCode = code; throw new Error(`exit ${code}`); }) as never;
  try {
    await runFlow(FLOW("repo_identified", { repo_url: "github.com/a/b", name: "app" }), []);
  } catch (e) {
    if (!String(e).startsWith("Error: exit")) throw e;
  } finally {
    process.exit = realExit;
  }
  assert.equal(exitCode, 4);
  assert.equal((await import("node:fs")).readFileSync("getuser.yaml", "utf8"), original);
});

test("onboard: getFlow surfaces errors instead of pretending there is no flow", async () => {
  globalThis.fetch = (async () => new Response(
    JSON.stringify({ code: "unauthorized" }), { status: 401 })) as typeof fetch;
  const { getFlow } = await import("../src/commands/onboard.js");
  await assert.rejects(() => getFlow(),
    (e: unknown) => (e as { status?: number }).status === 401);
});

test("guide: an expired token signs in again inside the same run", async () => {
  setEnv("GETUSER_NO_BROWSER", "1");
  setEnv("GETUSER_ANSWERS", "");
  writeFileSync("getuser.yaml", "project: prj_smoke\n");
  const { guide } = await import("../src/commands/guide.js");
  const { readFileSync } = await import("node:fs");
  const { homedir } = await import("node:os");
  const { join } = await import("node:path");
  let onboardingGets = 0;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/onboarding") {
      onboardingGets += 1;
      if (onboardingGets === 1)
        return new Response(JSON.stringify({ code: "unauthorized" }), { status: 401 });
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    }
    if (u.pathname === "/v1/sessions/device")
      return new Response(JSON.stringify({ device_code: "dc", user_code: "UC-TEST",
        verification_uri: "http://x", interval: 0, expires_in: 30 }), { status: 200 });
    if (u.pathname === "/v1/sessions/exchange")
      return new Response(JSON.stringify({ access_token: "tok_new" }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/sdk")
      return new Response(JSON.stringify({ state: "receiving" }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/engines")
      return new Response(JSON.stringify({}), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/inbox")
      return new Response(JSON.stringify({ items: [], count: 0, empty: true }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/actions")
      return new Response(JSON.stringify({ actions: [] }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/runs")
      return new Response(JSON.stringify({ runs: [] }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/today")
      return new Response(JSON.stringify({ tasks: [] }), { status: 200 });
    if (u.pathname === "/v1/projects/prj_smoke/brief")
      return new Response(JSON.stringify({ code: "not_found" }), { status: 404 });
    if (u.pathname === "/v1/projects/prj_smoke/config")
      return new Response(JSON.stringify({ config: {}, revision: 0 }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await guide([]);
  const creds = JSON.parse(readFileSync(
    join(homedir(), ".config", "getuser", "credentials.json"), "utf8"));
  assert.equal(creds.access_token, "tok_new", "fresh token stored");
  assert.ok(calls.some((c) => c.url === "/v1/sessions/exchange"),
    "device login ran inside the same invocation");
  assert.ok(onboardingGets >= 2, "the flow was fetched again after re-auth");
});

test("onboard: opening the console never pops a browser under GETUSER_NO_BROWSER", async () => {
  setEnv("GETUSER_NO_BROWSER", "1");
  setEnv("GETUSER_ANSWERS", "o"); // explicit open
  const { runFlow } = await import("../src/commands/onboard.js");
  const posted: string[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/onboarding")
      return new Response(JSON.stringify({ state: "skipped" }), { status: 200 });
    if (u.pathname === "/v1/onboarding/advance") {
      const s = (JSON.parse(String(init.body)) as { step: string }).step;
      posted.push(s);
      return new Response(JSON.stringify(FLOW("done", {}, true)), { status: 200 });
    }
    if (u.pathname === "/v1/projects/prj_1/discovery/scan")
      return new Response(JSON.stringify({ run_id: "dr_1" }), { status: 200 });
    if (u.pathname === "/v1/channels") return new Response(JSON.stringify({ channels: [] }), { status: 200 });
    if (u.pathname === "/v1/connections") return new Response(JSON.stringify({ connections: [] }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  await runFlow(FLOW("discovery_explained", { project_id: "prj_1" }), []);
  assert.ok(posted.includes("channels_done"), "flow advanced past channels");
});

// ---- SWE-94 additions ----------------------------------------------------

test("onboard: the first scan carries a stable intent and replays it", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  const scanBodies: unknown[] = [];
  const advances: { step: string; context?: Record<string, unknown> }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/discovery/scan") {
      scanBodies.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ run_id: "dr_9", scheduled: true }), { status: 200 });
    }
    if (u.pathname === "/v1/onboarding/advance") {
      const b = JSON.parse(String(init.body)) as { step: string; context?: Record<string, unknown> };
      advances.push(b);
      ctx = { ...ctx, ...(b.context ?? {}) };
      return new Response(JSON.stringify(FLOW(b.step, ctx, b.step === "done")), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  ctx = { project_id: "prj_1" };
  await runFlow(FLOW("channels_done", { project_id: "prj_1" }), []);
  assert.equal(scanBodies.length, 1);
  assert.equal((scanBodies[0] as { intent?: string }).intent,
    "obf_1:prj_1:first_discovery",
    "the intent is keyed flow+project+step — stable across retries");
  const fd = advances.find((a) => a.step === "first_discovery");
  assert.equal(fd?.context?.run_id, "dr_9");
  assert.equal(fd?.context?.scan_intent, "obf_1:prj_1:first_discovery");
  assert.ok(advances.some((a) => a.step === "done"), "non-TTY watch advances done");
});

test("onboard: verify refuses to confirm a profile that is not ready", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/product")
      return new Response(JSON.stringify({ status: "none", capabilities: [] }), { status: 200 });
    if (u.pathname === "/v1/onboarding/advance")
      return advanceReply(init);
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  setEnv("GETUSER_ANSWERS", "y"); // even a scripted yes must not confirm
  await runFlow(FLOW("profile_ready", { project_id: "prj_1" }), []);
  assert.ok(!calls.some((c) => c.url === "/v1/onboarding/advance"
    && (c.body as { step?: string })?.step !== "profile_ready"),
    "no forward advance — an unread profile is never verified");
});

test("onboard: a failed profile with work queued is joined, never re-demanded", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  let productCalls = 0;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/product") {
      productCalls++;
      const ready = productCalls > 1;
      return new Response(JSON.stringify({
        status: ready ? "ready" : "failed", pending_refresh: !ready,
        tagline: ready ? "ship fast" : undefined, capabilities: [], audiences: [],
      }), { status: 200 });
    }
    if (u.pathname === "/v1/onboarding/advance")
      return advanceReply(init);
    if (u.pathname === "/v1/channels")
      return new Response(JSON.stringify({ channels: [] }), { status: 200 });
    if (u.pathname === "/v1/connections")
      return new Response(JSON.stringify({ connections: [] }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  setEnv("GETUSER_ANSWERS", "y");
  await runFlow(FLOW("profile_ready", { project_id: "prj_1" }), []);
  assert.ok(!calls.some((c) => c.method === "POST" && c.url.endsWith("/snapshot")),
    "queued work is joined, never re-demanded");
  assert.ok(!calls.some((c) => c.url.endsWith("/sources")),
    "no local upload either — the queued analysis is enough");
  assert.ok(calls.some((c) => c.url === "/v1/onboarding/advance"
    && (c.body as { step?: string })?.step === "profile_verified"),
    "the joined refresh reaching ready confirms the profile");
});

test("onboard: still-running analysis stops the run with zero writes", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/product")
      return new Response(JSON.stringify({ status: "failed", pending_refresh: true, capabilities: [] }), { status: 200 });
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  setEnv("GETUSER_ANSWERS", "y");
  setEnv("GETUSER_ANALYSIS_WAIT_MS", "120");
  await runFlow(FLOW("profile_ready", { project_id: "prj_1" }), []);
  assert.ok(!calls.some((c) => c.method === "POST"),
    "a run that finds only pending work writes nothing");
});

test("onboard: a terminal failure does not re-demand blindly", async () => {
  const { runFlow } = await import("../src/commands/onboard.js");
  let productCalls = 0;
  globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    calls.push({ method: init.method ?? "GET", url: u.pathname, body: init.body ? JSON.parse(String(init.body)) : undefined });
    if (u.pathname === "/v1/projects/prj_1/product") {
      productCalls++;
      return new Response(JSON.stringify({ status: "failed", pending_refresh: false, capabilities: [] }), { status: 200 });
    }
    if (u.pathname === "/v1/onboarding/advance")
      return advanceReply(init);
    return new Response("{}", { status: 200 });
  }) as typeof fetch;
  setEnv("GETUSER_ANSWERS", "y");
  await runFlow(FLOW("profile_ready", { project_id: "prj_1", repo_url: "github.com/o/x" }), []);
  // One remote demand max, no advance, no local upload outside a TTY.
  const snaps = calls.filter((c) => c.method === "POST" && c.url === "/v1/projects/prj_1/snapshot");
  assert.ok(snaps.length <= 1, `at most one snapshot demand, got ${snaps.length}`);
  assert.ok(!calls.some((c) => c.url.endsWith("/sources")),
    "pipes never move local bytes");
  assert.ok(!calls.some((c) => c.url === "/v1/onboarding/advance" && (c.body as { step?: string })?.step !== "profile_ready"),
    "no forward leap on a failed profile");
});
