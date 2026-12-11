import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, matVec, mPy, nz, randomMat, randomVec, s, vPy, vTex, vText } from "@/content/linear";
import { nth, number, program, quick, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const UNKNOWNS = ["x", "y", "z"];

/** A left-hand side for a prompt's maths, 2x - y + 3z, or for words with a true minus sign; terms that are 0 are left out. */
function lhs(row: readonly number[], minus = "-"): string {
  const terms = row
    .map((c, j) => [c, UNKNOWNS[j]] as const)
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? `${c < 0 ? minus : ""}${size}` : ` ${c < 0 ? minus : "+"} ${size}`;
    })
    .join("");
  return terms || "0";
}

/** One equation for a prompt's maths: 2x - y + 3z = 4. */
const equationTex = (row: readonly number[], rhs: number | string) => `${lhs(row)} = ${rhs}`;

/** The same equation for words, with a true minus sign. */
const equationText = (row: readonly number[], rhs: number) => `${lhs(row, "−")} = ${s(rhs)}`;

/** An augmented matrix [A | b] for a prompt. */
const augmented = (a: readonly (readonly number[])[], b: readonly number[]) =>
  `\\left[\\begin{array}{${"c".repeat(a[0].length)}|c} ${a.map((r, i) => [...r, b[i]].join(" & ")).join(" \\\\ ")} \\end{array}\\right]`;

/** A unit lower triangular and an upper triangular matrix with whole entries, whose product has whole pivots. */
function factors(rng: { int: (lo: number, hi: number) => number }, n: number) {
  const l = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : j < i ? rng.int(-2, 2) : 0)),
  );
  const u = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (j < i) return 0;
      if (j === i) {
        const p = rng.int(1, 3);
        return rng.int(0, 3) === 0 ? -p : p;
      }
      return rng.int(-3, 3);
    }),
  );
  return { l, u };
}

