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

/* The discrete families. */

export const FAMILIES = ["Binomial", "Geometric", "Poisson"] as const;
export type Family = (typeof FAMILIES)[number];

/** n choose k, exactly for the small n used here. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

/** The Poisson probability e^(−λ) λ^k / k!, built up a factor at a time. */
export function poisson(lambda: number, k: number): number {
  let p = Math.exp(-lambda);
  for (let i = 1; i <= k; i++) p *= lambda / i;
  return p;
}

/**
 * A family's mass function over the values shown, its CDF at each, and its
 * mean and variance: Binomial(n, p) on 0 to n, Geometric(p) on 1 to 15, the
 * trials up to the first success, and Poisson(λ) on 0 to 15. For the
 * binomial, the Poisson with the same mean beside it.
 */
export function familyBars(family: Family, n: number, p: number, lambda: number) {
  const values =
    family === "Binomial"
      ? Array.from({ length: n + 1 }, (_, k) => k)
      : family === "Geometric"
        ? Array.from({ length: 15 }, (_, k) => k + 1)
        : Array.from({ length: 16 }, (_, k) => k);
  const pmf = values.map((k) =>
    family === "Binomial"
      ? choose(n, k) * p ** k * (1 - p) ** (n - k)
      : family === "Geometric"
        ? (1 - p) ** (k - 1) * p
        : poisson(lambda, k),
  );
  const cdf = pmf.map((_, i) => pmf.slice(0, i + 1).reduce((t, x) => t + x, 0));
  const mean = family === "Binomial" ? n * p : family === "Geometric" ? 1 / p : lambda;
  const variance = family === "Binomial" ? n * p * (1 - p) : family === "Geometric" ? (1 - p) / (p * p) : lambda;
  const poissonBeside = family === "Binomial" ? values.map((k) => poisson(n * p, k)) : null;
  return { values, pmf, cdf, mean, variance, poissonBeside };
}

/* Means and spreads. */

/** Mass functions to scale and shift: each value with its chance, as [value, numerator, denominator]. */
export const SPREAD_LAWS: Record<string, [number, number, number][]> = {
  "Fair die": [1, 2, 3, 4, 5, 6].map((k) => [k, 1, 6]),
  "Loaded die": [1, 2, 3, 4, 5, 6].map((k) => [k, k, 21]),
  "Binomial(10, 0.3)": Array.from({ length: 11 }, (_, k) => [k, choose(10, k) * 3 ** k * 7 ** (10 - k), 10 ** 10]),
  "Rare prize": [
    [0, 9, 10],
    [10, 1, 10],
  ],
  Symmetric: [
    [-2, 1, 10],
    [-1, 2, 10],
    [0, 4, 10],
    [1, 2, 10],
    [2, 1, 10],
  ],
};
export const SPREAD_NAMES = Object.keys(SPREAD_LAWS);
export const SCALES = [-2, -1, 0.5, 1, 2, 3] as const;

/**
 * A mass function, and aX + b for a scale a and a shift b: where each value
 * lands, with its chance, and the mean, E[Y²], variance and standard
 * deviation of Y = aX + b beside those of X.
 */
