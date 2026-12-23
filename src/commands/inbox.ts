import { api, ApiError } from "../api.js";
import { isJson, printJson, info, head, say, dim, bold, ok, warn, hi, wrap, cols, accent } from "../out.js";
import { needProject } from "./project.js";

// The inbox is the developer's primary workspace — every actionable
// thing, one ordered list. Reading an item never triggers any
// publication; actions only change viewer state.

export type DraftRef = { action_id: string; type: string; expired?: boolean; evidence_ref?: string; revision?: string };
export type ActionDetail = {
  action: { id: string; type: string; content?: { text?: string; body_markdown?: string; body?: string }; state: string };
  revision: string;
  target?: { subject?: string; external_id?: string };
  identity?: { channel?: string; connected?: boolean; send_as?: string[] };
  cost?: { budget_cents: number; currency: string };
};
export type InboxItem = {
  key: string; kind: string; title: string; channel?: string;
  url?: string; why: string; age_hours?: number; score?: number;
  read?: boolean; actions?: string[]; excerpt?: string | null;
  drafts?: DraftRef[]; unavailable?: Record<string, string>;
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
  const { pid } = await needProject();
  const qs = new URLSearchParams();
  if (argv.includes("--unread")) qs.set("unread", "true");
  const kind = flag(argv, "--kind");
  if (kind) qs.set("kind", kind);
  const channel = flag(argv, "--channel");
  if (channel) qs.set("channel", channel);
  // A task or a link names one conversation — the API filters server-side,
  // so the item is found even beyond the first page.
  const conv = flag(argv, "--conversation");
  if (conv) qs.set("conversation", conv);
  qs.set("limit", "50");
  const data = await api(`/v1/projects/${pid}/inbox?${qs}`) as Inbox;
  if (isJson(argv)) return printJson(data);
  if (conv && !data.items.length) {
    say(warn("no inbox item for that conversation — it may be resolved or filtered out"));
    return;
  }
  if (!process.stdin.isTTY || argv.includes("--no-interactive")) {
    renderList(data);
    return;
  }
  return interactive(pid, data, Boolean(conv));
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
    const drafts = it.drafts?.length ? accent(` ✎${it.drafts.length}`) : "";
    say(`${cursor}${mark} ${bold(label.padEnd(20))}${unreadDot}${drafts} ${dim((it.channel ?? "").padEnd(12))} ${dim(age(it.age_hours).padStart(4))}`);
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
  if (it.excerpt) say(`   ${dim(wrap(it.excerpt, cols() - 10).join("\n   "))}`, 0);
  if (it.url) say(`${dim("source:")} ${it.url}`, 0);
  if (it.ref?.conversation_id) say(`${dim("thread:")} ${it.ref.conversation_id}`, 0);
  for (const d of it.drafts ?? [])
    say(`${dim("draft:")} ${d.action_id} ${dim(`(${d.type}${d.expired ? ", expired" : ""})`)}`, 0);
  for (const [act, why] of Object.entries(it.unavailable ?? {}))
    say(`   ${warn(`✗ ${act} — ${why}`)}`, 0);
  info("");
  const isDraft = it.kind === "draft" || (it.drafts?.length ?? 0) > 0;
  say(dim(isDraft
    ? "[enter] back   [a] approve…   [e] edit…   [s] source   [l] snooze 24h   [d] dismiss   [q] quit"
    : "[enter] back   [s] source   [r] read/unread   [l] snooze 24h   [d] dismiss   [q] quit"), 0);
  info("");
}

function firstDraft(it: InboxItem): DraftRef | undefined {
  const live = (it.drafts ?? []).find((d) => !d.expired);
  if (live) return live;
  const aid = (it.ref as Record<string, string> | undefined)?.action_id;
  return aid ? { action_id: aid, type: "draft",
                 revision: (it.ref as Record<string, string> | undefined)?.revision } : undefined;
}

