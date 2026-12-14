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

/* Estimating the number of faces of a die. */

export const FACE_ESTIMATORS = ["Largest", "2 × mean − 1", "(n + 1)/n × largest"] as const;
export type FaceEstimator = (typeof FACE_ESTIMATORS)[number];
export const FACE_COUNTS = [6, 10, 20] as const;

/** The law of the total of n throws of a fair die with `faces` faces: the chance of each total from n to n × faces. */
function totalLaw(faces: number, n: number): number[] {
  let law = [1];
  for (let k = 0; k < n; k++) {
    const next = new Array<number>(law.length + faces - 1).fill(0);
    law.forEach((p, i) => {
      for (let f = 0; f < faces; f++) next[i + f] += p / faces;
    });
    law = next;
  }
  return law;
}

/**
 * The exact sampling distribution of an estimate of the number of faces N
 * of a fair die from n throws: the largest throw, twice the mean less 1, or
 * the largest stretched by (n + 1)/n. Each value with its chance, and the
 * estimate's mean, bias, standard error and mean squared error.
 */
export function facesEstimate(estimator: FaceEstimator, faces: number, n: number) {
  let values: { x: number; p: number }[];
  if (estimator === "2 × mean − 1") {
    values = totalLaw(faces, n).map((p, i) => ({ x: (2 * (n + i)) / n - 1, p }));
  } else {
    const stretch = estimator === "Largest" ? 1 : (n + 1) / n;
    values = Array.from({ length: faces }, (_, i) => {
      const k = i + 1;
      return { x: stretch * k, p: (k / faces) ** n - ((k - 1) / faces) ** n };
    });
  }
  const mean = values.reduce((t, { x, p }) => t + x * p, 0);
  const variance = values.reduce((t, { x, p }) => t + (x - mean) ** 2 * p, 0);
  const bias = mean - faces;
  return { values, mean, bias, se: Math.sqrt(variance), mse: variance + bias * bias };
}
