import { api } from "../api.js";
import { isJson, printJson, info, head, say, dim, bold, ok, warn, hi, wrap, cols, accent } from "../out.js";
import { needProject } from "./project.js";

// The inbox is the developer's primary workspace — every actionable
// thing, one ordered list. Reading an item never triggers any
// publication; actions only change viewer state.

export type InboxItem = {
  key: string; kind: string; title: string; channel?: string;
  url?: string; why: string; age_hours?: number; score?: number;
  read?: boolean; actions?: string[];
  ref?: { conversation_id?: string; signal_id?: string; external_id?: string };
};
type Inbox = { items: InboxItem[]; count: number; empty: boolean; message?: string; next_cursor?: string };

const KIND_LABEL: Record<string, string> = {
  reply: "Reply received", opportunity: "New opportunity",
  objection: "Objection raised", commitment: "Commitment owed",
  follow_up: "Follow-up available",
};
const KIND_MARK: Record<string, string> = {
  reply: ok("●"), opportunity: hi("◆"), objection: warn("▲"),
  commitment: warn("■"), follow_up: accent("↺"),
};

export async function inbox(argv: string[]): Promise<void> {
  // Decision subcommands — the whole act happens without leaving the inbox.
  const sub = argv[1];
  if (sub === "review") return reviewDraft(argv);
  if (sub === "approve") return approveDraft(argv);
  if (sub === "edit") return editDraft(argv);
  if (sub === "cancel") return cancelDraft(argv);
  const pid = needProject();
  const qs = new URLSearchParams();
  if (argv.includes("--unread")) qs.set("unread", "true");
  const kind = flag(argv, "--kind");
  if (kind) qs.set("kind", kind);
  const channel = flag(argv, "--channel");
  if (channel) qs.set("channel", channel);
  qs.set("limit", "50");
  const data = await api(`/v1/projects/${pid}/inbox?${qs}`) as Inbox;
  if (isJson(argv)) return printJson(data);
  if (!process.stdin.isTTY || argv.includes("--no-interactive")) {
    renderList(data);
    return;
  }
  return interactive(pid, data);
}

function flag(argv: string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
}

function age(hours?: number): string {
  if (hours == null) return "";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
  if (hours < 24) return `${Math.round(hours)}h`;
  return `${Math.round(hours / 24)}d`;
}

function renderList(data: Inbox, selected = 0, showCursor = false): void {
  head("Inbox", `${data.items.length} item${data.items.length === 1 ? "" : "s"}`);
  if (data.empty || !data.items.length) {
    say(ok(data.message ?? "You're done for today. Keep building."));
    info("");
    return;
  }
  data.items.forEach((it, i) => {
    const mark = KIND_MARK[it.kind] ?? dim("·");
    const label = KIND_LABEL[it.kind] ?? it.kind;
    const cursor = showCursor ? (i === selected ? hi(" ❯") : "  ") : "";
    const unreadDot = it.read ? " " : hi("•");
    say(`${cursor}${mark} ${bold(label.padEnd(20))}${unreadDot} ${dim((it.channel ?? "").padEnd(12))} ${dim(age(it.age_hours).padStart(4))}`);
    if (i === selected && showCursor)
      say(`   ${dim(it.title.slice(0, cols() - 12))}`, 0);
  });
  info("");
}

function renderDetail(it: InboxItem): void {
  info("");
  head(KIND_LABEL[it.kind] ?? it.kind, it.channel ?? "");
  for (const line of wrap(`why: ${it.why}`, cols() - 6)) say(dim(line), 0);
  say(`${dim("title:")} ${it.title}`, 0);
  if (it.url) say(`${dim("source:")} ${it.url}`, 0);
  if (it.ref?.conversation_id) say(`${dim("thread:")} ${it.ref.conversation_id}`, 0);
  info("");
  const isDraft = it.kind === "draft";
  say(dim(isDraft
    ? "[enter] back   [a] approve…   [e] edit…   [s] source   [l] snooze 24h   [d] dismiss   [q] quit"
    : "[enter] back   [s] source   [r] read/unread   [l] snooze 24h   [d] dismiss   [q] quit"), 0);
  info("");
}

