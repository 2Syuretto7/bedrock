/**
 * What the visuals of Mathematics 2, Single-variable calculus, show, worked
 * out here so that the tests can hold each number against Python's own
 * floating point (tests/unit/viz-calculus.test.ts): the δ an ε calls for,
 * secant slopes closing in on a derivative, Newton's steps, gradient
 * descent's steps, and sums of rectangles under a curve.
 */

/** A number for a readout, to `places` decimals at most, without trailing zeros, with a true minus sign. */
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

// ---------------------------------------------------------------------------
// Secant to tangent

export type CurveName = "x²" | "x³ − 3x" | "sin x" | "eˣ" | "|x|";

type Curve = {
  f: (x: number) => number;
  /** The same function in Python, of x, with math imported. */
  python: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  /** The points a the visual offers. */
  points: number[];
  /** f′(a), or null where f has no derivative. */
  derivative: (a: number) => number | null;
  /** The derivative's formula, in words for the readout. */
  formula: string;
};

export const CURVES: Record<CurveName, Curve> = {
  "x²": {
    f: (x) => x * x,
    python: "x * x",
    view: { xMin: -3, xMax: 3, yMin: -1, yMax: 5 },
    points: [-1, 0, 1, 2],
    derivative: (a) => 2 * a,
    formula: "f′(x) = 2x",
  },
  "x³ − 3x": {
    f: (x) => x * x * x - 3 * x,
    python: "x * x * x - 3 * x",
    view: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    points: [-1, 0, 1, 2],
    derivative: (a) => 3 * a * a - 3,
    formula: "f′(x) = 3x² − 3",
  },
  "sin x": {
    f: Math.sin,
    python: "math.sin(x)",
    view: { xMin: -1, xMax: 5, yMin: -2, yMax: 2 },
    points: [0, 1, 2, 3],
    derivative: Math.cos,
    formula: "f′(x) = cos x",
  },
  eˣ: {
    f: Math.exp,
    python: "math.exp(x)",
    view: { xMin: -3, xMax: 2, yMin: -1, yMax: 5 },
    points: [-1, 0, 1],
    derivative: Math.exp,
    formula: "f′(x) = eˣ",
  },
  "|x|": {
    f: Math.abs,
    python: "abs(x)",
    view: { xMin: -3, xMax: 3, yMin: -1, yMax: 3 },
    points: [-1, 0, 1],
    derivative: (a) => (a === 0 ? null : Math.sign(a)),
    formula: "f′(x) = −1 left of 0 and 1 right of it, and none at 0",
  },
};

export const CURVE_NAMES = Object.keys(CURVES) as CurveName[];

/** The widths h the visual offers, each a step closer to 0. */
export const SECANT_STEPS = [1, 0.5, 0.1, 0.01, 0.001] as const;

/** The slope of the secant through (a, f(a)) and (a + h, f(a + h)). */
export const secantSlope = (f: (x: number) => number, a: number, h: number) => (f(a + h) - f(a)) / h;

// ---------------------------------------------------------------------------
// Newton's method, step by step

export type NewtonName = "x² − 2" | "x³ − 2" | "cos x − x" | "x³ − 2x + 2";

type NewtonCase = {
  f: (x: number) => number;
  df: (x: number) => number;
  /** f and f′ in Python, of x, with math imported. */
  python: string;
  dpython: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  starts: number[];
  /** The root, for the error after each step. */
  root: number;
  /** What happens, in a sentence. */
  story: string;
};

