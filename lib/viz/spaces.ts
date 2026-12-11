/**
 * Linear algebra for the visuals of Linear algebra II: subspaces of the
 * plane, reduced row echelon form with pivots and special solutions, the
 * four subspaces, the complete solution, coordinates in a basis, the split
 * into row space and null space, least squares lines, Gram–Schmidt,
 * eigenvectors, powers of a matrix, quadratic forms, the SVD of a 2 by 2
 * matrix, low-rank approximation and PCA. Pure, and safe to send to the
 * browser; tests/unit/viz-spaces.test.ts checks every number here against
 * Python's own fractions and floats.
 */
import { add, div, isZero, mul, q, type Q, qText, sub } from "./linear";

export type QMat = Q[][];

export const toQ = (m: readonly (readonly number[])[]): QMat => m.map((r) => r.map((x) => q(x)));
export const qEq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const qNum = (a: Q) => a.n / a.d;
export const qVecText = (v: readonly Q[]) => `(${v.map(qText).join(", ")})`;
export const qDot = (u: readonly Q[], v: readonly Q[]) => u.reduce((t, x, i) => add(t, mul(x, v[i])), q(0));
export const qMatVec = (m: QMat, v: readonly Q[]) => m.map((r) => qDot(r, v));
export const qMul = (a: QMat, b: QMat): QMat =>
  a.map((r) =>
    b[0].map((_, j) =>
      qDot(
        r,
        b.map((s) => s[j]),
      ),
    ),
  );
export const qTranspose = (m: QMat): QMat => m[0].map((_, j) => m.map((r) => r[j]));

/** One row operation of Gauss–Jordan, in words, and the matrix after it. */
export type RrefStep = { rows: QMat; words: string; pivot: [number, number] | null };

/**
 * Reduced row echelon form by Gauss–Jordan, step by step: a row exchange
 * when a pivot is 0, the pivot row divided by its pivot, then every other
 * row cleared above and below it. `columns` limits the pivots to the first
 * so many columns, as for an augmented matrix [A | b].
 */
export function rrefSteps(start: QMat, columns = start[0].length): { steps: RrefStep[]; pivots: number[]; r: QMat } {
  let rows = start.map((r) => [...r]);
  const steps: RrefStep[] = [{ rows, words: "The matrix as it starts.", pivot: null }];
  const pivots: number[] = [];
  let at = 0;
  for (let c = 0; c < columns && at < rows.length; c++) {
    const p = rows.findIndex((r, i) => i >= at && !isZero(r[c]));
    if (p < 0) continue;
    if (p !== at) {
      rows = rows.map((r, i) => (i === at ? rows[p] : i === p ? rows[at] : r));
      steps.push({ rows, words: `Exchange rows ${at + 1} and ${p + 1}, to bring a pivot to the top.`, pivot: [at, c] });
    }
    const pivot = rows[at][c];
    if (!(pivot.n === 1 && pivot.d === 1)) {
      rows = rows.map((r, i) => (i === at ? r.map((x) => div(x, pivot)) : r));
      steps.push({
        rows,
        words: `Divide row ${at + 1} by its pivot, ${qText(pivot)}, to make the pivot 1.`,
        pivot: [at, c],
      });
    }
    for (let i = 0; i < rows.length; i++) {
      const factor = rows[i][c];
      if (i === at || isZero(factor)) continue;
      rows = rows.map((r, k) => (k === i ? r.map((x, j) => sub(x, mul(factor, rows[at][j]))) : r));
      steps.push({
        rows,
        words: `Take ${qText(factor)} times row ${at + 1} from row ${i + 1}, to clear column ${c + 1} ${i < at ? "above" : "below"} the pivot.`,
        pivot: [at, c],
      });
    }
    pivots.push(c);
    at += 1;
  }
  return { steps, pivots, r: rows };
}