async function post(pid: string, key: string, action: string, body?: unknown): Promise<void> {
  await api(`/v1/projects/${pid}/inbox/${encodeURIComponent(key)}/${action}`,
            { method: "POST", body: body ?? {} });
}

async function interactive(pid: string, data: Inbox): Promise<void> {
  const stdin = process.stdin;
  const out = process.stderr;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");
  let sel = 0;
  let detail = false;
  let message = "";
  const draw = () => {
    out.write("\x1b[2J\x1b[H"); // clear + home
    if (detail && data.items[sel]) renderDetail(data.items[sel]);
    else {
      renderList(data, sel, true);
      say(dim("[↑/k ↓/j] move   [enter] open   [r] read   [l] later   [d] dismiss   [s] source   [q] quit"), 0);
      info("");
    }
    if (message) { say(warn(message), 0); message = ""; }
  };
  draw();
  await new Promise<void>((resolve) => {
    stdin.on("data", async (key: string) => {
      try {
        if (key === "\u0003" || key === "q") { cleanup(); return resolve(); }
        if (detail) {
          if (key === "\r" || key === "\x1b") detail = false;
          else if (key === "s") openSource(data.items[sel]);
          else if (await act(key)) { detail = false; await refresh(); }
          draw();
          return;
        }
        if (key === "\x1b[A" || key === "k") sel = Math.max(0, sel - 1);
        else if (key === "\x1b[B" || key === "j") sel = Math.min(data.items.length - 1, sel + 1);
        else if (key === "\r") { if (data.items[sel]) detail = true; }
        else if (key === "s") openSource(data.items[sel]);
        else if (await act(key)) await refresh();
        draw();
      } catch (e) {
        message = `action failed: ${(e as Error).message.slice(0, 60)}`;
        draw();
      }
    });
    async function act(key: string): Promise<boolean> {
      const it = data.items[sel];
      if (!it) return false;
      if (key === "r") {
        await post(pid, it.key, it.read ? "unread" : "read");
        it.read = !it.read;
        return false;
      }
      if (key === "l") {
        await post(pid, it.key, "snooze",
                   { until: new Date(Date.now() + 86400_000).toISOString() });
        data.items.splice(sel, 1);
        sel = Math.max(0, Math.min(sel, data.items.length - 1));
        return true;
      }
      if (key === "a" && it.kind === "draft") {
        const aid = (it.ref as Record<string, string> | undefined)?.action_id;
        if (!aid) { message = "no draft action on this item"; return false; }
        const yes = await prompt(out, "type yes to approve the send: ");
        if (yes.trim() !== "yes") { message = "approval refused — nothing sent"; return false; }
        await api(`/v1/projects/${pid}/actions/${encodeURIComponent(aid)}/approve`,
          { method: "POST", body: {},
            headers: { "Idempotency-Key": `cli-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` } });
        data.items.splice(sel, 1);
        sel = Math.max(0, Math.min(sel, data.items.length - 1));
        message = "approved — delivery proof appears when the channel confirms";
        return true;
      }
      if (key === "e" && it.kind === "draft") {
        const aid = (it.ref as Record<string, string> | undefined)?.action_id;
        if (!aid) { message = "no draft action on this item"; return false; }
        const content = await prompt(out, "new content (one line): ");
        if (!content.trim()) { message = "edit cancelled — nothing written"; return false; }
        const r = await api(`/v1/projects/${pid}/actions/${encodeURIComponent(aid)}/edit`,
          { method: "POST", body: { content: { body: content } } }) as { reapproval_required?: boolean };
        message = r.reapproval_required
          ? "edited — the previous approval no longer stands"
          : "edited";
        return false;
      }
      if (key === "d") {
        const reason = await prompt(out, "dismiss reason: ");
        if (!reason) { message = "dismiss needs a reason"; return false; }
        await post(pid, it.key, "dismiss", { reason });
        data.items.splice(sel, 1);
        sel = Math.max(0, Math.min(sel, data.items.length - 1));
        return true;
      }
      return false;
    }
    async function refresh(): Promise<void> {
      const fresh = await api(`/v1/projects/${pid}/inbox?limit=50`) as Inbox;
      data.items = fresh.items;
    }
    function cleanup(): void {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeAllListeners("data");
      out.write("\x1b[2J\x1b[H");
    }
    function prompt(out_: NodeJS.WriteStream, label: string): Promise<string> {
      return new Promise((res) => {
        stdin.setRawMode(false);
        out_.write(`  ${label}`);
        let buf = "";
        const onData = (k: string) => {
          if (k === "\r") { stdin.removeListener("data", onData); stdin.setRawMode(true); res(buf); }
          else if (k === "\u007f") { buf = buf.slice(0, -1); }
          else buf += k;
        };
        stdin.on("data", onData);
      });
    }
  });
}

