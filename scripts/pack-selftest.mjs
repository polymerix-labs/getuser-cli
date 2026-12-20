// SWE-90 — proof that the pack gate actually bites. Installs the real
// artifact once, then applies five sabotage scenarios to copies of the
// installed package and asserts verifyInstalled() REJECTS each one:
//   1. substring version  — bin reports "0.x.y-rc1", the old
//      `.includes(version)` check would have passed; exact match must not
//   2. broken bin         — corrupted dist makes every command crash
//   3. altered route      — a mutation hits a wrong endpoint
//   4. retired leak       — help output mentions a retired command
//   5. missing migration  — the README link targets a file absent from the package
// Then asserts the pristine copy PASSES. A gate that cannot fail is not
// a gate.
import { spawnSync } from "node:child_process";
import { cpSync, lstatSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { verifyInstalled } from "./verify-artifact.mjs";

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const fail = (msg) => { console.error(`pack:selftest FAIL — ${msg}`); process.exit(1); };

// Install the real artifact once.
const dist = mkdtempSync(join(tmpdir(), "gu-selfdist-"));
const pack = spawnSync("npm", ["pack", "--silent", "--pack-destination", dist],
  { cwd: root, encoding: "utf8" });
if (pack.status !== 0) fail(`npm pack: ${pack.stderr}`);
const tgz = join(dist, pack.stdout.trim().split("\n").pop());
const pristine = mkdtempSync(join(tmpdir(), "gu-selfapp-"));
spawnSync("npm", ["init", "-y"], { cwd: pristine, stdio: "ignore" });
const inst = spawnSync("npm", ["install", tgz, "--silent"], { cwd: pristine, encoding: "utf8" });
if (inst.status !== 0) fail(`npm install: ${inst.stderr}`);

function prepare(mutate) {
  const app = mkdtempSync(join(tmpdir(), "gu-selfmut-"));
  cpSync(pristine, app, { recursive: true });
  // npm may link .bin/getuser with an ABSOLUTE target when installing
  // from a local tarball — the copy would keep executing the pristine
  // original. Rebind it inside the copy before mutating.
  const binPath = join(app, "node_modules", ".bin", "getuser");
  if (lstatSync(binPath).isSymbolicLink()) {
    rmSync(binPath);
    symlinkSync("../getuser-cli/dist/index.js", binPath);
  }
  const pkgDir = join(app, "node_modules", "getuser-cli");
  mutate(pkgDir);
  return {
    bin: join(app, "node_modules", ".bin", "getuser"),
    distEntry: join(pkgDir, "dist", "index.js"),
    version: pkg.version, root,
  };
}

function expectRejected(name, mutate, pattern) {
  const ctx = prepare(mutate);
  try {
    verifyInstalled(ctx);
    fail(`${name}: gate ACCEPTED a sabotaged artifact`);
  } catch (err) {
    if (!pattern.test(err.message))
      fail(`${name}: rejected but for the wrong reason — ${err.message.slice(0, 200)}`);
    console.log(`pack:selftest · ${name} rejected — ${err.message.split("\n")[0].slice(0, 90)}`);
  }
}

// 1. Substring version — the installed package.json carries a suffix:
// `--version` prints it verbatim, so exact equality must bite where
// `.includes()` would not.
expectRejected("substring version", (pkgDir) => {
  const p = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  p.version = `${p.version}-rc1`;
  writeFileSync(join(pkgDir, "package.json"), JSON.stringify(p, null, 2));
}, /version exact/);

// 2. Broken bin — corrupted dist entry makes everything crash.
expectRejected("broken bin", (pkgDir) => {
  writeFileSync(join(pkgDir, "dist", "index.js"), "this is not javascript(((");
}, /version exit/);

// 3. Altered route — task creation hits a wrong endpoint.
expectRejected("altered route", (pkgDir) => {
  const f = join(pkgDir, "dist", "commands", "tasks.js");
  const src = readFileSync(f, "utf8");
  if (!src.includes("/tasks`")) throw new Error("mutation point missing");
  writeFileSync(f, src.replace("/tasks`", "/wrong-tasks`"));
}, /routing suite/);

// 4. Retired leak — help output mentions a retired command.
expectRejected("retired leak", (pkgDir) => {
  const f = join(pkgDir, "dist", "commands", "help.js");
  const src = readFileSync(f, "utf8");
  const point = "getuser [command] [options]";
  if (!src.includes(point)) throw new Error("mutation point missing");
  writeFileSync(f, src.replace(point, "getuser network"));
}, /leaks retired command/);

// 5. Missing migration contract — the README points at a file that is
// absent from the installed package.
expectRejected("missing migration contract", (pkgDir) => {
  rmSync(join(pkgDir, "MIGRATION.md"), { force: true });
}, /missing MIGRATION\.md/);

// The pristine copy must pass — a gate that rejects everything is useless.
try {
  const checks = verifyInstalled({
    bin: join(pristine, "node_modules", ".bin", "getuser"),
    distEntry: join(pristine, "node_modules", "getuser-cli", "dist", "index.js"),
    version: pkg.version, root,
  });
  console.log(`pack:selftest · pristine artifact accepted (${checks.length} checks)`);
} catch (err) { fail(`pristine artifact REJECTED — ${err.message.slice(0, 200)}`); }
console.log("pack:selftest OK — the gate bites on sabotage and passes on the real artifact");
