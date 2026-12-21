import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Only the test runner owns this directory. Its subprocesses inherit TMPDIR.
const scratch = mkdtempSync(join(tmpdir(), "gu-suite-"));
process.env.TMPDIR = scratch;
process.once("exit", () => rmSync(scratch, { recursive: true, force: true }));
