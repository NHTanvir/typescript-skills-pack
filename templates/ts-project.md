# TypeScript project facts

Written by `ts-recon` (`detect.mjs --write`). Re-run it when package.json, the lockfile or tsconfig changes.

## Gates

- Typecheck: `<command>`
- Test: `<command>` or none found
- Lint: `<command>` or none found
- Install: `<command>`

## Project

- Package manager: <npm | pnpm | yarn | bun>
- Module system: <esm | commonjs>
- Test runner: <vitest | jest | node:test | bun:test | mocha | ava | none found>
- Linter: <biome | eslint | oxlint | none found>
- Schema library: <zod | valibot | arktype | ... | none (use type guards)>
- Type tests: <expectTypeOf | @ts-expect-error>

## Compiler flags

- `strict`: <on | off>
- `noUncheckedIndexedAccess`: <on | off>

## Baseline

- Typecheck: <clean | N errors before any change>
- Tests: <all pass | N failing before any change>
