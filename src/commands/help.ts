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
      ([name, c]) => [`getuser ${name}`, c.summary!] as [string, string]));
  }
  head("Options");
  next([["-h, --help", "show help"], ["-v, --version", "show version"]]);
  info("");
  note(`Use --json on supported commands · GETUSER_API to target another server (now ${BASE})`);
  info("");
}
