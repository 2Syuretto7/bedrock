import "server-only";
import { mistakes } from "@/content/algebra";
import {
  dotOf,
  matMul,
  matVec,
  mPy,
  mTex,
  nz,
  randomMat,
  randomVec,
  s,
  transpose,
  vPy,
  vTex,
  vText,
} from "@/content/linear";
import { nth, number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** A product of two numbers for words, the second in brackets when negative: 3 × (−2). */
const times2 = (a: number, b: number) => `${s(a)} × ${b < 0 ? `(${s(b)})` : b}`;

const templates: Generator[] = [
  // A matrix acting on a vector.
  quick({
    id: "la.matrix-vector.entry",
    concept: "la.matrix-vector",
    slot: "mx-act",
    seconds: 55,
    make(rng) {
      const rows = rng.pick([2, 3]);
      const columns = rng.pick([2, 3]);
      const a = randomMat(rng, rows, columns);
      const x = randomVec(rng, columns, -3, 4);
      const i = rng.int(0, rows - 1);
      const ax = matVec(a, x);
      const value = ax[i];
      const item = number(`$A = ${mTex(a)}$ and $x = ${vTex(x)}$. What is the ${nth(i + 1)} entry of $Ax$?`, value, {
        check: `sum(r * v for r, v in zip(${mPy(a)}[${i}], ${vPy(x)}))`,
        explanation: `Entry ${i + 1} of Ax is row ${i + 1} of A dotted with x: ${a[i].map((r, k) => times2(r, x[k])).join(" + ")} = ${s(value)}.`,
        hints: [`Which row gives the ${nth(i + 1)} entry?`, "Dot that row with x."],
      });
      const column = rows === columns ? dotOf(transpose(a)[i], x) : value + 2;
      const unsigned = a[i].reduce((t, r, k) => t + Math.abs(r * x[k]), 0);
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [column, ...ax.filter((_, k) => k !== i), unsigned, value - 1, -value].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la.matrix-vector.linear",
    concept: "la.matrix-vector",
    slot: "mx-linear",
    seconds: 50,
    make(rng) {
      const au = randomVec(rng, 2, -4, 5);
      const av = randomVec(rng, 2, -4, 5);
      const a = nz(rng, -3, 3);
      const b = nz(rng, -3, 3);
      const k = rng.int(0, 1);
      const value = a * au[k] + b * av[k];
      const combo = `${a === 1 ? "" : a === -1 ? "-" : a}u ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}v`;
      const item = number(
        `$Au = ${vTex(au)}$ and $Av = ${vTex(av)}$. What is the ${nth(k + 1)} entry of $A(${combo})$?`,
        value,
        {
          check: `(${a}) * (${au[k]}) + (${b}) * (${av[k]})`,
          explanation:
            `A matrix is linear, so A(${combo.replace(/-/g, "−")}) = ${s(a)}Au + ${s(b)}Av, whose ${nth(k + 1)} entry is ${times2(a, au[k])} + ${times2(b, av[k])} = ${s(value)}.`.replace(
              /\+ −/g,
              "− ",
            ),
          hints: ["A(au + bv) = aAu + bAv.", `Only the ${nth(k + 1)} entries matter.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [a * au[k] - b * av[k], au[k] + av[k], a * au[1 - k] + b * av[1 - k], a * av[k] + b * au[k], value + 1].map(
            String,
          ),
        ),
      };
    },
  }),
  short({
    id: "la.matrix-vector.map",
    concept: "la.matrix-vector",
    slot: "mx-linear",
    seconds: 80,
    make(rng) {
      // A matrix met only through where it sends two vectors: (1, 0) and (1, 1), or (0, 1) and (1, 1).
      const m = randomMat(rng, 2, 2, -3, 4);
      const known = rng.pick(["e1", "e2"] as const);
      const e = known === "e1" ? [1, 0] : [0, 1];
      const ones = [1, 1];
      const x = randomVec(rng, 2, -3, 3);
      const k = rng.int(0, 1);
      const value = matVec(m, x)[k];
      const other = known === "e1" ? "(0, 1)" : "(1, 0)";
      return number(
        `A $2 \\times 2$ matrix $A$ sends $${vTex(e)}$ to $${vTex(matVec(m, e))}$ and $(1, 1)$ to $${vTex(matVec(m, ones))}$. What is the ${nth(k + 1)} entry of $A${vTex(x)}$?`,
        value,
        {
          check: `sum(r * v for r, v in zip(${mPy(m)}[${k}], ${vPy(x)}))`,
          explanation: `${other} is (1, 1) − ${vText(e)}, so by linearity A sends it to ${vText(matVec(m, ones))} − ${vText(matVec(m, e))} = ${vText(matVec(m, known === "e1" ? [0, 1] : [1, 0]))}. Now both columns are known, ${vText(transpose(m)[0])} and ${vText(transpose(m)[1])}, and A${vText(x)} = ${s(x[0])} × ${vText(transpose(m)[0])} + ${s(x[1])} × ${vText(transpose(m)[1])} = ${vText(matVec(m, x))}.`,
          hints: [`Write ${other} as a combination of the two vectors you know about.`, "Then find both columns."],
        },
      );
    },
  }),
  short({
    id: "la.matrix-vector.solve",
    concept: "la.matrix-vector",
    slot: "mx-act",
    seconds: 85,
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 2, 2, -3, 4);
        if (m[0][0] * m[1][1] - m[0][1] * m[1][0] === 0) continue;
        const x = [nz(rng, -4, 4), nz(rng, -4, 4)];
        const b = matVec(m, x);
        const k = rng.int(0, 1);
        const [c1, c2] = transpose(m);
        return number(
          `The columns of the $2 \\times 2$ matrix $A$ are $${vTex(c1)}$ and $${vTex(c2)}$, and $Ax = ${vTex(b)}$. What is the ${nth(k + 1)} entry of $x$?`,
          x[k],
          {
            check: `next(p[${k}] for p in ((i, j) for i in range(-9, 10) for j in range(-9, 10)) if all(r[0] * p[0] + r[1] * p[1] == v for r, v in zip(${mPy(m)}, ${vPy(b)})))`,
            explanation: `Ax is x₁${vText(c1)} + x₂${vText(c2)}, so each entry gives an equation, and solving the pair gives x = ${vText(x)}. Check: ${s(x[0])} × ${vText(c1)} + ${s(x[1])} × ${vText(c2)} = ${vText(b)}.`,
            hints: ["Write Ax as a combination of the columns.", "Each entry gives one equation; solve the pair."],
          },
        );
      }
    },
  }),
  slow({
    id: "la.matrix-vector.write",
    concept: "la.matrix-vector",
    slot: "mx-linear",
    make(rng) {
      const m = randomMat(rng, 2, 2, -2, 2);
      const x = randomVec(rng, 2, -3, 3);
      const n = rng.int(2, 4);
      let y = x;
      for (let t = 0; t < n; t++) y = matVec(m, y);
      return program(
        `Define \`apply(a, x)\`, a matrix given as a list of rows times a vector, and \`apply_times(a, x, n)\`, which applies \`a\` to \`x\` \`n\` times over, returning \`x\` itself when \`n\` is 0, and raises \`ValueError\` when \`n\` is negative. Then print \`apply_times(${mPy(m)}, ${vPy(x)}, ${n})\`.`,
        {
          fileName: "repeat.py",
          starterCode: "def apply(a, x):\n    return x\n\n\ndef apply_times(a, x, n):\n    return x\n",
          tests: `def test_apply():\n    expect_equal(apply([[2, 0], [0, 1]], [3, 4]), [6, 4])\n    expect_equal(apply([[1, 2, 3]], [1, 1, 1]), [6])\n\n\ndef test_times():\n    expect_equal(apply_times([[0, -1], [1, 0]], [1, 0], 4), [1, 0])\n    expect_equal(apply_times([[0, -1], [1, 0]], [1, 0], 1), [0, 1])\n    expect_equal(apply_times([[1, 1], [0, 1]], [0, 1], 3), [3, 1])\n    expect_equal(apply_times([[5, 5], [5, 5]], [1, 2], 0), [1, 2])\n\n\ndef test_negative():\n    with expect_raises(ValueError):\n        apply_times([[1]], [1], -1)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${vPy(y)}\n`)})\n`,
        },
        `def apply(a, x):\n    return [sum(r * v for r, v in zip(row, x)) for row in a]\n\n\ndef apply_times(a, x, n):\n    if n < 0:\n        raise ValueError("n cannot be negative")\n    for _ in range(n):\n        x = apply(a, x)\n    return x\n\n\nprint(apply_times(${mPy(m)}, ${vPy(x)}, ${n}))\n`,
        ["Each entry of a times x is a row dotted with x.", "Apply the matrix to the latest vector, n times."],
      );
    },
  }),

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
  quick({
    id: "la.matrix-multiply.shape",
    concept: "la.matrix-multiply",
    slot: "mm-product",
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
    concept: "la.matrix-multiply",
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
  short({
    id: "la.matrix-multiply.power",
    concept: "la.matrix-multiply",
    slot: "mm-product",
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
  slow({
    id: "la.matrix-multiply.write",
    concept: "la.matrix-multiply",
    slot: "mm-cost",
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
];

export const generators = generated(templates);
