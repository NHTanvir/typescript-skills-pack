# error TS2532: Object is possibly 'undefined'.

This is the exact message `tsc` prints. CI in this repo compiles `test/fixture-ts/broken` and checks that this message still appears, so the text here matches real compiler output.

## What it means

You used a value (`.amount`, a call, an index) that the compiler knows can be `undefined`. Typical sources:

- `map.get(key)` returns `V | undefined`.
- `array[i]` returns `T | undefined` when `noUncheckedIndexedAccess` is on.
- `array.find(...)` returns `T | undefined`.
- An optional property `obj.child?` or parameter.

When the expression is a plain variable name, newer TypeScript versions print `TS18048: 'x' is possibly 'undefined'.` instead. The fix is the same.

## Fix it

Handle the missing case where it happens:

```ts
const price = prices.get(sku);
if (price === undefined) {
  throw new Error(`unknown sku ${sku}`);
}
return price.amount;
```

Other good options: return a default (`prices.get(sku)?.amount ?? 0`) when a default is truly correct, or change the type so the value cannot be missing.

## Do not

- Add `!` (`prices.get(sku)!.amount`). It hides the bug and crashes at runtime instead.
- Cast with `as`.
- Turn off `strict` or `noUncheckedIndexedAccess`.

The `ts-strict-types` and `ts-debug` skills teach an agent these rules.
