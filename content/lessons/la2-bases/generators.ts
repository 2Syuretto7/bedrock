import "server-only";
import { mistakes } from "@/content/algebra";
import {
  fracTex,
  fracText,
  matVec,
  mPy,
  mTex,
  nz,
  py,
  pyq,
  randomMat,
  randomVec,
  rankOfWhole,
  s,
  spanningSet,
  transpose,
  unimodular,
  vPy,
  vTex,
  vText,
} from "@/content/linear";
import { counted, expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const det3 = (m: number[][]) =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
  m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
  m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

/** A matrix for Python with the letter k in one place. */
const withLetter = (m: number[][], i: number, j: number, letter: string) =>
  `[${m.map((r, a) => `[${r.map((x, b) => (a === i && b === j ? letter : String(x))).join(", ")}]`).join(", ")}]`;

const templates: Generator[] = [
  // Independence.
  quick({
    id: "la2.independence.parallel",
    concept: "la2.independence",
    slot: "ba-independence",
    seconds: 40,
    make(rng) {
      const n = rng.int(2, 3);
      const u = randomVec(rng, n, -3, 4).map((x, i) => (i === 0 && x === 0 ? 1 : x));
      const m = nz(rng, -3, 3);
      const v = u.map((x) => m * x + 0);
      const hide = rng.int(1, n - 1);
      const shown = v.map((x, i) => (i === hide ? "k" : String(x)));
      const item = number(`For which number $k$ are $${vTex(u)}$ and $(${shown.join(", ")})$ dependent?`, v[hide], {
        check: `${m} * ${vPy(u)}[${hide}]`,
        explanation: `Two vectors are dependent when one is a multiple of the other. The first entries say the multiple is ${s(m)}, so k = ${s(m)} × ${s(u[hide])} = ${s(v[hide])}.`,
        hints: [
          "Two vectors are dependent when they lie on one line through 0.",
          "Find the multiple from the first entries.",
        ],
      });
      return { ...item, wrong: mistakes(String(v[hide]), [u[hide], v[hide] + m, -v[hide], m].map(String)) };
    },
  }),
  quick({
    id: "la2.independence.third",
    concept: "la2.independence",
    slot: "ba-independence",
    seconds: 55,
    make(rng) {
      for (;;) {
        const u = randomVec(rng, 3, -2, 3);
        const v = randomVec(rng, 3, -2, 3);
        const [a, b] = [nz(rng, -2, 2), nz(rng, -2, 2)];
        const w = u.map((x, i) => a * x + b * v[i] + 0);
        const hide = rng.int(0, 2);
        // k is fixed only when the determinant really depends on it.
        const columns = [u, v, w];
        const at = (k: number) =>
          det3(transpose(columns.map((c, ci) => (ci === 2 ? c.map((x, i) => (i === hide ? k : x)) : c))));
        if (at(0) === at(1)) continue;
        const shown = w.map((x, i) => (i === hide ? "k" : String(x)));
        const item = number(
          `For which number $k$ are $${vTex(u)}$, $${vTex(v)}$ and $(${shown.join(", ")})$ dependent?`,
          w[hide],
          {
            check: py(`next(k for k in range(-60, 61) if det(${withLetter(transpose([u, v, w]), hide, 2, "k")}) == 0)`),
            explanation: `The third vector is ${s(a)}${vText(u)} + ${s(b)}${vText(v)} when k = ${s(w[hide])}, and then they are dependent. For any other k the matrix with these columns has a nonzero determinant.`,
            hints: [
              "Three vectors in three dimensions are dependent when their matrix is singular.",
              "Look for the third as a combination of the first two, using the entries you know.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(w[hide]), [w[hide] + 1, -w[hide], w[hide] - 1].map(String)) };
      }
    },
  }),
  short({
    id: "la2.independence.parameter",
    concept: "la2.independence",
    slot: "ba-independence",
    seconds: 90,
    make(rng) {
      for (;;) {
        const m = randomMat(rng, 3, 3, -2, 3);
        const [i, j] = [rng.int(0, 2), rng.int(0, 2)];
        const at = (t: number) => det3(m.map((r, a) => r.map((x, b) => (a === i && b === j ? t : x))));
        const slope = at(1) - at(0);
        if (slope === 0) continue;
        const shown = m.map((r, a) => r.map((x, b) => (a === i && b === j ? "t" : String(x))));
        return expression(
          `For which number $t$ are the columns of $${mTex(shown)}$ dependent? Give an exact number.`,
          fracTex(-at(0), slope),
          {
            check: pyq(
              `F(-det(${withLetter(m, i, j, "0")}), det(${withLetter(m, i, j, "1")}) - det(${withLetter(m, i, j, "0")}))`,
            ),
            explanation: `Square, so the columns are dependent exactly when the determinant is 0. Expanding, it is ${s(slope)}t${at(0) === 0 ? "" : ` ${at(0) < 0 ? "−" : "+"} ${Math.abs(at(0))}`}, which is 0 at t = ${fracText(-at(0), slope)}.`,
            hints: [
              "Columns of a square matrix are dependent exactly when it is singular.",
              "The determinant is a linear expression in t.",
            ],
          },
        );
      }
    },
  }),
  // Bases.
  quick({
    id: "la2.basis.coordinate",
    concept: "la2.basis",
    slot: "ba-basis",
    seconds: 50,
    make(rng) {
      const m = unimodular(rng, 2, 4);
      const c = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const v = matVec(m, c);
      const k = rng.int(0, 1);
      const [b1, b2] = transpose(m);
      const item = number(
        `$${vTex(b1)}$ and $${vTex(b2)}$ are a basis of $\\mathbb{R}^2$. What is the ${k === 0 ? "first" : "second"} coordinate of $${vTex(v)}$ in it?`,
        c[k],
        {
          check: py(`solve(${mPy(m)}, ${vPy(v)})[${k}]`),
          explanation: `Solve c₁${vText(b1)} + c₂${vText(b2)} = ${vText(v)}: c₁ = ${s(c[0])} and c₂ = ${s(c[1])}.`,
          hints: ["Write the vector as c₁b₁ + c₂b₂.", "Two equations in two unknowns."],
        },
      );
      return { ...item, wrong: mistakes(String(c[k]), [c[1 - k], -c[k], v[k]].map(String)) };
    },
  }),
  quick({
    id: "la2.basis.vector",
    concept: "la2.basis",
    slot: "ba-basis",
    seconds: 45,
    make(rng) {
      const m = unimodular(rng, 3, 3);
      const basis = transpose(m);
      const c = randomVec(rng, 3, -2, 3).map((x, i) => (i === 0 && x === 0 ? 1 : x));
      const v = matVec(m, c);
      const k = rng.int(0, 2);
      const item = number(
        `In the basis $${vTex(basis[0])}$, $${vTex(basis[1])}$, $${vTex(basis[2])}$, a vector has coordinates $${vTex(c)}$. What is its entry ${k + 1}?`,
        v[k],
        {
          check: `sum(c * b[${k}] for c, b in zip(${vPy(c)}, ${mPy(basis)}))`,
          explanation: `The vector is ${s(c[0])}b₁ + ${s(c[1])}b₂ + ${s(c[2])}b₃ = ${vText(v)}.`,
          hints: [
            "Coordinates are the weights on the basis vectors.",
            "Add up the weights times entry " + (k + 1) + " of each basis vector.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(v[k]), [c[k], v[k] + 1, v[(k + 1) % 3]].map(String)) };
    },
  }),
  short({
    id: "la2.basis.coordinate3",
    concept: "la2.basis",
    slot: "ba-basis",
    seconds: 100,
    make(rng) {
      const m = unimodular(rng, 3, 3);
      const basis = transpose(m);
      const c = randomVec(rng, 3, -3, 3);
      const v = matVec(m, c);
      const k = rng.int(0, 2);
      return number(
        `$${vTex(basis[0])}$, $${vTex(basis[1])}$ and $${vTex(basis[2])}$ are a basis of $\\mathbb{R}^3$. What is coordinate ${k + 1} of $${vTex(v)}$ in it?`,
        c[k],
        {
          check: py(`solve(${mPy(m)}, ${vPy(v)})[${k}]`),
          explanation: `With the basis vectors as the columns of M, the coordinates solve Mc = ${vText(v)}. Elimination gives c = ${vText(c)}.`,
          hints: ["Put the basis vectors in the columns of a matrix M.", "Solve Mc = v by elimination."],
        },
      );
    },
  }),
  // Dimension.
  quick({
    id: "la2.dimension.span",
    concept: "la2.dimension",
    slot: "ba-dimension",
    seconds: 60,
    make(rng) {
      const n = rng.int(3, 4);
      const count = rng.int(3, 4);
      const rank = rng.int(1, Math.min(n, count) - 1) + (rng.int(0, 2) === 0 ? 1 : 0);
      const vectors = spanningSet(rng, n, Math.min(rank, count), count);
      const value = rankOfWhole(vectors);
      const item = number(
        `What is the dimension of the span of ${vectors
          .map((v) => `$${vTex(v)}$`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")}?`,
        value,
        {
          check: py(`rank(${mPy(vectors)})`),
          explanation: `Drop each vector that is a combination of the ones before it; ${counted(value, "vector")} ${value === 1 ? "is" : "are"} left, independent, so the dimension is ${value}. Elimination on the matrix with these rows finds ${counted(value, "pivot")}.`,
          hints: [
            "The dimension of a span is the number of independent vectors among them.",
            "Eliminate, and count the pivots.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [count, value + 1, value - 1, n].map(String)) };
    },
  }),
  quick({
    id: "la2.dimension.named",
    concept: "la2.dimension",
    slot: "ba-dimension",
    seconds: 40,
    make(rng) {
      const n = rng.int(2, 5);
      const m = rng.int(2, 4);
      const spaces: [string, number, number[]][] = [
        [`the $${m} \\times ${n}$ matrices`, m * n, [m + n, m * n - 1, n]],
        [`the symmetric $${n} \\times ${n}$ matrices`, (n * (n + 1)) / 2, [n * n, n, (n * (n - 1)) / 2]],
        [`the upper triangular $${n} \\times ${n}$ matrices`, (n * (n + 1)) / 2, [n * n, n, (n * (n - 1)) / 2]],
        [`the $${n} \\times ${n}$ matrices with every entry off the diagonal 0`, n, [n * n, 1, 2 * n]],
        [`the polynomials of degree at most ${n}`, n + 1, [n, n + 2, 2 * n]],
        [`the $${n} \\times ${n}$ matrices with trace 0`, n * n - 1, [n * n, n - 1, n * n - n]],
      ];
      const [name, value, slips] = rng.pick(spaces);
      const item = number(`What is the dimension of the space of ${name}?`, value, {
        check: String(value),
        explanation: `Count the numbers that can be chosen freely: each gives one vector of a basis, so the dimension is ${value}.`,
        hints: ["Find a basis: one vector for each entry you can choose freely.", "Count it."],
      });
      return { ...item, wrong: mistakes(String(value), slips.map(String)) };
    },
  }),
  short({
    id: "la2.dimension.roots",
    concept: "la2.dimension",
    slot: "ba-dimension",
    seconds: 60,
    make(rng) {
      const n = rng.int(2, 5);
      const k = rng.int(1, Math.min(n, 3));
      const points = rng
        .shuffle([-3, -2, -1, 0, 1, 2, 3])
        .slice(0, k)
        .sort((a, b) => a - b);
      const value = n + 1 - k;
      const rows = points.map((a) => Array.from({ length: n + 1 }, (_, e) => a ** e));
      return number(
        `What is the dimension of the space of polynomials $p$ of degree at most ${n} with ${points.map((a) => `$p(${a}) = 0$`).join(" and ")}?`,
        value,
        {
          check: py(`len(null(${mPy(rows)}))`),
          explanation: `Such a p is ${points.map((a) => (a === 0 ? "x" : `(x ${a < 0 ? "+" : "−"} ${Math.abs(a)})`)).join("")} times any polynomial of degree at most ${n - k}, which has ${n - k + 1} free coefficients. Each of the ${counted(k, "condition")} cuts the dimension ${n + 1} by one: ${value}.`,
          hints: ["Each root gives a factor of p.", "What is left to choose once the factors are taken out?"],
        },
      );
    },
  }),
];

export const generators = generated(templates);
