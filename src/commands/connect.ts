import { api } from "../api.js";
import { isJson, printJson, info, fail, say, speak, head, note, next, banner, bold, dim, ok, warn } from "../out.js";
import { flag, openUrl } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";

// Channel connections — where the agent is allowed to publish.

export async function connect(argv: string[]): Promise<void> {
  const provider = argv[1];
  if (!provider || provider.startsWith("--")) {
    fail(2, "Which channel?  getuser connect devto --key <api key>   ·   getuser connect reddit");
  }
  await ensureAuth();
  const pid = needProject();
  const sets: Record<string, string> = {};
  argv.forEach((a, i) => {
    if (a !== "--set" || !argv[i + 1]) return;
    const eq = argv[i + 1].indexOf("=");
    sets[argv[i + 1].slice(0, eq)] = argv[i + 1].slice(eq + 1);
  });
  if (flag(argv, "--key")) sets.api_key = flag(argv, "--key")!;
  if (Object.keys(sets).length) {
    await api("/v1/connections", { method: "POST", body: { project_id: pid, provider, credentials: sets } });
    info("");
    await speak(`${ok("✓")} ${bold(provider)} is mine to use. I can now publish there — still only after you approve each post.`);
    info("");
    next([["getuser plan", "I'll take this channel into account"]]);
    info("");
    return;
  }
  const res = await api(`/v1/connections/${provider}/start?project=${pid}`) as { authorization_url?: string };
  if (res.authorization_url) {
    head(`Authorize ${provider}`);
    await speak(`Review the requested permissions in your browser before connecting ${provider}.`);
    note(res.authorization_url);
    openUrl(res.authorization_url);
    info("");
  } else {
    say(`${provider} works with a key rather than a browser sign-in:`);
    next([[`getuser connect ${provider} --key <key>`, "or --set field=value for channels that need more"]]);
  }
}

export async function connections(argv: string[]): Promise<void> {
  const pid = needProject();
  const data = await api(`/v1/connections?project=${pid}`) as { connections: { provider: string; kind: string }[] };
  if (isJson(argv)) return printJson(data);
  banner("Where I'm allowed to publish.");
  info("");
  if (!data.connections.length) await speak(`${warn("●")} Nowhere yet — getuser connect <channel> gives me a first one.`);
  for (const c of data.connections) say(`${ok("●")} ${bold(c.provider)}  ${dim(c.kind)}`);
  info("");
}
