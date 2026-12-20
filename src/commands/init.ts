import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { api } from "../api.js";
import { projectId, setIn, writeRaw, FILE } from "../yaml.js";
import {
  isJson, info, head, say, speak, note, next, banner,
  bold, dim, ok, warn,
} from "../out.js";
import { flag, host } from "../types.js";
import { ensureAuth } from "./session.js";
import { detectProject, syncConfig, reportSync, yamlFile, gitRemote } from "./project.js";

// The init interview — scripted questions, never a chat. Names people type
// → channel ids the agent knows.
const CHANNEL_ALIASES: Record<string, string> = {
  "dev.to": "devto", devto: "devto", dev: "devto", hashnode: "hashnode", medium: "medium",
  hn: "hackernews", "hacker news": "hackernews", hackernews: "hackernews",
  "product hunt": "producthunt", producthunt: "producthunt", ph: "producthunt",
  twitter: "x", x: "x", threads: "threads", linkedin: "linkedin", li: "linkedin",
  facebook: "facebook", fb: "facebook", instagram: "instagram", ig: "instagram",
  reddit: "reddit", mastodon: "mastodon", bluesky: "bluesky", bsky: "bluesky",
  telegram: "telegram", tg: "telegram", discord: "discord", slack: "slack",
  matrix: "matrix", zulip: "zulip", lemmy: "lemmy", indiehackers: "indiehackers",
  ih: "indiehackers", lobsters: "lobsters", tumblr: "tumblr", pinterest: "pinterest",
  tiktok: "tiktok", youtube: "youtube", wordpress: "wordpress", blogger: "blogger",
  github: "github_discussions", "github discussions": "github_discussions",
};

async function interview(pid: string): Promise<void> {
  // Scripted mode (piped stdin, GETUSER_INTERVIEW): preload every line —
  // readline drops buffered piped input between questions.
  const scripted = !process.stdin.isTTY;
  const lines = scripted
    ? (await new Promise<string>((res) => {
        let d = ""; process.stdin.on("data", (c) => (d += c)).on("end", () => res(d));
      })).split("\n")
    : [];
  const rl = scripted ? null : createInterface({ input: process.stdin, output: process.stderr });
  const ask = rl
    ? (q: string) => rl.question(q)
    : async (q: string) => { process.stderr.write(q + "\n"); return lines.shift() ?? ""; };
  try {
    head("Before I work — tell me what already happened");
    const done = (await ask(`  Have you already distributed ${bold("yourself")} — posts, listings, communities? ${dim("[y/N]")} `))
      .trim().toLowerCase();
    if (done !== "y" && done !== "yes") {
      note("\n  Then we start from zero: I listen first, publish second.");
      return;
    }
    const raw = await ask(`\n  Where exactly? ${dim("(comma-separated — devto, reddit, producthunt, hn, twitter…) ")}`);
    const entries = raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!entries.length) { note("Nothing to record — moving on."); return; }
    const history: { provider?: string; name?: string; url?: string }[] = [];
    for (const e of entries) {
      const provider = CHANNEL_ALIASES[e];
      if (!provider) {
        const page = (await ask(`  ${bold(e)} — I don't know that one. Paste the page where you posted (or Enter to skip): `)).trim();
        history.push({ name: e, ...(page ? { url: page } : {}) });
        continue;
      }
      const how = (await ask(
        `  ${bold(provider)} — can I use your account? ${dim("[k]ey now · [p]age to share · Enter just to record it")} `,
      )).trim().toLowerCase();
      if (how === "k" || how === "key") {
        const key = (await ask(`    Paste the ${provider} API key (or Enter to skip): `)).trim();
        if (key) {
          await api("/v1/connections", {
            method: "POST", body: { project_id: pid, provider, credentials: { api_key: key } },
          }).then(() => info(`    ${ok("✓")} ${provider} connected`))
            .catch(() => info(`    ${warn("!")} ${provider} key was refused — recorded anyway`));
        }
        history.push({ provider });
      } else if (how === "p" || how === "page") {
        const page = (await ask(`    Paste the URL (post, profile, listing): `)).trim();
        history.push({ provider, ...(page ? { url: page } : {}) });
      } else {
        history.push({ provider });
      }
    }
    setIn(["distribution", "history"], history);
    reportSync(await syncConfig(pid));
    info("");
    await speak(
      `Noted — it's all in ${bold(FILE)} under ${bold("distribution.history")}. `
      + `I treat those places as proven ground: what already worked comes first.`,
    );
  } finally {
    rl?.close();
  }
}

export async function init(argv: string[]): Promise<void> {
  banner();
  if (existsSync(FILE)) {
    info("");
    await speak(`I have already been here — ${FILE} points to ${bold(projectId() ?? "an unknown project")} and I left it untouched.`);
    info("");
    next([["getuser", "where things stand"], ["getuser discover", "see what the market says"]]);
    info("");
    return;
  }

  const d = detectProject();
  const url = flag(argv, "--url") ?? d.repo;
  info("");
  head("Let me look around", "this stays on your machine");
  await speak(
    `You're shipping ${bold(d.name)} — ${d.kind}${d.stack.length ? ` built on ${d.stack.join(" and ")}` : ""}.`
    + (d.description ? `\n“${d.description}” — good, a pitch is half the battle.` : ""),
  );
  if (url) {
    await speak(`${host(url)}${d.readme ? ` and ${d.readme}` : ""} — that is everything I need to work out who this is for. You never fill a form.`, { delay: 8 });
  } else {
    await speak(`${warn("No git remote and no repository URL.")} I learn a product by reading where it lives — add a GitHub remote (I'll pick it up) or run ${bold("getuser init --url <repo or site>")}.`, { delay: 8 });
  }

  await ensureAuth();
  // resolve-or-create: a second init on the same repo returns the
  // existing project — never a duplicate (SWE-53).
  const created = await api("/v1/projects/resolve", { method: "POST", body: { name: d.name, url } }) as {
    project_id: string; resolved: boolean; sdk?: { token: string };
    catalog?: { channels: number; families: number; free: number };
  };
  writeRaw(yamlFile(created.project_id, created.sdk?.token ?? ""));
  if (!created.resolved) reportSync(await syncConfig(created.project_id));

  info("");
  say(`${ok("✓")} ${bold(FILE)} written — ${created.resolved
    ? "linked to the project this repo already has — never a duplicate."
    : "your distribution rules, in Git with your code."}`);
  info("");
  for (const [key, value, why] of [
    ["budget", "EUR 0", "free places only, until you raise it"],
    ["approval", "required", "nothing goes out without your yes"],
    ["test", "off", "one place at a time"],
  ]) info(`    ${key.padEnd(10)}${bold(value.padEnd(10))}${dim(why)}`);

  // The interview: scripted questions about past distribution — the agent's
  // intelligence does the discovery, this part is deliberately programmed.
  const interactive = process.stdin.isTTY || !!process.env.GETUSER_INTERVIEW;
  if (interactive && !isJson(argv) && !argv.includes("--non-interactive") && !argv.includes("--yes")) {
    await interview(created.project_id);
  }

  // The agent starts reading the product in the background — discovery
  // and the inbox are already warm by the first check.
  void api(`/v1/projects/${created.project_id}/snapshot`, { method: "POST" }).catch(() => undefined);

  info("");
  next([["getuser inbox", "what deserves your attention"], ["getuser discover --live", "watch me find people asking"]]);
  info("");
}
