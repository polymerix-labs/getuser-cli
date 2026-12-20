import { api, BASE } from "../api.js";
import { readToken } from "../creds.js";
import { isJson, printJson, info, fail, head, say, speak, banner, bold, dim, hi, ok, warn } from "../out.js";
import { needProject } from "./project.js";

// Discovery: what's already been seen, and — with --live — what arrives
// while you watch. The search runs server-side; closing the terminal
// never cancels it.

type Signal = {
  id: string; channel: string; external_id: string; title?: string;
  context?: { title?: string; place?: string };
  canonical_url?: string; classification?: { class?: string; problem?: string };
  decision?: string; last_seen_at?: string;
};
type Runs = { runs: { id: string; trigger: string; status: string; scanned: number; recorded: number; finished_at?: string }[] };

const DECISION_MARK: Record<string, string> = {
  recommend: ok("★"), show: hi("◆"), help: ok("●"),
  follow_up: warn("↺"), learn: dim("·"), skip: dim("—"), ask: hi("?"),
};

export async function discover(argv: string[]): Promise<void> {
  const pid = needProject();
  if (argv.includes("--live")) return live(pid, argv);

  const [runs, feed] = await Promise.all([
    api(`/v1/projects/${pid}/discovery`) as Promise<Runs>,
    api(`/v1/projects/${pid}/signals?limit=25`) as Promise<{ signals: Signal[] }>,
  ]);
  if (isJson(argv)) return printJson({ ...runs, ...feed });

  banner("Who's looking for what you built.");
  info("");
  const last = runs.runs[0];
  if (last) {
    say(`${dim("last scan:")} ${last.status} — ${last.scanned} read, ${last.recorded} kept ${dim(`(${last.trigger})`)}`);
    info("");
  }
  if (!feed.signals.length) {
    await speak("No signals yet — discovery runs between your sessions; check back or keep watching with --live.");
    info("");
    return;
  }
  head("Recent signals");
  for (const s of feed.signals) {
    const mark = DECISION_MARK[s.decision ?? ""] ?? dim("·");
    const cls = s.classification?.class ? ` ${dim(s.classification.class)}` : "";
    const title = s.context?.title ?? s.title ?? s.external_id;
    say(`${mark} ${bold(title.slice(0, 72))}${cls} ${dim(`· ${s.channel}`)}`);
  }
  info("");
  say(dim("getuser discover --live to watch them arrive."));
  info("");
}

async function live(pid: string, argv: string[]): Promise<void> {
  const res = await fetch(`${BASE}/v1/projects/${pid}/discover/stream`, {
    headers: { authorization: `Bearer ${readToken() ?? ""}` },
  });
  if (!res.ok || !res.body) fail(5, `stream refused (${res.status})`);
  if (isJson(argv)) {
    // --json stays machine-readable: raw event JSON, one per line.
    for await (const ev of frames(res.body)) console.log(JSON.stringify(ev));
    return;
  }
  banner("Watching discovery live. Ctrl-C leaves it running server-side.");
  info("");
  try {
    for await (const ev of frames(res.body)) {
      const d = ev.data as Record<string, unknown>;
      if (ev.event === "search.started") {
        say(`${hi("→")} scan started ${dim(`(${(d.channels as string[])?.length ?? 0} channels)`)}`);
      } else if (ev.event === "channel.progress") {
        say(`  ${dim(`${d.channel}: ${d.error ? `✗ ${d.error}` : `${d.found} found`}`)}`);
      } else if (ev.event === "signal.found") {
        say(`${ok("+")} ${bold(String(d.title ?? "").slice(0, 72))} ${dim(`· ${d.channel}`)}`);
      } else if (ev.event === "opportunity.qualified") {
        say(`${warn("★")} ${bold(`opportunity — ${d.decision}`)} ${dim(`· ${d.channel}`)}`);
      } else if (ev.event === "search.finished") {
        say(`${dim("—")} done: ${d.status} (${d.scanned} read, ${d.recorded} kept)`);
      }
    }
  } catch { /* Ctrl-C or socket close — the run continues regardless */ }
  info("");
}

/** Minimal SSE reader over fetch's stream — yields {event, data, id}. */
async function* frames(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const raw = buf.slice(0, i); buf = buf.slice(i + 2);
      let event = "message", data = "", id = "";
      for (const line of raw.split("\n")) {
        if (line.startsWith("event: ")) event = line.slice(7);
        else if (line.startsWith("data: ")) data += line.slice(6);
        else if (line.startsWith("id: ")) id = line.slice(4);
      }
      if (data) {
        try { yield { event, data: JSON.parse(data), id }; } catch { /* keepalive */ }
      }
    }
  }
}
