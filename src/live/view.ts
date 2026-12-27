// Shared live-view controller — one management of snapshot, cursor,
// keyboard and rendering for discover / product / learn (SWE-75/101).
//
// Modes, resolved BEFORE any network access:
//   TTY default          follow (live)
//   --once               finite render, exit 0
//   --live               explicit follow, even piped
//   piped, no --live     finite render (never animate a pipe)
//   --json               one JSON document on stdout, nothing else
//   --live --json        snapshot object then one typed JSON line per
//                        frame (event/resync/revoked/error), cursor kept
//   --once --live        rejected before the network, exit 2
//
// Exit codes, stable for scripts:
//   0  clean finish / user quit
//   2  incompatible options (decided before the network)
//   3  access refused — 401/403 or a revoked frame; never loops
//   5  definitive unavailability — 404/410; retries are pointless
//
// The first render always comes from data already persisted server-side
// — never from the stream — so even a silent stream leaves the user
// with the full picture. A reconnection never erases the view: the body
// stays exactly as it was, the footer alone tells the truth about the
// connection. A resync frame invalidates the old bound and RELOADS the
// whole projection (initial() again) before diffusion resumes — no
// silent gap. q / Ctrl+C restore cursor, key mode and listeners even in
// the middle of a backoff sleep; the server-side worker is never
// touched by anything here.
import { ApiError } from "../api.js";
import { isJson, printJson, hi, dim } from "../out.js";
import { consumeStream, type Frame, type StreamEvent } from "./sse.js";
import { footerLines, type FooterState } from "./footer.js";
import { clip as clipCells } from "./cells.js";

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

// Map a fetch failure of the initial REST read to the documented codes:
// access refused → 3, definitive unavailability → 5, anything else
// propagates (a crash is not a contract code).
function exitForInitialError(err: unknown): never {
  if (err instanceof ApiError) {
    if (err.status === 401 || err.status === 403) process.exit(3);
    if (err.status === 404 || err.status === 410) process.exit(5);
  }
  throw err;
}

export type StreamStatus =
  | { kind: "connecting" }
  | { kind: "live" }
  | { kind: "reconnecting"; inSeconds?: string }
  | { kind: "offline"; retryInSeconds?: number }
  | { kind: "denied"; code?: string }
  | { kind: "closed" };

// One navigable row of the selection region: a stable business id, a
// single-line summary, and the detail lines emitted when the user
// opens it (Enter). The id is the anchor: insertions above and
// reconnections never move a selection to another item.
export type ViewItem = {
  id: string;
  line: string;
  open?: string[];
};

