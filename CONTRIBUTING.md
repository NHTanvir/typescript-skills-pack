# Contributing

New skills and fixes are welcome. A skill is accepted when it is TypeScript-specific, useful on its own, and passes the checks below.

## Setup

```sh
npm ci
npm test
```

Node 22 or newer. There are no runtime dependencies; dev dependencies are pinned and only used for linting and the fixture projects.

## Adding a skill

1. Create `skills/ts-<name>/SKILL.md`. The folder name must start with `ts-` and match the `name` field.
2. Use this template:

   ```markdown
   ---
   name: ts-<name>
   description: What the skill does and when to use it, in one or two sentences (max 1,024 characters).
   ---

   # ts-<name>: <short title>

   ## When to use

   ## Read first

   - `docs/agents/ts-project.md` for the gate commands (run `ts-recon` if missing).

   ## Steps

   ## Gates

   ## Stop when
   ```

3. Keep the body under about 1,200 tokens (the validator estimates 4 characters per token).
4. Every command the skill tells an agent to run must work. If it is a TypeScript command, add a case to the fixture projects in `test/fixture-ts/` and a test that runs it.
5. Bump `version` in `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` and `package.json`, and add a CHANGELOG entry. CI fails if skills change without a bump.
6. Run `npm run bundle` and commit `dist/AGENTS.md`.

## Checks

```sh
npm run lint            # markdownlint
npm run validate        # skill rules
npm run check:version   # versions match (pass a base ref to check the bump: node scripts/check-version.mjs origin/main)
npm test                # node:test suites, including tsc on the fixtures
npm run bundle -- --check
```

## Out of scope

Issue-tracker integration, grilling or interview skills, per-repo setup wizards, framework-specific skills (React, Next.js, Angular, Nest) for now, subagent orchestration, and anything that calls an LLM API in tests.
