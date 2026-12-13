# How do I stop Claude Code from using `any` in TypeScript?

Agents reach for `any`, `as SomeType` and the non-null `!` because those make the compiler stop complaining fastest. Telling the agent "don't use any" in a prompt helps a little. Giving it a workflow that always ends with a check works better.

## What this pack does

- **`ts-strict-types`** gives the agent the replacements: `unknown` plus narrowing, type guards, discriminated unions, `satisfies` and exhaustive `never` checks. It also tells the agent to stop and explain if `any` looks like the only way forward.
- **`ts-boundaries`** handles the most common source of `any`: `JSON.parse`, `response.json()` and `process.env`. The data is parsed once with the repo's schema library or a type guard.
- **`ts-review`** scans the added lines of the diff for `any`, `as unknown as`, `!`, `@ts-ignore` and `forEach(async`, then runs the typecheck, test and lint commands.

## Make it stick

1. Install the pack (see the [README](../../README.md)).
2. Ask the agent to "run ts-recon" once per repo, so it knows your real typecheck command.
3. End each task with "finish with ts-review".
4. If your linter supports it, turn on `@typescript-eslint/no-explicit-any` (ESLint) or `noExplicitAny` (Biome). A lint rule plus a skill that runs lint is stronger than either alone.
