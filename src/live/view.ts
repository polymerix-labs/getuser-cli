// Shared live-view controller — one management of snapshot, cursor,
// keyboard and rendering for discover / product / learn (SWE-75).
//
// Modes, resolved BEFORE any network access:
//   TTY default          follow (live)
//   --once               finite render, exit 0
//   --live               explicit follow, even piped
//   piped, no --live     finite render (never animate a pipe)
//   --json               one JSON document on stdout, nothing else
//   --live --json        snapshot object then one JSON event per line
//   --once --live        rejected before the network, exit 2
//
// The first render always comes from data already persisted server-side
// — never from the stream — so even a silent stream leaves the user
// with the full picture. A reconnection never erases the view: the body
// stays exactly as it was, the footer alone tells the truth about the
// connection. q / Ctrl+C restore cursor, key mode and listeners even in
// the middle of a backoff sleep; the server-side worker is never
// touched by anything here.
import { isJson, printJson } from "../out.js";
import { consumeStream, type Frame, type StreamEvent } from "./sse.js";
import { footerLines, type FooterState } from "./footer.js";

export type Mode = "once" | "live" | "json" | "live-json";

export function resolveMode(argv: string[]): Mode {
  const once = argv.includes("--once");
  const live = argv.includes("--live");
  const json = isJson(argv);
  if (once && live) {
    process.stderr.write("\n  ✗ --once and --live are mutually exclusive — pick one.\n\n");
    process.exit(2);
  }
  if (json) return live ? "live-json" : "json";
  if (once) return "once";
  if (live) return "live";
  return process.stderr.isTTY ? "live" : "once";
}

export type StreamStatus =
  | { kind: "connecting" }
  | { kind: "live" }
  | { kind: "reconnecting"; inSeconds?: string }
  | { kind: "offline"; retryInSeconds?: number }
  | { kind: "denied"; code?: string }
  | { kind: "closed" };

export type ViewHooks<S> = {
  // First render: data already persisted server-side (REST reads only —
  // opening the view never triggers computation).
  initial: () => Promise<S>;
  // Merge one business event; return a human one-liner for the footer
  // or null when nothing visible changed.
  apply: (state: S, event: StreamEvent) => string | null;
  // Render the body to stderr. Called once up front, then only on
  // terminal resize — never per tick, never per event.
  render: (state: S) => void;
  // Incremental output for one event: the new lines are appended under
  // the existing body instead of reprinting the screen. When absent,
  // events only touch the footer.
  append?: (state: S, event: StreamEvent) => string[] | null;
  // JSON document for --json and the snapshot line of --live --json.
  toJson: (state: S) => unknown;
  // Engine status extracted from the snapshot frame — footer fodder.
  engineStatus?: (state: S, snap: Record<string, unknown>) => void;
  // Footer state from the body + connection status.
  footer: (state: S, stream: StreamStatus) => FooterState;
};

type Options = {
  base: string;
  project: string;
  engine: "discover" | "product" | "learn";
  shortcuts?: string;
  // SWE-94 — embedded callers (onboarding's first-scan watch) need q /
  // Ctrl-C to RETURN so the caller can finish its own bookkeeping;
  // top-level commands keep the historical process.exit behaviour.
  returnOnQuit?: boolean;
};