export type ViewHooks<S> = {
  // First render AND resync reload: data already persisted server-side
  // (REST reads only — opening the view never triggers computation).
  initial: () => Promise<S>;
  // Merge one business event; return a human one-liner for the footer
  // or null when nothing visible changed.
  apply: (state: S, event: StreamEvent) => string | null;
  // Render the body to stderr. Called once up front, then only on
  // resync — never per tick, never per event.
  render: (state: S) => void | Promise<void>;
  liveSummary?: (state: S) => string[];
  refreshSummary?: (state: S) => Promise<void>;
  // Incremental output for one event: the new lines are appended under
  // the existing body instead of reprinting the screen. When absent,
  // events only touch the footer.
  append?: (state: S, event: StreamEvent) => string[] | null;
  // The navigable item list rendered between body and footer (live TTY
  // only): ↑/↓ move a selection anchored by id, Enter emits the item's
  // `open` lines into the permanent record, Esc drops the selection.
  items?: (state: S) => ViewItem[];
  // Bounded reload of the item projection after an event — e.g. a newly
  // qualified card must become navigable without waiting for a resync.
  // Runs before syncItems; a failure keeps the last good projection.
  refreshItems?: (state: S, event: StreamEvent) => Promise<void>;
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
    let s: S;
    try { s = await hooks.initial(); } catch (err) { exitForInitialError(err); }
    await hooks.render(s!);
    return;
  }
  if (mode === "json") {
    let s: S;
    try { s = await hooks.initial(); } catch (err) { exitForInitialError(err); }
    printJson(hooks.toJson(s!));
    return;
  }

  // Follow modes.
  const color = !!process.stderr.isTTY && !process.env.NO_COLOR;
  const motion = color && !process.env.CI && !process.env.GETUSER_NO_MOTION;
  const width = (): number => process.stderr.columns ?? 80;

  let state: S;
  try { state = await hooks.initial(); } catch (err) { exitForInitialError(err); }
  let status: StreamStatus = { kind: "connecting" };
  let footerRows = 0;
  let regionRows = 0;
  let tick = 0;
  let stopped = false;

  // --- selection region (id-anchored navigation) -------------------
  const nav = !!hooks.items;
  let items: ViewItem[] = [];
  let selectedId: string | null = null;
  let anchor = 0; // first item index visible in the viewport
  const VIEWPORT = 8;

  const syncItems = (): boolean => {
    if (!nav) return false;
    const prev = items.length;
    items = hooks.items!(state!) ?? [];
    if (selectedId != null && !items.some((i) => i.id === selectedId)) {
      // Deletion: select the neighbor at the same index, else the last
      // one, else the region falls back to its empty state.
      const idx = Math.min(anchor, items.length - 1);
      selectedId = items.length ? items[Math.max(0, idx)]!.id : null;
    }
    return items.length !== prev;
  };

  const regionLines = (): string[] => {
    if (!nav || !items.length) return [];
    const rows = Math.min(items.length, VIEWPORT);
    const sel = items.findIndex((i) => i.id === selectedId);
    if (sel >= 0) {
      if (sel < anchor) anchor = sel;
      else if (sel >= anchor + rows) anchor = sel - rows + 1;
    }
    anchor = Math.min(anchor, Math.max(0, items.length - rows));
    const out: string[] = [];
    for (let i = anchor; i < anchor + rows; i++) {
      const it = items[i]!;
      out.push(it.id === selectedId ? hi("› ") + clipCells(it.line, width() - 2)
                                    : "  " + clipCells(it.line, width() - 2));
    }
    if (items.length > rows) {
      out.push(dim(`   ${anchor + 1}–${anchor + rows} of ${items.length}`));
    }
    return out;
  };

  const eraseLive = (): void => {
    const n = footerRows + regionRows;
    if (!n || !process.stderr.isTTY) return;
    process.stderr.write(`\x1b[${n}A`);
    for (let i = 0; i < n; i++) process.stderr.write("\x1b[2K" + (i < n - 1 ? "\x1b[1B" : ""));
    process.stderr.write(n > 1 ? `\x1b[${n - 1}A\r` : "\r");
    footerRows = 0;
    regionRows = 0;
  };

  const drawLive = (): void => {
    if (!process.stderr.isTTY || mode === "live-json" || stopped) return;
    eraseLive();
    const region = [...(hooks.liveSummary?.(state!) ?? []).map(l => clipCells(l, width())), ...regionLines()];
    for (const l of region) process.stderr.write(l + "\n");
    regionRows = region.length;
    const lines = footerLines(hooks.footer(state!, status), width(), { color, motion, tick, shortcuts: opts.shortcuts });
    for (const l of lines) process.stderr.write(l + "\n");
    footerRows = lines.length;
  };
  const drawFooter = drawLive; // events only ever touch the live block

  // Emit lines into the permanent record (between body and the live
  // block): erase the live block, print, redraw it underneath.
  const emitPermanent = (lines: string[]): void => {
    if (!lines.length) return;
    eraseLive();
    for (const l of lines) process.stderr.write(l + "\n");
    drawLive();
  };

  // --- keyboard ----------------------------------------------------
  const move = (dir: 1 | -1): void => {
    if (!items.length) return;
    const idx = items.findIndex((i) => i.id === selectedId);
    const next = idx < 0 ? (dir === 1 ? 0 : items.length - 1)
                         : Math.max(0, Math.min(items.length - 1, idx + dir));
    if (items[next]!.id !== selectedId) { selectedId = items[next]!.id; drawLive(); }
  };
  const openSelected = (): void => {
    const it = items.find((i) => i.id === selectedId);
    if (!it?.open?.length) return;
    emitPermanent(it.open);
  };
  const back = (): void => {
    if (selectedId != null) { selectedId = null; drawLive(); }
  };

  // Initial body render, then the selection region + footer take the
  // bottom lines.
  if (mode !== "live-json") {
    await hooks.render(state!);
  } else {
    process.stdout.write(JSON.stringify({ type: "snapshot", state: hooks.toJson(state!) }) + "\n");
  }
  syncItems();

  // Keyboard and terminal restoration. Everything here is idempotent:
  // q and Ctrl+C during a backoff sleep restore exactly the same way,
  // and only OUR listeners are removed — an embedded caller keeps its
  // own handlers and its previous terminal mode.
  const abort = new AbortController();
  const wasRaw = process.stdin.isRaw;
  let escBuf = "";
  const onKey = (buf: Buffer): void => {
    const s = escBuf + buf.toString("utf8");
    escBuf = "";
    let i = 0;
    while (i < s.length) {
      if (s[i] === "\x1b") {
        const rest = s.slice(i);
        if (rest.startsWith("\x1b[A")) { move(-1); i += 3; continue; }
        if (rest.startsWith("\x1b[B")) { move(1); i += 3; continue; }
        // a lone Esc may be the head of a split sequence — buffer only
        // what could still be a prefix; anything else is a real Esc.
        if (rest === "\x1b" || rest === "\x1b[" || rest === "\x1bO") {
          escBuf = rest; return;
        }
        if (rest[1] === "[" || rest[1] === "O") { i += Math.min(3, rest.length); continue; }
        back(); i += 1; continue;                  // bare Esc
      }
      if (s[i] === "q") { quit(0); return; }
      if (s[i] === "\x03") { quit(0); return; }
      if (s[i] === "\r" || s[i] === "\n") { openSelected(); i += 1; continue; }
      i += 1;
    }
  };
  const onSigint = (): void => quit(130);
  // The body is permanent scrollback. Resize only the live rows.
  const onWinch = (): void => drawLive();

  let cleaned = false;
  const cleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    stopped = true;
    eraseLive();
    process.stderr.write("\x1b[?25h");
    if (process.stdin.isTTY) {
      try { process.stdin.setRawMode(wasRaw); } catch { /* already cooked */ }
    }
    process.stdin.removeListener("data", onKey);
    process.stdin.pause();
    process.removeListener("SIGINT", onSigint);
    process.removeListener("SIGWINCH", onWinch);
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
    process.stdin.on("data", onKey);
  } else {
    process.on("SIGINT", onSigint);
  }
  process.on("SIGWINCH", onWinch);

  let nextRefresh = Date.now() + 5000;
  const onFrame = async (frame: Frame): Promise<void> => {
    if (stopped) return;
    switch (frame.kind) {
      case "keepalive":
        // Classifications can change counts without a new opportunity event.
        if (mode === "live" && process.stderr.isTTY && hooks.refreshSummary && Date.now() >= nextRefresh) {
          nextRefresh = Date.now() + 10000;
          await hooks.refreshSummary(state!);
          drawLive();
        }
        return;
      case "resync":
        // Never fake being up to date: the old bound is gone — reload
        // the whole projection BEFORE the fresh snapshot resumes. The
        // body is not blanked in the meantime; it is REPLACED.
        state = await hooks.initial();
        syncItems();
        if (mode === "live-json") {
          process.stdout.write(JSON.stringify({ type: "resync" }) + "\n");
          return;
        }
        eraseLive();
        await hooks.render(state!);
        drawLive();
        return;
      case "revoked":
        status = { kind: "denied" };
        if (mode === "live-json") {
          process.stdout.write(JSON.stringify(
            { type: "revoked", reason: frame.reason ?? null }) + "\n");
        }
        drawFooter();
        return;
      case "error":
        // Recoverable — the stream carries a status, not the failure.
        if (mode === "live-json") {
          process.stdout.write(JSON.stringify(
            { type: "error", status: frame.status ?? "retry_later" }) + "\n");
        }
        return;
      case "snapshot":
        hooks.engineStatus?.(state!, frame.state);
        if (mode === "live-json" && frame.cursor) {
          process.stdout.write(JSON.stringify(
            { type: "stream_cursor", cursor: frame.cursor }) + "\n");
        }
        drawFooter();
        return;
      case "event": {
        const change = hooks.apply(state!, frame.event);
        if (hooks.refreshItems) {
          try { await hooks.refreshItems(state!, frame.event); }
          catch { /* keep the last good projection */ }
        }
        syncItems();
        if (mode === "live-json") {
          process.stdout.write(JSON.stringify({ type: "event", cursor: frame.cursor, event: frame.event }) + "\n");
          return;
        }
        const lines = hooks.append?.(state!, frame.event) ?? null;
        // Incremental append: the new rows are emitted into the
        // permanent record — under the body, above the live block.
        if (lines?.length) emitPermanent(lines);
        else if (change || nav) drawLive();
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
  const timer = setInterval(() => { if (!stopped) { tick++; drawLive(); } }, 600);

  drawLive();
  // The terminal is restored in ALL exits — a throw never leaves raw
  // mode, hidden cursor or live listeners behind.
  try {
    const outcome = await consumeStream(opts.base, opts.project, opts.engine,
      { onFrame, onState, signal: abort.signal });
    clearInterval(timer);
    if (stopped) return;
    if (outcome.kind === "denied") quit(3);
    else if (outcome.kind === "unavailable") quit(5);
    else quit(0);
  } finally {
    clearInterval(timer);
    cleanup();
  }
}