export const rref = (m: readonly (readonly number[])[]) => rrefSteps(toQ(m));
export const rankOf = (m: readonly (readonly number[])[]) => rref(m).pivots.length;

/** The special solutions of Ax = 0: one for each free column, that free variable 1 and the others 0. */
export function specialSolutions(m: readonly (readonly number[])[]): Q[][] {
  const { pivots, r } = rref(m);
  const n = m[0].length;
  return Array.from({ length: n }, (_, c) => c)
    .filter((c) => !pivots.includes(c))
    .map((free) => {
      const x = Array.from({ length: n }, (_, c) => q(c === free ? 1 : 0));
      pivots.forEach((p, i) => (x[p] = q(-r[i][free].n, r[i][free].d)));
      return x;
    });
}

/** A combination of vectors: the sum of each times its weight. */
export const combination = (weights: readonly Q[], vectors: readonly (readonly Q[])[]) =>
  vectors[0].map((_, i) => weights.reduce((t, w, k) => add(t, mul(w, vectors[k][i])), q(0)));

// Subspaces of the plane.

export const SUBSET_NAMES = [
  "The line y = 2x",
  "The line y = 2x + 1",
  "Both axes",
  "The upper half",
  "Only the origin",
  "The whole plane",
] as const;
export type SubsetName = (typeof SUBSET_NAMES)[number];
export const SUBSETS: Record<
  SubsetName,
  { has: (v: readonly number[]) => boolean; u: [number, number]; v: [number, number] }
> = {
  "The line y = 2x": { has: ([x, y]) => y === 2 * x, u: [1, 2], v: [-2, -4] },
  "The line y = 2x + 1": { has: ([x, y]) => y === 2 * x + 1, u: [0, 1], v: [1, 3] },
  "Both axes": { has: ([x, y]) => x === 0 || y === 0, u: [2, 0], v: [0, 1] },
  "The upper half": { has: ([, y]) => y >= 0, u: [1, 1], v: [-2, 1] },
  "Only the origin": { has: ([x, y]) => x === 0 && y === 0, u: [0, 0], v: [0, 0] },
  "The whole plane": { has: () => true, u: [1, -1], v: [2, 1] },
};
export const SUBSET_SCALARS = [-1, 0, 2] as const;

/** What the subspace test finds for a set: 0 in it, u + v in it, and c times u in it. */
export function subspaceTest(name: SubsetName, c: number) {
  const { has, u, v } = SUBSETS[name];
  const sum: [number, number] = [u[0] + v[0] + 0, u[1] + v[1] + 0];
  const scaled: [number, number] = [c * u[0] + 0, c * u[1] + 0];
  return { zero: has([0, 0]), u, v, sum, scaled, sumIn: has(sum), scaledIn: has(scaled) };
}

// Independence in three dimensions.

export const PALETTE_NAMES = ["a", "b", "c", "d", "e"] as const;
export type PaletteName = (typeof PALETTE_NAMES)[number];
export const PALETTE: Record<PaletteName, number[]> = {
  a: [1, 0, 1],
  b: [2, 1, 0],
  c: [3, 1, 1],
  d: [0, 1, 1],
  e: [1, 1, 2],
};

/** The chosen vectors as the columns of a matrix, its pivots, and a relation among them when there is one. */
export function independence(names: readonly PaletteName[]) {
  if (names.length === 0) return { columns: [] as number[][], pivots: [] as number[], relation: null as Q[] | null };
  const columns = names.map((n) => PALETTE[n]);
  const a = columns[0].map((_, i) => columns.map((c) => c[i]));
  const { pivots } = rref(a);
  const special = specialSolutions(a);
  return { columns, pivots, relation: special[0] ?? null };
}

