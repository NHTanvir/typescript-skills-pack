import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { detect, parseJsonc, render } from "../skills/ts-recon/detect.mjs";

const repo = (name) => fileURLToPath(new URL(`./fixtures/repos/${name}/`, import.meta.url));
const script = fileURLToPath(new URL("../skills/ts-recon/detect.mjs", import.meta.url));

test("test_detect_pnpm_lockfile", () => {
  const info = detect(repo("pnpm-jest"));
  assert.equal(info.packageManager, "pnpm");
  assert.equal(info.commands.test, "pnpm test");
  assert.equal(info.commands.typecheck, "pnpm exec tsc --noEmit");
  assert.equal(info.commands.lint, "pnpm exec biome check .");
  assert.equal(info.module, "commonjs");
});

test("test_detect_bun_esm", () => {
  const info = detect(repo("bun-esm"));
  assert.equal(info.packageManager, "bun");
  assert.equal(info.module, "esm");
  assert.equal(info.testRunner, "bun:test");
  assert.equal(info.commands.test, "bun test");
  assert.equal(info.commands.typecheck, "bunx tsc --noEmit");
  assert.equal(info.strict.verbatimModuleSyntax, true);
});

test("test_detect_vitest_vs_jest", () => {
  const vitest = detect(repo("npm-vitest"));
  assert.equal(vitest.testRunner, "vitest");
  assert.equal(vitest.typeTests, "expectTypeOf");
  assert.equal(vitest.commands.test, "npm test");
  assert.equal(vitest.commands.typecheck, "npm run typecheck");
  assert.equal(vitest.commands.lint, "npm run lint");
  assert.equal(vitest.schemaLib, "zod");
  const jest = detect(repo("pnpm-jest"));
  assert.equal(jest.testRunner, "jest");
  assert.equal(jest.typeTests, "@ts-expect-error");
});

test("test_detect_no_tsconfig_exits_2", () => {
  const result = spawnSync(process.execPath, [script, repo("no-tsconfig")], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /no tsconfig\.json/);
});

test("test_detect_strict_flags", () => {
  const info = detect(repo("npm-vitest"));
  assert.equal(info.strict.strict, true, "inherited through extends");
  assert.equal(info.strict.noUncheckedIndexedAccess, true);
  assert.equal(info.strict.exactOptionalPropertyTypes, false);
  assert.equal(detect(repo("pnpm-jest")).strict.strict, false);
});

test("parseJsonc keeps comment-like text inside strings", () => {
  const parsed = parseJsonc('{ "a": "http://x/*y*/", // c\n "b": [1, 2,], }');
  assert.deepEqual(parsed, { a: "http://x/*y*/", b: [1, 2] });
});

test("render lists gates and flags", () => {
  const md = render(detect(repo("npm-vitest")));
  assert.match(md, /- Typecheck: `npm run typecheck`/);
  assert.match(md, /- `noUncheckedIndexedAccess`: on/);
});

test("cli prints JSON", () => {
  const result = spawnSync(process.execPath, [script, repo("bun-esm")], { encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).packageManager, "bun");
});
