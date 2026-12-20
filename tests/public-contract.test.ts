import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// SWE-91 — the public contract, exercised on the real entrypoint against
// the instrumented stub. These tests deliberately observe BOTH streams,
// the exit code, side effects and the exact HTTP journal: a green render
// is never enough.

const tsx = join(process.cwd(), "node_modules", ".bin", "tsx");
const entry = process.env.SMOKE_ENTRY ?? join(process.cwd(), "src", "index.ts");
const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");
const PID = "prj_smoke";

type Seen = { method: string; url: string; body: unknown };
let stub: ChildProcess;
let base: string;
let home: string;
let controlFile: string;

before(async () => {
  controlFile = join(mkdtempSync(join(tmpdir(), "gu-pcctl-")), "control.json");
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
  home = mkdtempSync(join(tmpdir(), "gu-pchome-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
});

after(() => stub.kill());

function setControl(c: unknown) {
  writeFileSync(controlFile, JSON.stringify(c));
}

async function seen(): Promise<Seen[]> {
  // Node 20's undici pool can reuse a keep-alive socket that the stub has
  // just idled out. Retry only the journal read; if the server is truly
  // gone the test still fails after the bounded attempts.
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${base}/__seen`);
      return res.json() as Promise<Seen[]>;
    } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }
  throw lastError;
}

function run(args: string[], cwd: string, homeDir = home, answers = "") {
  const bin = entry.endsWith(".js") ? process.execPath : tsx;
  return spawnSync(bin, [entry, ...args], {
    encoding: "utf8", timeout: 15000, cwd,
    env: { ...process.env, HOME: homeDir, GETUSER_API: base,
      GETUSER_NO_BROWSER: "1", GETUSER_ANSWERS: answers, NO_COLOR: "1" },
  });
}

function projectDir(): string {
  const cwd = mkdtempSync(join(tmpdir(), "gu-pcproj-"));
  writeFileSync(join(cwd, "getuser.yaml"), `project: ${PID}\n`);
  return cwd;
}

function emptyDir(): string {
  return mkdtempSync(join(tmpdir(), "gu-pcempty-"));
}

test("bare unknown or malformed options exit 2 before auth, onboarding, browser or HTTP", async () => {
  for (const args of [
    ["--bad-option"],
    ["--url"],
    ["--url", "not-a-url"],
    ["--json", "extra"],
    ["--url", "https://github.com/acme/app", "--url", "https://github.com/acme/other"],
  ]) {
    await seen();
    const r = run(args, emptyDir());
    assert.equal(r.status, 2, `${args.join(" ")} — stderr: ${r.stderr.slice(0, 300)}`);
    assert.equal(r.stdout, "", "machine stdout stays empty on a usage error");
    assert.match(r.stderr, /usage|unknown option|requires a valid URL/i);
    assert.doesNotMatch(r.stderr, /sign in|browser|onboarding/i);
    assert.equal((await seen()).length, 0, `${args.join(" ")} caused HTTP`);
  }
});

test("bare --json emits one machine document on stdout and human text only on stderr", async () => {
  await seen();
  setControl({ sdk: { state: "receiving" }, actions: { actions: [] },
    inbox: { items: [], count: 0, empty: true }, today: { tasks: [] } });
  const r = run(["--json"], projectDir());
  assert.equal(r.status, 0, r.stderr);
  const doc = JSON.parse(r.stdout) as { project: string; engines: unknown };
  assert.equal(doc.project, PID);
  assert.ok(doc.engines, "the document carries engine state");
  assert.doesNotMatch(r.stdout, /While you were building|Next/i);
  assert.ok((await seen()).length > 0, "a valid run really consulted the service");
});


test("a valid bare --url is accepted into the existing-project brief path", async () => {
  await seen();
  setControl({ sdk: { state: "receiving" }, actions: { actions: [] },
    inbox: { items: [], count: 0, empty: true }, today: { tasks: [] } });
  const r = run(["--url", "https://github.com/acme/app", "--json"], projectDir());
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout);
  assert.ok((await seen()).length > 0, "the valid bare flags must reach the bare project path");
});


test("bare --url drives onboarding identity through the real entrypoint", async () => {
  await seen();
  setControl({
    flow: { step: "signed_in", done: false, context: {}, console_url: "http://x" },
    resolve: { project_id: "prj_url", resolved: false, sdk: { token: "sdk_tok" } },
  });
  const cwd = emptyDir();
  const r = run(["--url", "https://github.com/acme/url-proof"], cwd);
  assert.notEqual(r.status, 2, `a valid URL must not be a usage error — ${r.stderr.slice(0, 300)}`);
  const calls = await seen();
  const advance = calls.find((c) => c.method === "POST" && c.url === "/v1/onboarding/advance"
    && (c.body as { step?: string }).step === "repo_identified");
  assert.ok(advance, `missing repo_identified advance — saw ${calls.map((c) => `${c.method} ${c.url}`).join(", ")}`);
  assert.equal((advance.body as { context?: { repo_url?: string } }).context?.repo_url,
    "https://github.com/acme/url-proof");
  assert.match(readFileSync(join(cwd, "getuser.yaml"), "utf8"), /project: prj_url/);
});


test("new account: bare --url signs in locally before onboarding, with no browser in CI", async () => {
  await seen();
  const freshHome = mkdtempSync(join(tmpdir(), "gu-pcnew-"));
  mkdirSync(join(freshHome, ".config", "getuser"), { recursive: true });
  setControl({
    flow: { step: "signed_in", done: false, context: {}, console_url: "http://x" },
    resolve: { project_id: "prj_new", resolved: false, sdk: { token: "sdk_tok" } },
  });
  const cwd = emptyDir();
  const r = run(["--url", "https://github.com/acme/new-account"], cwd, freshHome);
  assert.notEqual(r.status, 2, r.stderr.slice(0, 300));
  assert.ok(existsSync(join(freshHome, ".config", "getuser", "credentials.json")),
    "device sign-in must persist the new token");
  const calls = await seen();
  assert.equal(calls[0]?.method, "POST");
  assert.equal(calls[0]?.url, "/v1/sessions/device");
  assert.ok(calls.some((c) => c.url === "/v1/sessions/exchange"), "device exchange missing");
  assert.ok(calls.findIndex((c) => c.url === "/v1/sessions/exchange")
    < calls.findIndex((c) => c.url === "/v1/onboarding"),
    "sign-in must precede onboarding");
  assert.match(readFileSync(join(cwd, "getuser.yaml"), "utf8"), /project: prj_new/);
});

test("unlinked folder: the only setup suggestion is bare getuser --url, never init/onboard/login", async () => {
  await seen();
  setControl({ flow: { step: "done", done: true, context: { project_id: "prj_elsewhere" },
    console_url: "http://x" } });
  const r = run([], emptyDir());
  assert.doesNotMatch(r.stderr, /getuser (init|onboard|login)\b/);
  assert.match(r.stderr, /getuser --url/);
  assert.doesNotMatch(r.stderr, /network|placements|portfolio/i);
});

test("legacy init points a folder without identity at the bare --url flow, never back at init", async () => {
  await seen();
  const r = run(["init"], emptyDir());
  assert.doesNotMatch(r.stderr, /getuser init\b/,
    `transitional init must not keep recommending itself — stderr: ${r.stderr.slice(0, 500)}`);
  assert.match(r.stderr, /getuser --url <repo or site>|getuser --url/);
});

test("onboarding edit never routes correction to the unavailable CLI command", async () => {
  await seen();
  setControl({
    flow: { step: "profile_ready", done: false,
      context: { project_id: PID }, console_url: "http://console.test" },
  });
  const r = run([], projectDir(), home, "e");
  assert.equal(r.status, 0, r.stderr.slice(-500));
  assert.doesNotMatch(r.stderr, /Correct it with `getuser product`/,
    `the edit branch must not promise unavailable CLI correction — stderr: ${r.stderr.slice(-600)}`);
  assert.match(r.stderr, /console/);
  assert.match(r.stderr, /CLI correction is[\s\S]*temporarily unavailable|correction is[\s\S]*temporarily unavailable/i);
});

test("product never recommends the temporarily unavailable correction command", async () => {
  setControl({});
  const r = run(["product", "--once"], projectDir());
  assert.equal(r.status, 0, r.stderr.slice(0, 400));
  assert.doesNotMatch(r.stderr, /getuser product correct\b/,
    `an unavailable correction must not be the next action — stderr: ${r.stderr.slice(-600)}`);
  assert.match(r.stderr, /manual correction[\s\S]*unavailable/i);
  assert.match(r.stderr, /--changes/);
  assert.match(r.stderr, /holds back 2 conversations/);
  assert.doesNotMatch(r.stderr, /2 2 conversations/);
});

test("tasks alone never fall back to an Inbox suggestion", async () => {
  setControl({
    brief_status: 503,
    sdk: { state: "receiving" },
    today: { tasks: [{ id: "tsk_1", title: "Retry failed scan", status: "open", kind: "retry" }] },
    actions: { actions: [] },
    inbox: { items: [], count: 0, empty: true },
  });
  const r = run([], projectDir());
  assert.equal(r.status, 0, r.stderr.slice(-300));
  assert.match(r.stderr, /Retry failed scan/);
  assert.doesNotMatch(r.stderr, /getuser inbox\b/,
    "a task is not an inbox item — the fallback must not route it there");
});

test("drafts and unread replies produce exactly one useful Inbox suggestion", async () => {
  setControl({
    brief_status: 503,
    sdk: { state: "receiving" },
    today: { tasks: [{ id: "tsk_1", title: "Retry failed scan", status: "open", kind: "retry" }] },
    actions: { actions: [{ id: "act_1", type: "reply", channel: "devto" }] },
    inbox: { items: [{ id: "it_1", kind: "reply", title: "A reply" }], count: 1 },
  });
  const r = run([], projectDir());
  assert.equal(r.status, 0, r.stderr.slice(-300));
  const occurrences = r.stderr.match(/getuser inbox\b/g) ?? [];
  assert.equal(occurrences.length, 1,
    `exactly one inbox destination — stderr: ${r.stderr.slice(-500)}`);
  assert.doesNotMatch(r.stderr, /getuser (network|placements|portfolio)\b/);
});

test("an absent SDK is suggested once and never described as measuring", async () => {
  setControl({ brief_status: 503, sdk: { state: "no_events" }, today: { tasks: [] },
    actions: { actions: [] }, inbox: { items: [], count: 0, empty: true } });
  const r = run([], projectDir());
  const occurrences = r.stderr.match(/getuser sdk\b/g) ?? [];
  assert.equal(occurrences.length, 1, `stderr: ${r.stderr.slice(-500)}`);
  assert.doesNotMatch(r.stderr, /receiving events|activation measured/i);
});

test("an expired session exits 3, clears the token and never suggests login", async () => {
  const creds = join(home, ".config", "getuser", "credentials.json");
  writeFileSync(creds, JSON.stringify({ access_token: "stale" }));
  setControl({ forced_status: 401 });
  const r = run([], projectDir());
  assert.equal(r.status, 3, r.stderr + r.stdout);
  assert.match(r.stderr, /session expired/i);
  assert.doesNotMatch(r.stderr, /getuser login\b|\blogin\b/i);
  assert.equal(existsSync(creds), false, "the stale token must be removed");
  writeFileSync(creds, JSON.stringify({ access_token: "test" }));
  setControl({});
});



test("a valid brief suggests Inbox only for window items, never for tasks alone", async () => {
  setControl({
    sdk: { state: "receiving" }, actions: { actions: [] },
    inbox: { items: [], count: 0, empty: true }, today: { tasks: [] },
    brief: {
      first_brief: false, window_since: null, snapshot_at: new Date().toISOString(),
      budget_minutes: 30, total_minutes: 10, empty_day: false,
      window: [], tasks: [{ id: "tsk_brief", title: "Retry the failed scan", type: "retry", est_minutes: 10 }],
    },
  });
  let r = run([], projectDir());
  assert.equal(r.status, 0, r.stderr.slice(-300));
  assert.match(r.stderr, /Retry the failed scan/);
  assert.match(r.stderr, /not available yet/i);
  assert.doesNotMatch(r.stderr, /getuser inbox\b/,
    "brief tasks are not inbox items and must not be routed there");

  setControl({
    sdk: { state: "receiving" }, actions: { actions: [] },
    inbox: { items: [], count: 0, empty: true }, today: { tasks: [] },
    brief: {
      first_brief: false, window_since: null, snapshot_at: new Date().toISOString(),
      budget_minutes: 30, total_minutes: 0, empty_day: true,
      window: [{ kind: "reply", title: "A user replied", channel: "devto" }], tasks: [],
    },
  });
  r = run([], projectDir());
  assert.equal(r.status, 0, r.stderr.slice(-300));
  assert.match(r.stderr, /A user replied/);
  assert.equal((r.stderr.match(/getuser inbox\b/g) ?? []).length, 1,
    `exactly one inbox suggestion for a real window item: ${r.stderr.slice(-500)}`);
  setControl({});
});

test("learn/sdk aliases execute the same public handlers on the real binary", async () => {
  const cwd = projectDir();
  writeFileSync(join(cwd, "getuser.yaml"), `project: ${PID}
sdk:
  token: sdk_tok
`);
  const canonical = run(["sdk", "--json"], cwd);
  const legacy = run(["instrument", "--json"], cwd);
  assert.equal(canonical.status, 0, canonical.stderr);
  assert.equal(legacy.status, 0, legacy.stderr);
  assert.deepEqual(JSON.parse(legacy.stdout), JSON.parse(canonical.stdout));
  assert.match(legacy.stderr, /getuser sdk/);

  const learnCanonical = run(["learn", "--json"], cwd);
  const learnLegacy = run(["insights", "--json"], cwd);
  assert.equal(learnCanonical.status, 0, learnCanonical.stderr);
  assert.equal(learnLegacy.status, 0, learnLegacy.stderr);
  assert.deepEqual(JSON.parse(learnLegacy.stdout), JSON.parse(learnCanonical.stdout));
  assert.match(learnLegacy.stderr, /getuser learn/);
});

test("global help uses stderr only, keeps the exact public sections and hides legacy names", () => {
  const r = run(["--help"], emptyDir());
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  const order = ["Explore", "Setup", "Preferences"];
  let at = -1;
  for (const h of order) {
    const nextAt = r.stderr.indexOf(h);
    assert.ok(nextAt > at, `${h} missing or out of order`);
    at = nextAt;
  }
  for (const legacy of ["init", "onboard", "login", "release", "plan", "launch", "threads",
    "today", "tasks", "live", "report", "users", "insights", "instrument", "evidence",
    "connect", "connections", "credits", "pause", "resume", "portfolio", "placements", "network"])
    assert.equal(new RegExp(`^\\s+${legacy}\\s`, "m").test(r.stderr), false,
      `legacy command promoted in help: ${legacy}`);
});

test("legacy contextual help exits before any HTTP and names its replacement honestly", async () => {
  for (const cmd of ["init", "onboard", "login", "plan", "launch", "threads", "today",
    "tasks", "live", "report", "users", "insights", "instrument", "evidence", "connect",
    "connections", "credits", "pause", "resume", "portfolio", "placements", "network", "release"]) {
    await seen();
    const r = run([cmd, "--help"], projectDir());
    assert.equal(r.status, 0, `${cmd}: ${r.stderr.slice(0, 200)}`);
    assert.equal(r.stdout, "", `${cmd}: help must stay on stderr`);
    assert.match(r.stderr, /transitional|legacy|replaced|console|bare `?getuser/i,
      `${cmd}: migration context missing`);
    assert.equal((await seen()).length, 0, `${cmd} --help caused HTTP`);
  }
});