/** A relation c₁v₁ + … = 0 in words, the terms with weight 0 left out. */
export function relationText(weights: readonly Q[], names: readonly string[]): string {
  const terms = weights
    .map((w, i) => ({ w, name: names[i] }))
    .filter(({ w }) => !isZero(w))
    .map(({ w, name }, k) => {
      const size = qText(q(Math.abs(w.n), w.d));
      const body = size === "1" ? name : `${size}${name}`;
      return k === 0 ? (w.n < 0 ? `−${body}` : body) : `${w.n < 0 ? "−" : "+"} ${body}`;
    });
  return `${terms.join(" ")} = 0`;
}

// The four subspaces.

export const FOUR_NAMES = ["3 by 4, rank 2", "2 by 3, rank 1", "3 by 3, rank 3", "3 by 2, rank 2"] as const;
export type FourName = (typeof FOUR_NAMES)[number];
export const FOUR: Record<FourName, number[][]> = {
  "3 by 4, rank 2": [
    [1, 2, 0, 1],
    [2, 4, 1, 4],
    [3, 6, 1, 5],
  ],
  "2 by 3, rank 1": [
    [1, 3, -1],
    [2, 6, -2],
  ],
  "3 by 3, rank 3": [
    [1, 1, 0],
    [0, 1, 1],
    [1, 0, 1],
  ],
  "3 by 2, rank 2": [
    [1, 0],
    [1, 1],
    [1, 2],
  ],
};

/** Bases for the four subspaces of A, and their dimensions. */
export function fourSubspaces(a: readonly (readonly number[])[]) {
  const { pivots, r } = rref(a);
  const m = a.length;
  const n = a[0].length;
  const at = a[0].map((_, j) => a.map((row) => row[j]));
  return {
    m,
    n,
    rank: pivots.length,
    pivots,
    r,
    column: pivots.map((p) => a.map((row) => q(row[p]))),
    row: r.slice(0, pivots.length),
    null: specialSolutions(a),
    leftNull: specialSolutions(at),
  };
}

// The complete solution to Ax = b.

export const COMPLETE_NAMES = ["Two free variables", "One free variable", "No solution"] as const;
export type CompleteName = (typeof COMPLETE_NAMES)[number];
export const COMPLETE: Record<CompleteName, number[][]> = {
  "Two free variables": [
    [1, 3, 0, 2, 1],
    [0, 0, 1, 4, 6],
    [1, 3, 1, 6, 7],
  ],
  "One free variable": [
    [1, 2, 1, 4],
    [2, 4, 3, 11],
    [1, 2, 2, 7],
  ],
  "No solution": [
    [1, 2, 1, 4],
    [2, 4, 3, 11],
    [1, 2, 2, 8],
  ],
};

/** The complete solution of [A | b]: a particular solution with every free variable 0, and the special solutions; null when there is none. */
export function completeSolution(augmented: readonly (readonly number[])[]) {
  const n = augmented[0].length - 1;
  const { steps, pivots, r } = rrefSteps(toQ(augmented), n);
  const a = augmented.map((row) => row.slice(0, n));
  const inconsistent = r.some((row) => row.slice(0, n).every(isZero) && !isZero(row[n]));
  if (inconsistent) return { steps, pivots, particular: null, special: specialSolutions(a) };
  const particular = Array.from({ length: n }, () => q(0));
  pivots.forEach((p, i) => (particular[p] = r[i][n]));
  return { steps, pivots, particular, special: specialSolutions(a) };
}

// Coordinates in a basis, and a map's matrix in it.

