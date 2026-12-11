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
export const mText = (m: readonly (readonly number[])[]) =>
  `rows ${m
    .map(vText)
    .join(", ")
    .replace(/, (?=[^,]*$)/, m.length > 2 ? ", and " : " and ")}`;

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
