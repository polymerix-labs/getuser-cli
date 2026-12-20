import { createInterface } from "node:readline/promises";
import { ApiError, api } from "../api.js";
import { FILE } from "../yaml.js";
import {
  isJson, printJson, info, head, say, note, box, next, banner, spinner, wrap, cols,
  bold, dim, ok, accent, hi, warn, fail,
} from "../out.js";
import { sleep, eur, type Plan, type Content, type Owner, type Strategy, type Thread } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject, syncConfig } from "./project.js";

// The distribution plan: where the product stands, who needs it and where
// they are, what to do each week, what to repeat — then the user's yes or no.
// Deprecated (SWE-47): the continuous engine replaced it — signals land in
// the inbox, drafts become actions, approval is per-intervention. This
// command still serves legacy projects during the deprecation window.

export const DEPRECATED_NOTE =
  "plans are retired — I now watch continuously and draft each intervention on its own. "
  + "getuser inbox = what needs you · getuser threads = replies awaiting your yes · getuser discover = what I see";

const BLOCKED: Record<string, string> = {
  plan_unavailable: "My model did not return a usable plan. Nothing is wrong on your side — ask again in a minute.",
  no_connected_channel: "No AI model is configured on this server, and without one I can only publish to a connected account.",
  insufficient_balance: "The channels that fit cost money and your wallet is empty.",
  over_budget: "The channels that fit cost more than the ceiling in getuser.yaml.",
  no_eligible_provider: "No place in my catalog reaches this audience yet.",
  no_usage_signal_yet: "Without an AI model configured, I need real usage before I can decide.",
  product_understanding_pending: "I'm still reading your product. Give me a minute and ask again.",
  project_paused: "This project is paused — getuser resume lets me work again.",
  high_error_rate: "Too many of your users hit errors. Sending more people now would waste the effort — fix that first.",
};

const WAITING: Record<string, string> = {
  threads: "Looking for people asking for it",
  writing: "Writing your plan",
};

const LABELS: Record<string, string> = {
  hackernews: "Hacker News", producthunt: "Product Hunt", devto: "DEV", indiehackers: "Indie Hackers",
  "github-discussions": "GitHub Discussions", github: "GitHub", x: "X", linkedin: "LinkedIn", reddit: "Reddit",
};
export const label = (channel: string): string =>
  LABELS[channel] ?? channel.charAt(0).toUpperCase() + channel.slice(1);

const MARK: Record<Owner, string> = { getuser: ok("●"), connect: accent("◇"), you: dim("○") };
const LEGEND: Record<Owner, string> = {
  getuser: "I publish after your yes", connect: "connect the account and I publish", you: "you post, I write it",
};

// "Hacker News · 5h ago · 12 comments" — or, for a single comment, where it sits.
export const threadMeta = (t: Thread, extraHours = 0): string =>
  `${t.place} · ${ago(t.age_hours + extraHours)} · ${t.in_reply_to ? "a comment in this discussion" : `${t.num_comments} comment${t.num_comments === 1 ? "" : "s"}`}`;

export const ago = (hours: number): string =>
  hours < 1 ? "just now" : hours < 48 ? `${hours}h ago` : `${Math.round(hours / 24)} days ago`;

// "Reddit · r/selfhosted", without repeating a place that is the channel.
const spot = (channel: string, place: string): string =>
  place && place.toLowerCase() !== label(channel).toLowerCase() ? `${label(channel)} · ${place}` : label(channel);

async function waitPlan(id: string, spin: { update: (l: string) => void }): Promise<Plan> {
  let p: Plan = {};
  for (let i = 0; i < 150; i++) {
    p = await api(`/v1/plans/${id}`) as Plan;
    if (p.state === "ready") return p;
    if (p.state === "blocked" && p.reason !== "product_understanding_pending") return p;
    spin.update(WAITING[p.progress ?? ""] ?? "Reading your repository");
    await sleep(2000);
  }
  return p;
}

