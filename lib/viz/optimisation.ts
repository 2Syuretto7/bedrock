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

/* Momentum down a valley. */

/** The valley ½(x² + 16y²): its eigenvalues, start, steps and level curves. */
export const MOMENTUM_VALLEY = {
  text: "½(x² + 16y²)",
  flat: 1,
  steep: 16,
  start: [-2.75, 1] as Point,
  steps: 40,
  levels: [0.1, 0.5, 1.5, 3, 6, 12],
};
export const momentumValley = (x: number, y: number) =>
  (MOMENTUM_VALLEY.flat * x * x + MOMENTUM_VALLEY.steep * y * y) / 2;

export const MOMENTUM_METHODS = ["Descent", "Heavy ball", "Nesterov"] as const;
export type MomentumMethod = (typeof MOMENTUM_METHODS)[number];

/**
 * How the error along an eigenvector with eigenvalue λ behaves: it follows
 * e₊ = a·e − b·e₋, whose characteristic equation r² − ar + b = 0 has two
 * real roots, and then the larger in size is the factor per step in the
 * long run, or none, and then the error swings and shrinks by √b a step.
 */
export function momentumFactor(method: MomentumMethod, eta: number, beta: number, lambda: number) {
  const c = 1 - eta * lambda;
  const [a, b] =
    method === "Descent" ? [c, 0] : method === "Heavy ball" ? [beta + c, beta] : [c * (1 + beta), c * beta];
  const inside = a * a - 4 * b;
  if (inside < -1e-12) return { factor: Math.sqrt(b), swings: true };
  const root = Math.sqrt(Math.max(0, inside));
  return { factor: Math.max(Math.abs(a + root), Math.abs(a - root)) / 2, swings: false };
}

/** The points a method visits from the valley's start. */
export function momentumPath(method: MomentumMethod, eta: number, beta: number, steps: number): Point[] {
  const { flat, steep, start } = MOMENTUM_VALLEY;
  const path: Point[] = [start];
  let last: Point = start;
  for (let k = 0; k < steps; k++) {
    const now = path[k];
    const coast = (i: 0 | 1) => (method === "Descent" ? 0 : beta * (now[i] - last[i]));
    const slopeAt = (i: 0 | 1) => (i === 0 ? flat : steep) * (now[i] + (method === "Nesterov" ? coast(i) : 0));
    path.push([now[0] + coast(0) - eta * slopeAt(0), now[1] + coast(1) - eta * slopeAt(1)]);
    last = now;
  }
  return path;
}

/* Noisy descent under a schedule. */

export const SCHEDULES = ["Constant", "Step decay", "Cosine", "1/k", "Warm-up, cosine"] as const;
export type Schedule = (typeof SCHEDULES)[number];
export const SCHEDULE_STEPS = 200;
export const SCHEDULE_WARM_UP = 20;
export const SCHEDULE_BATCHES = [1, 4, 16, 64];

/** The learning rate at step k of 200: a fifth as large every 50 steps, along a cosine to 0, as 1/(k + 1/peak), or up over 20 steps and then along the cosine. */
export function scheduledRate(name: Schedule, peak: number, k: number): number {
  const cosine = (from: number) => (peak / 2) * (1 + Math.cos((Math.PI * (k - from)) / (SCHEDULE_STEPS - from)));
  switch (name) {
    case "Constant":
      return peak;
    case "Step decay":
      return peak * 0.2 ** Math.floor(k / 50);
    case "Cosine":
      return cosine(0);
    case "1/k":
      return 1 / (k + 1 / peak);
    case "Warm-up, cosine":
      return k < SCHEDULE_WARM_UP ? (peak * k) / SCHEDULE_WARM_UP : cosine(SCHEDULE_WARM_UP);
  }
}

/** Where E[w²] would settle if the rate stayed where it is: η/(B(2 − η)), for ½w² with noise of variance 1/B. */
export const noiseFloor = (eta: number, batch: number) => eta / (batch * (2 - eta));

/** E[w²] after each of 0 to 200 steps of w ← w − η(w + noise) from w = 10, with noise of variance 1/B, worked out exactly. */
export function scheduledErrors(name: Schedule, peak: number, batch: number): number[] {
  const errors = [100];
  for (let k = 0; k < SCHEDULE_STEPS; k++) {
    const eta = scheduledRate(name, peak, k);
    errors.push((1 - eta) ** 2 * errors[k] + eta ** 2 / batch);
  }
  return errors;
}

/* Adaptive steps on a stretched valley. */

export const ADAPTIVE_METHODS = ["Descent", "AdaGrad", "RMSProp", "Adam"] as const;
export type AdaptiveMethod = (typeof ADAPTIVE_METHODS)[number];
export const ADAPTIVE_STRETCHES = [1, 10, 100];
export const ADAPTIVE_START: Point = [-2, 1.5];
export const ADAPTIVE_STEPS = 60;

