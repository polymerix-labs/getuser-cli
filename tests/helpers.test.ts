import { test } from "node:test";
import assert from "node:assert/strict";
import { flag, eur, plural, host } from "../src/types.js";
import { isJson, wrap } from "../src/out.js";

test("flag: value after the flag, undefined when absent", () => {
  assert.equal(flag(["a", "--run", "r_1"], "--run"), "r_1");
  assert.equal(flag(["a"], "--run"), undefined);
});

test("eur: cents to EUR, null-safe", () => {
  assert.equal(eur(1234), "EUR 12.34");
  assert.equal(eur(0), "EUR 0.00");
  assert.equal(eur(null), "EUR 0.00");
  assert.equal(eur(undefined), "EUR 0.00");
});

test("plural: singular and plural forms", () => {
  assert.equal(plural(1, "thread"), "1 thread");
  assert.equal(plural(0, "thread"), "0 threads");
  assert.equal(plural(3, "thread"), "3 threads");
  assert.equal(plural(2, "reply", "replies"), "2 replies");
});

test("host: strips scheme and trailing slash", () => {
  assert.equal(host("https://api.getuser.io/"), "api.getuser.io");
  assert.equal(host("http://localhost:8080"), "localhost:8080");
  assert.equal(host(undefined), "");
});

test("isJson: only the exact flag", () => {
  assert.equal(isJson(["plan", "--json"]), true);
  assert.equal(isJson(["plan"]), false);
  assert.equal(isJson(["--jsonx"]), false);
});

test("wrap: respects width, keeps paragraph breaks", () => {
  const lines = wrap("alpha beta gamma delta epsilon", 14);
  assert.ok(lines.every((l) => l.length <= 14));
  assert.equal(lines.join(" "), "alpha beta gamma delta epsilon");
  const multi = wrap("one two\nthree four", 20);
  assert.deepEqual(multi, ["one two", "three four"]);
});
