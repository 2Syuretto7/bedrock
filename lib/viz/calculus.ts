/**
 * What the visuals of Single-variable calculus show, worked out here so
 * that the tests can hold each number against Python's own floating point
 * (tests/unit/viz-calculus.test.ts): curves squeezed together, the δ an ε
 * calls for, secant slopes closing in on a derivative, the product and
 * chain rules as pieces and rates, the mean value theorem, the shape of a
 * graph, Newton's steps, Taylor polynomials, gradient descent's steps,
 * sums of rectangles under a curve, the area so far, substitution, and the
 * partial sums of series.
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

// ---------------------------------------------------------------------------
// Squeezed between two curves

export type SqueezeName = "x² sin(1/x)" | "x sin(1/x)" | "sin x / x";

type SqueezeCase = {
  f: (x: number) => number | null;
  lower: (x: number) => number;
  upper: (x: number) => number;
  /** f and its two bounds in Python, of x, with math imported. */
  python: { f: string; lower: string; upper: string };
  lowerText: string;
  upperText: string;
  limit: number;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  story: string;
};

export const SQUEEZE_CASES: Record<SqueezeName, SqueezeCase> = {
  "x² sin(1/x)": {
    f: (x) => (x === 0 ? null : x * x * Math.sin(1 / x)),
    lower: (x) => -x * x,
    upper: (x) => x * x,
    python: { f: "x * x * math.sin(1 / x)", lower: "-x * x", upper: "x * x" },
    lowerText: "−x²",
    upperText: "x²",
    limit: 0,
    view: { xMin: -1, xMax: 1, yMin: -1, yMax: 1 },
    story:
      "sin(1/x) swings between −1 and 1 ever faster as x nears 0, and has no limit there; times x² it stays between −x² and x², and both of those tend to 0.",
  },
  "x sin(1/x)": {
    f: (x) => (x === 0 ? null : x * Math.sin(1 / x)),
    lower: (x) => -Math.abs(x),
    upper: (x) => Math.abs(x),
    python: { f: "x * math.sin(1 / x)", lower: "-abs(x)", upper: "abs(x)" },
    lowerText: "−|x|",
    upperText: "|x|",
    limit: 0,
    view: { xMin: -1, xMax: 1, yMin: -1, yMax: 1 },
    story:
      "The swings are as wide as |x| allows, so the curve touches each bound again and again, but the bounds meet at 0, and it is held to 0 with them.",
  },
  "sin x / x": {
    f: (x) => (x === 0 ? null : Math.sin(x) / x),
    lower: Math.cos,
    upper: () => 1,
    python: { f: "math.sin(x) / x", lower: "math.cos(x)", upper: "1.0" },
    lowerText: "cos x",
    upperText: "1",
    limit: 1,
    view: { xMin: -2, xMax: 2, yMin: -1, yMax: 2 },
    story:
      "Comparing areas in the unit circle gives cos x ≤ sin x / x ≤ 1 for x near 0. Both bounds tend to 1, so sin x / x does too, although it is not defined at 0.",
  },
};

export const SQUEEZE_NAMES = Object.keys(SQUEEZE_CASES) as SqueezeName[];

/** The points the visual looks at, each nearer 0. */
export const SQUEEZE_POINTS = [1, 0.5, 0.1, 0.01, 0.001] as const;

// ---------------------------------------------------------------------------
// The product rule as a growing rectangle

export type ProductName = "x² · x³ at 1" | "x · eˣ at 1" | "x² · sin x at 1";

type ProductCase = {
  f: (x: number) => number;
  g: (x: number) => number;
  /** f and g in Python, of x, with math imported. */
  python: { f: string; g: string };
  fText: string;
  gText: string;
  a: number;
  /** (fg)′(a), worked out by the product rule, and how it is written. */
  exact: number;
  exactText: string;
};

