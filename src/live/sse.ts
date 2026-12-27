// Shared SSE consumer for the unified stream contract (SWE-74/75/99/101).
//
// Semantics implemented here, once, for the three views:
//  - snapshot frame first, business events after;
//  - resume with Last-Event-ID from the persisted cursor — an OPAQUE
//    string, scoped per server + identity + project + engine;
//  - the cursor is validated only AFTER the frame it bounds was
//    coherently applied (the view's handler ran);
//  - server closes at ~60 s → transparent reopen, no user-visible churn;
//  - network failure → bounded progressive backoff, the worker on the
//    server is never affected by any of this;
//  - resync frame → the old bound is invalidated and cleared, dedupe
//    memory is wiped, the view reloads its full projection before the
//    fresh snapshot resumes diffusion — never pretend to be up to date;
//  - error frame → a recoverable status (retry_later), surfaced, never
//    exception text;
//  - revoked frame / 401-403 → hard stop, no retry loop on a rights
//    refusal; 404/410 → definitive unavailability;
//  - cross-connection dedupe by the stable `uid`, not the cursor.
import { readToken } from "../creds.js";
import { readCursor, writeCursor, clearCursor } from "./cursors.js";

export type StreamEvent = {
  uid: string;
  type?: string;
  engine: string;
  stage?: string;
  source?: string;
  ref?: string;
  excerpt?: string;
  decision?: string | null;
  signal_id?: string;
  reason?: string | null;
  // search.wave payload (F11) — merged into the event data by the
  // server projection.
  action?: string;
  wave?: number;
  at: string;
};

export type Frame =
  | { kind: "snapshot"; cursor: string | null; state: Record<string, unknown>; version?: string }
  | { kind: "event"; event: StreamEvent; cursor: string | null }
  | { kind: "resync" }
  | { kind: "revoked"; reason?: string }
  | { kind: "error"; status?: string }
  | { kind: "keepalive" };

// Why the consumer stopped — the caller maps these to exit codes.
export type StreamOutcome =
  | { kind: "closed" }                          // caller aborted (q / Ctrl+C)
  | { kind: "denied"; status: number }          // 401/403 or revoked → exit 3
  | { kind: "unavailable"; status: number };    // 404/410 → exit 5

type Handlers = {
  // May be async — the cursor bound to a frame is persisted only after
  // this returns, i.e. after the view applied it.
  onFrame: (frame: Frame) => void | Promise<void>;
  onState: (state: "connecting" | "live" | "reconnecting" | "offline" | "denied" | "closed", detail?: string) => void;
  signal: AbortSignal;
};

const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30000;
// The contract closes connections at ~60 s; reconnecting within a
// second of a clean close is normal operation, not backoff.
const CLEAN_CLOSE_MS = 400;

function parseFrames(chunk: string): { name: string; id: string | null; data: string }[] {
  const out: { name: string; id: string | null; data: string }[] = [];
  for (const block of chunk.split("\n\n")) {
    if (!block.trim()) continue;
    let name = "message", data = "", id: string | null = null;
    for (const line of block.split("\n")) {
      if (line.startsWith(":")) { out.push({ name: "keepalive", id: null, data: "" }); continue; }
      if (line.startsWith("event:")) name = line.slice(6).trim();
      else if (line.startsWith("data:")) data += (data ? "\n" : "") + line.slice(5).trim();
      else if (line.startsWith("id:")) {
        const raw = line.slice(3).trim();
        if (raw) id = raw;   // opaque — v2 cursors are not numbers
      }
    }
    if (data || name !== "message") out.push({ name, id, data });
  }
  return out;
}

