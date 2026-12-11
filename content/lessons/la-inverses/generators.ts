import "server-only";
import { mistakes } from "@/content/algebra";
import {
  det2,
  F,
  fracTex,
  fracText,
  matMul,
  matVec,
  mPy,
  mTex,
  nz,
  plus,
  randomMat,
  randomVec,
  s,
  times,
  vPy,
  vTex,
  vText,
} from "@/content/linear";
import { expression, nth, number, program, quick, short, slow } from "@/content/make";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
const DET3 = (m: string) =>
  `(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))(${m})`;

/** A 2 by 2 matrix of whole numbers with determinant 1 or −1, so its inverse is whole too. */
function unimodular(rng: Rng): number[][] {
  for (;;) {
    const m = randomMat(rng, 2, 2, -4, 5);
    if (Math.abs(det2(m)) === 1 && m.flat().filter((x) => x === 0).length <= 1) return m;
  }
}

/** The inverse of a 2 by 2 matrix with determinant ±1. */
const inverseOf = (m: number[][]) => {
  const d = det2(m);
  return [
    [m[1][1] * d + 0, -m[0][1] * d + 0],
    [-m[1][0] * d + 0, m[0][0] * d + 0],
  ];
};

const templates: Generator[] = [
  // The inverse.
  quick({
    id: "la.inverse.two",
    concept: "la.inverse",
    slot: "inv-two",
    seconds: 55,
    make(rng) {
      const m = unimodular(rng);
      const inv = inverseOf(m);
      const i = rng.int(0, 1);
      const j = rng.int(0, 1);
      const value = inv[i][j];
      const item = number(`What is the entry in row ${i + 1}, column ${j + 1} of the inverse of $${mTex(m)}$?`, value, {
        check: `(lambda m: [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]][${i}][${j}] / (m[0][0] * m[1][1] - m[0][1] * m[1][0]))(${mPy(m)})`,
        explanation: `ad − bc = ${s(det2(m))}, so the inverse is the matrix with rows ${vText(inv[0])} and ${vText(inv[1])}: the diagonal swapped, the other two negated, all divided by ${s(det2(m))}. Its entry in row ${i + 1}, column ${j + 1} is ${s(value)}.`,
        hints: ["Work out ad − bc first.", "Swap the diagonal, negate the other two, divide by ad − bc."],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [m[i][j], -value, m[1 - i][1 - j], inv[1 - i][1 - j], value + 1].map(String)),
      };
    },
  }),
  quick({
    id: "la.inverse.use",
    concept: "la.inverse",
    slot: "inv-two",
    seconds: 50,
    make(rng) {
      const inv = randomMat(rng, 2, 2, -3, 3);
      const b = randomVec(rng, 2, -4, 5);
      const k = rng.int(0, 1);
      const x = matVec(inv, b);
      const item = number(
        `$A^{-1} = ${mTex(inv)}$ and $Ax = ${vTex(b)}$. What is the ${nth(k + 1)} entry of $x$?`,
        x[k],
        {
          check: `sum(c * v for c, v in zip(${vPy(inv[k])}, ${vPy(b)}))`,
          explanation: `Multiplying both sides by A⁻¹ gives x = A⁻¹${vText(b)}, whose ${nth(k + 1)} entry is row ${k + 1} of A⁻¹ dotted with ${vText(b)}: ${s(x[k])}.`,
          hints: ["Multiply both sides by A⁻¹.", `Dot row ${k + 1} of A⁻¹ with the right-hand side.`],
        },
      );
      const columns = inv[0][k] * b[0] + inv[1][k] * b[1];
      return { ...item, wrong: mistakes(String(x[k]), [columns, x[1 - k], -x[k], x[k] + 2, b[k]].map(String)) };
    },
  }),
  short({
    id: "la.inverse.order",
    concept: "la.inverse",
    slot: "inv-two",
    seconds: 75,
    make(rng) {
      const ai = randomMat(rng, 2, 2, -2, 3);
      const bi = randomMat(rng, 2, 2, -2, 3);
      const i = rng.int(0, 1);
      const j = rng.int(0, 1);
      const value = matMul(bi, ai)[i][j];
      return number(
        `$A^{-1} = ${mTex(ai)}$ and $B^{-1} = ${mTex(bi)}$. What is the entry in row ${i + 1}, column ${j + 1} of $(AB)^{-1}$?`,
        value,
        {
          check: `${MUL(mPy(bi), mPy(ai))}[${i}][${j}]`,
          explanation: `(AB)⁻¹ = B⁻¹A⁻¹, the inverses in the reverse order, so the entry is row ${i + 1} of B⁻¹ dotted with column ${j + 1} of A⁻¹: ${s(value)}.`,
          hints: ["Which order do the inverses come in?", "Undo the map done last first."],
        },
      );
    },
  }),
  short({
    id: "la.inverse.fraction",
    concept: "la.inverse",
    slot: "inv-two",
    seconds: 80,
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 2, 2, -4, 5);
        const d = det2(m);
        if (Math.abs(d) < 2 || Math.abs(d) > 12) continue;
        const i = rng.int(0, 1);
        const j = rng.int(0, 1);
        const top = [
          [m[1][1], -m[0][1]],
          [-m[1][0], m[0][0]],
        ][i][j];
        if (top === 0) continue;
        return expression(
          `What is the entry in row ${i + 1}, column ${j + 1} of the inverse of $${mTex(m)}$? Give it as a fraction or a whole number.`,
          fracTex(top, d),
          {
            check: `${F}(${top}, ${d})`,
            explanation: `ad − bc = ${s(d)}, so the inverse is 1/${s(d)} times the matrix with rows ${vText([m[1][1], -m[0][1]])} and ${vText([-m[1][0], m[0][0]])}, and its entry in row ${i + 1}, column ${j + 1} is ${fracText(top, d)}.`,
            hints: ["Work out ad − bc.", "Swap the diagonal, negate the other two, then divide."],
          },
        );
      }
    },
  }),
  slow({
    id: "la.inverse.write",
    concept: "la.inverse",
    slot: "inv-two",
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 2, 2, -4, 5);
        const d = det2(m);
        if (d === 0) continue;
        const b = randomVec(rng, 2, -5, 5);
        const x = [m[1][1] * b[0] - m[0][1] * b[1], -m[1][0] * b[0] + m[0][0] * b[1]].map((top) =>
          fracText(top, d).replace("−", "-"),
        );
        return program(
          `Define \`inverse2(m)\`, the inverse of a 2 by 2 matrix \`[[a, b], [c, d]]\` as a list of rows of \`Fraction\`s, raising \`ValueError\` when it is singular, and \`solve2(m, b)\`, the one solution of m times x equals b, found with \`inverse2\`, as a list of \`Fraction\`s. Then print \`[str(v) for v in solve2(${mPy(m)}, ${vPy(b)})]\`.`,
          {
            fileName: "inverse_two.py",
            starterCode:
              "from fractions import Fraction\n\n\ndef inverse2(m):\n    return m\n\n\ndef solve2(m, b):\n    return b\n",
            tests: `from fractions import Fraction\n\n\ndef test_inverse():\n    expect_equal(inverse2([[2, 1], [5, 3]]), [[3, -1], [-5, 2]])\n    expect_equal(inverse2([[4, 2], [3, 2]]), [[1, -1], [Fraction(-3, 2), 2]])\n    expect_equal(inverse2([[0, 1], [1, 0]]), [[0, 1], [1, 0]])\n\n\ndef test_singular():\n    with expect_raises(ValueError):\n        inverse2([[1, 2], [2, 4]])\n\n\ndef test_solve():\n    expect_equal(solve2([[2, 1], [5, 3]], [4, 9]), [3, -2])\n    expect_equal(solve2([[2, 0], [0, 4]], [1, 1]), [Fraction(1, 2), Fraction(1, 4)])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${x.map((v) => `'${v}'`).join(", ")}]\n`)})\n`,
          },
          `from fractions import Fraction\n\n\ndef inverse2(m):\n    (a, b), (c, d) = m\n    cross = a * d - b * c\n    if cross == 0:\n        raise ValueError("a singular matrix has no inverse")\n    return [[Fraction(d, cross), Fraction(-b, cross)], [Fraction(-c, cross), Fraction(a, cross)]]\n\n\ndef solve2(m, b):\n    return [sum(r * v for r, v in zip(row, b)) for row in inverse2(m)]\n\n\nprint([str(v) for v in solve2(${mPy(m)}, ${vPy(b)})])\n`,
          [
            "Unpack the matrix as (a, b), (c, d) and work out ad − bc.",
            "The solution is the inverse times b: each entry is a row of the inverse dotted with b.",
          ],
        );
      }
    },
  }),
  // Singular matrices.
  quick({
    id: "la.singular.k",
    concept: "la.singular",
    slot: "inv-singular",
    seconds: 50,
    make(rng) {
      for (;;) {
        // A singular matrix: the second row a multiple of the first; one entry is hidden as k.
        const first = [nz(rng, -4, 4), nz(rng, -4, 4)];
        const multiple = rng.pick([-3, -2, 2, 3, 4]);
        const m = [first, [multiple * first[0], multiple * first[1]]];
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const k = m[i][j];
        const shown = m.map((r, a) => r.map((v, b) => (a === i && b === j ? "k" : String(v))));
        const partner = m[1 - i][1 - j];
        if (partner === 0) continue;
        const item = number(`For which number $k$ is $${mTex(shown)}$ singular?`, k, {
          check: `next(k for k in range(-60, 61) if (lambda m: m[0][0] * m[1][1] - m[0][1] * m[1][0])(${JSON.stringify(shown).replace(/"/g, "")}) == 0)`,
          explanation: `A 2 by 2 matrix is singular when ad − bc = 0, the number its inverse would divide by. Setting ad − bc to 0 and solving gives k = ${s(k)}; then the second row is ${s(multiple)} times the first, so elimination leaves a row of 0s and the columns lie on one line.`,
          hints: ["When does a matrix have no inverse?", "Set ad − bc to 0 and solve for k."],
        });
        return { ...item, wrong: mistakes(String(k), [-k, k + multiple, multiple, k * 2, k - 1].map(String)) };
      }
    },
  }),
  // Gauss–Jordan, more.
  quick({
    id: "la.gauss-jordan.step",
    concept: "la.gauss-jordan",
    slot: "inv-gj",
    seconds: 55,
    make(rng) {
      const pivot = rng.pick([1, 2, 3, -1, -2]);
      const multiplier = nz(rng, -4, 4);
      const b = nz(rng, -4, 4);
      const d = rng.int(-5, 6);
      const a = [
        [pivot, b],
        [multiplier * pivot, d],
      ];
      const value = -multiplier;
      const item = number(
        `Gauss–Jordan on $[A \\mid I]$ with $A = ${mTex(a)}$ first clears the entry below the pivot ${s(pivot)}, taking a multiple of row 1 from row 2 of the whole of $[A \\mid I]$. What is then the entry in row 2, column 1 of the right half?`,
        value,
        {
          check: `0 - (${a[1][0]}) / (${pivot}) * 1`,
          explanation: `The multiple is ${s(a[1][0])} ÷ ${s(pivot)} = ${s(multiplier)}. Row 1 of the right half is (1, 0), so row 2 of it becomes (0, 1) − ${s(multiplier)} × (1, 0) = (${s(value)}, 1): the right half records the step.`,
          hints: [
            "Which multiple of row 1 clears the entry?",
            "Do the same step to the right half, which starts as I.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [multiplier, 1, -a[1][0], 0].map(String)) };
    },
  }),
  quick({
    id: "la.gauss-jordan.column",
    concept: "la.gauss-jordan",
    slot: "inv-gj",
    seconds: 55,
    make(rng) {
      for (;;) {
        const m = unimodular(rng);
        const inv = inverseOf(m);
        const j = rng.int(0, 1);
        const k = rng.int(0, 1);
        const e = j === 0 ? [1, 0] : [0, 1];
        const value = inv[k][j];
        if (inv[k][1 - j] === value) continue;
        const item = number(
          `$A = ${mTex(m)}$. What is the ${nth(k + 1)} entry of the solution of $Ax = ${vTex(e)}$?`,
          value,
          {
            check: `(lambda a, b, c, d: [[d, -b], [-c, a]][${k}][${j}] / (a * d - b * c))(${m.flat().join(", ")})`,
            explanation: `The solution of Ax = e${j === 0 ? "₁" : "₂"} is column ${j + 1} of A⁻¹. Here ad − bc = ${s(det2(m))} and A⁻¹ has rows ${vText(inv[0])} and ${vText(inv[1])}, so the solution is ${vText([inv[0][j], inv[1][j]])}.`,
            hints: ["Column j of A⁻¹ solves Ax = eⱼ.", "Find A⁻¹, or solve the system directly."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [inv[k][1 - j], m[k][j], -value, value + 1].map(String)) };
      }
    },
  }),
  short({
    id: "la.gauss-jordan.three",
    concept: "la.gauss-jordan",
    slot: "inv-gj",
    seconds: 110,
    make(rng) {
      for (;;) {
        // A = LU with 1s on both diagonals, so A⁻¹ = U⁻¹L⁻¹ has whole entries.
        const l = [
          [1, 0, 0],
          [rng.int(-2, 2), 1, 0],
          [rng.int(-2, 2), rng.int(-2, 2), 1],
        ];
        const u = [
          [1, rng.int(-2, 2), rng.int(-2, 2)],
          [0, 1, rng.int(-2, 2)],
          [0, 0, 1],
        ];
        const a = matMul(l, u);
        if (a.flat().filter((x) => x === 0).length > 4) continue;
        // Invert by Gauss–Jordan in whole numbers: every pivot is 1.
        const m = a.map((row, i) => [...row, ...[0, 1, 2].map((j) => +(i === j))]);
        for (let c = 0; c < 3; c++)
          for (let r = 0; r < 3; r++)
            if (r !== c && m[r][c] !== 0) {
              const f = m[r][c];
              m[r] = m[r].map((x, q) => x - f * m[c][q] + 0);
            }
        const inv = m.map((row) => row.slice(3));
        const [i, j] = [rng.int(0, 2), rng.int(0, 2)];
        return number(`What is the entry in row ${i + 1}, column ${j + 1} of the inverse of $${mTex(a)}$?`, inv[i][j], {
          check: `(lambda m: (-1) ** (${i} + ${j}) * (lambda M: M[0][0] * M[1][1] - M[0][1] * M[1][0])([[m[r][c] for c in range(3) if c != ${i}] for r in range(3) if r != ${j}]) / ${DET3("m")})(${mPy(a)})`,
          explanation: `Gauss–Jordan on [A | I]: every pivot here is 1, so clearing each column above and below it in turn leaves [I | A⁻¹], and A⁻¹ has rows ${inv.map(vText).join(", ")}. The entry is ${s(inv[i][j])}. Column ${j + 1} of A⁻¹ solves Ax = e${["₁", "₂", "₃"][j]}, which checks it.`,
          hints: ["Write [A | I] and clear column by column.", "Or solve Ax = eⱼ for the column you need."],
        });
      }
    },
  }),
  // Singular matrices, more.
  quick({
    id: "la.singular.null",
    concept: "la.singular",
    slot: "inv-singular",
    seconds: 50,
    make(rng) {
      for (;;) {
        const c1 = [nz(rng, -4, 4), rng.int(-4, 4)];
        const multiple = rng.pick([-3, -2, 2, 3, 4]);
        const m = [
          [c1[0], multiple * c1[0]],
          [c1[1], multiple * c1[1]],
        ];
        const value = multiple;
        const item = number(
          `$A = ${mTex(m)}$ is singular. For which number $k$ does $A$ send $(k, -1)$ to $(0, 0)$?`,
          value,
          {
            check: `next(k for k in range(-9, 10) if ${MUL(mPy(m), "[[k], [-1]]")} == [[0], [0]])`,
            explanation: `The second column is ${s(multiple)} times the first, so ${s(multiple)} × column 1 − column 2 = 0: A(${s(multiple)}, −1) = (0, 0), and k = ${s(value)}.`,
            hints: ["How is the second column made from the first?", "A(k, −1) is k × column 1 − column 2."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [-value, 1, value + 1, c1[0]].map(String)) };
      }
    },
  }),
  short({
    id: "la.singular.pivot",
    concept: "la.singular",
    slot: "inv-singular",
    seconds: 100,
    make(rng) {
      for (;;) {
        const r1 = [1, rng.int(-3, 3), rng.int(-3, 3)];
        const r2 = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        const hide = rng.int(0, 2);
        const keep = [0, 1, 2].filter((j) => j !== hide);
        if (det2([keep.map((j) => r1[j]), keep.map((j) => r2[j])]) === 0) continue;
        const [a, b] = [nz(rng, -2, 2), nz(rng, -2, 2)];
        const r3 = plus(times(a, r1), times(b, r2));
        const value = r3[hide];
        const shown = [r1, r2, r3].map((row, i) => row.map((x, j) => (i === 2 && j === hide ? "k" : String(x))));
        const py = `[[${r1.join(", ")}], [${r2.join(", ")}], [${r3.map((x, j) => (j === hide ? "k" : x)).join(", ")}]]`;
        return number(`For which number $k$ is $${mTex(shown)}$ singular?`, value, {
          check: `next(k for k in range(-40, 41) if ${DET3(py)} == 0)`,
          explanation: `Row 3 must be a combination of rows 1 and 2, which are not parallel. Its known entries fix it as ${s(a)} × row 1 + ${s(b)} × row 2 = ${vText(r3)}, so k = ${s(value)}; then elimination leaves row 3 all 0s and a pivot is missing.`,
          hints: [
            "Singular means a pivot is missing: one row is a combination of the others.",
            "Use the two known entries of row 3 to find the combination.",
          ],
        });
      }
    },
  }),
];

export const generators = generated(templates);