/**
 * The points a method visits on ½(ax² + y²), each coordinate with its own
 * running sum or means: RMSProp forgets with ρ = 0.9, and Adam uses
 * β₁ = 0.9 and β₂ = 0.999 with bias correction. ε is 0, and a coordinate
 * that has only seen gradients of 0 stays where it is.
 */
export function adaptivePath(method: AdaptiveMethod, stretch: number, eta: number, steps: number): Point[] {
  const walk = (curvature: number, start: number) => {
    const at = [start];
    let [m, s] = [0, 0];
    for (let t = 1; t <= steps; t++) {
      const g = curvature * at[t - 1];
      let move = g;
      if (method === "AdaGrad") {
        s += g * g;
        move = g / Math.sqrt(s);
      } else if (method === "RMSProp") {
        s = 0.9 * s + 0.1 * g * g;
        move = g / Math.sqrt(s);
      } else if (method === "Adam") {
        m = 0.9 * m + 0.1 * g;
        s = 0.999 * s + 0.001 * g * g;
        move = m / (1 - 0.9 ** t) / Math.sqrt(s / (1 - 0.999 ** t));
      }
      at.push(at[t - 1] - eta * (s === 0 && method !== "Descent" ? 0 : move));
    }
    return at;
  };
  const [xs, ys] = [walk(stretch, ADAPTIVE_START[0]), walk(1, ADAPTIVE_START[1])];
  return xs.map((x, k) => [x, ys[k]]);
}

/* Descent, BFGS and Newton's method with the same line search. */

type Smooth = {
  text: string;
  start: Point;
  f: (x: number, y: number) => number;
  gradient: (x: number, y: number) => Point;
  /** The entries of the Hessian: top left, off the diagonal, and bottom right. */
  hessian: (x: number, y: number) => readonly [number, number, number];
  /** The least value. */
  least: number;
};

/** Two convex functions to race on, by name. The least value of the second is 2√2·e^(−0.1), at (−½ ln 2, 0). */
export const RACE_FUNCTIONS = {
  "Quadratic, κ = 100": {
    text: "12.625x² + 24.75xy + 12.625y²",
    start: [2, 1],
    f: (x, y) => 12.625 * x * x + 24.75 * x * y + 12.625 * y * y,
    gradient: (x, y) => [25.25 * x + 24.75 * y, 24.75 * x + 25.25 * y],
    hessian: () => [25.25, 24.75, 25.25],
    least: 0,
  },
  "Three exponentials": {
    text: "e^(x + 3y − 0.1) + e^(x − 3y − 0.1) + e^(−x − 0.1)",
    start: [-1.5, 1],
    f: (x, y) => Math.exp(x + 3 * y - 0.1) + Math.exp(x - 3 * y - 0.1) + Math.exp(-x - 0.1),
    gradient: (x, y) => {
      const [a, b, c] = [Math.exp(x + 3 * y - 0.1), Math.exp(x - 3 * y - 0.1), Math.exp(-x - 0.1)];
      return [a + b - c, 3 * a - 3 * b];
    },
    hessian: (x, y) => {
      const [a, b, c] = [Math.exp(x + 3 * y - 0.1), Math.exp(x - 3 * y - 0.1), Math.exp(-x - 0.1)];
      return [a + b + c, 3 * a - 3 * b, 9 * a + 9 * b];
    },
    least: 2 * Math.SQRT2 * Math.exp(-0.1),
  },
} as const satisfies Record<string, Smooth>;
export type RaceFunction = keyof typeof RACE_FUNCTIONS;
export const RACE_FUNCTION_NAMES = Object.keys(RACE_FUNCTIONS) as RaceFunction[];
export const RACE_METHODS = ["Descent", "BFGS", "Newton"] as const;
export type RaceMethod = (typeof RACE_METHODS)[number];
export const RACE_STEPS = 30;
export const RACE_SHARE = 0.1;

/**
 * The error f − f* after each step, and the step length t that backtracking
 * accepted at it, halving from 1 with the Armijo share c = 0.1. A method
 * stops once its error is at the limit of the arithmetic, 10⁻¹³.
 */
export function race(name: RaceFunction, method: RaceMethod): { error: number; t: number }[] {
  const { f, gradient, hessian, least, start }: Smooth = RACE_FUNCTIONS[name];
  let [x, y]: Point = start;
  let [c11, c12, c22] = [1, 0, 1];
  const run = [{ error: f(x, y) - least, t: 0 }];
  while (run.length <= RACE_STEPS && run[run.length - 1].error > 1e-13) {
    const [g1, g2] = gradient(x, y);
    let [p1, p2] = [-g1, -g2];
    if (method === "BFGS") [p1, p2] = [-(c11 * g1 + c12 * g2), -(c12 * g1 + c22 * g2)];
    if (method === "Newton") {
      const [a, b, d] = hessian(x, y);
      const det = a * d - b * b;
      [p1, p2] = [-(d * g1 - b * g2) / det, -(a * g2 - b * g1) / det];
    }
    const slope = g1 * p1 + g2 * p2;
    let t = 1;
    while (f(x + t * p1, y + t * p2) > f(x, y) + RACE_SHARE * t * slope && t > 1e-12) t /= 2;
    const [s1, s2] = [t * p1, t * p2];
    const [h1, h2] = gradient(x + s1, y + s2);
    const [y1, y2] = [h1 - g1, h2 - g2];
    const sy = s1 * y1 + s2 * y2;
    if (sy > 0) {
      const [k1, k2] = [c11 * y1 + c12 * y2, c12 * y1 + c22 * y2];
      const grow = (sy + y1 * k1 + y2 * k2) / (sy * sy);
      c11 += grow * s1 * s1 - (2 * k1 * s1) / sy;
      c12 += grow * s1 * s2 - (k1 * s2 + s1 * k2) / sy;
      c22 += grow * s2 * s2 - (2 * k2 * s2) / sy;
    }
    [x, y] = [x + s1, y + s2];
    run.push({ error: Math.max(f(x, y) - least, 1e-16), t });
  }
  return run;
}