test("public contextual help is local and states current limits honestly", async () => {
  for (const cmd of ["discover", "inbox", "learn", "product", "progress",
    "sdk", "validate", "notifications", "share", "logout"]) {
    await seen();
    const r = run([cmd, "--help"], projectDir());
    assert.equal(r.status, 0, `${cmd}: ${r.stderr.slice(0, 200)}`);
    assert.equal(r.stdout, "", `${cmd}: help must stay on stderr`);
    assert.match(r.stderr, /public command/i);
    assert.equal((await seen()).length, 0, `${cmd} --help caused HTTP`);
  }
  const inboxHelp = run(["inbox", "--help"], projectDir());
  assert.match(inboxHelp.stderr, /positional-routing regression|temporarily unavailable/i);
  const productHelp = run(["product", "--help"], projectDir());
  assert.match(productHelp.stderr, /correction contract disagrees|temporarily unavailable/i);
  const connectHelp = run(["connect", "--help"], projectDir());
  const connectFlat = connectHelp.stderr.replace(/\s+/g, " ");
  for (const pattern of [/key-based/i, /unavailable/i, /not yet proven/i])
    assert.match(connectFlat, pattern,
      `connect help must not overstate the console replacement — stderr: ${connectHelp.stderr}`);

  const incompleteDestinations: [string, RegExp, RegExp][] = [
    ["credits", /wallet is managed in the console/i, /not available|unavailable/i],
    ["pause", /also available in the console/i, /incomplete|not yet|parity required/i],
    ["release", /picked up from your integrations/i, /moving to integrations|remains transitional/i],
    ["tasks", /folded into the daily brief/i, /moving into|compatibility command remains/i],
    ["evidence", /Evidence is attached/i, /moving into|remain transitional/i],
  ];
  for (const [cmd, overclaim, honestLimit] of incompleteDestinations) {
    const r = run([cmd, "--help"], projectDir());
    const flat = r.stderr.replace(/\s+/g, " ");
    assert.doesNotMatch(flat, overclaim,
      `${cmd} help overstates a destination whose parity is not proven — stderr: ${r.stderr}`);
    assert.match(flat, honestLimit,
      `${cmd} help must state the incomplete destination honestly — stderr: ${r.stderr}`);
  }
});

