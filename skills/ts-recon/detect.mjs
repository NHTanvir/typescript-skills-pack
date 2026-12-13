#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOCKFILES = [
  ["bun.lock", "bun"], ["bun.lockb", "bun"], ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"], ["package-lock.json", "npm"], ["npm-shrinkwrap.json", "npm"],
];
const RUNNERS = ["vitest", "jest", "mocha", "ava"];
const SCHEMA_LIBS = ["zod", "valibot", "arktype", "@sinclair/typebox", "io-ts", "yup", "effect"];
const STRICT_FLAGS = ["strict", "noUncheckedIndexedAccess", "exactOptionalPropertyTypes",
  "noImplicitOverride", "noPropertyAccessFromIndexSignature", "verbatimModuleSyntax"];

export function parseJsonc(text) {
  let out = "";
  for (let i = 0, inStr = false; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      out += c;
      if (c === "\\") out += text[++i] ?? "";
      else if (c === '"') inStr = false;
    } else if (c === '"') { inStr = true; out += c; }
    else if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; out += "\n"; }
    else if (c === "/" && text[i + 1] === "*") { i = text.indexOf("*/", i + 2); if (i < 0) break; i++; }
    else out += c;
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
}

function readJson(file) {
  return existsSync(file) ? parseJsonc(readFileSync(file, "utf8")) : null;
}

function loadCompilerOptions(file, depth = 0) {
  const config = readJson(file) ?? {};
  let base = {};
  const ext = typeof config.extends === "string" ? config.extends : null;
  if (ext && ext.startsWith(".") && depth < 5) {
    const target = resolve(dirname(file), ext.endsWith(".json") ? ext : `${ext}.json`);
    base = loadCompilerOptions(target, depth + 1);
  }
  return { ...base, ...(config.compilerOptions ?? {}) };
}

export function detect(dir) {
  const tsconfigPath = join(dir, "tsconfig.json");
  if (!existsSync(tsconfigPath)) {
    const err = new Error(`no tsconfig.json in ${dir}; this does not look like a TypeScript project root`);
    err.code = "NO_TSCONFIG";
    throw err;
  }
  const pkg = readJson(join(dir, "package.json")) ?? {};
  const scripts = pkg.scripts ?? {};
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const has = (name) => Object.hasOwn(deps, name);
  const opts = loadCompilerOptions(tsconfigPath);
  const lock = LOCKFILES.find(([file]) => existsSync(join(dir, file)));
  const pmField = typeof pkg.packageManager === "string" ? pkg.packageManager.split("@")[0] : null;
  const pm = lock?.[1] ?? pmField ?? "npm";
  const exec = { npm: "npx", pnpm: "pnpm exec", yarn: "yarn", bun: "bunx" }[pm];
  const run = (script) => (pm === "npm" ? `npm run ${script}` : `${pm} run ${script}`);

  const testScript = scripts.test ?? "";
  let testRunner = RUNNERS.find((r) => testScript.includes(r)) ?? null;
  if (!testRunner && /node\s+(--\S+\s+)*--test/.test(testScript)) testRunner = "node:test";
  if (!testRunner && /\bbun test\b/.test(testScript)) testRunner = "bun:test";
  if (!testRunner) testRunner = RUNNERS.find(has) ?? (pm === "bun" ? "bun:test" : null);
  const linter = has("@biomejs/biome") ? "biome" : has("eslint") ? "eslint" : has("oxlint") ? "oxlint" : null;
  const moduleOpt = String(opts.module ?? "").toLowerCase();
  const module = pkg.type === "module" || /^es|^preserve/.test(moduleOpt) ? "esm" : "commonjs";
  const strict = Object.fromEntries(STRICT_FLAGS.map((f) => [f, opts[f] === true]));

  let test = null;
  if (scripts.test && !/no test specified/.test(scripts.test)) test = pm === "bun" ? "bun run test" : `${pm} test`;
  else if (testRunner === "vitest") test = `${exec} vitest run`;
  else if (testRunner === "jest") test = `${exec} jest`;
  else if (testRunner === "bun:test") test = "bun test";

  let lint = null;
  if (scripts.lint) lint = run("lint");
  else if (linter === "biome") lint = `${exec} biome check .`;
  else if (linter) lint = `${exec} ${linter} .`;

  return {
    packageManager: pm,
    module,
    testRunner,
    linter,
    schemaLib: SCHEMA_LIBS.find(has) ?? null,
    typeTests: testRunner === "vitest" ? "expectTypeOf" : "@ts-expect-error",
    strict,
    commands: {
      install: pm === "npm" ? "npm ci" : `${pm} install --frozen-lockfile`,
      typecheck: scripts.typecheck ? run("typecheck") : `${exec} tsc --noEmit`,
      test,
      lint,
    },
  };
}

export function render(info) {
  const c = info.commands;
  const flags = Object.entries(info.strict).map(([k, v]) => `- \`${k}\`: ${v ? "on" : "off"}`);
  return [
    "# TypeScript project facts",
    "",
    "Written by `ts-recon` (`detect.mjs --write`). Re-run it when package.json, the lockfile or tsconfig changes.",
    "",
    "## Gates",
    "",
    `- Typecheck: \`${c.typecheck}\``,
    `- Test: ${c.test ? `\`${c.test}\`` : "none found"}`,
    `- Lint: ${c.lint ? `\`${c.lint}\`` : "none found"}`,
    `- Install: \`${c.install}\``,
    "",
    "## Project",
    "",
    `- Package manager: ${info.packageManager}`,
    `- Module system: ${info.module}`,
    `- Test runner: ${info.testRunner ?? "none found"}`,
    `- Linter: ${info.linter ?? "none found"}`,
    `- Schema library: ${info.schemaLib ?? "none (use type guards)"}`,
    `- Type tests: ${info.typeTests}`,
    "",
    "## Compiler flags",
    "",
    ...flags,
    "",
  ].join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dir = resolve(args.find((a) => !a.startsWith("--")) ?? ".");
  try {
    const info = detect(dir);
    if (args.includes("--write")) {
      const out = join(dir, "docs", "agents", "ts-project.md");
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, render(info));
      console.error(`wrote ${out}`);
    }
    console.log(JSON.stringify(info, null, 2));
  } catch (err) {
    console.error(`detect.mjs: ${err.message}`);
    process.exit(err.code === "NO_TSCONFIG" ? 2 : 1);
  }
}