export const BASIS_NAMES = ["Standard", "(1, 1) and (1, −1)", "(2, 1) and (1, 1)", "(1, 2) and (−1, 1)"] as const;
export type BasisName = (typeof BASIS_NAMES)[number];
export const BASES: Record<BasisName, [[number, number], [number, number]]> = {
  Standard: [
    [1, 0],
    [0, 1],
  ],
  "(1, 1) and (1, −1)": [
    [1, 1],
    [1, -1],
  ],
  "(2, 1) and (1, 1)": [
    [2, 1],
    [1, 1],
  ],
  "(1, 2) and (−1, 1)": [
    [1, 2],
    [-1, 1],
  ],
};
export const BASIS_VECTORS = ["(3, 1)", "(2, 2)", "(0, 3)", "(−1, 2)"] as const;
export type BasisVector = (typeof BASIS_VECTORS)[number];
export const BASIS_POINTS: Record<BasisVector, [number, number]> = {
  "(3, 1)": [3, 1],
  "(2, 2)": [2, 2],
  "(0, 3)": [0, 3],
  "(−1, 2)": [-1, 2],
};
export const MAP_IN_BASIS_NAMES = ["Reflect in y = x", "Shear", "Project onto the x-axis"] as const;
export type MapInBasisName = (typeof MAP_IN_BASIS_NAMES)[number];
export const MAPS_IN_BASIS: Record<MapInBasisName, number[][]> = {
  "Reflect in y = x": [
    [0, 1],
    [1, 0],
  ],
  Shear: [
    [1, 1],
    [0, 1],
  ],
  "Project onto the x-axis": [
    [1, 0],
    [0, 0],
  ],
};

/** The inverse of a 2 by 2 matrix of whole numbers, as fractions. */
export function inverse2q(m: readonly (readonly number[])[]): QMat {
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  return [
    [q(m[1][1], det), q(-m[0][1], det)],
    [q(-m[1][0], det), q(m[0][0], det)],
  ];
}

/** The coordinates of v in the basis b₁, b₂ (M⁻¹v, M having the basis as columns), and the map's matrix in that basis, M⁻¹AM. */
export function inBasis(basis: BasisName, v: readonly number[], map: readonly (readonly number[])[]) {
  const [b1, b2] = BASES[basis];
  const m = [
    [b1[0], b2[0]],
    [b1[1], b2[1]],
  ];
  const mInverse = inverse2q(m);
  const coords = qMatVec(
    mInverse,
    v.map((x) => q(x)),
  );
  const similar = qMul(qMul(mInverse, toQ(map)), toQ(m));
  return { m, coords, similar };
}

// The split into row space and null space, for a matrix of rank 1.

export const SPLIT_NAMES = ["Rows along (1, 2)", "Rows along (1, −1)", "Rows along (3, 1)"] as const;
export type SplitName = (typeof SPLIT_NAMES)[number];
export const SPLITS: Record<SplitName, number[][]> = {
  "Rows along (1, 2)": [
    [1, 2],
    [2, 4],
  ],
  "Rows along (1, −1)": [
    [1, -1],
    [-2, 2],
  ],
  "Rows along (3, 1)": [
    [3, 1],
    [0, 0],
  ],
};
export const SPLIT_POINTS = ["(4, 1)", "(1, 3)", "(−2, 2)", "(3, −1)"] as const;
export type SplitPoint = (typeof SPLIT_POINTS)[number];
export const SPLIT_XS: Record<SplitPoint, [number, number]> = {
  "(4, 1)": [4, 1],
  "(1, 3)": [1, 3],
  "(−2, 2)": [-2, 2],
  "(3, −1)": [3, -1],
};

/** x split into its part in the row space of a rank 1 matrix and its part in the null space, with Ax = A times the row part. */
export function rowNullSplit(a: readonly (readonly number[])[], x: readonly number[]) {
  const row = a[0].some((v) => v !== 0) ? a[0] : a[1];
  const r = row.map((v) => q(v));
  const xs = x.map((v) => q(v));
  const along = div(qDot(r, xs), qDot(r, r));
  const rowPart = r.map((v) => mul(along, v));
  const nullPart = xs.map((v, i) => sub(v, rowPart[i]));
  return {
    direction: row,
    rowPart,
    nullPart,
    across: qDot(rowPart, nullPart),
    ax: qMatVec(toQ(a), xs),
    arow: qMatVec(toQ(a), rowPart),
    anull: qMatVec(toQ(a), nullPart),
  };
}

// Least squares lines.