async function post(pid: string, key: string, action: string, body?: unknown): Promise<void> {
  await api(`/v1/projects/${pid}/inbox/${encodeURIComponent(key)}/${action}`,
            { method: "POST", body: body ?? {} });
}

async function interactive(pid: string, data: Inbox, openFirst = false): Promise<void> {
  const stdin = process.stdin;
  const out = process.stderr;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding("utf8");
  let sel = 0;
  let detail = openFirst && data.items.length > 0;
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
    // While an action prompt owns stdin (confirm text, edit line,
    // dismiss reason), the main keymap must not also consume the
    // keystrokes — otherwise typing "yes" fires edit/source/etc.
    let busy = false;
    stdin.on("data", async (key: string) => {
      if (busy) return;
      try {
        if (key === "\u0003" || key === "q") { cleanup(); return resolve(); }
        if (detail) {
          if (key === "\r" || key === "\x1b") detail = false;
          else if (key === "s") openSource(data.items[sel]);
          else { busy = true; try { if (await act(key)) { detail = false; await refresh(); } } finally { busy = false; } }
          draw();
          return;
        }
        if (key === "\x1b[A" || key === "k") sel = Math.max(0, sel - 1);
        else if (key === "\x1b[B" || key === "j") sel = Math.min(data.items.length - 1, sel + 1);
        else if (key === "\r") { if (data.items[sel]) detail = true; }
        else if (key === "s") openSource(data.items[sel]);
        else { busy = true; try { if (await act(key)) await refresh(); } finally { busy = false; } }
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
      if (key === "a" && (it.kind === "draft" || it.drafts?.length)) {
        const d = firstDraft(it);
        if (!d) { message = "no draft action on this item"; return false; }
        // Consent is bound to the revision actually read — re-read the
        // action to show exactly what will be sent (target, identity,
        // cost) and to approve that precise version.
        const det = await api(
          `/v1/projects/${pid}/actions/${encodeURIComponent(d.action_id)}`) as ActionDetail;
        const who = det.identity?.send_as?.length
          ? `as ${det.identity.send_as.join(", ")}`
          : det.identity?.connected === false ? "(channel not connected)" : "";
        const where = det.target?.subject ?? det.target?.external_id ?? d.type;
        const cost = det.cost?.budget_cents ? ` · ${det.cost.budget_cents / 100} ${det.cost.currency}` : "";
        out.write(`  → ${det.action.type} → ${where} ${dim(who)}${cost}\n`);
        const preview = det.action.content?.text ?? det.action.content?.body_markdown ?? det.action.content?.body;
        if (preview) out.write(`  ${dim(String(preview).replace(/\s+/g, " ").slice(0, cols() - 4))}\n`);
        const yes = await prompt(out, "type yes to approve the send: ");
        if (yes.trim() !== "yes") { message = "approval refused — nothing sent"; return false; }
        try {
          await api(`/v1/projects/${pid}/actions/${encodeURIComponent(d.action_id)}/approve`,
            { method: "POST", body: { expected_revision: det.revision },
              headers: { "Idempotency-Key": `cli-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` } });
        } catch (e) {
          if (e instanceof ApiError && e.status === 409) {
            await refresh();
            message = "draft changed since your read — reloaded, review it again";
            draw();
            return false;
          }
          throw e;
        }
        data.items.splice(sel, 1);
        sel = Math.max(0, Math.min(sel, data.items.length - 1));
        message = "approved — delivery proof appears when the channel confirms";
        return true;
      }
      if (key === "e" && (it.kind === "draft" || it.drafts?.length)) {
        const aid = firstDraft(it)?.action_id;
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
        // Canonical mode delivers the whole line on Enter — consume it
        // character by character so "yes\r" still resolves.
        const onData = (k: string) => {
          for (const ch of k) {
            if (ch === "\r" || ch === "\n") {
              stdin.removeListener("data", onData);
              stdin.setRawMode(true);
              res(buf);
              return;
            }
            if (ch === "\u007f") buf = buf.slice(0, -1);
            else buf += ch;
          }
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
