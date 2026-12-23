import { api } from "../api.js";
import {
  isJson, printJson, info, head, say, speak, banner, bold, dim,
} from "../out.js";
import { needProject } from "./project.js";

// SWE-54 — meaningful progress, never activity volume. The calendar
// colors by categories-of-work per day; the score is explained per
// dimension; outcomes stay strictly separate.

type Progress = {
  calendar: { day: string; categories: string[]; intensity: number }[];
  score: {
    state: string; total: number | null; formula_version: string;
    delta?: number | null; compared_to?: string; delta_reason?: string;
    dimensions: Record<string, {
      state: string; points: number | null; weight: number; why: string;
    }>;
  };
  outcomes: {
    conversations: number; conversations_engaged: number;
    conversions: Record<string, number>; spend_cents: number;
  };
};

const MARK = [" ", "░", "▒", "▓", "█", "█", "█"];

export async function progress(argv: string[]): Promise<void> {
  const { pid } = await needProject();
  const p = await api(`/v1/projects/${pid}/progress`) as Progress;
  if (isJson(argv)) return printJson(p);

  banner("Distribution progress — meaningful work, not volume.");
  info("");
  head("Last 10 weeks", "one cell per day, deeper = more kinds of work");
  const cells = new Map(p.calendar.map((c) => [c.day, c.intensity]));
  const weeks: string[] = [];
  const today = new Date();
  const start = new Date(today.getTime() - 69 * 86400_000);
  // Align to Monday so each column is a week.
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  for (let w = 0; w < 10; w++) {
    let row = "";
    for (let d = 0; d < 7; d++) {
      const at = new Date(start.getTime() + (w * 7 + d) * 86400_000);
      if (at > today) { row += " "; continue; }
      const key = at.toISOString().slice(0, 10);
      row += MARK[Math.min(cells.get(key) ?? 0, MARK.length - 1)];
    }
    weeks.push(row);
  }
  for (const row of weeks) say(row);
  say(dim("      categories: understand · discover · engage · demonstrate · improve · learn"));
  info("");

  head(`Distribution Score ${dim(`(formula ${p.score.formula_version}, 28-day window)`)}`);
  if (p.score.state === "insufficient_data" || p.score.total === null) {
    await speak("Not enough data yet — days of real work and observable outcomes will build it. Missing pieces are never counted as failures.");
  } else {
    const d = p.score.delta;
    const arrow = d == null ? "" : d > 0 ? ` ↑${d}` : d < 0 ? ` ↓${Math.abs(d)}` : " —";
    say(`${bold(String(p.score.total))}/100${d != null ? dim(arrow + (p.score.compared_to ? ` vs ${p.score.compared_to}` : "")) : ""}`);
    if (d == null && p.score.delta_reason)
      say(dim(`  no delta — ${p.score.delta_reason}`), 0);
  }
  for (const [name, d] of Object.entries(p.score.dimensions)) {
    const label = name.replace("_", " ").padEnd(14);
    if (d.state === "insufficient") {
      say(`  ${dim(label)} ${dim("—")} ${dim(d.why)}`);
    } else {
      say(`  ${label} ${bold(`${d.points}/${d.weight}`)}  ${dim(d.why)}`);
    }
  }
  info("");
  head("Outcomes", "kept separate on purpose — spend never moves the score");
  const conv = Object.entries(p.outcomes.conversions)
    .map(([k, n]) => `${n} ${k}`).join(", ") || "none yet";
  say(`conversations: ${bold(String(p.outcomes.conversations))} (${p.outcomes.conversations_engaged} engaged)`);
  say(`conversions:   ${conv}`);
  say(`spend:         ${(p.outcomes.spend_cents / 100).toFixed(2)} EUR`);
  info("");
}