export const DATA_NAMES = ["Four points", "Five points", "A point far off"] as const;
export type DataName = (typeof DATA_NAMES)[number];
export const DATASETS: Record<DataName, [number, number][]> = {
  "Four points": [
    [0, 1],
    [1, 2],
    [2, 2],
    [3, 4],
  ],
  "Five points": [
    [-2, 0],
    [-1, 1],
    [0, 1],
    [1, 3],
    [2, 3],
  ],
  "A point far off": [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 7],
  ],
};

/** The best line y = C + Dt through points (t, y), from the normal equations AᵀAx̂ = Aᵀb, exactly. */
export function bestLine(points: readonly (readonly [number, number])[]) {
  const n = points.length;
  const st = points.reduce((t, [x]) => t + x, 0);
  const stt = points.reduce((t, [x]) => t + x * x, 0);
  const sy = points.reduce((t, [, y]) => t + y, 0);
  const sty = points.reduce((t, [x, y]) => t + x * y, 0);
  const det = n * stt - st * st;
  const c = q(stt * sy - st * sty, det);
  const d = q(n * sty - st * sy, det);
  const residuals = points.map(([x, y]) => sub(q(y), add(c, mul(d, q(x)))));
  const error = residuals.reduce((t, e) => add(t, mul(e, e)), q(0));
  return {
    normal: [
      [n, st],
      [st, stt],
    ] as number[][],
    right: [sy, sty],
    c,
    d,
    residuals,
    error,
  };
}

/** The sum of squared errors of the line y = c + dt. */
export const squaredError = (points: readonly (readonly [number, number])[], c: number, d: number) =>
  points.reduce((t, [x, y]) => t + (y - c - d * x) ** 2, 0);

// Gram–Schmidt in the plane and in space.

export const GS_NAMES = [
  "(3, 1) then (2, 2)",
  "(1, 0) then (1, 1)",
  "(1, 2) then (3, 1)",
  "(2, 1) then (−1, 3)",
] as const;
export type GsName = (typeof GS_NAMES)[number];
export const GS_PAIRS: Record<GsName, [[number, number], [number, number]]> = {
  "(3, 1) then (2, 2)": [
    [3, 1],
    [2, 2],
  ],
  "(1, 0) then (1, 1)": [
    [1, 0],
    [1, 1],
  ],
  "(1, 2) then (3, 1)": [
    [1, 2],
    [3, 1],
  ],
  "(2, 1) then (−1, 3)": [
    [2, 1],
    [-1, 3],
  ],
};

/** Gram–Schmidt on two vectors: the part of a₂ along a₁, what is left, b₂, and the entries of R in A = QR as squares under roots. */
export function gramSchmidt2(a1: readonly number[], a2: readonly number[]) {
  const along = q(a1[0] * a2[0] + a1[1] * a2[1], a1[0] ** 2 + a1[1] ** 2);
  const projection = a1.map((x) => mul(along, q(x)));
  const b2 = a2.map((x, i) => sub(q(x), projection[i]));
  return {
    along,
    projection,
    b2,
    check: qDot(
      a1.map((x) => q(x)),
      b2,
    ),
    // R's entries: |a₁|, a₂ · a₁ / |a₁| and |b₂|, given by their squares.
    r11Squared: q(a1[0] ** 2 + a1[1] ** 2),
    r12Squared: div(q((a1[0] * a2[0] + a1[1] * a2[1]) ** 2), q(a1[0] ** 2 + a1[1] ** 2)),
    r22Squared: qDot(b2, b2),
  };
}

/** A length given by its square: whole when it can be, otherwise a root with its value to three places. */
export function rootText(square: Q): string {
  const value = Math.sqrt(qNum(square));
  const n = Math.round(Math.sqrt(square.n));
  const d = Math.round(Math.sqrt(square.d));
  if (n * n === square.n && d * d === square.d) return qText(q(n, d));
  return `√${qText(square)} ≈ ${value.toFixed(3)}`;
}

