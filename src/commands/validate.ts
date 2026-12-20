import { existsSync } from "node:fs";
import { readConfig, validate, FILE } from "../yaml.js";
import { isJson, printJson, info, fail, bold, ok, warn } from "../out.js";
import { plural } from "../types.js";

// Local validation of getuser.yaml — same rules as the service.

export function validateCmd(argv: string[]): void {
  if (!existsSync(FILE)) fail(2, `No ${FILE} here — run "getuser" — it creates it on first launch.`);
  const errors = validate(readConfig());
  if (isJson(argv)) return printJson({ file: FILE, errors });
  if (!errors.length) return info(`  ${ok("✓")} ${FILE} is valid — I'll follow it as written.`);
  for (const e of errors) info(`  ${warn("!")} ${bold(e.path)} — ${e.message}`);
  fail(2, `${plural(errors.length, "problem")} in ${FILE}.`);
}