export const PRODUCT_CASES: Record<ProductName, ProductCase> = {
  "x² · x³ at 1": {
    f: (x) => x * x,
    g: (x) => x * x * x,
    python: { f: "x * x", g: "x * x * x" },
    fText: "x²",
    gText: "x³",
    a: 1,
    exact: 5,
    exactText: "2 × 1 + 1 × 3 = 5",
  },
  "x · eˣ at 1": {
    f: (x) => x,
    g: Math.exp,
    python: { f: "x", g: "math.exp(x)" },
    fText: "x",
    gText: "eˣ",
    a: 1,
    exact: 2 * Math.E,
    exactText: "1 × e + 1 × e = 2e",
  },
  "x² · sin x at 1": {
    f: (x) => x * x,
    g: Math.sin,
    python: { f: "x * x", g: "math.sin(x)" },
    fText: "x²",
    gText: "sin x",
    a: 1,
    exact: 2 * Math.sin(1) + Math.cos(1),
    exactText: "2 sin 1 + cos 1",
  },
};

export const PRODUCT_NAMES = Object.keys(PRODUCT_CASES) as ProductName[];
export const PRODUCT_STEPS = [1, 0.5, 0.1, 0.01] as const;

/** The pieces the product fg gains from a to a + h: f·Δg, g·Δf and the corner Δf·Δg. */
export function productPieces(name: ProductName, h: number) {
  const c = PRODUCT_CASES[name];
  const f = c.f(c.a);
  const g = c.g(c.a);
  const df = c.f(c.a + h) - f;
  const dg = c.g(c.a + h) - g;
  return { f, g, df, dg, fdg: f * dg, gdf: g * df, corner: df * dg, change: c.f(c.a + h) * c.g(c.a + h) - f * g };
}

// ---------------------------------------------------------------------------
// The chain rule as two rates multiplied

export type ChainName = "sin(x²) at 1" | "e^(sin x) at 1" | "√(1 + x²) at 1" | "(2x − 1)³ at 1";

type ChainCase = {
  inner: (x: number) => number;
  outer: (u: number) => number;
  /** The inner and outer functions in Python, of x and of u, with math imported. */
  python: { inner: string; outer: string };
  innerText: string;
  outerText: string;
  a: number;
  /** g′(a) and f′(g(a)), worked out by hand. */
  innerRate: number;
  outerRate: number;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
};

export const CHAIN_CASES: Record<ChainName, ChainCase> = {
  "sin(x²) at 1": {
    inner: (x) => x * x,
    outer: Math.sin,
    python: { inner: "x * x", outer: "math.sin(u)" },
    innerText: "u = x²",
    outerText: "y = sin u",
    a: 1,
    innerRate: 2,
    outerRate: Math.cos(1),
    view: { xMin: -1, xMax: 3, yMin: -2, yMax: 2 },
  },
  "e^(sin x) at 1": {
    inner: Math.sin,
    outer: Math.exp,
    python: { inner: "math.sin(x)", outer: "math.exp(u)" },
    innerText: "u = sin x",
    outerText: "y = eᵘ",
    a: 1,
    innerRate: Math.cos(1),
    outerRate: Math.exp(Math.sin(1)),
    view: { xMin: -1, xMax: 4, yMin: -1, yMax: 3 },
  },
  "√(1 + x²) at 1": {
    inner: (x) => 1 + x * x,
    outer: Math.sqrt,
    python: { inner: "1 + x * x", outer: "math.sqrt(u)" },
    innerText: "u = 1 + x²",
    outerText: "y = √u",
    a: 1,
    innerRate: 2,
    outerRate: 1 / (2 * Math.sqrt(2)),
    view: { xMin: -2, xMax: 3, yMin: -1, yMax: 3 },
  },
  "(2x − 1)³ at 1": {
    inner: (x) => 2 * x - 1,
    outer: (u) => u * u * u,
    python: { inner: "2 * x - 1", outer: "u * u * u" },
    innerText: "u = 2x − 1",
    outerText: "y = u³",
    a: 1,
    innerRate: 2,
    outerRate: 3,
    view: { xMin: -1, xMax: 2, yMin: -2, yMax: 3 },
  },
};

