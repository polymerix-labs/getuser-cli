import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

const compiler = "node_modules/typescript/bin/tsc";
// Some npm versions inherit global mode while preparing a Git checkout.
// Restore the locked build dependencies locally, never into the global prefix.
if (!existsSync(compiler) && process.env.npm_config_global === "true") {
  execFileSync(process.execPath, [
    process.env.npm_execpath, "ci", "--no-global", "--include=dev", "--ignore-scripts",
  ], { stdio: "inherit" });
}
execFileSync(process.execPath, [compiler, "-p", "tsconfig.json"], { stdio: "inherit" });
