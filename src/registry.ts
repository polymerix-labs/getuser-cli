import * as cmd from "./commands.js";

// One registry drives routing and help. Unregistered names are unknown.

// Every handler receives `argv` WITHOUT the command name: the entrypoint
// slices it before dispatch, so handlers read positional arguments from
// index 0. Never reintroduce a second convention.
//
export type Section = "explore" | "setup" | "preferences";

export interface Command {
  run: (argv: string[]) => Promise<void> | void;
  summary: string;
  section: Section;
}

export const registry: Record<string, Command> = {
  // Explore — the continuous product surface.
  discover: { run: cmd.discover, section: "explore",
    summary: "find people who need your product" },
  inbox: { run: cmd.inbox, section: "explore",
    summary: "review conversations and take action" },
  learn: { run: cmd.learn, section: "explore",
    summary: "see what the market is teaching you" },
  product: { run: cmd.product, section: "explore",
    summary: "see what Getuser knows about your product" },
  progress: { run: cmd.progress, section: "explore",
    summary: "see your distribution progress" },

  // Setup.
  sdk: { run: cmd.sdk, section: "setup",
    summary: "measure real product usage" },
  validate: { run: cmd.validateCmd, section: "setup",
    summary: "check your project configuration" },

  // Preferences.
  notifications: { run: cmd.notifications, section: "preferences",
    summary: "configure your daily digest" },
  share: { run: cmd.share, section: "preferences",
    summary: "share your progress" },
  logout: { run: cmd.logout, section: "preferences",
    summary: "sign out" },
};

export const publicSections: [Section, string][] = [
  ["explore", "Explore"],
  ["setup", "Setup"],
  ["preferences", "Preferences"],
];

export function publicCommands(section: Section): [string, Command][] {
  return Object.entries(registry).filter(
    ([, c]) => c.section === section);
}
