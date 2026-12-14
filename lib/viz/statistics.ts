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
import { normalCdf, normalQuantile, show } from "@/lib/viz/probability";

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

/* Maximum likelihood. */

/**
 * Three models with ten observations each: whether each of ten tosses came
 * up heads, ten waiting times in minutes, and ten counts. Forty observations
 * are the same ten four times over, so the estimate stays where it is and
 * only the curvature changes.
 */
export const LIKELIHOOD_MODELS = {
  "Coin tosses": {
    data: [1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
    parameter: "p",
    low: 0.02,
    high: 0.98,
    step: 0.01,
    start: 0.5,
  },
  "Waiting times": {
    data: [0.4, 3.1, 1.2, 0.7, 2.6, 5.0, 1.8, 0.9, 2.9, 1.4],
    parameter: "λ",
    low: 0.05,
    high: 1.5,
    step: 0.01,
    start: 1,
  },
  Counts: {
    data: [2, 4, 3, 1, 5, 3, 2, 4, 3, 3],
    parameter: "λ",
    low: 0.5,
    high: 7,
    step: 0.05,
    start: 2,
  },
} as const;
export type LikelihoodModel = keyof typeof LIKELIHOOD_MODELS;
export const LIKELIHOOD_NAMES = Object.keys(LIKELIHOOD_MODELS) as LikelihoodModel[];
export const LIKELIHOOD_SIZES = [10, 40] as const;

/** The data of a model at a size: its ten observations, repeated to make forty. */
export function likelihoodData(model: LikelihoodModel, size: number): number[] {
  const ten = LIKELIHOOD_MODELS[model].data;
  return Array.from({ length: size }, (_, i) => ten[i % ten.length]);
}

/** log k!, for the counts' log-likelihood. */
const logFactorial = (k: number) => {
  let t = 0;
  for (let i = 2; i <= k; i++) t += Math.log(i);
  return t;
};

/** The log-likelihood of θ: the sum of the log chance or log density of each observation. */
export function logLikelihood(model: LikelihoodModel, size: number, theta: number): number {
  return likelihoodData(model, size).reduce((t, x) => {
    if (model === "Coin tosses") return t + Math.log(x === 1 ? theta : 1 - theta);
    if (model === "Waiting times") return t + Math.log(theta) - theta * x;
    return t + x * Math.log(theta) - theta - logFactorial(x);
  }, 0);
}

/**
 * The likelihood at θ against its peak: the maximum likelihood estimate in
 * closed form (the proportion of heads, one over the mean waiting time, the
 * mean count), the log-likelihood at θ less its value at the peak, the
 * likelihood ratio, the observed information (minus the second derivative
 * at the peak) and the standard error it gives, and the quadratic that
 * matches the curve's peak and curvature.
 */
export function likelihoodAt(model: LikelihoodModel, size: number, theta: number) {
  const xs = likelihoodData(model, size);
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const mle = model === "Waiting times" ? 1 / mean : mean;
  const peak = logLikelihood(model, size, mle);
  const relative = logLikelihood(model, size, theta) - peak;
  // −ℓ''(θ̂): n/(p(1 − p)) for the coin, n/λ² for waiting times, Σx/λ² = n/λ for counts.
  const information =
    model === "Coin tosses" ? n / (mle * (1 - mle)) : model === "Waiting times" ? n / mle ** 2 : n / mle;
  return {
    n,
    mle,
    relative,
    ratio: Math.exp(relative),
    information,
    se: 1 / Math.sqrt(information),
    quadratic: (-information * (theta - mle) ** 2) / 2,
  };
}

/* Confidence intervals. */

export const WALD_SIZES = [10, 40, 200] as const;
export const WALD_LEVELS = ["90%", "95%", "99%"] as const;
export type WaldLevel = (typeof WALD_LEVELS)[number];
/** The two-sided normal quantile each level uses, as a lesson quotes it. */
export const WALD_Z: Record<WaldLevel, number> = { "90%": 1.645, "95%": 1.96, "99%": 2.576 };
/** How many samples the visual draws at once. */
export const WALD_RUNS = 40;

/** The Wald interval p̂ ± z√(p̂(1 − p̂)/n) from k heads in n tosses. */
export function waldInterval(k: number, n: number, z: number): [number, number] {
  const p = k / n;
  const half = z * Math.sqrt((p * (1 - p)) / n);
  return [p - half, p + half];
}

/** The binomial chances of 0 to n heads, worked out in logs so that none underflows before it is needed. */
function binomialChances(n: number, p: number): number[] {
  const logs = [n * Math.log(1 - p)];
  for (let k = 0; k < n; k++) logs.push(logs[k] + Math.log((n - k) / (k + 1)) + Math.log(p / (1 - p)));
  return logs.map(Math.exp);
}

/** The exact chance that the Wald interval from n tosses covers the true p: the binomial chance of every k whose interval does. */
export function waldCoverage(p: number, n: number, z: number): number {
  return binomialChances(n, p).reduce((t, q, k) => {
    const [lo, hi] = waldInterval(k, n, z);
    return lo <= p && p <= hi ? t + q : t;
  }, 0);
}

/**
 * WALD_RUNS samples of n tosses with chance p of heads, drawn with the
 * Park–Miller generator from a fixed seed, so the same settings always
 * draw the same samples, and each sample's Wald interval and whether it
 * covers p.
 */
export function waldRuns(p: number, n: number, z: number) {
  let state = 20_240_607;
  const uniform = () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
  return Array.from({ length: WALD_RUNS }, () => {
    let k = 0;
    for (let i = 0; i < n; i++) if (uniform() < p) k++;
    const [lo, hi] = waldInterval(k, n, z);
    return { k, lo, hi, covers: lo <= p && p <= hi };
  });
}

/* Hypothesis tests and power. */

export const POWER_SIZES = [10, 25, 100] as const;
export const POWER_LEVELS = ["0.1", "0.05", "0.01"] as const;
export type PowerLevel = (typeof POWER_LEVELS)[number];

/** The normal density with mean m and standard deviation s at x. */
const normalDensity = (x: number, m: number, s: number) =>
  Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));

