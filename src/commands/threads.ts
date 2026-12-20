import { ApiError, api } from "../api.js";
import { isJson, printJson, info, fail, say, note, box, banner, wrap, cols, bold, dim, hi, ok } from "../out.js";
import { flag } from "../types.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";

// People asking for what the product does, each with a reply drafted —
// read from the inbox + pending actions, so the user never has to search.
// Approval is a POST on the action: it hashes the substance and queues
// execution — the same "your yes" the old launch performed.

type Action = {
  id: string; type: string; channel: string; state: string;
  content?: { title?: string; text?: string; body_markdown?: string };
  target?: { url?: string; title?: string; place?: string };
  conversation_id?: string;
};
type Actions = { actions: Action[] };
type InboxItem = {
  key: string; kind: string; title: string; channel?: string;
  url?: string; why: string; age_hours?: number;
};
type Inbox = { items: InboxItem[] };

const ago = (hours: number): string =>
  hours < 1 ? "just now" : hours < 48 ? `${Math.round(hours)}h ago` : `${Math.round(hours / 24)} days ago`;

async function fetchActions(pid: string, state: string): Promise<Action[]> {
  const { actions } = await api(`/v1/projects/${pid}/actions?state=${state}`) as Actions;
  return actions;
}

export async function threads(argv: string[]): Promise<void> {
  await ensureAuth();
  const pid = needProject();

  // Approval — the human's yes on one drafted intervention.
  const approveId = flag(argv, "--approve") ?? flag(argv, "--yes");
  const cancelId = flag(argv, "--cancel");
  if (approveId || cancelId) {
    const id = approveId ?? cancelId!;
    const verb = approveId ? "approve" : "cancel";
    try {
      const res = await api(`/v1/projects/${pid}/actions/${id}/${verb}`, {
        method: "POST",
        body: {},
        ...(approveId ? { headers: { "idempotency-key": crypto.randomUUID() } } : {}),
      }) as { action_id: string; state: string };
      info("");
      say(approveId
        ? `${ok("✓")} ${res.action_id} approved — I take it from here, getuser live confirms delivery.`
        : `${ok("✓")} ${res.action_id} cancelled — nothing was published.`);
      info("");
      return;
    } catch (e) {
      if (e instanceof ApiError) {
        const code = e.code;
        if (code === "invalid_state") fail(4, `${id} is not waiting for your yes anymore.`);
        if (code === "expired") fail(4, `${id} expired — I can draft a fresh one, ask in the console or inbox.`);
        if (code === "not_found") fail(4, `No action ${id} on this project.`);
      }
      throw e;
    }
  }

  const [pending, inbox] = await Promise.all([
    fetchActions(pid, "pending_approval"),
    api(`/v1/projects/${pid}/inbox?limit=50`) as Promise<Inbox>,
  ]);
  if (isJson(argv)) return printJson({ pending, inbox: inbox.items });

  const drafts = pending.filter((a) => ["reply", "follow_up", "post"].includes(a.type));
  const open = inbox.items.filter((i) => ["opportunity", "reply", "follow_up"].includes(i.kind));

  banner();
  if (!drafts.length && !open.length) {
    info("");
    say("Nobody is asking for this in public right now — I keep listening. getuser discover shows what I see.");
    info("");
    return;
  }

  if (open.length) {
    info("");
    say(`${bold(String(open.length))} ${open.length === 1 ? "conversation deserves" : "conversations deserve"} attention:`);
    open.slice(0, 8).forEach((i) => {
      info(`   ${hi("·")} ${bold(i.title.slice(0, cols() - 14))}`);
      info(`     ${dim(`${i.channel ?? "?"}${i.age_hours != null ? ` · ${ago(i.age_hours)}` : ""}${i.url ? ` · ${i.url}` : ""}`)}`);
    });
    if (open.length > 8) info(`   ${dim(`… ${open.length - 8} more — getuser inbox`)}`);
  }

  if (drafts.length) {
    info("");
    say("Replies drafted — your yes sends each:");
    info("");
    drafts.forEach((a, i) => {
      const where = a.target?.place ?? a.target?.title ?? a.target?.url ?? a.channel;
      info(`  ${hi(String(i + 1))}  ${bold(a.channel)} ${dim(`· ${where}`)} ${dim(`· ${a.id}`)}`);
      const text = a.content?.text ?? a.content?.body_markdown ?? "(no content drafted)";
      box(`${a.type}`, text.split("\n").slice(0, 12));
      info("");
    });
    note("Approve one: getuser threads --approve <id> · Cancel: --cancel <id> · Everything: getuser inbox");
    info("");
  } else if (open.length) {
    info("");
    note("Open getuser inbox to read, snooze or dismiss each — I draft replies as they qualify.");
    info("");
  }
}
