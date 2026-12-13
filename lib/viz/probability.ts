/**
 * What the visuals of Probability show, worked out here so the components
 * only draw it, and checked against Python in tests/unit/viz-probability.test.ts:
 * events on two dice and the terms of inclusion–exclusion, the mass
 * functions and CDFs of the discrete families, means and spreads, densities
 * and their areas, joint tables and what conditioning does to them,
 * mixtures split by the law of total variance, convolutions, running means
 * from a seeded generator, sums tending to the normal, the ellipses and
 * conditionals of a bivariate normal, a Markov chain stepped forward, and
 * Monte Carlo darts with their error.
 */

/** A number for a readout, to `places` decimal places, with trailing zeros dropped and a real minus sign. */
export function show(x: number, places = 3): string {
  const r = Number(x.toFixed(places));
  const v = Object.is(r, -0) ? 0 : r;
  return String(v).replace("-", "−");
}

/** p/q in lowest terms, for a readout: 5/36, 1, 0. */
export function ratio(p: number, q: number): string {
  const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
  const d = g(p, q) || 1;
  return q / d === 1 ? String(p / d) : `${p / d}/${q / d}`;
}

/* Events on two dice, and inclusion–exclusion. */

/** An event on a throw of two dice (a, b): its words, its test, and the same test in Python. */
export type DiceEvent = { words: string; holds: (a: number, b: number) => boolean; python: string };

export const DICE_EVENTS: Record<string, DiceEvent> = {
  "First is 6": { words: "the first die shows 6", holds: (a) => a === 6, python: "a == 6" },
  "A double": { words: "the dice show a double", holds: (a, b) => a === b, python: "a == b" },
  "Total ≥ 9": { words: "the total is at least 9", holds: (a, b) => a + b >= 9, python: "a + b >= 9" },
  "Total is even": { words: "the total is even", holds: (a, b) => (a + b) % 2 === 0, python: "(a + b) % 2 == 0" },
  "A 6 shows": { words: "at least one die shows 6", holds: (a, b) => a === 6 || b === 6, python: "a == 6 or b == 6" },
  "Second ≤ 2": { words: "the second die shows at most 2", holds: (_, b) => b <= 2, python: "b <= 2" },
  "Differ by 1": { words: "the dice differ by 1", holds: (a, b) => Math.abs(a - b) === 1, python: "abs(a - b) == 1" },
};
export const DICE_EVENT_NAMES = Object.keys(DICE_EVENTS);

/** The 36 throws of two dice, in reading order: a along, b down. */
export const THROWS: [number, number][] = Array.from({ length: 36 }, (_, k) => [(k % 6) + 1, Math.floor(k / 6) + 1]);

/**
 * Three events on two dice, the throws in each, and the terms of
 * inclusion–exclusion: the singles, the pairs and the triple, counted out of
 * 36, with the union counted directly and the union bound beside it.
 */
export function inclusionExclusion(names: readonly [string, string, string]) {
  const events = names.map((n) => DICE_EVENTS[n]);
  const cells = THROWS.map(([a, b]) => ({ a, b, inside: events.map((e) => e.holds(a, b)) }));
  const count = (test: (inside: boolean[]) => boolean) => cells.filter((c) => test(c.inside)).length;
  const singles = [0, 1, 2].map((i) => count((s) => s[i]));
  const pairs = [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map(([i, j]) => count((s) => s[i] && s[j]));
  const triple = count((s) => s[0] && s[1] && s[2]);
  const union = count((s) => s.some(Boolean));
  const sumSingles = singles.reduce((t, x) => t + x, 0);
  const sumPairs = pairs.reduce((t, x) => t + x, 0);
  return {
    cells,
    singles,
    pairs,
    triple,
    union,
    /** The alternating sum, which equals the union. */
    alternating: sumSingles - sumPairs + triple,
    /** The union bound: the singles added, which may pass 36. */
    bound: sumSingles,
    sumSingles,
    sumPairs,
  };
}
