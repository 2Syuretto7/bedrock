/**
 * What the recursion-tree visual shows, worked out here so that the tests
 * can hold it against real Python (tests/unit/viz-dsa.test.ts): the tree of
 * calls of T(n) = aT(n/b) + n^d with T(1) = 1, level by level, for n a
 * power of b. Level i has a^i calls on inputs of size n/b^i, each doing
 * (n/b^i)^d work; the leaves, inputs of size 1, cost 1 each.
 */

export type Recurrence = {
  name: string;
  a: number;
  b: number;
  d: number;
  /** The recurrence in words a screen reader can say and a learner can read. */
  text: string;
};

export const RECURRENCES: Recurrence[] = [
  { name: "Binary search", a: 1, b: 2, d: 0, text: "T(n) = T(n/2) + 1" },
  { name: "Quickselect, lucky", a: 1, b: 2, d: 1, text: "T(n) = T(n/2) + n" },
  { name: "Merge sort", a: 2, b: 2, d: 1, text: "T(n) = 2T(n/2) + n" },
  { name: "Karatsuba", a: 3, b: 2, d: 1, text: "T(n) = 3T(n/2) + n" },
  { name: "Four halves", a: 4, b: 2, d: 1, text: "T(n) = 4T(n/2) + n" },
  { name: "Two halves, n²", a: 2, b: 2, d: 2, text: "T(n) = 2T(n/2) + n²" },
];

export const RECURRENCE_NAMES = RECURRENCES.map((r) => r.name);

/** One level of the tree: how many calls, the size of each, the work each does, and the level's work in all. */
export type TreeLevel = { level: number; calls: number; size: number; each: number; total: number };

/** Every level of the tree for n = b^k, the root first and the leaves last. */
export function treeLevels(r: Recurrence, k: number): TreeLevel[] {
  const n = r.b ** k;
  return Array.from({ length: k + 1 }, (_, i) => {
    const calls = r.a ** i;
    const size = n / r.b ** i;
    const each = i === k ? 1 : size ** r.d;
    return { level: i, calls, size, each, total: calls * each };
  });
}

/** T(n) for n = b^k: every level's work added up. */
export function treeTotal(r: Recurrence, k: number): number {
  return treeLevels(r, k).reduce((sum, l) => sum + l.total, 0);
}

/** Which levels do most of the work, by the master theorem: a against b^d. */
export function dominant(r: Recurrence): "top" | "even" | "leaves" {
  const bd = r.b ** r.d;
  return r.a < bd ? "top" : r.a === bd ? "even" : "leaves";
}

/** The answer the master theorem gives, in plain text. */
export function growth(r: Recurrence): string {
  const shape = dominant(r);
  const power = (p: number) => (p === 0 ? "1" : p === 1 ? "n" : p === 2 ? "n²" : `n^${p}`);
  if (shape === "top") return `Θ(${power(r.d)})`;
  if (shape === "even") return r.d === 0 ? "Θ(log n)" : `Θ(${power(r.d)} log n)`;
  const exponent = Math.log(r.a) / Math.log(r.b);
  return Number.isInteger(exponent) ? `Θ(${power(exponent)})` : `Θ(n^${exponent.toFixed(3)})`;
}

/** The program the visual stands for, which works T(n) out by calling itself. */
export function recurrenceProgram(r: Recurrence, k: number): string[] {
  const calls = r.a === 1 ? `T(n // ${r.b})` : `${r.a} * T(n // ${r.b})`;
  const work = r.d === 0 ? "1" : r.d === 1 ? "n" : `n ** ${r.d}`;
  return [
    "def T(n):",
    "    if n == 1:",
    "        return 1",
    `    return ${calls} + ${work}`,
    "",
    "",
    `print(T(${r.b ** k}))`,
  ];
}
