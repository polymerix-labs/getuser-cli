import { BASE } from "../api.js";
import { info, head, note, next, banner } from "../out.js";
import { publicCommands, publicSections } from "../registry.js";

// --help renders the public contract straight from the registry — it can
// never drift from the commands that actually exist.

export function help(): void {
  banner();
  head("Start here");
  next([["getuser", "see what happened while you were building"]]);
  for (const [section, title] of publicSections) {
    head(title);
    next(publicCommands(section).map(
      ([name, c]) => [`getuser ${name}`, c.summary!] as [string, string]));
  }
  info("");
  note(`Use --json on supported commands · GETUSER_API to target another server (now ${BASE})`);
  info("");
}
