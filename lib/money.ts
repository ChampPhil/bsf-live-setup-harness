/**
 * Format an amount in cents for display. Money is always integer cents.
 *
 * cents: the amount.
 * currency: ISO code, lower or upper case.
 */
export function formatMoney(cents: number, currency = "usd"): string {
  if (!Number.isInteger(cents)) throw new Error(`amount must be integer cents, got ${cents}`);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

/** An amount in cents as plain decimal text, such as "12.50", for exports. Integer arithmetic only. */
export function plainAmount(cents: number): string {
  if (!Number.isInteger(cents)) throw new Error(`amount must be integer cents, got ${cents}`);
  const abs = Math.abs(cents);
  return `${cents < 0 ? "-" : ""}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Sum amounts in cents without floating point drift.
 *
 * amounts: integer cents.
 */
export function sumCents(amounts: readonly number[]): number {
  return amounts.reduce((total, n) => total + n, 0);
}