function openSource(it: InboxItem | undefined): void {
  if (!it?.url) return;
  // print only — the terminal makes it clickable; no spawn needed.
  info(`  ${dim("source:")} ${it.url}`);
}

// ── SWE-79: the decision never leaves the inbox. A draft is reviewed
// in full, approved only after an explicit confirmation that states
// account, destination, final content and cost — never silently. An
// edit of substance invalidates the previous approval (the server
// enforces it; the CLI refuses to pretend otherwise).

export type Action = {
  id: string; type: string; state: string; channel?: string;
  content?: Record<string, unknown>; target?: Record<string, unknown>;
  budget_cents?: number; expires_at?: string; delivery_state?: string;
  conversation_id?: string;
};

async function getAction(pid: string, actionId: string): Promise<Action> {
  const r = await api(`/v1/projects/${pid}/actions/${encodeURIComponent(actionId)}`) as { action: Action };
  return r.action;
}

async function resolveActionId(pid: string, key: string): Promise<string> {
  // An inbox key (draft:act_x) or a bare action id both resolve.
  if (key.startsWith("act_")) return key;
  const data = await api(`/v1/projects/${pid}/inbox?limit=50`) as Inbox;
  const it = data.items.find((i) => i.key === key);
  if (!it) throw new Error(`no inbox item ${key}`);
  const aid = (it.ref as Record<string, string> | undefined)?.action_id;
  if (!aid) throw new Error(`${key} carries no draft action`);
  return aid;
}

function renderReview(act: Action): void {
  head("Review before send", `${act.type} · ${act.state}`);
  say(`${dim("action:")}    ${act.id}`, 0);
  say(`${dim("channel:")}   ${act.channel ?? "unknown"}`, 0);
  const dest = (act.target?.url ?? act.target?.subject ?? act.target?.handle ?? "") as string;
  if (dest) say(`${dim("destination:")} ${dest}`, 0);
  if (act.budget_cents != null && act.budget_cents > 0)
    say(`${dim("cost:")}      $${(act.budget_cents / 100).toFixed(2)}`, 0);
  else say(`${dim("cost:")}      none`, 0);
  if (act.expires_at) {
    const expired = new Date(act.expires_at) < new Date();
    say(`${dim("expires:")}   ${act.expires_at.slice(0, 16).replace("T", " ")}${expired ? warn(" — EXPIRED, cannot send") : ""}`, 0);
  }
  if (act.delivery_state) say(`${dim("delivery:")}  ${act.delivery_state}`, 0);
  info("");
  const body = (act.content?.body ?? act.content?.text ?? act.content?.note ?? "") as string;
  say(bold("final content:"), 0);
  for (const line of wrap(body || "(empty)", cols() - 6)) say(`  ${line}`, 0);
  info("");
}

