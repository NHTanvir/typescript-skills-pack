---
name: ts-review
description: Review a TypeScript diff for type-safety holes — any, as-casts, non-null !, ts-ignore, floating promises, unchecked index access, unvalidated JSON, widened public types — check it against spec decisions, and run the repo's typecheck, test and lint gates. Use before saying a TypeScript change is done, or when asked to review a TypeScript PR or diff.
---

# ts-review: check the diff, then run the gates

## When to use

- Before you report a TypeScript change as done (review your own diff).
- The user asks you to review a PR, branch or diff.

## Read first

- `docs/agents/ts-project.md` for the gate commands and baseline.
- `docs/specs/<slug>.md` if the change has a spec: list its `D-n` decisions and `A-n` checks.
- The diff: `git diff --stat` then `git diff <base>...HEAD -- '*.ts' '*.tsx' '*.mts' '*.cts'`.

## Steps

1. **Scan added lines for type-safety holes.** For each hit, judge it; do not just count:

   ```sh
   git diff <base>...HEAD -U0 | grep -nE '^\+.*(: any\b|<any>|as any|as unknown as|@ts-ignore|@ts-nocheck|[A-Za-z0-9_)\]]!\.|\.forEach\(async)'
   ```

   - `any`: replace with a real type or `unknown`.
   - `as T`: allowed only right after a check that proves it, or in tests.
   - `!` non-null: replace with a check, unless the line just above proves it.
   - `@ts-ignore` / `@ts-nocheck`: replace with a fix, or `@ts-expect-error <reason>`.
2. **Promises.** Every call to an async function is awaited, returned, or explicitly `void ...catch(...)`. No `forEach(async`. (See `ts-errors`.)
3. **Indexing.** `arr[i]`, `record[key]`, `map.get(k)` results checked for `undefined` before use, even if `noUncheckedIndexedAccess` is off.
4. **Boundaries.** `JSON.parse`, `.json()`, `process.env`, request data parsed or guarded, never cast (see `ts-boundaries`).
5. **Public types.** Exported signatures have explicit types; nothing exported widened to `any`/`string` by accident; removed or renamed exports flagged as breaking.
6. **Unions.** Switches over unions end in an exhaustive `never` check.
7. **Spec trace.** Each `D-n` decision is implemented as written; each `A-n` check has a test that cites it. List any decision with no matching code or test.
8. **Tests.** New behaviour has tests; no `.only`/`.skip`; failure paths tested.
9. **Run the gates** yourself: typecheck, full tests, lint. Do not rely on CI or on the author's claim.

## Gates

- Typecheck, test and lint commands pass (or are no worse than the `ts-recon` baseline).
- Every finding above is fixed or explicitly accepted with a reason.

## Stop when

- You can write the review: one line per finding as `file:line — problem — fix`, then the gate results (`typecheck: pass`, `tests: 142 passed`, `lint: pass`), then the spec trace (`D-1 ✓ test A-1`, `D-3 no test`). If you were reviewing your own work, fix the findings first and re-run the gates.
