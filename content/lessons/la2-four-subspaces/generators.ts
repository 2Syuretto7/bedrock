import "server-only";
import { mistakes } from "@/content/algebra";
import { mPy, mTex, nz, py, randomVec, rankOfWhole, s, spanningSet, vText } from "@/content/linear";
import { counted, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A matrix for Python with a letter in one place. */
const withLetter = (m: number[][], i: number, j: number, letter: string) =>
  `[${m.map((r, a) => `[${r.map((x, b) => (a === i && b === j ? letter : String(x))).join(", ")}]`).join(", ")}]`;

const templates: Generator[] = [
  // The column space and the null space.
  quick({
    id: "la2.column-null-space.line",
    concept: "la2.column-null-space",
    slot: "fs-spaces",
    seconds: 45,
    make(rng) {
      const u = [nz(rng, 1, 3), nz(rng, -3, 3)];
      const weights = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const columns = weights.map((w) => u.map((x) => w * x));
      const a = [columns.map((c) => c[0]), columns.map((c) => c[1])];
      const m = nz(rng, -3, 3);
      const b = u.map((x) => m * x);
      const item = number(`For which number $k$ is $b = (${b[0]}, k)$ in the column space of $A = ${mTex(a)}$?`, b[1], {
        check: `${b[0]} * ${u[1]} / ${u[0]}`,
        explanation: `Both columns are multiples of ${vText(u)}, so the column space is the line through it. (${s(b[0])}, k) is ${s(m)} times ${vText(u)} when k = ${s(b[1])}.`,
        hints: ["What do the columns of A have in common?", "The column space is a line through 0."],
      });
      return { ...item, wrong: mistakes(String(b[1]), [b[0], -b[1], b[1] + u[1], u[1]].map(String)) };
    },
  }),
  quick({
    id: "la2.column-null-space.special",
    concept: "la2.column-null-space",
    slot: "fs-spaces",
    seconds: 45,
    make(rng) {
      const r = [1, nz(rng, -3, 3), nz(rng, -3, 3)];
      const m = nz(rng, 2, 3);
      const a = [r, r.map((x) => m * x)];
      const free = rng.int(1, 2);
      const item = number(
        `$A = ${mTex(a)}$. Its null space has a special solution with $x_${free + 1} = 1$ and the other free variable 0. What is its first entry?`,
        -r[free],
        {
          check: py(`null(${mPy(a)})[${free - 1}][0]`),
          explanation: `With x${free === 1 ? "₂ = 1 and x₃" : "₃ = 1 and x₂"} = 0, the first row says x₁ ${r[free] < 0 ? "−" : "+"} ${Math.abs(r[free])} = 0, so x₁ = ${s(-r[free])}. The second row is ${m} times the first.`,
          hints: ["Put the free variables in: one of them 1, the other 0.", "Solve the first row for x₁."],
        },
      );
      return { ...item, wrong: mistakes(String(-r[free]), [r[free], 1, -r[3 - free]].map(String)) };
    },
  }),
  short({
    id: "la2.column-null-space.relation",
    concept: "la2.column-null-space",
    slot: "fs-spaces",
    seconds: 75,
    make(rng) {
      for (;;) {
        const c1 = randomVec(rng, 3, -2, 3);
        const c2 = randomVec(rng, 3, -2, 3);
        if (rankOfWhole([c1, c2]) < 2) continue;
        const [al, be] = [nz(rng, -3, 3), nz(rng, -3, 3)];
        const c3 = c1.map((x, i) => al * x + be * c2[i] + 0);
        const a = [0, 1, 2].map((i) => [c1[i], c2[i], c3[i]]);
        const k = rng.int(0, 1);
        const x = [al, be, -1];
        return number(
          `The null space of $A = ${mTex(a)}$ is a line. It holds a vector with third entry $-1$. What is its ${k === 0 ? "first" : "second"} entry?`,
          x[k],
          {
            check: py(`[-v / null(${mPy(a)})[0][2] for v in null(${mPy(a)})[0]][${k}]`),
            explanation: `Column 3 is ${s(al)} times column 1 plus ${s(be)} times column 2, so ${s(al)}a₁ + ${s(be)}a₂ − a₃ = 0, which says A${vText(x)} = 0. The null space is the line through ${vText(x)}.`,
            hints: [
              "A vector in the null space is a recipe for 0 from the columns.",
              "Write column 3 as a combination of columns 1 and 2.",
            ],
          },
        );
      }
    },
  }),
  // Rank.
  quick({
    id: "la2.rank.known",
    concept: "la2.rank",
    slot: "fs-rank",
    seconds: 50,
    make(rng) {
      const rows = rng.int(3, 4);
      const n = rng.int(3, 4);
      const target = rng.int(1, Math.min(rows, n));
      const a = spanningSet(rng, n, target, rows);
      const value = rankOfWhole(a);
      const item = number(`What is the rank of $${mTex(a)}$?`, value, {
        check: py(`rank(${mPy(a)})`),
        explanation: `Elimination leaves ${counted(value, "pivot")}, so the rank is ${value}: ${counted(value, "row")} ${value === 1 ? "is" : "are"} independent and the others are combinations of ${value === 1 ? "it" : "them"}.`,
        hints: ["The rank is the number of pivots.", "Look for rows that are combinations of others."],
      });
      return { ...item, wrong: mistakes(String(value), [Math.min(rows, n), value + 1, value - 1, rows].map(String)) };
    },
  }),
  quick({
    id: "la2.rank.two-by-two",
    concept: "la2.rank",
    slot: "fs-rank",
    seconds: 40,
    make(rng) {
      const a = nz(rng, 1, 4);
      const b = nz(rng, -4, 4);
      const c = a * nz(rng, -3, 3);
      const k = (b * c) / a;
      const item = number(
        `For which number $k$ does $${mTex([
          [a, b],
          [c, "k"],
        ])}$ have rank 1?`,
        k,
        {
          check: `${b} * ${c} / ${a}`,
          explanation: `Rank 1 means the second row is a multiple of the first: ${s(c / a)} times it, so k = ${s(c / a)} × ${s(b)} = ${s(k)}. Then ad − bc = 0.`,
          hints: ["A 2 by 2 matrix with a nonzero entry has rank 1 when its determinant is 0.", "Solve ak − bc = 0."],
        },
      );
      return { ...item, wrong: mistakes(String(k), [-k, b * c, c - b].map(String)) };
    },
  }),
  short({
    id: "la2.rank.parameter",
    concept: "la2.rank",
    slot: "fs-rank",
    seconds: 90,
    make(rng) {
      for (;;) {
        const r1 = randomVec(rng, 3, -2, 3);
        const r2 = randomVec(rng, 3, -2, 3);
        if (rankOfWhole([r1, r2]) < 2) continue;
        const [al, be] = [nz(rng, -2, 2), nz(rng, -2, 2)];
        const r3 = r1.map((x, i) => al * x + be * r2[i] + 0);
        const j = rng.int(0, 2);
        const m = [r1, r2, r3];
        // t must be the only value giving rank 2: the 2 by 2 minors of rows 1 and 2 avoiding column j cannot all vanish.
        const others = [0, 1, 2].filter((c) => c !== j);
        if (r1[others[0]] * r2[others[1]] - r1[others[1]] * r2[others[0]] === 0) continue;
        return number(
          `For which number $t$ does $${mTex(m.map((r, a) => r.map((x, b) => (a === 2 && b === j ? "t" : x))))}$ have rank 2?`,
          r3[j],
          {
            check: py(`next(t for t in range(-60, 61) if rank(${withLetter(m, 2, j, "t")}) == 2)`),
            explanation: `The first two rows are independent, so the rank is 2 exactly when row 3 is a combination of them. Its other entries say row 3 = ${s(al)} row 1 + ${s(be)} row 2, which needs t = ${s(r3[j])}.`,
            hints: [
              "The first two rows are independent: is the third a combination of them?",
              "Find the combination from the entries you know.",
            ],
          },
        );
      }
    },
  }),
  // Rank–nullity.
  quick({
    id: "la2.rank-nullity.dimensions",
    concept: "la2.rank-nullity",
    slot: "fs-nullity",
    seconds: 40,
    make(rng) {
      const m = rng.int(2, 7);
      const n = rng.int(2, 7);
      const r = rng.int(1, Math.min(m, n));
      const which = rng.pick(["null", "left"] as const);
      const value = which === "null" ? n - r : m - r;
      const item = number(
        `$A$ is a $${m} \\times ${n}$ matrix of rank ${r}. What is the dimension of its ${which === "null" ? "null space" : "left null space"}?`,
        value,
        {
          check: which === "null" ? `${n} - ${r}` : `${m} - ${r}`,
          explanation:
            which === "null"
              ? `Rank–nullity: the null space has dimension n − r = ${n} − ${r} = ${value}, one for each free column.`
              : `The left null space is the null space of Aᵀ, which is ${n} by ${m} with rank ${r}, so its dimension is m − r = ${m} − ${r} = ${value}.`,
          hints:
            which === "null"
              ? ["Rank plus nullity is the number of columns.", "Subtract the rank from n."]
              : ["The left null space is the null space of Aᵀ.", "Aᵀ has m columns and the same rank."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [which === "null" ? m - r : n - r, r, value + 1, m + n - r].map(String)),
      };
    },
  }),
  quick({
    id: "la2.rank-nullity.rank",
    concept: "la2.rank-nullity",
    slot: "fs-nullity",
    seconds: 40,
    make(rng) {
      const m = rng.int(2, 7);
      const n = rng.int(2, 8);
      const r = rng.int(1, Math.min(m, n));
      const item = number(
        `$A$ is a $${m} \\times ${n}$ matrix whose null space has dimension ${n - r}. What is the dimension of its column space?`,
        r,
        {
          check: `${n} - ${n - r}`,
          explanation: `Rank–nullity: r + (n − r) = n, so r = ${n} − ${n - r} = ${r}. The column space has dimension r.`,
          hints: ["Rank plus nullity is the number of columns.", "The column space has dimension equal to the rank."],
        },
      );
      return { ...item, wrong: mistakes(String(r), [m - (n - r), n - r, n].map(String)) };
    },
  }),
  short({
    id: "la2.rank-nullity.count",
    concept: "la2.rank-nullity",
    slot: "fs-nullity",
    seconds: 90,
    make(rng) {
      const rows = rng.int(3, 4);
      const n = rng.int(3, 5);
      const target = rng.int(1, Math.min(rows, n) - 1);
      const a = spanningSet(rng, n, target, rows);
      const r = rankOfWhole(a);
      const which = rng.pick(["null", "left"] as const);
      const value = which === "null" ? n - r : rows - r;
      return number(
        `What is the dimension of the ${which === "null" ? "null space" : "left null space"} of $${mTex(a)}$?`,
        value,
        {
          check: py(which === "null" ? `len(null(${mPy(a)}))` : `len(null(T(${mPy(a)})))`),
          explanation: `Elimination finds rank ${r}. The matrix is ${rows} by ${n}, so the ${which === "null" ? `null space has dimension ${n} − ${r}` : `left null space has dimension ${rows} − ${r}`} = ${value}.`,
          hints: [
            "Find the rank first.",
            which === "null" ? "Subtract it from the number of columns." : "Subtract it from the number of rows.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
