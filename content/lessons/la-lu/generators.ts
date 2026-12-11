import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, matVec, mPy, mTex, nz, randomMat, randomVec, s, transpose, vPy, vTex, vText } from "@/content/linear";
import { linear, nth, number, program, quick, short, slow } from "@/content/make";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
const DET3 = (m: string) =>
  `(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))(${m})`;
/** The transpose of a Python matrix, by zip. */
const T = (m: string) => `[list(c) for c in zip(*${m})]`;

/** Elimination with no row swaps in exact fractions, run by Python: [L, U] for the matrix A. */
const ELIMINATION = [
  "from fractions import Fraction",
  "n = len(A)",
  "U = [[Fraction(v) for v in row] for row in A]",
  "L = [[Fraction(int(i == j)) for j in range(n)] for i in range(n)]",
  "for c in range(n):",
  "    for r in range(c + 1, n):",
  "        L[r][c] = U[r][c] / U[c][c]",
  "        U[r] = [p - L[r][c] * q for p, q in zip(U[r], U[c])]",
  "out = [L, U]",
].join("\n");
const ELIMINATE = (a: string) => `(lambda ns: (exec(${JSON.stringify(ELIMINATION)}, ns), ns['out'])[1])({'A': ${a}})`;

/** A number in words, bracketed when negative, for a product: 3 × (−2). */
const par = (n: number) => (n < 0 ? `(${s(n)})` : String(n));

/** A unit lower triangular matrix: 1s on the diagonal, whole multipliers below it. */
function unitLower(rng: Rng, n = 3, lo = -3, hi = 3): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : j < i ? rng.int(lo, hi) : 0)),
  );
}

/** An upper triangular matrix with whole entries and no pivot 0. */
function upper(rng: Rng, n = 3, lo = -3, hi = 3): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? nz(rng, lo, hi) : j > i ? rng.int(lo, hi) : 0)),
  );
}

/** y for Ly = b, from the top down. */
function forwardOf(l: number[][], b: number[]): number[] {
  const y: number[] = [];
  b.forEach((value, i) => y.push(value - l[i].slice(0, i).reduce((t, x, k) => t + x * y[k], 0) + 0));
  return y;
}

