import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { dim, hi, info, note, ok, warn, spinner } from "./out.js";
import { spinnerFrame } from "./live/footer.js";

// Update check — runs once per command, never blocks it: the registry
// read has a hard timeout, every failure is silent, and a pipe or CI
// gets at most a one-line note. Interactive runs get an animated
// yes/no prompt; the answer is remembered for a day so a "no" is not
// re-asked on every keystroke.

const REGISTRY = "https://registry.npmjs.org/getuser-cli/latest";
const CHECK_EVERY_MS = 24 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 1800;

type Cache = { checked_at?: string; latest?: string; declined?: string; declined_at?: string; notified?: string };

function cacheFile(): string {
  return join(homedir(), ".config", "getuser", "update-check.json");
}

function readCache(): Cache {
  try { return JSON.parse(readFileSync(cacheFile(), "utf8")) as Cache; } catch { return {}; }
}

function writeCache(c: Cache): void {
  try {
    mkdirSync(join(homedir(), ".config", "getuser"), { recursive: true });
    writeFileSync(cacheFile(), JSON.stringify(c, null, 2), { mode: 0o600 });
  } catch { /* cache is a hint — never an error */ }
}

export function localVersion(): string {
  try {
    const { version } = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };
    return version;
  } catch {
    return "0.0.0";
  }
}

// Strict numeric compare on x.y.z — anything unparsable sorts older.
export function versionNewer(a: string, b: string): boolean {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  }
  return false;
}

async function fetchLatest(fetchFn: typeof fetch): Promise<string | null> {
  try {
    const res = await fetchFn(REGISTRY, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!res.ok) return null;
    const body = await res.json() as { version?: string };
    return typeof body.version === "string" ? body.version : null;
  } catch {
    return null;
  }
}

function installLatest(): number {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const r = spawnSync(npm, ["install", "-g", "getuser-cli@latest"], { stdio: "inherit" });
  return r.status ?? 1;
}

export async function maybeOfferUpdate(opts: {
  env?: NodeJS.ProcessEnv;
  tty?: boolean;
  fetchFn?: typeof fetch;
  ask?: (q: string) => Promise<string>;
  install?: () => number | Promise<number>;
  now?: number;
} = {}): Promise<void> {
  const env = opts.env ?? process.env;
  // A custom API means a dev or test environment — the update channel
  // is the public npm registry, irrelevant there.
  if (env.GETUSER_NO_UPDATE_CHECK || env.CI || env.GETUSER_API) return;
  const tty = opts.tty ?? !!process.stdin.isTTY;
  const fetchFn = opts.fetchFn ?? fetch;
  const install = opts.install ?? installLatest;
  const now = opts.now ?? Date.now();
  const local = localVersion();
  const cache = readCache();
  const fresh = cache.checked_at && now - Date.parse(cache.checked_at) < CHECK_EVERY_MS;

  // A stale cache means we don't know yet whether an update exists —
  // check once, with a spinner so the wait reads as work, not lag.
  if (!fresh || !cache.latest) {
    const spin = spinner("Checking for updates");
    const latest = await fetchLatest(fetchFn);
    spin.stop();
    if (latest) {
      cache.latest = latest;
      cache.checked_at = new Date(now).toISOString();
      writeCache(cache);
    }
  }
  const latest = cache.latest;
  if (!latest || !versionNewer(latest, local)) return;

  // Declined this exact version recently — respect the answer.
  if (cache.declined === latest && cache.declined_at
      && now - Date.parse(cache.declined_at) < CHECK_EVERY_MS) return;

  if (!tty) {
    // A pipe gets information, never a prompt — and at most one note
    // per version so logs don't repeat it forever.
    if (cache.notified !== latest) {
      note(`getuser ${latest} is available — npm install -g getuser-cli`, 0);
      cache.notified = latest;
      writeCache(cache);
    }
    return;
  }

  // Only the real stdin prompt touches process.stdin — a 'data' listener
  // resumes the stream and would keep a piped/test process alive forever.
  const realPrompt = !opts.ask;
  const ask = opts.ask ?? await (async () => {
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    const fn = async (q: string) => rl.question(q);
    return Object.assign(fn, { close: () => { rl.close(); process.stdin.pause(); } });
  })();

  info("");
  note(`${hi(`getuser ${latest}`)} is available — you have ${local}.`, 0);
  // The question carries its own spinner: the wait for the answer is
  // real work (the user is reading), so it animates like every other
  // prompt in the CLI.
  let tick = 0;
  const animate = process.stderr.isTTY && !env.NO_COLOR && !env.CI;
  const timer = animate ? setInterval(() => {
    process.stderr.write(`\r\x1b[2K  ${spinnerFrame(++tick)} Update now? `);
  }, 120) : undefined;
  const stop = () => { if (timer) { clearInterval(timer); process.stderr.write("\r\x1b[2K"); } };
  if (realPrompt) process.stdin.once("data", stop);
  let answer = "";
  try {
    answer = (await ask(`  ${animate ? spinnerFrame(0) : ">"} Update now? ${dim("[y/N]")} `)).trim().toLowerCase();
  } finally {
    stop();
    if (realPrompt) process.stdin.removeListener("data", stop);
    (ask as { close?: () => void }).close?.();
  }

  // Only an explicit yes installs — a bare Enter must never trigger a
  // global npm install the user did not actually ask for.
  if (answer !== "y" && answer !== "yes") {
    cache.declined = latest;
    cache.declined_at = new Date(now).toISOString();
    writeCache(cache);
    return;
  }

  const spin = spinner(`Updating to getuser ${latest}`);
  const status = await install();
  spin.stop();
  if (status === 0) {
    info(`  ${ok("✓")} Updated to getuser ${latest} — this run still uses ${local}; the next one picks it up.`);
    cache.notified = latest;
    writeCache(cache);
  } else {
    info(`  ${warn("!")} Update failed — run \`npm install -g getuser-cli@latest\` yourself.`);
  }
}
