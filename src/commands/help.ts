import { BASE } from "../api.js";
import { info, head, note, next, banner } from "../out.js";

// Usage — organized by the journey: start, ship, understand, control.

export function help(): void {
  banner();
  head("Start");
  next([
    ["getuser", "the entrypoint — first run sets up, later runs brief you"],
    ["getuser init", "re-link this folder to a project"],
  ]);
  head("Ship");
  next([
    ["getuser release <version>", "tell me you shipped — I study the product"],
    ["getuser threads", "replies drafted, each waiting for your yes"],
    ["getuser threads --approve <id>", "approve one intervention"],
    ["getuser live [--watch]", "what is out there right now"],
    ["getuser report [--run id]", "what each intervention brought"],
  ]);
  head("Listen");
  next([
    ["getuser today", "your daily distribution habit — bounded, justified"],
    ["getuser tasks", "the whole board; tasks new/start/done/dismiss"],
    ["getuser progress", "the contribution calendar + explained score"],
    ["getuser notifications", "daily/weekly digest — configure or read the latest"],
    ["getuser share", "public progress page, badges, OG card + visibility toggles"],
    ["getuser inbox", "what deserves your attention — keyboard driven"],
    ["getuser discover [--live]", "who's looking for what you built"],
    ["getuser product", "the living profile of what you shipped"],
  ]);
  head("Understand");
  next([
    ["getuser users [--pin id]", "who uses the product"],
    ["getuser insights", "what usage taught me"],
    ["getuser instrument", "give me eyes (tracking SDK)"],
  ]);
  head("Control");
  next([
    ["getuser connect <channel>", "let me publish somewhere  [--key | --set k=v]"],
    ["getuser connections", "where I may publish"],
    ["getuser credits [add n]", "the wallet I can never exceed"],
    ["getuser pause | resume", "stop or restart everything  [--run id]"],
    ["getuser validate", "check getuser.yaml"],
    ["getuser login | logout", "session"],
  ]);
  head("Legacy", "deprecation window — continuous projects use inbox + threads");
  next([
    ["getuser plan", "(deprecated) request a distribution plan"],
    ["getuser launch [plan]", "(deprecated) approve and publish a plan"],
  ]);
  info("");
  note(`Use --json on supported commands · GETUSER_API to target another server (now ${BASE})`);
  info("");
}
