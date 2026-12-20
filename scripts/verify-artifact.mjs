// SWE-90 — verification of an INSTALLED getuser-cli artifact, shared by
// the pack gate (pack-smoke.mjs) and the gate selftest (pack-selftest.mjs).
// Throws on the first violation; returns a list of passed checks.
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function verifyInstalled({ bin, distEntry, version, root }) {
  const passed = [];
  const fail = (msg) => { throw new Error(msg); };
  const home = mkdtempSync(join(tmpdir(), "gu-verifyhome-"));
  const env = { PATH: process.env.PATH, HOME: home };
  const run = (args, cwd) => spawnSync(bin, args, {
    encoding: "utf8", env, cwd: cwd ?? home });

  // Exact version — a substring match is a defect.
  const v = run(["--version"]);
  if (v.status !== 0) fail(`--version exit ${v.status}`);
  if (v.stdout.trim() !== `getuser ${version}`)
    fail(`--version exact: got ${JSON.stringify(v.stdout.trim())} want "getuser ${version}"`);
  if (v.stderr.trim() !== "")
    fail(`--version must not write to stderr: ${JSON.stringify(v.stderr)}`);
  passed.push("--version exact");

  // Help on both streams, full public contract, no retired command.
  const help = run(["--help"]);
  if (help.status !== 0) fail(`--help exit ${help.status}`);
  const helpText = help.stdout + help.stderr;
  if (helpText.trim() === "") fail("--help produced nothing on either stream");
  for (const pub of ["discover", "inbox", "learn", "product", "progress",
                     "sdk", "validate", "notifications", "share", "logout"])
    if (!helpText.includes(pub)) fail(`--help missing "${pub}"`);
  for (const retired of ["plan", "launch", "init", "threads", "insights",
                         "instrument", "network", "placements", "evidence",
                         "tasks", "today", "credits", "portfolio", "connect",
                         "release", "users", "report"])
    if (new RegExp(`getuser ${retired}\\b`).test(helpText))
      fail(`--help leaks retired command "getuser ${retired}"`);
  if (!/While you build, Getuser finds your users/.test(helpText))
    fail("--help missing the product slogan");
  passed.push("--help public contract, no retired leak");

  // Unknown command exits exactly 2.
  const unknown = run(["boguscmd"]);
  if (unknown.status !== 2)
    fail(`unknown command exit ${unknown.status}, want 2`);
  passed.push("unknown command exits 2");

  // validate --json on a valid config: pure parseable JSON, exit 0.
  const proj = mkdtempSync(join(tmpdir(), "gu-verifyproj-"));
  writeFileSync(join(proj, "getuser.yaml"), "project: prj_pack\n");
  const valid = run(["validate", "--json"], proj);
  if (valid.status !== 0)
    fail(`validate --json on valid config exit ${valid.status}: ${valid.stderr}`);
  let parsed;
  try { parsed = JSON.parse(valid.stdout); }
  catch { fail(`validate --json stdout not parseable: ${JSON.stringify(valid.stdout)}`); }
  if (!parsed || typeof parsed !== "object" || !("errors" in parsed))
    fail("validate --json missing the errors field");
  passed.push("validate --json parseable, exit 0");

  // validate on a malformed config: non-zero exit.
  writeFileSync(join(proj, "getuser.yaml"), "project: [\n");
  const broken = run(["validate"], proj);
  if (broken.status === 0)
    fail("validate on a malformed config must not exit 0");
  passed.push("validate malformed exits non-zero");

  // The routing suite against the installed artifact.
  const test = spawnSync(process.execPath,
    ["--import", "tsx", "--test", "tests/routing.test.ts", "tests/entry.test.ts"],
    { cwd: root, encoding: "utf8",
      env: { ...process.env, SMOKE_ENTRY: distEntry } });
  if (test.status !== 0)
    fail(`routing suite against the packed artifact:\n${test.stdout}\n${test.stderr}`);
  passed.push("routing suite green on the artifact");
  return passed;
}
