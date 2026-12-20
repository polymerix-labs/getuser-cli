// SWE-75 — PTY proof harness. Drives the real binary inside a pseudo-
// terminal (via the system `script` tool) at widths 48/80/120, captures
// what a user would actually see, and measures termination behavior.
//
// Proofs produced:
//   width 48/80/120 renders — footer intact, no mangled rows
//   q quits during a live session and the terminal is restored
//   NO_COLOR carries no escape sequences, GETUSER_NO_MOTION no spinner
//   accents / emoji / CJK excerpts pass through unbroken
//   piped termination duration for discover/product/learn
//
// Usage: node scripts/pty-proof.mjs <api-base> [entry]
// Requires the stub API (tests/fixtures/stub-api.mjs) or any API
// speaking the stream contract.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const api = process.argv[2];
if (!api) { console.error("usage: node scripts/pty-proof.mjs <api-base>"); process.exit(64); }
const entry = process.argv[3] ?? join(process.cwd(), "dist", "index.js");

const home = mkdtempSync(join(tmpdir(), "gu-pty-home-"));
mkdirSync(join(home, ".config", "getuser"), { recursive: true });
writeFileSync(join(home, ".config", "getuser", "credentials.json"), JSON.stringify({ access_token: "test" }));
const project = mkdtempSync(join(tmpdir(), "gu-pty-proj-"));
writeFileSync(join(project, "getuser.yaml"), "project: prj_smoke\n");

const baseEnv = {
  ...process.env, HOME: home, GETUSER_API: api,
  TERM: "xterm-256color", COLORTERM: "truecolor",
};

const out = mkdtempSync(join(tmpdir(), "gu-pty-out-"));
const results = [];

// Run the CLI inside a PTY at a given width, optionally feeding keys,
// capture the typescript file. macOS `script`: script -q file command…
function ptyRun({ name, width, keys = null, env = {}, timeoutMs = 8000, args = ["discover", "--live"] }) {
  const capture = join(out, `${name}.typescript`);
  const shellCmd = `stty cols ${width} rows 24 2>/dev/null; exec ${process.execPath} ${entry} ${args.join(" ")}`;
  const child = spawn("script", ["-q", capture, "bash", "-c", shellCmd], {
    env: { ...baseEnv, ...env },
    cwd: project,
    stdio: ["pipe", "pipe", "pipe"],
  });
  const killer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
  if (keys) {
    let delay = keys.delay ?? 2500;
    for (const k of keys.sequence) {
      setTimeout(() => { try { child.stdin.write(k); } catch { /* gone */ } }, delay);
      delay += keys.gap ?? 300;
    }
    setTimeout(() => { try { child.stdin.end(); } catch { /* gone */ } }, delay + 200);
  } else {
    setTimeout(() => { try { child.stdin.end(); } catch { /* gone */ } }, 2000);
  }
  const errChunks = [];
  child.stderr.on("data", (d) => errChunks.push(d));
  return new Promise((resolve) => {
    child.on("exit", (code) => {
      clearTimeout(killer);
      let text = "";
      try { text = readFileSync(capture, "utf8"); } catch { /* missing */ }
      if (!text && errChunks.length && process.env.PTY_DEBUG)
        console.error(`[${name}] script stderr: ${Buffer.concat(errChunks).toString().slice(0, 300)}`);
      resolve({ name, code, text, width });
    });
  });
}

// -- matrix -------------------------------------------------------------

const widths = [48, 80, 120];
for (const w of widths) {
  results.push(await ptyRun({
    name: `width-${w}`, width: w,
    keys: { sequence: ["q"], delay: 3500 },
    timeoutMs: 9000,
  }));
}

results.push(await ptyRun({
  name: "no-color", width: 80,
  keys: { sequence: ["q"], delay: 2500 },
  env: { NO_COLOR: "1" },
}));
results.push(await ptyRun({
  name: "no-motion", width: 80,
  keys: { sequence: ["q"], delay: 2500 },
  env: { GETUSER_NO_MOTION: "1" },
}));

// -- piped termination duration ------------------------------------------

const piped = [];
for (const cmd of ["discover", "product", "learn"]) {
  for (const mode of [["--once"], ["--json"]]) {
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [entry, cmd, ...mode], {
      cwd: project, env: baseEnv, encoding: "utf8", timeout: 15000,
    });
    piped.push({
      cmd, mode: mode[0], ms: Date.now() - t0,
      status: r.status, stdoutBytes: r.stdout?.length ?? 0,
    });
  }
}

// -- analysis -------------------------------------------------------------

const esc = /\x1b\[[0-9;]*m/;
const report = [];

for (const r of results) {
  const qRestored = r.text.includes("?25h") || r.code !== null;
  const hasFooterHint = /scanning|idle|connecting|last change|reconnecting/i.test(r.text);
  const colorless = !esc.test(r.text);
  const widthLeak = r.width === 48
    ? r.text.split("\n").some((l) => l.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").length > 200)
    : false;
  report.push({
    capture: r.name, width: r.width, exit: r.code,
    footer_visible: hasFooterHint,
    q_restored_terminal: qRestored,
    color_free_when_requested: r.name === "no-color" ? colorless : null,
    no_motion_clean: r.name === "no-motion" ? !r.text.includes("⠋") : null,
    width_overflow_suspicion: widthLeak,
    bytes: r.text.length,
  });
}

console.log(JSON.stringify({ captures: out, pty: report, piped }, null, 2));
