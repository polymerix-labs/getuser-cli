// SWE-89 — the argv grammar is part of the command contract. It is
// enforced once in the entrypoint, before authentication, project
// resolution or dispatch, so malformed input can never become a write.
import { fail } from "./out.js";

type OptionSpec = { value: boolean };
type Form = {
  positional: string[];
  options: string[];
  required?: string[];
  conflicts?: [string, string][];
  usage: string;
};
type ValueValidator = (value: string) => string | null;
type Grammar = {
  options: Record<string, OptionSpec>;
  forms: Form[];
  valueValidators?: Record<string, ValueValidator>;
};

const options = ({ bool = [], value = [] }: {
  bool?: string[]; value?: string[];
}): Record<string, OptionSpec> => Object.fromEntries([
  ...bool.map((name) => [name, { value: false }]),
  ...value.map((name) => [name, { value: true }]),
]);

const usage = (lines: string[]): string => `usage: ${lines.join(" · ")}`;

const form = (positional: string[], flags: string[], use: string,
  required: string[] = [], conflicts: [string, string][] = []): Form => ({
  positional, options: flags, required, conflicts, usage: use,
});

const integer = (name: string, min: number, max?: number): ValueValidator => (value) => {
  if (!/^\d+$/.test(value)) return `${name} must be an integer`;
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < min || (max !== undefined && n > max)) {
    return max === undefined ? `${name} must be a safe integer >= ${min}` : `${name} must be between ${min} and ${max}`;
  }
  return null;
};
const commaListOf = (name: string, allowed: readonly string[]): ValueValidator =>
  (value) => {
    const items = value.split(",").map((item) => item.trim());
    return items.length > 0 && items.length <= allowed.length
      && new Set(items).size === items.length
      && items.every((item) => item && allowed.includes(item))
      ? null : `${name} must be a comma-separated list of: ${allowed.join(", ")}`;
  };
const timezone = (name: string): ValueValidator =>
  (value) => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: value });
      return null;
    } catch {
      return `${name} must be a valid IANA timezone`;
    }
  };
const viewConflict: [string, string][] = [["--once", "--live"]];
const json = "--json";
const NOTIFICATION_CATEGORIES = ["discoveries", "replies", "objections", "tasks", "progress", "outcomes"];
const VISIBILITY_KEYS = ["calendar", "score", "outcomes"];

const discoverUsage = usage(["getuser discover [--once | --live] [--review] [--json]"]);
const inboxUsage = usage([
  "getuser inbox [--json] [--unread] [--kind <kind>] [--channel <channel>] [--conversation <id>] [--no-interactive]",
]);
const learnUsage = usage([
  "getuser learn [--json] [--once | --live] [--history]",
  "getuser learn reject <learning-id> --reason <why>",
  "getuser learn act <learning-id> [--channel <channel>]",
]);
const productUsage = usage([
  "getuser product [--json] [--once | --live] [--changes [--cursor <cur>]]",
  "getuser product correct <capability> --status <s> --reason <why> [--yes]",
]);
const learnForms = (): Form[] => [
  form([], [json, "--once", "--live", "--history"], learnUsage, [], viewConflict),
  form(["reject", "<value>"], ["--reason"], learnUsage, ["--reason"]),
  form(["act", "<value>"], ["--channel"], learnUsage),
];

