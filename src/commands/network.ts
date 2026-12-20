import { api } from "../api.js";
import {
  isJson, printJson, head, say, bold, dim, ok, fail,
} from "../out.js";
import { needProject } from "./project.js";

// SWE-64 — Getuser Network management: opt-in membership, declared
// slots, mutual consent on recommendations, measured (never claimed)
// reach.

type Rec = {
  id: string; slot: string; state: string; sponsored?: boolean;
  host_project_id: string; guest_project_id: string;
  measured?: { impressions: number; clicks: number };
};

const flag = (argv: string[], name: string): string | null => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

function row(r: Rec): void {
  say(`  ${bold(r.id)} ${dim(r.state)} · slot ${r.slot}`
      + ` · host ${r.host_project_id} → guest ${r.guest_project_id}`
      + ` ${dim("sponsored")}`);
  if (r.measured) {
    say(`    measured ${r.measured.impressions} impressions`
        + ` · ${r.measured.clicks} clicks`);
  }
}

export async function network(argv: string[]): Promise<void> {
  const pid = needProject();
  const sub = argv.find(a => !a.startsWith("-"));

  if (sub === "join") {
    const slots = (flag(argv, "--slots") ?? "").split(",")
      .map(s => s.trim()).filter(Boolean);
    if (!slots.length) {
      fail(2, "usage: getuser network join --slots <a,b>");
    }
    const r = await api(`/v1/projects/${pid}/network/membership`, {
      method: "PUT", body: JSON.stringify({ slots }),
    });
    if (isJson(argv)) return printJson(r);
    ok(`joined — slots: ${slots.join(", ")}`);
    return;
  }

  if (sub === "pause" || sub === "leave") {
    const state = sub === "pause" ? "paused" : "left";
    const r = await api(
      `/v1/projects/${pid}/network/membership/state`, {
        method: "POST", body: JSON.stringify({ state }),
      });
    if (isJson(argv)) return printJson(r);
    ok(sub === "pause" ? "membership paused" : "left the network");
    return;
  }

  if (sub === "propose") {
    const guest = flag(argv, "--guest");
    const slot = flag(argv, "--slot");
    if (!guest || !slot) {
      fail(2, "usage: getuser network propose --guest <project> --slot <slot>");
    }
    const r = await api(`/v1/projects/${pid}/network/recommendations`, {
      method: "POST",
      body: JSON.stringify({ guest_project_id: guest, slot }),
    }) as { recommendation: Rec };
    if (isJson(argv)) return printJson(r);
    ok(`proposed — both sides must consent before it goes live.`);
    row(r.recommendation);
    return;
  }

  if (sub === "consent" || sub === "refuse" || sub === "suspend"
      || sub === "resume" || sub === "end") {
    const id = flag(argv, "--rec") ?? argv[argv.indexOf(sub) + 1];
    if (!id) fail(2, `usage: getuser network ${sub} <rec_id>`);
    const r = sub === "consent" || sub === "refuse"
      ? await api(`/v1/network/${id}/consent`, {
          method: "POST",
          body: JSON.stringify({ approve: sub === "consent" }),
        })
      : await api(`/v1/network/${id}/${sub}`, { method: "POST" });
    if (isJson(argv)) return printJson(r);
    row((r as { recommendation: Rec }).recommendation);
    return;
  }

  const r = await api(`/v1/projects/${pid}/network`) as {
    membership: { state: string; slots: string[] } | null;
    hosted: Rec[]; guested: Rec[] };
  if (isJson(argv)) return printJson(r);
  head("Network");
  if (!r.membership) {
    say(dim("  not a member — getuser network join --slots <a,b>"));
    return;
  }
  say(`  ${r.membership.state} · slots: ${r.membership.slots.join(", ")}`);
  say("");
  if (r.hosted.length) {
    say("  hosting:");
    for (const x of r.hosted) row(x);
  }
  if (r.guested.length) {
    say("  recommended on:");
    for (const x of r.guested) row(x);
  }
  if (!r.hosted.length && !r.guested.length) {
    say(dim("  no recommendations yet"));
  }
}