export function meanSpread(name: string, a: number, b: number) {
  const law = SPREAD_LAWS[name].map(([x, p, q]) => ({ x, p: p / q }));
  const moments = (pts: { x: number; p: number }[]) => {
    const mean = pts.reduce((t, { x, p }) => t + x * p, 0);
    const second = pts.reduce((t, { x, p }) => t + x * x * p, 0);
    const variance = pts.reduce((t, { x, p }) => t + (x - mean) ** 2 * p, 0);
    return { mean, second, variance, sd: Math.sqrt(variance) };
  };
  const points = law.map(({ x, p }) => ({ x: a * x + b, p }));
  return { points, ...moments(points), base: moments(law) };
}
/** The standard normal CDF, by the series for erf, good to about 1e-12 for |z| up to 8. */
export function normalCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  // erf by its Taylor series near 0, and by the continued fraction for erfc further out.
  let erf: number;
  if (x < 3) {
    let term = x;
    let sum = x;
    for (let n = 1; n < 200; n++) {
      term *= (-x * x) / n;
      const add = term / (2 * n + 1);
      sum += add;
      if (Math.abs(add) < 1e-17) break;
    }
    erf = (2 / Math.sqrt(Math.PI)) * sum;
  } else {
    let f = 0;
    for (let n = 60; n >= 1; n--) f = n / 2 / (x + f);
    erf = 1 - Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f);
  }
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/** The z with Φ(z) = q, for 0 < q < 1, by bisection on normalCdf. */
export function normalQuantile(q: number): number {
  let lo = -12;
  let hi = 12;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (normalCdf(mid) < q) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * A continuous law for the density visual: where to draw it, its density
 * and CDF, its mean and variance, where the density jumps, and the same
 * density in Python with the interval the tests integrate it over.
 */
export type DensityLaw = {
  lo: number;
  hi: number;
  f: (x: number) => number;
  F: (x: number) => number;
  mean: number;
  variance: number;
  jumps: number[];
  /** The step of the sliders for a and b. */
  step: number;
  python: { f: string; from: number; to: number };
};

const gauss = (mu: number, sigma: number) => (x: number) =>
  Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const DENSITY_LAWS: Record<string, DensityLaw> = {
  "Uniform(1, 5)": {
    lo: 0,
    hi: 6,
    f: (x) => (x >= 1 && x <= 5 ? 0.25 : 0),
    F: (x) => clamp01((x - 1) / 4),
    mean: 3,
    variance: 16 / 12,
    jumps: [1, 5],
    step: 0.25,
    python: { f: "lambda x: 0.25", from: 1, to: 5 },
  },
  "3x² on [0, 1]": {
    lo: -0.25,
    hi: 1.25,
    f: (x) => (x >= 0 && x <= 1 ? 3 * x * x : 0),
    F: (x) => clamp01(x) ** 3,
    mean: 0.75,
    variance: 3 / 80,
    jumps: [1],
    step: 0.05,
    python: { f: "lambda x: 3 * x * x", from: 0, to: 1 },
  },
  "Exponential(0.5)": {
    lo: -1,
    hi: 10,
    f: (x) => (x >= 0 ? 0.5 * Math.exp(-0.5 * x) : 0),
    F: (x) => (x >= 0 ? 1 - Math.exp(-0.5 * x) : 0),
    mean: 2,
    variance: 4,
    jumps: [0],
    step: 0.25,
    python: { f: "lambda x: 0.5 * math.exp(-0.5 * x)", from: 0, to: 120 },
  },
  "Exponential(2)": {
    lo: -0.25,
    hi: 3,
    f: (x) => (x >= 0 ? 2 * Math.exp(-2 * x) : 0),
    F: (x) => (x >= 0 ? 1 - Math.exp(-2 * x) : 0),
    mean: 0.5,
    variance: 0.25,
    jumps: [0],
    step: 0.05,
    python: { f: "lambda x: 2 * math.exp(-2 * x)", from: 0, to: 30 },
  },
  "Normal(0, 1)": {
    lo: -4,
    hi: 4,
    f: gauss(0, 1),
    F: normalCdf,
    mean: 0,
    variance: 1,
    jumps: [],
    step: 0.1,
    python: { f: "lambda x: math.exp(-x * x / 2) / math.sqrt(2 * math.pi)", from: -14, to: 14 },
  },
  "Normal(2, 1.5²)": {
    lo: -4,
    hi: 8,
    f: gauss(2, 1.5),
    F: (x) => normalCdf((x - 2) / 1.5),
    mean: 2,
    variance: 2.25,
    jumps: [],
    step: 0.25,
    python: { f: "lambda x: math.exp(-(x - 2) ** 2 / 4.5) / (1.5 * math.sqrt(2 * math.pi))", from: -19, to: 23 },
  },
};
export const DENSITY_NAMES = Object.keys(DENSITY_LAWS);

/**
 * A density and its CDF drawn over the law's range, with the area between
 * a and b (either way round): the curve's points, the jumps drawn as
 * upright edges, F at both ends and the probability F(b) − F(a).
 */
export function densityArea(name: string, a: number, b: number, steps = 160) {
  const law = DENSITY_LAWS[name];
  const [from, to] = a <= b ? [a, b] : [b, a];
  const xs = Array.from({ length: steps + 1 }, (_, k) => law.lo + ((law.hi - law.lo) * k) / steps);
  // Each jump drawn as an upright edge: the height just before it, then just after.
  const points: { x: number; y: number }[] = [];
  for (const x of xs) {
    for (const j of law.jumps) {
      if (j > (points.at(-1)?.x ?? -Infinity) && j <= x) {
        points.push({ x: j, y: law.f(j - 1e-9) }, { x: j, y: law.f(j + 1e-9) });
      }
    }
    if (!law.jumps.includes(x)) points.push({ x, y: law.f(x) });
  }
  const inside = points.filter((p) => p.x >= from && p.x <= to);
  const shaded = [{ x: from, y: law.f(from + 1e-9) }, ...inside, { x: to, y: law.f(to - 1e-9) }];
  const cdf = xs.map((x) => ({ x, y: law.F(x) }));
  const Fa = law.F(from);
  const Fb = law.F(to);
  return {
    law,
    from,
    to,
    swapped: a > b,
    points,
    shaded,
    cdf,
    Fa,
    Fb,
    area: Fb - Fa,
    fa: law.f(from),
    fb: law.f(to),
    top: Math.max(...points.map((p) => p.y)),
    sd: Math.sqrt(law.variance),
  };
}

/**
 * A joint table for the joint-distribution visual: the values of X along
 * the top, of Y down the side, and whole-number weights for each cell
 * (counts[row for y][column for x]) out of their total, with the same law
 * in words.
 */
export type JointTable = { xs: number[]; ys: number[]; counts: number[][]; words: string };

const DIE = [1, 2, 3, 4, 5, 6];

export const JOINT_TABLES: Record<string, JointTable> = {
  "Smaller and larger of two dice": {
    xs: DIE,
    ys: DIE,
    counts: DIE.map((y) => DIE.map((x) => (x < y ? 2 : x === y ? 1 : 0))),
    words: "Two fair dice are thrown; X is the smaller number and Y the larger.",
  },
  "First toss and total heads": {
    xs: [0, 1],
    ys: [0, 1, 2],
    counts: [
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    words: "A fair coin is tossed twice; X counts heads on the first toss and Y heads in both.",
  },
  "X and its square": {
    xs: [-1, 0, 1],
    ys: [0, 1],
    counts: [
      [0, 1, 0],
      [1, 0, 1],
    ],
    words: "X is −1, 0 or 1, each with chance 1/3, and Y = X².",
  },
  Independent: {
    xs: [0, 1, 2],
    ys: [0, 1, 2],
    counts: [1, 2, 2].map((wy) => [1, 2, 1].map((wx) => wx * wy)),
    words: "X is 0, 1 or 2 with chances 1/4, 1/2, 1/4, and Y, independently, 0, 1 or 2 with chances 1/5, 2/5, 2/5.",
  },
};
export const JOINT_NAMES = Object.keys(JOINT_TABLES);

/**
 * The joint table as chances, its marginals, its covariance, whether X and
 * Y are independent (and the first cell that shows they are not), and,
 * given a value of Y, the conditional law of X with its mean.
 */
export function jointView(name: string, given: number | null) {
  const t = JOINT_TABLES[name];
  const total = t.counts.flat().reduce((s, c) => s + c, 0);
  const colSums = t.xs.map((_, i) => t.counts.reduce((s, row) => s + row[i], 0));
  const rowSums = t.counts.map((row) => row.reduce((s, c) => s + c, 0));
  const px = colSums.map((c) => c / total);
  const py = rowSums.map((c) => c / total);
  const cells = t.counts.map((row, j) => row.map((c, i) => ({ x: t.xs[i], y: t.ys[j], count: c, p: c / total })));
  const ex = t.xs.reduce((s, x, i) => s + x * px[i], 0);
  const ey = t.ys.reduce((s, y, j) => s + y * py[j], 0);
  const exy = cells.flat().reduce((s, c) => s + c.x * c.y * c.p, 0);
  // Independent when every count times the total equals the product of its row and column sums.
  let witness: { x: number; y: number; p: number; product: number } | null = null;
  t.counts.forEach((row, j) =>
    row.forEach((c, i) => {
      if (witness === null && c * total !== rowSums[j] * colSums[i]) {
        witness = { x: t.xs[i], y: t.ys[j], p: c / total, product: px[i] * py[j] };
      }
    }),
  );
  const row = given === null ? -1 : t.ys.indexOf(given);
  const conditional = row < 0 ? null : t.counts[row].map((c) => c / rowSums[row]);
  const conditionalText = row < 0 ? null : t.counts[row].map((c) => ratio(c, rowSums[row]));
  return {
    table: t,
    total,
    cells,
    px,
    py,
    pxText: colSums.map((c) => ratio(c, total)),
    pyText: rowSums.map((c) => ratio(c, total)),
    cellText: t.counts.map((r) => r.map((c) => ratio(c, total))),
    ex,
    ey,
    cov: exy - ex * ey,
    independent: witness === null,
    witness: witness as { x: number; y: number; p: number; product: number } | null,
    conditional,
    conditionalText,
    conditionalMean: conditional ? t.xs.reduce((s, x, i) => s + x * conditional[i], 0) : null,
  };
}

/**
 * Two dice in a bag for the law of total variance: die A, with `a` sides,
 * is picked with chance p, and die B, with `b` sides, otherwise; X is the
 * number thrown. The mixture's mass function, each die's mean and
 * variance, and the variance split into the part within a die and the part
 * between them.
 */
export const DICE_PAIRS = ["4 and 6", "4 and 12", "6 and 20", "2 and 10"] as const;
export type DicePair = (typeof DICE_PAIRS)[number];

export function mixtureSplit(pair: DicePair, p: number) {
  const [a, b] = pair.split(" and ").map(Number);
  const top = Math.max(a, b);
  const pmf = Array.from({ length: top }, (_, i) => (i < a ? p / a : 0) + (i < b ? (1 - p) / b : 0));
  const mean = (s: number) => (s + 1) / 2;
  const variance = (s: number) => (s * s - 1) / 12;
  const within = p * variance(a) + (1 - p) * variance(b);
  const overall = p * mean(a) + (1 - p) * mean(b);
  const between = p * (mean(a) - overall) ** 2 + (1 - p) * (mean(b) - overall) ** 2;
  // The variance worked out directly from the mixture's mass function, to set beside the split.
  const direct = pmf.reduce((s, q, i) => s + (i + 1) ** 2 * q, 0) - overall ** 2;
  return {
    a,
    b,
    pmf,
    means: [mean(a), mean(b)] as const,
    variances: [variance(a), variance(b)] as const,
    mean: overall,
    within,
    between,
    total: within + between,
    direct,
  };
}

/* Sums of independent variables: convolution. */

/** A law on whole numbers: the value `from + i` has chance weights[i] over the sum of the weights. */
export type WholeLaw = { from: number; weights: number[] };

export const SUM_LAWS: Record<string, WholeLaw> = {
  "Fair die": { from: 1, weights: [1, 1, 1, 1, 1, 1] },
  "Four-sided die": { from: 1, weights: [1, 1, 1, 1] },
  "Coin, 0 or 1": { from: 0, weights: [1, 1] },
  "Heads in 3 tosses": { from: 0, weights: [1, 3, 3, 1] },
  "Loaded die": { from: 1, weights: [1, 1, 1, 1, 1, 5] },
};
export const SUM_LAW_NAMES = Object.keys(SUM_LAWS);

/** The smallest and largest totals of two laws, for the slider. */
export function sumRange(xName: string, yName: string): [number, number] {
  const [X, Y] = [SUM_LAWS[xName], SUM_LAWS[yName]];
  return [X.from + Y.from, X.from + X.weights.length - 1 + Y.from + Y.weights.length - 1];
}

/**
 * The law of S = X + Y for independent X and Y, by convolution: each total's
 * chance as a fraction, the terms P(X = k) P(Y = s − k) that make up the
 * chosen total s, and the means and variances of X, Y and S, which add.
 */
export function convolution(xName: string, yName: string, s: number) {
  const [X, Y] = [SUM_LAWS[xName], SUM_LAWS[yName]];
  const add = (w: number[]) => w.reduce((a, b) => a + b, 0);
  const [tx, ty] = [add(X.weights), add(Y.weights)];
  const [lo, hi] = sumRange(xName, yName);
  const pairs = (t: number) =>
    X.weights.flatMap((wx, i) => {
      const j = t - (X.from + i) - Y.from;
      return j >= 0 && j < Y.weights.length && wx > 0 && Y.weights[j] > 0
        ? [{ k: X.from + i, wx, wy: Y.weights[j] }]
        : [];
    });
  const values = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const counts = values.map((t) => pairs(t).reduce((c, p) => c + p.wx * p.wy, 0));
  const moments = (law: WholeLaw) => {
    const total = add(law.weights);
    const m = law.weights.reduce((a, w, i) => a + (law.from + i) * w, 0) / total;
    const m2 = law.weights.reduce((a, w, i) => a + (law.from + i) ** 2 * w, 0) / total;
    return [m, m2 - m * m] as const;
  };
  const [mx, vx] = moments(X);
  const [my, vy] = moments(Y);
  const [ms, vs] = moments({ from: lo, weights: counts });
  const at = Math.min(Math.max(s, lo), hi);
  return {
    values,
    pmf: counts.map((c) => c / (tx * ty)),
    pmfText: counts.map((c) => ratio(c, tx * ty)),
    s: at,
    terms: pairs(at).map((p) => ({
      k: p.k,
      px: ratio(p.wx, tx),
      py: ratio(p.wy, ty),
      product: ratio(p.wx * p.wy, tx * ty),
    })),
    chance: ratio(counts[at - lo], tx * ty),
    means: [mx, my, ms] as const,
    variances: [vx, vy, vs] as const,
  };
}

/* Running means from a seeded generator, and the weak law of large numbers. */

/** The Park–Miller generator: whole numbers below 2³¹ − 1, exact in doubles, and so the same in Python. */
const MODULUS = 2147483647;
const step = (state: number) => (state * 48271) % MODULUS;

/** The laws whose running means are drawn: a draw from a uniform u in (0, 1), the mean and the variance. */
export const MEAN_LAWS = {
  "Fair die": {
    draw: (u: number) => 1 + Math.floor(6 * u),
    python: "1 + math.floor(6 * u)",
    mean: 3.5,
    variance: 35 / 12,
  },
  "Fair coin": { draw: (u: number) => (u < 0.5 ? 1 : 0), python: "1 if u < 0.5 else 0", mean: 0.5, variance: 0.25 },
  "Uniform on [0, 1]": { draw: (u: number) => u, python: "u", mean: 0.5, variance: 1 / 12 },
  "A rare win": { draw: (u: number) => (u < 0.1 ? 1 : 0), python: "1 if u < 0.1 else 0", mean: 0.1, variance: 0.09 },
} as const;
export type MeanLaw = keyof typeof MEAN_LAWS;
export const MEAN_LAW_NAMES = Object.keys(MEAN_LAWS) as MeanLaw[];

/** The first state of run `run`, spread out over the generator's range. */
export const firstState = (run: number) => ((run * 7919 + 12345) % (MODULUS - 1)) + 1;

/** The running means of `n` draws from a law, on run `run`: the mean of the first k draws, for k = 1 to n. */
export function runningMeans(law: MeanLaw, run: number, n: number): number[] {
  const { draw } = MEAN_LAWS[law];
  let state = firstState(run);
  let total = 0;
  const means: number[] = [];
  for (let k = 1; k <= n; k++) {
    state = step(state);
    total += draw(state / MODULUS);
    means.push(total / k);
  }
  return means;
}

/** How many of `runs` runs (1 to runs) have a mean of n draws at least eps from the law's mean, beside Chebyshev's bound. */
export function lawOfLargeNumbers(law: MeanLaw, n: number, eps: number, runs = 200) {
  const { mean, variance } = MEAN_LAWS[law];
  let far = 0;
  for (let run = 1; run <= runs; run++) {
    const means = runningMeans(law, run, n);
    if (Math.abs(means[n - 1] - mean) >= eps) far += 1;
  }
  return {
    far,
    runs,
    frequency: far / runs,
    bound: Math.min(1, variance / (n * eps * eps)),
    sd: Math.sqrt(variance / n),
  };
}

/* Sums tending to the normal: the central limit theorem. */

export const CLT_LAWS: Record<string, WholeLaw> = {
  "Fair die": { from: 1, weights: [1, 1, 1, 1, 1, 1] },
  "Fair coin": { from: 0, weights: [1, 1] },
  "A rare win": { from: 0, weights: [9, 1] },
  "Skewed die": { from: 1, weights: [6, 3, 2, 1, 1, 1] },
};
export const CLT_LAW_NAMES = Object.keys(CLT_LAWS);

/** The smallest and largest values of the sum of n draws from a law. */
export function cltRange(name: string, n: number): [number, number] {
  const { from, weights } = CLT_LAWS[name];
  return [n * from, n * (from + weights.length - 1)];
}

/**
 * The exact law of the sum S of n independent draws, by repeated
 * convolution, beside the normal with the same mean and variance: its
 * density at each value, P(S ≤ c) exactly, by the normal with a continuity
 * correction and without one, and the largest gap between the exact CDF and
 * the corrected normal one over all the values.
 */
export function cltSum(name: string, n: number, c: number) {
  const { from, weights } = CLT_LAWS[name];
  const total = weights.reduce((a, b) => a + b, 0);
  const one = weights.map((w) => w / total);
  let pmf = [1];
  for (let k = 0; k < n; k++) {
    const next = new Array(pmf.length + one.length - 1).fill(0);
    pmf.forEach((p, i) => one.forEach((q, j) => (next[i + j] += p * q)));
    pmf = next;
  }
  const [lo, hi] = cltRange(name, n);
  const values = pmf.map((_, i) => lo + i);
  const m1 = one.reduce((a, q, j) => a + (from + j) * q, 0);
  const m2 = one.reduce((a, q, j) => a + (from + j) ** 2 * q, 0);
  const mean = n * m1;
  const sd = Math.sqrt(n * (m2 - m1 * m1));
  const density = values.map((v) => Math.exp(-(((v - mean) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)));
  let running = 0;
  const cdf = pmf.map((p) => (running += p));
  const gap = values.reduce((g, v, i) => Math.max(g, Math.abs(cdf[i] - normalCdf((v + 0.5 - mean) / sd))), 0);
  const at = Math.min(Math.max(c, lo), hi);
  return {
    values,
    pmf,
    density,
    mean,
    sd,
    c: at,
    exact: cdf[at - lo],
    corrected: normalCdf((at + 0.5 - mean) / sd),
    plain: normalCdf((at - mean) / sd),
    gap,
  };
}

/* The bivariate normal: its ellipses, and conditioning on one coordinate. */

/**
 * A bivariate normal with means 0, standard deviations sx and sy and
 * correlation rho: its covariance matrix, the eigenvalues and unit
 * eigenvectors that set the axes of its ellipses, the k-standard-deviation
 * ellipse as points, and, given Y = y, the conditional mean and standard
 * deviation of X, read off the regression line x = rho (sx/sy) y.
 */
export function gaussianView(sx: number, sy: number, rho: number, y: number) {
  const [a, b, c] = [sx * sx, rho * sx * sy, sy * sy];
  const mid = (a + c) / 2;
  const half = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const eigen = [mid + half, mid - half] as const;
  // The eigenvector for the larger eigenvalue: (b, λ − a), or an axis when b is 0.
  const raw: [number, number] = b === 0 ? (a >= c ? [1, 0] : [0, 1]) : [b, eigen[0] - a];
  const len = Math.hypot(raw[0], raw[1]);
  const major: [number, number] = [raw[0] / len, raw[1] / len];
  const minor: [number, number] = [-major[1], major[0]];
  const ellipse = (k: number, points = 72) =>
    Array.from({ length: points }, (_, i) => {
      const t = (2 * Math.PI * i) / points;
      const [u, v] = [k * Math.sqrt(eigen[0]) * Math.cos(t), k * Math.sqrt(eigen[1]) * Math.sin(t)];
      return [u * major[0] + v * minor[0], u * major[1] + v * minor[1]] as const;
    });
  const slope = (rho * sx) / sy;
  return {
    sigma: [
      [a, b],
      [b, c],
    ] as const,
    det: a * c - b * b,
    eigen,
    major,
    minor,
    ellipse,
    slope,
    conditionalMean: slope * y,
    conditionalSd: sx * Math.sqrt(1 - rho * rho),
    // The chance of the k-standard-deviation ellipse, 1 − e^(−k²/2), for k = 1 and 2.
    inside: [1 - Math.exp(-0.5), 1 - Math.exp(-2)] as const,
  };
}

/**
 * A Markov chain for the chain-steps visual: its states, its transition
 * matrix as fractions with each row adding to 1, and a sentence on what it
 * shows.
 */
export type ChainSpec = { states: readonly string[]; P: readonly (readonly string[])[]; words: string };

export const CHAINS: Record<string, ChainSpec> = {
  Weather: {
    states: ["Sunny", "Rainy"],
    P: [
      ["4/5", "1/5"],
      ["2/5", "3/5"],
    ],
    words: "a sunny day is followed by rain with chance 0.2, and a rainy day by sun with chance 0.4",
  },
  "Three moods": {
    states: ["Calm", "Busy", "Tense"],
    P: [
      ["3/5", "3/10", "1/10"],
      ["1/5", "3/5", "1/5"],
      ["1/10", "2/5", "1/2"],
    ],
    words: "each mood mostly stays, and drifts to a neighbouring one",
  },
  "Walk on a line": {
    states: ["1", "2", "3", "4", "5"],
    P: [
      ["3/4", "1/4", "0", "0", "0"],
      ["1/4", "1/2", "1/4", "0", "0"],
      ["0", "1/4", "1/2", "1/4", "0"],
      ["0", "0", "1/4", "1/2", "1/4"],
      ["0", "0", "0", "1/4", "3/4"],
    ],
    words: "a lazy walk that stays put half the time and otherwise steps left or right, held in at the ends",
  },
  Flip: {
    states: ["Left", "Right"],
    P: [
      ["0", "1"],
      ["1", "0"],
    ],
    words: "a chain that always switches, so it has period 2",
  },
};

export const CHAIN_NAMES = Object.keys(CHAINS);

/** A fraction such as "3/10" as a number. */
const fraction = (s: string) => {
  const [top, bottom = "1"] = s.split("/");
  return Number(top) / Number(bottom);
};

/**
 * The stationary distribution of an irreducible chain: the solution of
 * π(P − I) = 0 with the entries of π adding to 1, by elimination with
 * partial pivoting on the transposed system, its last equation replaced by
 * the sum.
 */
export function stationaryOf(P: readonly (readonly number[])[]): number[] {
  const k = P.length;
  const A = Array.from({ length: k }, (_, i) =>
    Array.from({ length: k }, (_, j) => (i === k - 1 ? 1 : P[j][i] - (i === j ? 1 : 0))),
  );
  const b: number[] = Array.from({ length: k }, (_, i) => (i === k - 1 ? 1 : 0));
  for (let c = 0; c < k; c++) {
    let p = c;
    for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < k; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let j = c; j < k; j++) A[r][j] -= f * A[c][j];
      b[r] -= f * b[c];
    }
  }
  return b.map((v, i) => v / A[i][i]);
}

/**
 * A chain started in state `start` and run for n steps: its transition
 * matrix, the law of X_n as the row vector e_start Pⁿ, found one step at a
 * time, the stationary distribution, and the total variation distance
 * ½ Σ |P(X_t = i) − π_i| at every step from 0 to n.
 */
export function chainSteps(name: string, start: number, n: number) {
  const chain = CHAINS[name] ?? CHAINS[CHAIN_NAMES[0]];
  const P = chain.P.map((row) => row.map(fraction));
  const k = P.length;
  const s = Math.min(Math.max(0, Math.round(start)), k - 1);
  const steps = Math.min(Math.max(0, Math.round(n)), 60);
  const pi = stationaryOf(P);
  const distanceOf = (d: number[]) => d.reduce((sum, q, i) => sum + Math.abs(q - pi[i]), 0) / 2;
  let dist: number[] = P.map((_, i) => (i === s ? 1 : 0));
  const distances = [distanceOf(dist)];
  for (let t = 0; t < steps; t++) {
    const before = dist;
    dist = before.map((_, j) => before.reduce((sum, q, i) => sum + q * P[i][j], 0));
    distances.push(distanceOf(dist));
  }
  return {
    states: chain.states,
    words: chain.words,
    P,
    start: s,
    n: steps,
    dist,
    pi,
    distance: distanceOf(dist),
    distances,
  };
}

/* Monte Carlo darts. */

/** The regions the darts visual estimates: whether a point of the unit square lands in one, its area, and what the share of hits estimates. */
export const DART_TARGETS = {
  "Quarter circle": {
    inside: (x: number, y: number) => x * x + y * y <= 1,
    python: "x * x + y * y <= 1",
    area: Math.PI / 4,
    scale: 4,
    estimates: "π",
  },
  "Under y = x²": {
    inside: (x: number, y: number) => y <= x * x,
    python: "y <= x * x",
    area: 1 / 3,
    scale: 1,
    estimates: "the area",
  },
} as const;
export type DartTarget = keyof typeof DART_TARGETS;
export const DART_TARGET_NAMES = Object.keys(DART_TARGETS) as DartTarget[];

/** The darts of run `run`: each two successive numbers of the generator, as (x, y) in the unit square. */
function throwDarts(run: number, n: number): [number, number][] {
  let state = firstState(run);
  const points: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    state = step(state);
    const x = state / MODULUS;
    state = step(state);
    points.push([x, state / MODULUS]);
  }
  return points;
}

