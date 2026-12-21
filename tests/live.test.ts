// SWE-75 — the shared live machinery: mode resolution, SSE consumption
// semantics, cursor persistence, footer rendering. Each test reproduces
// one line of the contract.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveMode } from "../src/live/view.js";
import { consumeStream, type Frame } from "../src/live/sse.js";
import { footerLines } from "../src/live/footer.js";
import { readCursor, writeCursor, clearCursor } from "../src/live/cursors.js";
import * as cells from "../src/live/cells.js";

let home: string;
const realHome = process.env.HOME;
const realFetch = globalThis.fetch;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "gu-live-"));
  process.env.HOME = home;
});
afterEach(() => {
  process.env.HOME = realHome;
  globalThis.fetch = realFetch;
});

// --- mode resolution, decided before any network access -------------

test("piped output without --live is finite", () => {
  // process.stderr.isTTY is undefined in the test runner — the piped case.
  assert.equal(resolveMode([]), "once");
  assert.equal(resolveMode(["--json"]), "json");
  assert.equal(resolveMode(["--live", "--json"]), "live-json");
  assert.equal(resolveMode(["--once"]), "once");
  assert.equal(resolveMode(["--live"]), "live");
});

test("--once --live is rejected before the network with exit 2", () => {
  const realExit = process.exit;
  let code: number | null = null;
  process.exit = ((c: number) => { code = c; throw new Error("exit"); }) as never;
  try {
    assert.throws(() => resolveMode(["--once", "--live"]));
    assert.equal(code, 2);
  } finally {
    process.exit = realExit;
  }
});

// --- cursor persistence ----------------------------------------------

const BASE = "http://x";
const IDENT = "tok_a";

test("cursors persist per server+identity+project+engine", () => {
  assert.equal(readCursor(BASE, IDENT, "prj_1", "discover"), null);
  writeCursor(BASE, IDENT, "prj_1", "discover", "v2.abc");
  writeCursor(BASE, IDENT, "prj_1", "learn", "v2.def");
  assert.equal(readCursor(BASE, IDENT, "prj_1", "discover"), "v2.abc");
  assert.equal(readCursor(BASE, IDENT, "prj_1", "learn"), "v2.def");
  assert.equal(readCursor(BASE, IDENT, "prj_2", "discover"), null);
  // a different identity on the same HOME never sees the bound
  assert.equal(readCursor(BASE, "tok_b", "prj_1", "discover"), null);
  // a different server is a different world entirely
  assert.equal(readCursor("http://y", IDENT, "prj_1", "discover"), null);
  assert.ok(existsSync(join(home, ".config", "getuser", "stream-cursors.json")));
});

test("clearCursor invalidates the persisted bound", () => {
  writeCursor(BASE, IDENT, "prj_1", "discover", "v2.abc");
  clearCursor(BASE, IDENT, "prj_1", "discover");
  assert.equal(readCursor(BASE, IDENT, "prj_1", "discover"), null);
});

// --- SSE consumption --------------------------------------------------

function sseResponse(frames: string, status = 200): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      c.enqueue(new TextEncoder().encode(frames));
      c.close();
    },
  });
  return new Response(stream, { status });
}

const ev = (uid: string, id: string | number, type = "signal.found") =>
  `event: ${type}\nid: ${id}\ndata: {"uid":"${uid}","engine":"discover","at":"2026-02-01T12:00:00Z","excerpt":"${uid}-title"}\n\n`;

function collect(): { frames: Frame[]; states: string[] } {
  return { frames: [], states: [] };
}

test("snapshot frame arrives first and seeds the cursor", async () => {
  const out = collect();
  globalThis.fetch = (async () => sseResponse(
    `event: snapshot\nid: 10\ndata: {"cursor":10,"state":{"status":"idle"}}\n\n${ev("e1", 11)}`,
  )) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: (f) => out.frames.push(f),
    onState: (s) => out.states.push(s),
    signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  assert.equal(out.frames[0].kind, "snapshot");
  assert.equal((out.frames[0] as { cursor: string | null }).cursor, "10");
  assert.ok(out.frames.some((f) => f.kind === "event"));
});

