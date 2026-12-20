import * as cmd from "./commands.js";

// The public CLI contract — one registry drives routing, --help output
// and migration hints. A name absent from this table does not exist.
//
// Every handler receives `argv` WITHOUT the command name: the entrypoint
// slices it before dispatch, so handlers read positional arguments from
// index 0. Never reintroduce a second convention.
//
// Retired commands stay reachable during the deprecation window — scripts
// keep working — but each one prints its replacement on stderr first. A
// retired name is never silently remapped to a different operation, and
// nothing retired appears in --help or in "what's next" suggestions.

export type Section = "explore" | "setup" | "preferences";

export interface Command {
  run: (argv: string[]) => Promise<void> | void;
  /** One-line summary. Set on public commands only — it puts the
   *  command in --help, so absence means "hidden legacy". */
  summary?: string;
  /** Help section for public commands. */
  section?: Section;
  /** Migration note printed to stderr before running a retired command. */
  note?: string;
  /** Canonical public destination when this entry is only a rename. */
  aliasOf?: string;
}

export const registry: Record<string, Command> = {
  // Explore — the continuous product surface.
  discover: { run: cmd.discover, section: "explore",
    summary: "find people who need your product" },
  inbox: { run: cmd.inbox, section: "explore",
    summary: "review conversations and take action" },
  learn: { run: cmd.insights, section: "explore",
    summary: "see what the market is teaching you" },
  product: { run: cmd.product, section: "explore",
    summary: "see what Getuser knows about your product" },
  progress: { run: cmd.progress, section: "explore",
    summary: "see your distribution progress" },

  // Setup.
  sdk: { run: cmd.instrument, section: "setup",
    summary: "measure real product usage" },
  validate: { run: cmd.validateCmd, section: "setup",
    summary: "check your project configuration" },

  // Preferences.
  notifications: { run: cmd.notifications, section: "preferences",
    summary: "configure your daily digest" },
  share: { run: cmd.share, section: "preferences",
    summary: "share your progress" },
  logout: { run: () => cmd.logout(), section: "preferences",
    summary: "sign out" },

  // Legacy — reachable, never promoted, always announced.
  login: { run: cmd.login,
    note: "Signing in happens on the first `getuser` run — you usually don't need this." },
  init: { run: cmd.init,
    note: "Folder linking happens during `getuser`; `getuser validate` checks the setup." },
  onboard: { run: cmd.onboard,
    note: "Onboarding runs automatically on the first `getuser`." },
  release: { run: cmd.release,
    note: "Release detection is moving to integrations and `getuser product`; this manual declaration remains transitional." },
  insights: { run: cmd.insights, aliasOf: "learn",
    note: "Renamed: `getuser learn`." },
  instrument: { run: cmd.instrument, aliasOf: "sdk",
    note: "Renamed: `getuser sdk`." },
  users: { run: cmd.users,
    note: "Usage is moving to `getuser learn`; this legacy projection is incomplete." },
  threads: { run: cmd.threads,
    note: "Conversations moved to `getuser inbox`; scripted inbox decisions are temporarily unavailable." },
  today: { run: cmd.today,
    note: "Your daily brief is just `getuser`." },
  tasks: { run: cmd.tasks,
    note: "Tasks are moving into the daily brief; this compatibility command remains explicit." },
  live: { run: cmd.live,
    note: "Live activity is moving to contextual views; this legacy list remains transitional." },
  report: { run: cmd.report,
    note: "Results are moving to `getuser learn`; this legacy report is incomplete." },
  evidence: { run: cmd.evidence,
    note: "Evidence is moving into `getuser product`, inbox and learn; direct operations remain transitional." },
  connect: { run: cmd.connect,
    note: "Console connection is replacing this command; key-based console forms are not available yet." },
  connections: { run: cmd.connections,
    note: "Channel state is moving to the console; management there is incomplete." },
  credits: { run: cmd.credits,
    note: "Wallet management is moving to the console and is not available there yet." },
  pause: { run: cmd.pause,
    note: "Console pause controls are incomplete; this legacy control remains explicit." },
  resume: { run: cmd.resume,
    note: "Console resume controls are incomplete; this legacy control remains explicit." },
  network: { run: cmd.network,
    note: "The Network is opt-in — managed in the console." },
  portfolio: { run: cmd.portfolio,
    note: "Multi-project views live in the console; comparable metrics are still incomplete." },
  placements: { run: cmd.placements,
    note: "Paid placements are handled in the console; the current flow is sandbox-only." },
  plan: { run: cmd.plan,
    note: "The plan workflow is retired — review in interactive `getuser inbox`; scripted decisions are temporarily unavailable." },
  launch: { run: cmd.launch,
    note: "The plan workflow is retired — review in interactive `getuser inbox`; scripted decisions are temporarily unavailable." },
};

export const publicSections: [Section, string][] = [
  ["explore", "Explore"],
  ["setup", "Setup"],
  ["preferences", "Preferences"],
];

export function publicCommands(section: Section): [string, Command][] {
  return Object.entries(registry).filter(
    ([, c]) => c.section === section && c.summary);
}

export interface HiddenCommand {
  name: string;
  note?: string;
  aliasOf?: string;
}

// Hidden transitional entries — scripts may still use them, but they are
// outside the public contract and must never be promoted.
export const hidden: HiddenCommand[] = Object.entries(registry)
  .filter(([, c]) => !c.summary)
  .map(([name, c]) => ({ name, note: c.note, aliasOf: c.aliasOf }));

export const aliases: Record<string, string> = Object.fromEntries(
  hidden.filter((c) => c.aliasOf).map((c) => [c.name, c.aliasOf!]));
