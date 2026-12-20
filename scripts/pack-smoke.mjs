// SWE-68 — packed-artifact smoke gate. `npm pack` → install the tarball
// into a clean project → run the routing suite against the INSTALLED
// dist/index.js (SMOKE_ENTRY) → assert --version/--help on the real bin.
// Fails CI before tagging and blocks the release publish job.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const fail = (msg) => { console.error(`smoke:pack FAIL — ${msg}`); process.exit(1); };

// 1. Pack and install into an isolated project.
const dist = mkdtempSync(join(tmpdir(), "gu-packdist-"));
const pack = spawnSync("npm", ["pack", "--silent", "--pack-destination", dist],
  { cwd: root, encoding: "utf8" });
if (pack.status !== 0) fail(`npm pack: ${pack.stderr}`);
const tgz = join(dist, pack.stdout.trim().split("\n").pop());
const app = mkdtempSync(join(tmpdir(), "gu-packapp-"));
spawnSync("npm", ["init", "-y"], { cwd: app, stdio: "ignore" });
const inst = spawnSync("npm", ["install", tgz, "--silent"], { cwd: app, encoding: "utf8" });
if (inst.status !== 0) fail(`npm install ${tgz}: ${inst.stderr}`);

// 2. The installed binary answers the basics.
const bin = join(app, "node_modules", ".bin", "getuser");
const distEntry = join(app, "node_modules", "getuser-cli", "dist", "index.js");
const version = spawnSync(bin, ["--version"], { encoding: "utf8" });
if (version.status !== 0 || !version.stdout.includes(pkg.version))
  fail(`--version: got ${version.stdout.trim()} want ${pkg.version}`);
const help = spawnSync(bin, ["--help"], { encoding: "utf8" });
const helpText = help.stdout + help.stderr; // human output lives on stderr
for (const pub of ["discover", "inbox", "learn", "product", "sdk", "validate"])
  if (!helpText.includes(`getuser ${pub}`)) fail(`--help missing getuser ${pub}`);
if (/getuser (plan|launch|init|threads|insights|instrument)\b/.test(helpText))
  fail("--help exposes a retired command");

// 3. The routing suite against the installed artifact.
const test = spawnSync(process.execPath,
  ["--import", "tsx", "--test", "tests/routing.test.ts", "tests/entry.test.ts"],
  { cwd: root, encoding: "utf8",
    env: { ...process.env, SMOKE_ENTRY: distEntry } });
if (test.status !== 0) {
  console.error(test.stdout);
  console.error(test.stderr);
  fail("routing suite against the packed artifact");
}
console.log(`smoke:pack OK — getuser-cli@${pkg.version} installed and routed correctly`);
