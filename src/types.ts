import { execSync } from "node:child_process";

// Shared domain types — the shapes the service returns, as the CLI reads them.

export type Need = { type?: string; detail?: string };
export type Content = { title?: string; text?: string; body_markdown?: string };

export type Plan = {
  plan_id?: string; id?: string; state?: string; decision?: string;
  channel?: string; providers?: string[]; user?: string; reason?: string;
  reasoning?: string; next_action?: string; content_hash?: string;
  max_total_cents?: number; needs?: Need[]; scheduled_at?: string;
  alternatives?: { provider: string; needs_connection?: boolean }[];
  quotes?: { provider: string }[];
  contents?: Record<string, Content>;
  experiments?: { provider: string; share_cents: number }[];
  agent?: { model?: string };
  brief?: {
    snapshot_status?: string; tagline?: string; audience?: string; value_moment?: string;
    sources?: string[]; channels_considered?: number; channels_connected?: number;
    channels_to_connect?: string[];
  };
};

export type Run = {
  id: string; state: string; provider?: string | null; reserved_cents: number; spent_cents?: number;
  external_id?: string | null; scheduled_at?: string | null; metrics?: Record<string, unknown>;
};

// Small helpers shared across commands.

export const openUrl = (url: string): void => {
  try { execSync(`open "${url}"`, { stdio: "ignore" }); } catch { /* the URL is printed anyway */ }
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const flag = (argv: string[], name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i === -1 ? undefined : argv[i + 1];
};

export const eur = (cents?: number | null): string => `EUR ${((cents ?? 0) / 100).toFixed(2)}`;

export const plural = (n: number, one: string, many = one + "s"): string => `${n} ${n === 1 ? one : many}`;

export const host = (url?: string | null): string => (url ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