export const CHAIN_NAMES = Object.keys(CHAIN_CASES) as ChainName[];
export const CHAIN_STEPS = [1, 0.5, 0.1, 0.01, 0.001] as const;

/** Over a step h: how much u moves for each unit of x, how much y moves for each unit of u, and their product. */
export function chainRates(name: ChainName, h: number) {
  const c = CHAIN_CASES[name];
  const u0 = c.inner(c.a);
  const u1 = c.inner(c.a + h);
  const du = (u1 - u0) / h;
  const dy = (c.outer(u1) - c.outer(u0)) / (u1 - u0);
  return { du, dy, product: du * dy, direct: (c.outer(u1) - c.outer(u0)) / h };
}

// ---------------------------------------------------------------------------
// The mean value theorem: a tangent parallel to the chord

export type MeanName = "x² on [0, 2]" | "x³ − 3x on [−2, 2]" | "√x on [0, 4]" | "eˣ on [0, 1]" | "|x| on [−1, 2]";

type MeanCase = {
  f: (x: number) => number;
  /** f′, or null where there is none. */
  df: (x: number) => number | null;
  /** f in Python, of x, with math imported. */
  python: string;
  a: number;
  b: number;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  story: string;
};

export const MEAN_CASES: Record<MeanName, MeanCase> = {
  "x² on [0, 2]": {
    f: (x) => x * x,
    df: (x) => 2 * x,
    python: "x * x",
    a: 0,
    b: 2,
    view: { xMin: -1, xMax: 3, yMin: -1, yMax: 5 },
    story: "For a parabola the point is always the middle of the interval.",
  },
  "x³ − 3x on [−2, 2]": {
    f: (x) => x ** 3 - 3 * x,
    df: (x) => 3 * x * x - 3,
    python: "x ** 3 - 3 * x",
    a: -2,
    b: 2,
    view: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    story: "The theorem promises at least one such point; here there are two.",
  },
  "√x on [0, 4]": {
    f: Math.sqrt,
    df: (x) => (x <= 0 ? null : 1 / (2 * Math.sqrt(x))),
    python: "math.sqrt(x)",
    a: 0,
    b: 4,
    view: { xMin: -1, xMax: 5, yMin: -1, yMax: 3 },
    story: "√x has no derivative at 0, but the theorem asks for one only inside the interval, and there it has one.",
  },
  "eˣ on [0, 1]": {
    f: Math.exp,
    df: Math.exp,
    python: "math.exp(x)",
    a: 0,
    b: 1,
    view: { xMin: -1, xMax: 2, yMin: -1, yMax: 3 },
    story: "The point is ln(e − 1), a little past the middle, since eˣ steepens as it goes.",
  },
  "|x| on [−1, 2]": {
    f: Math.abs,
    df: (x) => (x === 0 ? null : Math.sign(x)),
    python: "abs(x)",
    a: -1,
    b: 2,
    view: { xMin: -2, xMax: 3, yMin: -1, yMax: 3 },
    story:
      "The chord's slope is 1/3, but the slope of |x| is only ever −1 or 1: with a corner inside the interval, the theorem's promise fails.",
  },
};

export const MEAN_NAMES = Object.keys(MEAN_CASES) as MeanName[];

/** The chord's slope over [a, b]. */
export function chordSlope(name: MeanName): number {
  const c = MEAN_CASES[name];
  return (c.f(c.b) - c.f(c.a)) / (c.b - c.a);
}

/** Every c inside (a, b) where f′(c) equals the chord's slope, found by scanning for sign changes and bisecting. */
export function meanPoints(name: MeanName): number[] {
  const c = MEAN_CASES[name];
  const m = chordSlope(name);
  const gap = (x: number) => (c.df(x) ?? Number.NaN) - m;
  const found: number[] = [];
  const n = 400;
  for (let k = 0; k < n; k++) {
    const lo = c.a + ((c.b - c.a) * k) / n;
    const hi = c.a + ((c.b - c.a) * (k + 1)) / n;
    const [p, q] = [gap(lo), gap(hi)];
    if (Number.isNaN(p) || Number.isNaN(q)) continue;
    if (p === 0 && lo > c.a) found.push(lo);
    else if (p * q < 0) found.push(bisect(gap, lo, hi));
  }
  // A sign change across a corner, where f′ jumps past the slope without taking it, is no such point.
  return found.filter((x) => Math.abs(gap(x)) < 1e-9);
}

