import { existsSync } from "node:fs";
import { readConfig, validate, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, bold, ok, warn } from "../out.js";
import { plural } from "../types.js";

// Local validation of getuser.yaml — same rules as the service.

// SWE-83: validation is offline — existence, syntax, project, types,
// budget, approval, contradictions. Every error carries its path and a
// way out. The exit code is nonzero whenever errors exist — in JSON
// mode too; a validity claim is never silently green.
export function validateCmd(argv: string[]): void {
  // Strict local contract: unsupported spelling is a usage error. The
  // remote diagnostic is acknowledged honestly as unavailable until the
  // backend comparison contract lands — it must never silently turn into
  // a green local validation (SWE-91; full remote semantics: SWE-83).
  for (const a of argv) {
    if (a === "--json" || a === "--remote") continue;
    fail(2, `unknown option or argument ${a} — usage: getuser validate [--json].`);
  }
  if (argv.includes("--remote")) {
    const message = "remote validation is not available in this version — no remote check was performed";
    if (isJson(argv)) {
      printJson({ file: FILE, valid: false, remote: "unavailable",
        errors: [{ path: "--remote", message }] });
      process.exit(2);
    }
    fail(2, message);
  }
  if (!existsSync(FILE)) fail(2, `No ${FILE} here — run "getuser"; it links this folder when appropriate.`);
  let errors: { path: string; message: string }[];
  try {
    errors = validate(readConfig());
  } catch (e) {
    errors = [{ path: ".", message: `unparseable YAML — fix the syntax: ${(e as Error).message.slice(0, 120)}` }];
  }
  if (isJson(argv)) {
    printJson({ file: FILE, valid: errors.length === 0, errors });
    if (errors.length) process.exit(2);
    return;
  }
  if (!errors.length) {
    // honest scope: valid means locally consistent — never "synchronized"
    return info(`  ${ok("✓")} ${FILE} is valid locally — remote comparison is not available yet.`);
  }
  for (const e of errors) info(`  ${warn("!")} ${bold(e.path)} — ${e.message}`);
  fail(2, `${plural(errors.length, "problem")} in ${FILE}.`);
}
