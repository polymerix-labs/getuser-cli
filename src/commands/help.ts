import { BASE } from "../api.js";
import { info, head, note, next, banner, say } from "../out.js";
import { publicCommands, publicSections } from "../registry.js";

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
      ([name, c]) => [`getuser ${name}`, c.summary] as [string, string]));
  }
  head("Options");
  next([["-h, --help", "show help"], ["-v, --version", "show version"]]);
  info("");
  note(`Use --json on supported commands · GETUSER_API to target another server (now ${BASE})`);
  info("");
}

type CommandHelp = {
  usage: string[];
  limits?: string;
};

// Contextual help is static and local by design: asking for help must
// never authenticate, open a browser, read project state or mutate a
// write command (SWE-91).
const COMMAND_HELP: Record<string, CommandHelp> = {
  discover: { usage: ["getuser discover [--once | --live] [--json]"] },
  inbox: { usage: ["getuser inbox [--json]"],
    limits: "non-interactive review/approve/edit/cancel are temporarily unavailable until revision review is supported; use the interactive inbox" },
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

};

export function commandHelp(name: string): void {
  const entry = COMMAND_HELP[name] ?? { usage: [`getuser ${name} [options]`] };
  banner(`getuser ${name}`);
  head("Status");
  say("Public command.");
  if (entry.limits) note(`Current limit: ${entry.limits}.`);
  head("Usage");
  for (const line of entry.usage) say(line);
  info("");
}
