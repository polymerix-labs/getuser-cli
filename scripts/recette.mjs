// SWE-87 / SWE-129 — end-to-end recette of the genuinely installed npm
// artifact. Not the local build: the exact published tarball is downloaded
// from the registry, its integrity (sha512) and shasum (sha1) are checked
// against the registry metadata, THAT FILE is installed into an isolated
// prefix, and the real `.bin/getuser` — never dist/index.js — drives the
// public journey against the stub API with an isolated HOME.
//
// RECETTE_VERSION pins the exact published version (the release pipeline
// always passes the tag version — never "latest").
// RECETTE_SELFTEST=1 runs the negative witnesses: six sabotaged artifacts
// must each turn the matrix red for the intended reason, and the intact
// artifact must stay green.

import { spawnSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync,
         realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import "./test-scratch.mjs";

const SELFTEST = process.env.RECETTE_SELFTEST === "1";
// The release pipeline always passes the exact tag version; a bare
// selftest/dispatch may fall back to the registry's latest.
const VERSION = process.env.RECETTE_VERSION
  ?? (spawnSync("npm", ["view", "getuser-cli", "version"], { encoding: "utf8" }).stdout.trim() || null);
if (!VERSION) { console.error("recette · could not resolve a published version"); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const PID = "prj_smoke";

const results = [];
const check = (name, cond, extra = "") => {
  results.push({ name, ok: Boolean(cond) });
  if (cond) console.log(`recette · ${name}`);
  else console.error(`recette FAIL · ${name} ${extra}`);
};

// ── 1. download the published tarball and verify registry integrity ───
const meta = JSON.parse(spawnSync("curl", ["-s", "https://registry.npmjs.org/getuser-cli"], { encoding: "utf8" }).stdout);
const want = meta.versions?.[VERSION];
if (!want?.dist?.tarball) { console.error(`recette · version ${VERSION} not on the registry`); process.exit(1); }
check("registry metadata carries the version", Boolean(want.dist.integrity && want.dist.shasum));

const tgz = spawnSync("curl", ["-s", want.dist.tarball], { encoding: "buffer" }).stdout;
const sha512 = `sha512-${createHash("sha512").update(tgz).digest("base64")}`;
const sha1 = createHash("sha1").update(tgz).digest("hex");
check("tarball sha512 matches registry integrity", sha512 === want.dist.integrity,
      `got ${sha512} want ${want.dist.integrity}`);
check("tarball sha1 matches registry shasum", sha1 === want.dist.shasum,
      `got ${sha1} want ${want.dist.shasum}`);

const space = mkdtempSync(join(tmpdir(), "gu-recette-"));
writeFileSync(join(space, "artifact.tgz"), tgz);

// ── 2. install THAT verified file into an isolated prefix ─────────────
const envDir = join(space, "env");
const inst = spawnSync("npm", ["install", "--prefix", envDir, "--no-save", "--no-audit", "--no-fund",
                               join(space, "artifact.tgz")],
                       { encoding: "utf8", timeout: 120_000 });
check("installs the verified tarball into an isolated prefix", inst.status === 0, inst.stderr?.slice(0, 200));

const pkgDir = join(envDir, "node_modules", "getuser-cli");
const bin = join(envDir, "node_modules", ".bin", "getuser");
check("binary path resolves inside the isolated prefix", existsSync(bin));
const binReal = existsSync(bin) ? realpathSync(bin) : "";
check("binary realpath stays inside the isolated prefix",
      binReal.startsWith(realpathSync(envDir) + "/"), binReal);

// ── 3. environment: isolated HOME + stub API ──────────────────────────
const home = mkdtempSync(join(tmpdir(), "gu-recette-home-"));
mkdirSync(join(home, ".config", "getuser"), { recursive: true });
writeFileSync(join(home, ".config", "getuser", "credentials.json"),
              JSON.stringify({ access_token: "tok_recette" }));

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
const allSeen = [];
const seen = async () => {
  const r = await fetch(`${API}/__seen`);
  const batch = await r.json();
  allSeen.push(...batch);
  return batch;
};

function run(args, cwd, extraEnv = {}) {
  const r = spawnSync(bin, args, {
    cwd, encoding: "utf8", timeout: 30_000,
    env: { ...process.env, HOME: home, GETUSER_API: API,
           NO_COLOR: "1", TERM: "dumb", ...extraEnv },
  });
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "",
           error: r.error };
}

// ── 4. the journey — every check a witness can turn red ───────────────
async function journey() {
  const before = results.length;
  const seenBase = allSeen.length;
  await seen(); // drain anything earlier phases recorded

  // exact version
  const v = run(["--version"], space);
  check("--version prints the exact published version", v.stdout.trim() === `getuser ${VERSION}`,
        `got ${JSON.stringify(v.stdout.trim())} status ${v.status}`);

  // help is the public contract — no legacy command anywhere
  const help = run(["--help"], space);
  const HELP_FORBIDDEN = ["network", "placements", "threads", "release", "tasks new", "connect"];
  for (const bad of HELP_FORBIDDEN)
    check(`help never mentions ${bad}`, !help.stdout.includes(bad) && !help.stderr.includes(bad));
  for (const good of ["discover", "inbox", "learn", "product", "progress", "sdk", "validate"])
    check(`help surfaces ${good}`, help.stdout.includes(good) || help.stderr.includes(good));

  const proj = mkdtempSync(join(tmpdir(), "gu-recette-proj-"));
  writeFileSync(join(proj, "getuser.yaml"), `project: ${PID}\n`);

  const val = run(["validate", "--json"], proj);
  check("validate --json parses and exits 0 on a valid file", val.status === 0 && val.stdout.includes('"valid": true'));

  writeFileSync(join(proj, "getuser.yaml"), "distribution: {}\n");
  const bad = run(["validate", "--json"], proj);
  check("validate --json exits 2 with errors", bad.status === 2);
  writeFileSync(join(proj, "getuser.yaml"), `project: ${PID}\n`);

  const inbox = run(["inbox", "--json"], proj);
  check("inbox --json is a parseable document", inbox.status === 0 && (() => { try { JSON.parse(inbox.stdout); return true; } catch { return false; } })());

  const brief = run(["--json"], proj);
  check("bare getuser --json carries the project", brief.stdout.includes(PID));

  // a counter must come from the API, never be invented client-side
  const disc = run(["discover", "--json"], proj);
  const discDoc = (() => { try { return JSON.parse(disc.stdout); } catch { return null; } })();
  check("discover counter is sourced from the API", disc.status === 0
        && discDoc?.summary?.scanned_total?.count === 140,
        `got ${disc.stdout.slice(0, 160)}`);

  // a write must reach the contracted route with the decoded body —
  // a command that only lists instead of acting turns this red.
  // needProject resolves the destination first: leading GET probes
  // (identity, authorized project read) are reads, not mutations —
  // the mutation set is still asserted exactly.
  const isProbe = (r) => r.method === "GET"
    && (r.url === "/v1/me" || /^\/v1\/projects\/[^/]+\/sdk$/.test(r.url));
  await seen();
  const share = run(["share", "--on", "calendar", "--json"], proj);
  const shareSeen = (await seen()).filter((r) => !isProbe(r));
  check("share --on exits 0", share.status === 0, share.stderr?.slice(0, 200));
  check("share --on issues exactly one decoded PUT",
        shareSeen.length === 1 && shareSeen[0].method === "PUT"
        && shareSeen[0].url === `/v1/projects/${PID}/public-space/progress`
        && shareSeen[0].body?.calendar === true,
        JSON.stringify(shareSeen));

  // reads never rewrite the yaml
  const before2 = readFileSync(join(proj, "getuser.yaml"), "utf8");
  run(["inbox"], proj);
  run(["product", "--once"], proj);
  run(["progress"], proj);
  check("reads never rewrite getuser.yaml", readFileSync(join(proj, "getuser.yaml"), "utf8") === before2);

  // every recorded call stays on the contracted /v1 prefix
  await seen();
  const offContract = allSeen.slice(seenBase).filter((r) => !/^\/v1\//.test(r.url));
  check("every API call stays on the contracted /v1 prefix",
        offContract.length === 0, JSON.stringify(offContract.slice(0, 3)));

  // honest exit codes on a missing project file
  const empty = mkdtempSync(join(tmpdir(), "gu-recette-empty-"));
  const nf = run(["validate"], empty);
  check("validate without a file exits nonzero", nf.status !== 0);

  return results.slice(before);
}

// ── 5. negative witnesses — each sabotage must turn its check red ─────
// Patches target the INSTALLED artifact only; originals are restored.
const dist = (f) => join(pkgDir, "dist", f);
const WITNESSES = [
  {
    name: "bad-bin",
    expect: "--version prints the exact published version",
    patch: () => writeFileSync(dist("index.js"),
      '#!/usr/bin/env node\nthrow new Error("SWE-129 sabotage: broken bin");\n'),
  },
  {
    name: "old-version",
    expect: "--version prints the exact published version",
    patch: () => {
      const f = join(pkgDir, "package.json");
      writeFileSync(f, readFileSync(f, "utf8").replace(`"version": "${VERSION}"`, '"version": "0.0.0-sabotage"'));
    },
  },
  {
    name: "nonzero-exit",
    expect: "--version prints the exact published version",
    patch: () => {
      const f = dist("index.js");
      const src = readFileSync(f, "utf8");
      writeFileSync(f, src.replace("#!/usr/bin/env node\n",
        '#!/usr/bin/env node\nprocess.exit(3);\n'));
    },
  },
  {
    name: "list-instead-of-act",
    expect: "share --on issues exactly one decoded PUT",
    patch: () => {
      const f = dist("commands/share.js");
      const src = readFileSync(f, "utf8");
      if (!src.includes('method: "PUT"')) throw new Error("share.js patch point missing");
      writeFileSync(f, src.replace('method: "PUT"', 'method: "GET"'));
    },
  },
  {
    name: "altered-route",
    expect: "every API call stays on the contracted /v1 prefix",
    patch: () => {
      const f = dist("api.js");
      const src = readFileSync(f, "utf8");
      if (!src.includes("fetch(BASE + path")) throw new Error("api.js patch point missing");
      writeFileSync(f, src.replace("fetch(BASE + path", 'fetch(BASE + "/v0" + path'));
    },
  },
  {
    name: "counter-without-source",
    expect: "discover counter is sourced from the API",
    patch: () => {
      const f = dist("api.js");
      const src = readFileSync(f, "utf8");
      if (!src.includes("return json;")) throw new Error("api.js patch point missing");
      writeFileSync(f, src.replace("return json;",
        'if (json && typeof json === "object" && "scanned_total" in json) json.scanned_total.count = 99999;\n    return json;'));
    },
  },
];

const originals = new Map();
const snapshot = (files) => {
  for (const f of files) if (!originals.has(f)) originals.set(f, readFileSync(f));
};
const restoreAll = () => {
  for (const [f, buf] of originals) writeFileSync(f, buf);
  originals.clear();
};

try {
  if (SELFTEST) {
    let allOk = true;
    for (const w of WITNESSES) {
      const touched = w.name === "bad-bin" || w.name === "nonzero-exit"
        ? [dist("index.js")]
        : w.name === "old-version" ? [join(pkgDir, "package.json")]
        : w.name === "list-instead-of-act" ? [dist("commands/share.js")]
        : [dist("api.js")];
      snapshot(touched);
      w.patch();
      const runResults = await journey();
      const failed = runResults.filter((r) => !r.ok).map((r) => r.name);
      const hit = failed.some((n) => n === w.expect || n.includes(w.expect));
      const red = failed.length > 0 && hit;
      if (!red) allOk = false;
      console.log(`recette:selftest · ${w.name} ${red ? "rejected" : "NOT REJECTED"} — ${failed.length} check(s) red` +
                  (red ? ` (expected "${w.expect}")` : `, wanted "${w.expect}", got: ${failed.slice(0, 5).join(" | ")}`));
      restoreAll();
      await seen();
    }
    const intact = await journey();
    const intactOk = intact.every((r) => r.ok);
    if (!intactOk) allOk = false;
    console.log(`recette:selftest · intact artifact ${intactOk ? "accepted" : "REJECTED"} (${intact.length} checks)`);
    console.log(allOk ? "recette:selftest OK — every witness turned the matrix red, intact stayed green"
                      : "recette:selftest FAIL — a witness escaped or the intact artifact went red");
    process.exit(allOk ? 0 : 1);
  }

  const runResults = await journey();
  const failures = runResults.filter((r) => !r.ok).length;
  console.log(failures ? `recette FAILURES: ${failures}` : "recette OK — the installed artifact passes the public journey");
  process.exit(failures ? 1 : 0);
} finally {
  stub.kill();
  rmSync(space, { recursive: true, force: true });
  rmSync(home, { recursive: true, force: true });
}
