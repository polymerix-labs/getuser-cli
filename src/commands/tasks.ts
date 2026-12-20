import { api } from "../api.js";
import { isJson, printJson, info, fail, head, say, speak, note, banner, bold, dim, hi, ok, accent } from "../out.js";
import { pos, flag, plural } from "../types.js";
import { needProject } from "./project.js";

// Distribution as a daily habit — bounded, justified, never padded.

type Task = {
  id: string; title: string; reason: string; state: string;
  priority: string; est_minutes: number | null; due_at: string | null;
  external_ref: string | null; parent_id: string | null;
  source_ref: { type: string; id?: string };
  depends_on: { task_id?: string; external?: string; resolved: boolean;
                dep_title?: string }[];
};

const STATE_MARK: Record<string, string> = {
  ready: hi("●"), in_progress: accent("◐"), waiting: dim("◌"),
  pending: dim("○"), completed: ok("✓"), dismissed: dim("✕"),
  cancelled: dim("✕"),
};

function depLine(t: Task): string {
  const waiting = t.depends_on.filter((d) => !d.resolved);
  const bits: string[] = [];
  if (waiting.length)
    bits.push(`waits on ${waiting.map((d) => d.dep_title ?? d.external ?? d.task_id).join(", ")}`);
  if (t.external_ref && t.state === "waiting")
    bits.push(`tracks ${t.external_ref} — completes itself`);
  return bits.join(" · ");
}

function row(t: Task, show = false): void {
  const est = t.est_minutes ? `~${t.est_minutes}min` : "";
  const due = t.due_at ? `due ${t.due_at.slice(0, 10)}` : "";
  say(`${STATE_MARK[t.state] ?? "?"} ${bold(t.title)}  ${dim([est, due, `n.b. ${t.priority}`].filter(Boolean).join(" · "))}`);
  note(`why: ${t.reason}`, 4);
  const d = depLine(t);
  if (d) note(d, 4);
  if (show) note(dim(t.id), 4);
}

export async function today(argv: string[]): Promise<void> {
  const pid = needProject();
  const minutes = Number(flag(argv, "--minutes") ?? 30);
  const data = await api(`/v1/projects/${pid}/today?minutes=${minutes}`) as {
    tasks: Task[]; empty: boolean; budget_minutes: number;
  };
  if (isJson(argv)) return printJson(data);
  banner("Today's distribution habit.");
  info("");
  if (data.empty) {
    await speak(`Nothing worth doing today — that's a real answer. Every task needs a reason, and I won't invent filler for your ${data.budget_minutes} minutes.`);
    info("");
    return;
  }
  await speak(`${plural(data.tasks.length, "task")} fitting ~${data.budget_minutes} minutes, in order:`);
  info("");
  for (const t of data.tasks) row(t, true);
  info("");
  note("Done in GitHub completes itself — a merged PR or shipped release closes the task. getuser tasks to see everything.");
  info("");
}

export async function tasks(argv: string[]): Promise<void> {
  const pid = needProject();
  const [id, verb] = pos(argv);

  // Transitions: getuser tasks <id> start|wait|done|dismiss|cancel
  const VERBS: Record<string, string> = {
    start: "in_progress", wait: "waiting", done: "completed",
    dismiss: "dismissed", cancel: "cancelled",
  };
  if (id && id !== "new" && VERBS[verb ?? ""]) {
    const to = VERBS[verb!]!;
    const reason = flag(argv, "--reason");
    if (to === "dismissed" && !reason)
      fail(4, `dismiss needs --reason — it teaches the engine`);
    await api(`/v1/projects/${pid}/tasks/${id}/transition`, {
      method: "POST", body: { to, reason: reason ?? null },
    });
    info(`  ${ok("✓")} ${id} → ${to}${reason ? ` (${reason})` : ""}`);
    return;
  }

  // Create: getuser tasks new "title" --reason "why" [--est 15] [--depends tsk_x] [--external github:pr:o/r#1]
  if (id === "new") {
    const title = verb;
    const reason = flag(argv, "--reason");
    if (!title || !reason)
      fail(4, `getuser tasks new "title" --reason "why it exists"`);
    const deps: Record<string, string>[] = [];
    for (const d of (flag(argv, "--depends") ?? "").split(",").filter(Boolean))
      deps.push({ task_id: d });
    const ext = flag(argv, "--external");
    const body = {
      title, reason,
      source_ref: { type: "human" },
      est_minutes: flag(argv, "--est") ? Number(flag(argv, "--est")) : null,
      priority: flag(argv, "--priority"),
      external_ref: ext ?? null,
      depends_on: deps,
    };
    const r = await api(`/v1/projects/${pid}/tasks`,
      { method: "POST", body }) as { task_id: string };
    info(`  ${ok("✓")} ${r.task_id} created`);
    return;
  }

  // An unknown verb must not silently fall back to the listing.
  if (id)
    fail(4, `getuser tasks ${id} start|wait|done|dismiss|cancel${verb ? ` — no action "${verb}"` : " — which action?"}`);

  const state = flag(argv, "--state");
  const data = await api(`/v1/projects/${pid}/tasks${state ? `?state=${state}` : ""}`) as { tasks: Task[] };
  if (isJson(argv)) return printJson(data);
  banner("Everything on the board.");
  info("");
  if (!data.tasks.length) {
    await speak("No tasks yet — they appear as I learn, or you can seed one: getuser tasks new \"title\" --reason \"why\".");
    info("");
    return;
  }
  const groups = ["in_progress", "ready", "waiting", "pending", "completed", "dismissed", "cancelled"];
  for (const g of groups) {
    const rows = data.tasks.filter((t) => t.state === g);
    if (!rows.length) continue;
    head(g.replace("_", " "), plural(rows.length, "task"));
    for (const t of rows) row(t, true);
    info("");
  }
}
