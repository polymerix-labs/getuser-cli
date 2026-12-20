import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

// Paths resolve at call time, not import time — tests isolate HOME per
// case and must never touch the developer's real credentials (SWE-92).

function dir(): string {
  return join(homedir(), ".config", "getuser");
}

function file(): string {
  return join(dir(), "credentials.json");
}

export function readToken(): string | null {
  try {
    return JSON.parse(readFileSync(file(), "utf8")).access_token ?? null;
  } catch {
    return null;
  }
}

export function writeToken(token: string): void {
  mkdirSync(dir(), { recursive: true });
  writeFileSync(file(), JSON.stringify({ access_token: token }, null, 2), { mode: 0o600 });
}

export function clearToken(): void {
  if (existsSync(file())) rmSync(file());
}
