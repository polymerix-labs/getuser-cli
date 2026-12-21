// Cursor persistence: per server + identity + project + engine, so a
// reconnect — even in a later session — resumes with Last-Event-ID
// instead of re-reading the world. The cursor itself is an OPAQUE
// string (contract v2): we never interpret, compare or fabricate one —
// we persist exactly what the server last emitted, and only after the
// frame it bounded was coherently applied. The server decides when a
// cursor is too old (resync).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

type Cursors = Record<string, { cursor: string; at: string }>;

const dir = (): string => join(homedir(), ".config", "getuser");
const file = (): string => join(dir(), "stream-cursors.json");

function readAll(): Cursors {
  try { return JSON.parse(readFileSync(file(), "utf8")) as Cursors; }
  catch { return {}; }
}

// Atomic writes: a SIGKILL/SIGTERM mid-write must never leave a torn
// file that would silently drop every persisted bound on the next run.
function writeAll(all: Cursors): void {
  mkdirSync(dir(), { recursive: true });
  const tmp = `${file()}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(all, null, 2));
  renameSync(tmp, file());
}

// Server and identity belong to the key: two identities sharing one
// HOME must never resume each other's bound, and a different API base
// is a different world entirely.
const key = (base: string, identity: string, project: string, engine: string): string =>
  `${createHash("sha256").update(`${base}::${identity}`).digest("hex").slice(0, 16)}` +
  `/${project}/${engine}`;

export function readCursor(base: string, identity: string,
                           project: string, engine: string): string | null {
  return readAll()[key(base, identity, project, engine)]?.cursor ?? null;
}

export function writeCursor(base: string, identity: string,
                            project: string, engine: string, cursor: string): void {
  const all = readAll();
  all[key(base, identity, project, engine)] =
    { cursor, at: new Date().toISOString() };
  writeAll(all);
}

export function clearCursor(base: string, identity: string,
                            project: string, engine: string): void {
  const all = readAll();
  if (delete all[key(base, identity, project, engine)]) writeAll(all);
}
