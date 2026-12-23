#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { ApiError, BASE } from "./api.js";
import { info } from "./out.js";
import * as cmd from "./commands.js";
import { registry } from "./registry.js";
import { validateCommandArgs } from "./argv.js";
import { maybeOfferUpdate } from "./update.js";

const argv = process.argv.slice(2);
const [name] = argv;
const spec = Object.hasOwn(registry, name) ? registry[name] : undefined;

if (name === "--help" || name === "-h" || name === "help") {
  cmd.help();
} else if (name === "--version" || name === "-v") {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  console.log(`getuser ${version}`);
} else if (!name || spec || name.startsWith("-")) {
  // Flags without a command belong to the bare experience itself:
  // `getuser --json`, `getuser --url …` reach onboarding/the brief,
  // never the unknown-command error (SWE-91).
  try {
    // Command help is a local contract lookup, never a command execution:
    // it must produce zero HTTP and zero mutation.
    if (spec && argv.slice(1).some((a) => a === "--help" || a === "-h")) {
      cmd.commandHelp(name);
      process.exit(0);
    }
    if (!spec) cmd.validateBareArgs(argv);
    // Every command — bare getuser included — gets the update check
    // first: a newer release is offered once, never forced, and never
    // at the cost of blocking the command itself.
    await maybeOfferUpdate();
    // Handlers always receive argv without the command name — one
    // convention for every command (SWE-65/70).
    if (spec) validateCommandArgs(name, argv.slice(1));
    await (spec ? spec.run(argv.slice(1)) : cmd.guide(argv));
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        // The token is dead — drop it so the next run signs in again
        // instead of looping on the same 401 (SWE-71).
        const { clearToken } = await import("./creds.js");
        clearToken();
        info("\n  Your session expired — run getuser again to sign in.\n");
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
