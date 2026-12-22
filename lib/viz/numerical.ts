/**
 * What the visuals of Numerical methods and floating point show, worked out
 * here so the components only draw it, and checked against Python in
 * tests/unit/viz-numerical.test.ts: an eight-bit float read bit by bit, a
 * formula beside its stable rewrite, a long sum in fp32 added three ways,
 * a system of two equations whose right side wobbles, gradients in fp16
 * under a loss scale, elimination in a few decimal digits, four iterative
 * solvers on one system, and three ways to step a differential equation.
 * The generators of the module's questions use the same small functions
 * (content/numerical.ts).
 */
import { show } from "@/lib/viz/probability";

export { show };

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/* Floats. */

/** A binary format: a sign bit, `eb` bits of exponent and `fb` bits of fraction. */
export type Format = { eb: number; fb: number };

export const FP32: Format = { eb: 8, fb: 23 };
export const FP16: Format = { eb: 5, fb: 10 };
export const BF16: Format = { eb: 8, fb: 7 };
/** The eight-bit float of the first lesson: small enough to see every value. */
export const TINY: Format = { eb: 4, fb: 3 };

export const biasOf = ({ eb }: Format) => 2 ** (eb - 1) - 1;
/** The largest finite value of a format. */
export const largest = (f: Format) => (2 - 2 ** -f.fb) * 2 ** biasOf(f);
/** The smallest normal value above 0. */
export const smallestNormal = (f: Format) => 2 ** (1 - biasOf(f));
/** The smallest value above 0 of all, a subnormal. */
export const smallest = (f: Format) => 2 ** (1 - biasOf(f) - f.fb);

export type FloatKind = "zero" | "subnormal" | "normal" | "infinity" | "NaN";

/** What a pattern of bits means in a format: its three fields, its kind and its value. */
export function decodeFloat(bits: number, f: Format) {
  const fraction = bits % 2 ** f.fb;
  const E = Math.floor(bits / 2 ** f.fb) % 2 ** f.eb;
  const sign = Math.floor(bits / 2 ** (f.fb + f.eb)) % 2;
  const top = 2 ** f.eb - 1;
  const kind: FloatKind =
    E === top ? (fraction === 0 ? "infinity" : "NaN") : E > 0 ? "normal" : fraction === 0 ? "zero" : "subnormal";
  const size =
    kind === "NaN"
      ? NaN
      : kind === "infinity"
        ? Infinity
        : kind === "normal"
          ? (1 + fraction / 2 ** f.fb) * 2 ** (E - biasOf(f))
          : (fraction / 2 ** f.fb) * 2 ** (1 - biasOf(f));
  return { sign, E, fraction, kind, value: sign ? -size : size };
}

/** The power of two at or below |x|, for x not 0. */
export function floorLog2(x: number): number {
  let e = Math.floor(Math.log2(Math.abs(x)));
  while (2 ** e > Math.abs(x)) e--;
  while (2 ** (e + 1) <= Math.abs(x)) e++;
  return e;
}

/** A whole number nearest to x, and of two as near the even one. */
export function halfEven(x: number): number {
  const down = Math.floor(x);
  const rest = x - down;
  return rest < 0.5 || (rest === 0.5 && down % 2 === 0) ? down : down + 1;
}

/** Rounds x to `p` significant bits, ties to even, with no limit on its exponent. */
export function roundBits(x: number, p: number): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const unit = 2 ** (floorLog2(x) - p + 1);
  return halfEven(x / unit) * unit;
}

/** x as a format stores it: the nearest value it has, ties to even, with subnormals below the range and infinity above it. */
export function store(x: number, f: Format): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const e = Math.max(floorLog2(x), 1 - biasOf(f));
  const unit = 2 ** (e - f.fb);
  const y = halfEven(x / unit) * unit;
  return Math.abs(y) > largest(f) ? Math.sign(x) * Infinity : y;
}

/** Rounds x to `d` significant decimal digits. */
export const roundDigits = (x: number, d: number) => (x === 0 ? 0 : Number(x.toPrecision(d)));

/* An eight-bit float, bit by bit. */

/** Every value of the eight-bit float from 0 to its largest, in order. */
export const TINY_VALUES = Array.from({ length: 0x78 }, (_, bits) => decodeFloat(bits, TINY).value);

/** What the first lesson's visual says of a pattern: its fields, its value and the gap to the next value up in size. */
export function tinyView(bits: number) {
  const at = decodeFloat(bits, TINY);
  const finite = Number.isFinite(at.value);
  const e = at.kind === "normal" ? at.E - biasOf(TINY) : 1 - biasOf(TINY);
  return { ...at, exponent: e, gap: finite ? 2 ** (e - TINY.fb) : null };
}

/* A formula and its stable rewrite. */