// Eigenvectors in the plane.

export const EIGEN_NAMES = ["Symmetric", "Triangular", "Swap", "Repeated", "Rotate"] as const;
export type EigenName = (typeof EIGEN_NAMES)[number];
export const EIGEN_MATRICES: Record<EigenName, [[number, number], [number, number]]> = {
  Symmetric: [
    [2, 1],
    [1, 2],
  ],
  Triangular: [
    [3, 1],
    [0, 2],
  ],
  Swap: [
    [0, 1],
    [1, 0],
  ],
  Repeated: [
    [2, 1],
    [0, 2],
  ],
  Rotate: [
    [0, -1],
    [1, 0],
  ],
};
export const ANGLES = Array.from({ length: 24 }, (_, k) => k * 15);

/** The real eigenvalues of a 2 by 2 matrix from λ² − (trace)λ + det = 0, largest first; none when the roots are not real. */
export function eigenvalues2(m: readonly (readonly number[])[]): number[] {
  const trace = m[0][0] + m[1][1];
  const det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const disc = trace * trace - 4 * det;
  if (disc < 0) return [];
  const root = Math.sqrt(disc);
  return disc === 0 ? [trace / 2] : [(trace + root) / 2, (trace - root) / 2];
}

/** x at an angle on the unit circle, Ax, and whether Ax lies along x: x is then an eigenvector, with λ = Ax · x. */
export function eigenAt(m: readonly (readonly number[])[], degrees: number) {
  const t = (degrees * Math.PI) / 180;
  const x: [number, number] = [Math.cos(t), Math.sin(t)];
  const ax: [number, number] = [m[0][0] * x[0] + m[0][1] * x[1], m[1][0] * x[0] + m[1][1] * x[1]];
  const cross = x[0] * ax[1] - x[1] * ax[0];
  const along = Math.abs(cross) < 1e-9;
  return { x, ax, along, lambda: along ? Math.round((ax[0] * x[0] + ax[1] * x[1]) * 1e6) / 1e6 : null };
}

// Powers of a matrix.

export const POWER_NAMES = ["Two cities", "Growth", "Fibonacci"] as const;
export type PowerName = (typeof POWER_NAMES)[number];
export const POWERS: Record<PowerName, { a: Q[][]; start: Q[]; story: string }> = {
  "Two cities": {
    a: [
      [q(4, 5), q(3, 10)],
      [q(1, 5), q(7, 10)],
    ],
    start: [q(1), q(0)],
    story:
      "A Markov matrix: each year 4/5 of city 1 stays and 1/5 moves, and 7/10 of city 2 stays and 3/10 moves. Its eigenvalues are 1 and 1/2, so the 1/2 part dies away and the shares settle at the eigenvector for 1, (3/5, 2/5).",
  },
  Growth: {
    a: [
      [q(2), q(1)],
      [q(1), q(2)],
    ],
    start: [q(1), q(0)],
    story:
      "Eigenvalues 3 and 1, with eigenvectors (1, 1) and (1, −1). The start (1, 0) is half of each, so Aᵏ(1, 0) = (3ᵏ/2)(1, 1) + (1/2)(1, −1): the 3ᵏ part takes over.",
  },
  Fibonacci: {
    a: [
      [q(1), q(1)],
      [q(1), q(0)],
    ],
    start: [q(1), q(0)],
    story:
      "Each step adds the last two numbers, so Aᵏ(1, 0) = (Fₖ₊₁, Fₖ). The eigenvalues are (1 ± √5)/2; the larger, about 1.618, takes over, so the ratio of the two entries closes in on it.",
  },
};

/** A times itself k times, times the start: the k-th step of uₖ₊₁ = Auₖ. */
export function powerSteps(a: Q[][], start: Q[], count: number): Q[][] {
  const out = [start];
  for (let k = 1; k < count; k++) out.push(qMatVec(a, out[k - 1]));
  return out;
}

