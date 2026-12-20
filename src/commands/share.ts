import { api } from "../api.js";
import {
  isJson, printJson, head, say, kv, bold, dim, ok, info,
} from "../out.js";
import { needProject } from "./project.js";

// SWE-58 — put distribution progress on the public space. Toggles are
// per-element opt-ins; badges/cards are computed server-side, the CLI
// only prints links and markdown.

type Space = { slug?: string; enabled?: boolean };
type Vis = { progress_visibility: Record<string, boolean> };

export async function share(argv: string[]): Promise<void> {
  const pid = needProject();
  const on = argv.includes("--on") ? argv[argv.indexOf("--on") + 1] : null;
  const off = argv.includes("--off") ? argv[argv.indexOf("--off") + 1] : null;

  if (on !== null || off !== null) {
    const toggles: Record<string, boolean> = {};
    for (const k of (on ?? "").split(",")) if (k.trim()) toggles[k.trim()] = true;
    for (const k of (off ?? "").split(",")) if (k.trim()) toggles[k.trim()] = false;
    const r = await api(`/v1/projects/${pid}/public-space/progress`, {
      method: "PUT", body: JSON.stringify(toggles),
    }) as Vis;
    if (isJson(argv)) return printJson(r);
    const v = r.progress_visibility;
    ok(`visibility — calendar:${v.calendar ? "on" : "off"}`
       + ` score:${v.score ? "on" : "off"}`
       + ` outcomes:${v.outcomes ? "on" : "off"}`);
    return;
  }

  const space = await api(`/v1/projects/${pid}/public-space`) as Space;
  if (isJson(argv)) return printJson(space);
  head("Share your progress");
  if (!space.enabled || !space.slug) {
    say(dim("  Enable the public space first — the console's product page"
            + " has the toggle."));
    return;
  }
  const base = "https://getuser.io";
  const url = `${base}/p/${space.slug}/progress`;
  kv([
    ["progress page", url],
    ["card (og)", `${base}/p/${space.slug}/card.svg`],
  ]);
  say("");
  say("  README badges:", 0);
  for (const m of ["score", "streak", "conversations"]) {
    say(`[![distribution](${base}/p/${space.slug}/badge.svg?m=${m})](${url})`);
  }
  say("");
  info("toggles: getuser share --on calendar,score | --off outcomes");
}