const templates: Generator[] = [
  // LU.
  quick({
    id: "la.lu.multiplier",
    concept: "la.lu",
    slot: "lu-factor",
    seconds: 50,
    make(rng) {
      const l = unitLower(rng);
      const u = upper(rng);
      const i = rng.int(1, 2);
      l[i][0] = nz(rng, -3, 3);
      const a = matMul(l, u);
      const value = l[i][0];
      const item = number(
        `Elimination with no row swaps factors $A = ${mTex(a)}$ as $A = LU$. What is the entry in row ${i + 1}, column 1 of $L$?`,
        value,
        {
          check: `${a[i][0]} / ${a[0][0]}`,
          explanation: `Clearing the ${s(a[i][0])} below the pivot ${s(a[0][0])} takes ${s(a[i][0])} ÷ ${par(a[0][0])} = ${s(value)} times row 1 from row ${i + 1}, and L keeps that multiplier, ${s(value)}, in row ${i + 1}, column 1.`,
          hints: [
            `Which multiple of row 1 clears the entry in row ${i + 1}, column 1?`,
            "L records the multiplier itself.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [a[i][0], -value, a[0][0], value + 1, value - 1].map(String)) };
    },
  }),
  quick({
    id: "la.lu.forward",
    concept: "la.lu",
    slot: "lu-solve",
    seconds: 60,
    make(rng) {
      const l = unitLower(rng);
      const b = randomVec(rng, 3, -5, 6);
      const k = rng.int(1, 2);
      const y = forwardOf(l, b);
      const value = y[k];
      const item = number(
        `$L = ${mTex(l)}$ and $b = ${vTex(b)}$. Solving $Ly = b$ from the top down, what is $y_${k + 1}$?`,
        value,
        {
          check: `(lambda L, b: __import__('functools').reduce(lambda y, i: y + [b[i] - sum(L[i][j] * y[j] for j in range(i))], range(len(b)), []))(${mPy(l)}, ${vPy(b)})[${k}]`,
          explanation:
            k === 1
              ? `Row 1 says y₁ = ${s(b[0])}. Row 2 says ${s(l[1][0])} × y₁ + y₂ = ${s(b[1])}, so y₂ = ${s(b[1])} − ${par(l[1][0])} × ${par(y[0])} = ${s(value)}.`
              : `From the top down, y₁ = ${s(y[0])} and y₂ = ${s(y[1])}. Row 3 says ${s(l[2][0])} × y₁ + ${s(l[2][1])} × y₂ + y₃ = ${s(b[2])}, so y₃ = ${s(value)}.`,
          hints: [
            "L has 1s on its diagonal: each row gives the next entry of y with no division.",
            "Work out y₁ first, then each next entry from the ones before it.",
          ],
        },
      );
      const wrong =
        k === 1
          ? [b[1] + l[1][0] * b[0], b[1], -value, value + 1]
          : [b[2] - l[2][0] * b[0] - l[2][1] * b[1], b[2] + l[2][0] * y[0] + l[2][1] * y[1], b[2], value + 1];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  quick({
    id: "la.lu.det",
    concept: "la.lu",
    slot: "lu-solve",
    seconds: 45,
    make(rng) {
      const l = unitLower(rng);
      const u = upper(rng);
      const pivots = [u[0][0], u[1][1], u[2][2]];
      const value = pivots[0] * pivots[1] * pivots[2];
      const item = number(`$A = LU$ with $L = ${mTex(l)}$ and $U = ${mTex(u)}$. What is $\\det A$?`, value, {
        check: DET3(MUL(mPy(l), mPy(u))),
        explanation: `det A = det L × det U. L is triangular with 1s on its diagonal, so det L = 1, and det U is the product of its pivots: ${pivots.map(par).join(" × ")} = ${s(value)}.`,
        hints: [
          "The determinant of a product is the product of the determinants.",
          "A triangular matrix's determinant is the product of its diagonal.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [pivots[0] + pivots[1] + pivots[2], -value, pivots[0] * pivots[1], value * l[1][0], value + 2].map(String),
        ),
      };
    },
  }),
  short({
    id: "la.lu.solve",
    concept: "la.lu",
    slot: "lu-solve",
    seconds: 120,
    make(rng) {
      const l = unitLower(rng, 3, -2, 2);
      const u = upper(rng, 3, -2, 3);
      const x = randomVec(rng, 3, -3, 3);
      const b = matVec(matMul(l, u), x);
      const y = matVec(u, x);
      const k = rng.int(0, 2);
      return number(
        `$A = LU$ with $L = ${mTex(l)}$ and $U = ${mTex(u)}$. Solve $Ax = ${vTex(b)}$: what is the ${nth(k + 1)} entry of $x$?`,
        x[k],
        {
          check: `(lambda A, b: float(${DET3(`[[b[i] if j == ${k} else A[i][j] for j in range(3)] for i in range(3)]`)} / ${DET3("A")}))(${MUL(mPy(l), mPy(u))}, ${vPy(b)})`,
          explanation: `Solve Ly = ${vText(b)} from the top down: y = ${vText(y)}. Then Ux = y from the bottom up gives x = ${vText(x)}, whose ${nth(k + 1)} entry is ${s(x[k])}.`,
          hints: [
            "Write y = Ux and solve Ly = b first.",
            "Then solve Ux = y by back substitution, starting with the last entry.",
          ],
        },
      );
    },
  }),
  short({
    id: "la.lu.entry",
    concept: "la.lu",
    slot: "lu-factor",
    seconds: 60,
    make(rng) {
      const l = unitLower(rng);
      const u = upper(rng);
      const i = rng.int(1, 2);
      const j = rng.int(0, 2);
      const value = matMul(l, u)[i][j];
      const column = u.map((r) => r[j]);
      return number(
        `$L = ${mTex(l)}$ and $U = ${mTex(u)}$. What is the entry in row ${i + 1}, column ${j + 1} of $A = LU$?`,
        value,
        {
          check: `${MUL(mPy(l), mPy(u))}[${i}][${j}]`,
          explanation: `It is row ${i + 1} of L, ${vText(l[i])}, dotted with column ${j + 1} of U, ${vText(column)}: ${s(value)}.`,
          hints: ["An entry of a product is a row of the first matrix dotted with a column of the second."],
        },
      );
    },
  }),
  short({
    id: "la.lu.pivot",
    concept: "la.lu",
    slot: "lu-factor",
    seconds: 90,
    make(rng) {
      const l = unitLower(rng);
      [l[1][0], l[2][0], l[2][1]] = [nz(rng, -3, 3), nz(rng, -3, 3), nz(rng, -3, 3)];
      const u = upper(rng);
      const a = matMul(l, u);
      // Row 3 once column 1 is cleared: l32 times row 2 of U, plus row 3 of U.
      const third = u[2].map((v, j) => l[2][1] * u[1][j] + v + 0);
      const target = rng.pick(["u22", "u23", "l32", "u33"] as const);
      const at = { u22: [1, 1], u23: [1, 2], l32: [2, 1], u33: [2, 2] }[target];
      const of = target[0] === "u" ? "U" : "L";
      const value = target[0] === "u" ? u[at[0]][at[1]] : l[at[0]][at[1]];
      const cleared = `Clearing column 1 takes ${s(l[1][0])} times row 1 from row 2 and ${s(l[2][0])} times row 1 from row 3, leaving row 2 as ${vText(u[1])} and row 3 as ${vText(third)}.`;
      const explanation = {
        u22: `${cleared} Row 2 is now row 2 of U, so its entry in column 2 is ${s(value)}.`,
        u23: `${cleared} Row 2 is now row 2 of U, so its entry in column 3 is ${s(value)}.`,
        l32: `${cleared} Clearing the ${s(third[1])} below the pivot ${s(u[1][1])} takes ${s(third[1])} ÷ ${par(u[1][1])} = ${s(value)} times row 2, and L keeps that multiplier.`,
        u33: `${cleared} Taking ${s(l[2][1])} times row 2 from row 3 leaves ${s(value)} in column 3, the last pivot.`,
      }[target];
      return number(
        `Elimination with no row swaps factors $A = ${mTex(a)}$ as $A = LU$. What is the entry in row ${at[0] + 1}, column ${at[1] + 1} of $${of}$?`,
        value,
        {
          check: `float(${ELIMINATE(mPy(a))}[${of === "L" ? 0 : 1}][${at[0]}][${at[1]}])`,
          explanation,
          hints: [
            "Clear column 1 first, keeping each multiplier.",
            "Row 2 is finished once column 1 is cleared; row 3 needs one more step.",
          ],
        },
      );
    },
  }),
  slow({
    id: "la.lu.write",
    concept: "la.lu",
    slot: "lu-solve",
    make(rng) {
      const l = unitLower(rng, 3, -2, 2);
      const u = upper(rng, 3, -3, 3);
      const x = randomVec(rng, 3, -4, 4);
      const b = matVec(matMul(l, u), x);
      const call = `solve_lu(${mPy(l)}, ${mPy(u)}, ${vPy(b)})`;
      return program(
        `With \`A = LU\`, define \`forward(lower, b)\`, the solution of Ly = b for a unit lower triangular L, found from the top down; \`backward(upper, y)\`, the solution of Ux = y as a list of \`Fraction\`s, found from the bottom up, raising \`ValueError\` when a pivot is 0; and \`solve_lu(lower, upper, b)\`, the solution of Ax = b. Matrices are lists of rows. Then print \`[str(v) for v in ${call}]\`.`,
        {
          fileName: "triangular.py",
          starterCode:
            "from fractions import Fraction\n\n\ndef forward(lower, b):\n    return b\n\n\ndef backward(upper, y):\n    return y\n\n\ndef solve_lu(lower, upper, b):\n    return b\n",
          tests: `from fractions import Fraction\n\n\ndef test_forward():\n    expect_equal(forward([[1, 0], [3, 1]], [2, 7]), [2, 1])\n    expect_equal(forward([[1, 0, 0], [2, 1, 0], [-1, 4, 1]], [1, 1, 1]), [1, -1, 6])\n\n\ndef test_backward():\n    expect_equal(backward([[2, 1], [0, 4]], [3, 2]), [Fraction(5, 4), Fraction(1, 2)])\n    expect_equal(backward([[1, 0, 0], [0, 2, 0], [0, 0, 3]], [1, 1, 1]), [1, Fraction(1, 2), Fraction(1, 3)])\n\n\ndef test_zero_pivot():\n    with expect_raises(ValueError):\n        backward([[1, 2], [0, 0]], [1, 1])\n\n\ndef test_solve():\n    expect_equal(solve_lu([[1, 0], [2, 1]], [[1, 1], [0, 3]], [3, 12]), [1, 2])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${x.map((v) => `'${v}'`).join(", ")}]\n`)})\n`,
        },
        `from fractions import Fraction\n\n\ndef forward(lower, b):\n    ys = []\n    for row, value in zip(lower, b):\n        ys.append(value - sum(m * y for m, y in zip(row, ys)))\n    return ys\n\n\ndef backward(upper, y):\n    n = len(y)\n    xs = [Fraction(0)] * n\n    for i in reversed(range(n)):\n        if upper[i][i] == 0:\n            raise ValueError("a zero pivot: U has no inverse")\n        rest = sum(upper[i][k] * xs[k] for k in range(i + 1, n))\n        xs[i] = (y[i] - rest) / Fraction(upper[i][i])\n    return xs\n\n\ndef solve_lu(lower, upper, b):\n    return backward(upper, forward(lower, b))\n\n\nprint([str(v) for v in ${call}])\n`,
        [
          "In forward, each entry of y is its entry of b minus the row's multipliers times the entries of y found so far.",
          "In backward, start from the last row: each entry is what is left of y after the entries already found, divided by the pivot.",
        ],
      );
    },
  }),

  // The transpose.
  quick({
    id: "la.transpose.entry",
    concept: "la.transpose",
    slot: "tr-rules",
    seconds: 40,
    make(rng) {
      const [rows, columns] = rng.pick([
        [2, 3],
        [3, 2],
        [2, 4],
        [3, 4],
        [4, 3],
      ]);
      const pool = rng.shuffle(Array.from({ length: 21 }, (_, k) => k - 8));
      const a = Array.from({ length: rows }, (_, r) => pool.slice(r * columns, (r + 1) * columns));
      const i = rng.int(0, columns - 1);
      const j = rng.int(0, rows - 1);
      const value = a[j][i];
      const item = number(
        `$A = ${mTex(a)}$. What is the entry in row ${i + 1}, column ${j + 1} of $A^\\mathsf{T}$?`,
        value,
        {
          check: `${T(mPy(a))}[${i}][${j}]`,
          explanation: `The rows of Aᵀ are the columns of A, so its entry in row ${i + 1}, column ${j + 1} is A's entry in row ${j + 1}, column ${i + 1}: ${s(value)}.`,
          hints: ["Row i of the transpose is column i of A."],
        },
      );
      const unswapped = i < rows && j < columns ? [a[i][j]] : [];
      const near = [a[j][(i + 1) % columns], a[(j + 1) % rows][i], value + 1];
      return { ...item, wrong: mistakes(String(value), [...unswapped, ...near].map(String)) };
    },
  }),
  quick({
    id: "la.transpose.symmetric",
    concept: "la.transpose",
    slot: "tr-symmetric",
    seconds: 50,
    make(rng) {
      const m = randomMat(rng, 3, 3, -4, 6);
      for (let r = 0; r < 3; r++) for (let c = 0; c < r; c++) m[r][c] = m[c][r];
      const [p, q] = rng.pick([
        [0, 1],
        [0, 2],
        [1, 2],
        [1, 0],
        [2, 0],
        [2, 1],
      ]);
      const coefficient = rng.pick([1, 2, 3, -1, -2]);
      const constant = nz(rng, -5, 5);
      const k = nz(rng, -4, 5);
      const mirror = coefficient * k + constant;
      m[q][p] = mirror;
      m[p][q] = mirror;
      const expr = linear(coefficient, "k", constant);
      const shown = m.map((row, r) => row.map((v, c) => (r === p && c === q ? expr : String(v))));
      const python = `[${m.map((row, r) => `[${row.map((v, c) => (r === p && c === q ? `(${coefficient} * k + ${constant})` : String(v))).join(", ")}]`).join(", ")}]`;
      const item = number(`For which number $k$ is $${mTex(shown)}$ symmetric?`, k, {
        check: `next(k for k in range(-60, 61) if (lambda m: m == [list(c) for c in zip(*m)])(${python}))`,
        explanation: `Symmetric means the entry in row ${p + 1}, column ${q + 1} equals the one in row ${q + 1}, column ${p + 1}, so ${s(expr)} = ${s(mirror)}, and k = ${s(k)}.`,
        hints: [
          "A symmetric matrix equals its transpose: each entry matches its mirror across the diagonal.",
          "Find the mirror of the entry with k in it, and set the two equal.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(k), [mirror, mirror - constant, -k, k + 1, k - 1].map(String)),
      };
    },
  }),
  short({
    id: "la.transpose.gram",
    concept: "la.transpose",
    slot: "tr-symmetric",
    seconds: 70,
    make(rng) {
      const [rows, columns] = rng.pick([
        [3, 2],
        [2, 3],
        [3, 3],
        [4, 2],
      ]);
      const a = randomMat(rng, rows, columns, -3, 4);
      const transposeFirst = rng.int(0, 1) === 0;
      const size = transposeFirst ? columns : rows;
      const i = rng.int(0, size - 1);
      const j = rng.int(0, size - 1);
      const product = transposeFirst ? matMul(transpose(a), a) : matMul(a, transpose(a));
      const value = product[i][j];
      const pieces = transposeFirst ? transpose(a) : a;
      const what = transposeFirst ? "column" : "row";
      return number(
        `$A = ${mTex(a)}$. What is the entry in row ${i + 1}, column ${j + 1} of $${transposeFirst ? "A^\\mathsf{T} A" : "AA^\\mathsf{T}"}$?`,
        value,
        {
          check: `${transposeFirst ? MUL(T(mPy(a)), mPy(a)) : MUL(mPy(a), T(mPy(a)))}[${i}][${j}]`,
          explanation:
            i === j
              ? `Entry (${i + 1}, ${i + 1}) is ${what} ${i + 1} of A, ${vText(pieces[i])}, dotted with itself: its squared length, ${s(value)}.`
              : `Entry (${i + 1}, ${j + 1}) is ${what} ${i + 1} of A, ${vText(pieces[i])}, dotted with ${what} ${j + 1}, ${vText(pieces[j])}: ${s(value)}.`,
          hints: [
            transposeFirst ? "The rows of Aᵀ are the columns of A." : "The columns of Aᵀ are the rows of A.",
            `So each entry is one ${what} of A dotted with another.`,
          ],
        },
      );
    },
  }),
  short({
    id: "la.transpose.product",
    concept: "la.transpose",
    slot: "tr-rules",
    seconds: 75,
    make(rng) {
      const [m, n, p] = rng.pick([
        [2, 2, 2],
        [2, 3, 2],
        [3, 2, 3],
        [2, 3, 3],
      ]);
      const a = randomMat(rng, m, n, -3, 4);
      const b = randomMat(rng, n, p, -3, 4);
      // (AB)ᵀ is p by m: row i, column j of it is row j of A dotted with column i of B.
      const i = rng.int(0, p - 1);
      const j = rng.int(0, m - 1);
      const value = matMul(a, b)[j][i];
      const written = rng.pick(["(AB)^\\mathsf{T}", "B^\\mathsf{T} A^\\mathsf{T}"]);
      return number(
        `$A = ${mTex(a)}$ and $B = ${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of $${written}$?`,
        value,
        {
          check: `${MUL(T(mPy(b)), T(mPy(a)))}[${i}][${j}]`,
          explanation: `(AB)ᵀ = BᵀAᵀ, and its entry in row ${i + 1}, column ${j + 1} is the entry in row ${j + 1}, column ${i + 1} of AB: row ${j + 1} of A, ${vText(a[j])}, dotted with column ${i + 1} of B, ${vText(b.map((r) => r[i]))}, which is ${s(value)}.`,
          hints: ["(AB)ᵀ and BᵀAᵀ are the same matrix.", "Entry (i, j) of a transpose is entry (j, i) of the matrix."],
        },
      );
    },
  }),
  slow({
    id: "la.transpose.write",
    concept: "la.transpose",
    slot: "tr-rules",
    make(rng) {
      const [rows, columns] = rng.pick([
        [2, 3],
        [3, 2],
        [3, 3],
      ]);
      const a = randomMat(rng, rows, columns, -3, 4);
      const x = randomVec(rng, columns, -3, 4);
      const g = randomVec(rng, rows, -3, 4);
      const list = (v: number[]) => `[${v.join(", ")}]`;
      const printed = `${list(matVec(a, x))} ${list(matVec(transpose(a), g))} True\n`;
      const [A, X, G] = [mPy(a), vPy(x), vPy(g)];
      return program(
        `A layer of a network sends a vector x to Ax. Define \`dot(u, v)\`, raising \`ValueError\` when the lengths differ; \`forward(a, x)\`, the list Ax; and \`backward(a, g)\`, the list Aᵀg, which sends a gradient at the output back to the input. Matrices are lists of rows. Then print \`forward(${A}, ${X})\`, \`backward(${A}, ${G})\` and \`dot(forward(${A}, ${X}), ${G}) == dot(${X}, backward(${A}, ${G}))\` on one line.`,
        {
          fileName: "layer.py",
          starterCode:
            "def dot(u, v):\n    return 0\n\n\ndef forward(a, x):\n    return x\n\n\ndef backward(a, g):\n    return g\n",
          tests: `def test_dot():\n    expect_equal(dot([1, 2, 3], [4, 5, 6]), 32)\n    with expect_raises(ValueError):\n        dot([1, 2], [1, 2, 3])\n\n\ndef test_forward():\n    expect_equal(forward([[1, 2], [3, 4], [5, 6]], [1, -1]), [-1, -1, -1])\n    expect_equal(forward([[2, 0, 1]], [1, 2, 3]), [5])\n\n\ndef test_backward():\n    expect_equal(backward([[1, 2], [3, 4], [5, 6]], [1, 0, -1]), [-4, -4])\n    expect_equal(backward([[2, 0, 1]], [3]), [6, 0, 3])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(printed)})\n`,
        },
        `def dot(u, v):\n    if len(u) != len(v):\n        raise ValueError("the vectors have different lengths")\n    return sum(p * q for p, q in zip(u, v))\n\n\ndef forward(a, x):\n    return [dot(row, x) for row in a]\n\n\ndef backward(a, g):\n    totals = [0] * len(a[0])\n    for row, weight in zip(a, g):\n        for j, entry in enumerate(row):\n            totals[j] += weight * entry\n    return totals\n\n\nprint(forward(${A}, ${X}), backward(${A}, ${G}), dot(forward(${A}, ${X}), ${G}) == dot(${X}, backward(${A}, ${G})))\n`,
        [
          "Each entry of Ax is a row of A dotted with x.",
          "Aᵀg adds up the rows of A, each weighted by its entry of g.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
