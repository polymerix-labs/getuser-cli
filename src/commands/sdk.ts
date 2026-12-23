import { api, BASE } from "../api.js";
import { readConfig, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, say, note, speak, box, banner, bold, dim, ok, warn } from "../out.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";

// The tracking SDK — the agent asks for it when it needs measurements.

export async function sdk(argv: string[]): Promise<void> {
  await ensureAuth();
  const { pid } = await needProject();
  const token = readConfig()?.sdk?.token;
  if (!token) fail(4, `No SDK key here — the key lives in ${FILE}. Run "getuser" inside your project folder to link it first; nothing is written from other folders.`);
  if (isJson(argv)) return printJson({ project_id: pid, token });
  const st = await api(`/v1/projects/${pid}/sdk`) as { state: string };
  banner("Measure what happens after the click.");
  info("");
  await speak(
    "Add this snippet once to your web app to connect visits with product usage.",
  );
  info("");
  box("add to your app's entry point", [
    `import { init } from "${BASE}/sdk.js";`,
    `init({ id: "${pid}", token: "${token}" });`,
  ]);
  await speak(
    "The SDK collects sessions, screens, clicks and errors. Review URLs and error messages for sensitive data "
    + "and obtain any required consent before initialization. The key above is publishable; it can only send events.",
  );
  info("");
  // the states are distinct and honest: a key in the file is not an
  // installation, receiving is not activation
  type Platform = { last_signal_at?: string; activation_seen?: boolean };
  const platforms = (st as { platforms?: Platform[] }).platforms ?? [];
  const last = platforms[0]?.last_signal_at;
  const lastStr = last ? ` — last event ${last.slice(0, 16).replace("T", " ")}` : "";
  if (st.state === "receiving") {
    say(`${ok("●")} receiving events${lastStr}.`);
    if (platforms[0]?.activation_seen === false)
      note("receiving is not activation — activation means the product proved value once; keep watching.", 4);
  } else if (st.state === "silent") {
    say(`${warn("●")} silence after activity${lastStr} — events stopped 10+ minutes ago.`);
  } else {
    say(`${dim("○")} nothing received yet — installation unknown until the first event arrives.`);
    note("a key in the file is not an installation: deploy the snippet, open the app once.", 4);
  }
  info("");
}