/**
 * A one-sided z-test of H₀: μ = 0 against μ > 0 from n draws with σ = 1, at
 * level α, when the true mean is δ: the sample mean above which it rejects,
 * the chance of rejecting under H₀ (α) and under the truth (the power), and
 * the densities of the sample mean under each, for drawing.
 */
export function powerAt(delta: number, n: number, level: PowerLevel) {
  const alpha = Number(level);
  const se = 1 / Math.sqrt(n);
  const critical = normalQuantile(1 - alpha) * se;
  const power = 1 - normalCdf((critical - delta) / se);
  return {
    se,
    critical,
    alpha: 1 - normalCdf(critical / se),
    power,
    beta: 1 - power,
    null: (x: number) => normalDensity(x, 0, se),
    truth: (x: number) => normalDensity(x, delta, se),
  };
}

/* Comparing groups. */

/** Two small groups each, and the range a slider shifts group B by. */
export const PERMUTATION_SETS = {
  "Page load (ms)": {
    a: [212, 198, 225, 205, 230],
    b: [190, 185, 201, 178, 195],
    low: -40,
    high: 40,
    step: 2,
    start: 0,
  },
  "Model scores": { a: [71, 74, 69, 77, 73, 75], b: [68, 72, 66, 70, 71, 67], low: -10, high: 10, step: 0.5, start: 0 },
} as const;
export type PermutationSet = keyof typeof PERMUTATION_SETS;
export const PERMUTATION_NAMES = Object.keys(PERMUTATION_SETS) as PermutationSet[];

/** Every way to choose k of the indices 0 to n − 1, in lexicographic order. */
function subsets(n: number, k: number): number[][] {
  const out: number[][] = [];
  const pick = (from: number, chosen: number[]) => {
    if (chosen.length === k) {
      out.push(chosen);
      return;
    }
    for (let i = from; i <= n - (k - chosen.length); i++) pick(i + 1, [...chosen, i]);
  };
  pick(0, []);
  return out;
}