type Rewrite = {
  /** What stands for x at step k, and how x is written. */
  x: (k: number) => number;
  written: (k: number) => string;
  most: number;
  plain: (x: number) => number;
  stable: (x: number) => number;
  /** The two formulas, as text, and as Python over x for the check. */
  words: [string, string];
  python: [string, string];
};

const ten = (k: number) => Number(`1e${k}`);

export const REWRITES: Record<string, Rewrite> = {
  "√(x + 1) − √x": {
    x: ten,
    written: (k) => `10^${k}`,
    most: 16,
    plain: (x) => Math.sqrt(x + 1) - Math.sqrt(x),
    stable: (x) => 1 / (Math.sqrt(x + 1) + Math.sqrt(x)),
    words: ["√(x + 1) − √x", "1 / (√(x + 1) + √x)"],
    python: ["math.sqrt(x + 1) - math.sqrt(x)", "1 / (math.sqrt(x + 1) + math.sqrt(x))"],
  },
  "(1 − cos x) / x²": {
    x: (k) => ten(-k),
    written: (k) => `10^−${k}`,
    most: 10,
    plain: (x) => (1 - Math.cos(x)) / (x * x),
    stable: (x) => 2 * (Math.sin(x / 2) / x) ** 2,
    words: ["(1 − cos x) / x²", "2 (sin(x/2) / x)²"],
    python: ["(1 - math.cos(x)) / (x * x)", "2 * (math.sin(x / 2) / x) ** 2"],
  },
  "eˣ − 1": {
    x: (k) => ten(-k),
    written: (k) => `10^−${k}`,
    most: 16,
    plain: (x) => Math.exp(x) - 1,
    stable: (x) => Math.expm1(x),
    words: ["exp(x) − 1", "expm1(x)"],
    python: ["math.exp(x) - 1", "math.expm1(x)"],
  },
  "Small root of t² − 2xt + 1": {
    x: ten,
    written: (k) => `10^${k}`,
    most: 12,
    plain: (x) => x - Math.sqrt(x * x - 1),
    stable: (x) => 1 / (x + Math.sqrt(x * x - 1)),
    words: ["x − √(x² − 1)", "1 / (x + √(x² − 1))"],
    python: ["x - math.sqrt(x * x - 1)", "1 / (x + math.sqrt(x * x - 1))"],
  },
};
export const REWRITE_NAMES = Object.keys(REWRITES);

/** The decimal digits two numbers share, from none to 16, by their relative difference. */
export function digitsRight(got: number, truth: number): number {
  if (got === truth) return 16;
  const off = Math.abs(got - truth) / Math.abs(truth);
  return Math.max(0, Math.min(16, -Math.log10(off)));
}

/** A formula at step k: its value as it stands, rewritten, and the digits of the first that are right. */
export function rewriteView(name: string, k: number) {
  const r = REWRITES[name];
  const x = r.x(k);
  const [plain, stable] = [r.plain(x), r.stable(x)];
  return { x, plain, stable, digits: digitsRight(plain, stable) };
}

/* A long sum in fp32. */

export const SUM_WAYS = ["In a row", "Pairwise", "Kahan"] as const;
export type SumWay = (typeof SUM_WAYS)[number];
/** The sums run to 2^SUM_MOST terms. */
export const SUM_MOST = 20;

const f32 = Math.fround;

/** The sum from `lo` up to `hi` of 1/i in fp32, halved again and again down to single terms. */
function pairwise32(lo: number, hi: number): number {
  if (hi - lo === 1) return f32(1 / lo);
  const mid = lo + (hi - lo) / 2;
  return f32(pairwise32(lo, mid) + pairwise32(mid, hi));
}

/**
 * 1 + 1/2 + 1/3 + … + 1/n in fp32 for n = 1, 2, 4 and on to 2^most, each
 * term stored in fp32 first: the running total, the pairwise sum and
 * Kahan's, with the sum of the same fp32 terms in fp64 for the truth.
 */
export function harmonicSums(most = SUM_MOST) {
  const rows: { n: number; truth: number; sums: Record<SumWay, number> }[] = [];
  let [row, kahan, c, truth, pairs] = [0, 0, 0, 0, 0];
  let next = 1;
  for (let i = 1; next <= 2 ** most; i++) {
    const x = f32(1 / i);
    truth += x;
    row = f32(row + x);
    const y = f32(x - c);
    const t = f32(kahan + y);
    c = f32(f32(t - kahan) - y);
    kahan = t;
    if (i === next) {
      // 1 to n is 1 to n/2 and the rest, so each pairwise sum is built from the last.
      pairs = i === 1 ? x : f32(pairs + pairwise32(i / 2 + 1, i + 1));
      rows.push({ n: i, truth, sums: { "In a row": row, Pairwise: pairs, Kahan: kahan } });
      next *= 2;
    }
  }
  return rows;
}

