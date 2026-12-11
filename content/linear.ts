/**
 * Vectors and matrices for the linear algebra lessons' generators, each
 * written three ways: as TeX for a prompt, as Python for a check, and as
 * plain text with a true minus sign for an explanation. Matrices are lists
 * of rows, and exact fractions are pairs p/q in lowest terms.
 */
import type { Rng } from "@/engine/review/random";

export type Vec = number[];
export type Mat = number[][];

/** A number with a true minus sign, for words. */
export const s = (n: number | string) => String(n).replace(/-/g, "−");

/** A vector for a prompt's maths: (2, -1, 3). */
export const vTex = (v: readonly number[]) => `(${v.join(", ")})`;
/** A vector for words: (2, −1, 3). */
export const vText = (v: readonly number[]) => `(${v.map(s).join(", ")})`;
/** A vector for Python: [2, -1, 3]. */
export const vPy = (v: readonly number[]) => `[${v.join(", ")}]`;

/** A matrix for a prompt's maths, with round brackets. */
export const mTex = (m: readonly (readonly (number | string)[])[]) =>
  `\\begin{pmatrix} ${m.map((r) => r.join(" & ")).join(" \\\\ ")} \\end{pmatrix}`;
/** A matrix for Python: [[1, 2], [3, 4]]. */
export const mPy = (m: readonly (readonly number[])[]) => `[${m.map(vPy).join(", ")}]`;
/** A matrix for words: the rows (1, 2) and (3, 4). */
export const mText = (m: readonly (readonly number[])[]) => {
  const rows = m.map(vText);
  return `rows ${rows.length > 2 ? `${rows.slice(0, -1).join(", ")}, and ${rows[rows.length - 1]}` : rows.join(" and ")}`;
};

export const dotOf = (u: readonly number[], v: readonly number[]) => u.reduce((t, x, i) => t + x * v[i], 0) + 0;
export const plus = (u: readonly number[], v: readonly number[]) => u.map((x, i) => x + v[i] + 0);
export const times = (a: number, v: readonly number[]) => v.map((x) => a * x + 0);
export const matVec = (m: readonly (readonly number[])[], v: readonly number[]) => m.map((r) => dotOf(r, v));
export const transpose = (m: readonly (readonly number[])[]) => m[0].map((_, j) => m.map((r) => r[j]));
export const matMul = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) =>
  a.map((r) => transpose(b).map((c) => dotOf(r, c)));
export const det2 = (m: readonly (readonly number[])[]) => m[0][0] * m[1][1] - m[0][1] * m[1][0] + 0;
export const det3 = (m: readonly (readonly number[])[]) =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
  m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
  m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]) +
  0;

/** A whole number from lo to hi, not 0. */
export function nz(rng: Rng, lo: number, hi: number): number {
  for (;;) {
    const n = rng.int(lo, hi);
    if (n !== 0) return n;
  }
}

/** A vector of n whole numbers from lo to hi. */
export const randomVec = (rng: Rng, n: number, lo = -4, hi = 5) => Array.from({ length: n }, () => rng.int(lo, hi));

/** A matrix of whole numbers from lo to hi. */
export const randomMat = (rng: Rng, rows: number, columns: number, lo = -3, hi = 4) =>
  Array.from({ length: rows }, () => randomVec(rng, columns, lo, hi));

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** p/q in lowest terms with the sign on top. */
export function reduce(p: number, q: number): [number, number] {
  const g = gcd(p, q) || 1;
  const sign = q < 0 ? -1 : 1;
  return [(sign * p) / g + 0, (sign * q) / g];
}