/**
 * The permutation test of group A against group B, with B shifted by
 * `shift`: the observed difference of means, A less B, and the difference
 * for every way of splitting the pooled values into groups of the same
 * sizes, with the one- and two-sided p-values, the share of splits at least
 * as extreme. A tiny tolerance keeps the observed split itself counted.
 */
export function permutationTest(name: PermutationSet, shift: number) {
  const { a, b: raw } = PERMUTATION_SETS[name];
  const b = raw.map((x) => x + shift);
  const pooled = [...a, ...b];
  const total = pooled.reduce((s, x) => s + x, 0);
  const [na, nb] = [a.length, b.length];
  const diff = (sumA: number) => sumA / na - (total - sumA) / nb;
  const observed = diff(a.reduce((s, x) => s + x, 0));
  const diffs = subsets(pooled.length, na).map((idx) => diff(idx.reduce((s, i) => s + pooled[i], 0)));
  const eps = 1e-9;
  const upper = diffs.filter((d) => d >= observed - eps).length;
  const both = diffs.filter((d) => Math.abs(d) >= Math.abs(observed) - eps).length;
  return { a, b, observed, diffs, count: diffs.length, upper, both, p: upper / diffs.length, p2: both / diffs.length };
}

/* Regression. */

/** Data sets whose last point a slider moves up and down. */
export const REGRESSION_SETS = {
  "Study hours and marks": {
    x: [1, 2, 3, 4, 5, 6, 7, 8],
    y: [52, 55, 61, 58, 67, 70, 68],
    low: 30,
    high: 100,
    step: 1,
    start: 76,
  },
  "Model size and loss": {
    x: [1, 2, 3, 4, 5, 6],
    y: [3.9, 3.6, 3.4, 3.0, 2.9],
    low: 1,
    high: 5,
    step: 0.05,
    start: 2.6,
  },
} as const;
export type RegressionSet = keyof typeof REGRESSION_SETS;
export const REGRESSION_NAMES = Object.keys(REGRESSION_SETS) as RegressionSet[];

/**
 * The least-squares line through a data set with its last y set to `last`:
 * the slope and intercept, fitted values and residuals, R², the residual
 * standard deviation s (dividing by n − 2), the slope's standard error
 * s/√Sxx and its t statistic for a slope of 0.
 */
export function regressionFit(name: RegressionSet, last: number) {
  const { x } = REGRESSION_SETS[name];
  const y = [...REGRESSION_SETS[name].y, last];
  const n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n;
  const my = y.reduce((a, b) => a + b, 0) / n;
  const sxx = x.reduce((t, xi) => t + (xi - mx) ** 2, 0);
  const sxy = x.reduce((t, xi, i) => t + (xi - mx) * (y[i] - my), 0);
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const fitted = x.map((xi) => intercept + slope * xi);
  const residuals = y.map((yi, i) => yi - fitted[i]);
  const sse = residuals.reduce((t, e) => t + e * e, 0);
  const sst = y.reduce((t, yi) => t + (yi - my) ** 2, 0);
  const s = Math.sqrt(sse / (n - 2));
  const se = s / Math.sqrt(sxx);
  return { x, y, slope, intercept, fitted, residuals, r2: 1 - sse / sst, s, se, t: slope / se };
}

/* Bayesian inference. */

/** Beta priors for a coin's chance of heads, by what they express. */
export const BETA_PRIORS = {
  "Flat, Beta(1, 1)": [1, 1],
  "Gentle, Beta(2, 2)": [2, 2],
  "Confident, Beta(20, 20)": [20, 20],
  "Sceptical, Beta(2, 8)": [2, 8],
} as const;
export type BetaPrior = keyof typeof BETA_PRIORS;
export const BETA_PRIOR_NAMES = Object.keys(BETA_PRIORS) as BetaPrior[];
export const BETA_SIZES = [10, 40] as const;

/** log Γ(k) for a whole number k ≥ 1: log (k − 1)!. */
const logGammaWhole = (k: number) => {
  let t = 0;
  for (let i = 2; i < k; i++) t += Math.log(i);
  return t;
};