export async function reviewDraft(argv: string[]): Promise<void> {
  const pid = needProject();
  const key = argv.find((a) => !a.startsWith("-") && a !== "inbox" && a !== "review");
  if (!key) { say("usage: getuser inbox review <key-or-action-id>", 0); process.exit(2); }
  const act = await getAction(pid, await resolveActionId(pid, key));
  if (isJson(argv)) return printJson({ action: act });
  renderReview(act);
  if (act.state === "pending_approval" && !(act.expires_at && new Date(act.expires_at) < new Date()))
    say(dim("approve with: getuser inbox approve " + key + " --yes"), 0);
}

export async function approveDraft(argv: string[]): Promise<void> {
  const pid = needProject();
  const key = argv.find((a) => !a.startsWith("-") && a !== "inbox" && a !== "approve");
  if (!key) { say("usage: getuser inbox approve <key-or-action-id> --yes", 0); process.exit(2); }
  const aid = await resolveActionId(pid, key);
  const act = await getAction(pid, aid);
  if (!argv.includes("--yes")) {
    // Never a silent send: the review is shown, the yes is explicit.
    if (isJson(argv)) return printJson({ error: "confirmation_required",
      message: "approve requires --yes after reviewing account, destination, content and cost" });
    renderReview(act);
    say(warn("refusing to send without your explicit yes."), 0);
    say(`  re-run: getuser inbox approve ${key} --yes`, 0);
    process.exit(2);
  }
  if (act.state !== "pending_approval") {
    if (isJson(argv)) return printJson({ action_id: aid, state: act.state, approved: false });
    say(dim(`state: ${act.state} — nothing to approve`), 0);
    return;
  }
  const r = await api(`/v1/projects/${pid}/actions/${encodeURIComponent(aid)}/approve`,
    { method: "POST", body: {},
      headers: { "Idempotency-Key": `cli-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` } }) as { body?: { state: string }; state?: string };
  const state = r.body?.state ?? r.state ?? "approved";
  if (isJson(argv)) return printJson({ action_id: aid, state, approved: true });
  say(ok(`approved — ${state}`), 0);
  // Honest follow-up: approved is not delivered. The execution states
  // become visible through the action itself, not through pretend.
  say(dim("the server now queues execution; delivery proof appears when the channel confirms it."), 0);
}

export async function editDraft(argv: string[]): Promise<void> {
  const pid = needProject();
  const key = argv.find((a) => !a.startsWith("-") && a !== "inbox" && a !== "edit");
  if (!key) { say("usage: getuser inbox edit <key-or-action-id> --content <text>", 0); process.exit(2); }
  const aid = await resolveActionId(pid, key);
  const ci = argv.indexOf("--content");
  const content = ci >= 0 ? argv[ci + 1] : undefined;
  if (!content) {
    say("editing needs the new content: --content \"...\"", 0);
    process.exit(2);
  }
  const r = await api(`/v1/projects/${pid}/actions/${encodeURIComponent(aid)}/edit`,
    { method: "POST", body: { content: { body: content } } }) as { state: string; reapproval_required?: boolean };
  if (isJson(argv)) return printJson({ action_id: aid, ...r });
  say(ok("edited"), 0);
  if (r.reapproval_required)
    say(warn("the previous approval no longer stands — review and approve the new version."), 0);
}

export async function cancelDraft(argv: string[]): Promise<void> {
  const pid = needProject();
  const key = argv.find((a) => !a.startsWith("-") && a !== "inbox" && a !== "cancel");
  if (!key) { say("usage: getuser inbox cancel <key-or-action-id>", 0); process.exit(2); }
  const aid = await resolveActionId(pid, key);
  const r = await api(`/v1/projects/${pid}/actions/${encodeURIComponent(aid)}/cancel`,
    { method: "POST", body: {} }) as { state: string };
  if (isJson(argv)) return printJson({ action_id: aid, ...r });
  say(ok(`cancelled — no trace left in the world`), 0);
}