test("opaque v2 cursors are echoed verbatim in Last-Event-ID", async () => {
  const out = collect();
  const seen: (string | null)[] = [];
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    seen.push((init?.headers as Record<string, string>)["last-event-id"] ?? null);
    return sseResponse(
      `event: snapshot\nid: v2.eyJzIjoiMTo1MDoifQ\ndata: {"state":{}}\n\n${ev("e1", "v2.bW9yZQ")}`);
  }) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: (f) => out.frames.push(f), onState: () => {}, signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 900);
  await done;
  assert.equal(seen[0], null, "first connection has no cursor");
  assert.ok(seen.includes("v2.bW9yZQ"),
    "the opaque v2 id is persisted and resent verbatim on reconnect");
});

test("the cursor is validated only after coherent application", async () => {
  // If applying the event throws, the cursor bound to it must NOT be
  // persisted — a crash mid-frame cannot skip data on the next run.
  globalThis.fetch = (async () => sseResponse(`${ev("e1", 11)}`)) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => { throw new Error("apply failed"); },
    onState: () => {}, signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done.catch(() => {});
  assert.equal(readCursor("http://x", "", "prj_1", "discover"), null,
    "an unapplied frame never validates its cursor");
});

test("Last-Event-ID is sent when a cursor exists", async () => {
  writeCursor("http://x", "", "prj_1", "discover", "v2.abc");
  let seenHeader: string | null = null;
  globalThis.fetch = (async (_url: string, init?: RequestInit) => {
    seenHeader = (init?.headers as Record<string, string>)["last-event-id"] ?? null;
    return sseResponse(`event: snapshot\nid: 100\ndata: {"cursor":100,"state":{}}\n\n`);
  }) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  assert.equal(seenHeader, "v2.abc");
});

test("cross-connection duplicates are deduped by uid, not re-emitted", async () => {
  const out = collect();
  let connections = 0;
  globalThis.fetch = (async () => {
    connections++;
    // Both connections replay the overlapping row e1 — the contract's
    // 5-second overlap window in action.
    return sseResponse(`event: snapshot\nid: 10\ndata: {"cursor":10,"state":{}}\n\n${ev("e1", 11)}`);
  }) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: (f) => out.frames.push(f),
    onState: () => {},
    signal: abort.signal,
  });
  // Let two connections happen, then stop.
  setTimeout(() => abort.abort(), 900);
  await done;
  assert.ok(connections >= 2, `expected at least 2 connections, got ${connections}`);
  const events = out.frames.filter((f) => f.kind === "event");
  assert.equal(events.length, 1, "the overlapping replay never surfaces twice");
});

test("resync clears dedupe memory so the fresh snapshot re-emits", async () => {
  const out = collect();
  globalThis.fetch = (async () => sseResponse(
    `${ev("e1", 11)}event: resync\ndata: {}\n\n${ev("e1", 11)}`,
  )) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: (f) => out.frames.push(f),
    onState: () => {},
    signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  assert.ok(out.frames.some((f) => f.kind === "resync"));
  const events = out.frames.filter((f) => f.kind === "event");
  assert.equal(events.length, 2, "after resync the same uid is a fresh truth, not a dupe");
});

test("a 403 never loops — rights refusals stop the consumer", async () => {
  let attempts = 0;
  const states: string[] = [];
  globalThis.fetch = (async () => {
    attempts++;
    return new Response("forbidden", { status: 403 });
  }) as typeof fetch;
  const abort = new AbortController();
  await consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {},
    onState: (s) => states.push(s),
    signal: abort.signal,
  });
  assert.equal(attempts, 1, "exactly one attempt — no retry loop on a refusal");
  assert.ok(states.includes("denied"));
});

