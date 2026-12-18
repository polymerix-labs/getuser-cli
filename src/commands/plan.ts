import { api } from "../api.js";
import { FILE } from "../yaml.js";
import {
  isJson, printJson, info, head, speak, note, box, asks, next, banner, spinner,
  bold, dim,
} from "../out.js";
import { sleep, eur, type Plan, type Content } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject, syncConfig } from "./project.js";

// The agent's decision: which channels, why, and the posts it wrote.

const WHY: Record<string, string> = {
  provider_fit: "It is the best fit among the channels you have connected for this audience, within your budget.",
  channel_test: "Test mode is on: I'm splitting this launch across channels so measured conversions pick the winner.",
};

const BLOCKED: Record<string, (p: Plan) => string> = {
  no_connected_channel: (p) => `I found channels that fit${p.quotes?.length ? ` — ${p.quotes.map((q) => q.provider).join(", ")} —` : ""} `
    + "but none of your accounts is connected, so I have nowhere I'm allowed to publish.",
  agent_channels_not_executable: () => "Every channel I wanted needs an account you have not connected yet.",
  insufficient_balance: () => "The channels that fit cost money and your wallet is empty.",
  over_budget: () => "The channels that fit cost more than the ceiling in getuser.yaml.",
  no_eligible_provider: () => "No channel in my catalog reaches this audience through an API yet.",
  no_usage_signal_yet: () => "Without an AI model configured, I need real usage before I can decide.",
  product_understanding_pending: () => "I'm still reading your product. Give me a minute and ask again.",
  project_paused: () => "This project is paused — getuser resume lets me work again.",
  high_error_rate: () => "Too many of your users hit errors. Sending more people now would waste the launch — fix it first.",
};

async function waitPlan(id: string, spin: { update: (l: string) => void }): Promise<Plan> {
  let p: Plan = {};
  for (let i = 0; i < 150; i++) {
    p = await api(`/v1/plans/${id}`) as Plan;
    if (p.state === "ready") return p;
    if (p.state === "blocked" && p.reason !== "product_understanding_pending") return p;
    spin.update(p.state === "blocked" ? "Reading your repository to understand what you built"
      : "Weighing channels and writing the launch");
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

export async function plan(argv: string[]): Promise<void> {
  await ensureAuth();
  const pid = needProject();
  await syncConfig(pid);
  const created = await api("/v1/plans", { method: "POST", body: { project_id: pid } }) as { plan_id: string };
  if (!isJson(argv)) banner("Let me think.");
  info("");
  const spin = spinner("Reading your product");
  const p = await waitPlan(created.plan_id, spin);
  spin.stop();
  if (isJson(argv)) return printJson(p);
  const id = p.plan_id ?? created.plan_id;
  const b = p.brief ?? {};
  const channels = p.providers?.length ? p.providers : p.channel ? [p.channel] : [];
  const connected = b.channels_connected ?? 0;

  // The agent tells the story of what it did — every fact from the payload.
  if (p.state !== "ready") {
    await speak(
      (b.sources?.length
        ? `I read ${b.sources.join(", ")}. `
        : "I found nothing to read — no reachable repository or README, so I worked from the project name. ")
      + (BLOCKED[p.reason ?? ""]?.(p) ?? p.reasoning ?? p.reason ?? "I could not produce a plan."),
    );
    if (p.reasoning && BLOCKED[p.reason ?? ""]) {
      info("");
      await speak(dim(`In my words: ${p.reasoning}`));
    }
    asks(p.needs ?? []);
    head("Get me unstuck");
    next(p.next_action === "credits" || p.reason === "insufficient_balance" ? [["getuser credits add 20", "then getuser plan"]]
      : p.reason === "over_budget" ? [[`edit ${FILE}`, "raise distribution.budget.monthly, then getuser plan"]]
      : p.reason === "high_error_rate" ? [["getuser insights", "see what users are hitting"]]
      : (b.channels_to_connect?.length ? b.channels_to_connect : [p.quotes?.[0]?.provider ?? "<channel>"]).slice(0, 3)
        .map((c, i): [string, string] => [`getuser connect ${c}`, i ? "" : "any one of these, then getuser plan"]));
    info("");
    return;
  }

  const readBits = b.sources?.length ? `I read ${b.sources.join(", ")}` : "I had almost nothing to read";
  const understood = b.tagline ? ` — and here's what I took away: ${bold(`“${b.tagline}”`)}` : "";
  const moment = typeof b.value_moment === "string" ? b.value_moment.replace(/\.+$/, "") : "";
  const audience = b.audience ? `You're building for ${bold(`${b.audience}s`)}${moment ? `; their first win is ${moment.charAt(0).toLowerCase() + moment.slice(1)}` : ""}.` : "";
  const weighed = b.channels_considered !== undefined
    ? ` ${b.channels_considered} channels reach them. ${connected === 1 ? "One" : connected} ${connected === 1 ? "is" : "are"} connected${connected ? "" : " — so my hands were tied"}`
    : "";
  const chose = channels.length
    ? `, and ${channels.length > 1 ? `${channels.map((c) => bold(c)).join(" + ")} get` : `${bold(channels[0])} gets`} this launch${p.max_total_cents ? ` for up to ${eur(p.max_total_cents)}` : " — for free"}.`
    : ".";
  const wrote = Object.keys(p.contents ?? {}).length
    ? `\nHere's the draft for review.`
    : "\nNo AI model answered, so I went with the safe content: your product's name and link.";

  const choice = weighed ? `${weighed}${chose}` : channels.length ? ` Selected: ${channels.join(" + ")}.` : "";
  await speak(`${readBits}${understood}. ${audience}${choice}${wrote}`);

  const why = p.reasoning ?? WHY[p.reason ?? ""] ?? p.reason ?? "";
  if (why) {
    info("");
    await speak(dim(why), { delay: 6 });
    if (p.agent?.model) note(`— ${p.agent.model}`, 4);
  }

  info("");
  head("What goes out", p.scheduled_at ? `scheduled for ${p.scheduled_at}` : "the moment you approve");
  for (const ch of channels) {
    const cost = p.experiments?.find((e) => e.provider === ch)?.share_cents ?? (channels.length === 1 ? p.max_total_cents : 0);
    box(`${ch} · ${cost ? eur(cost) : "free"}`, preview(p.contents?.[ch] ?? {}));
  }

  asks(p.needs ?? []);
  const more = (p.alternatives ?? []).filter((a) => a.needs_connection).map((a) => a.provider);
  if (more.length) {
    info("");
    await speak(`Within reach: ${more.join(", ")} — connect an account and they join my next plan. ${dim(`getuser connect ${more[0]}`)}`);
  }
  info("");
  head("Say the word", "nothing has been published");
  next([[`getuser launch ${id}`, `approve and publish${p.max_total_cents ? ` · up to ${eur(p.max_total_cents)}` : " · costs nothing"}`]]);
  info("");
}
