---
name: ts-spec
description: Turn a TypeScript feature request into a short spec at docs/specs/<slug>.md with numbered decisions (D-1, D-2...), public types written as real TypeScript, and acceptance checks that later tests and reviews must cite. Use before a non-trivial change, when a request is ambiguous, or when the user asks for a plan or spec.
---

# ts-spec: write the decisions down as types

## When to use

- A change touches a public type, an API shape, data on disk or over the wire, or more than ~3 files.
- The request leaves real choices open (error handling, naming, sync vs async, what happens on bad input).
- Skip it for one-line fixes and pure renames.

## Read first

- `docs/agents/ts-project.md` (run `ts-recon` if it is missing).
- Existing specs in `docs/specs/` so numbering and style match.
- The code you will change: the types and functions at its edges.

## Steps

1. Pick a short kebab-case slug, for example `retry-policy`. Create `docs/specs/<slug>.md` from the spec template (sections: Goal, Non-goals, Public types, Decisions, Acceptance, Open questions).
2. **Goal / Non-goals**: two to five lines each. Non-goals stop scope creep later.
3. **Public types**: write the exported types and function signatures as a fenced `ts` block. They must be valid TypeScript. Prefer discriminated unions over boolean flags, and `unknown` over `any` at inputs.
4. **Decisions**: one numbered line per choice, with the reason:
   - `D-1: parseConfig returns Result<Config, ConfigError> instead of throwing, because callers handle bad config at startup.`
   - Never renumber. If a decision changes, strike it (`~~D-2: ...~~ replaced by D-5`) and add a new one.
5. **Acceptance**: checks a test can prove, each tagged with the decisions it covers: `A-1 (D-1): invalid JSON returns { ok: false, error.kind: "syntax" }`.
6. **Open questions**: anything you cannot decide from the code. Ask the user these, in one message, before writing code. Record each answer as a new decision.
7. Check the type block compiles: paste it into a scratch `.ts` file inside the project, run the typecheck command, then delete the scratch file.

## Gates

- The spec file exists, every decision has a reason, every acceptance check names a decision.
- The public type block passes the project's typecheck command.
- No open question is left that changes a public type.

## Stop when

- The user has seen the spec and the open questions are answered. Hand off to `ts-tdd`; its test names cite `A-n`/`D-n` (for example `it("A-1 (D-1): invalid JSON returns a syntax error")`), and `ts-review` checks the diff against the decisions.
