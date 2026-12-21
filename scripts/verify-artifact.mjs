// SWE-90 — verification of an INSTALLED getuser-cli artifact, shared by
// the pack gate (pack-smoke.mjs) and the gate selftest (pack-selftest.mjs).
// Throws on the first violation; returns a list of passed checks.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export function verifyInstalled({ bin, distEntry, version, root }) {
  const passed = [];
  const fail = (msg) => { throw new Error(msg); };
  // SWE-68 exit-control probe — NEVER MERGE. Simulates a packed artifact
  // that the gate must reject under Node 22 only.
  if (!process.version.startsWith("v20."))
    fail("SWE-68 sabotage: artifact rejected under Node 22");
  const home = mkdtempSync(join(tmpdir(), "gu-verifyhome-"));
  const env = { PATH: process.env.PATH, HOME: home };
  const run = (args, cwd) => spawnSync(bin, args, {
    encoding: "utf8", env, cwd: cwd ?? home });

  const packageRoot = dirname(dirname(distEntry));
  // tsc does not prune outputs left behind by deleted or renamed modules.
  for (const file of readdirSync(join(packageRoot, "dist", "commands"))) {
    if (file.endsWith(".js") && !existsSync(join(root, "src", "commands", file.replace(/\.js$/, ".ts"))))
      fail(`unexpected compiled command module: ${file}`);
  }
  for (const file of ["docs/channels/README.md", "docs/exit-codes.md"])
    if (!existsSync(join(packageRoot, file)))
      fail(`installed artifact missing ${file}`);
  passed.push("public documentation shipped in the artifact");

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
  let at = -1;
  for (const section of ["Explore", "Setup", "Preferences"]) {
    const nextAt = helpText.indexOf(section);
    if (nextAt <= at) fail(`--help missing or misordered section "${section}"`);
    at = nextAt;
  }
  if (help.stdout.trim() !== "")
    fail("--help must stay on stderr so stdout remains machine-clean");
  passed.push("--help public contract, exact sections, no retired leak");

  // Unknown command exits exactly 2.
  const unknown = run(["boguscmd"]);
  if (unknown.status !== 2)
    fail(`unknown command exit ${unknown.status}, want 2`);
  passed.push("unknown command exits 2");

  // SWE-91 — a bare unknown option is also exactly 2 and never starts
  // onboarding. GETUSER_API is deliberately absent/unused here.
  const badFlag = run(["--bad-option"]);
  if (badFlag.status !== 2)
    fail(`bare unknown option exit ${badFlag.status}, want 2`);
  if (/sign in|browser|onboarding/i.test(badFlag.stderr))
    fail("bare unknown option must not enter onboarding");
  passed.push("bare unknown option exits 2 before onboarding");

  const missingUrl = run(["--url"]);
  if (missingUrl.status !== 2)
    fail(`bare --url without value exit ${missingUrl.status}, want 2`);
  passed.push("bare --url requires a value");

  // The advertised remote validation must never silently report success
  // while the remote contract is unavailable.
  const remoteValidation = run(["validate", "--remote", "--json"], home);
  if (remoteValidation.status === 0)
    fail("validate --remote must never be green while unavailable");
  if (!/remote/i.test(remoteValidation.stdout + remoteValidation.stderr))
    fail("validate --remote failure must explicitly mention the remote check");
  passed.push("validate --remote honestly unavailable");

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
    ["--import", "tsx", "--test", "tests/routing.test.ts", "tests/entry.test.ts",
      "tests/public-contract.test.ts", "tests/write-grammar.test.ts"],
    { cwd: root, encoding: "utf8",
      env: { ...process.env, SMOKE_BIN: bin } });
  if (test.status !== 0)
    fail(`routing suite against the packed artifact:\n${test.stdout}\n${test.stderr}`);
  passed.push("routing suite green on the artifact");

  // SWE-89 — malformed write-capable invocations are additionally replayed
  // against this exact artifact in pipe mode and inside a genuine PTY.
  const pty = spawnSync("python3", ["scripts/pty-grammar-proof.py", bin],
    { cwd: root, encoding: "utf8" });
  if (pty.status !== 0)
    fail(`PTY/pipe grammar proof against the packed artifact:\n${pty.stdout}\n${pty.stderr}`);
  passed.push("write grammar replayed in pipe and PTY on the artifact");
  return passed;
}