// ---------------------------------------------------------------------------
// The shape of a graph: rising, falling and bending

export type ShapeName = "x³ − 3x" | "x⁴ − 2x²" | "x³" | "sin x";

type ShapeCase = {
  f: (x: number) => number;
  df: (x: number) => number;
  ddf: (x: number) => number;
  /** f in Python, of x, with math imported. */
  python: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  /** The critical points, each with what it is. */
  critical: { x: number; kind: "maximum" | "minimum" | "neither" }[];
  /** Where the bending changes. */
  inflections: number[];
};

export const SHAPE_CASES: Record<ShapeName, ShapeCase> = {
  "x³ − 3x": {
    f: (x) => x ** 3 - 3 * x,
    df: (x) => 3 * x * x - 3,
    ddf: (x) => 6 * x,
    python: "x ** 3 - 3 * x",
    view: { xMin: -3, xMax: 3, yMin: -3, yMax: 3 },
    critical: [
      { x: -1, kind: "maximum" },
      { x: 1, kind: "minimum" },
    ],
    inflections: [0],
  },
  "x⁴ − 2x²": {
    f: (x) => x ** 4 - 2 * x * x,
    df: (x) => 4 * x ** 3 - 4 * x,
    ddf: (x) => 12 * x * x - 4,
    python: "x ** 4 - 2 * x * x",
    view: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
    critical: [
      { x: -1, kind: "minimum" },
      { x: 0, kind: "maximum" },
      { x: 1, kind: "minimum" },
    ],
    inflections: [-1 / Math.sqrt(3), 1 / Math.sqrt(3)],
  },
  "x³": {
    f: (x) => x ** 3,
    df: (x) => 3 * x * x,
    ddf: (x) => 6 * x,
    python: "x ** 3",
    view: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
    critical: [{ x: 0, kind: "neither" }],
    inflections: [0],
  },
  "sin x": {
    f: Math.sin,
    df: Math.cos,
    ddf: (x) => -Math.sin(x),
    python: "math.sin(x)",
    view: { xMin: -1, xMax: 7, yMin: -2, yMax: 2 },
    critical: [
      { x: Math.PI / 2, kind: "maximum" },
      { x: (3 * Math.PI) / 2, kind: "minimum" },
    ],
    inflections: [0, Math.PI, 2 * Math.PI],
  },
};

export const SHAPE_NAMES = Object.keys(SHAPE_CASES) as ShapeName[];

/** Where the visual's point may stand: every quarter across the view, the ends left out. */
export function shapePoints(name: ShapeName): number[] {
  const { xMin, xMax } = SHAPE_CASES[name].view;
  return Array.from({ length: (xMax - xMin) * 4 - 1 }, (_, k) => xMin + (k + 1) / 4);
}

/** A sign as a word: what f′ says about the curve. */
export const slopeWord = (d: number) => (Math.abs(d) < 1e-12 ? "flat" : d > 0 ? "rising" : "falling");
/** A sign as a word: what f″ says about the curve. */
export const bendWord = (d: number) => (Math.abs(d) < 1e-12 ? "neither" : d > 0 ? "concave up" : "concave down");

// ---------------------------------------------------------------------------
// Taylor polynomials about 0

export type TaylorName = "eˣ" | "sin x" | "cos x" | "ln(1 + x)" | "1/(1 − x)";

type TaylorCase = {
  f: (x: number) => number | null;
  /** f in Python, of x, with math imported. */
  python: string;
  /** The coefficient of xᵏ in the polynomial, and in Python, of k. */
  coefficient: (k: number) => number;
  pythonCoefficient: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  /** Where the visual reads the error. */
  points: number[];
  story: string;
};

