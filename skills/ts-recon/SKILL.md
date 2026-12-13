---
name: ts-recon
description: Detect a TypeScript repo's package manager, test runner, linter, module system and strict flags, then cache the exact typecheck/test/lint commands in docs/agents/ts-project.md. Use as the first step in any TypeScript repo, or when another ts- skill needs the project's gate commands and that file is missing or stale.
---

# ts-recon: learn the repo's real TypeScript gates

## When to use

- First task in a TypeScript repo, before writing code.
- `docs/agents/ts-project.md` is missing, or `package.json`, the lockfile or `tsconfig.json` changed since it was written.
- Another `ts-` skill asks for the gate commands.

## Read first

- `docs/agents/ts-project.md` if it exists. If it is newer than `package.json`, the lockfile and `tsconfig.json`, trust it and stop.

## Steps

1. From the repo root (the folder with `tsconfig.json`), run the bundled detector:

   ```sh
   node <this-skill-dir>/detect.mjs . --write
   ```

   It needs only Node 22+, reads files, and runs nothing from the project. It prints JSON and writes `docs/agents/ts-project.md`.
2. If it exits with code 2, there is no `tsconfig.json` here. Find the right root (`git ls-files '*tsconfig*.json'`). In a monorepo, run it once per package you will touch, from that package folder.
3. Check the result against reality, do not just trust it:
   - Run the **typecheck** command once. Note how long it takes and whether it is clean *before* you change anything. Pre-existing errors are not yours; write the count in the file under a `## Baseline` heading.
   - Run the **test** command once the same way.
   - If a command is wrong (for example the repo uses `turbo run typecheck`), fix it by hand in `docs/agents/ts-project.md`. That file is the source of truth for every other `ts-` skill.
4. Read the compiler flags section. If `strict` or `noUncheckedIndexedAccess` is off, do **not** turn them on as a side effect of an unrelated task. Mention it to the user once.
5. Commit `docs/agents/ts-project.md` only if the user wants agent files in the repo; otherwise leave it untracked.

## Gates

- `docs/agents/ts-project.md` exists and lists typecheck, test and lint commands (or says "none found").
- You ran typecheck and test once and recorded the baseline: clean, or N existing errors/failures.

## Stop when

- The file is written and the baseline is recorded. Hand back to the task, or continue with `ts-spec` or `ts-tdd`.
- Do not fix pre-existing errors unless the user asks.
