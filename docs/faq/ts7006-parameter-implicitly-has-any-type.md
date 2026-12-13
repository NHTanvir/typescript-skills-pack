# error TS7006: Parameter 'x' implicitly has an 'any' type.

This is the exact message `tsc` prints (with your parameter name in place of `x`). CI in this repo compiles `test/fixture-ts/broken` and checks that this message still appears.

## What it means

A function parameter has no type annotation and the compiler cannot infer one, so it would be `any`. With `strict` (or `noImplicitAny`) on, that is an error.

## Fix it

Annotate the parameter with its real type:

```ts
export function double(x: number): number {
  return x * 2;
}
```

If you do not know the type:

1. Look at the callers and use the type they pass.
2. If the value comes from outside (JSON, events, a third-party callback), type it `unknown` and narrow it before use. See the `ts-boundaries` skill.

Callbacks passed straight to a typed function (`items.map((item) => ...)`) are inferred, so this error usually means a standalone function or a callback stored in a variable first.

## Do not

- Write `x: any`. It silences this error and every later one.
- Turn off `noImplicitAny`.