export function preview(c: Content): string[] {
  const out: string[] = [];
  if (c.title) out.push(bold(c.title), "");
  if (c.text) out.push(c.text);
  const body = (c.body_markdown ?? "").split("\n").filter((l) => l.trim());
  if (body.length) {
    if (c.text) out.push("");
    out.push(...body.slice(0, 7).map((l) => dim(l)));
    if (body.length > 7) out.push(dim(`… ${body.length - 7} more lines`));
  }
  return out.length ? out : [dim("(no content drafted)")];
}

// Two aligned columns; the right one wraps under itself. A left cell too
// long for its column, or a narrow terminal, puts the text underneath.
function rows(lines: [string, string][], fmt: (s: string) => string = (s) => s, indent = 4): void {
  const width = Math.min(26, Math.max(...lines.map(([l]) => l.length)));
  const room = cols() - indent - width - 5;
  for (const [left, right] of lines) {
    const beside = room >= 30 && left.length <= width;
    const wrapped = wrap(right, beside ? room : cols() - indent - 4);
    info(`${" ".repeat(indent)}${fmt(beside ? left.padEnd(width) : left)}${beside ? `   ${dim(wrapped[0] ?? "")}` : ""}`);
    for (const l of wrapped.slice(beside ? 1 : 0)) info(`${" ".repeat(beside ? indent + width + 3 : indent + 2)}${dim(l)}`);
  }
}

export function renderPhase(phase: Strategy["phases"][number]): Owner[] {
  info(`  ${hi(phase.when)}  ${bold(phase.name)}`);
  if (phase.goal) note(phase.goal, 2);
  for (const a of phase.actions) {
    info(`    ${MARK[a.owner]} ${spot(a.channel, a.place)}${a.cadence ? dim(`  ·  ${a.cadence}`) : ""}`);
    for (const l of wrap(a.what, cols() - 10)) info(`      ${dim(l)}`);
  }
  return phase.actions.map((a) => a.owner);
}

export const legend = (owners: Iterable<Owner>): string => {
  const used = new Set(owners);
  return (Object.keys(LEGEND) as Owner[]).filter((o) => used.has(o)).map((o) => `${MARK[o]} ${LEGEND[o]}`).join("    ");
};

function renderBlocked(p: Plan): void {
  info("");
  say(BLOCKED[p.reason ?? ""] ?? p.reasoning ?? "I could not produce a plan.");
  info("");
  next([p.reason === "insufficient_balance" ? ["getuser credits add 20", "then getuser plan"]
    : p.reason === "over_budget" ? [`edit ${FILE}`, "raise distribution.budget.monthly, then getuser plan"]
    : p.reason === "high_error_rate" ? ["getuser insights", "see what users are hitting"]
    : p.reason === "project_paused" ? ["getuser resume", "then getuser plan"]
    : ["getuser plan", "ask again"]]);
  info("");
}

