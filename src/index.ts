#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { ApiError, BASE } from "./api.js";
import { info } from "./out.js";
import * as cmd from "./commands.js";

const argv = process.argv.slice(2);
const [name] = argv;

const table: Record<string, (a: string[]) => Promise<void> | void> = {
  init: cmd.init,
  onboard: cmd.onboard,
  login: cmd.login,
  logout: () => cmd.logout(),
  release: cmd.release,
  users: cmd.users,
  insights: cmd.insights,
  instrument: cmd.instrument,
  plan: cmd.plan,
  threads: cmd.threads,
  launch: cmd.launch,
  live: cmd.live,
  report: cmd.report,
  credits: cmd.credits,
  connect: cmd.connect,
  connections: cmd.connections,
  product: cmd.product,
  discover: cmd.discover,
  inbox: cmd.inbox,
  today: cmd.today,
  tasks: cmd.tasks,
  progress: cmd.progress,
  notifications: cmd.notifications,
  placements: cmd.placements,
  portfolio: cmd.portfolio,
  network: cmd.network,
  share: cmd.share,
  evidence: cmd.evidence,
  pause: cmd.pause,
  resume: cmd.resume,
  validate: cmd.validateCmd,
};

if (name === "--help" || name === "-h" || name === "help") {
  cmd.help();
} else if (name === "--version" || name === "-v") {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  console.log(`getuser ${version}`);
} else if (!name || table[name]) {
  try {
    await (name ? table[name](argv) : cmd.guide(argv));
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        info("\n  Your session is no longer valid — run getuser login.\n");
        process.exit(3);
      }
      const message = (err.body as { message?: string })?.message;
      info(`\n  The service refused: ${err.code}${message ? ` — ${message}` : ""}\n`);
      process.exit(err.status === 403 ? 3 : err.status === 409 ? 4 : 5);
    }
    if (err instanceof TypeError && /fetch failed/.test(err.message)) {
      info(`\n  Could not reach Getuser at ${BASE}. Check your connection (or GETUSER_API).\n`);
      process.exit(5);
    }
    info(String(err));
    process.exit(5);
  }
} else {
  info(`\n  There is no "${name}" command.`);
  cmd.help();
  process.exit(2);
}