/**
 * n darts thrown at the unit square on run `run`, and the Monte Carlo
 * estimate from the share that land in the target: the estimate, its
 * standard error from the share, the 95 per cent interval of 1.96
 * standard errors either side, whether that interval covers the true
 * value, and how many of `runs` runs' intervals do.
 */
export function darts(target: DartTarget, run: number, n: number, runs = 100) {
  const { inside, area, scale } = DART_TARGETS[target];
  const estimateOf = (points: [number, number][]) => {
    const hits = points.filter(([x, y]) => inside(x, y)).length;
    const share = hits / points.length;
    const estimate = scale * share;
    const se = scale * Math.sqrt((share * (1 - share)) / points.length);
    return { hits, share, estimate, se, covers: Math.abs(estimate - scale * area) <= 1.96 * se };
  };
  const points = throwDarts(run, n);
  const at = estimateOf(points);
  let covered = 0;
  for (let r = 1; r <= runs; r++) if (estimateOf(throwDarts(r, n)).covers) covered += 1;
  return {
    points: points.map(([x, y]) => ({ x, y, hit: inside(x, y) })),
    n,
    ...at,
    low: at.estimate - 1.96 * at.se,
    high: at.estimate + 1.96 * at.se,
    truth: scale * area,
    covered,
    runs,
  };
}
