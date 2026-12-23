import { test } from "node:test";
import assert from "node:assert/strict";
import { PID, run, seen, stripProbes } from "./fixtures/routing.js";

async function expectRejected(args: string[]): Promise<void> {
  await seen(); // drain requests left by the previous scenario
  const r = run(args);
  assert.equal(r.status, 2,
    `${args.join(" ")} — stderr: ${r.stderr.slice(0, 240)}`);
  assert.match(r.stderr, /usage|unknown option|unexpected argument|requires|mutually exclusive/i);
  assert.equal(r.stdout, "");
  const journal = stripProbes(await seen());
  assert.deepEqual(journal, [],
    `${args.join(" ")} must not reach the API — got ${JSON.stringify(journal)}`);
}

const invalidPublic: [label: string, args: string[]][] = [
  ["inbox decision surplus", ["inbox", "approve", "act_1", "--yes", "extra"]],
  ["inbox edit missing content value", ["inbox", "edit", "act_1", "--content"]],
  ["inbox cancel unknown option", ["inbox", "cancel", "act_1", "--bogus"]],
  ["learn act unknown option", ["learn", "act", "lrn_1", "--channel", "devto", "--bogus"]],
  ["learn reject surplus", ["learn", "reject", "lrn_1", "--reason", "not true", "extra"]],
  ["product correct without motif", ["product", "correct", "gitlab-support", "--status", "experimental", "--yes"]],
  ["product correct invalid status", ["product", "correct", "gitlab-support", "--status", "bogus", "--reason", "why", "--yes"]],
  ["product correct surplus", ["product", "correct", "gitlab-support", "extra", "--status", "experimental", "--reason", "why"]],
  ["notifications missing hour value", ["notifications", "--daily", "--hour", "--json"]],
  ["notifications surplus", ["notifications", "--daily", "extra"]],
  ["notifications conflicting cadence", ["notifications", "--daily", "--weekly"]],
  ["notifications invalid hour", ["notifications", "--daily", "--hour", "25"]],
  ["notifications duplicate cadence", ["notifications", "--daily", "--daily"]],
  ["notifications empty category list", ["notifications", "--daily", "--categories", "inbox,,learn"]],
  ["notifications invalid category", ["notifications", "--daily", "--categories", "bogus"]],
  ["notifications duplicate category", ["notifications", "--daily", "--categories", "replies,replies"]],
  ["notifications invalid timezone", ["notifications", "--daily", "--tz", "Not/AZone"]],
  ["share missing on value", ["share", "--on", "--json"]],
  ["share empty toggle list", ["share", "--on", ","]],
  ["share unknown visibility key", ["share", "--on", "bogus"]],
  ["conflicting visibility", ["share", "--on", "calendar,score", "--off", "score"]],
  ["share surplus", ["share", "--on", "score", "extra"]],
  ["progress surplus", ["progress", "extra"]],
  ["sdk surplus", ["sdk", "extra"]],
  ["validate surplus", ["validate", "extra"]],
  ["discover conflicting modes", ["discover", "--once", "--live"]],
];

for (const [label, args] of invalidPublic) {
  test(`rejects ${label} before any request`, async () => {
    await expectRejected(args);
  });
}

for (const decision of ["review", "approve", "edit", "cancel"] as const) {
  test(`inbox filter value ${decision} stays a read`, async () => {
    const r = run(["inbox", "--kind", decision, "--json"]);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(stripProbes(await seen()), [
      { method: "GET", url: `/v1/projects/${PID}/inbox?kind=${decision}&limit=50`, body: null },
    ]);
  });

  test(`scripted inbox ${decision} refuses instead of falling back to the list`, async () => {
    await seen();
    const args = decision === "approve"
      ? ["inbox", decision, "act_1", "--yes"]
      : decision === "edit"
        ? ["inbox", decision, "act_1", "--content", "replacement"]
        : ["inbox", decision, "act_1"];
    const r = run(["inbox", "--json", ...args.slice(1)]);
    assert.equal(r.status, 2, r.stderr);
    assert.match(r.stderr, /temporarily unavailable|interactive `getuser inbox`/i);
    assert.equal(r.stdout, "");
    assert.deepEqual(await seen(), []);
  });
}

test("notifications configuration writes exactly one PUT with decoded values", async () => {
  await seen();
  const r = run(["notifications", "--daily", "--hour", "8", "--tz", "Europe/Paris",
    "--categories", "replies,tasks"]);
  assert.equal(r.status, 0, r.stderr);
  const journal = stripProbes(await seen());
  assert.deepEqual(journal.map((x) => `${x.method} ${x.url}`), [
    `GET /v1/projects/${PID}/notifications/prefs`,
    `PUT /v1/projects/${PID}/notifications/prefs`,
  ]);
  assert.deepEqual(journal[1].body, {
    frequency: "daily", hour: 8, timezone: "Europe/Paris",
    categories: ["replies", "tasks"],
  });
});

test("share toggles write exactly one PUT with decoded values", async () => {
  await seen();
  const r = run(["share", "--on", "calendar,score", "--off", "outcomes"]);
  assert.equal(r.status, 0, r.stderr);
  const journal = stripProbes(await seen());
  assert.deepEqual(journal.map((x) => `${x.method} ${x.url}`), [
    `PUT /v1/projects/${PID}/public-space/progress`,
  ]);
  assert.deepEqual(journal[0].body, { calendar: true, score: true, outcomes: false });
});

test("learn act writes exactly one drafted action after reading the learning", async () => {
  await seen();
  const r = run(["learn", "act", "lrn_1", "--channel", "devto"]);
  assert.equal(r.status, 0, r.stderr);
  const journal = stripProbes(await seen());
  assert.deepEqual(journal.map((x) => `${x.method} ${x.url}`), [
    `GET /v1/projects/${PID}/learnings`,
    `POST /v1/projects/${PID}/actions`,
  ]);
  const body = journal[1].body as { type?: string; channel?: string; evidence_ref?: string };
  assert.equal(body.type, "reply");
  assert.equal(body.channel, "devto");
  assert.equal(body.evidence_ref, "lrn_1");
});

test("inbox filtered consultation is a read and never a mutation", async () => {
  await seen();
  const r = run(["inbox", "--json", "--unread", "--kind", "reply",
    "--channel", "devto", "--no-interactive"]);
  assert.equal(r.status, 0, r.stderr);
  const journal = stripProbes(await seen());
  assert.equal(journal.length, 1);
  assert.equal(journal[0].method, "GET");
  assert.match(journal[0].url, new RegExp(`^/v1/projects/${PID}/inbox\\?`));
  assert.match(journal[0].url, /unread=true/);
  assert.match(journal[0].url, /kind=reply/);
  assert.match(journal[0].url, /channel=devto/);
});
