import { describe, expect, expectTypeOf, it } from "vitest";
import { area, firstWord, parsePort, type ParseResult, type Port } from "./parse.js";

describe("parsePort", () => {
  it("accepts a valid port", () => {
    expect(parsePort("8080")).toEqual({ ok: true, value: 8080 });
  });

  it("rejects non-strings and out-of-range values", () => {
    expect(parsePort(8080).ok).toBe(false);
    expect(parsePort("70000").ok).toBe(false);
  });

  it("returns a discriminated union", () => {
    expectTypeOf(parsePort).returns.toEqualTypeOf<ParseResult<Port>>();
    // @ts-expect-error a plain number is not a Port
    const p: Port = 80;
    void p;
  });
});

describe("firstWord", () => {
  it("returns undefined for blank input", () => {
    expect(firstWord("   ")).toBeUndefined();
    expectTypeOf(firstWord).returns.toEqualTypeOf<string | undefined>();
  });
});

describe("area", () => {
  it("handles every shape", () => {
    expect(area({ kind: "square", side: 3 })).toBe(9);
  });
});