// Quadratic forms.

/** The eigenvalues of the symmetric matrix [[a, b], [b, c]], largest first, and its type by their signs. */
export function quadraticForm(a: number, b: number, c: number) {
  const mean = (a + c) / 2;
  const radius = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const l1 = mean + radius;
  const l2 = mean - radius;
  const det = a * c - b * b;
  const kind =
    det > 0 && a > 0
      ? "positive definite"
      : det > 0
        ? "negative definite"
        : det < 0
          ? "indefinite"
          : a + c > 0
            ? "positive semidefinite"
            : a + c < 0
              ? "negative semidefinite"
              : "zero";
  // A unit eigenvector for the larger eigenvalue.
  const raw: [number, number] = b !== 0 ? [b, l1 - a] : a >= c ? [1, 0] : [0, 1];
  const size = Math.hypot(...raw);
  return { l1, l2, det, kind, v1: [raw[0] / size, raw[1] / size] as [number, number] };
}

/** Points of the curve xᵀSx = level, traced round the circle, in runs where the form takes the level's sign. */
export function levelCurve(a: number, b: number, c: number, level: number, samples = 360): [number, number][][] {
  const runs: [number, number][][] = [];
  let run: [number, number][] = [];
  for (let k = 0; k <= samples; k++) {
    const t = (2 * Math.PI * k) / samples;
    const [x, y] = [Math.cos(t), Math.sin(t)];
    const value = a * x * x + 2 * b * x * y + c * y * y;
    const r = value * level > 0 ? Math.sqrt(level / value) : Infinity;
    if (r < 12) run.push([r * x, r * y]);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs;
}

// The SVD of a 2 by 2 matrix.

export const SVD_NAMES = ["Stretch", "Shear", "Symmetric", "Rank one"] as const;
export type SvdName = (typeof SVD_NAMES)[number];
export const SVD_MATRICES: Record<SvdName, [[number, number], [number, number]]> = {
  Stretch: [
    [3, 0],
    [0, 1],
  ],
  Shear: [
    [1, 1],
    [0, 1],
  ],
  Symmetric: [
    [2, 1],
    [1, 2],
  ],
  "Rank one": [
    [2, 2],
    [1, 1],
  ],
};

/**
 * The singular values of a 2 by 2 matrix, the square roots of the
 * eigenvalues of AᵀA, and its singular vectors: v₁ and v₂ from AᵀA, and
 * uᵢ = Avᵢ/σᵢ, with u₂ at right angles to u₁ when σ₂ = 0.
 */
export function svd2(m: readonly (readonly number[])[]) {
  const [[a, b], [c, d]] = m;
  const s = [
    [a * a + c * c, a * b + c * d],
    [a * b + c * d, b * b + d * d],
  ];
  const { l1, l2, v1 } = quadraticForm(s[0][0], s[0][1], s[1][1]);
  const sigma1 = Math.sqrt(Math.max(l1, 0));
  const sigma2 = Math.sqrt(Math.max(l2, 0));
  const v2: [number, number] = [-v1[1], v1[0]];
  const apply = (v: [number, number]): [number, number] => [a * v[0] + b * v[1], c * v[0] + d * v[1]];
  const av1 = apply(v1);
  const u1: [number, number] = [av1[0] / sigma1, av1[1] / sigma1];
  const av2 = apply(v2);
  const u2: [number, number] = sigma2 > 1e-12 ? [av2[0] / sigma2, av2[1] / sigma2] : [-u1[1], u1[0]];
  return { sigma1, sigma2, v1, v2, u1, u2 };
}

/** An angle in degrees, between −180 and 180, for words. */
export const degreesOf = (v: readonly number[]) => Math.round((Math.atan2(v[1], v[0]) * 180) / Math.PI);

// Low-rank approximation of a picture.

/** Rows of the 8 by 8 Hadamard matrix of Sylvester's construction: each row is ±1, and any two are perpendicular. */
export const HADAMARD = Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 8 }, (_, j) => {
    let bits = i & j;
    let sign = 1;
    while (bits) {
      sign = -sign;
      bits &= bits - 1;
    }
    return sign;
  }),
);

