// Formal guardrail: money is whole cents and cent arithmetic never drifts.
// MONEY_MODULE lets the seeded-violation run point this proof at a deliberately broken copy.
import { describe, expect, it } from "vitest";

const target = process.env.MONEY_MODULE ?? "@/lib/money";
const money = (await import(/* @vite-ignore */ target)) as {
  plainAmount: (cents: number) => string;
  sumCents: (amounts: readonly number[]) => number;
};

// Deterministic generator so a failure reproduces exactly.
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const int = (next: () => number, lo: number, hi: number): number => lo + Math.floor(next() * (hi - lo + 1));

describe("money invariants", () => {
  it("plainAmount round-trips every integer cent amount", () => {
    const next = rng(42);
    const samples = [0, 1, 9, 10, 99, 100, 101, 999, 1000, -1, -99, -100, -101];
    for (let i = 0; i < 2000; i += 1) samples.push(int(next, -10_000_000, 10_000_000));
    for (const cents of samples) {
      const text = money.plainAmount(cents);
      expect(text).toMatch(/^-?\d+\.\d{2}$/);
      const [whole, frac] = text.replace("-", "").split(".");
      const back = (Number(whole) * 100 + Number(frac)) * (cents < 0 ? -1 : 1);
      expect(back === 0 ? 0 : back).toBe(cents === 0 ? 0 : cents);
    }
  });

  it("sumCents is exact, order independent and splits across any partition", () => {
    const next = rng(7);
    for (let i = 0; i < 500; i += 1) {
      const amounts = Array.from({ length: int(next, 0, 30) }, () => int(next, -1_000_000, 1_000_000));
      const total = money.sumCents(amounts);
      expect(Number.isInteger(total)).toBe(true);
      expect(money.sumCents([...amounts].reverse())).toBe(total);
      const cut = int(next, 0, amounts.length);
      expect(money.sumCents(amounts.slice(0, cut)) + money.sumCents(amounts.slice(cut))).toBe(total);
    }
  });

  it("rejects amounts that are not whole cents", () => {
    for (const bad of [0.5, 12.34, -0.01, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => money.plainAmount(bad)).toThrow();
    }
  });
});
