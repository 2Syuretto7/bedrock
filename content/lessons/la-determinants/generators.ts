import "server-only";
import { mistakes } from "@/content/algebra";
import { det2, det3, F, mPy, mTex, nz, randomMat, randomVec, s } from "@/content/linear";
import { number, program, quick, short, slow } from "@/content/make";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
const DET3 = (m: string) =>
  `(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))(${m})`;

/** The transpose of a Python matrix, by zip. */
const T = (m: string) => `[list(c) for c in zip(*${m})]`;
/** The determinant of a 2 by 2 Python matrix. */
const DET2 = (m: string) => `(lambda m: m[0][0] * m[1][1] - m[0][1] * m[1][0])(${m})`;
/** The inverse of a 2 by 2 Python matrix, in exact fractions. */
const INV2 = (m: string) =>
  `(lambda m: (lambda d: [[${F}(m[1][1], d), ${F}(-m[0][1], d)], [${F}(-m[1][0], d), ${F}(m[0][0], d)]])(m[0][0] * m[1][1] - m[0][1] * m[1][0]))(${m})`;
/** Superscript and subscript digits, for powers and indices in words. */
const POWER = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUB = "₀₁₂₃₄₅₆₇₈₉";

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

const templates: Generator[] = [
  // The determinant.
  quick({
    id: "la.singular.det2",
    concept: "la.determinant",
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
  slow({
    id: "la.singular.write",
    concept: "la.determinant",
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
  quick({
    id: "la.lu.det",
    concept: "la.determinant",
    slot: "det-area",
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
  // Rules for determinants.
  short({
    id: "la.singular.rules",
    concept: "la.determinant-rules",
    slot: "det-rules",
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
  // Cofactors.
  short({
    id: "la.singular.det3",
    concept: "la.cofactors",
    slot: "det-cofactors",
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
  // More on the rules.
  quick({
    id: "la.determinant-rules.ops",
    concept: "la.determinant-rules",
    slot: "det-rules",
    seconds: 45,
    make(rng) {
      const d = nz(rng, -6, 6);
      const n = rng.pick([2, 3, 4]);
      const c = rng.pick([2, 3, 4, -2, -3]);
      const [i, j] = rng.shuffle(Array.from({ length: n }, (_, k) => k + 1));
      const kind = rng.pick(["swap", "row", "add", "all", "transpose"] as const);
      const steps = {
        swap: {
          what: `Rows ${i} and ${j} are exchanged.`,
          value: -d,
          check: `-(${d})`,
          why: "Exchanging two rows changes the sign of the determinant",
        },
        row: {
          what: `Row ${i} is multiplied by $${c}$.`,
          value: c * d,
          check: `(${c}) * (${d})`,
          why: `Multiplying one row by ${s(c)} multiplies the determinant by ${s(c)}`,
        },
        add: {
          what: `Row ${j} has $${c}$ times row ${i} added to it.`,
          value: d,
          check: `${d}`,
          why: "Adding a multiple of one row to another leaves the determinant unchanged",
        },
        all: {
          what: `Every entry is multiplied by $${c}$.`,
          value: c ** n * d,
          check: `(${c}) ** ${n} * (${d})`,
          why: `That multiplies each of the ${n} rows by ${s(c)}, so the determinant is multiplied by (${s(c)})${POWER[n]}`,
        },
        transpose: {
          what: "The matrix is transposed.",
          value: d,
          check: `${d}`,
          why: "A matrix and its transpose have the same determinant",
        },
      };
      const { what, value, check, why } = steps[kind];
      const prompt = `$A$ is a $${n} \\times ${n}$ matrix with $\\det A = ${d}$. ${what} What is the determinant now?`;
      const item = number(prompt, value, {
        check,
        explanation: `${why}: it is ${s(value)}.`,
        hints: ["Which of the rules covers this step?", "Only two of the rules change the determinant's size or sign."],
      });
      const signless = value >= 0 && !/-\d/.test(prompt);
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [-value, c * d, c ** n * d, d, 0, 2 * value].filter((w) => !(signless && w < 0)).map(String),
        ),
      };
    },
  }),
  quick({
    id: "la.determinant-rules.product",
    concept: "la.determinant-rules",
    slot: "det-rules",
    seconds: 45,
    make(rng) {
      const a = nz(rng, -4, 4);
      const b = nz(rng, -5, 5);
      // Matrices with those determinants, so Python can multiply them out.
      const A = `[[${a}, 1], [0, 1]]`;
      const B = `[[1, 0], [2, ${b}]]`;
      const kind = rng.pick(["AB", "ATB", "conjugate", "AAT", "AAB"] as const);
      const forms = {
        AB: { tex: "AB", value: a * b, py: MUL(A, B), why: "det(AB) = det A × det B" },
        ATB: {
          tex: "A^\\mathsf{T}B",
          value: a * b,
          py: MUL(T(A), B),
          why: "det(AᵀB) = det Aᵀ × det B = det A × det B",
        },
        conjugate: {
          tex: "A^{-1}BA",
          value: b,
          py: MUL(MUL(INV2(A), B), A),
          why: "det(A⁻¹BA) = (1 / det A) × det B × det A = det B",
        },
        AAT: { tex: "AA^\\mathsf{T}", value: a * a, py: MUL(A, T(A)), why: "det(AAᵀ) = det A × det Aᵀ = (det A)²" },
        AAB: { tex: "A^2B", value: a * a * b, py: MUL(MUL(A, A), B), why: "det(A²B) = (det A)² × det B" },
      };
      const { tex, value, py, why } = forms[kind];
      const prompt = `$A$ and $B$ are square matrices of the same size with $\\det A = ${a}$ and $\\det B = ${b}$. What is $\\det(${tex})$?`;
      const item = number(prompt, value, {
        check: `int(${DET2(py)})`,
        explanation: `Determinants of products multiply, and a transpose changes nothing: ${why} = ${s(value)}.`,
        hints: ["det(AB) = det A × det B.", "What are det Aᵀ and det A⁻¹?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [a + b, -value, a * b, b, a * a, a * a * b, 2 * value].map(String)),
      };
    },
  }),
  // More on cofactors.
  quick({
    id: "la.cofactors.cofactor",
    concept: "la.cofactors",
    slot: "det-cofactors",
    seconds: 60,
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 3, 3, -4, 6);
        const i = rng.int(0, 2);
        const j = rng.int(0, 2);
        if (i === j) continue;
        const minorOf = (r: number, c: number) =>
          det2(m.filter((_, x) => x !== r).map((row) => row.filter((_, y) => y !== c)));
        const minor = minorOf(i, j);
        const sign = (i + j) % 2 === 0 ? 1 : -1;
        const value = sign * minor + 0;
        const swapped = sign * minorOf(j, i) + 0;
        if (minor === 0 || swapped === value) continue;
        const item = number(`$A = ${mTex(m)}$. What is the cofactor $C_{${i + 1}${j + 1}}$?`, value, {
          check: `(lambda m: (-1) ** (${i} + ${j}) * (lambda r: r[0][0] * r[1][1] - r[0][1] * r[1][0])([[m[x][y] for y in range(3) if y != ${j}] for x in range(3) if x != ${i}]))(${mPy(m)})`,
          explanation: `Cross out row ${i + 1} and column ${j + 1}; what is left has determinant M${SUB[i + 1]}${SUB[j + 1]} = ${s(minor)}. The sign is (−1)${POWER[i + j + 2]} = ${sign > 0 ? "+1" : "−1"}, so C${SUB[i + 1]}${SUB[j + 1]} = ${s(value)}.`,
          hints: [
            "Cross out the cofactor's row and column, and take the determinant of what is left.",
            "The sign follows a chessboard with + at the top left.",
          ],
        });
        return { ...item, wrong: mistakes(String(value), [-value, swapped, -swapped, value + 1].map(String)) };
      }
    },
  }),
  quick({
    id: "la.cofactors.sparse",
    concept: "la.cofactors",
    slot: "det-cofactors",
    seconds: 60,
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 3, 3, -3, 5);
        // One row, or one column, with a single entry that is not 0.
        const r = rng.int(0, 2);
        const c = rng.int(0, 2);
        const byRow = rng.pick([true, false]);
        const x = nz(rng, -4, 5);
        for (let k = 0; k < 3; k++) {
          if (byRow) m[r][k] = 0;
          else m[k][c] = 0;
        }
        m[r][c] = x;
        const minor = det2(m.filter((_, a) => a !== r).map((row) => row.filter((_, b) => b !== c)));
        const sign = (r + c) % 2 === 0 ? 1 : -1;
        const value = det3(m);
        if (minor === 0) continue;
        const line = byRow ? `row ${r + 1}` : `column ${c + 1}`;
        const item = number(`What is $\\det ${mTex(m)}$?`, value, {
          check: DET3(mPy(m)),
          explanation: `Expand along ${line}, whose one entry that is not 0 is the ${s(x)} in place (${r + 1}, ${c + 1}), with sign (−1)${POWER[r + c + 2]} = ${sign > 0 ? "+1" : "−1"}. Crossing out its row and column leaves a determinant of ${s(minor)}, so the answer is ${sign > 0 ? "" : "−"}${par(x)} × ${par(minor)} = ${s(value)}.`,
          hints: [
            "Expand along the row or column with the most 0s.",
            "Mind the chessboard sign of the one entry left.",
          ],
        });
        return { ...item, wrong: mistakes(String(value), [-value, x * minor, minor, value + x].map(String)) };
      }
    },
  }),
];

export const generators = generated(templates);
