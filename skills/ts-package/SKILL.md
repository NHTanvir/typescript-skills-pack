---
name: ts-package
description: Prepare a TypeScript library for publishing — package.json exports map with a types condition, declaration files, ESM/CJS output that matches the exports, files allow-list, and an npm pack --dry-run check of what actually ships. Use when creating or fixing a publishable TypeScript package, or when consumers report missing types, TS7016, or ERR_REQUIRE_ESM.
---

# ts-package: ship what the exports map promises

## When to use

- Setting up or changing a TypeScript package that others install.
- Consumers see "Could not find a declaration file" (TS7016), "cannot find module", `ERR_REQUIRE_ESM`, or types that resolve to `any`.

## Read first

- `docs/agents/ts-project.md` for the package manager and module system.
- `package.json` (`type`, `main`, `module`, `types`, `exports`, `files`), `tsconfig.json` (`declaration`, `outDir`, `module`), and the build script.

## Steps

1. **Decide the output format** with the user if unclear: ESM-only (simplest, fine for Node 20+ and bundlers) or dual ESM + CJS. Do not add CJS unless a consumer needs it.
2. **Emit declarations.** `tsconfig` has `"declaration": true` (plus `"declarationMap": true` for go-to-source), and the build writes `.d.ts` next to the `.js` in `outDir`.
3. **Write the exports map.** `types` comes **first** in each condition:

   ```json
   {
     "type": "module",
     "exports": {
       ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
       "./package.json": "./package.json"
     },
     "files": ["dist"]
   }
   ```

   For dual packages, use `import` and `require` conditions, each with its own `types` (`.d.ts` for ESM, `.d.cts` for CJS). A single `.d.ts` shared by both formats is a common source of wrong types.
4. **Keep `main`/`types` top-level fields** only as fallbacks that point at the same files as `exports["."]`.
5. **Every subpath in `exports` exists** after a clean build. Anything not in `exports` is private to consumers; that is intended.
6. **Use `files` as an allow-list** so tests, fixtures and source maps you do not want are not published.
7. **Check what ships:**

   ```sh
   <clean build command> && npm pack --dry-run
   ```

   Read the file list: every path referenced from `exports`, `main` and `types` must appear, and nothing secret or huge should. `npm pack --dry-run` works in any repo regardless of the package manager.
8. **Smoke-test consumption** from a temp folder: `npm pack`, install the tarball into a scratch project, then `import` (and `require`, if dual) it and run its typecheck. If the tool is available, `npx @arethetypeswrong/cli --pack .` reports exports/types mismatches.

## Gates

- Clean build succeeds and emits `.d.ts` for every entry point.
- `npm pack --dry-run` lists every file referenced by `exports`, `main` and `types`, and no test or secret files.
- Typecheck and tests pass.

## Stop when

- The tarball contents match the exports map and a scratch consumer typechecks against it. Do not run `npm publish`; publishing is the user's call.
