/**
 * What the visuals of Mathematics 2, Single-variable calculus, show, worked
 * out here so that the tests can hold each number against Python's own
 * floating point (tests/unit/viz-calculus.test.ts): the δ an ε calls for,
 * secant slopes closing in on a derivative, Newton's steps, gradient
 * descent's steps, and sums of rectangles under a curve.
 */

/** A number for a readout: rounded to `places` decimals, without trailing zeros, with a true minus sign. */
export function fixed(x: number, places = 3): string {
  const r = Number(x.toFixed(places));
  return (Object.is(r, -0) ? 0 : r).toString().replace("-", "−");
}

/** The root of an increasing or decreasing f between lo and hi, where f changes sign, by bisection. */
export function bisect(f: (x: number) => number, lo: number, hi: number, steps = 80): number {
  const low = f(lo) < 0;
  for (let k = 0; k < steps; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0 === low) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------------------------------------------------------------------------
// An ε band and a δ window

export type LimitName =
  "2x + 1 as x → 1" | "x² as x → 2" | "(x² − 4)/(x − 2) as x → 2" | "sin x / x as x → 0" | "|x| / x as x → 0";

type LimitCase = {
  f: (x: number) => number | null;
  /** The same function in Python, of x. */
  python: string;
  a: number;
  /** The limit, or null when there is none. */
  limit: number | null;
  /** The largest δ that keeps f within ε of the limit, for 0 < |x − a| < δ; null when no δ does. */
  delta: (eps: number) => number | null;
  /** Why δ is what it is, in words. */
  why: (eps: number) => string;
};

const sinc = (x: number) => (x === 0 ? null : Math.sin(x) / x);

export const LIMIT_CASES: Record<LimitName, LimitCase> = {
  "2x + 1 as x → 1": {
    f: (x) => 2 * x + 1,
    python: "2 * x + 1",
    a: 1,
    limit: 3,
    delta: (eps) => eps / 2,
    why: (eps) => `|(2x + 1) − 3| = 2|x − 1|, which is below ${fixed(eps)} exactly when |x − 1| < ${fixed(eps / 2)}.`,
  },
  "x² as x → 2": {
    f: (x) => x * x,
    python: "x * x",
    a: 2,
    limit: 4,
    delta: (eps) => Math.sqrt(4 + eps) - 2,
    why: (eps) =>
      `x² is within ${fixed(eps)} of 4 for x between √${fixed(4 - eps)} and √${fixed(4 + eps)}. The curve is steeper to the right of 2, so the window is narrower there: δ = √${fixed(4 + eps)} − 2.`,
  },
  "(x² − 4)/(x − 2) as x → 2": {
    f: (x) => (x === 2 ? null : (x * x - 4) / (x - 2)),
    python: "(x * x - 4) / (x - 2)",
    a: 2,
    limit: 4,
    delta: (eps) => eps,
    why: (eps) =>
      `Away from 2 the function is x + 2, so it is within ${fixed(eps)} of 4 exactly when |x − 2| < ${fixed(eps)}. It has no value at 2 itself, which the definition never asks for.`,
  },
  "sin x / x as x → 0": {
    f: sinc,
    python: "math.sin(x) / x",
    a: 0,
    limit: 1,
    delta: (eps) => bisect((x) => Math.sin(x) / x - (1 - eps), 1e-9, Math.PI),
    why: (eps) =>
      `sin x / x is below 1 on both sides of 0 and falls as x moves away, reaching 1 − ${fixed(eps)} at x = ±${fixed(LIMIT_CASES["sin x / x as x → 0"].delta(eps)!)}.`,
  },
  "|x| / x as x → 0": {
    f: (x) => (x === 0 ? null : Math.abs(x) / x),
    python: "abs(x) / x",
    a: 0,
    limit: null,
    delta: () => null,
    why: () =>
      "Just right of 0 the value is 1, and just left of it −1. A band of half-width ε round any L holds both only if ε is more than 1, so for these ε no L and no δ will do: there is no limit.",
  },
};

export const LIMIT_NAMES = Object.keys(LIMIT_CASES) as LimitName[];
export const EPSILONS = [1, 0.5, 0.2, 0.1, 0.05] as const;
