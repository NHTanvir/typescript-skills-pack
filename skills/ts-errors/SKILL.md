---
name: ts-errors
description: Handle errors in TypeScript without losing them — narrow unknown in catch, typed error classes or Result unions, Error cause chains, and no floating or swallowed promises. Use when writing try/catch, async code, promise chains or error types, or when reviewing code that might drop a rejection.
---

# ts-errors: no lost failures

## When to use

- Writing `try/catch`, `async` functions, `.then()` chains, event handlers that call async code, or custom error types.
- A bug report says something "failed silently".

## Read first

- `docs/agents/ts-project.md` for gates and the linter (ESLint's `@typescript-eslint/no-floating-promises` or Biome's `noFloatingPromises` catch many of these, if enabled).
- How the repo already models errors: custom `Error` subclasses, a `Result` type, or plain throws. Match it.

## Steps

1. **`catch (err)` is `unknown`.** Narrow before use:

   ```ts
   } catch (err) {
     if (err instanceof NotFoundError) return null;
     throw new Error(`loading order ${id} failed`, { cause: err });
   }
   ```

   Never `catch (e: any)` and never `catch {}` with an empty body. If ignoring an error is truly right, write one line saying why.
2. **Keep the chain.** When rethrowing, wrap with `{ cause: err }` and add what you were doing. Do not replace the original error.
3. **Pick one style per layer:**
   - **Throw** typed errors for unexpected failures. Subclass `Error`, set `name`, add typed fields (`readonly status: number`).
   - **Return a `Result`** for expected failures the caller must handle (validation, not-found): `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E }`. The compiler then forces the caller to check `ok`.
4. **Every promise is awaited, returned, or handled.** No floating promises:
   - `await save(x);` or `return save(x);`
   - Fire-and-forget only on purpose: `void save(x).catch(reportError);`
   - `array.forEach(async ...)` drops rejections. Use `for...of` with `await`, or `await Promise.all(items.map(...))`.
   - Use `Promise.allSettled` when one failure must not cancel the others, then check each result.
5. **Async callbacks into sync APIs** (event emitters, `setTimeout`, React handlers) must catch inside the callback; nobody awaits them.
6. **Test the failure path**: assert the error type and message (`await expect(p).rejects.toThrow(RetryError)` / `assert.rejects`), not only the happy path.

## Gates

- `git diff` has no empty `catch {}`, no `catch (e: any)`, no `.forEach(async`, and no un-awaited call to a function returning a Promise.
- Failure-path tests pass with the project's test command.
- Typecheck and lint pass.

## Stop when

- Every new async call and every new `catch` in the change either handles the error or passes it on with context.
