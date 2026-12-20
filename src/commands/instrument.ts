import { api, BASE } from "../api.js";
import { readConfig, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, say, speak, box, banner, bold, dim, ok, warn } from "../out.js";
import { ensureAuth } from "./session.js";
import { needProject } from "./project.js";

// The tracking SDK — the agent asks for it when it needs measurements.

export async function instrument(argv: string[]): Promise<void> {
  await ensureAuth();
  const pid = needProject();
  const token = readConfig()?.sdk?.token;
  if (!token) fail(4, `No SDK key in ${FILE}. It is written on the first "getuser" run.`);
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
  if (st.state === "receiving") say(`${ok("●")} I can see — events are flowing and I'm learning from real usage.`);
  else if (st.state === "silent") say(`${warn("●")} I'm installed but haven't seen anything for 10+ minutes.`);
  else say(`${dim("○")} Nothing yet. Deploy the snippet, open your app once, then run ${bold("getuser")}.`);
  info("");
}
