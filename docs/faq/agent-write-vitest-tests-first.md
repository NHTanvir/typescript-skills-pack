# How do I make an AI agent write vitest tests first?

Ask for the `ts-tdd` skill by name: "use ts-tdd for this change". It makes the agent:

1. Read `docs/agents/ts-project.md` (written by `ts-recon`) to learn your test command, so it uses `vitest run`, `jest`, `node --test` or `bun test` as your repo does.
2. Write one test, run only that file, and confirm it fails **for the right reason** before writing any code.
3. Write the least code to pass, then refactor with tests green.
4. Add type-level tests (`expectTypeOf` with vitest, `@ts-expect-error` with any runner) when the type is part of the contract.
5. Finish by running the full test suite, the typecheck command and lint, and remove any `.only` or `.skip`.

If you wrote a spec with `ts-spec`, the test names cite the decisions they prove, for example `it("A-1 (D-1): invalid JSON returns a syntax error")`.

## Why typecheck is a separate gate

Vitest transforms TypeScript without type-checking it. A test run can pass while `tsc --noEmit` fails. See [Why does my agent's code pass tests but fail tsc --noEmit?](passes-tests-fails-tsc.md).
