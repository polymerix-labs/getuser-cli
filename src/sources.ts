// Consented local evidence collection — the mirror of the server's
// select_paths in app/src/services/intelligence/sources.py. Same
// buckets, same budgets, same exclusions: the CLI shows and sends
// exactly what the API would have picked remotely.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";

export const MAX_FILES = 40;
export const MAX_FILE_BYTES = 16 * 1024;
export const MAX_TOTAL_BYTES = 128 * 1024;
const MAX_DEPTH = 6;
const MAX_SCANNED = 5000;

const EXCLUDED_DIRS = new Set([
  "node_modules", "vendor", "dist", "build", "out", "coverage", ".git",
  ".next", ".venv", "venv", "target", "__pycache__", ".pytest_cache",
  ".mypy_cache", ".turbo", ".cache",
]);

const EXCLUDE_NAME =
  /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|poetry\.lock|pipfile\.lock|cargo\.lock|go\.sum|composer\.lock|gemfile\.lock|bun\.lockb|\.env(\..*)?|[^/]*\.(pem|key|p12|pfx|jks|keystore)|id_(rsa|ed25519|dsa|ecdsa)|credentials|.*\.min\.(js|css)|.*\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot|pdf|zip|tar|gz|mp[34]|mov|wasm|so|dll|dylib|exe|bin|sqlite3?|db))$/i;

const SECRET_RE =
  /(BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|gho_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|sk-[A-Za-z0-9]{32,})/;

const DOC_RE =
  /^(readme|changelog|changes|contributing|security|architecture|docs?\/.*|guide\/.*)(\.(md|mdx|rst|txt|adoc))?$/i;

const MANIFEST_NAMES = new Set([
  "package.json", "pyproject.toml", "setup.py", "setup.cfg",
  "requirements.txt", "requirements-dev.txt", "Cargo.toml", "go.mod",
  "pom.xml", "build.gradle", "build.gradle.kts", "composer.json",
  "Gemfile", "mix.exs", "pubspec.yaml", "deno.json", "deno.jsonc",
  "Dockerfile", "docker-compose.yml", "docker-compose.yaml",
  "vercel.json", "netlify.toml", "railway.toml", "fly.toml",
  "render.yaml", "next.config.js", "next.config.mjs", "next.config.ts",
  "vite.config.ts", "vite.config.js", "tsconfig.json",
]);

const CI_RE = /^\.github\/workflows\/[\w.-]+\.ya?ml$/i;
const ENTRY_RE =
  /^(src|lib|app|cmd|pkg|server|api|pages|bin|cli)\/[^/]*(main|index|app|cli|server|commands?)\.(ts|tsx|js|jsx|py|go|rs|rb|php|java)$/i;
const TEST_RE =
  /^(tests?|spec|__tests__|src\/.*\/tests?)\/[\w./-]+\.(py|ts|tsx|js|go|rs|rb)$/i;

export type LocalFile = { path: string; sha256: string; content: string };
export type LocalSources = {
  files: LocalFile[];
  bytes: number;
  skippedSecrets: number;
};

function walk(root: string): string[] {
  const found: string[] = [];
  const stack: [string, number][] = [["", 0]];
  let scanned = 0;
  while (stack.length && scanned < MAX_SCANNED) {
    const [dir, depth] = stack.pop()!;
    if (depth > MAX_DEPTH) continue;
    let entries;
    try {
      entries = readdirSync(join(root, dir || "."), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (scanned++ >= MAX_SCANNED) break;
      const rel = (dir ? dir + "/" : "") + e.name;
      if (e.isDirectory()) {
        // Dot-dirs are skipped except .github — workflows are evidence.
        const hidden = e.name.startsWith(".") && e.name !== ".github";
        if (!EXCLUDED_DIRS.has(e.name) && !hidden)
          stack.push([rel, depth + 1]);
      } else if (e.isFile() && !EXCLUDE_NAME.test(rel)) {
        found.push(rel);
      }
    }
  }
  return found;
}

function pick(paths: string[]): string[] {
  const picked: string[] = [];
  const seen = new Set<string>();
  const take = (pred: (p: string) => boolean, cap: number) => {
    for (const p of paths.slice().sort()) {
      if (picked.length >= MAX_FILES || cap <= 0 || seen.has(p)) continue;
      if (!pred(p)) continue;
      seen.add(p);
      picked.push(p);
      cap--;
    }
  };
  take((p) => DOC_RE.test(p), 12);
  take((p) => MANIFEST_NAMES.has(p.split("/").pop() ?? p), 12);
  take((p) => CI_RE.test(p), 4);
  take((p) => ENTRY_RE.test(p), 8);
  take((p) => TEST_RE.test(p), 4);
  return picked;
}

/** Collect the evidence worth analyzing under `root` (posix paths,
 * utf-8 only). Nothing here is sent — the caller displays the
 * manifest and uploads only after an explicit yes. */
export function collectLocalSources(root: string): LocalSources {
  const files: LocalFile[] = [];
  let bytes = 0;
  let skippedSecrets = 0;
  for (const rel of pick(walk(root))) {
    if (files.length >= MAX_FILES || bytes >= MAX_TOTAL_BYTES) break;
    let buf: Buffer;
    try {
      const st = statSync(join(root, rel.split("/").join(sep)));
      if (!st.isFile() || st.size > MAX_FILE_BYTES || st.size === 0) continue;
      buf = readFileSync(join(root, rel.split("/").join(sep)));
    } catch {
      continue;
    }
    // utf-8 only — binaries decode with U+FFFD and are dropped
    const content = buf.toString("utf8");
    if (content.includes("�")) continue;
    if (SECRET_RE.test(content)) {
      skippedSecrets++;
      continue;
    }
    const size = Buffer.byteLength(content, "utf8");
    if (bytes + size > MAX_TOTAL_BYTES) continue;
    files.push({
      path: rel,
      sha256: createHash("sha256").update(buf).digest("hex"),
      content: content.slice(0, MAX_FILE_BYTES),
    });
    bytes += size;
  }
  return { files, bytes, skippedSecrets };
}
