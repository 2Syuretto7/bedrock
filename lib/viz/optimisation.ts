/**
 * What the visuals of Optimisation show, worked out here so the components
 * only draw it, and checked against Python in tests/unit/viz-optimisation.test.ts:
 * chords of convex and other functions, the error of gradient descent on a
 * log scale, momentum's and Nesterov's paths down a valley, the exact mean
 * squared error of noisy descent under a schedule, adaptive steps on badly
 * scaled coordinates, Newton's and BFGS's steps, a Lagrangian and its dual,
 * how L2 and L1 penalties shrink coefficients, and the landscape of a
 * network with two weights.
 */
import { show, showVec, type Point } from "@/lib/viz/multivariable";

export { show, showVec };
export type { Point };

/* Chords. */

export const CHORD_FUNCTIONS = {
  "½x²": { f: (x: number) => (x * x) / 2, convex: true },
  "|x|": { f: (x: number) => Math.abs(x), convex: true },
  "e⁻ˣ": { f: (x: number) => Math.exp(-x), convex: true },
  "x⁴/16 − x²/2": { f: (x: number) => x ** 4 / 16 - (x * x) / 2, convex: false },
  "2 sin x": { f: (x: number) => 2 * Math.sin(x), convex: false },
} as const;
export type ChordFunction = keyof typeof CHORD_FUNCTIONS;
export const CHORD_NAMES = Object.keys(CHORD_FUNCTIONS) as ChordFunction[];

/**
 * The chord of a function from x = a to x = b, at the point ta + (1 − t)b:
 * the point, the graph's height and the chord's there, how far the chord is
 * above the graph, and the least that gap is anywhere on the chord, over a
 * hundred even steps, so a chord that dips below the graph is found.
 */
export function chordAt(name: ChordFunction, a: number, b: number, t: number) {
  const { f, convex } = CHORD_FUNCTIONS[name];
  const gapAt = (s: number) => s * f(a) + (1 - s) * f(b) - f(s * a + (1 - s) * b);
  const x = t * a + (1 - t) * b;
  const least = Math.min(...Array.from({ length: 101 }, (_, i) => gapAt(i / 100)));
  return { x, graph: f(x), chord: t * f(a) + (1 - t) * f(b), gap: gapAt(t), least, dips: least < -1e-9, convex };
}

/* Gradient descent's error on a log scale. */

/**
 * Functions to descend at η = 1/L, by name: ½(x²/κ + y²) from (1, 1),
 * whose constants are L = 1 and μ = 1/κ, and x⁴ from 1, which is convex
 * and 12-smooth on [−1, 1], where descent stays, but not strongly convex.
 */
export const RATE_FUNCTIONS = {
  "κ = 2": { kappa: 2 },
  "κ = 10": { kappa: 10 },
  "κ = 50": { kappa: 50 },
  "x⁴": { kappa: null },
} as const;
export type RateFunction = keyof typeof RATE_FUNCTIONS;
export const RATE_NAMES = Object.keys(RATE_FUNCTIONS) as RateFunction[];
export const RATE_STEPS = 100;

/** The error after each of 0 to 100 steps, as a share of the first error, found by descending. */
export function rateErrors(name: RateFunction): number[] {
  const { kappa } = RATE_FUNCTIONS[name];
  const errors: number[] = [];
  let [x, y] = [1, 1];
  const f = () => (kappa === null ? x ** 4 : (x * x) / kappa / 2 + (y * y) / 2);
  const first = f();
  for (let k = 0; k <= RATE_STEPS; k++) {
    errors.push(f() / first);
    if (kappa === null) x -= (4 * x ** 3) / 12;
    else [x, y] = [x - x / kappa, y - y];
  }
  return errors;
}

/** What the theorems promise after k steps, as a share of the first error: (1 − 1/κ)ᵏ, or LD²/(2k) = 6/k for x⁴, which says nothing until it is below 1. */
export function rateBound(name: RateFunction, k: number): number {
  const { kappa } = RATE_FUNCTIONS[name];
  return kappa === null ? Math.min(1, 6 / k) : (1 - 1 / kappa) ** k;
}