test("validate --remote is honest: nonzero, explicit unavailability, zero HTTP", async () => {
  await seen();
  const cwd = projectDir();
  const r = run(["validate", "--remote", "--json"], cwd);
  assert.notEqual(r.status, 0, "an unimplemented remote check must never be green");
  assert.match(r.stderr + r.stdout, /remote.*not available|not implemented|unavailable/i);
  assert.equal((await seen()).length, 0, "the fake remote check must not silently become local-only");
  const bad = run(["validate", "--wat"], cwd);
  assert.equal(bad.status, 2);
  assert.equal((await seen()).length, 0);
});

test("README and the documentation index teach only the public surface as primary", () => {
  const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
  const commands = readme.split("## Commands")[1]?.split("## Migrating")[0] ?? "";
  assert.ok(commands, "README commands section missing");
  for (const pub of ["discover", "inbox", "learn", "product", "progress",
    "sdk", "validate", "notifications", "share", "logout"])
    assert.match(commands, new RegExp(`getuser ${pub}\\b`), `${pub} missing from README commands`);
  for (const legacy of ["init", "onboard", "login", "release", "plan", "launch", "threads",
    "today", "tasks", "live", "report", "users", "insights", "instrument", "evidence",
    "connect", "connections", "credits", "pause", "resume", "portfolio", "placements", "network"])
    assert.doesNotMatch(commands, new RegExp(`getuser ${legacy}\\b`),
      `${legacy} promoted in the README commands section`);

  const channels = readFileSync(join(process.cwd(), "docs", "channels", "README.md"), "utf8");
  assert.doesNotMatch(channels, /`getuser (init|plan|live|report)`/);
  assert.doesNotMatch(channels, /getuser inbox (review|approve|edit|cancel)\b/,
    "the channel guide must not route readers to temporarily unavailable scripted decisions");
  assert.match(channels, /`getuser`/);
  assert.match(channels, /`getuser inbox`/);
  assert.match(readme, /MIGRATION\.md/, "README must point readers at the migration contract");

  const channelDocs = readdirSync(join(process.cwd(), "docs", "channels"))
    .filter((f) => f.endsWith(".md"));
  for (const file of channelDocs) {
    const doc = readFileSync(join(process.cwd(), "docs", "channels", file), "utf8");
    assert.doesNotMatch(doc, /getuser (plan|connect|connections|launch)\b/,
      `${file} must not send readers to retired commands`);
    assert.doesNotMatch(doc, /README\.md#walkthrough/,
      `${file} must not link to the retired walkthrough anchor`);
    if (doc.includes("## Connect · Key or connection fields"))
      assert.match(doc, /not available in this version|temporarily unavailable/,
        `${file} must not pretend key-based console connection exists yet`);
  }
});
