import { api } from "../api.js";
import { isJson, printJson, info, fail, speak, next, banner, bold } from "../out.js";
import { host } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject, syncConfig, gitRemote } from "./project.js";

// A shipped version — the agent folds it into its understanding of the product.

export async function release(argv: string[]): Promise<void> {
  const version = argv[1];
  if (!version || version.startsWith("--")) fail(2, "Which version did you ship?  getuser release 1.4.0");
  await ensureAuth();
  const pid = needProject();
  await syncConfig(pid);
  const res = await api("/v1/releases", { method: "POST", body: { project_id: pid, version } }) as { release_id: string };
  if (isJson(argv)) return printJson(res);
  banner(`${version} is out. Now it gets an audience.`);
  info("");
  const repo = gitRemote();
  await speak(
    `Noted — ${bold(version)} is on record (${res.release_id}).`
    + (repo
      ? ` I'm reading ${host(repo)} to understand what you shipped and who it was built for.`
      : " You have no repository for me to read, so I'll work from what I already know — thinner, but workable."),
  );
  info("");
  next([["getuser plan", "see what I decided — and what I wrote"]]);
  info("");
}
