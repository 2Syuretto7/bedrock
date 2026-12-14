/**
 * What the visuals of Statistics show, worked out here so the components
 * only draw it, and checked against Python in tests/unit/viz-statistics.test.ts:
 * a data set's mean, median, quartiles and spread as one value moves, the
 * exact sampling distributions of three estimates of a die's faces, a
 * likelihood and its curvature, Wald intervals and how often they cover,
 * a test's power, a permutation test counted out in full, a least-squares
 * line with its standard error, a Beta prior updated by coin tosses, and
 * Simpson's paradox in a two-by-two table.
 */
import { show } from "@/lib/viz/probability";

export { show };

/* Describing data. */

/** Data sets whose last value a slider moves: the others, the slider's range and step, and what the values are. */
export const SUMMARY_SETS = {
  "Sign-ups a day": { values: [12, 15, 9, 14, 11, 13, 10], low: 0, high: 120, step: 1, start: 16 },
  "Exam marks": { values: [41, 55, 62, 48, 70, 66, 59, 52], low: 0, high: 100, step: 1, start: 57 },
  "Response times (ms)": { values: [120, 135, 128, 142, 131, 125, 138], low: 100, high: 1000, step: 10, start: 130 },
} as const;
export type SummarySet = keyof typeof SUMMARY_SETS;
export const SUMMARY_NAMES = Object.keys(SUMMARY_SETS) as SummarySet[];

/** The q-quantile of sorted values: position (n − 1)q counted from 0, between neighbours, as numpy takes it. */
export function quantileSorted(s: readonly number[], q: number): number {
  const h = (s.length - 1) * q;
  const i = Math.floor(h);
  const f = h - i;
  return i + 1 >= s.length ? s[i] : s[i] + f * (s[i + 1] - s[i]);
}

/**
 * A data set with its last value set to `last`: the values sorted, the
 * mean, the median and quartiles, the interquartile range and its fences,
 * the points beyond them, and the standard deviation dividing by n.
 */
export function dataSummary(name: SummarySet, last: number) {
  const xs = [...SUMMARY_SETS[name].values, last];
  const sorted = [...xs].sort((a, b) => a - b);
  const n = xs.length;
  const mean = xs.reduce((t, x) => t + x, 0) / n;
  const variance = xs.reduce((t, x) => t + (x - mean) ** 2, 0) / n;
  const [q1, median, q3] = [0.25, 0.5, 0.75].map((q) => quantileSorted(sorted, q));
  const iqr = q3 - q1;
  const fences: [number, number] = [q1 - 1.5 * iqr, q3 + 1.5 * iqr];
  const outliers = sorted.filter((x) => x < fences[0] || x > fences[1]);
  return { xs, sorted, n, mean, median, q1, q3, iqr, fences, outliers, sd: Math.sqrt(variance) };
}