export async function consumeStream(
  base: string, project: string, engine: string, h: Handlers,
): Promise<StreamOutcome> {
  const url = `${base}/v1/projects/${project}/streams/${engine}`;
  const identity = readToken() ?? "";
  const seen = new Set<string>();
  let cursor: string | null = readCursor(base, identity, project, engine);
  let attempt = 0;
  let outcome: StreamOutcome = { kind: "closed" };

  const persist = (c: string): void => {
    cursor = c;
    try { writeCursor(base, identity, project, engine, c); }
    catch { /* persistence is best-effort */ }
  };

  // Returns true when the stream is terminally denied (revoked frame).
  const dispatch = async (name: string, id: string | null, data: string): Promise<boolean> => {
    if (name === "keepalive") { await h.onFrame({ kind: "keepalive" }); return false; }
    if (name === "resync") {
      // The bound was unknowable: invalidate it for real — clear the
      // persisted cursor and dedupe memory, then let the view reload
      // its full projection before the fresh snapshot resumes.
      seen.clear();
      cursor = null;
      try { clearCursor(base, identity, project, engine); } catch { /* ok */ }
      await h.onFrame({ kind: "resync" });
      return false;
    }
    if (name === "revoked") {
      let reason: string | undefined;
      try { reason = (JSON.parse(data) as { reason?: string }).reason; } catch { /* opaque */ }
      outcome = { kind: "denied", status: 403 };
      await h.onFrame({ kind: "revoked", reason });
      return true;
    }
    if (name === "error") {
      // Recoverable technical failure — a status, never exception text.
      let status: string | undefined;
      try { status = (JSON.parse(data) as { status?: string }).status; } catch { /* opaque */ }
      await h.onFrame({ kind: "error", status });
      return false;
    }
    if (name === "snapshot") {
      let state: Record<string, unknown> = {};
      let version: string | undefined;
      try {
        const parsed = JSON.parse(data) as { state?: Record<string, unknown>; version?: string; cursor?: string | number };
        state = parsed.state ?? {};
        version = parsed.version;
      } catch { /* malformed — still deliver what we could parse */ }
      const bound = id ?? null;
      // Apply first; only then is the bound validated and persisted.
      await h.onFrame({ kind: "snapshot", cursor: bound, state, version });
      if (bound) persist(bound);
      return false;
    }
    // Business event — the SSE event name IS the business type
    // (`search.started`…), it rides along on the envelope here.
    // Dedupe across connections by stable uid.
    let event: StreamEvent | null = null;
    try { event = JSON.parse(data) as StreamEvent; } catch { /* malformed — skip */ }
    if (!event?.uid) return false;
    event.type = name;
    if (seen.has(event.uid)) { if (id) persist(id); return false; }
    seen.add(event.uid);
    if (seen.size > 4096) {
      const first = seen.values().next().value;
      if (first) seen.delete(first);
    }
    // Apply first; the cursor bound to it is persisted only after the
    // view coherently consumed the event.
    await h.onFrame({ kind: "event", event, cursor: id });
    if (id) persist(id);
    return false;
  };

  while (!h.signal.aborted) {
    h.onState(attempt === 0 ? "connecting" : "reconnecting");
    const headers: Record<string, string> = { authorization: `Bearer ${identity}`, accept: "text/event-stream" };
    if (cursor != null) headers["last-event-id"] = cursor;
    let res: Response;
    try {
      res = await fetch(url, { headers, signal: h.signal });
    } catch (err) {
      if (h.signal.aborted) return outcome;
      // Network down: bounded progressive backoff, never a hot loop.
      const wait = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** attempt++);
      h.onState("offline", `${Math.round(wait / 1000)}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      // A rights refusal never loops.
      h.onState("denied", String(res.status));
      return { kind: "denied", status: res.status };
    }
    if (res.status === 404 || res.status === 410) {
      // Definitive unavailability — not a retryable outage.
      h.onState("closed", String(res.status));
      return { kind: "unavailable", status: res.status };
    }
    if (!res.ok || !res.body) {
      const wait = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** attempt++);
      h.onState("offline", `${Math.round(wait / 1000)}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }

    attempt = 0;
    h.onState("live");
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lastBoundary = buffer.lastIndexOf("\n\n");
        if (lastBoundary < 0) continue;
        const complete = buffer.slice(0, lastBoundary + 2);
        buffer = buffer.slice(lastBoundary + 2);
        for (const f of parseFrames(complete)) {
          if (await dispatch(f.name, f.id, f.data)) return outcome;
        }
      }
    } catch (err) {
      if (h.signal.aborted) return outcome;
      // A poisoned frame or a failing view handler must not hot-loop:
      // the cursor bound to it was never persisted (apply-first), so
      // the event will be replayed — with progressive backoff.
      if (err instanceof Error) {
        const wait = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** attempt++);
        h.onState("offline", `${Math.round(wait / 1000)}s`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
    }
    if (h.signal.aborted) return outcome;
    // Server closed (~60 s contractual lifetime) or pipe broke: reopen
    // shortly, resuming at the persisted cursor. No event is re-emitted
    // thanks to uid dedupe; none is lost thanks to Last-Event-ID.
    await new Promise((r) => setTimeout(r, CLEAN_CLOSE_MS));
  }
  return outcome;
}
