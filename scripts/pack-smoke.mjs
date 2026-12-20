// SWE-90 — packed-artifact gate. `npm pack` → exact tarball (no glob)
// → sha256 fingerprint → install into a clean project OUTSIDE the
// checkout → verifyInstalled() on the real bin with an isolated HOME.
// The tarball + fingerprint land in pack-artifact/ so the release
// workflow publishes EXACTLY the tested file, never a rebuild.
// Network/placements legacy handlers are deliberately NOT part of this
// gate (tests/legacy-compat.test.ts) — publication must not depend on
// retired commands.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { verifyInstalled } from "./verify-artifact.mjs";

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const fail = (msg) => { console.error(`smoke:pack FAIL — ${msg}`); process.exit(1); };
const ok = (msg) => console.log(`smoke:pack · ${msg}`);

// 1. Pack — the tarball name comes from npm's own output, never a glob.
const outDir = join(root, "pack-artifact");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const pack = spawnSync("npm", ["pack", "--silent", "--pack-destination", outDir],
  { cwd: root, encoding: "utf8" });
if (pack.status !== 0) fail(`npm pack exit ${pack.status}: ${pack.stderr}`);
const filename = pack.stdout.trim().split("\n").pop();
if (!filename || filename.includes("/") || !filename.endsWith(".tgz"))
  fail(`unexpected npm pack output: ${JSON.stringify(pack.stdout)}`);
const tgz = join(outDir, filename);
const fingerprint = createHash("sha256")
  .update(readFileSync(tgz)).digest("hex");
writeFileSync(join(outDir, "sha256.txt"), `${fingerprint}  ${filename}\n`);
writeFileSync(join(outDir, "artifact.json"),
  JSON.stringify({ file: filename, sha256: fingerprint,
                   version: pkg.version }, null, 2) + "\n");
ok(`packed ${filename} sha256:${fingerprint.slice(0, 12)}…`);

// 2. Install into a clean project outside the checkout.
const app = mkdtempSync(join(tmpdir(), "gu-packapp-"));
spawnSync("npm", ["init", "-y"], { cwd: app, stdio: "ignore" });
const inst = spawnSync("npm", ["install", tgz, "--silent"], { cwd: app, encoding: "utf8" });
if (inst.status !== 0) fail(`npm install exit ${inst.status}: ${inst.stderr}`);
ok("installed into an isolated project");

// 3. Verify the real installed bin.
try {
  for (const check of verifyInstalled({
    bin: join(app, "node_modules", ".bin", "getuser"),
    distEntry: join(app, "node_modules", "getuser-cli", "dist", "index.js"),
    version: pkg.version, root,
  })) ok(check);
} catch (err) { fail(err.message); }
console.log(`smoke:pack OK — getuser-cli@${pkg.version} ${filename} sha256:${fingerprint}`);