export const grammars: Record<string, Grammar> = {
  discover: {
    options: options({ bool: [json, "--once", "--live", "--review"] }),
    forms: [form([], [json, "--once", "--live", "--review"], discoverUsage, [], viewConflict)],
  },
  inbox: {
    options: options({
      bool: [json, "--unread", "--no-interactive", "--yes"],
      value: ["--kind", "--channel", "--content", "--conversation"],
    }),
    forms: [
      form([], [json, "--unread", "--kind", "--channel", "--conversation", "--no-interactive"], inboxUsage),
      form(["review", "<value>"], [json], inboxUsage),
      form(["approve", "<value>"], [json, "--yes"], inboxUsage, ["--yes"]),
      form(["edit", "<value>"], [json, "--content"], inboxUsage, ["--content"]),
      form(["cancel", "<value>"], [json], inboxUsage),
    ],
  },
  learn: { options: options({ bool: [json, "--once", "--live", "--history"], value: ["--reason", "--channel"] }), forms: learnForms() },
  product: {
    options: options({
      bool: [json, "--once", "--live", "--changes", "--yes"],
      value: ["--cursor", "--status", "--reason"],
    }),
    forms: [
      form([], [json, "--once", "--live", "--changes", "--cursor"],
           productUsage, [], [
        ...viewConflict, ["--changes", "--once"], ["--changes", "--live"],
        ["--cursor", "--once"], ["--cursor", "--live"],
      ]),
      form(["correct", "<value>"], ["--status", "--reason", "--yes"],
           productUsage, ["--status", "--reason"]),
    ],
  },
  progress: {
    options: options({ bool: [json] }),
    forms: [form([], [json], usage(["getuser progress [--json]"]))],
  },
  sdk: {
    options: options({ bool: [json] }),
    forms: [form([], [json], usage(["getuser sdk [--json]"]))],
  },
  validate: {
    options: options({ bool: [json, "--remote"] }),
    forms: [form([], [json, "--remote"], usage(["getuser validate [--json] [--remote]"]))],
  },
  notifications: {
    options: options({
      bool: [json, "--daily", "--weekly", "--off"],
      value: ["--hour", "--tz", "--timezone", "--categories"],
    }),
    forms: [form([], [json, "--daily", "--weekly", "--off", "--hour", "--tz", "--timezone", "--categories"],
      usage(["getuser notifications [--json]", "getuser notifications --daily|--weekly|--off [--hour <n>] [--tz <name>] [--categories <a,b>]"]),
      [], [["--daily", "--weekly"], ["--daily", "--off"], ["--weekly", "--off"], ["--tz", "--timezone"]])],
    valueValidators: {
      "--hour": integer("--hour", 0, 23),
      "--tz": timezone("--tz"),
      "--timezone": timezone("--timezone"),
      "--categories": commaListOf("--categories", NOTIFICATION_CATEGORIES),
    },
  },
  share: {
    options: options({ bool: [json], value: ["--on", "--off"] }),
    forms: [form([], [json, "--on", "--off"], usage(["getuser share [--json]", "getuser share --on <a,b> [--off <c,d>]"]))],
    valueValidators: {
      "--on": commaListOf("--on", VISIBILITY_KEYS),
      "--off": commaListOf("--off", VISIBILITY_KEYS),
    },
  },
  logout: {
    options: options({}),
    forms: [form([], [], usage(["getuser logout"]))],
  },
};

const matches = (form: Form, positionals: string[]): boolean =>
  form.positional.length === positionals.length
  && form.positional.every((want, i) => want === "<value>" || want === positionals[i]);

export function validateCommandArgs(name: string, argv: string[]): void {
  const grammar = grammars[name];
  if (!grammar) fail(2, `no argv grammar registered for ${name} — the command contract is incomplete.`);
  const positionals: string[] = [];
  const present = new Map<string, true | string>();
  const firstUsage = grammar.forms[0]?.usage ?? `usage: getuser ${name}`;

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("-")) {
      if (!token.trim()) fail(2, `empty positional argument — ${firstUsage}`);
      positionals.push(token);
      continue;
    }
    const spec = grammar.options[token];
    if (!spec) fail(2, `unknown option ${token} — ${firstUsage}`);
    if (present.has(token)) {
      fail(2, `duplicate option ${token} — ${firstUsage}`);
    }
    if (!spec.value) {
      present.set(token, true);
      continue;
    }
    const value = argv[i + 1];
    if (value === undefined || !value.trim() || value.startsWith("-")) {
      fail(2, `${token} requires a value — ${firstUsage}`);
    }
    const error = grammar.valueValidators?.[token]?.(value);
    if (error) fail(2, `${error} — ${firstUsage}`);
    present.set(token, value);
    i++;
  }

  if (name === "share") {
    const fields = new Set<string>();
    for (const raw of present.values()) {
      if (typeof raw !== "string") continue;
      for (const key of raw.split(",").map(k => k.trim())) {
        if (fields.has(key)) fail(2, `duplicate setting — ${firstUsage}`);
        fields.add(key);
      }
    }
  }

  const candidates = grammar.forms.filter(candidate => matches(candidate, positionals));
  if (!candidates.length) {
    const unexpected = positionals[positionals.length - 1];
    fail(2, positionals.length
      ? `unexpected argument ${unexpected} — ${firstUsage}`
      : `missing arguments — ${firstUsage}`);
  }

  const errors: string[] = [];
  for (const candidate of candidates) {
    const flags = [...present.keys()];
    const unsupported = flags.filter((flag) => !candidate.options.includes(flag));
    if (unsupported.length) {
      errors.push(`unsupported option ${unsupported[0]} for this form — ${candidate.usage}`);
      continue;
    }
    const missing = (candidate.required ?? []).filter((flag) => !present.has(flag));
    if (missing.length) {
      errors.push(`missing required option ${missing[0]} — ${candidate.usage}`);
      continue;
    }
    const conflict = (candidate.conflicts ?? []).find(([a, b]) => present.has(a) && present.has(b));
    if (conflict) {
      errors.push(`${conflict[0]} and ${conflict[1]} are mutually exclusive — ${candidate.usage}`);
      continue;
    }
    if (name === "inbox" && positionals.length) {
      // SWE-109 requires a reviewed revision before scripted decisions can ship.
      fail(2, "scripted inbox decisions are temporarily unavailable — use interactive `getuser inbox`.");
    }
    return;
  }
  fail(2, errors[0] ?? `invalid arguments — ${firstUsage}`);
}
