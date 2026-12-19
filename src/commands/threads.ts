import { api } from "../api.js";
import { isJson, printJson, info, fail, say, note, box, banner, wrap, cols, bold, dim, hi } from "../out.js";
import type { Plan, Owner } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";
import { ago, threadMeta } from "./plan.js";

// People asking for what the product does, each with a reply drafted —
// read from the latest plan, so the user never has to search.

const HOW: Record<Owner, string> = {
  getuser: "goes out with getuser launch",
  connect: "paste it there — or connect the account and I post it",
  you: "paste it there, as yourself",
};

export async function threads(argv: string[]): Promise<void> {
  await ensureAuth();
  const pid = needProject();
  const { plans } = await api(`/v1/projects/${pid}/plans`) as { plans: { payload?: Plan; created_at: string }[] };
  const latest = plans.find((x) => x.payload?.strategy);
  const list = latest?.payload?.threads ?? [];
  if (isJson(argv)) return printJson(list);
  if (!latest) fail(4, "No plan yet — run getuser plan and I look for people asking for what you built.");

  banner();
  const sinceHours = Math.round((Date.now() - Date.parse(latest.created_at)) / 3_600_000);
  const found = ago(sinceHours);
  if (!list.length) {
    info("");
    say(`Nobody was asking for this in public when I looked (${found}). Run getuser plan and I look again.`);
    info("");
    return;
  }
  list.forEach((t, i) => {
    info("");
    wrap(t.title, cols() - 7).forEach((l, k) => info(`  ${k ? " " : hi(String(i + 1))}  ${bold(l)}`));
    info(`     ${dim(threadMeta(t, sinceHours))}`);
    if (t.in_reply_to && t.excerpt) for (const l of wrap(`“${t.excerpt}${t.excerpt.length >= 280 ? "…" : ""}”`, cols() - 9)) info(`     ${dim(l)}`);
    info(`     ${hi(t.url)}`);
    if (t.why) note(t.why, 5);
    info("");
    box(HOW[t.owner], t.reply.split("\n"));
  });
  info("");
  note(`Found ${found}. Edit anything that doesn't sound like you — getuser plan looks for new ones.`);
  info("");
}
