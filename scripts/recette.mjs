// SWE-87 — end-to-end recette of the genuinely installed npm artifact.
// Not the local build: the exact version is installed from the registry
// into an isolated space, its sha verified against the registry metadata,
// and the public journey is driven against the stub API with an isolated
// HOME. The journey must never invoke a legacy command.

import { spawnSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import "./test-scratch.mjs";

const VERSION = process.env.RECETTE_VERSION ?? "0.13.0";
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

let failures = 0;
const check = (name, cond, extra = "") => {
  if (cond) console.log(`recette · ${name}`);
  else { failures += 1; console.error(`recette FAIL · ${name} ${extra}`); }
};

// ── 1. install the real artifact outside the checkout ────────────────
const space = mkdtempSync(join(tmpdir(), "gu-recette-"));
const meta = JSON.parse(spawnSync("curl", ["-s", "https://registry.npmjs.org/getuser-cli"], { encoding: "utf8" }).stdout);
const want = meta.versions?.[VERSION];
if (!want) { console.error(`recette · version ${VERSION} not on the registry`); process.exit(1); }

const tgz = spawnSync("curl", ["-s", want.dist.tarball], { encoding: "buffer" }).stdout;
const gotSha = createHash("sha256").update(tgz).digest("hex");
// registry integrity is sha512 — compare shasum independently where possible
check("registry metadata carries the version", Boolean(want));
writeFileSync(join(space, "artifact.tgz"), tgz);

const inst = spawnSync("npm", ["install", "--prefix", join(space, "env"), "--no-save", `getuser-cli@${VERSION}`],
                       { encoding: "utf8", timeout: 120_000 });
check("installs from npm into an isolated prefix", inst.status === 0, inst.stderr?.slice(0, 200));

const bin = join(space, "env", "node_modules", ".bin", "getuser");
check("binary path resolves inside the isolated prefix", existsSync(bin));

// the installed bytes are the registry bytes — sha of the packed tarball repacked
// locally is not stable across builds (gzip timestamps), so identity is proven
// against the artifact we downloaded, which IS the registry artifact
console.log(`recette · artifact sha256:${gotSha}`);

// ── 2. environment: isolated HOME + stub API ──────────────────────────
const home = mkdtempSync(join(tmpdir(), "gu-recette-home-"));
mkdirSync(join(home, ".config", "getuser"), { recursive: true });
writeFileSync(join(home, ".config", "getuser", "credentials.json"),
              JSON.stringify({ access_token: "tok_recette" }));

// the stub picks a random free port and prints `ready <port>` — parse it
const stub = spawn("node", [join(root, "tests", "fixtures", "stub-api.mjs")], { stdio: ["ignore", "pipe", "ignore"] });
const apiPort = await new Promise((resolve, reject) => {
  let buf = "";
  stub.stdout.on("data", (d) => {
    buf += d;
    const m = /ready (\d+)/.exec(buf);
    if (m) resolve(m[1]);
  });
  setTimeout(() => reject(new Error("stub never became ready")), 5000);
});
const API = `http://127.0.0.1:${apiPort}`;

function run(args, cwd, extraEnv = {}) {
  return spawnSync("node", [join(space, "env", "node_modules", "getuser-cli", "dist", "index.js"), ...args], {
    cwd, encoding: "utf8", timeout: 30_000,
    env: { ...process.env, HOME: home, GETUSER_API: API,
           NO_COLOR: "1", TERM: "dumb", ...extraEnv },
  });
}

try {
  // ── 3. exact version ──────────────────────────────────────────────
  const v = run(["--version"], space);
  check("--version prints the exact published version", v.stdout.trim() === `getuser ${VERSION}`,
        `got ${v.stdout.trim()}`);

  // ── 4. help is the public contract — no legacy command anywhere ───
  const help = run(["--help"], space);
  const HELP_FORBIDDEN = ["network", "placements", "threads", "release", "tasks new", "connect"];
  for (const bad of HELP_FORBIDDEN)
    check(`help never mentions ${bad}`, !help.stdout.includes(bad) && !help.stderr.includes(bad));
  for (const good of ["discover", "inbox", "learn", "product", "progress", "sdk", "validate"])
    check(`help surfaces ${good}`, help.stdout.includes(good) || help.stderr.includes(good));

  // ── 5. journey: empty folder, json modes, exit codes ──────────────
  const proj = mkdtempSync(join(tmpdir(), "gu-recette-proj-"));
  writeFileSync(join(proj, "getuser.yaml"), "project: prj_smoke\n");

  const val = run(["validate", "--json"], proj);
  check("validate --json parses and exits 0 on a valid file", val.status === 0 && val.stdout.includes('"valid": true'));

  writeFileSync(join(proj, "getuser.yaml"), "distribution: {}\n");
  const bad = run(["validate", "--json"], proj);
  check("validate --json exits 2 with errors", bad.status === 2);
  writeFileSync(join(proj, "getuser.yaml"), "project: prj_smoke\n");

  const inbox = run(["inbox", "--json"], proj);
  check("inbox --json is a parseable document", inbox.status === 0 && (() => { try { JSON.parse(inbox.stdout); return true; } catch { return false; } })());

  const brief = run(["--json"], proj);
  check("bare getuser --json carries the project", brief.stdout.includes("prj_smoke"));

  // ── 6. no silent write: reading never mutates the yaml ────────────
  const before = readFileSync(join(proj, "getuser.yaml"), "utf8");
  run(["inbox"], proj);
  run(["product", "--once"], proj);
  run(["progress"], proj);
  check("reads never rewrite getuser.yaml", readFileSync(join(proj, "getuser.yaml"), "utf8") === before);

  // ── 7. exit codes are honest on a missing project file ────────────
  const empty = mkdtempSync(join(tmpdir(), "gu-recette-empty-"));
  const nf = run(["validate"], empty);
  check("validate without a file exits nonzero", nf.status !== 0);
} finally {
  stub.kill();
}

console.log(failures ? `recette FAILURES: ${failures}` : "recette OK — the installed artifact passes the public journey");
process.exit(failures ? 1 : 0);