test("revoked mid-stream surfaces as a frame and ends diffusion", async () => {
  const out = collect();
  globalThis.fetch = (async () => sseResponse(
    `${ev("e1", 11)}event: revoked\ndata: {"reason":"token_revoked"}\n\n`,
  )) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: (f) => out.frames.push(f),
    onState: () => {},
    signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  const revoked = out.frames.find((f) => f.kind === "revoked");
  assert.ok(revoked, "the revoked frame must surface");
  assert.equal((revoked as { reason?: string }).reason, "token_revoked");
});

test("the cursor advances with consumed events", async () => {
  globalThis.fetch = (async () => sseResponse(
    `event: snapshot\nid: 10\ndata: {"cursor":10,"state":{}}\n\n${ev("e1", 11)}${ev("e2", 12)}`,
  )) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  assert.equal(readCursor("http://x", "", "prj_1", "discover"), "12");
});

test("resync invalidates the persisted bound", async () => {
  writeCursor("http://x", "", "prj_1", "discover", "v2.old");
  globalThis.fetch = (async () => sseResponse(
    `event: resync\ndata: {}\n\nevent: snapshot\nid: v2.new\ndata: {"state":{}}\n\n`,
  )) as typeof fetch;
  const abort = new AbortController();
  const done = consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: abort.signal,
  });
  setTimeout(() => abort.abort(), 100);
  await done;
  assert.equal(readCursor("http://x", "", "prj_1", "discover"), "v2.new",
    "the old bound is invalidated; the fresh snapshot's bound wins");
});

test("a denied response ends the consumer with a denied outcome", async () => {
  globalThis.fetch = (async () =>
    new Response("gone", { status: 404 })) as typeof fetch;
  const outcome = await consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: new AbortController().signal,
  });
  assert.deepEqual(outcome, { kind: "unavailable", status: 404 });
});

test("a 403 ends with a denied outcome, never a retry loop", async () => {
  globalThis.fetch = (async () =>
    new Response("no", { status: 403 })) as typeof fetch;
  const outcome = await consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: new AbortController().signal,
  });
  assert.deepEqual(outcome, { kind: "denied", status: 403 });
});

test("a revoked frame ends consumption with a denied outcome", async () => {
  globalThis.fetch = (async () => sseResponse(
    `event: revoked\ndata: {"reason":"gone"}\n\n`)) as typeof fetch;
  const outcome = await consumeStream("http://x", "prj_1", "discover", {
    onFrame: () => {}, onState: () => {}, signal: new AbortController().signal,
  });
  assert.equal(outcome.kind, "denied");
});

// --- footer ------------------------------------------------------------

test("wide footer: two lines with counter and shortcuts", () => {
  const lines = footerLines(
    { mode: "working", source: "hackernews", stage: "scanning", excerpt: "Show HN: a thing", counter: "12 signals" },
    80, { color: false, motion: false, tick: 0, shortcuts: "q quit" },
  );
  assert.equal(lines.length, 2);
  assert.match(lines[0], /scanning/);
  assert.match(lines[0], /hackernews/);
  assert.match(lines[1], /12 signals/);
  assert.match(lines[1], /q quit/);
});

test("narrow footer collapses to one line without losing the status", () => {
  const lines = footerLines(
    { mode: "working", source: "x", stage: "scanning" },
    48, { color: false, motion: false, tick: 0 },
  );
  assert.equal(lines.length, 1);
  assert.match(lines[0], /scanning/);
  assert.ok(lines[0].length <= 48);
});

test("idle footer shows the last change, not a spinner", () => {
  const lines = footerLines(
    { mode: "idle", lastChange: "scan finished — 3 kept", at: "12:04" },
    80, { color: false, motion: true, tick: 3 },
  );
  assert.match(lines[0], /last change/);
  assert.match(lines[0], /3 kept/);
  assert.ok(!lines[0].includes("⠋"), "no animation in idle");
});

