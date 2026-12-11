/**
 * Linear algebra for the visuals of Linear algebra I: exact fractions,
 * vectors in the plane and their combinations, 2 by 2 matrices as maps,
 * elimination on a system step by step, the determinant and inverse of a
 * 2 by 2 matrix, and the factors L and U. Pure, and safe to send to the
 * browser; tests/unit/viz-linear.test.ts checks every number here against
 * Python's own fractions.
 */

/** An exact fraction n/d in lowest terms, with d > 0. */
export type Q = { n: number; d: number };

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

export function q(n: number, d = 1): Q {
  if (d === 0) throw new Error("A fraction cannot have 0 below the line");
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  // Adding 0 turns −0 into 0.
  return { n: (s * n) / g + 0, d: (s * d) / g };
}

export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const div = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const isZero = (a: Q) => a.n === 0;

/** A fraction as the lessons write it, with a true minus sign: 3, −1/2. */
export const qText = (a: Q) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`).replace("-", "−");

/** A fraction as Python's Fraction would print it, for the tests: 3, -1/2. */
export const qPython = (a: Q) => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

/** A whole number with a true minus sign. */
export const signed = (n: number) => String(n).replace("-", "−");

/** A vector as the lessons write it: (2, −1). */
export const vecText = (v: readonly number[]) => `(${v.map(signed).join(", ")})`;

// Vectors.

export type Vec2 = readonly [number, number];

export const VECTOR_NAMES = ["(2, 1)", "(1, 2)", "(−1, 2)", "(2, −2)", "(0, 2)"] as const;
export type VectorName = (typeof VECTOR_NAMES)[number];
export const VECTORS: Record<VectorName, Vec2> = {
  "(2, 1)": [2, 1],
  "(1, 2)": [1, 2],
  "(−1, 2)": [-1, 2],
  "(2, −2)": [2, -2],
  "(0, 2)": [0, 2],
};
export const SCALARS = [-2, -1, 0, 1, 2] as const;

/** Every whole-number result below adds 0, which turns −0 into 0. */
export const combine = (a: number, u: Vec2, b: number, v: Vec2): Vec2 => [
  a * u[0] + b * v[0] + 0,
  a * u[1] + b * v[1] + 0,
];
export const dot = (u: readonly number[], v: readonly number[]) => u.reduce((sum, x, i) => sum + x * v[i], 0) + 0;

/** A length exactly when it is a whole number, and otherwise as a square root with its value: √5 ≈ 2.236. */
export function lengthText(v: readonly number[]): string {
  const square = dot(v, v);
  const root = Math.round(Math.sqrt(square));
  return root * root === square ? String(root) : `√${square} ≈ ${Math.sqrt(square).toFixed(3)}`;
}

/** The angle between two vectors in degrees, to one decimal place; null when either is the zero vector. */
export function angleDegrees(u: readonly number[], v: readonly number[]): number | null {
  const size = Math.sqrt(dot(u, u) * dot(v, v));
  if (size === 0) return null;
  const cos = Math.min(1, Math.max(-1, dot(u, v) / size));
  return Math.round((Math.acos(cos) * 1800) / Math.PI) / 10;
}

// Matrices as maps of the plane.

export type Mat2 = readonly [readonly [number, number], readonly [number, number]];

export const MAP_NAMES = ["Stretch", "Rotate", "Shear", "Reflect", "Flatten"] as const;
export type MapName = (typeof MAP_NAMES)[number];
export const MAPS: Record<MapName, { m: Mat2; story: string }> = {
  Stretch: {
    m: [
      [2, 0],
      [0, 1],
    ],
    story: "It doubles every x-coordinate and leaves every y-coordinate alone.",
  },
  Rotate: {
    m: [
      [0, -1],
      [1, 0],
    ],
    story: "It turns every vector a quarter turn anticlockwise about the origin.",
  },
  Shear: {
    m: [
      [1, 1],
      [0, 1],
    ],
    story: "It slides each point sideways by its height, so the square leans over.",
  },
  Reflect: {
    m: [
      [0, 1],
      [1, 0],
    ],
    story: "It swaps the two coordinates, reflecting the plane in the line y = x.",
  },
  Flatten: {
    m: [
      [1, 2],
      [1, 2],
    ],
    story: "Both columns lie on the line y = x, so every vector lands on that line: the square is flattened.",
  },
};
export const MAP_POINTS = ["(1, 0)", "(0, 1)", "(1, 1)", "(2, 1)", "(−1, 2)"] as const;
export type MapPoint = (typeof MAP_POINTS)[number];
export const POINTS: Record<MapPoint, Vec2> = {
  "(1, 0)": [1, 0],
  "(0, 1)": [0, 1],
  "(1, 1)": [1, 1],
  "(2, 1)": [2, 1],
  "(−1, 2)": [-1, 2],
};

export const column = (m: Mat2, j: 0 | 1): Vec2 => [m[0][j], m[1][j]];
export const apply = (m: Mat2, x: Vec2): Vec2 => [dot(m[0], x), dot(m[1], x)];

// Elimination, step by step, on an augmented matrix [A | b].

export type Row = Q[];
export type Op =
  | { kind: "swap"; a: number; b: number }
  /** Row `target` minus `factor` times row `source`. */
  | { kind: "subtract"; target: number; source: number; factor: Q };
export type Step = { op: Op | null; rows: Row[]; words: string };

export const toRows = (numbers: readonly (readonly number[])[]): Row[] => numbers.map((row) => row.map((x) => q(x)));

function opWords(op: Op): string {
  if (op.kind === "swap") return `Swap row ${op.a + 1} and row ${op.b + 1}, as the pivot place holds 0.`;
  const negative = op.factor.n < 0;
  const size = qText(q(Math.abs(op.factor.n), op.factor.d));
  return `Row ${op.target + 1} ${negative ? "+" : "−"} ${size === "1" ? "" : `${size} × `}row ${op.source + 1}, to make a 0 below the pivot.`;
}

export function applyOp(rows: Row[], op: Op): Row[] {
  const next = rows.map((r) => [...r]);
  if (op.kind === "swap") [next[op.a], next[op.b]] = [next[op.b], next[op.a]];
  else next[op.target] = rows[op.target].map((x, j) => sub(x, mul(op.factor, rows[op.source][j])));
  return next;
}

/**
 * Forward elimination on [A | b], with a row swap only when a pivot place
 * holds 0: each step with its row operation and the matrix after it. The
 * last column is the right-hand side.
 */
export function eliminate(start: Row[]): { steps: Step[]; pivots: number[] } {
  const steps: Step[] = [{ op: null, rows: start, words: "The system as an augmented matrix: A, then b." }];
  let rows = start;
  const unknowns = start[0].length - 1;
  const pivots: number[] = [];
  let r = 0;
  for (let c = 0; c < unknowns && r < rows.length; c++) {
    const p = rows.findIndex((row, i) => i >= r && !isZero(row[c]));
    if (p === -1) continue;
    if (p !== r) {
      const op: Op = { kind: "swap", a: r, b: p };
      rows = applyOp(rows, op);
      steps.push({ op, rows, words: opWords(op) });
    }
    for (let i = r + 1; i < rows.length; i++) {
      if (isZero(rows[i][c])) continue;
      const op: Op = { kind: "subtract", target: i, source: r, factor: div(rows[i][c], rows[r][c]) };
      rows = applyOp(rows, op);
      steps.push({ op, rows, words: opWords(op) });
    }
    pivots.push(c);
    r += 1;
  }
  return { steps, pivots };
}

/** Each unknown as c + t × (its coefficient of t), where t is the one free unknown, if there is one. */
export type Affine = { c: Q; t: Q };

export type Outcome =
  { kind: "one"; values: Q[] } | { kind: "none"; row: number } | { kind: "many"; free: number; values: Affine[] };

/** What the eliminated matrix says: one solution, none, or a line of them with one free unknown. */
export function outcome(rows: Row[], pivots: number[]): Outcome {
  const unknowns = rows[0].length - 1;
  const bad = rows.findIndex((row) => row.slice(0, unknowns).every(isZero) && !isZero(row[unknowns]));
  if (bad !== -1) return { kind: "none", row: bad };
  const free = Array.from({ length: unknowns }, (_, j) => j).filter((j) => !pivots.includes(j));
  if (free.length > 1) throw new Error("The visual shows at most one free unknown");
  const values: Affine[] = Array.from({ length: unknowns }, () => ({ c: q(0), t: q(0) }));
  if (free.length === 1) values[free[0]] = { c: q(0), t: q(1) };
  // Back substitution, from the last pivot up.
  for (let i = pivots.length - 1; i >= 0; i--) {
    const c = pivots[i];
    const row = rows[i];
    let constant = row[unknowns];
    let slope = q(0);
    for (let j = c + 1; j < unknowns; j++) {
      constant = sub(constant, mul(row[j], values[j].c));
      slope = sub(slope, mul(row[j], values[j].t));
    }
    values[c] = { c: div(constant, row[c]), t: div(slope, row[c]) };
  }
  if (free.length === 1) return { kind: "many", free: free[0], values };
  return { kind: "one", values: values.map((v) => v.c) };
}

/** c + kt as the lessons write it: 3 − 2t, t, 1/2. */
export function affineText({ c, t }: Affine): string {
  if (isZero(t)) return qText(c);
  const size = qText(q(Math.abs(t.n), t.d));
  const term = `${size === "1" ? "" : size}t`;
  if (isZero(c)) return t.n < 0 ? `−${term}` : term;
  return `${qText(c)} ${t.n < 0 ? "−" : "+"} ${term}`;
}

export const SYSTEM_NAMES = ["One solution", "A zero pivot", "No solution", "Infinitely many"] as const;
export type SystemName = (typeof SYSTEM_NAMES)[number];
export const SYSTEMS: Record<SystemName, number[][]> = {
  "One solution": [
    [1, 1, 1, 6],
    [2, 1, -1, 1],
    [1, -1, 2, 5],
  ],
  "A zero pivot": [
    [0, 2, 1, 7],
    [1, 1, 1, 6],
    [2, 1, 3, 13],
  ],
  "No solution": [
    [1, 1, 1, 3],
    [1, 2, 3, 6],
    [2, 3, 4, 10],
  ],
  "Infinitely many": [
    [1, 1, 1, 3],
    [1, 2, 3, 6],
    [2, 3, 4, 9],
  ],
};

export const UNKNOWNS = ["x", "y", "z"];

/** An equation of a row as the lessons write it: x + 2y − z = 4. */
export function equationText(row: readonly Q[]): string {
  const unknowns = row.length - 1;
  const terms: string[] = [];
  for (let j = 0; j < unknowns; j++) {
    const a = row[j];
    if (isZero(a)) continue;
    const size = qText(q(Math.abs(a.n), a.d));
    const body = `${size === "1" ? "" : size}${UNKNOWNS[j]}`;
    terms.push(terms.length === 0 ? (a.n < 0 ? `−${body}` : body) : `${a.n < 0 ? "−" : "+"} ${body}`);
  }
  return `${terms.length ? terms.join(" ") : "0"} = ${qText(row[unknowns])}`;
}

// The determinant and inverse of a 2 by 2 matrix.

export const det2 = (m: Mat2) => m[0][0] * m[1][1] - m[0][1] * m[1][0] + 0;

/** The inverse of a 2 by 2 matrix in exact fractions, or null when it is singular. */
export function inverse2(m: Mat2): Q[][] | null {
  const d = det2(m);
  if (d === 0) return null;
  return [
    [q(m[1][1], d), q(-m[0][1], d)],
    [q(-m[1][0], d), q(m[0][0], d)],
  ];
}

// L and U, from elimination without row swaps.

export type LuStep = { words: string; l: (Q | null)[][]; u: Q[][]; pivot: [number, number] | null };

export const LU_NAMES = ["Whole multipliers", "A zero below already", "A fraction"] as const;
export type LuName = (typeof LU_NAMES)[number];
export const LU_MATRICES: Record<LuName, number[][]> = {
  "Whole multipliers": [
    [2, 1, 1],
    [4, 3, 3],
    [8, 7, 9],
  ],
  "A zero below already": [
    [1, 2, 0],
    [3, 8, 1],
    [0, 4, 1],
  ],
  "A fraction": [
    [2, 4, -2],
    [1, 4, 3],
    [-2, -2, 7],
  ],
};

/**
 * Elimination on A with each multiplier written into L as it is used: L
 * starts as 1s on its diagonal with unknown places below, U starts as A.
 * Throws on a zero pivot, which these matrices never meet.
 */
export function luSteps(a: number[][]): { steps: LuStep[]; l: Q[][]; u: Q[][] } {
  const n = a.length;
  let u = toRows(a);
  const l: (Q | null)[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? q(1) : j > i ? q(0) : null)),
  );
  const steps: LuStep[] = [
    {
      words: "U starts as A, and L as 1s on its diagonal with its places below still to fill.",
      l: l.map((r) => [...r]),
      u,
      pivot: null,
    },
  ];
  for (let c = 0; c < n - 1; c++) {
    if (isZero(u[c][c])) throw new Error("A zero pivot needs a row swap");
    for (let i = c + 1; i < n; i++) {
      const m = div(u[i][c], u[c][c]);
      u = applyOp(u, { kind: "subtract", target: i, source: c, factor: m });
      l[i][c] = m;
      steps.push({
        words: isZero(m)
          ? `Row ${i + 1} already has 0 below the pivot, so its multiplier is 0, and L gets 0 in row ${i + 1}, column ${c + 1}.`
          : `Subtract ${qText(m)} × row ${c + 1} from row ${i + 1}, and write the multiplier ${qText(m)} into L in row ${i + 1}, column ${c + 1}.`,
        l: l.map((r) => [...r]),
        u,
        pivot: [i, c],
      });
    }
  }
  return { steps, l: l.map((r) => r.map((x) => x ?? q(0))), u };
}

export function multiply(a: Q[][], b: Q[][]): Q[][] {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => add(sum, mul(x, b[k][j])), q(0))));
}

// Projection of one vector onto another, and the Cauchy–Schwarz inequality.

export const PROJECT_ONTO = ["(3, 0)", "(2, 1)", "(1, 2)", "(−1, 1)", "(2, −2)"] as const;
export const PROJECTED = ["(2, 3)", "(3, 1)", "(−1, 2)", "(1, −3)", "(4, 2)"] as const;
export type ProjectOnto = (typeof PROJECT_ONTO)[number];
export type Projected = (typeof PROJECTED)[number];
/** A vector named as the lessons write it, "(−1, 2)", as numbers. */
export const parseVec = (name: string): Vec2 => {
  const [x, y] = name
    .slice(1, -1)
    .split(", ")
    .map((t) => Number(t.replace("−", "-")));
  return [x, y];
};

export type Projection = {
  dot: number;
  /** u · u, the length of u squared. */
  uu: number;
  /** (u · v) / (u · u), the number u is multiplied by. */
  coefficient: Q;
  along: Q[];
  across: Q[];
  /** The part across, dotted with u: always 0. */
  check: Q;
  /** |u · v| squared and |u|²|v|², whose order is Cauchy–Schwarz. */
  dotSquared: number;
  lengthsSquared: number;
};

/** v split into a part along u and a part across it, in exact fractions. */
export function project(u: Vec2, v: Vec2): Projection {
  const d = dot(u, v);
  const uu = dot(u, u);
  const coefficient = q(d, uu);
  const along = u.map((x) => mul(coefficient, q(x)));
  const across = v.map((x, i) => sub(q(x), along[i]));
  const check = across.reduce((s, x, i) => add(s, mul(x, q(u[i]))), q(0));
  return { dot: d, uu, coefficient, along, across, check, dotSquared: d * d, lengthsSquared: uu * dot(v, v) };
}

// A product of two matrices, entry by entry.

export const PRODUCT_NAMES = ["2 by 3 times 3 by 2", "Turn, then stretch", "Shear, then shear"] as const;
export type ProductName = (typeof PRODUCT_NAMES)[number];
export const PRODUCTS: Record<ProductName, { a: number[][]; b: number[][]; story: string }> = {
  "2 by 3 times 3 by 2": {
    a: [
      [1, 2, 0],
      [-1, 3, 1],
    ],
    b: [
      [2, 1],
      [0, -1],
      [1, 4],
    ],
    story: "A is 2 by 3 and B is 3 by 2, so AB is 2 by 2 and BA is 3 by 3.",
  },
  "Turn, then stretch": {
    a: [
      [2, 0],
      [0, 1],
    ],
    b: [
      [0, -1],
      [1, 0],
    ],
    story: "B turns the plane a quarter turn and A stretches it across, so AB turns first and then stretches.",
  },
  "Shear, then shear": {
    a: [
      [1, 1],
      [0, 1],
    ],
    b: [
      [1, 0],
      [1, 1],
    ],
    story: "A shears across and B shears up, and the two orders give different maps.",
  },
};

export const matmul = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) =>
  a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0) + 0));

/** Entry (i, j) of AB as its products, row i of A against column j of B, and their sum. */
export function entryTerms(a: readonly (readonly number[])[], b: readonly (readonly number[])[], i: number, j: number) {
  const terms = a[i].map((x, k) => [x, b[k][j]] as [number, number]);
  return { terms, sum: terms.reduce((s, [x, y]) => s + x * y, 0) + 0 };
}

/** Multiplications the usual method takes for an m by n matrix times an n by p one. */
export const productCost = (m: number, n: number, p: number) => m * n * p;

/** A product of numbers as the lessons write it: 2 × (−1) + 3 × 4. */
export const termsText = (terms: readonly (readonly [number, number])[]) =>
  terms.map(([x, y]) => `${signed(x)} × ${y < 0 ? `(${signed(y)})` : y}`).join(" + ");

// Elementary and permutation matrices.

export const ELEMENTARY_A = [
  [2, 1, 1],
  [4, 3, 3],
  [8, 7, 9],
];

export type RowStep =
  { kind: "subtract"; target: number; source: number; factor: number } | { kind: "swap"; a: number; b: number };

export const ROW_STEP_NAMES = [
  "Row 2 − 2 × row 1",
  "Row 3 − 4 × row 1",
  "Row 3 − 3 × row 2",
  "Swap rows 1 and 2",
  "Swap rows 2 and 3",
] as const;
export type RowStepName = (typeof ROW_STEP_NAMES)[number];
export const ROW_STEPS: Record<RowStepName, RowStep> = {
  "Row 2 − 2 × row 1": { kind: "subtract", target: 1, source: 0, factor: 2 },
  "Row 3 − 4 × row 1": { kind: "subtract", target: 2, source: 0, factor: 4 },
  "Row 3 − 3 × row 2": { kind: "subtract", target: 2, source: 1, factor: 3 },
  "Swap rows 1 and 2": { kind: "swap", a: 0, b: 1 },
  "Swap rows 2 and 3": { kind: "swap", a: 1, b: 2 },
};

export const identity = (n: number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

/** The matrix of a row step, and the matrix that undoes it. */
export function stepMatrix(step: RowStep, n = 3): { e: number[][]; inverse: number[][] } {
  const e = identity(n);
  const inverse = identity(n);
  if (step.kind === "subtract") {
    e[step.target][step.source] = -step.factor;
    inverse[step.target][step.source] = step.factor;
  } else {
    [e[step.a], e[step.b]] = [e[step.b], e[step.a]];
    [inverse[step.a], inverse[step.b]] = [inverse[step.b], inverse[step.a]];
  }
  return { e, inverse };
}

/** The steps that take ELEMENTARY_A to U, in order: E₂₁, E₃₁, E₃₂. */
export const ELIMINATION_STEPS: RowStepName[] = ["Row 2 − 2 × row 1", "Row 3 − 4 × row 1", "Row 3 − 3 × row 2"];

// Gauss–Jordan on [A | I].

export const GAUSS_JORDAN_NAMES = ["2 by 2", "3 by 3", "A zero pivot", "Singular"] as const;
export type GaussJordanName = (typeof GAUSS_JORDAN_NAMES)[number];
export const GAUSS_JORDAN: Record<GaussJordanName, number[][]> = {
  "2 by 2": [
    [2, 1],
    [5, 3],
  ],
  "3 by 3": [
    [1, 2, 0],
    [2, 5, 1],
    [0, 1, 3],
  ],
  "A zero pivot": [
    [0, 1, 1],
    [1, 2, 1],
    [1, 1, 3],
  ],
  Singular: [
    [1, 2, 1],
    [2, 4, 3],
    [3, 6, 4],
  ],
};

export type GjStep = { rows: Q[][]; words: string; marked: [number, number] | null };

/**
 * Gauss–Jordan elimination on [A | I]: down each column, a swap when the
 * pivot place holds 0, the pivot row divided by its pivot, and every other
 * entry of the column cleared, above as well as below. Ends with
 * [I | A⁻¹], or at the first column with no pivot, when A is singular.
 */
export function gaussJordan(a: number[][]): { steps: GjStep[]; inverse: Q[][] | null; missing: number | null } {
  const n = a.length;
  let rows: Q[][] = a.map((row, i) => [...row.map((x) => q(x)), ...identity(n)[i].map((x) => q(x))]);
  const steps: GjStep[] = [{ rows, words: "A, with the identity beside it.", marked: null }];
  for (let c = 0; c < n; c++) {
    const p = rows.findIndex((row, i) => i >= c && !isZero(row[c]));
    if (p === -1) {
      steps.push({
        rows,
        words: `Column ${c + 1} has no pivot: every entry from row ${c + 1} down is 0, so A is singular and has no inverse.`,
        marked: null,
      });
      return { steps, inverse: null, missing: c };
    }
    if (p !== c) {
      [rows[c], rows[p]] = [rows[p], rows[c]];
      rows = rows.map((r) => [...r]);
      steps.push({ rows, words: `Swap row ${c + 1} and row ${p + 1}, as the pivot place holds 0.`, marked: [c, c] });
    }
    const pivot = rows[c][c];
    if (!(pivot.n === 1 && pivot.d === 1)) {
      rows = rows.map((r, i) => (i === c ? r.map((x) => div(x, pivot)) : [...r]));
      steps.push({
        rows,
        words: `Divide row ${c + 1} by its pivot, ${qText(pivot)}, to make the pivot 1.`,
        marked: [c, c],
      });
    }
    for (let i = 0; i < n; i++) {
      if (i === c || isZero(rows[i][c])) continue;
      const f = rows[i][c];
      rows = applyOp(rows, { kind: "subtract", target: i, source: c, factor: f });
      const size = qText(q(Math.abs(f.n), f.d));
      steps.push({
        rows,
        words: `Row ${i + 1} ${f.n < 0 ? "+" : "−"} ${size === "1" ? "" : `${size} × `}row ${c + 1}, to clear the entry ${i < c ? "above" : "below"} the pivot.`,
        marked: [i, c],
      });
    }
  }
  const inverse = rows.map((r) => r.slice(n));
  steps.push({ rows, words: "The left half is I, so the right half is the inverse of A.", marked: null });
  return { steps, inverse, missing: null };
}

// The transpose.

export const TRANSPOSE_NAMES = ["2 by 3", "Square", "Symmetric", "Permutation"] as const;
export type TransposeName = (typeof TRANSPOSE_NAMES)[number];
export const TRANSPOSES: Record<TransposeName, number[][]> = {
  "2 by 3": [
    [1, 2, 3],
    [4, 5, 6],
  ],
  Square: [
    [2, -1, 0],
    [1, 3, 4],
    [0, 5, -2],
  ],
  Symmetric: [
    [2, 1, 0],
    [1, 3, -1],
    [0, -1, 4],
  ],
  Permutation: [
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 0],
  ],
};

export const transposeOf = (m: readonly (readonly number[])[]) => m[0].map((_, j) => m.map((r) => r[j]));
export const isSymmetric = (m: readonly (readonly number[])[]) =>
  m.length === m[0].length && m.every((r, i) => r.every((x, j) => x === m[j][i]));
