import { existsSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { parse, parseDocument } from "yaml";

export const FILE = "getuser.yaml";

export interface GetuserYaml {
  project?: string;
  url?: string;
  sdk?: { token?: string };
  users?: { known?: { id: string; role?: string; problem?: string }[]; learn?: boolean };
  distribution?: {
    trigger?: "release" | "manual";
    approval?: "required" | "auto";
    budget?: { currency?: string; monthly?: number };
    test?: boolean;
    schedule?: { at?: string };
  };
  network?: { listed?: boolean; host?: boolean };
  privacy?: { mode?: "anonymous" | "consented" };
  [key: string]: unknown;
}

export function readConfig(): GetuserYaml | null {
  if (!existsSync(FILE)) return null;
  return parse(readFileSync(FILE, "utf8")) as GetuserYaml;
}

export function writeRaw(text: string): void {
  writeFileSync(FILE, text);
}

// Edit one value in place — comments and layout of the file are preserved.
export function setIn(path: string[], value: unknown): void {
  const doc = parseDocument(readFileSync(FILE, "utf8"));
  doc.setIn(path, value);
  writeFileSync(FILE, String(doc));
}

export function projectId(): string | null {
  return readConfig()?.project ?? null;
}

// SWE-93 — inspect the file WITHOUT mutating anything and without
// throwing on malformed YAML. Resolution must know what's already on
// disk before it sends a single request.
export type LocalLink =
  | { state: "absent" }
  | { state: "invalid" }
  | { state: "unlinked" }
  | { state: "special" }
  | { state: "linked"; project: string };

export function localLink(): LocalLink {
  if (!existsSync(FILE)) return { state: "absent" };
  // A symlink or non-regular file is never read through nor written —
  // it gets its own diagnosis so nothing follows it by accident.
  try {
    const st = lstatSync(FILE);
    if (st.isSymbolicLink() || !st.isFile()) return { state: "special" };
  } catch {
    return { state: "special" };
  }
  let cfg: GetuserYaml | null;
  try {
    cfg = readConfig();
  } catch {
    return { state: "invalid" };
  }
  // An empty or comments-only file is valid YAML without a link —
  // unlinked, not unreadable. A scalar that parsed is genuinely broken.
  if (cfg === null || cfg === undefined) return { state: "unlinked" };
  if (typeof cfg !== "object") return { state: "invalid" };
  // A link is a non-empty string id — a malformed one is invalid, not absent.
  if ("project" in cfg && (typeof cfg.project !== "string" || !cfg.project))
    return { state: "invalid" };
  return typeof cfg.project === "string" && cfg.project
    ? { state: "linked", project: cfg.project }
    : { state: "unlinked" };
}

// Exclusive create — refuses to overwrite anything that appeared on
// disk between inspection and write.
export function writeExclusive(text: string): void {
  writeFileSync(FILE, text, { flag: "wx" });
}

// Local validation: same rules as the service (keep in sync).
export function validate(config: unknown): { path: string; message: string }[] {
  const errors: { path: string; message: string }[] = [];
  const c = config as Record<string, unknown> | null;
  if (!c || typeof c !== "object") return [{ path: ".", message: "empty or invalid file" }];
  if (!c.project || typeof c.project !== "string") {
    errors.push({ path: "project", message: "required: the project id" });
  }
  if (c.url !== undefined && typeof c.url !== "string") {
    errors.push({ path: "url", message: "expected a URL" });
  }
  const users = c.users as Record<string, unknown> | undefined;
  if (users?.known && !Array.isArray(users.known)) {
    errors.push({ path: "users.known", message: "expected a list of portraits" });
  }
  const dist = c.distribution as Record<string, unknown> | undefined;
  if (dist?.approval && !["required", "auto"].includes(dist.approval as string)) {
    errors.push({ path: "distribution.approval", message: "required or auto" });
  }
  if (dist?.test !== undefined && typeof dist.test !== "boolean") {
    errors.push({ path: "distribution.test", message: "expected true or false" });
  }
  const monthly = (dist?.budget as Record<string, unknown> | undefined)?.monthly;
  if (monthly !== undefined && (typeof monthly !== "number" || monthly < 0)) {
    errors.push({ path: "distribution.budget.monthly", message: "expected a number ≥ 0 (EUR)" });
  }
  const at = (dist?.schedule as Record<string, unknown> | undefined)?.at;
  if (at !== undefined && (typeof at !== "string" || isNaN(Date.parse(at)))) {
    errors.push({ path: "distribution.schedule.at", message: "expected an ISO date" });
  }
  const priv = c.privacy as Record<string, unknown> | undefined;
  if (priv?.mode && !["anonymous", "consented"].includes(priv.mode as string)) {
    errors.push({ path: "privacy.mode", message: "anonymous or consented" });
  }
  if (dist?.trigger && !["release", "manual"].includes(dist.trigger as string)) {
    errors.push({ path: "distribution.trigger", message: "release or manual" });
  }
  const currency = (dist?.budget as Record<string, unknown> | undefined)?.currency;
  if (currency !== undefined && (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency))) {
    errors.push({ path: "distribution.budget.currency", message: "expected a 3-letter code, e.g. EUR" });
  }
  // contradictions — the file may be well-typed and still not mean anything
  if (dist?.approval === "auto" && monthly !== undefined && typeof monthly === "number" && monthly === 0) {
    errors.push({ path: "distribution", message: "approval auto with a zero budget contradicts itself — either cap spend or require approval" });
  }
  if (users?.learn === false && Array.isArray(users?.known) && (users.known as unknown[]).length > 0) {
    errors.push({ path: "users", message: "learn is false but portraits are declared — pick one source of truth" });
  }
  if (c.sdk && typeof c.sdk === "object" && (c.sdk as Record<string, unknown>).token !== undefined
      && typeof (c.sdk as Record<string, unknown>).token !== "string") {
    errors.push({ path: "sdk.token", message: "expected a string" });
  }
  return errors;
}