export async function runView<S>(argv: string[], opts: Options, hooks: ViewHooks<S>): Promise<void> {
  const mode = resolveMode(argv);

  // Finite modes — no stream is opened at all.
  if (mode === "once") {
    hooks.render(await hooks.initial());
    return;
  }
  if (mode === "json") {
    printJson(hooks.toJson(await hooks.initial()));
    return;
  }

  // Follow modes.
  const color = !!process.stderr.isTTY && !process.env.NO_COLOR;
  const motion = color && !process.env.CI && !process.env.GETUSER_NO_MOTION;
  const width = (): number => process.stderr.columns ?? 80;

  const state: S = await hooks.initial();
  let status: StreamStatus = { kind: "connecting" };
  let footerRows = 0;
  let tick = 0;
  let stopped = false;

  const eraseFooter = (): void => {
    if (!footerRows || !process.stderr.isTTY) return;
    process.stderr.write(`\x1b[${footerRows}A`);
    for (let i = 0; i < footerRows; i++) process.stderr.write("\x1b[2K" + (i < footerRows - 1 ? "\x1b[1B" : ""));
    process.stderr.write(`\x1b[${footerRows - 1}A\r`);
    footerRows = 0;
  };

  const drawFooter = (): void => {
    if (!process.stderr.isTTY || mode === "live-json" || stopped) return;
    eraseFooter();
    const lines = footerLines(hooks.footer(state, status), width(), { color, motion, tick, shortcuts: opts.shortcuts });
    for (const l of lines) process.stderr.write(l + "\n");
    footerRows = lines.length;
  };

  // Initial body render, then the footer takes the bottom lines.
  if (mode !== "live-json") {
    hooks.render(state);
  } else {
    process.stdout.write(JSON.stringify({ type: "snapshot", state: hooks.toJson(state) }) + "\n");
  }

  const redraw = (): void => {
    if (stopped) return;
    eraseFooter();
    if (mode !== "live-json") hooks.render(state);
    drawFooter();
  };

  // Keyboard and terminal restoration. Everything here is idempotent:
  // q and Ctrl+C during a backoff sleep restore exactly the same way.
  const abort = new AbortController();
  let cleaned = false;
  const cleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    stopped = true;
    eraseFooter();
    process.stderr.write("\x1b[?25h");
    if (process.stdin.isTTY) {
      try { process.stdin.setRawMode(false); } catch { /* already cooked */ }
    }
    process.stdin.removeAllListeners("data");
    process.stdin.pause();
  };
  const quit = (code: number): void => {
    cleanup();
    abort.abort();
    if (opts.returnOnQuit) return; // consumeStream unwinds → runView returns
    process.exit(code);
  };
  if (mode === "live" && process.stderr.isTTY && process.stdin.isTTY) {
    process.stderr.write("\x1b[?25l");
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", (buf: Buffer) => {
      const ch = buf.toString("utf8");
      if (ch === "q" || ch === "\x03") quit(0);
    });
  } else {
    process.on("SIGINT", () => quit(130));
  }
  process.on("SIGWINCH", redraw);

  const onFrame = (frame: Frame): void => {
    if (stopped) return;
    switch (frame.kind) {
      case "keepalive":
        return;
      case "resync":
        // Never fake being up to date: the fresh snapshot that follows
        // re-seeds the footer status; the body is NOT blanked meanwhile.
        return;
      case "revoked":
        status = { kind: "denied" };
        drawFooter();
        return;
      case "snapshot":
        hooks.engineStatus?.(state, frame.state);
        drawFooter();
        return;
      case "event": {
        const change = hooks.apply(state, frame.event);
        if (mode === "live-json") {
          process.stdout.write(JSON.stringify({ type: "event", cursor: frame.cursor, event: frame.event }) + "\n");
          return;
        }
        const lines = hooks.append?.(state, frame.event) ?? null;
        if (lines?.length) {
          // Incremental append: erase the footer, print the new rows
          // where they belong — under the body — then restore the footer.
          eraseFooter();
          for (const l of lines) process.stderr.write(l + "\n");
          drawFooter();
        } else if (change) {
          drawFooter();
        } else {
          drawFooter();
        }
        return;
      }
    }
  };

  const onState = (s: "connecting" | "live" | "reconnecting" | "offline" | "denied" | "closed", detail?: string): void => {
    if (stopped) return;
    status = s === "offline"
      ? { kind: "offline", retryInSeconds: detail ? Number(detail.replace(/\D/g, "")) : undefined }
      : s === "reconnecting"
        ? { kind: "reconnecting", inSeconds: detail }
        : s === "denied"
          ? { kind: "denied", code: detail }
          : ({ kind: s } as StreamStatus);
    drawFooter();
  };

  // Slow ticker — repaints the spinner while work is proven, ages the
  // data in offline mode. It only ever touches the footer lines, never
  // reprints the screen.
  const timer = setInterval(() => { if (!stopped) { tick++; drawFooter(); } }, 600);

  drawFooter();
  await consumeStream(opts.base, opts.project, opts.engine, { onFrame, onState, signal: abort.signal });
  clearInterval(timer);
  if (!stopped) quit(0);
}
