// Shared SSE consumer for the unified stream contract (SWE-74/75).
//
// Semantics implemented here, once, for the three views:
//  - snapshot frame first, business events after;
//  - resume with Last-Event-ID from the persisted cursor;
//  - server closes at ~60 s → transparent reopen, no user-visible churn;
//  - network failure → bounded progressive backoff, the worker on the
//    server is never affected by any of this;
//  - resync frame → the cursor was unknowable: wipe dedupe memory, take
//    the fresh snapshot, continue — never pretend to be up to date;
//  - revoked / 401-403 → hard stop, no retry loop on a rights refusal;
//  - cross-connection dedupe by the stable `uid`, not the cursor.
import { readToken } from "../creds.js";
import { readCursor, writeCursor } from "./cursors.js";

export type StreamEvent = {
  uid: string;
  type?: string;
  engine: string;
  stage?: string;
  source?: string;
  ref?: string;
  excerpt?: string;
  decision?: string | null;
  reason?: string | null;
  at: string;
};

export type Frame =
  | { kind: "snapshot"; cursor: number; state: Record<string, unknown>; version?: string }
  | { kind: "event"; event: StreamEvent; cursor: number }
  | { kind: "resync" }
  | { kind: "revoked"; reason?: string }
  | { kind: "keepalive" };

type Handlers = {
  onFrame: (frame: Frame) => void;
  onState: (state: "connecting" | "live" | "reconnecting" | "offline" | "denied" | "closed", detail?: string) => void;
  signal: AbortSignal;
};

const BASE_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30000;
// The contract closes connections at ~60 s; reconnecting within a
// second of a clean close is normal operation, not backoff.
const CLEAN_CLOSE_MS = 400;

function parseFrames(chunk: string): { name: string; id: number | null; data: string }[] {
  const out: { name: string; id: number | null; data: string }[] = [];
  for (const block of chunk.split("\n\n")) {
    if (!block.trim()) continue;
    let name = "message", data = "", id: number | null = null;
    for (const line of block.split("\n")) {
      if (line.startsWith(":")) { out.push({ name: "keepalive", id: null, data: "" }); continue; }
      if (line.startsWith("event:")) name = line.slice(6).trim();
      else if (line.startsWith("data:")) data += (data ? "\n" : "") + line.slice(5).trim();
      else if (line.startsWith("id:")) { const n = Number(line.slice(3).trim()); if (Number.isFinite(n)) id = n; }
    }
    if (data || name !== "message") out.push({ name, id, data });
  }
  return out;
}

export async function consumeStream(
  base: string, project: string, engine: string, h: Handlers,
): Promise<void> {
  const url = `${base}/v1/projects/${project}/streams/${engine}`;
  const seen = new Set<string>();
  let cursor: number | null = readCursor(project, engine);
  let attempt = 0;

  const persist = (c: number): void => {
    cursor = c;
    try { writeCursor(project, engine, c); } catch { /* persistence is best-effort */ }
  };

  const dispatch = (name: string, id: number | null, data: string): void => {
    if (name === "keepalive") return h.onFrame({ kind: "keepalive" });
    if (name === "resync") {
      // The cursor pointed into an unknowable gap. Reset dedupe memory:
      // the fresh snapshot that follows is the new truth.
      seen.clear();
      return h.onFrame({ kind: "resync" });
    }
    if (name === "revoked") {
      let reason: string | undefined;
      try { reason = (JSON.parse(data) as { reason?: string }).reason; } catch { /* opaque */ }
      return h.onFrame({ kind: "revoked", reason });
    }
    if (name === "snapshot") {
      try {
        const parsed = JSON.parse(data) as { cursor?: number; state?: Record<string, unknown>; version?: string };
        if (typeof parsed.cursor === "number") persist(Math.max(parsed.cursor, cursor ?? 0));
        return h.onFrame({ kind: "snapshot", cursor: parsed.cursor ?? 0, state: parsed.state ?? {}, version: parsed.version });
      } catch { return; }
    }
    // Business event — the SSE event name IS the business type
    // (`search.started`…), it rides along on the envelope here.
    // Dedupe across connections by stable uid.
    let event: StreamEvent | null = null;
    try { event = JSON.parse(data) as StreamEvent; } catch { /* malformed — skip */ }
    if (!event?.uid) return;
    event.type = name;
    if (seen.has(event.uid)) { if (id != null) persist(Math.max(id, cursor ?? 0)); return; }
    seen.add(event.uid);
    if (seen.size > 4096) {
      const first = seen.values().next().value;
      if (first) seen.delete(first);
    }
    if (id != null) persist(Math.max(id, cursor ?? 0));
    h.onFrame({ kind: "event", event, cursor: id ?? cursor ?? 0 });
  };

  while (!h.signal.aborted) {
    h.onState(attempt === 0 ? "connecting" : "reconnecting");
    const headers: Record<string, string> = { authorization: `Bearer ${readToken() ?? ""}`, accept: "text/event-stream" };
    if (cursor != null) headers["last-event-id"] = String(cursor);
    let res: Response;
    try {
      res = await fetch(url, { headers, signal: h.signal });
    } catch (err) {
      if (h.signal.aborted) return;
      // Network down: bounded progressive backoff, never a hot loop.
      const wait = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * 2 ** attempt++);
      h.onState("offline", `${Math.round(wait / 1000)}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    if (res.status === 401 || res.status === 403) {
      // A rights refusal never loops.
      h.onState("denied", String(res.status));
      return;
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
        for (const f of parseFrames(complete)) dispatch(f.name, f.id, f.data);
      }
    } catch { /* aborted or broken pipe — handled below */ }
    if (h.signal.aborted) return;
    // Server closed (~60 s contractual lifetime) or pipe broke: reopen
    // shortly, resuming at the persisted cursor. No event is re-emitted
    // thanks to uid dedupe; none is lost thanks to Last-Event-ID.
    await new Promise((r) => setTimeout(r, CLEAN_CLOSE_MS));
  }
}