/* Two equations, and a right side that wobbles. */

/** The systems x + y = 2, x + (1 + d) y = 2 + d, whose answer is x = y = 1, by how far apart the two lines lean. */
export const LEANS = { "Far apart": 2, Closer: 0.5, "Nearly parallel": 0.1 } as const;
export type Lean = keyof typeof LEANS;
export const LEAN_NAMES = Object.keys(LEANS) as Lean[];

/** The condition number of a 2 by 2 matrix: its largest singular value over its smallest. */
export function cond2(a: number, b: number, c: number, d: number): number {
  const [t, det] = [a * a + b * b + c * c + d * d, Math.abs(a * d - b * c)];
  const top = (t + Math.sqrt(Math.max(t * t - 4 * det * det, 0))) / 2;
  return top / det;
}

/** The answer when the second right side is off by `e`, with the relative change going in and coming out. */
export function leanView(name: Lean, e: number) {
  const d = LEANS[name];
  const [x, y] = [1 - e / d, 1 + e / d];
  return {
    d,
    x,
    y,
    kappa: cond2(1, 1, 1, 1 + d),
    into: Math.abs(e) / Math.hypot(2, 2 + d),
    out: Math.hypot(x - 1, y - 1) / Math.SQRT2,
  };
}

/* Gradients in fp16 under a loss scale. */

/** Eight gradients of a network, from its first layers to its last: sizes far apart. */
export const GRADIENTS = [3e-9, 4e-8, 5e-7, 6e-6, 7e-5, 8e-4, 9e-3, 0.02] as const;
export const SCALE_MOST = 24;

export type Fate = "lost" | "few bits" | "kept" | "overflow";

/** Each gradient multiplied by 2^s, stored in fp16, and divided by 2^s again in fp32. */
export function scaledGradients(s: number) {
  return GRADIENTS.map((g) => {
    const scaled = g * 2 ** s;
    const stored = store(scaled, FP16);
    const fate: Fate =
      stored === 0
        ? "lost"
        : !Number.isFinite(stored)
          ? "overflow"
          : stored < smallestNormal(FP16)
            ? "few bits"
            : "kept";
    return { g, scaled, stored, back: stored / 2 ** s, fate };
  });
}

/* Elimination in a few digits. */

/** Solves εx + y = 1, x + y = 2 by elimination in d significant digits, with or without exchanging the rows first. */
export function pivotSteps(k: number, d: number, swap: boolean) {
  const eps = ten(-k);
  const r = (x: number) => roundDigits(x, d);
  const [top, bottom] = swap
    ? [
        [1, 1, 2],
        [eps, 1, 1],
      ]
    : [
        [eps, 1, 1],
        [1, 1, 2],
      ];
  const m = r(bottom[0] / top[0]);
  const u = r(bottom[1] - r(m * top[1]));
  const c = r(bottom[2] - r(m * top[2]));
  const y = r(c / u);
  const x = r(r(top[2] - r(top[1] * y)) / top[0]);
  return { eps, top, bottom, m, u, c, x, y, truth: { x: 1 / (1 - eps), y: (1 - 2 * eps) / (1 - eps) } };
}

/* Four iterative solvers on one system. */

export const SOLVERS = ["Jacobi", "Gauss–Seidel", "Conjugate gradients", "Preconditioned"] as const;
export type Solver = (typeof SOLVERS)[number];
/** The three systems by what is on their diagonal, and whether each unknown is in a unit of its own. */
export const SYSTEMS = {
  "Strong diagonal": { diagonal: 3, scaled: false },
  "Weak diagonal": { diagonal: 2.1, scaled: false },
  "Badly scaled": { diagonal: 2.1, scaled: true },
} as const;
export type SystemName = keyof typeof SYSTEMS;
export const SYSTEM_NAMES = Object.keys(SYSTEMS) as SystemName[];
export const SOLVER_STEPS = 60;
export const UNKNOWNS = 40;

/** The unit of unknown i: from 1 to 30 in a jumbled order in the badly scaled system, and 1 in the others. */
const unit = (name: SystemName, i: number) => (SYSTEMS[name].scaled ? ((11 * i) % 30) + 1 : 1);

/**
 * A chain of 40 unknowns, each tied to its neighbours: T has the system's
 * diagonal, and −1 beside it. The badly scaled one is S T S, with S the
 * diagonal matrix of the units.
 */
export function systemOf(name: SystemName): number[][] {
  const at = (i: number, j: number) => (i === j ? SYSTEMS[name].diagonal : Math.abs(i - j) === 1 ? -1 : 0);
  return Array.from({ length: UNKNOWNS }, (_, i) =>
    Array.from({ length: UNKNOWNS }, (_, j) => at(i, j) * unit(name, i) * unit(name, j)),
  );
}

