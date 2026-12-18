// Terminal output: the human story goes to stderr, the --json document to stdout.
export const isJson = (argv: string[]): boolean => argv.includes("--json");

const tty = !!process.stderr.isTTY;
const color = tty && !process.env.NO_COLOR;
// Motion only for a human watching: never in CI, pipes or --json.
const motion = color && !process.env.CI && !process.env.GETUSER_NO_MOTION && !process.argv.includes("--json");
const truecolor = color && /truecolor|24bit/.test(process.env.COLORTERM ?? "");

const C: Record<string, string> = {
  reset: "\x1b[0m", bold: "\x1b[1m", dim: "\x1b[2m",
  cyan: "\x1b[36m", green: "\x1b[32m", yellow: "\x1b[33m", magenta: "\x1b[35m", red: "\x1b[31m",
};
export const paint = (c: keyof typeof C, s: string): string => (color ? C[c] + s + C.reset : s);
export const bold = (s: string): string => paint("bold", s);
export const dim = (s: string): string => paint("dim", s);
export const ok = (s: string): string => paint("green", s);
export const warn = (s: string): string => paint("yellow", s);
export const hi = (s: string): string => paint("cyan", s);
export const accent = (s: string): string => paint("magenta", s);

const w = (s: string): void => { process.stderr.write(s); };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const strip = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, "");
export const cols = (): number => Math.max(48, Math.min(process.stderr.columns ?? 80, 88));

export function printJson(value: unknown): void {
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
}
export function info(msg: string): void { w(msg + "\n"); }
export function fail(code: number, msg: string): never {
  w(`\n  ${paint("red", "✗")} ${msg}\n\n`);
  process.exit(code);
}

export function wrap(s: string, width: number): string[] {
  const out: string[] = [];
  for (const para of s.split("\n")) {
    let cur = "";
    for (const word of para.split(" ")) {
      if (strip(cur + " " + word).trim().length > width && cur) { out.push(cur.trim()); cur = word; }
      else cur += " " + word;
    }
    out.push(cur.trim());
  }
  return out;
}

// Cyan → violet gradient on the wordmark when the terminal can show it.
function gradient(s: string): string {
  if (!truecolor) return paint("cyan", bold(s));
  const from = [56, 189, 248], to = [192, 132, 252];
  return [...s].map((ch, i) => {
    const t = s.length > 1 ? i / (s.length - 1) : 0;
    const [r, g, b] = from.map((f, k) => Math.round(f + (to[k] - f) * t));
    return `\x1b[1;38;2;${r};${g};${b}m${ch}`;
  }).join("") + C.reset;
}

export function banner(line = "You build it. You run it. You distribute it."): void {
  w(`\n  ${gradient("▲ getuser")}\n  ${dim(line)}\n`);
}

export function head(title: string, aside?: string): void {
  w(`\n  ${bold(title)}${aside ? "  " + dim(aside) : ""}\n`);
}

export function say(text: string, indent = 2): void {
  // A leading mark ("✓ ", "● ") gets a hanging indent so wrapped lines align with the text.
  const hang = /^[^\w\s“"'(] /.test(strip(text)) ? 2 : 0;
  wrap(text, cols() - indent - 2 - hang).forEach((l, i) => w(" ".repeat(indent + (i ? hang : 0)) + l + "\n"));
}
export function note(text: string, indent = 2): void {
  for (const l of wrap(text, cols() - indent - 2)) w(" ".repeat(indent) + dim(l) + "\n");
}

export function kv(rows: [string, string][]): void {
  const width = Math.max(...rows.map(([k]) => k.length));
  for (const [k, v] of rows) w(`  ${dim(k.padEnd(width))}  ${v}\n`);
}

// One finished action, revealed as it completes.
export async function step(label: string, detail = "", mark: "ok" | "warn" = "ok"): Promise<void> {
  if (motion) {
    const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
    for (let i = 0; i < 3; i++) { w(`\r  ${hi(frames[i])} ${label}`); await sleep(70); }
    w("\r\x1b[2K");
  }
  const lines = wrap(detail, cols() - 6 - Math.max(label.length, 11));
  w(`  ${mark === "ok" ? ok("✓") : warn("!")} ${label.padEnd(11)} ${lines[0] ?? ""}\n`);
  for (const l of lines.slice(1)) w(" ".repeat(16) + l + "\n");
}

// Live status for real waiting: the label always states what is actually happening.
export function spinner(label: string): { update: (l: string) => void; stop: () => number } {
  const started = Date.now();
  let current = label;
  const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  let i = 0;
  const draw = (): void => {
    const s = Math.round((Date.now() - started) / 1000);
    w(`\r\x1b[2K  ${hi(frames[i++ % frames.length])} ${current} ${dim(`${s}s`)}`);
  };
  const timer = motion ? setInterval(draw, 90) : null;
  if (!motion) w(`  ${current}…\n`);
  return {
    update: (l) => { if (l !== current) { current = l; if (!motion) w(`  ${l}…\n`); } },
    stop: () => { if (timer) { clearInterval(timer); w("\r\x1b[2K"); } return Math.round((Date.now() - started) / 1000); },
  };
}

// The agent's own voice: each line lands like it's being said, not dumped.
export async function speak(text: string, opts: { indent?: number; delay?: number } = {}): Promise<void> {
  const indent = opts.indent ?? 2;
  const delay = motion ? (opts.delay ?? 14) : 0;
  for (const para of text.split("\n")) {
    for (const l of wrap(para, cols() - indent - 2)) {
      w(" ".repeat(indent) + l + "\n");
      if (delay) await sleep(delay);
    }
  }
}

// A setting, its value, and the reason it was chosen.
export function decision(key: string, value: string, why: string): void {
  w(`\n  ${hi("●")} ${bold(key)}  ${accent(value)}\n`);
  note(why, 4);
}

// Framed block for content that will leave the machine (a post, a snippet).
export function box(title: string, body: string[]): void {
  const width = cols() - 4;
  const inner = width - 4;
  const lines = body.flatMap((l) => (l === "" ? [""] : wrap(l, inner)));
  const top = `╭─ ${title} ${"─".repeat(Math.max(0, width - strip(title).length - 5))}╮`;
  w(`  ${dim(top)}\n`);
  for (const l of lines) w(`  ${dim("│")} ${l}${" ".repeat(Math.max(0, inner - strip(l).length))} ${dim("│")}\n`);
  w(`  ${dim("╰" + "─".repeat(width - 2) + "╯")}\n`);
}

// What the agent cannot do alone and asks the human for.
export function asks(needs: { type?: string; detail?: string }[]): void {
  if (!needs.length) return;
  head("What it asks from you");
  for (const n of needs) {
    const lines = wrap(n.detail ?? n.type ?? "", cols() - 8);
    w(`  ${accent("◇")} ${lines[0]}\n`);
    for (const l of lines.slice(1)) w(`    ${l}\n`);
  }
}

export function next(lines: [string, string][]): void {
  const width = Math.max(...lines.map(([c]) => c.length));
  for (const [cmd, what] of lines) w(`    ${bold(cmd.padEnd(width))}   ${dim(what)}\n`);
}
