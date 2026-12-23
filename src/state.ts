import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { BASE } from "./api.js";

export type ProjectSelection = {
  api: string;
  user_id: string;
  org_id: string;
  project_id: string;
  updated_at: string;
};

export type FolderException = {
  api: string;
  user_id: string;
  org_id: string;
  project_id: string;
  folder: string;
  yaml_sha256: string;
  created_at: string;
};

type CachedIdentity = { api: string; user_id: string; org_id: string; updated_at: string };

type State = {
  selections: Record<string, ProjectSelection>;
  folder_exceptions: Record<string, FolderException>;
  identities: Record<string, CachedIdentity>;
};

function dir(): string {
  return join(homedir(), ".config", "getuser");
}

function file(): string {
  return join(dir(), "workspace.json");
}

function empty(): State {
  return { selections: {}, folder_exceptions: {}, identities: {} };
}

function readState(): State {
  try {
    const parsed = JSON.parse(readFileSync(file(), "utf8")) as Partial<State>;
    return {
      selections: parsed.selections && typeof parsed.selections === "object" ? parsed.selections : {},
      folder_exceptions: parsed.folder_exceptions && typeof parsed.folder_exceptions === "object"
        ? parsed.folder_exceptions : {},
      identities: parsed.identities && typeof parsed.identities === "object"
        ? parsed.identities : {},
    };
  } catch {
    return empty();
  }
}

function writeState(state: State): void {
  mkdirSync(dir(), { recursive: true });
  const tmp = `${file()}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  renameSync(tmp, file());
}

export function selectionKey(api = BASE): string {
  return createHash("sha256").update(api.replace(/\/$/, "").toLowerCase()).digest("hex").slice(0, 24);
}

export function yamlFingerprint(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

export function readSelection(userId: string, orgId: string): ProjectSelection | null {
  const key = selectionKey();
  const row = readState().selections[key];
  if (!row || row.api !== BASE || row.user_id !== userId || row.org_id !== orgId) return null;
  return row;
}

export function writeSelection(userId: string, orgId: string, projectId: string): void {
  const state = readState();
  const key = selectionKey();
  state.selections[key] = {
    api: BASE, user_id: userId, org_id: orgId, project_id: projectId,
    updated_at: new Date().toISOString(),
  };
  writeState(state);
}

export function clearSelections(): void {
  const state = readState();
  state.selections = {};
  writeState(state);
}

function folderKey(folder: string, userId: string, orgId: string, projectId: string): string {
  return [selectionKey(), userId, orgId, projectId, createHash("sha256").update(folder).digest("hex").slice(0, 24)].join(":");
}

export function readFolderException(folder: string, userId: string, orgId: string, projectId: string,
                                  yamlHash: string): FolderException | null {
  const row = readState().folder_exceptions[folderKey(folder, userId, orgId, projectId)];
  return row?.yaml_sha256 === yamlHash ? row : null;
}

export function writeFolderException(folder: string, userId: string, orgId: string, projectId: string,
                                    yamlHash: string): void {
  const state = readState();
  const key = folderKey(folder, userId, orgId, projectId);
  state.folder_exceptions[key] = {
    api: BASE, user_id: userId, org_id: orgId, project_id: projectId,
    folder, yaml_sha256: yamlHash, created_at: new Date().toISOString(),
  };
  writeState(state);
}

export function clearFolderExceptions(): void {
  const state = readState();
  state.folder_exceptions = {};
  writeState(state);
}

export function removeSelection(userId: string, orgId: string): void {
  const state = readState();
  delete state.selections[selectionKey()];
  writeState(state);
}

export function resetWorkspaceStateForTests(): void {
  if (existsSync(file())) rmSync(file());
}

// The account identity behind the current token, cached so read commands
// don't pay a /v1/me round-trip every run. Keyed by api + token
// fingerprint — the token itself is never stored. A different token
// (new login, another account) misses the cache and refetches.
export function readIdentity(tokenFingerprint: string): { user_id: string; org_id: string } | null {
  const row = readState().identities[`${selectionKey()}:${tokenFingerprint}`];
  if (!row || row.api !== BASE) return null;
  return { user_id: row.user_id, org_id: row.org_id };
}

export function writeIdentity(tokenFingerprint: string, userId: string, orgId: string): void {
  const state = readState();
  state.identities[`${selectionKey()}:${tokenFingerprint}`] = {
    api: BASE, user_id: userId, org_id: orgId, updated_at: new Date().toISOString(),
  };
  writeState(state);
}

// Logout drops the cached identities — they are pure hints keyed by
// token fingerprint, so this loses nothing but stale lookups.
export function clearIdentities(): void {
  const state = readState();
  state.identities = {};
  writeState(state);
}
