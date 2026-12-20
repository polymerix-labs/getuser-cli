import { BASE } from "../api.js";
import { info, head, note, next, banner, say } from "../out.js";
import { publicCommands, publicSections, registry } from "../registry.js";

// --help renders the public contract straight from the registry — it can
// never drift from the commands that actually exist. Layout and wording
// follow the public-contract mockup (SWE-91): Usage, Start here, the
// three sections in order, then global Options.

export function help(): void {
  banner("While you build, Getuser finds your users.");
  head("Usage");
  say("getuser [command] [options]");
  head("Start here");
  next([["getuser", "see what happened while you were building"]]);
  for (const [section, title] of publicSections) {
    head(title);
    next(publicCommands(section).map(
      ([name, c]) => [`getuser ${name}`, c.summary!] as [string, string]));
  }
  head("Options");
  next([["-h, --help", "show help"], ["-v, --version", "show version"]]);
  info("");
  note(`Use --json on supported commands · GETUSER_API to target another server (now ${BASE})`);
  info("");
}

type CommandHelp = {
  usage: string[];
  migration?: string;
  limits?: string;
};

// Contextual help is static and local by design: asking for help must
// never authenticate, open a browser, read project state or mutate a
// legacy write command (SWE-91).
const COMMAND_HELP: Record<string, CommandHelp> = {
  discover: { usage: ["getuser discover [--once | --live] [--json]"] },
  inbox: { usage: ["getuser inbox [--json]"],
    limits: "non-interactive review/approve/edit/cancel are temporarily unavailable because of a positional-routing regression; use the interactive inbox, never the list fallback, until that repair ships" },
  learn: { usage: [
    "getuser learn [--json]",
    "getuser learn reject <learning> --reason <why>",
    "getuser learn act <learning>",
  ] },
  product: { usage: [
    "getuser product [--json]",
    "getuser product --changes [--json]",
  ], limits: "manual capability correction is temporarily unavailable because the CLI/backend correction contract disagrees; the read view and change history remain available" },
  progress: { usage: ["getuser progress [--json]"] },
  sdk: { usage: ["getuser sdk [--json]"] },
  validate: { usage: ["getuser validate [--json]"] },
  notifications: { usage: [
    "getuser notifications [--json]",
    "getuser notifications --daily|--weekly|--off [--hour <n>] [--tz <name>] [--categories <a,b>]",
  ] },
  share: { usage: [
    "getuser share [--json]",
    "getuser share --on calendar,score",
    "getuser share --off outcomes",
  ] },
  logout: { usage: ["getuser logout"] },

  login: { usage: ["getuser login"], migration: "use bare `getuser`; sign-in is part of the first run",
    limits: "kept for scripts; it only starts the same device sign-in" },
  init: { usage: ["getuser init [--url <repo-or-site>]"], migration: "use bare `getuser` or `getuser --url <repo-or-site>`",
    limits: "the old interview remains transitional; automatic onboarding owns setup" },
  onboard: { usage: ["getuser onboard"], migration: "use bare `getuser`",
    limits: "the server-driven flow already resumes automatically" },
  release: { usage: ["getuser release <version>"], migration: "connect the release integration; inspect `getuser product`",
    limits: "manual release declaration is transitional and does not prove functional delivery" },
  insights: { usage: ["getuser insights [--json]"], migration: "use `getuser learn`",
    limits: "exact rename; the old spelling is removed after parity is proven" },
  instrument: { usage: ["getuser instrument [--json]"], migration: "use `getuser sdk`",
    limits: "exact rename; the old spelling is removed after parity is proven" },
  users: { usage: ["getuser users [--json]"], migration: "use `getuser learn`",
    limits: "the old usage table is incomplete compared with the learn view" },
  threads: { usage: ["getuser threads [--json]", "getuser threads --approve <action>"], migration: "use `getuser inbox`",
    limits: "kept for scripts; the interactive inbox is the working decision path, while scripted inbox decisions are temporarily unavailable" },
  today: { usage: ["getuser today [--minutes <n>]"], migration: "use bare `getuser`",
    limits: "the separate today view is transitional; the brief owns the daily budget" },
  tasks: { usage: [
    "getuser tasks [--json]",
    "getuser tasks new <title> --reason <why>",
    "getuser tasks <id> done --reason <why>",
  ], migration: "use bare `getuser` for the daily list",
    limits: "task actions are not yet fully folded into the brief; this compatibility command is explicit" },
  live: { usage: ["getuser live [--json]"], migration: "use `getuser discover --live` or the contextual live views",
    limits: "the global run list is transitional and does not replace engine-specific views" },
  report: { usage: ["getuser report [--json]"], migration: "use `getuser learn`",
    limits: "the old report is a partial projection of attribution" },
  evidence: { usage: [
    "getuser evidence show <id>",
    "getuser evidence verify <id>",
    "getuser evidence stale <id>",
    "getuser evidence generate",
  ], migration: "move evidence into `getuser product`, `getuser inbox` and `getuser learn`",
    limits: "direct evidence operations remain for migration until contextual evidence parity is proven" },
  connect: { usage: ["getuser connect <provider> [--set <key=value>]"], migration: "move provider connection to the console",
    limits: "OAuth console connection exists, but key-based console forms are unavailable in this version and effective provider permissions are not yet proven" },
  connections: { usage: ["getuser connections [--json]"], migration: "move connection management to the console",
    limits: "read-only compatibility view; console management is incomplete for key-based providers and effective permissions are not yet proven" },
  credits: { usage: ["getuser credits [--json]", "getuser credits add <euros>"], migration: "move wallet management to the console",
    limits: "console wallet management is not available in this version; payment operations stay explicit and are never spending suggestions" },
  pause: { usage: ["getuser pause"], migration: "move pause control to the console or a contextual control",
    limits: "legacy global pause; console parity is required before withdrawal" },
  resume: { usage: ["getuser resume"], migration: "move resume control to the console or a contextual control",
    limits: "legacy global resume; console parity is required before withdrawal" },
  network: { usage: [
    "getuser network [--json]",
    "getuser network join --slots <a,b>",
    "getuser network propose --guest <project> --slot <slot>",
    "getuser network consent|refuse|suspend|resume|end <recommendation>",
  ], migration: "manage the opt-in Network in the console",
    limits: "experimental and consent-based; never suggested by the public brief" },
  portfolio: { usage: ["getuser portfolio [--json]"], migration: "use the multi-project console",
    limits: "multi-project comparison is experimental; never suggested by the public brief" },
  placements: { usage: [
    "getuser placements [--json]",
    "getuser placements quote --provider <id> --brief <json>",
    "getuser placements approve <order> --amount <cents>",
    "getuser placements cancel <order>",
  ], migration: "review paid placement opportunities in the console",
    limits: "sandbox-only commercial flow; never suggested by the public brief" },
  plan: { usage: ["getuser plan [--json]"], migration: "act on conversations in `getuser inbox`",
    limits: "the old plan workflow is retired; it is not the distribution model anymore; scripted inbox decisions are temporarily unavailable" },
  launch: { usage: ["getuser launch <plan> --yes"], migration: "approve the exact inbox draft instead",
    limits: "retired plan publishing remains only until active legacy plans are drained; scripted inbox approval is temporarily unavailable" },
};

export function commandHelp(name: string): void {
  const entry = COMMAND_HELP[name] ?? { usage: [`getuser ${name} [options]`] };
  const spec = registry[name];
  banner(`getuser ${name}`);
  head("Status");
  if (spec?.note) {
    say(`Transitional compatibility command — ${spec.note}`);
    if (entry.migration) say(`Migration: ${entry.migration}.`);
  } else {
    say("Public command.");
  }
  if (entry.limits) note(`Current limit: ${entry.limits}.`);
  head("Usage");
  for (const line of entry.usage) say(line);
  info("");
}