/**
 * A picture made of four rank-one layers, σᵢuᵢvᵢᵀ, with each uᵢ and vᵢ a
 * Hadamard row divided by √8, so they are orthonormal and these are the
 * picture's singular values and vectors exactly. Each layer adds σᵢ/8 or
 * takes it away at each square, so every entry is a whole number.
 */
export const LAYERS: { sigma: number; u: number; v: number }[] = [
  { sigma: 48, u: 0, v: 0 },
  { sigma: 24, u: 1, v: 2 },
  { sigma: 16, u: 3, v: 3 },
  { sigma: 8, u: 4, v: 7 },
];

/** The picture kept to its k largest layers, A_k = σ₁u₁v₁ᵀ + … + σₖuₖvₖᵀ, and what it leaves out: ‖A − Aₖ‖² is the sum of the dropped σ². */
export function lowRank(k: number) {
  const picture = Array.from({ length: 8 }, (_, i) =>
    Array.from({ length: 8 }, (_, j) =>
      LAYERS.slice(0, k).reduce((t, l) => t + (l.sigma / 8) * HADAMARD[l.u][i] * HADAMARD[l.v][j], 0),
    ),
  );
  const dropped = LAYERS.slice(k).reduce((t, l) => t + l.sigma ** 2, 0);
  const total = LAYERS.reduce((t, l) => t + l.sigma ** 2, 0);
  return { picture, dropped, kept: total - dropped, total };
}

// Principal component analysis in the plane.

export const CLOUD_NAMES = ["Along a slope", "Nearly round", "Steep"] as const;
export type CloudName = (typeof CLOUD_NAMES)[number];
export const CLOUDS: Record<CloudName, [number, number][]> = {
  "Along a slope": [
    [-3, -2],
    [-2, -2],
    [-1, 0],
    [0, -1],
    [1, 1],
    [2, 1],
    [3, 3],
  ],
  "Nearly round": [
    [-2, 0],
    [0, 2],
    [2, 0],
    [0, -2],
    [1, 1],
    [-1, -1],
  ],
  Steep: [
    [-1, -3],
    [0, -2],
    [1, -1],
    [0, 0],
    [-1, 1],
    [1, 2],
    [0, 3],
  ],
};

/** The mean of the points, and the covariance matrix of the centred points, dividing by n − 1, exactly. */
export function covariance(points: readonly (readonly [number, number])[]) {
  const n = points.length;
  const mean = [
    q(
      points.reduce((t, p) => t + p[0], 0),
      n,
    ),
    q(
      points.reduce((t, p) => t + p[1], 0),
      n,
    ),
  ];
  const centred = points.map((p) => [sub(q(p[0]), mean[0]), sub(q(p[1]), mean[1])]);
  const entry = (i: number, j: number) =>
    div(
      centred.reduce((t, p) => add(t, mul(p[i], p[j])), q(0)),
      q(n - 1),
    );
  return {
    mean,
    centred,
    c: [
      [entry(0, 0), entry(0, 1)],
      [entry(1, 0), entry(1, 1)],
    ],
  };
}

/** The variance of the points' projections onto the unit vector at an angle: uᵀCu. */
export function varianceAlong(c: readonly (readonly Q[])[], degrees: number): number {
  const t = (degrees * Math.PI) / 180;
  const [x, y] = [Math.cos(t), Math.sin(t)];
  return qNum(c[0][0]) * x * x + 2 * qNum(c[0][1]) * x * y + qNum(c[1][1]) * y * y;
}

/** A number for a readout, to two decimal places, without −0. */
export const fixed2 = (x: number) => (Math.round(x * 100) / 100 + 0).toFixed(2).replace("-", "−");