const factorial = (k: number): number => (k <= 1 ? 1 : k * factorial(k - 1));

export const TAYLOR_CASES: Record<TaylorName, TaylorCase> = {
  eˣ: {
    f: Math.exp,
    python: "math.exp(x)",
    coefficient: (k) => 1 / factorial(k),
    pythonCoefficient: "1 / math.factorial(k)",
    view: { xMin: -3, xMax: 3, yMin: -1, yMax: 5 },
    points: [0.5, 1, 2],
    story:
      "Every derivative of eˣ is 1 at 0, so the coefficients are 1/k!, and they shrink fast enough to win anywhere.",
  },
  "sin x": {
    f: Math.sin,
    python: "math.sin(x)",
    coefficient: (k) => (k % 2 === 0 ? 0 : (k % 4 === 1 ? 1 : -1) / factorial(k)),
    pythonCoefficient: "0 if k % 2 == 0 else (1 if k % 4 == 1 else -1) / math.factorial(k)",
    view: { xMin: -4, xMax: 4, yMin: -2, yMax: 2 },
    points: [0.5, 1, 3],
    story: "Only odd powers appear, as sin is odd; each new term hugs the curve a little further out.",
  },
  "cos x": {
    f: Math.cos,
    python: "math.cos(x)",
    coefficient: (k) => (k % 2 === 1 ? 0 : (k % 4 === 0 ? 1 : -1) / factorial(k)),
    pythonCoefficient: "0 if k % 2 == 1 else (1 if k % 4 == 0 else -1) / math.factorial(k)",
    view: { xMin: -4, xMax: 4, yMin: -2, yMax: 2 },
    points: [0.5, 1, 3],
    story: "Only even powers appear, as cos is even.",
  },
  "ln(1 + x)": {
    f: (x) => (x <= -1 ? null : Math.log(1 + x)),
    python: "math.log(1 + x)",
    coefficient: (k) => (k === 0 ? 0 : (k % 2 === 1 ? 1 : -1) / k),
    pythonCoefficient: "0 if k == 0 else (1 if k % 2 == 1 else -1) / k",
    view: { xMin: -1, xMax: 3, yMin: -2, yMax: 2 },
    points: [0.5, 1, 2],
    story:
      "The coefficients shrink only like 1/k. Inside (−1, 1] more terms help; at 2 the powers grow faster than the coefficients shrink, and more terms make it worse.",
  },
  "1/(1 − x)": {
    f: (x) => (x === 1 ? null : 1 / (1 - x)),
    python: "1 / (1 - x)",
    coefficient: () => 1,
    pythonCoefficient: "1",
    view: { xMin: -2, xMax: 2, yMin: -1, yMax: 4 },
    points: [0.5, -0.5, 1.5],
    story:
      "The polynomial is 1 + x + x² + … + xⁿ, the geometric series: it closes in for |x| < 1 and runs away beyond.",
  },
};

export const TAYLOR_NAMES = Object.keys(TAYLOR_CASES) as TaylorName[];
export const TAYLOR_DEGREES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/** The Taylor polynomial of degree n about 0, at x. */
export function taylorAt(name: TaylorName, n: number, x: number): number {
  const c = TAYLOR_CASES[name];
  let total = 0;
  for (let k = 0; k <= n; k++) total += c.coefficient(k) * x ** k;
  return total;
}

// ---------------------------------------------------------------------------
// The area so far, and its slope

export type AccumulateName = "2t from 0" | "cos t from 0" | "1/t from 1" | "t² − 1 from 0";

type AccumulateCase = {
  f: (t: number) => number | null;
  /** A(x), the area from the start to x, worked out by an antiderivative. */
  area: (x: number) => number;
  /** f in Python, of t, with math imported. */
  python: string;
  start: number;
  areaText: string;
  /** Where the visual's point may stand. */
  points: number[];
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  areaView: { xMin: number; xMax: number; yMin: number; yMax: number };
};

