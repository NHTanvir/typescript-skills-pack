import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const tsc = fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url));
const skip = existsSync(tsc) ? false : "typescript is not installed; run npm ci";
const faq = (name) => readFileSync(new URL(`../docs/faq/${name}`, import.meta.url), "utf8");

test("FAQ titles quote the exact messages tsc prints", { skip }, () => {
  const out = spawnSync(process.execPath, [tsc, "-p", "test/fixture-ts/broken", "--noEmit", "--pretty", "false"], {
    cwd: root,
    encoding: "utf8",
  }).stdout;
  const message = (code) => out.match(new RegExp(`error ${code}: .*`))?.[0].trim();
  assert.ok(message("TS2532") && message("TS7006"), out);
  assert.equal(faq("ts2532-object-is-possibly-undefined.md").split("\n")[0], `# ${message("TS2532")}`);
  assert.equal(faq("ts7006-parameter-implicitly-has-any-type.md").split("\n")[0], `# ${message("TS7006")}`);
});
