---
name: ts-debug
description: Debug TypeScript failures methodically — reproduce with a failing test, read the full tsc error chain from the first error down, check runtime vs compile-time causes, and fix the root cause instead of silencing the compiler. Use when a test fails, tsc reports errors you do not understand, code passes tests but fails tsc --noEmit, or behaviour differs from the types.
---

# ts-debug: reproduce, read, then fix

## When to use

- A test fails, a runtime error appears, or `tsc` prints errors you do not understand.
- Code passes tests but fails typecheck (or the reverse).

## Read first

- `docs/agents/ts-project.md` for the exact commands and the baseline.

## Steps

1. **Reproduce in one command.** For runtime bugs, write a failing test that shows the bug (see `ts-tdd`). For type errors, run the typecheck command and keep the full output.
2. **Read type errors from the top.** Fix the *first* error in each file first; later ones are often caused by it. Read the whole message, including the indented "Type X is not assignable to type Y" lines: the last indented line names the property that actually mismatches.
3. **Know the common codes:**
   - `TS2532` / `TS18048` *possibly undefined*: a value can be missing. Handle that case; do not add `!`.
   - `TS7006` *implicitly has an 'any' type*: annotate the parameter.
   - `TS2322` / `TS2345` *not assignable*: compare the two types field by field; usually a missing field, `null`, or a literal widened to `string`.
   - `TS2307` *cannot find module*: path, file extension (`.js` in ESM imports for `nodenext`), `exports` map, or missing `@types/*`.
   - `TS2339` *property does not exist*: narrow the union first, or the object really lacks it.
4. **Passes tests, fails `tsc`?** Your runner strips types without checking them (vitest, jest with SWC/babel, bun, `tsx`). The typecheck gate is the real check. Also make sure test files are inside tsconfig `include`.
5. **Passes `tsc`, fails at runtime?** Look for where the types lie: `as` casts, `any`, unvalidated JSON (`ts-boundaries`), wrong `@types` version, or ESM/CJS interop (`default` import is `undefined`).
6. **Form one hypothesis, test it, then change code.** Add a temporary `console.log` or a narrower test, confirm the cause, then remove the probe.
7. **Fix the cause**, not the symptom. `@ts-ignore`, `any` and `as` hide the bug and are not fixes.
8. Keep the reproducing test; it becomes the regression test.

## Gates

- The reproducing test failed before the fix and passes after.
- Full test suite, typecheck and lint pass (or are no worse than baseline).
- No new `@ts-ignore`, `any`, `!` or `as unknown as` in the diff.

## Stop when

- Gates pass and you can say in one sentence what the root cause was. If you cannot find it after two hypotheses, report what you ruled out and ask.
