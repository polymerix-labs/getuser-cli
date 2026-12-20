import { execSync } from "node:child_process";

// Shared domain types — the shapes the service returns, as the CLI reads them.

export type Need = { type?: string; detail?: string };
export type Content = { title?: string; text?: string; body_markdown?: string };

// Who acts on a step: Getuser after the user's yes, Getuser once the
// account is connected, or the user (no publishing API there).
export type Owner = "getuser" | "connect" | "you";
export type Thread = {
  thread_id: string; provider: string; place: string; url: string; title: string;
  num_comments: number; age_hours: number; why: string; reply: string; owner: Owner;
  excerpt?: string; in_reply_to?: string;
};
export type Strategy = {
  situation: string;
  audience: { who: string; places: { channel: string; place: string; why: string; rule?: string }[] };
  phases: { when: string; name: string; goal: string;
    actions: { channel: string; place: string; what: string; cadence: string; owner: Owner }[] }[];
  habits: { every: string; what: string }[];
  measure: { signal: string; review: string };
};

export type Plan = {
  stage?: "new" | "started" | "measured"; week?: number; progress?: string; accepted_at?: string;
  strategy?: Strategy; threads?: Thread[]; threads_scanned?: number;
  post?: Content & { channel: string; place: string; owner: Owner };
  setup?: { provider: string; why: string }[];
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
    name?: string; snapshot_status?: string; tagline?: string; audience?: string; value_moment?: string;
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
  // GETUSER_NO_BROWSER keeps CI and tests from popping a browser open.
  if (process.env.GETUSER_NO_BROWSER) return;
  try { execSync(`open "${url}"`, { stdio: "ignore" }); } catch { /* the URL is printed anyway */ }
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Flags that consume the next token as their value. An option value must
// never be mistaken for a verb, a title or an identifier (SWE-89).
const VALUE_FLAGS = new Set([
  "--reason", "--depends", "--external", "--est", "--priority", "--state",
  "--channel", "--pin", "--provider", "--brief", "--amount", "--slots",
  "--guest", "--slot", "--rec", "--kind", "--minutes", "--limit", "--url",
]);

// Positionals with every flag — and the values of value-flags — removed.
export function pos(argv: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("-")) {
      if (VALUE_FLAGS.has(a)) i++;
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
