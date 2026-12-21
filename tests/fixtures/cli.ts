import { join } from "node:path";

// Run the installed executable itself, including its shebang and npm link.
export const bin = process.env.SMOKE_BIN ?? process.execPath;
export const prefix = process.env.SMOKE_BIN ? [] :
  ["--import", import.meta.resolve("tsx"), join(process.cwd(), "src", "index.ts")];