/** The answer each system is built to have: 1 to 11 in a jumbled order, in the units of the unknowns. */
export const answerOf = (name: SystemName) =>
  Array.from({ length: UNKNOWNS }, (_, i) => (((7 * i) % 11) + 1) / unit(name, i));

const times = (A: readonly number[][], x: readonly number[]) => A.map((row) => sum(row.map((a, j) => a * x[j])));
const dotted = (u: readonly number[], v: readonly number[]) => sum(u.map((a, i) => a * v[i]));

/** Conjugate gradients from 0, with the diagonal of `M` as its preconditioner: every x it passes through. */
export function conjugateGradients(A: number[][], b: number[], M: number[], steps: number): number[][] {
  let x = b.map(() => 0);
  let r = [...b];
  let z = r.map((v, i) => v / M[i]);
  let p = [...z];
  let rz = dotted(r, z);
  const path = [x];
  for (let k = 0; k < steps; k++) {
    const Ap = times(A, p);
    const pAp = dotted(p, Ap);
    if (rz === 0 || pAp === 0) {
      path.push(x);
      continue;
    }
    const alpha = rz / pAp;
    x = x.map((v, i) => v + alpha * p[i]);
    r = r.map((v, i) => v - alpha * Ap[i]);
    z = r.map((v, i) => v / M[i]);
    const next = dotted(r, z);
    p = z.map((v, i) => v + (next / rz) * p[i]);
    rz = next;
    path.push(x);
  }
  return path;
}

/** The length of the error after each step, as a share of the first, started from 0. */
export function solverErrors(name: SystemName, solver: Solver, steps = SOLVER_STEPS): number[] {
  const A = systemOf(name);
  const answer = answerOf(name);
  const b = times(A, answer);
  const size = (x: readonly number[]) => Math.sqrt(sum(x.map((v, i) => (v - answer[i]) ** 2)) / dotted(answer, answer));
  if (solver === "Conjugate gradients" || solver === "Preconditioned") {
    const M = A.map((row, i) => (solver === "Preconditioned" ? row[i] : 1));
    return conjugateGradients(A, b, M, steps).map(size);
  }
  let x = b.map(() => 0);
  const errors = [size(x)];
  for (let k = 0; k < steps; k++) {
    const old = x;
    x = [...x];
    for (let i = 0; i < A.length; i++) {
      const from = solver === "Jacobi" ? old : x;
      x[i] = (b[i] - sum(A[i].map((a, j) => (j === i ? 0 : a * from[j])))) / A[i][i];
    }
    errors.push(size(x));
  }
  return errors;
}

/* Stepping a differential equation. */

export const STEPPERS = ["Euler", "Runge–Kutta 4", "Implicit Euler"] as const;
export type Stepper = (typeof STEPPERS)[number];
/** The pulls of y′ = −λ(y − cos t), from slack to stiff. */
export const PULLS = [1, 5, 20] as const;
export const STEP_SIZES = [0.5, 0.25, 0.125, 0.0625] as const;
export const ODE_END = 4;

/** The slope of the equation: y is pulled towards cos t, λ times as fast as it is far from it. */
export const pullSlope = (lambda: number, t: number, y: number) => -lambda * (y - Math.cos(t));

/** The exact solution from y(0) = 0. */
export function pullExact(lambda: number, t: number): number {
  const steady = (s: number) => (lambda * (lambda * Math.cos(s) + Math.sin(s))) / (lambda * lambda + 1);
  return steady(t) - steady(0) * Math.exp(-lambda * t);
}

/** One step of size h from (t, y). */
export function stepOnce(way: Stepper, lambda: number, t: number, y: number, h: number): number {
  const f = (s: number, v: number) => pullSlope(lambda, s, v);
  if (way === "Euler") return y + h * f(t, y);
  // y₁ = y + h f(t + h, y₁) is linear in y₁ here, so it is solved exactly.
  if (way === "Implicit Euler") return (y + h * lambda * Math.cos(t + h)) / (1 + h * lambda);
  const k1 = f(t, y);
  const k2 = f(t + h / 2, y + (h / 2) * k1);
  const k3 = f(t + h / 2, y + (h / 2) * k2);
  const k4 = f(t + h, y + h * k3);
  return y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
}

/** Every point from t = 0 to 4, and the largest error among them. */
export function stepPath(way: Stepper, lambda: number, h: number) {
  const points = [{ t: 0, y: 0 }];
  const n = Math.round(ODE_END / h);
  for (let k = 0; k < n; k++) points.push({ t: (k + 1) * h, y: stepOnce(way, lambda, k * h, points[k].y, h) });
  const worst = Math.max(...points.map(({ t, y }) => Math.abs(y - pullExact(lambda, t))));
  return { points, worst };
}
