# Why does my agent's code pass tests but fail `tsc --noEmit`?

Most TypeScript test runners do not type-check. They strip the types and run the JavaScript:

- **vitest** uses esbuild/oxc to transform files.
- **jest** with `@swc/jest` or `babel-jest` strips types. (`ts-jest` can type-check, but many setups turn that off for speed.)
- **bun test**, **tsx** and Node's built-in type stripping also skip type checks.

So a test run proves behaviour, and only `tsc --noEmit` (or your `typecheck` script) proves the types. An agent that only runs tests will report "done" with type errors left behind.

## Fix

- Run `ts-recon` once so the agent knows your typecheck command.
- Every skill in this pack lists typecheck as its own gate. `ts-tdd` and `ts-review` run test, typecheck and lint, in that order.
- Make sure test files are inside your tsconfig `include`, or type tests (`expectTypeOf`, `@ts-expect-error`) are never checked.
- In CI, run the typecheck as its own step.

The opposite case, code that passes `tsc` but fails at runtime, usually means a type is lying: an `as` cast, `any`, or unvalidated JSON. See the `ts-debug` and `ts-boundaries` skills.
