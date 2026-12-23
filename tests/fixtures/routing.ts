import { before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync, spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { bin, prefix } from "./cli.js";

const stubFile = join(process.cwd(), "tests", "fixtures", "stub-api.mjs");
export const PID = "prj_smoke";

type Seen = { method: string; url: string; body: unknown };
let stub: ChildProcess;
let base: string;
let home: string;

before(async () => {
  stub = spawn(process.execPath, [stubFile], { stdio: ["ignore", "pipe", "inherit"] });
  base = await new Promise<string>((resolve, reject) => {
    stub.stdout!.on("data", (d: Buffer) => {
      const m = /ready (\d+)/.exec(d.toString());
      if (m) resolve(`http://127.0.0.1:${m[1]}`);
    });
    stub.on("exit", () => reject(new Error("stub exited")));
  });
  home = mkdtempSync(join(tmpdir(), "gu-grammar-home-"));
  mkdirSync(join(home, ".config", "getuser"), { recursive: true });
  writeFileSync(join(home, ".config", "getuser", "credentials.json"),
    JSON.stringify({ access_token: "test" }));
});

after(() => stub.kill());

export async function seen(): Promise<Seen[]> {
  const response = await fetch(`${base}/__seen`);
  assert.equal(response.status, 200);
  return response.json() as Promise<Seen[]>;
}

export function run(args: string[]) {
  const cwd = mkdtempSync(join(tmpdir(), "gu-grammar-"));
  writeFileSync(join(cwd, "getuser.yaml"), `project: ${PID}\n`);
  return spawnSync(bin, [...prefix, ...args], {
    encoding: "utf8", timeout: 15000,
    env: { ...process.env, HOME: home, GETUSER_API: base,
      GETUSER_NO_BROWSER: "1" },
    cwd,
  });
}

// needProject resolves the destination before the command runs: an
// identity read and an authorized project probe. They are reads, never
// mutations — sequence assertions strip this leading resolution prefix
// and keep checking the command's own calls exactly.
export function stripProbes<T extends { method: string; url: string }>(journal: T[]): T[] {
  const out = [...journal];
  while (out.length && out[0].method === "GET"
    && (out[0].url === "/v1/me" || /^\/v1\/projects\/[^/]+\/sdk$/.test(out[0].url))) {
    out.shift();
  }
  return out;
}