/** The density of Beta(a, b) at p, for whole numbers a, b ≥ 1. */
export function betaDensity(a: number, b: number, p: number): number {
  if (p <= 0 || p >= 1)
    return (p <= 0 && a === 1) || (p >= 1 && b === 1)
      ? Math.exp(logGammaWhole(a + b) - logGammaWhole(a) - logGammaWhole(b))
      : 0;
  return Math.exp(
    logGammaWhole(a + b) - logGammaWhole(a) - logGammaWhole(b) + (a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p),
  );
}

/** The CDF of Beta(a, b) at x for whole numbers: the chance that a binomial(a + b − 1, x) count is at least a. */
export function betaCdf(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const m = a + b - 1;
  let total = 0;
  for (let j = a; j <= m; j++) {
    total += Math.exp(
      logGammaWhole(m + 1) -
        logGammaWhole(j + 1) -
        logGammaWhole(m - j + 1) +
        j * Math.log(x) +
        (m - j) * Math.log(1 - x),
    );
  }
  return total;
}

/** The q-quantile of Beta(a, b), by bisection on its CDF. */
export function betaQuantile(a: number, b: number, q: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (betaCdf(a, b, mid) < q) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * A Beta prior updated by k heads in n tosses: the posterior Beta(a + k,
 * b + n − k), its mean and mode (the MAP estimate), the 95 per cent
 * equal-tailed credible interval, and the maximum likelihood estimate k/n
 * to compare with.
 */
export function betaPosterior(prior: BetaPrior, n: number, k: number) {
  const [a0, b0] = BETA_PRIORS[prior];
  const [a, b] = [a0 + k, b0 + n - k];
  return {
    prior: [a0, b0] as const,
    posterior: [a, b] as const,
    mean: a / (a + b),
    map: a > 1 || b > 1 ? (a - 1) / (a + b - 2) : 0.5,
    low: betaQuantile(a, b, 0.025),
    high: betaQuantile(a, b, 0.975),
    mle: k / n,
  };
}

/**
 * Simpson's paradox: two arms, each with a success rate in an easier group
 * and a harder one, as successes out of units. The first arm does better in
 * both groups; the other's share of the harder group is fixed, and the
 * first's is the slider. The kidney stone rates are those of the 1986 study
 * of two treatments (Charig and others); the web page's are made up.
 */
export const SIMPSON_SETS = {
  "Kidney stones": {
    groups: ["Small stones", "Large stones"],
    short: ["Small", "Large"],
    arms: ["A", "B"],
    rates: [
      [
        [81, 87],
        [192, 263],
      ],
      [
        [234, 270],
        [55, 80],
      ],
    ],
    otherHard: [80, 350],
    start: 75,
    units: "patients",
    success: "recover",
  },
  "Web page, by device": {
    groups: ["Laptops", "Phones"],
    short: ["Laptops", "Phones"],
    arms: ["B", "A"],
    rates: [
      [
        [66, 1000],
        [24, 1000],
      ],
      [
        [60, 1000],
        [20, 1000],
      ],
    ],
    otherHard: [1, 2],
    start: 70,
    units: "users",
    success: "buy",
  },
} as const;
export type SimpsonSet = keyof typeof SIMPSON_SETS;
export const SIMPSON_NAMES = Object.keys(SIMPSON_SETS) as SimpsonSet[];

/**
 * The two arms' rates in each group, overall when the first arm has `share`
 * per cent of its units in the harder group, and standardised to a
 * population half in each group, with whether the overall comparison has
 * turned round.
 */
export function simpson(name: SimpsonSet, share: number) {
  const spec = SIMPSON_SETS[name];
  const rate = ([s, n]: readonly [number, number]) => s / n;
  const within = spec.rates.map((arm) => arm.map(rate));
  const shares = [share / 100, rate(spec.otherHard)];
  const overall = within.map(([easy, hard], i) => (1 - shares[i]) * easy + shares[i] * hard);
  const adjusted = within.map(([easy, hard]) => (easy + hard) / 2);
  return { within, shares, overall, adjusted, reversed: overall[0] < overall[1] };
}
