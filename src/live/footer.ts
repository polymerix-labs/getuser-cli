// The fixed footer — one implementation for Discover, Product, Learn.
//
// Line 1: source + stage + permitted excerpt (never reasoning, never a prompt).
// Line 2: context, sourced counter, shortcuts.
// Below 64 columns the footer collapses to one line without ever hiding
// the user's selection state. Animation runs only while an operation is
// proven by a real event; in idle the footer shows the last change and
// its age — never a spinner pretending to work.
import { dim, hi, ok, warn, paint } from "../out.js";

export type FooterState =
  | { mode: "working"; source?: string; stage?: string; excerpt?: string; counter?: string }
  | { mode: "idle"; lastChange?: string; at?: string }
  | { mode: "quota"; resumeAt?: string }
  | { mode: "paused"; reason?: string }
  | { mode: "offline"; sinceSeconds?: number }
  | { mode: "reconnecting"; attemptIn?: string }
  | { mode: "denied" }
  | { mode: "connecting" };

const stripCtl = (s: string): string => s.replace(/[\x00-\x1f\x7f]/g, " ").replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");
const clip = (s: string, n: number): string => (s.length > n ? s.slice(0, Math.max(0, n - 1)) + "…" : s);

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export function spinnerFrame(tick: number): string {
  return FRAMES[tick % FRAMES.length];
}

export function footerLines(state: FooterState, width: number, opts: { color: boolean; motion: boolean; tick: number; shortcuts?: string }): string[] {
  const w = Math.max(32, width);
  const shortcuts = opts.shortcuts ?? "↑↓ select · enter open · q quit";
  const spin = opts.motion ? spinnerFrame(opts.tick) + " " : "";

  let l1 = "";
  let l2 = "";
  switch (state.mode) {
    case "working": {
      const src = state.source ? `[${state.source}] ` : "";
      const stage = state.stage ?? "working";
      const budget = w - spin.length - src.length - stage.length - 6;
      const excerpt = state.excerpt ? " — " + clip(stripCtl(state.excerpt), Math.max(12, budget)) : "";
      l1 = `${spin}${hi(src)}${stage}${dim(excerpt)}`;
      l2 = `${state.counter ? `  ${state.counter} · ` : "  "}${dim(shortcuts)}`;
      break;
    }
    case "idle": {
      const age = state.at ? dim(` · ${state.at}`) : "";
      l1 = dim(`idle — last change: ${clip(stripCtl(state.lastChange ?? "nothing yet"), w - 28)}${age}`);
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
    case "quota": {
      l1 = warn(`paused on quota — resumes ${state.resumeAt ?? "when the window resets"}`);
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
    case "paused": {
      l1 = warn(`paused${state.reason ? ` — ${clip(stripCtl(state.reason), w - 14)}` : ""}`);
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
    case "offline": {
      const age = state.sinceSeconds != null ? ` — showing data ${state.sinceSeconds}s old` : "";
      l1 = warn(`offline${age}`);
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
    case "reconnecting": {
      l1 = warn(`reconnecting${state.attemptIn ? ` in ${state.attemptIn}` : ""} — view kept as-is`);
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
    case "denied": {
      l1 = paint("red", "access revoked — reconnecting won't help; check your session");
      l2 = `  q quit`;
      break;
    }
    case "connecting": {
      l1 = `${spin}${dim("connecting…")}`;
      l2 = `  ${dim(shortcuts)}`;
      break;
    }
  }

  // Narrow terminal: collapse to a single line — status wins over
  // shortcuts, the selection itself lives in the body above.
  if (w < 64) return [clip(stripCtl(l1) || stripCtl(l2), w)];
  return [clip(stripCtl(l1), w), clip(stripCtl(l2), w)];
}

export function paintFooter(lines: string[]): void {
  for (const l of lines) process.stderr.write(l + "\n");
}
