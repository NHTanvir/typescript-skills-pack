---
name: ts-tdd
description: Red-green-refactor for TypeScript with the repo's own test runner (vitest, jest, node:test or bun test) plus type-level tests (expectTypeOf, @ts-expect-error), finishing only when tests, tsc --noEmit and lint all pass. Use when implementing a feature or fixing a bug in TypeScript, or when the user asks for tests first.
---

# ts-tdd: failing test, passing test, clean types

## When to use

- Any behaviour change in TypeScript: new feature, bug fix, changed edge case.
- The user asks for tests first, or for TDD.

## Read first

- `docs/agents/ts-project.md` for the test, typecheck and lint commands and the type-test style (run `ts-recon` if missing).
- `docs/specs/<slug>.md` if a spec exists. Each test must cite the acceptance check or decision it proves.
- Two or three existing test files, to copy their location, naming and import style.

## Steps

1. **List the behaviours** you will add, smallest first. One test per behaviour.
2. **Red.** Write one test. Name it after behaviour, and cite the spec when there is one:
   `it("A-2 (D-3): retries a 503 twice, then throws RetryError", ...)`.
   Run only that file (`vitest run path`, `jest path`, `node --test path`, `bun test path`). Confirm it fails **for the right reason** (assertion failed, not a typo or missing import). A test you never saw fail proves nothing.
3. **Green.** Write the least code that passes. No extra branches "for later".
4. **Type-level tests** for anything whose *type* is part of the contract (exported helpers, generics, overloads, unions):

   ```ts
   expectTypeOf(parsePort).returns.toEqualTypeOf<Result<Port, string>>(); // vitest
   // @ts-expect-error a plain number is not a Port
   const p: Port = 80;
   ```

   `@ts-expect-error` works with every runner, because the typecheck command fails if the line stops erroring. Type tests run in the typecheck gate, not the test gate, so make sure test files are inside the tsconfig `include`.
5. **Refactor** with all tests green: names, duplication, types. Re-run the file after each step.
6. Repeat 2-5 for the next behaviour.
7. **Run all gates** at the end, in this order: test (full suite), typecheck, lint. Tests can pass while `tsc` fails, because most runners strip types without checking them. That is why typecheck is its own gate.

## Gates

- New tests failed before the change and pass after it.
- Full test command passes.
- Typecheck command exits 0 (or no worse than the `ts-recon` baseline).
- Lint command passes, if the project has one.
- No `.only`, `.skip`, `xit` or commented-out tests left in the diff.

## Stop when

- All gates pass. Report which tests you added and what each proves. Then run `ts-review` on your own diff.
- If a test cannot be written (no runner, untestable global state), say so and propose the smallest seam that would make it testable. Do not skip straight to code.
