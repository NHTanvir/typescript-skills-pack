---
name: ts-boundaries
description: Validate untrusted data at the edges of a TypeScript app — env vars, HTTP bodies, JSON files, localStorage, message queues, third-party responses — with the repo's schema library (zod, valibot, arktype, typebox) or hand-written type guards, so the rest of the code can trust its types. Use when code reads external input or uses JSON.parse, fetch().json() or process.env.
---

# ts-boundaries: parse once at the edge, trust inside

## When to use

- New or changed code calls `JSON.parse`, `response.json()`, reads `process.env`, `req.body`, `req.query`, `localStorage`, files, CLI args or queue messages.
- You see `as SomeType` right after one of those calls. That cast is a lie the compiler cannot catch.

## Read first

- `docs/agents/ts-project.md`: the `Schema library` line tells you what to use.
- How the repo already validates input (search for `z.object`, `v.object`, `type(`, `Type.Object`, or `function is`). Follow that pattern.

## Steps

1. **Find the boundary.** It is the first line where data enters from outside the type system. Validation goes there, once, not scattered through the code.
2. **Type the raw value as `unknown`**: `const raw: unknown = await res.json();`.
3. **Parse with the repo's schema library** if it has one, and derive the type from the schema so they cannot drift:

   ```ts
   const Config = z.object({ port: z.coerce.number().int().min(1).max(65535), dbUrl: z.string().url() });
   export type Config = z.infer<typeof Config>;
   ```

   Do **not** add a schema library to a repo that has none just for this. Write a type guard or a parse function instead:

   ```ts
   function parseUser(v: unknown): User | null {
     if (typeof v !== "object" || v === null) return null;
     const { id, email } = v as Record<string, unknown>;
     return typeof id === "string" && typeof email === "string" ? { id, email } : null;
   }
   ```

4. **Decide the failure behaviour explicitly**: env/config at startup fails fast with a message naming the bad key; request bodies return 400 with the validation issues; optional caches fall back to defaults. Never silently continue with half-valid data.
5. **Env vars**: parse all of them in one module at startup and export the typed result. Other modules import that object, never `process.env` directly.
6. **Do not over-validate inside.** Once data is parsed, internal functions take the precise type, not `unknown`.
7. Add tests for the boundary: one valid input, one invalid input per rule that matters, and the error message shape.

## Gates

- No `as` cast directly on `JSON.parse`, `.json()`, `process.env` or request data in the diff.
- Boundary tests pass with the project's test command.
- Typecheck command exits 0; lint passes.

## Stop when

- Every new external input in the change goes through one parse step with a tested failure path.