function renderPlan(p: Plan, name: string): void {
  const s = p.strategy!;
  const threads = p.threads ?? [];
  const used = new Set<Owner>();

  info("");
  info(`  ${bold(name)}`);
  if (p.brief?.tagline) say(dim(p.brief.tagline));

  head("Where you stand", p.week ? `week ${p.week} of your plan`
    : p.stage === "new" ? "new project" : p.stage === "started" ? "already shared" : "usage measured");
  say(s.situation);

  head("Who needs it");
  say(s.audience.who);
  if (s.audience.places.length) {
    info("");
    rows(s.audience.places.map((x) => [spot(x.channel, x.place), x.why]));
    const rules = [...new Map(s.audience.places.filter((x) => x.rule).map((x) => [x.channel, x.rule!])).entries()];
    if (rules.length) {
      head("House rules", "what gets a newcomer removed or ignored");
      rows(rules.map(([channel, rule]) => [label(channel), rule]));
    }
  }

  head("Asking for it right now", p.threads_scanned ? `${p.threads_scanned} discussions read` : undefined);
  if (threads.length) {
    threads.forEach((t, i) => {
      const title = wrap(t.title, cols() - 9);
      info(`    ${hi(String(i + 1))}  ${title[0]}${title.length > 1 ? "…" : ""}`);
      info(`       ${dim(threadMeta(t))}`);
    });
    info("");
    info(`    ${threads.length === 1 ? "A reply is drafted" : "A reply is drafted for each"}: ${bold("getuser threads")}`);
  } else {
    note("Nobody is asking for this in public today. I look again every time you run getuser plan.", 4);
  }

  head("The plan", `${s.phases.length} phases · ${p.max_total_cents ? `up to ${eur(p.max_total_cents)}` : "free"}`);
  for (const phase of s.phases) {
    info("");
    for (const o of renderPhase(phase)) used.add(o);
  }
  info("");
  note(legend(used), 4);

  if (s.habits.length) {
    head("Habits", "what keeps it alive after the launch");
    rows(s.habits.map((h) => [/^every/i.test(h.every) ? h.every : `every ${h.every}`, h.what]));
  }

  if (s.measure.signal) {
    head("How you'll know it works");
    say(s.measure.signal);
    if (s.measure.review) note(s.measure.review);
  }

  if (p.post) {
    head("Written for this step", LEGEND[p.post.owner]);
    box(spot(p.post.channel, p.post.place), preview(p.post));
  }

  const before: [string, string][] = (p.setup ?? []).map((x) => [`getuser connect ${x.provider}`, x.why]);
  if (p.needs?.some((n) => n.type === "sdk_install")) {
    before.push(["getuser instrument", "so I can see which place brings users who stay"]);
  }
  if (before.length) {
    head("Before we start");
    rows(before, bold);
  }
}

export async function plan(argv: string[]): Promise<void> {
  await ensureAuth();
  const pid = needProject();
  await syncConfig(pid);
  const json = isJson(argv);
  if (!json) {
    note(`${warn("deprecated")} ${DEPRECATED_NOTE}`);
    info("");
  }
  let created: { plan_id: string };
  try {
    created = await api("/v1/plans", { method: "POST", body: { project_id: pid } }) as { plan_id: string };
  } catch (e) {
    if (e instanceof ApiError && e.code === "plan_deprecated") {
      fail(4, `${e.message}  Try: getuser inbox · getuser discover --live`);
    }
    throw e;
  }
  if (!json) { banner(); info(""); }
  const spin = spinner("Reading your repository");
  const p = await waitPlan(created.plan_id, spin);
  spin.stop();
  if (json) return printJson(p);
  if (p.state !== "ready" || !p.strategy) return renderBlocked(p);

  const id = p.plan_id ?? created.plan_id;
  renderPlan(p, p.brief?.name ?? pid);

  info("");
  let accepted = argv.includes("--yes");
  if (!accepted && process.stdin.isTTY) {
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    const answer = await rl.question(`  ${bold("Accept this plan?")} ${dim("[y/N]")} `);
    rl.close();
    accepted = /^y(es)?$/i.test(answer.trim());
  } else if (!accepted) {
    note("Not accepted yet — run getuser plan in a terminal, or pass --yes.");
    info("");
    return;
  }
  info("");
  if (!accepted) {
    say("Left as a draft — nothing changed. Tell me what's off in getuser.yaml and ask again.");
    info("");
    return;
  }
  await api(`/v1/plans/${id}/accept`, { method: "POST", body: {} });
  say(`${ok("✓")} Plan accepted. Nothing was published.`);
  const start: [string, string][] = [];
  if (p.threads?.length) start.push(["getuser threads", `${p.threads.length} ${p.threads.length === 1 ? "reply" : "replies"} ready to post`]);
  if (p.providers?.length) start.push(["getuser launch", "review what I can publish now"]);
  else if (p.setup?.length) start.push([`getuser connect ${p.setup[0].provider}`, p.setup[0].why]);
  start.push(["getuser plan", "next week — I pick up where we are"]);
  info("");
  next(start);
  info("");
}
