export type Port = number & { readonly __brand: "Port" };

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function parsePort(input: unknown): ParseResult<Port> {
  if (typeof input !== "string" || !/^\d+$/.test(input)) {
    return { ok: false, error: "port must be a string of digits" };
  }
  const n = Number(input);
  if (n < 1 || n > 65535) {
    return { ok: false, error: "port must be between 1 and 65535" };
  }
  return { ok: true, value: n as Port };
}

export function firstWord(text: string): string | undefined {
  const words = text.trim().split(/\s+/);
  return words[0] === "" ? undefined : words[0];
}

type Shape = { kind: "circle"; r: number } | { kind: "square"; side: number };

export function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.r ** 2;
    case "square":
      return shape.side ** 2;
    default: {
      const unreachable: never = shape;
      throw new Error(`unknown shape: ${JSON.stringify(unreachable)}`);
    }
  }
}