const quarters = (lo: number, hi: number) => Array.from({ length: (hi - lo) * 4 + 1 }, (_, k) => lo + k / 4);

export const ACCUMULATE_CASES: Record<AccumulateName, AccumulateCase> = {
  "2t from 0": {
    f: (t) => 2 * t,
    area: (x) => x * x,
    python: "2 * t",
    start: 0,
    areaText: "A(x) = x²",
    points: quarters(-2, 2),
    view: { xMin: -2, xMax: 2, yMin: -4, yMax: 4 },
    areaView: { xMin: -2, xMax: 2, yMin: -1, yMax: 4 },
  },
  "cos t from 0": {
    f: Math.cos,
    area: Math.sin,
    python: "math.cos(t)",
    start: 0,
    areaText: "A(x) = sin x",
    points: quarters(-1, 6),
    view: { xMin: -1, xMax: 6, yMin: -2, yMax: 2 },
    areaView: { xMin: -1, xMax: 6, yMin: -2, yMax: 2 },
  },
  "1/t from 1": {
    f: (t) => (t <= 0 ? null : 1 / t),
    area: Math.log,
    python: "1 / t",
    start: 1,
    areaText: "A(x) = ln x",
    points: quarters(0, 4).slice(1),
    view: { xMin: 0, xMax: 4, yMin: -1, yMax: 3 },
    areaView: { xMin: 0, xMax: 4, yMin: -2, yMax: 2 },
  },
  "t² − 1 from 0": {
    f: (t) => t * t - 1,
    area: (x) => (x * x * x) / 3 - x,
    python: "t * t - 1",
    start: 0,
    areaText: "A(x) = x³/3 − x",
    points: quarters(-2, 2),
    view: { xMin: -2, xMax: 2, yMin: -2, yMax: 3 },
    areaView: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
  },
};

export const ACCUMULATE_NAMES = Object.keys(ACCUMULATE_CASES) as AccumulateName[];

// ---------------------------------------------------------------------------
// Substitution: one area, measured in x and in u

export type SubstitutionName = "2x cos(x²) on [0, 1.5]" | "3x² e^(x³) on [0, 1]" | "x / (1 + x²) on [0, 2]";

type SubstitutionCase = {
  fx: (x: number) => number;
  fu: (u: number) => number;
  /** Both integrands in Python, of x and of u, with math imported. */
  python: { fx: string; fu: string };
  a: number;
  b: number;
  /** The limits in u, g(a) and g(b). */
  ua: number;
  ub: number;
  uText: string;
  inU: string;
  exact: number;
  exactText: string;
  view: { xMin: number; xMax: number; yMin: number; yMax: number };
  uView: { xMin: number; xMax: number; yMin: number; yMax: number };
};

export const SUBSTITUTION_CASES: Record<SubstitutionName, SubstitutionCase> = {
  "2x cos(x²) on [0, 1.5]": {
    fx: (x) => 2 * x * Math.cos(x * x),
    fu: Math.cos,
    python: { fx: "2 * x * math.cos(x * x)", fu: "math.cos(u)" },
    a: 0,
    b: 1.5,
    ua: 0,
    ub: 2.25,
    uText: "u = x², du = 2x dx",
    inU: "cos u on [0, 2.25]",
    exact: Math.sin(2.25),
    exactText: "sin 2.25",
    view: { xMin: 0, xMax: 2, yMin: -2, yMax: 2 },
    uView: { xMin: 0, xMax: 3, yMin: -1, yMax: 2 },
  },
  "3x² e^(x³) on [0, 1]": {
    fx: (x) => 3 * x * x * Math.exp(x ** 3),
    fu: Math.exp,
    python: { fx: "3 * x * x * math.exp(x ** 3)", fu: "math.exp(u)" },
    a: 0,
    b: 1,
    ua: 0,
    ub: 1,
    uText: "u = x³, du = 3x² dx",
    inU: "eᵘ on [0, 1]",
    exact: Math.E - 1,
    exactText: "e − 1",
    view: { xMin: 0, xMax: 2, yMin: 0, yMax: 9 },
    uView: { xMin: 0, xMax: 2, yMin: 0, yMax: 3 },
  },
  "x / (1 + x²) on [0, 2]": {
    fx: (x) => x / (1 + x * x),
    fu: (u) => 1 / (2 * u),
    python: { fx: "x / (1 + x * x)", fu: "1 / (2 * u)" },
    a: 0,
    b: 2,
    ua: 1,
    ub: 5,
    uText: "u = 1 + x², du = 2x dx",
    inU: "1/(2u) on [1, 5]",
    exact: Math.log(5) / 2,
    exactText: "½ ln 5",
    view: { xMin: 0, xMax: 3, yMin: -1, yMax: 1 },
    uView: { xMin: 0, xMax: 6, yMin: -1, yMax: 1 },
  },
};

