const prices = new Map<string, { amount: number }>();

export function priceOf(sku: string): number {
  return prices.get(sku).amount;
}

export function double(x) {
  return x * 2;
}