export const NEWTON_CASES: Record<NewtonName, NewtonCase> = {
  "x² − 2": {
    f: (x) => x * x - 2,
    df: (x) => 2 * x,
    python: "x * x - 2",
    dpython: "2 * x",
    view: { xMin: -1, xMax: 4, yMin: -2, yMax: 4 },
    starts: [0.5, 1, 2],
    root: Math.SQRT2,
    story: "The root is √2. Each step roughly doubles the number of correct digits.",
  },
  "x³ − 2": {
    f: (x) => x * x * x - 2,
    df: (x) => 3 * x * x,
    python: "x * x * x - 2",
    dpython: "3 * x * x",
    view: { xMin: -1, xMax: 3, yMin: -3, yMax: 3 },
    starts: [0.5, 1, 2],
    root: Math.cbrt(2),
    story:
      "The root is the cube root of 2. From 0.5 the first tangent is shallow and overshoots far to the right, and then the steps settle.",
  },
  "cos x − x": {
    f: (x) => Math.cos(x) - x,
    df: (x) => -Math.sin(x) - 1,
    python: "math.cos(x) - x",
    dpython: "-math.sin(x) - 1",
    view: { xMin: -1, xMax: 3, yMin: -3, yMax: 2 },
    starts: [0, 1, 2],
    root: 0.7390851332151607,
    story: "The root is where cos x = x, about 0.739, a number with no simpler name.",
  },
  "x³ − 2x + 2": {
    f: (x) => x * x * x - 2 * x + 2,
    df: (x) => 3 * x * x - 2,
    python: "x * x * x - 2 * x + 2",
    dpython: "3 * x * x - 2",
    view: { xMin: -3, xMax: 2, yMin: -3, yMax: 3 },
    starts: [0, -2],
    root: -1.7692923542386314,
    story:
      "From 0 the tangent sends x to 1, and the tangent at 1 sends it straight back to 0: the steps cycle for ever and never reach the root near −1.77. From −2 they find it.",
  },
};

export const NEWTON_NAMES = Object.keys(NEWTON_CASES) as NewtonName[];

