import { execSync } from "node:child_process";
import { grammars } from "./argv.js";

// Shared domain types — the shapes the service returns, as the CLI reads them.

export type Run = {
  id: string; state: string; provider?: string | null; reserved_cents: number; spent_cents?: number;
  external_id?: string | null; scheduled_at?: string | null; metrics?: Record<string, unknown>;
};

// Small helpers shared across commands.

export const openUrl = (url: string): void => {
  // GETUSER_NO_BROWSER keeps CI and tests from popping a browser open.
  if (process.env.GETUSER_NO_BROWSER) return;
  try { execSync(`open "${url}"`, { stdio: "ignore" }); } catch { /* the URL is printed anyway */ }
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Option arity is command-specific (e.g. --off in notifications vs share).
export function pos(command: string, argv: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("-")) {
      if (grammars[command].options[a]?.value) i++;
      continue;
    }
    out.push(a);
  }
  return out;
}

export const flag = (argv: string[], name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i === -1 ? undefined : argv[i + 1];
};

export const eur = (cents?: number | null): string => `EUR ${((cents ?? 0) / 100).toFixed(2)}`;

export const plural = (n: number, one: string, many = one + "s"): string => `${n} ${n === 1 ? one : many}`;

export const host = (url?: string | null): string => (url ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