/* A Lagrangian and its dual. */

/** Problems of minimising f(x) subject to x ≤ 1, by name, with the best feasible point and the best price. */
export const DUAL_PROBLEMS = {
  "½(x − 3)²": { f: (x: number) => (x - 3) ** 2 / 2, best: 1, price: 2 },
  "½(x + 1)²": { f: (x: number) => (x + 1) ** 2 / 2, best: -1, price: 0 },
  "⅛(x² − 4)² − ½x": { f: (x: number) => (x * x - 4) ** 2 / 8 - x / 2, best: 1, price: 0.5 },
} as const;
export type DualProblem = keyof typeof DUAL_PROBLEMS;
export const DUAL_NAMES = Object.keys(DUAL_PROBLEMS) as DualProblem[];

/** The Lagrangian f(x) + λ(x − 1) at a price λ: its least point and value, found by search, against the optimal value and the best the dual can do. */
export function dualAt(name: DualProblem, lambda: number) {
  const { f, best, price } = DUAL_PROBLEMS[name];
  const lowest = (at: number) => {
    const L = (x: number) => f(x) + at * (x - 1);
    let x = -8;
    for (let k = 0; k <= 1600; k++) if (L(-8 + k / 100) < L(x) - 1e-12) x = -8 + k / 100;
    let [lo, hi] = [x - 0.01, x + 0.01];
    for (let k = 0; k < 60; k++) {
      const [a, b] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3];
      if (L(a) < L(b)) hi = b;
      else lo = a;
    }
    return { x: (lo + hi) / 2, value: L((lo + hi) / 2) };
  };
  const { x, value } = lowest(lambda);
  return { x, dual: value, primal: f(best), best: lowest(price).value, feasible: x <= 1 + 1e-6 };
}

/* How two penalties shrink. */

/** The least-squares weights of a problem whose columns are orthonormal. */
export const SHRINK_WEIGHTS = [4, -2.5, 1.5, 0.5];
export const PENALTIES = ["Ridge", "Lasso"] as const;
export type Penalty = (typeof PENALTIES)[number];

/** The weight a penalty leaves when the least-squares weight is z and the columns are orthonormal: z/(1 + λ), or z moved towards 0 by λ and stopped there. */
export const shrunk = (penalty: Penalty, z: number, lambda: number) =>
  penalty === "Ridge" ? z / (1 + lambda) : Math.sign(z) * Math.max(Math.abs(z) - lambda, 0);

/* The landscape of a network with two weights. */

/** The loss ½(ab − 1)² of the network x ↦ abx that should copy its input. */
export const twoWeightLoss = (a: number, b: number) => (a * b - 1) ** 2 / 2;

export const TWO_WEIGHT_STARTS = {
  "Near the saddle": [0.02, -0.01],
  Unbalanced: [2.75, 0.1],
  Balanced: [0.4, 0.6],
} as const satisfies Record<string, Point>;
export type TwoWeightStart = keyof typeof TWO_WEIGHT_STARTS;
export const TWO_WEIGHT_NAMES = Object.keys(TWO_WEIGHT_STARTS) as TwoWeightStart[];
export const TWO_WEIGHT_STEPS = 100;

/** The points descent visits, and at each the loss and the sharpness: the largest eigenvalue of the Hessian, whose entries are b², a² and 2ab − 1. */
export function twoWeightPath(start: TwoWeightStart, eta: number, steps: number) {
  let [a, b]: Point = TWO_WEIGHT_STARTS[start];
  const path = [];
  for (let k = 0; k <= steps; k++) {
    const across = 2 * a * b - 1;
    const sharpness = (a * a + b * b) / 2 + Math.hypot((a * a - b * b) / 2, across);
    path.push({ point: [a, b] as Point, loss: twoWeightLoss(a, b), sharpness });
    const r = a * b - 1;
    [a, b] = [a - eta * b * r, b - eta * a * r];
    // A path that has run away is held where it left, so that its numbers stay numbers.
    if (Math.abs(a) > 1e6 || Math.abs(b) > 1e6) [a, b] = path[k].point;
  }
  return path;
}