/** The first `count` points of Newton's method from x0: each x with f(x), the next found where the tangent at x meets the axis. */
export function newtonSteps(name: NewtonName, x0: number, count = 6): { x: number; fx: number }[] {
  const c = NEWTON_CASES[name];
  const out = [{ x: x0, fx: c.f(x0) }];
  for (let k = 1; k < count; k++) {
    const x = out[k - 1].x;
    const next = x - c.f(x) / c.df(x);
    out.push({ x: next, fx: c.f(next) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Gradient descent on a curve

export type DescentName = "x²" | "x⁴ − 2x²" | "x⁴";

type DescentCase = {
  f: (x: number) => number;
  df: (x: number) => number;
  /** f and f′ in Python, of x. */
  python: string;
  dpython: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  starts: number[];
  rates: number[];
  /** What happens, in a sentence or two. */
  story: string;
};

export const DESCENT_CASES: Record<DescentName, DescentCase> = {
  "x²": {
    f: (x) => x * x,
    df: (x) => 2 * x,
    python: "x * x",
    dpython: "2 * x",
    view: { xMin: -4, xMax: 4, yMin: -1, yMax: 9 },
    starts: [3, -2.5],
    rates: [0.1, 0.4, 0.5, 0.9, 1.1],
    story:
      "Each step multiplies x by 1 − 2η. Below η = 0.5 the steps close in from one side; at 0.5 one step lands on the minimum; from 0.5 to 1 they jump from side to side and still close in; past 1 they run away.",
  },
  "x⁴ − 2x²": {
    f: (x) => x ** 4 - 2 * x * x,
    df: (x) => 4 * x ** 3 - 4 * x,
    python: "x ** 4 - 2 * x * x",
    dpython: "4 * x ** 3 - 4 * x",
    view: { xMin: -2, xMax: 2, yMin: -2, yMax: 3 },
    starts: [0.5, -0.2, 1.8, 0],
    rates: [0.02, 0.1, 0.2, 0.3],
    story:
      "There are two minima, at −1 and 1, with a maximum between them at 0. Below η = 0.25, which is 2 over the bend f′′ = 8 at the minima, the steps settle in a minimum, usually the one on their own side, though a long first step from far out, as from 1.8 at η = 0.2, can leap into the other valley. Above 0.25 they overshoot and never settle, and from far out they run away. From 0 itself the slope is 0, so they never move.",
  },
  "x⁴": {
    f: (x) => x ** 4,
    df: (x) => 4 * x ** 3,
    python: "x ** 4",
    dpython: "4 * x ** 3",
    view: { xMin: -2, xMax: 2, yMin: -1, yMax: 4 },
    starts: [1.5, -1],
    rates: [0.01, 0.05, 0.1],
    story:
      "The minimum at 0 is flat: the slope near it is tiny, so the steps shrink as x does and the walk slows to a crawl, still short of 0 after every step shown.",
  },
};

export const DESCENT_NAMES = Object.keys(DESCENT_CASES) as DescentName[];

/** How far x may go before the steps count as running away. */
export const RUNAWAY = 1e6;

/**
 * Gradient descent from x0, x ← x − η f′(x): up to `count` steps after the
 * start, each x with f(x) and the slope there, stopping early once x has
 * run past RUNAWAY.
 */
export function descentSteps(
  name: DescentName,
  x0: number,
  rate: number,
  count = 20,
): { x: number; fx: number; slope: number }[] {
  const c = DESCENT_CASES[name];
  const out = [{ x: x0, fx: c.f(x0), slope: c.df(x0) }];
  for (let k = 0; k < count && Math.abs(out[out.length - 1].x) <= RUNAWAY; k++) {
    const { x, slope } = out[out.length - 1];
    const next = x - rate * slope;
    out.push({ x: next, fx: c.f(next), slope: c.df(next) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Rectangles under a curve

export type AreaName = "x²" | "sin x" | "1/x" | "x³ − 3x";
export type AreaRule = "Left" | "Right" | "Midpoint";

type AreaCase = {
  f: (x: number) => number;
  /** f in Python, of x, with math imported. */
  python: string;
  a: number;
  b: number;
  /** The integral itself, and how it is written. */
  exact: number;
  exactText: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  story: string;
};

export const AREA_CASES: Record<AreaName, AreaCase> = {
  "x²": {
    f: (x) => x * x,
    python: "x * x",
    a: 0,
    b: 2,
    exact: 8 / 3,
    exactText: "8/3",
    view: { xMin: -1, xMax: 3, yMin: -1, yMax: 5 },
    story: "The curve rises, so left rectangles fall short and right ones overshoot, by about the same amount.",
  },
  "sin x": {
    f: Math.sin,
    python: "math.sin(x)",
    a: 0,
    b: Math.PI,
    exact: 2,
    exactText: "2",
    view: { xMin: -1, xMax: 4, yMin: -1, yMax: 2 },
    story:
      "The arch ends where it began, at 0, so the left and right sums agree here, and their error falls about four times with each doubling, as fast as the midpoint sum's.",
  },
  "1/x": {
    f: (x) => 1 / x,
    python: "1 / x",
    a: 1,
    b: 4,
    exact: Math.log(4),
    exactText: "ln 4",
    view: { xMin: 0, xMax: 5, yMin: -1, yMax: 2 },
    story: "The area under 1/x from 1 to 4 is ln 4, about 1.386: the natural logarithm is this area.",
  },
  "x³ − 3x": {
    f: (x) => x ** 3 - 3 * x,
    python: "x ** 3 - 3 * x",
    a: -2,
    b: 2,
    exact: 0,
    exactText: "0",
    view: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    story:
      "Rectangles below the axis count as negative. The curve is odd: each piece above the axis has a matching piece below it on the other side of 0, so the signed area is 0. The midpoints pair off the same way, x with −x, so every midpoint sum is exactly 0.",
  },
};

export const AREA_NAMES = Object.keys(AREA_CASES) as AreaName[];
export const AREA_RULES: AreaRule[] = ["Left", "Right", "Midpoint"];
export const AREA_COUNTS: number[] = [2, 4, 8, 16, 32, 64];

/** Where each of n rectangles takes its height, by the rule. */
export function areaPoints(name: AreaName, rule: AreaRule, n: number): number[] {
  const { a, b } = AREA_CASES[name];
  const width = (b - a) / n;
  const shift = rule === "Left" ? 0 : rule === "Right" ? 1 : 0.5;
  return Array.from({ length: n }, (_, k) => a + (k + shift) * width);
}

/** The sum of n rectangles' signed areas, each its width times f at its point. */
export function areaSum(name: AreaName, rule: AreaRule, n: number): number {
  const c = AREA_CASES[name];
  const width = (c.b - c.a) / n;
  return areaPoints(name, rule, n).reduce((total, x) => total + c.f(x) * width, 0);
}
