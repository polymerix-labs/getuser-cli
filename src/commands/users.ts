import { api } from "../api.js";
import { readConfig, setIn, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, head, say, speak, note, banner, bold, dim, hi, ok, accent } from "../out.js";
import { flag, plural } from "../types.js";
import { needProject } from "./project.js";

// Understand: who uses the product, and what usage taught the agent.

export async function users(argv: string[]): Promise<void> {
  const pid = needProject();
  const data = await api(`/v1/projects/${pid}/users`) as {
    declared: { id: string; role?: string; confirmed: boolean }[];
    learned: { id: string; role?: string; data: Record<string, unknown> }[];
    aggregates: { sessions: string; errors: string };
  };
  const pin = flag(argv, "--pin");
  if (pin) {
    const portrait = data.learned.find((p) => p.id === pin);
    if (!portrait) fail(4, `No learned portrait called ${pin}.`);
    const known = readConfig()?.users?.known ?? [];
    setIn(["users", "known"], [...known, { id: pin, role: portrait.role }]);
    info(`  ${ok("✓")} ${pin} is now a declared user in ${FILE} — I'll treat it as confirmed, not guessed.`);
    return;
  }
  if (isJson(argv)) return printJson(data);
  banner("Who actually uses what you built.");
  info("");
  await speak(`Last 30 days: ${bold(plural(Number(data.aggregates.sessions), "session"))}, ${bold(plural(Number(data.aggregates.errors), "error"))}.`);
  const all = [...data.declared.map((d) => ({ ...d, origin: "declared by you" })),
    ...data.learned.map((l) => ({ ...l, origin: "learned from usage", confirmed: false }))];
  if (!all.length) {
    info("");
    await speak("No portrait yet — they appear once I can see real sessions. That needs the SDK: getuser instrument.");
  } else {
    head("What I've learned about them");
    for (const p of all) say(`${hi("●")} ${bold(p.id)}  ${dim(p.origin)}${p.role ? `\n  ${p.role}` : ""}`);
    info("");
    note("Recognise one? getuser users --pin <id> makes it official.");
  }
  info("");
}

export async function insights(argv: string[]): Promise<void> {
  const pid = needProject();
  const [data, attribution] = await Promise.all([
    api(`/v1/projects/${pid}/insights`) as Promise<{
      portraits: unknown[]; observations: { id: string; source: string; observation: string }[];
    }>,
    api(`/v1/projects/${pid}/attribution`) as Promise<{
      state: string; model?: string;
      sources?: Record<string, { sessions: number; trial: number; activation: number; purchase: number; retained: number }>;
    }>,
  ]);
  if (isJson(argv)) return printJson({ ...data, attribution });
  banner("What your users taught me.");
  info("");
  if (!data.observations.length) {
    await speak(data.portraits.length
      ? `I've learned ${plural(data.portraits.length, "user portrait")} but have nothing worth acting on yet.`
      : "Nothing yet — my insights come from real usage, and that starts with the SDK (getuser instrument).");
  } else {
    for (const o of data.observations) say(`${accent("◆")} ${o.observation} ${dim(`· ${o.source}`)}`);
  }
  info("");

  // The funnel: sessions → trial → activation → purchase, per source.
  // Uninstrumented projects honestly read "unknown", never zero.
  head("Attribution", attribution.state === "measured" ? `${attribution.model} — last touch wins` : undefined);
  if (attribution.state !== "measured" || !attribution.sources) {
    note("Unknown — no usage instrumented yet (getuser instrument). I won't invent zeros.");
  } else {
    for (const [src, f] of Object.entries(attribution.sources)) {
      const conv = f.trial + f.activation + f.purchase;
      say(`${src === "unattributed" ? dim("◌") : hi("●")} ${bold(src.padEnd(14))} ${dim(`${f.sessions} sessions · ${conv} converted`)}`);
      const parts = [
        f.trial ? `${f.trial} trial` : "", f.activation ? `${f.activation} activated` : "",
        f.purchase ? `${f.purchase} paid` : "", f.retained ? `${f.retained} retained` : "",
      ].filter(Boolean);
      if (parts.length) note(parts.join(" · "), 4);
    }
    note("One conversion counts once, after the visit that earned it. Unattributed stays unattributed.");
  }
  info("");
}