test("control characters in excerpts are neutralized", () => {
  const lines = footerLines(
    { mode: "working", source: "x", stage: "scanning", excerpt: "evil\x1b[2J\x07stuff" },
    80, { color: false, motion: false, tick: 0 },
  );
  assert.ok(!lines.join("").includes("\x1b[2J"), "no escape sequence survives");
  assert.ok(!lines.join("").includes("\x07"), "no bell survives");
});

test("denied footer says reconnecting will not help", () => {
  const lines = footerLines({ mode: "denied" }, 80, { color: false, motion: false, tick: 0 });
  assert.match(lines[0], /revoked|won't help/);
});

// --- SWE-94: embedded callers get control back on quit -----------------

test("returnOnQuit makes q/SIGINT return instead of exiting", async () => {
  const { runView } = await import("../src/live/view.js");
  // A stream that never produces frames but honors the abort signal.
  globalThis.fetch = (async (_url: string, init: RequestInit = {}) => {
    const signal = init.signal as AbortSignal;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        signal.addEventListener("abort", () => {
          try { controller.error(new DOMException("aborted", "AbortError")); } catch { /* closed */ }
        });
      },
    });
    return new Response(stream, { status: 200 });
  }) as typeof fetch;

  const hooks = {
    initial: async () => ({}),
    apply: () => null,
    render: () => undefined,
    toJson: () => ({}),
    footer: () => ({ mode: "idle" as const }),
  };
  const realExit = process.exit;
  let exited = false;
  process.exit = (() => { exited = true; throw new Error("exit"); }) as never;
  try {
    const p = runView(["--live"], {
      base: "http://stub", project: "prj_1", engine: "discover",
      returnOnQuit: true,
    }, hooks);
    // Give the stream a tick to attach, then interrupt like Ctrl-C.
    await new Promise((r) => setTimeout(r, 30));
    process.emit("SIGINT");
    await p; // must RESOLVE — the caller (onboarding) continues
    assert.equal(exited, false, "returnOnQuit must never exit the process");
  } finally {
    process.exit = realExit;
  }
});

// --- cell geometry ---------------------------------------------------

test("cell width: combining accents, emoji and CJK are counted in cells", () => {
  const { width, clip } = cells;
  assert.equal(width("abc"), 3);
  assert.equal(width("caf\u00e9"), 4);                  // NFC
  assert.equal(width("café"), 4);          // e + combining accent = 1 cell
  assert.equal(width("\u4e2d\u6587\u6d4b\u8bd5"), 8); // CJK — 2 cells each
  assert.equal(width("\u{1f680} coffee"), 9);               // emoji = 2 cells
  assert.equal(width("\x1b[36mhi\x1b[0m"), 2);       // escapes take no cell
});

test("clip preserves escapes and never cuts a cell in half", () => {
  const { clip, width } = cells;
  const painted = `\x1b[36mheader\x1b[0m tail`;
  const cut = clip(painted, 8);
  assert.ok(cut.endsWith("\x1b[0m"), "a styled cut is closed by a reset");
  assert.ok(width(cut) <= 8, `cut within the cell budget: ${JSON.stringify(cut)}`);
  // a wide glyph that doesn't fit is never half-drawn
  assert.equal(clip("a\u4e2db", 3), "a…");
  // no truncation when it fits
  assert.equal(clip("ok", 5), "ok");
});

test("footer excerpt measures cells — CJK never overflows the width", () => {
  const lines = footerLines(
    { mode: "working", source: "hn", stage: "scanning", excerpt: "" },
    40, { color: false, motion: false, tick: 0, shortcuts: "q quit" },
  );
  assert.equal(lines.length, 1, "narrow collapses to one line");
  assert.ok(cells.width(lines[0]) <= 40, `overflowing line: ${JSON.stringify(lines[0])}`);
});
