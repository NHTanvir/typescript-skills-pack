import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const tsc = fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url));
const skip = existsSync(tsc) ? false : "typescript is not installed; run npm ci";

function typecheck(name) {
  return spawnSync(process.execPath, [tsc, "-p", `test/fixture-ts/${name}`, "--noEmit", "--pretty", "false"], {
    cwd: root,
    encoding: "utf8",
  });
}

test("test_fixture_good_typechecks", { skip }, () => {
  const result = typecheck("good");
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test("test_fixture_broken_emits_ts2532_ts7006", { skip }, () => {
  const result = typecheck("broken");
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /error TS2532: Object is possibly 'undefined'\./);
  assert.match(result.stdout, /error TS7006: Parameter 'x' implicitly has an 'any' type\./);
});
