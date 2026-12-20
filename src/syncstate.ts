// Local reconciliation state — SWE-72. For each project, the remote
// revision these local rules were last reconciled with, plus a hash of
// that content. This is what makes conflict detection honest: the base
// of a push is the revision the user actually built their edits on,
// never a fresh fetch — otherwise concurrent edits could never conflict.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

export type SyncState = { revision: number; hash: string };

function file(): string {
  return join(homedir(), ".config", "getuser", "sync-state.json");
}

function all(): Record<string, SyncState> {
  try { return JSON.parse(readFileSync(file(), "utf8")); } catch { return {}; }
}

export function readSyncState(pid: string): SyncState | null {
  return all()[pid] ?? null;
}

export function writeSyncState(pid: string, state: SyncState): void {
  const dir = join(homedir(), ".config", "getuser");
  mkdirSync(dir, { recursive: true });
  const next = { ...all(), [pid]: state };
  writeFileSync(file(), JSON.stringify(next, null, 2), { mode: 0o600 });
}

export function hashConfig(config: Record<string, unknown>): string {
  const canonical = JSON.stringify(config, Object.keys(config).sort());
  return createHash("sha256").update(canonical).digest("hex").slice(0, 16);
}