const templates: Generator[] = [
  // Systems of equations.
  quick({
    id: "la.linear-systems.count",
    concept: "la.linear-systems",
    slot: "sys-count",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["one", "none", "infinitely many"] as const);
      const first = [nz(rng, -4, 4), nz(rng, -4, 4)];
      const e = rng.int(-6, 6);
      const k = rng.pick([-3, -2, 2, 3]);
      let second = [k * first[0], k * first[1]];
      let f = k * e;
      if (kind === "none") f = k * e + rng.pick([-3, -1, 1, 2, 4]);
      if (kind === "one") {
        second = [first[0] * k, first[1] * k + rng.pick([-2, -1, 1, 3])];
        f = rng.int(-6, 6);
      }
      const item = word(
        `How many solutions has the system $${equationTex(first, e)}$, $${equationTex(second, f)}$? Answer one, none or infinitely many.`,
        kind,
        {
          check: `(lambda a, b, e, c, d, f: 'one' if a * d - b * c != 0 else ('infinitely many' if a * f - c * e == 0 and b * f - d * e == 0 else 'none'))(${first[0]}, ${first[1]}, ${e}, ${second[0]}, ${second[1]}, ${f})`,
          explanation:
            kind === "one"
              ? `The left-hand sides are not multiples of each other, so the two lines have different slopes and cross at exactly one point.`
              : kind === "none"
                ? `${s(k)} times the first equation is ${equationText(second, k * e)}, which cannot also equal ${s(f)}: the lines are parallel and never meet.`
                : `The second equation is ${s(k)} times the first, so both describe the same line, and every point on it is a solution.`,
          hints: [
            "Is the left-hand side of one a multiple of the other's?",
            "If so, compare the right-hand sides too.",
          ],
        },
      );
      return { ...item, wrong: ["one", "none", "infinitely many", "two"].filter((w) => w !== kind) };
    },
  }),
  quick({
    id: "la.linear-systems.check",
    concept: "la.linear-systems",
    slot: "sys-pictures",
    seconds: 50,
    make(rng) {
      const n = rng.pick([2, 3]);
      const a = randomMat(rng, n, n, -3, 4);
      const x = randomVec(rng, n, -3, 3);
      const b = matVec(a, x);
      const i = rng.int(0, n - 1);
      const shown = b.map((v, j) => (j === i ? "k" : String(v)));
      const item = number(
        `For which number $k$ is $${vTex(x)}$ a solution of ${a
          .map((r, j) => `$${equationTex(r, shown[j])}$`)
          .join(", ")
          .replace(/, (?=[^,]*$)/, " and ")}?`,
        b[i],
        {
          check: `sum(c * v for c, v in zip(${vPy(a[i])}, ${vPy(x)}))`,
          explanation: `A solution makes every equation true, so k is the ${nth(i + 1)} left-hand side worked out at ${vText(x)}: ${a[
            i
          ]
            .map((c, j) => `${s(c)} × ${x[j] < 0 ? `(${s(x[j])})` : x[j]}`)
            .join(" + ")} = ${s(b[i])}.`,
          hints: ["Put the values into the equation with k in it.", "Work out its left-hand side."],
        },
      );
      const unsigned = a[i].reduce((t, c, j) => t + Math.abs(c * x[j]), 0);
      return {
        ...item,
        wrong: mistakes(
          String(b[i]),
          [unsigned, -b[i], b[i] + 1, ...b.filter((_, j) => j !== i), b[i] - 2].map(String),
        ),
      };
    },
  }),
  short({
    id: "la.linear-systems.parameter",
    concept: "la.linear-systems",
    slot: "sys-count",
    seconds: 70,
    make(rng) {
      const first = [nz(rng, -3, 3), nz(rng, -4, 4)];
      const e = nz(rng, -5, 5);
      const m = rng.pick([-3, -2, 2, 3, 4]);
      const many = rng.int(0, 1) === 0;
      if (many) {
        // m times the first: the right-hand side k that makes the second the same line.
        const second = [m * first[0], m * first[1]];
        return number(
          `For which number $k$ has the system $${equationTex(first, e)}$, $${equationTex(second, "k")}$ infinitely many solutions?`,
          m * e,
          {
            check: `${m} * ${e}`,
            explanation: `The second left-hand side is ${s(m)} times the first, so the two equations are the same line exactly when k is ${s(m)} × ${e < 0 ? `(${s(e)})` : e} = ${s(m * e)}. Any other k makes them parallel, with no solution.`,
            hints: [
              "Which multiple of the first left-hand side is the second?",
              "Scale the right-hand side the same way.",
            ],
          },
        );
      }
      // The coefficient k that makes the lines parallel, with right-hand sides that disagree.
      const c = m * first[0];
      const f = m * e + rng.pick([-2, -1, 1, 2]);
      return number(
        `For which number $k$ has the system $${equationTex(first, e)}$, $${lhs([c])} + ky = ${f}$ no solution?`,
        m * first[1],
        {
          check: `next(k for k in range(-60, 61) if ${first[0]} * k - ${first[1]} * ${c} == 0)`,
          explanation: `There is no solution when the lines are parallel and different: the second left-hand side must be ${s(m)} times the first, so k = ${s(m)} × ${first[1] < 0 ? `(${s(first[1])})` : first[1]} = ${s(m * first[1])}, and then ${s(m)} times the first right-hand side is ${s(m * e)}, not ${s(f)}.`,
          hints: ["When are two lines parallel?", "Compare the x coefficients to find the multiple."],
        },
      );
    },
  }),
  short({
    id: "la.linear-systems.line",
    concept: "la.linear-systems",
    slot: "sys-count",
    seconds: 90,
    make(rng) {
      for (;;) {
        const x = randomVec(rng, 3, -3, 3);
        const d = randomVec(rng, 3, -3, 3);
        if (d[1] === 0) continue;
        const t = rng.pick([-2, -1, 2, 3]);
        const y = x.map((v, i) => v + d[i]);
        const p = x.map((v, i) => v + t * d[i]);
        return number(
          `A system $Ax = b$ has the solutions $${vTex(x)}$ and $${vTex(y)}$. For which number $t$ is $(t, ${p[1]}, ${p[2]})$ a solution as well, whatever $A$ and $b$ are?`,
          p[0],
          {
            check: `(lambda s: ${x[0]} + s * ${d[0]})((${p[1]} - (${x[1]})) / ${d[1]})`,
            explanation: `Every point ${vText(x)} + s${vText(d)} on the line through the two solutions is a solution. Its second entry is ${s(p[1])} when s = ${s(t)}, and then the point is ${vText(p)}, so t = ${s(p[0])}.`,
            hints: ["Once there are two solutions, which other points are solutions?", "Match the second entry first."],
          },
        );
      }
    },
  }),
  slow({
    id: "la.linear-systems.write",
    concept: "la.linear-systems",
    slot: "sys-pictures",
    make(rng) {
      const n = rng.pick([2, 3]);
      const a = randomMat(rng, n, n, -3, 3);
      const x = randomVec(rng, n, -3, 3);
      const b = matVec(a, x);
      const wrong = [...x];
      wrong[rng.int(0, n - 1)] += rng.pick([-1, 1]);
      const candidates = rng.shuffle([x, wrong]);
      const kept = candidates.filter((c) => matVec(a, c).every((v, i) => v === b[i]));
      return program(
        `Define \`residual(a, x, b)\`, the vector \`b\` minus \`a\` times \`x\`, for a matrix \`a\` given as a list of rows, raising \`ValueError\` when the sizes do not fit, and \`solutions(a, b, candidates)\`, the list of the candidate vectors that solve \`a\` times \`x\` equals \`b\` exactly, in their order. Then print \`solutions(${mPy(a)}, ${vPy(b)}, [${candidates.map(vPy).join(", ")}])\`.`,
        {
          fileName: "check.py",
          starterCode: "def residual(a, x, b):\n    return b\n\n\ndef solutions(a, b, candidates):\n    return []\n",
          tests: `def test_residual():\n    expect_equal(residual([[1, 2], [3, -1]], [1, 2], [5, 1]), [0, 0])\n    expect_equal(residual([[1, 2], [3, -1]], [0, 0], [5, 1]), [5, 1])\n    expect_equal(residual([[2, 0, 1]], [1, 1, 1], [4]), [1])\n\n\ndef test_sizes():\n    with expect_raises(ValueError):\n        residual([[1, 2], [3, 4]], [1, 2, 3], [0, 0])\n    with expect_raises(ValueError):\n        residual([[1, 2], [3, 4]], [1, 2], [0])\n\n\ndef test_solutions():\n    expect_equal(solutions([[1, 1], [1, 1]], [2, 2], [[1, 1], [0, 2], [2, 1]]), [[1, 1], [0, 2]])\n    expect_equal(solutions([[1, 1]], [5], []), [])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${kept.map(vPy).join(", ")}]\n`)})\n`,
        },
        `def residual(a, x, b):\n    if len(a) != len(b) or any(len(row) != len(x) for row in a):\n        raise ValueError("the sizes do not fit")\n    return [v - sum(c * w for c, w in zip(row, x)) for row, v in zip(a, b)]\n\n\ndef solutions(a, b, candidates):\n    return [x for x in candidates if all(r == 0 for r in residual(a, x, b))]\n\n\nprint(solutions(${mPy(a)}, ${vPy(b)}, [${candidates.map(vPy).join(", ")}]))\n`,
        [
          "Entry i of a times x is row i dotted with x; the residual takes it from b's entry i.",
          "A candidate is a solution when every entry of its residual is 0.",
        ],
      );
    },
  }),

  // Elimination.
  quick({
    id: "la.elimination.multiplier",
    concept: "la.elimination",
    slot: "el-steps",
    seconds: 45,
    make(rng) {
      const pivot = nz(rng, -4, 5);
      const m = nz(rng, -4, 4);
      const top = [pivot, rng.int(-4, 4), rng.int(-5, 5)];
      const below = [m * pivot, rng.int(-4, 4), rng.int(-5, 5)];
      const item = number(
        `Elimination on $\\left[\\begin{array}{cc|c} ${top.join(" & ")} \\\\ ${below.join(" & ")} \\end{array}\\right]$ subtracts a multiple of row 1 from row 2 to make a 0 below the pivot. Which multiple?`,
        m,
        {
          check: `${below[0]} / ${pivot}`,
          explanation: `The multiplier is the entry to clear divided by the pivot: ${s(below[0])} ÷ ${pivot < 0 ? `(${s(pivot)})` : pivot} = ${s(m)}. Row 2 minus ${s(m)} times row 1 has 0 in its first place.`,
          hints: ["Which entry is the pivot?", "Divide the entry below it by the pivot."],
        },
      );
      return { ...item, wrong: mistakes(String(m), [-m, below[0], pivot, m + 1, m * pivot * pivot].map(String)) };
    },
  }),
  quick({
    id: "la.elimination.step",
    concept: "la.elimination",
    slot: "el-steps",
    seconds: 50,
    make(rng) {
      const top = [nz(rng, -3, 3), ...randomVec(rng, 3, -5, 5)];
      const m = nz(rng, -3, 3);
      const below = [m * top[0], ...randomVec(rng, 3, -5, 5)];
      const j = rng.int(1, 3);
      const value = below[j] - m * top[j];
      const where = j === 3 ? "last" : nth(j + 1);
      const item = number(
        `On $\\left[\\begin{array}{ccc|c} ${top.join(" & ")} \\\\ ${below.join(" & ")} \\end{array}\\right]$, row 2 becomes row 2 minus ${m < 0 ? `(${m})` : m} times row 1. What is the ${where} entry of the new row 2?`,
        value,
        {
          check: `${below[j]} - (${m}) * (${top[j]})`,
          explanation: `Every entry of the row changes, the right-hand side too: ${s(below[j])} − ${m < 0 ? `(${s(m)})` : m} × ${top[j] < 0 ? `(${s(top[j])})` : top[j]} = ${s(value)}.`,
          hints: ["The operation acts on the whole row.", `Take ${s(m)} times row 1's entry from row 2's.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [below[j] + m * top[j], below[j] - top[j], m * top[j] - below[j], value + 1].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la.elimination.read",
    concept: "la.elimination",
    slot: "el-read",
    seconds: 55,
    make(rng) {
      const kind = rng.pick(["one", "none", "infinitely many"] as const);
      const p = [nz(rng, -3, 3), nz(rng, -3, 3), nz(rng, -3, 3)];
      const rows =
        kind === "one"
          ? [
              [p[0], rng.int(-3, 3), rng.int(-3, 3), rng.int(-5, 5)],
              [0, p[1], rng.int(-3, 3), rng.int(-5, 5)],
              [0, 0, p[2], rng.int(-5, 5)],
            ]
          : [
              [p[0], rng.int(-3, 3), rng.int(-3, 3), rng.int(-5, 5)],
              rng.int(0, 1) === 0 ? [0, p[1], rng.int(-3, 3), rng.int(-5, 5)] : [0, 0, p[2], rng.int(-5, 5)],
              [0, 0, 0, kind === "none" ? nz(rng, -5, 5) : 0],
            ];
      const item = word(
        `After elimination, $[A \\mid b]$ is $${augmented(
          rows.map((r) => r.slice(0, 3)),
          rows.map((r) => r[3]),
        )}$. How many solutions has the system? Answer one, none or infinitely many.`,
        kind,
        {
          check: `(lambda rows: 'none' if any(r[:3] == [0, 0, 0] and r[3] != 0 for r in rows) else ('one' if all(rows[i][i] != 0 for i in range(3)) else 'infinitely many'))(${mPy(rows)})`,
          explanation:
            kind === "none"
              ? `The last row says 0 = ${s(rows[2][3])}, which nothing can make true, so there is no solution.`
              : kind === "one"
                ? "Every column has a pivot and no row says 0 equals something else, so back substitution gives exactly one solution."
                : "The last row says 0 = 0, no restriction at all, and one column has no pivot, so its unknown is free: infinitely many solutions.",
          hints: ["Look for a row of 0s on the left first.", "Then count the pivots."],
        },
      );
      return { ...item, wrong: ["one", "none", "infinitely many", "two"].filter((w) => w !== kind) };
    },
  }),
  short({
    id: "la.elimination.back",
    concept: "la.elimination",
    slot: "el-steps",
    seconds: 75,
    make(rng) {
      const x = randomVec(rng, 3, -4, 4);
      const u = [
        [1, rng.int(-3, 3), rng.int(-3, 3)],
        [0, rng.pick([1, -1, 2]), rng.int(-3, 3)],
        [0, 0, rng.pick([1, 2, -2, 3])],
      ];
      const b = matVec(u, x);
      const k = rng.int(0, 1);
      return number(
        `After elimination a system reads ${u
          .map((r, i) => `$${equationTex(r, b[i])}$`)
          .join(", ")
          .replace(/, (?=[^,]*$)/, " and ")}. What is $${UNKNOWNS[k]}$?`,
        x[k],
        {
          check: `next(v[${k}] for v in ((p, q, r) for p in range(-9, 10) for q in range(-9, 10) for r in range(-9, 10)) if all(sum(c * w for c, w in zip(row, v)) == rhs for row, rhs in zip(${mPy(u)}, ${vPy(b)})))`,
          explanation: `Back substitution from the bottom: the last equation gives z = ${s(x[2])}, the middle one then gives y = ${s(x[1])}, and the first gives x = ${s(x[0])}.`,
          hints: ["Start from the last equation.", "Put each value you find into the equation above it."],
        },
      );
    },
  }),
  short({
    id: "la.elimination.solve",
    concept: "la.elimination",
    slot: "el-steps",
    seconds: 150,
    make(rng) {
      const { l, u } = factors(rng, 3);
      const a = matMul(l, u);
      const x = randomVec(rng, 3, -3, 3);
      const b = matVec(a, x);
      const k = rng.int(0, 2);
      return number(
        `Solve ${a
          .map((r, i) => `$${equationTex(r, b[i])}$`)
          .join(", ")
          .replace(/, (?=[^,]*$)/, " and ")} by elimination. What is $${UNKNOWNS[k]}$?`,
        x[k],
        {
          check: `next(v[${k}] for v in ((p, q, r) for p in range(-9, 10) for q in range(-9, 10) for r in range(-9, 10)) if all(sum(c * w for c, w in zip(row, v)) == rhs for row, rhs in zip(${mPy(a)}, ${vPy(b)})))`,
          explanation: `Clearing x below the first pivot and then y below the second leaves a triangular system, and back substitution gives x = ${s(x[0])}, y = ${s(x[1])} and z = ${s(x[2])}. Check: each equation holds at ${vText(x)}.`,
          hints: ["Clear x from the second and third equations.", "Then clear y from the third, and substitute back."],
        },
      );
    },
  }),
  slow({
    id: "la.elimination.write",
    concept: "la.elimination",
    slot: "el-read",
    make(rng) {
      const n = rng.pick([2, 3, 3]);
      const { l, u } = factors(rng, n);
      const a = matMul(l, u);
      const pivots = u.map((r, i) => r[i]);
      return program(
        `Define \`pivots(a)\` that runs forward elimination, with no row swaps, on a copy of the square matrix \`a\` in exact \`Fraction\`s, and returns the list of its pivots in order, raising \`ValueError\` if a pivot place holds 0. Then print \`[str(p) for p in pivots(${mPy(a)})]\`.`,
        {
          fileName: "pivots.py",
          starterCode: "from fractions import Fraction\n\n\ndef pivots(a):\n    return []\n",
          tests: `from fractions import Fraction\n\n\ndef test_pivots():\n    expect_equal(pivots([[2, 1], [6, 4]]), [2, 1])\n    expect_equal(pivots([[1, 1, 1], [2, 1, -1], [1, -1, 2]]), [1, -1, 7])\n    expect_equal(pivots([[2, 1], [1, 3]]), [2, Fraction(5, 2)])\n    expect_equal(pivots([[5]]), [5])\n\n\ndef test_zero_pivot():\n    with expect_raises(ValueError):\n        pivots([[0, 1], [1, 0]])\n    with expect_raises(ValueError):\n        pivots([[1, 2], [2, 4]])\n\n\ndef test_unchanged():\n    a = [[2, 1], [6, 4]]\n    pivots(a)\n    expect_equal(a, [[2, 1], [6, 4]])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`[${pivots.map((p) => `'${p}'`).join(", ")}]\n`)})\n`,
        },
        `from fractions import Fraction\n\n\ndef pivots(a):\n    m = [[Fraction(v) for v in row] for row in a]\n    n = len(m)\n    found = []\n    for col in range(n):\n        if m[col][col] == 0:\n            raise ValueError("a zero pivot needs a row swap")\n        found.append(m[col][col])\n        for r in range(col + 1, n):\n            factor = m[r][col] / m[col][col]\n            m[r] = [p - factor * q for p, q in zip(m[r], m[col])]\n    return found\n\n\nprint([str(p) for p in pivots(${mPy(a)})])\n`,
        [
          "Copy the rows into lists of Fractions first, so a is left as it was.",
          "The pivot of column c is the entry in row c, column c once the columns before it are cleared.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
