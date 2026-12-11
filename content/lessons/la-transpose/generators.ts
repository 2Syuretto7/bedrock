import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, matVec, mPy, mTex, nz, randomMat, randomVec, s, transpose, vPy, vText } from "@/content/linear";
import { linear, number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
/** The transpose of a Python matrix, by zip. */
const T = (m: string) => `[list(c) for c in zip(*${m})]`;

const templates: Generator[] = [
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
  // Symmetric matrices.
  quick({
    id: "la.transpose.symmetric",
    concept: "la.symmetric",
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
    concept: "la.symmetric",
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
  // More on the transpose.
  quick({
    id: "la.transpose.shape",
    concept: "la.transpose",
    slot: "tr-rules",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [m, n, p] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
        if (new Set([m, n, p]).size < 3) continue;
        const rows = rng.int(0, 1) === 0;
        const value = rows ? n : p;
        const item = number(
          `$A$ is $${m} \\times ${n}$ and $B$ is $${m} \\times ${p}$. How many ${rows ? "rows" : "columns"} has $A^\\mathsf{T}B$?`,
          value,
          {
            check: `len(${MUL(T(`[[0] * ${n} for _ in range(${m})]`), `[[0] * ${p} for _ in range(${m})]`)}${rows ? "" : "[0]"})`,
            explanation: `Aᵀ is ${n} × ${m}, so AᵀB is (${n} × ${m}) times (${m} × ${p}): the inner sizes agree, and the product is ${n} × ${p}, with ${value} ${rows ? "rows" : "columns"}.`,
            hints: ["What size is Aᵀ?", "The outer sizes give the size of the product."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [m, rows ? p : n, n * p, m * p].map(String)) };
      }
    },
  }),
  // More on symmetric matrices.
  quick({
    id: "la.symmetric.mirror",
    concept: "la.symmetric",
    slot: "tr-symmetric",
    seconds: 45,
    make(rng) {
      const upperPart = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
      const diagonal = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
      const sym = [
        [diagonal[0], upperPart[0], upperPart[1]],
        [upperPart[0], diagonal[1], upperPart[2]],
        [upperPart[1], upperPart[2], diagonal[2]],
      ];
      const [i, j] = rng.pick([
        [1, 0],
        [2, 0],
        [2, 1],
      ] as const);
      const shown = sym.map((row, r) => row.map((x, c) => (c < r ? "*" : String(x))));
      const value = 2 * sym[i][j];
      const item = number(
        `$S$ is symmetric, and its entries on and above the diagonal are those of $${mTex(shown)}$. What is the entry in row ${i + 1}, column ${j + 1} of $S + S^\\mathsf{T}$?`,
        value,
        {
          check: `(lambda S: [[S[r][c] + S[c][r] for c in range(3)] for r in range(3)])(${mPy(sym)})[${i}][${j}]`,
          explanation: `S is symmetric, so entry (${i + 1}, ${j + 1}) mirrors entry (${j + 1}, ${i + 1}), which is ${s(sym[j][i])}, and Sᵀ = S. So S + Sᵀ = 2S has ${s(value)} there.`,
          hints: ["What is Sᵀ for a symmetric S?", "Entry (i, j) of S is entry (j, i)."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [sym[i][j], 0, value + 1, 2 * sym[i][i]].map(String)) };
    },
  }),
];

export const generators = generated(templates);
