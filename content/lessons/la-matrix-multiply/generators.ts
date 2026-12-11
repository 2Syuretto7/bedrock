import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, mPy, mTex, nz, randomMat, s, transpose, vText } from "@/content/linear";
import { number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** A product of two numbers for words, the second in brackets when negative: 3 × (−2). */
const times2 = (a: number, b: number) => `${s(a)} × ${b < 0 ? `(${s(b)})` : b}`;

const templates: Generator[] = [
  // Multiplying matrices.
  quick({
    id: "la.matrix-multiply.entry",
    concept: "la.matrix-multiply",
    slot: "mm-product",
    seconds: 55,
    make(rng) {
      const square = rng.int(0, 2) > 0;
      const a = square ? randomMat(rng, 2, 2) : randomMat(rng, 2, 3);
      const b = square ? randomMat(rng, 2, 2) : randomMat(rng, 3, 2);
      const i = rng.int(0, 1);
      const j = rng.int(0, 1);
      const ab = matMul(a, b);
      const value = ab[i][j];
      const column = transpose(b)[j];
      const item = number(
        `$A = ${mTex(a)}$ and $B = ${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of $AB$?`,
        value,
        {
          check: `${MUL(mPy(a), mPy(b))}[${i}][${j}]`,
          explanation: `It is row ${i + 1} of A, ${vText(a[i])}, dotted with column ${j + 1} of B, ${vText(column)}: ${a[i].map((x, k) => times2(x, column[k])).join(" + ")} = ${s(value)}.`,
          hints: [`Row ${i + 1} of the first matrix, column ${j + 1} of the second.`, "Dot them."],
        },
      );
      const ba = square ? matMul(b, a)[i][j] : value + 3;
      return {
        ...item,
        wrong: mistakes(String(value), [ba, a[i][j] * b[i][j], ab[j][i], ab[1 - i][j], value - 2].map(String)),
      };
    },
  }),
  slow({
    id: "la.matrix-multiply.write",
    concept: "la.matrix-multiply",
    slot: "mm-product",
    make(rng) {
      const a = randomMat(rng, 2, rng.pick([2, 3]), -2, 3);
      const b = randomMat(rng, a[0].length, 2, -2, 3);
      const c = randomMat(rng, 2, 2, -2, 2);
      const abc = matMul(matMul(a, b), c);
      return program(
        `Define \`matmul(a, b)\`, the product of two matrices given as lists of rows, which raises \`ValueError\` when the sizes do not fit, and \`chain(matrices)\`, the product of a list of one or more matrices in order, which raises \`ValueError\` for an empty list. Then print \`chain([${mPy(a)}, ${mPy(b)}, ${mPy(c)}])\`.`,
        {
          fileName: "chain.py",
          starterCode: "def matmul(a, b):\n    return a\n\n\ndef chain(matrices):\n    return matrices[0]\n",
          tests: `def test_matmul():\n    expect_equal(matmul([[1, 2], [0, 3]], [[4, -1], [2, 5]]), [[8, 9], [6, 15]])\n    expect_equal(matmul([[2, 0, 1]], [[1], [5], [3]]), [[5]])\n    with expect_raises(ValueError):\n        matmul([[1, 2, 3]], [[1, 2]])\n\n\ndef test_chain():\n    expect_equal(chain([[[1, 2], [3, 4]]]), [[1, 2], [3, 4]])\n    turn = [[0, -1], [1, 0]]\n    expect_equal(chain([turn, turn, turn, turn]), [[1, 0], [0, 1]])\n    expect_equal(chain([[[1, 1]], [[2], [3]], [[4, 5]]]), [[20, 25]])\n    with expect_raises(ValueError):\n        chain([])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${mPy(abc)}\n`)})\n`,
        },
        `def matmul(a, b):\n    if any(len(row) != len(b) for row in a):\n        raise ValueError("the columns of a must match the rows of b")\n    columns = list(zip(*b))\n    return [[sum(x * y for x, y in zip(row, column)) for column in columns] for row in a]\n\n\ndef chain(matrices):\n    if not matrices:\n        raise ValueError("no matrices to multiply")\n    result = matrices[0]\n    for m in matrices[1:]:\n        result = matmul(result, m)\n    return result\n\n\nprint(chain([${mPy(a)}, ${mPy(b)}, ${mPy(c)}]))\n`,
        [
          "zip(*b) gives the columns of b as tuples.",
          "Multiply the product so far by each matrix in turn, keeping the order.",
        ],
      );
    },
  }),
  // The laws of matrix algebra.
  short({
    id: "la.matrix-multiply.power",
    concept: "la.matrix-algebra",
    slot: "mm-laws",
    seconds: 80,
    make(rng) {
      const kind = rng.pick(["shear", "square"] as const);
      if (kind === "shear") {
        const k = nz(rng, -4, 5);
        const n = rng.int(3, 9);
        return number(
          `$A = ${mTex([
            [1, k],
            [0, 1],
          ])}$. What is the entry in row 1, column 2 of $A^{${n}}$?`,
          n * k,
          {
            check: `__import__('functools').reduce(lambda p, _: ${MUL(
              "p",
              mPy([
                [1, k],
                [0, 1],
              ]),
            )}, range(${n - 1}), ${mPy([
              [1, k],
              [0, 1],
            ])})[0][1]`,
            explanation: `A² has rows (1, ${s(2 * k)}) and (0, 1): each further A adds ${s(k)} to the corner. So Aⁿ has ${s(n)} × ${k < 0 ? `(${s(k)})` : k} = ${s(n * k)} there.`,
            hints: ["Work out A² and A³ and look for the pattern.", "What does each further A add?"],
          },
        );
      }
      const a = randomMat(rng, 2, 2, -3, 3);
      const i = rng.int(0, 1);
      const j = rng.int(0, 1);
      const value = matMul(a, a)[i][j];
      return number(`$A = ${mTex(a)}$. What is the entry in row ${i + 1}, column ${j + 1} of $A^2$?`, value, {
        check: `${MUL(mPy(a), mPy(a))}[${i}][${j}]`,
        explanation: `A² = AA, so it is row ${i + 1} of A, ${vText(a[i])}, dotted with column ${j + 1} of A, ${vText(transpose(a)[j])}: ${s(value)}. Squaring each entry would give ${s(a[i][j] ** 2)}, which is not A².`,
        hints: ["A² means A times A, not each entry squared.", "Dot a row with a column."],
      });
    },
  }),
  // What a product costs.
  quick({
    id: "la.matrix-multiply.shape",
    concept: "la.matmul-cost",
    slot: "mm-cost",
    seconds: 45,
    make(rng) {
      const [m, n, p] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
      const ask = rng.pick(["entries", "cost"] as const);
      if (ask === "entries") {
        const item = number(
          `$A$ is $${m} \\times ${n}$ and $B$ is $${n} \\times ${p}$. How many entries does $AB$ have?`,
          m * p,
          {
            check: `${m} * ${p}`,
            explanation: `The inner sizes agree, and the outer ones give the size of the product: ${m} by ${p}, which is ${m * p} entries.`,
            hints: ["Which sizes must agree, and which survive?", "Rows come from A, columns from B."],
          },
        );
        return { ...item, wrong: mistakes(String(m * p), [m * n, n * p, m * n * p, n * n, m + p].map(String)) };
      }
      const item = number(
        `How many multiplications does the usual method take to multiply a $${m} \\times ${n}$ matrix by an $${n} \\times ${p}$ matrix?`.replace(
          /an \$([2-79])/,
          "a $$$1",
        ),
        m * n * p,
        {
          check: `${m} * ${n} * ${p}`,
          explanation: `The product has ${m} × ${p} = ${m * p} entries, each a dot product of ${n} pairs, so it takes ${m * p} × ${n} = ${m * n * p} multiplications.`,
          hints: ["How many entries does the product have?", "How many multiplications make each one?"],
        },
      );
      return { ...item, wrong: mistakes(String(m * n * p), [m * p, m * n + n * p, n * n * n, m * p * p].map(String)) };
    },
  }),
  short({
    id: "la.matrix-multiply.chain",
    concept: "la.matmul-cost",
    slot: "mm-cost",
    seconds: 90,
    make(rng) {
      const sizes = [
        rng.pick([2, 5, 10, 20]),
        rng.pick([10, 50, 100]),
        rng.pick([1, 2, 5, 10]),
        rng.pick([20, 50, 100]),
      ];
      const [p, q, r, t] = sizes;
      const left = p * q * r + p * r * t;
      const right = q * r * t + p * q * t;
      const cheap = Math.min(left, right);
      return number(
        `$A$ is $${p} \\times ${q}$, $B$ is $${q} \\times ${r}$ and $C$ is $${r} \\times ${t}$. How many multiplications does the cheaper of $(AB)C$ and $A(BC)$ take, by the usual method?`,
        cheap,
        {
          check: `min(${p} * ${q} * ${r} + ${p} * ${r} * ${t}, ${q} * ${r} * ${t} + ${p} * ${q} * ${t})`,
          explanation: `(AB)C costs ${p} × ${q} × ${r} + ${p} × ${r} × ${t} = ${left}, and A(BC) costs ${q} × ${r} × ${t} + ${p} × ${q} × ${t} = ${right}, so the cheaper takes ${cheap}.`,
          hints: ["Cost each order: mnp for each of its two products.", "The middle result's size decides."],
        },
      );
    },
  }),
  // More on multiplying matrices.
  quick({
    id: "la.matrix-multiply.size",
    concept: "la.matrix-multiply",
    slot: "mm-product",
    seconds: 40,
    make(rng) {
      for (;;) {
        const [m, n, p] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
        if (new Set([m, n, p]).size < 3) continue;
        const rows = rng.int(0, 1) === 0;
        const value = rows ? m : p;
        const item = number(
          `$A$ is $${m} \\times ${n}$ and $B$ is $${n} \\times ${p}$. How many ${rows ? "rows" : "columns"} has $AB$?`,
          value,
          {
            check: `len(${MUL(`[[0] * ${n} for _ in range(${m})]`, `[[0] * ${p} for _ in range(${n})]`)}${rows ? "" : "[0]"})`,
            explanation: `The inner sizes, ${n} and ${n}, must agree and then drop out: AB is ${m} × ${p}, so it has ${value} ${rows ? "rows" : "columns"}.`,
            hints: ["Which sizes must match?", "The outer sizes give the size of the product."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [n, rows ? p : m, m * p, n * n].map(String)) };
      }
    },
  }),
  // More on the laws of matrix algebra.
  quick({
    id: "la.matrix-algebra.distribute",
    concept: "la.matrix-algebra",
    slot: "mm-laws",
    seconds: 60,
    make(rng) {
      const a = randomMat(rng, 2, 2, -3, 4);
      const b = randomMat(rng, 2, 2, -3, 4);
      const c = randomMat(rng, 2, 2, -3, 4);
      const sum = b.map((row, i) => row.map((x, j) => x + c[i][j]));
      const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
      const value = matMul(a, sum)[i][j];
      const item = number(
        `$A = ${mTex(a)}$, $B = ${mTex(b)}$ and $C = ${mTex(c)}$. What is the entry in row ${i + 1}, column ${j + 1} of $AB + AC$?`,
        value,
        {
          check: `(lambda a, b, c: ${MUL("a", "b")}[${i}][${j}] + ${MUL("a", "c")}[${i}][${j}])(${mPy(a)}, ${mPy(b)}, ${mPy(c)})`,
          explanation: `AB + AC = A(B + C), and B + C has rows ${vText(sum[0])} and ${vText(sum[1])}. Row ${i + 1} of A, ${vText(a[i])}, dotted with column ${j + 1} of B + C, ${vText([sum[0][j], sum[1][j]])}, gives ${s(value)}.`,
          hints: ["AB + AC = A(B + C): one product instead of two.", "Add B and C first."],
        },
      );
      const ba = matMul(sum, a)[i][j];
      return { ...item, wrong: mistakes(String(value), [ba, matMul(a, b)[i][j], value + 1, -value].map(String)) };
    },
  }),
  quick({
    id: "la.matrix-algebra.commutator",
    concept: "la.matrix-algebra",
    slot: "mm-laws",
    seconds: 60,
    make(rng) {
      for (;;) {
        const a = randomMat(rng, 2, 2, -2, 3);
        const b = randomMat(rng, 2, 2, -2, 3);
        const ab = matMul(a, b);
        const ba = matMul(b, a);
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const value = ab[i][j] - ba[i][j];
        if (value === 0) continue;
        const item = number(
          `$A = ${mTex(a)}$ and $B = ${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of $AB - BA$?`,
          value,
          {
            check: `(lambda a, b: ${MUL("a", "b")}[${i}][${j}] - ${MUL("b", "a")}[${i}][${j}])(${mPy(a)}, ${mPy(b)})`,
            explanation: `Entry (${i + 1}, ${j + 1}) of AB is ${s(ab[i][j])} and of BA is ${s(ba[i][j])}, so AB − BA has ${s(value)} there. It is not 0: these two matrices do not commute.`,
            hints: ["Work out the one entry of AB, then of BA.", "Order matters, so they usually differ."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [0, -value, ab[i][j], ba[i][j]].map(String)) };
      }
    },
  }),
  // More on what a product costs.
  quick({
    id: "la.matmul-cost.vector",
    concept: "la.matmul-cost",
    slot: "mm-cost",
    seconds: 40,
    make(rng) {
      for (;;) {
        const m = rng.pick([20, 30, 50, 100, 200, 400]);
        const n = rng.pick([10, 20, 40, 60, 300]);
        if (m === n) continue;
        const value = m * n;
        const item = number(
          `How many multiplications does it take to multiply a $${m} \\times ${n}$ matrix by a vector with ${n} entries?`,
          value,
          {
            check: `${m} * ${n}`,
            explanation: `Each of the ${m} entries of the answer is a row of ${n} numbers dotted with the vector: ${m} × ${n} = ${value}.`,
            hints: ["How many entries has the answer?", "Each is a dot product of how many pairs?"],
          },
        );
        return { ...item, wrong: mistakes(String(value), [m + n, n * n, m * n * n, m * m].map(String)) };
      }
    },
  }),
];

export const generators = generated(templates);
