// Cursor persistence: per project+engine, so a reconnect — even in a
// later session — resumes with Last-Event-ID instead of re-reading the
// world. The server decides when a cursor is too old (resync).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

type Cursors = Record<string, { cursor: number; at: string }>;

const dir = (): string => join(homedir(), ".config", "getuser");
const file = (): string => join(dir(), "stream-cursors.json");

function readAll(): Cursors {
  try { return JSON.parse(readFileSync(file(), "utf8")) as Cursors; }
  catch { return {}; }
}

const key = (project: string, engine: string): string => `${project}/${engine}`;

export function readCursor(project: string, engine: string): number | null {
  return readAll()[key(project, engine)]?.cursor ?? null;
}

export function writeCursor(project: string, engine: string, cursor: number): void {
  const all = readAll();
  all[key(project, engine)] = { cursor, at: new Date().toISOString() };
  mkdirSync(dir(), { recursive: true });
  writeFileSync(file(), JSON.stringify(all, null, 2));
}
