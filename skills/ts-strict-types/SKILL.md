---
name: ts-strict-types
description: Write TypeScript that passes strict mode without any, unsafe as-casts or non-null ! — unknown at the edges, narrowing, satisfies, discriminated unions and exhaustive never checks. Use when writing or fixing TypeScript types, when tempted to use any or as, or when tsc reports TS2532, TS18048, TS7006, TS2322 or TS2345.
---

# ts-strict-types: make the compiler prove it

## When to use

- Writing new TypeScript, or fixing type errors.
- You are about to type `any`, `as SomeType`, `!` or `// @ts-ignore`. Stop and use this skill.

## Read first

- `docs/agents/ts-project.md` for the typecheck command and which strict flags are on.

## Steps

1. **Inputs are `unknown`, not `any`.** JSON, `catch (e)`, event payloads, third-party callbacks: type them `unknown` and narrow. For parsing real external data, use `ts-boundaries`.
2. **Narrow instead of asserting.** Use `typeof`, `in`, `Array.isArray`, `instanceof`, equality on a discriminant, or a type guard `function isX(v: unknown): v is X`. A guard must check every field it promises.
3. **Possibly undefined (TS2532 / TS18048):** handle the missing case where it happens.

   ```ts
   const user = users.get(id);
   if (!user) return { ok: false, error: "not-found" } as const;
   ```

   With `noUncheckedIndexedAccess`, `arr[0]` is `T | undefined`. Prefer `for...of`, `.at()` plus a check, or destructuring with a check. Do not add `!`.
4. **Implicit any (TS7006):** annotate the parameter with the real type. If you do not know it, find the caller and use its type, or `unknown` and narrow.
5. **Model states as discriminated unions**, not optional fields plus booleans:

   ```ts
   type Load = { state: "idle" } | { state: "ok"; data: Item[] } | { state: "error"; error: Error };
   ```

6. **Exhaustive switches**: end every switch over a union with
   `default: { const unreachable: never = value; throw new Error(String(unreachable)); }` so a new member becomes a compile error.
7. **`satisfies` over annotations for config objects**: `const routes = { ... } satisfies Record<string, Route>;` keeps literal types and still checks the shape.
8. **Prefer inference for locals, annotate exports.** Exported functions get explicit parameter and return types so a body change cannot silently change the public type.
9. **When `as` is truly needed** (branded types after validation, test doubles), keep it in one small function next to the check that justifies it. Never `as unknown as T` in app code.
10. Run the typecheck command after each meaningful edit, not only at the end.

## Gates

- Typecheck command exits 0 (or the error count is not above the `ts-recon` baseline).
- `git diff` adds no `any`, `as unknown as`, `!` non-null assertions, `@ts-ignore` or `@ts-nocheck`. A justified `@ts-expect-error` needs a reason on the same line.

## Stop when

- The gates pass. If the only way forward is `any`, stop and explain the blocker to the user instead.
