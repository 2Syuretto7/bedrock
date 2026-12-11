import "server-only";
import { mistakes } from "@/content/algebra";
import {
  det2,
  det3,
  F,
  fracTex,
  fracText,
  matMul,
  matVec,
  mPy,
  mTex,
  nz,
  randomMat,
  randomVec,
  s,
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
    slot: "inv-solve",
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
    slot: "inv-solve",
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
          `from fractions import Fraction\n\n\ndef inverse2(m):\n    (a, b), (c, d) = m\n    det = a * d - b * c\n    if det == 0:\n        raise ValueError("a singular matrix has no inverse")\n    return [[Fraction(d, det), Fraction(-b, det)], [Fraction(-c, det), Fraction(a, det)]]\n\n\ndef solve2(m, b):\n    return [sum(r * v for r, v in zip(row, b)) for row in inverse2(m)]\n\n\nprint([str(v) for v in solve2(${mPy(m)}, ${vPy(b)})])\n`,
          [
            "Unpack the matrix as (a, b), (c, d) and work out ad − bc.",
            "The solution is the inverse times b: each entry is a row of the inverse dotted with b.",
          ],
        );
      }
    },
  }),

  // Determinants and singular matrices.
  quick({
    id: "la.singular.det2",
    concept: "la.singular",
    slot: "det-area",
    seconds: 40,
    make(rng) {
      const m = randomMat(rng, 2, 2, -5, 6);
      const value = det2(m);
      const item = number(`What is $\\det ${mTex(m)}$?`, value, {
        check: `${m[0][0]} * ${m[1][1]} - (${m[0][1]}) * (${m[1][0]})`,
        explanation: `ad − bc = ${s(m[0][0])} × ${m[1][1] < 0 ? `(${s(m[1][1])})` : m[1][1]} − ${m[0][1] < 0 ? `(${s(m[0][1])})` : m[0][1]} × ${m[1][0] < 0 ? `(${s(m[1][0])})` : m[1][0]} = ${s(value)}.`,
        hints: ["Multiply down each diagonal.", "Subtract the second product from the first."],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [
            m[0][0] * m[1][1] + m[0][1] * m[1][0],
            m[0][0] * m[1][0] - m[0][1] * m[1][1],
            -value,
            value + 1,
            value - 2,
          ].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la.singular.k",
    concept: "la.singular",
    slot: "det-singular",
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
          explanation: `Singular means determinant 0. Setting ad − bc to 0 and solving gives k = ${s(k)}; then the second row is ${s(multiple)} times the first, so the columns lie on one line.`,
          hints: ["When does a matrix have no inverse?", "Set ad − bc to 0 and solve for k."],
        });
        return { ...item, wrong: mistakes(String(k), [-k, k + multiple, multiple, k * 2, k - 1].map(String)) };
      }
    },
  }),
  short({
    id: "la.singular.det3",
    concept: "la.singular",
    slot: "det-singular",
    seconds: 110,
    make(rng) {
      const m = randomMat(rng, 3, 3, -3, 4);
      // Leave a 0 or two, as a determinant to work by hand.
      m[rng.int(0, 2)][rng.int(0, 2)] = 0;
      const value = det3(m);
      const minors = [0, 1, 2].map((j) => {
        const rest = [m[1], m[2]].map((r) => r.filter((_, c) => c !== j));
        return det2(rest);
      });
      return number(`What is $\\det ${mTex(m)}$?`, value, {
        check: DET3(mPy(m)),
        explanation: `Expand along the first row: ${s(m[0][0])} × (${s(minors[0])}) − ${m[0][1] < 0 ? `(${s(m[0][1])})` : m[0][1]} × (${s(minors[1])}) + ${m[0][2] < 0 ? `(${s(m[0][2])})` : m[0][2]} × (${s(minors[2])}) = ${s(value)}.`,
        hints: [
          "Expand along the first row, with signs +, −, +.",
          "Each entry multiplies the 2 by 2 determinant left when its row and column are crossed out.",
        ],
      });
    },
  }),
  short({
    id: "la.singular.rules",
    concept: "la.singular",
    slot: "det-singular",
    seconds: 60,
    make(rng) {
      const d = nz(rng, -6, 6);
      const kind = rng.pick(["scale", "product", "swap", "add"] as const);
      const n = rng.pick([2, 3, 4]);
      if (kind === "scale") {
        const c = rng.pick([2, 3, -1, -2]);
        const value = c ** n * d;
        return number(`$A$ is a $${n} \\times ${n}$ matrix with $\\det A = ${d}$. What is $\\det(${c}A)$?`, value, {
          check: `(${c}) ** ${n} * (${d})`,
          explanation:
            `${s(c)}A multiplies each of the ${n} columns by ${s(c)}, and each such column multiplies the determinant by ${s(c)}, so det(${s(c)}A) = (${s(c)})^${n} × ${s(d)} = ${s(value)}.`.replace(
              /\^(\d)/,
              (_, p: string) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(p)],
            ),
          hints: ["What does scaling one column do to the determinant?", `There are ${n} columns.`],
        });
      }
      if (kind === "product") {
        const e = nz(rng, -5, 5);
        const k = rng.int(2, 3);
        const value = d ** k * e;
        return number(
          `$\\det A = ${d}$ and $\\det B = ${e}$, for square matrices of the same size. What is $\\det(A^{${k}}B)$?`,
          value,
          {
            check: `(${d}) ** ${k} * (${e})`,
            explanation: `Determinants of products multiply, so det(A${k === 2 ? "²" : "³"}B) = (det A)${k === 2 ? "²" : "³"} × det B = ${s(value)}.`,
            hints: ["det(AB) = det A × det B.", `A${k === 2 ? "²" : "³"} is ${k} copies of A multiplied.`],
          },
        );
      }
      if (kind === "swap") {
        const swaps = rng.int(1, 3);
        const value = (-1) ** swaps * d;
        return number(
          `$\\det A = ${d}$. Rows of $A$ are swapped ${swaps === 1 ? "once" : swaps === 2 ? "twice" : "three times"}, one pair at a time. What is the determinant now?`,
          value,
          {
            check: `(-1) ** ${swaps} * (${d})`,
            explanation: `Each swap changes the sign of the determinant, so after ${swaps === 1 ? "one swap" : `${swaps} swaps`} it is ${s(value)}.`,
            hints: ["What does one swap do to the determinant?"],
          },
        );
      }
      const c = nz(rng, -4, 4);
      return number(
        `$\\det A = ${d}$, and $A$ has at least 2 rows. Row 2 of $A$ is replaced by row 2 plus ${c < 0 ? `(${c})` : c} times row 1. What is the determinant now?`,
        d,
        {
          check: `${d}`,
          explanation: `Adding a multiple of one row to another leaves the determinant unchanged: it is still ${s(d)}. That is why elimination keeps track only of its swaps.`,
          hints: ["Which row operations change the determinant, and how?"],
        },
      );
    },
  }),
  slow({
    id: "la.singular.write",
    concept: "la.singular",
    slot: "det-area",
    make(rng) {
      for (;;) {
        const points = Array.from({ length: rng.int(3, 5) }, () => randomVec(rng, 2, -4, 5));
        // The shoelace sum over the polygon's edges, each a 2 by 2 determinant of neighbouring corners.
        const twice = points.reduce((t, p, i) => {
          const q = points[(i + 1) % points.length];
          return t + p[0] * q[1] - q[0] * p[1];
        }, 0);
        if (twice === 0) continue;
        const shown = `[${points.map((p) => `(${p.join(", ")})`).join(", ")}]`;
        return program(
          `A polygon is a list of its corners \`(x, y)\` in order. Its signed area is half the sum, over each corner and the next, wrapping round from the last to the first, of the determinant whose columns are the two corners: positive when the corners go anticlockwise. Define \`signed_area(corners)\`, raising \`ValueError\` for fewer than 3 corners, and \`orientation(corners)\`, which returns \`"anticlockwise"\`, \`"clockwise"\` or \`"flat"\`. Then print \`signed_area(${shown})\` and \`orientation(${shown})\` on one line.`,
          {
            fileName: "polygon.py",
            starterCode: 'def signed_area(corners):\n    return 0\n\n\ndef orientation(corners):\n    return "flat"\n',
            tests: `def test_square():\n    expect_equal(signed_area([(0, 0), (2, 0), (2, 2), (0, 2)]), 4)\n    expect_equal(signed_area([(0, 0), (0, 2), (2, 2), (2, 0)]), -4)\n\n\ndef test_triangle():\n    expect_equal(signed_area([(1, 1), (5, 1), (1, 4)]), 6)\n\n\ndef test_orientation():\n    expect_equal(orientation([(0, 0), (1, 0), (0, 1)]), "anticlockwise")\n    expect_equal(orientation([(0, 0), (0, 1), (1, 0)]), "clockwise")\n    expect_equal(orientation([(0, 0), (1, 1), (2, 2)]), "flat")\n\n\ndef test_too_few():\n    with expect_raises(ValueError):\n        signed_area([(0, 0), (1, 1)])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${twice / 2}${Number.isInteger(twice / 2) ? ".0" : ""} ${twice > 0 ? "anticlockwise" : "clockwise"}\n`)})\n`,
          },
          `def signed_area(corners):\n    if len(corners) < 3:\n        raise ValueError("a polygon needs 3 corners or more")\n    total = 0\n    for i, (x1, y1) in enumerate(corners):\n        x2, y2 = corners[(i + 1) % len(corners)]\n        total += x1 * y2 - x2 * y1\n    return total / 2\n\n\ndef orientation(corners):\n    area = signed_area(corners)\n    if area > 0:\n        return "anticlockwise"\n    if area < 0:\n        return "clockwise"\n    return "flat"\n\n\nprint(signed_area(${shown}), orientation(${shown}))\n`,
          [
            "Pair each corner with the next one, and the last with the first.",
            "For corners (x1, y1) and (x2, y2) the determinant is x1 × y2 − x2 × y1.",
          ],
        );
      }
    },
  }),
];

export const generators = generated(templates);
