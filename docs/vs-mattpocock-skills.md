# typescript-skills-pack vs mattpocock/skills

Short answer: they do different jobs, and they work well together.

[mattpocock/skills](https://github.com/mattpocock/skills) is a set of about 40 language-agnostic `SKILL.md` files for alignment and process: grilling, writing specs and tickets, TDD, diagnosing bugs, code review and triage. It installs as a Claude Code, Codex or Copilot plugin, or through skills.sh.

typescript-skills-pack is ten TypeScript-only skills whose job is to make the agent run your real `tsc`, test and lint commands before it says it is done.

## Where they differ

| | mattpocock/skills | typescript-skills-pack |
| --- | --- | --- |
| Focus | Alignment and engineering process, any language | TypeScript gates: typecheck, tests, lint, type tests |
| TypeScript-specific skills | One (`in-progress/setup-ts-deep-modules`) | All ten |
| Per-repo setup | `/setup-matt-pocock-skills` once per repo | None; `ts-recon` detects the commands |
| Issue tracker integration | Yes (tickets, triage) | No, by design |
| Decisions traced to tests | Open request (issue #341) | `ts-spec` numbers decisions; `ts-tdd` and `ts-review` cite them |
| New skill contributions | Not accepted (`.out-of-scope/new-skills.md`) | Welcome, see CONTRIBUTING |
| Skill names | Unprefixed | All `ts-`, so both packs install side by side |

## Where theirs is the better pick

- You want grilling or interview sessions, a domain glossary, or turning work into issue-tracker tickets.
- You work in several languages and want one process across all of them.
- You want subagent-driven implementation flows.

This pack does not build any of those and does not plan to.

## Where this pack is the better pick

- Your agent keeps leaving `any`, `as` casts or `!` behind, or says "done" while `tsc --noEmit` fails.
- You want the agent to use your package manager, test runner and linter without a setup questionnaire.
- You want the commands the skills tell the agent to run to be tested in CI against real TypeScript projects.

## Using both

Install both. Use theirs to agree on what to build, then `ts-spec`, `ts-tdd` and `ts-review` to build it in TypeScript with the gates enforced.
