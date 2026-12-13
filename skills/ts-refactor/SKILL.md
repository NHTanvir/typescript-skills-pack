---
name: ts-refactor
description: Refactor TypeScript safely by changing the type first and using tsc errors as the checklist, keeping exported types and behaviour stable, in small steps with tests green after each. Use for renames, moving modules, changing a function signature or data shape, splitting files, or tightening types across many call sites.
---

# ts-refactor: let the compiler find every call site

## When to use

- Rename, move, split, or change the signature or shape of something used in more than one place.
- Tightening a type (for example `string` to a union, optional to required).
- Not for behaviour changes; those go through `ts-tdd`.

## Read first

- `docs/agents/ts-project.md` for the gates and the baseline error count.
- What is exported publicly (`package.json` `exports`, `index.ts` barrels). Public types are a contract.

## Steps

1. **Start green.** Run tests and typecheck. If they are not at the baseline, stop and fix that first, or tell the user.
2. **Lock behaviour.** If the code you will move has no tests, add characterisation tests that pin current behaviour (even odd behaviour) before changing it.
3. **Change the type first.** Edit the type, interface or signature, then run the typecheck command. The error list *is* your to-do list. Save it: `<typecheck command> > /tmp/tsc-before.txt`.
4. **Work through the list file by file.** Fix each error properly, never with `any`, `as` or `!` (see `ts-strict-types`). Re-run typecheck often; the count should only go down.
5. **Prefer editor-grade tools for renames** (the TypeScript language server rename, or `git grep -n` plus careful edits). Remember that strings, dynamic imports, tests, docs and JSON config are invisible to the compiler: search for the old name with `git grep` after typecheck is clean.
6. **Keep public types stable.** If an exported name or shape must change, keep the old one as a deprecated alias for one release:

   ```ts
   /** @deprecated Use `OrderId`. */
   export type OrderID = OrderId;
   ```

7. **Small steps.** One kind of change per step (rename, then move, then change shape), with tests green between steps. Do not mix a refactor with a behaviour change in the same diff.
8. **Check the public surface did not drift.** For a library, compare the built `.d.ts` before and after (`tsc --declaration --emitDeclarationOnly --outDir /tmp/dts-after`) and read the diff.

## Gates

- Typecheck exits 0 (or no worse than baseline); the error list from step 3 is empty.
- Full test suite passes, with no test assertions changed except imports and names.
- `git grep` finds no leftover uses of the old name.
- Lint passes.

## Stop when

- All gates pass and the public types are unchanged, or the user agreed to each public change.