/** p/q as the expression checker writes it: a whole number, or \frac with any minus sign in front. */
export function fracTex(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

/** p/q for words: 2/7, −1/2, 4. */
export function fracText(p: number, q: number): string {
  const [n, d] = reduce(p, q);
  return s(d === 1 ? String(n) : `${n}/${d}`);
}

/** Python's Fraction, for checks. */
export const F = "__import__('fractions').Fraction";

/** Whole-number vectors whose length is whole: (1, 2, 2) has length 3. */
export const WHOLE_LENGTHS: [Vec, number][] = [
  [[1, 2, 2], 3],
  [[2, 3, 6], 7],
  [[1, 4, 8], 9],
  [[4, 4, 7], 9],
  [[2, 6, 9], 11],
  [[6, 6, 7], 11],
  [[3, 4, 12], 13],
  [[2, 10, 11], 15],
  [[2, 5, 14], 15],
  [[1, 12, 12], 17],
  [[8, 9, 12], 17],
  [[4, 8, 19], 21],
  [[3, 4], 5],
  [[5, 12], 13],
  [[8, 15], 17],
  [[7, 24], 25],
];

/** One of WHOLE_LENGTHS, its entries shuffled and given random signs. */
export function wholeLength(rng: Rng, dims?: number): [Vec, number] {
  const choices = dims ? WHOLE_LENGTHS.filter(([v]) => v.length === dims) : WHOLE_LENGTHS;
  const [v, length] = rng.pick(choices);
  return [rng.shuffle(v).map((x) => (rng.int(0, 1) === 0 ? x : -x)), length];
}

/**
 * Exact linear algebra in Python, for the checks of Linear algebra II:
 * matrices of Fractions, reduced row echelon form with its pivot columns,
 * rank, the special solutions, determinants, inverses, products and
 * characteristic polynomials, so each answer is worked out again in real
 * Python rather than trusted from the generator.
 */
export const LA_PY = String.raw`
from fractions import Fraction as F
import math, itertools
def M(a): return [[F(x) for x in r] for r in a]
def T(a): return [list(c) for c in zip(*a)]
def mul(a, b): return [[sum(F(x) * y for x, y in zip(r, c)) for c in zip(*b)] for r in a]
def mv(a, x): return [sum(F(p) * q for p, q in zip(r, x)) for r in a]
def dot(u, v): return sum(F(p) * q for p, q in zip(u, v))
def eye(n): return [[F(int(i == j)) for j in range(n)] for i in range(n)]
def rref(a):
    m = M(a)
    piv = []
    r = 0
    for c in range(len(m[0])):
        p = next((i for i in range(r, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[r], m[p] = m[p], m[r]
        m[r] = [x / m[r][c] for x in m[r]]
        for i in range(len(m)):
            if i != r and m[i][c] != 0:
                m[i] = [x - m[i][c] * y for x, y in zip(m[i], m[r])]
        piv.append(c)
        r += 1
        if r == len(m):
            break
    return m, piv
def rank(a): return len(rref(a)[1])
def null(a):
    m, piv = rref(a)
    n = len(m[0])
    out = []
    for f in [c for c in range(n) if c not in piv]:
        x = [F(0)] * n
        x[f] = F(1)
        for i, p in enumerate(piv):
            x[p] = -m[i][f]
        out.append(x)
    return out
def det(a):
    a = M(a)
    if len(a) == 1:
        return a[0][0]
    return sum((-1) ** j * a[0][j] * det([r[:j] + r[j + 1:] for r in a[1:]]) for j in range(len(a)))
def inv(a):
    n = len(a)
    m, piv = rref([list(r) + e for r, e in zip(M(a), eye(n))])
    return [r[n:] for r in m]
def solve(a, b): return mv(inv(a), b)
def charpoly(a):
    n = len(a)
    return [det([[F(a[i][j]) - (s if i == j else 0) for j in range(n)] for i in range(n)]) for s in range(n + 1)]
def sv2(a):
    g = mul(T(a), a)
    t, d = g[0][0] + g[1][1], g[0][0] * g[1][1] - g[0][1] * g[1][0]
    r = math.sqrt(max(t * t - 4 * d, 0))
    return [math.sqrt(max((t + r) / 2, 0)), math.sqrt(max((t - r) / 2, 0))]
def pinv_solve(a, b):
    m, piv = rref(a)
    r = T([m[i] for i in range(len(piv))])
    g = mul(T(a), a)
    c = solve(mul(T(r), mul(g, r)), mv(T(r), mv(T(a), b)))
    return mv(r, c)
def pinv(a): return T([pinv_solve(a, e) for e in eye(len(a))])
def out(x):
    if isinstance(x, (list, tuple)):
        return [out(y) for y in x]
    if isinstance(x, F):
        return int(x) if x.denominator == 1 else float(x)
    return x
`;

/** A Python check, worked out with LA_PY: the value of `expr`, with Fractions as numbers. */
export const py = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(LA_PY)}, env), env["out"](eval(${JSON.stringify(expr)}, env)))[1])({})`;

/** A Python check for an exact answer, worked out with LA_PY: `expr` as a Fraction's text, such as "-3/4". */
export const pyq = (expr: string) =>
  `(lambda env: (exec(${JSON.stringify(LA_PY)}, env), str(env["F"](eval(${JSON.stringify(expr)}, env))))[1])({})`;

/**
 * A square matrix of whole numbers with determinant 1 or −1, so its inverse
 * is whole too: the identity changed by random row additions and a row
 * exchange or two, with every entry kept to at most `size` in size.
 */
export function unimodular(rng: Rng, n: number, size = 4, steps = 2 * n): Mat {
  for (;;) {
    const m: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
    for (let k = 0; k < steps; k++) {
      const i = rng.int(0, n - 1);
      const j = (i + rng.int(1, n - 1)) % n;
      const c = nz(rng, -2, 2);
      m[i] = m[i].map((x, t) => x + c * m[j][t]);
    }
    if (rng.int(0, 1) === 1) {
      const i = rng.int(0, n - 1);
      const j = (i + 1) % n;
      [m[i], m[j]] = [m[j], m[i]];
    }
    const flat = m.flat();
    if (flat.every((x) => Math.abs(x) <= size) && flat.filter((x) => x !== 0).length > n)
      return m.map((r) => r.map((x) => x + 0));
  }
}

/** Whole-number vectors in n dimensions spanning a space of dimension exactly `rank`, in random order: `count` of them. */
export function spanningSet(rng: Rng, n: number, rank: number, count: number, lo = -3, hi = 3): Mat {
  for (;;) {
    const base = Array.from({ length: rank }, () => randomVec(rng, n, lo, hi));
    const rest = Array.from({ length: count - rank }, () => {
      const w = base.map(() => rng.int(-2, 2));
      return base[0].map((_, i) => base.reduce((t, b, k) => t + w[k] * b[i], 0) + 0);
    });
    const all = rng.shuffle([...base, ...rest]);
    if (all.some((v) => v.every((x) => x === 0))) continue;
    if (rankOfWhole(base) === rank) return all;
  }
}

/** The rank of a matrix of whole numbers (as rows), by elimination with exact fractions as floats kept small. */
export function rankOfWhole(rows: Mat): number {
  const m = rows.map((r) => [...r]);
  let rank = 0;
  for (let c = 0; c < (m[0]?.length ?? 0) && rank < m.length; c++) {
    const p = m.findIndex((r, i) => i >= rank && r[c] !== 0);
    if (p < 0) continue;
    [m[rank], m[p]] = [m[p], m[rank]];
    for (let i = rank + 1; i < m.length; i++) {
      const [a, b] = [m[rank][c], m[i][c]];
      m[i] = m[i].map((x, t) => a * x - b * m[rank][t]);
    }
    rank += 1;
  }
  return rank;
}
