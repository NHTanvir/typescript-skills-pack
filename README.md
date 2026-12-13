# typescript-skills-pack: TypeScript agent skills for Claude Code, Codex and Cursor

Ten CI-tested TypeScript skills that make coding agents pass `tsc`, tests and lint before they say "done" — no setup step.

```sh
npx skills add NHTanvir/typescript-skills-pack
# first task in a repo: "run ts-recon"
# then: "use ts-tdd for this change; finish with ts-review"
```

## Why

Coding agents often stop when the tests pass. In TypeScript that is not enough: most test runners strip types without checking them, so code can pass tests and still fail `tsc --noEmit`. Agents also tend to silence the compiler with `any`, `as` casts and `!`.

Each skill in this pack ends with the repo's real gates — typecheck, tests, lint and type tests — and tells the agent to stop only when they pass.

## The skills

| Skill | Use it to |
| --- | --- |
| `ts-recon` | Detect the package manager, test runner, linter, module system and strict flags, and write the exact commands to `docs/agents/ts-project.md`. Run once per repo. |
| `ts-spec` | Write a short spec with numbered decisions (`D-1`, `D-2`) and acceptance checks to `docs/specs/<slug>.md`. |
| `ts-strict-types` | Use `unknown`, narrowing, `satisfies`, discriminated unions and exhaustive `never` checks instead of `any`, `as` and `!`. |
| `ts-tdd` | Red-green-refactor with your runner (vitest, jest, node:test, bun test) plus type-level tests. |
| `ts-boundaries` | Parse env vars, HTTP bodies and JSON with your schema library (zod, valibot, arktype, typebox) or type guards. |
| `ts-errors` | Narrow `unknown` in `catch`, keep `cause` chains, and leave no floating promises. |
| `ts-refactor` | Change the type first and use `tsc` errors as the checklist, keeping public types stable. |
| `ts-debug` | Reproduce with a failing test and read the full TypeScript error chain before fixing. |
| `ts-review` | Review a diff for `any`, `as`, `!`, floating promises and unchecked indexing, trace it to spec decisions, and run the gates. |
| `ts-package` | Set up an `exports` map with a `types` condition and check what ships with `npm pack --dry-run`. |

Every skill uses the same sections: When to use · Read first · Steps · Gates · Stop when.

## Install

The skills are plain `SKILL.md` folders under `skills/`, so any agent that reads skills can use them.

### skills.sh (Claude Code, Codex, Cursor and others)

```sh
npx skills add NHTanvir/typescript-skills-pack
```

### Claude Code plugin

```text
/plugin marketplace add NHTanvir/typescript-skills-pack
/plugin install typescript-skills-pack@typescript-skills-pack
```

### Agents that read AGENTS.md

For Codex, Cursor and other agents that read `AGENTS.md`, copy [`dist/AGENTS.md`](dist/AGENTS.md) into your repo as `AGENTS.md`, or append it to the one you have. It contains all ten skills.

### Manual

Copy the folders you want from `skills/` into your agent's skills directory (for Claude Code, `~/.claude/skills/` or `.claude/skills/` in a repo). Keep `detect.mjs` next to `ts-recon/SKILL.md`.

Installing from GitHub is the only supported way; there is no npm package.

## Usage

1. In a new repo, ask: **"run ts-recon"**. It runs `detect.mjs` (Node 22+, no dependencies, executes nothing from your project) and writes `docs/agents/ts-project.md`:

   ```text
   - Typecheck: `pnpm exec tsc --noEmit`
   - Test: `pnpm test`
   - Lint: `pnpm exec biome check .`
   ```

   Every other skill reads this file, so there is no setup questionnaire. Edit it by hand if a command is wrong.
2. For bigger changes: **"write a spec with ts-spec"**, answer its open questions.
3. **"use ts-tdd for this change"**. Test names cite the spec (`A-1 (D-1): ...`).
4. **"finish with ts-review"** before you accept the work.

You can also run the detector yourself:

```sh
node skills/ts-recon/detect.mjs path/to/repo          # print JSON
node skills/ts-recon/detect.mjs path/to/repo --write  # also write docs/agents/ts-project.md
```

It exits with code 2 when the folder has no `tsconfig.json`.

## How the pack keeps itself honest

- **Validator** (`npm run validate`): folder name equals the `name` field, every skill starts with `ts-`, description is at most 1,024 characters, body is at most about 1,200 tokens, required sections are present, and relative links resolve.
- **Fixture projects in CI**: `test/fixture-ts/good` must typecheck and pass its vitest suite (including `expectTypeOf` type tests); `test/fixture-ts/broken` must fail with `TS2532` and `TS7006`. The FAQ page titles are compared with that real compiler output.
- **Detector tests** run `detect.mjs` against npm/vitest, pnpm/jest, bun/ESM and no-tsconfig fixture repos.
- **Version check** (`npm run check:version`): on a pull request, CI fails if `skills/` changed but the plugin version did not. Plugin, marketplace, `package.json` and CHANGELOG versions must match, so plugin updates actually reach users.
- **Bundle check**: `dist/AGENTS.md` must match what `npm run bundle` generates.

## Compared with mattpocock/skills

[mattpocock/skills](https://github.com/mattpocock/skills) is a language-agnostic set of about 40 skills for alignment and process (grilling, specs, tickets, TDD, triage). Only one of them is TypeScript-specific, and it asks for a setup command once per repo.

This pack is narrower: TypeScript gates only, no setup step, no issue-tracker or interview skills. Every skill is prefixed `ts-`, so both packs install side by side. Use theirs to decide what to build and this one to build it in TypeScript. Details in [docs/vs-mattpocock-skills.md](docs/vs-mattpocock-skills.md).

## FAQ

- [How do I stop Claude Code from using `any` in TypeScript?](docs/faq/stop-claude-code-using-any.md)
- [error TS2532: Object is possibly 'undefined'.](docs/faq/ts2532-object-is-possibly-undefined.md)
- [error TS7006: Parameter 'x' implicitly has an 'any' type.](docs/faq/ts7006-parameter-implicitly-has-any-type.md)
- [How do I make an AI agent write vitest tests first?](docs/faq/agent-write-vitest-tests-first.md)
- [Why does my agent's code pass tests but fail `tsc --noEmit`?](docs/faq/passes-tests-fails-tsc.md)

## Status

Version 0.1.0. The skills, detector and checks are tested in CI. No benchmark of agent behaviour with and without these skills has been run yet.

## Contributing

New `ts-` skills are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
