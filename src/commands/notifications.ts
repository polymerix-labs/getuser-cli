import { api } from "../api.js";
import {
  isJson, printJson, info, head, say, bold, dim, ok,
} from "../out.js";
import { needProject } from "./project.js";

// SWE-55 — a morning recap, not a notification firehose. Prefs live
// server-side per (user, project): `getuser notifications` shows them
// plus the latest digest; --daily/--weekly/--off configure cadence,
// --hour/--tz the local send time, --categories the sections.

type Prefs = {
  frequency: string; hour: number; timezone: string;
  categories: string[]; updated_at: string | null;
};
type Digest = {
  period: string; period_key: string; delivered: string; sent_at: string;
  content: {
    project?: string; silent?: boolean;
    sections: { kind: string; title: string; items: string[];
                detail?: string }[];
  };
};

const flag = (argv: string[], name: string): string | null => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

export async function notifications(argv: string[]): Promise<void> {
  const pid = needProject();
  const freq = argv.includes("--off") ? "off"
    : argv.includes("--weekly") ? "weekly"
    : argv.includes("--daily") ? "daily"
    : null;
  const hour = flag(argv, "--hour");
  const tz = flag(argv, "--tz") ?? flag(argv, "--timezone");
  const cats = flag(argv, "--categories");

  if (freq || hour !== null || tz || cats) {
    const cur = await api(`/v1/projects/${pid}/notifications/prefs`) as {
      prefs: Prefs };
    const body: Record<string, unknown> = {
      frequency: freq ?? cur.prefs.frequency,
      hour: hour !== null ? Number(hour) : cur.prefs.hour,
      timezone: tz ?? cur.prefs.timezone,
      categories: cats ? cats.split(",").map(s => s.trim())
                       : cur.prefs.categories,
    };
    const r = await api(`/v1/projects/${pid}/notifications/prefs`, {
      method: "PUT", body: JSON.stringify(body),
    }) as { prefs: Prefs };
    if (isJson(argv)) return printJson(r);
    if (r.prefs.frequency === "off") {
      ok("Notifications off — effective immediately.");
      return;
    }
    ok(`${r.prefs.frequency} digest · ${r.prefs.hour}:00 ${r.prefs.timezone}`
       + ` · ${r.prefs.categories.join(", ")}`);
    return;
  }

  const [prefsR, digestR] = await Promise.all([
    api(`/v1/projects/${pid}/notifications/prefs`) as Promise<{ prefs: Prefs }>,
    api(`/v1/projects/${pid}/notifications/digest`) as Promise<{
      digest: Digest | null }>,
  ]);
  if (isJson(argv)) return printJson({ ...prefsR, ...digestR });

  const p = prefsR.prefs;
  head("Notifications");
  if (p.frequency === "off") {
    say(dim("  off — run getuser notifications --daily to re-enable"));
  } else {
    say(`  ${bold(p.frequency)} · ${p.hour}:00 ${p.timezone}`
        + ` · ${p.categories.join(", ")}`);
  }
  say("");

  const d = digestR.digest;
  if (!d) {
    say(dim("  No digest yet — the first one lands after your next")
        + ` ${p.hour}:00 ${p.timezone}.`);
    return;
  }
  head(`Latest digest — ${d.period} ${d.period_key}`);
  if (d.content.silent || !d.content.sections?.length) {
    say(dim("  Quiet period — nothing worth reporting. Silence is fine."));
    return;
  }
  for (const sec of d.content.sections) {
    say(`  ${bold(sec.title)}`);
    for (const item of sec.items) say(`    • ${item}`);
    if (sec.detail) say(`    ${dim(sec.detail)}`);
  }
  say("");
  info("configure: --daily | --weekly | --off | --hour N | --tz NAME | --categories a,b");
}