export const SUBSTITUTION_NAMES = Object.keys(SUBSTITUTION_CASES) as SubstitutionName[];

/** A midpoint sum of n rectangles for f over [a, b]. */
export function midpointSum(f: (x: number) => number, a: number, b: number, n: number): number {
  const width = (b - a) / n;
  let total = 0;
  for (let k = 0; k < n; k++) total += f(a + (k + 0.5) * width) * width;
  return total;
}

// ---------------------------------------------------------------------------
// Partial sums of a series

export type SeriesName = "1/n²" | "1/n" | "1/2ⁿ" | "(−1)ⁿ⁺¹/n" | "1/n!";

type SeriesCase = {
  /** The nth term, and in Python, of n. */
  term: (n: number) => number;
  python: string;
  /** The first n. */
  first: number;
  /** The sum, or null when the series diverges, and how it is written. */
  limit: number | null;
  limitText: string;
  story: string;
};

export const SERIES_CASES: Record<SeriesName, SeriesCase> = {
  "1/n²": {
    term: (n) => 1 / (n * n),
    python: "1 / (n * n)",
    first: 1,
    limit: (Math.PI * Math.PI) / 6,
    limitText: "π²/6",
    story: "The terms shrink like 1/n², fast enough: the integral test bounds the sum by 1 + ∫₁^∞ dx/x² = 2.",
  },
  "1/n": {
    term: (n) => 1 / n,
    python: "1 / n",
    first: 1,
    limit: null,
    limitText: "none",
    story:
      "The terms tend to 0, yet the sums pass every number in the end: they grow like ln N, about 2.3 more for each factor of ten.",
  },
  "1/2ⁿ": {
    term: (n) => 1 / 2 ** n,
    python: "1 / 2 ** n",
    first: 1,
    limit: 1,
    limitText: "1",
    story: "Each sum is 1 − 1/2ᴺ: half of the gap closes at every step, the geometric series.",
  },
  "(−1)ⁿ⁺¹/n": {
    term: (n) => (n % 2 === 1 ? 1 : -1) / n,
    python: "(1 if n % 2 == 1 else -1) / n",
    first: 1,
    limit: Math.log(2),
    limitText: "ln 2",
    story:
      "The signs alternate and the sizes shrink to 0, so the sums zigzag in on ln 2, never off by more than the next term, though the sizes alone add up to the harmonic series.",
  },
  "1/n!": {
    term: (n) => 1 / factorial(n),
    python: "1 / math.factorial(n)",
    first: 0,
    limit: Math.E,
    limitText: "e",
    story: "The Taylor series of eˣ at x = 1: the factorials grow so fast that ten terms give e to seven places.",
  },
};

export const SERIES_NAMES = Object.keys(SERIES_CASES) as SeriesName[];
export const SERIES_COUNTS = [1, 2, 3, 5, 10, 100, 1000] as const;

/** The partial sums of the first `count` terms: the sum of one term, of two, and so on. */
export function partialSums(name: SeriesName, count: number): number[] {
  const c = SERIES_CASES[name];
  const sums: number[] = [];
  let total = 0;
  for (let k = 0; k < count; k++) {
    total += c.term(c.first + k);
    sums.push(total);
  }
  return sums;
}
