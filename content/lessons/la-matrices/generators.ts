import "server-only";
import { mistakes } from "@/content/algebra";
import {
  dotOf,
  matVec,
  mPy,
  mTex,
  nz,
  plus,
  randomMat,
  randomVec,
  s,
  times,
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
    slot: "mx-act",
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
  // Linear maps.
  quick({
    id: "la.matrix-vector.linear",
    concept: "la.linear-maps",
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
    concept: "la.linear-maps",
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
  // More on a matrix acting on a vector, by its columns.
  quick({
    id: "la.matrix-vector.columns",
    concept: "la.matrix-vector",
    slot: "mx-act",
    seconds: 55,
    make(rng) {
      const columns = [randomVec(rng, 3, -3, 4), randomVec(rng, 3, -3, 4), randomVec(rng, 3, -3, 4)];
      const x = [nz(rng, -3, 3), rng.int(-3, 3), nz(rng, -3, 3)];
      const a = transpose(columns);
      const k = rng.int(0, 2);
      const value = dotOf(a[k], x);
      const item = number(
        `The columns of $A$ are $${vTex(columns[0])}$, $${vTex(columns[1])}$ and $${vTex(columns[2])}$, and $x = ${vTex(x)}$. What is the ${nth(k + 1)} entry of $Ax$?`,
        value,
        {
          check: `${MUL(mPy(a), `[[v] for v in ${vPy(x)}]`)}[${k}][0]`,
          explanation: `Ax is the combination ${x.map((c, j) => `${times2(c, 1).replace(" × 1", "")} × column ${j + 1}`).join(" + ")}, so its ${nth(k + 1)} entry is ${x.map((c, j) => times2(c, columns[j][k])).join(" + ")} = ${s(value)}.`,
          hints: [
            "Ax is a combination of the columns, with the entries of x as the numbers.",
            `Only the ${nth(k + 1)} entries of the columns matter.`,
          ],
        },
      );
      const wrongRow = dotOf(columns[k], x);
      return { ...item, wrong: mistakes(String(value), [wrongRow, value + 1, -value, value - x[0]].map(String)) };
    },
  }),
  // More on linear maps.
  quick({
    id: "la.linear-maps.image",
    concept: "la.linear-maps",
    slot: "mx-linear",
    seconds: 55,
    make(rng) {
      const t1 = randomVec(rng, 2, -4, 5);
      const t2 = randomVec(rng, 2, -4, 5);
      const x = [nz(rng, -3, 4), nz(rng, -3, 4)];
      const k = rng.int(0, 1);
      const image = plus(times(x[0], t1), times(x[1], t2));
      const value = image[k];
      const item = number(
        `A linear map $T$ of the plane sends $(1, 0)$ to $${vTex(t1)}$ and $(0, 1)$ to $${vTex(t2)}$. What is the ${nth(k + 1)} entry of $T${vTex(x)}$?`,
        value,
        {
          check: `${MUL(mPy(transpose([t1, t2])), `[[v] for v in ${vPy(x)}]`)}[${k}][0]`,
          explanation: `${vText(x)} = ${s(x[0])}(1, 0) + ${s(x[1])}(0, 1), so by linearity T${vText(x)} = ${s(x[0])}${vText(t1)} + ${s(x[1])}${vText(t2)} = ${vText(image)}.`,
          hints: ["Write the vector as a combination of (1, 0) and (0, 1).", "A linear map keeps combinations."],
        },
      );
      const swapped = plus(times(x[1], t1), times(x[0], t2))[k];
      return { ...item, wrong: mistakes(String(value), [swapped, t1[k] + t2[k], value + 1, -value].map(String)) };
    },
  }),
];

export const generators = generated(templates);
