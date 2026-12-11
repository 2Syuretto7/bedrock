import "server-only";
import { mistakes } from "@/content/algebra";
import { matMul, mPy, mTex, nz, py, randomVec, rankOfWhole, s, unimodular, vTex, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/**
 * A reduced row echelon form with whole entries: `rows` pivot rows in a
 * matrix with `cols` columns, the pivots in random columns, the first
 * pivot in column 1.
 */
function reduced(rng: Rng, rows: number, cols: number) {
  const rest = rng.shuffle(Array.from({ length: cols - 1 }, (_, i) => i + 1)).slice(0, rows - 1);
  const pivots = [0, ...rest.sort((a, b) => a - b)];
  const free = Array.from({ length: cols }, (_, c) => c).filter((c) => !pivots.includes(c));
  const r = pivots.map((p) =>
    Array.from({ length: cols }, (_, c) => {
      if (c === p) return 1;
      if (pivots.includes(c) || c < p) return 0;
      return rng.int(-3, 3);
    }),
  );
  return { r, pivots, free };
}

const templates: Generator[] = [
  // The reduced row echelon form.
  quick({
    id: "la2.rref.entry",
    concept: "la2.rref",
    slot: "cs-rref",
    seconds: 60,
    make(rng) {
      for (;;) {
        const { r, pivots, free } = reduced(rng, 2, 3);
        const e = unimodular(rng, 2, 3);
        const a = matMul(e, r);
        if (a.flat().some((x) => Math.abs(x) > 9)) continue;
        const j = free[0];
        const i = rng.int(0, 1);
        if (j < pivots[i]) continue;
        const value = r[i][j];
        const item = number(
          `What is the entry in row ${i + 1}, column ${j + 1} of the reduced row echelon form of $${mTex(a)}$?`,
          value,
          {
            check: py(`rref(${mPy(a)})[0][${i}][${j}]`),
            explanation: `Gauss–Jordan elimination ends with rows ${vText(r[0])} and ${vText(r[1])}: pivots of 1 in columns ${pivots[0] + 1} and ${pivots[1] + 1}, with 0 above and below each.`,
            hints: [
              "Eliminate below the first pivot, divide each row by its pivot, then clear above the second pivot.",
              "Every pivot is 1 and alone in its column.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(value), [a[i][j], -value, value + 1, r[1 - i][j]].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.rref.special",
    concept: "la2.rref",
    slot: "cs-rref",
    seconds: 45,
    make(rng) {
      const { r, pivots, free } = reduced(rng, rng.int(2, 3), 5);
      const j = rng.pick(free);
      const i = rng.pick(pivots.map((_, row) => row).filter((row) => pivots[row] < j));
      if (r[i][j] === 0) r[i][j] = nz(rng, -3, 3);
      const k = pivots[i];
      const value = -r[i][j] + 0;
      const item = number(
        `$R = ${mTex(r)}$ is in reduced row echelon form. In its special solution with $x_${j + 1} = 1$ and every other free variable 0, what is $x_${k + 1}$?`,
        value,
        {
          check: py(`null(${mPy(r)})[${free.indexOf(j)}][${k}]`),
          explanation: `Row ${i + 1} reads x${sub(k + 1)} + (its entries in the free columns times the free variables) = 0. With x${sub(j + 1)} = 1 and the other free variables 0, x${sub(k + 1)} = ${s(value)}: the entry of R with its sign changed.`,
          hints: [`Row ${i + 1} is an equation for x${sub(k + 1)}.`, "Put the free variables into it."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [r[i][j], 1, value + 1, 0].map(String)) };
    },
  }),
  short({
    id: "la2.rref.three",
    concept: "la2.rref",
    slot: "cs-rref",
    seconds: 120,
    make(rng) {
      for (;;) {
        const { r, pivots, free } = reduced(rng, 2, 4);
        const zero = [0, 0, 0, 0];
        const e = unimodular(rng, 3, 3);
        const a = matMul(e, [...r, zero]);
        if (a.flat().some((x) => Math.abs(x) > 12) || rankOfWhole(a) !== 2) continue;
        const j = rng.pick(free.filter((c) => c > pivots[1]).length ? free.filter((c) => c > pivots[1]) : free);
        const i = j > pivots[1] ? rng.int(0, 1) : 0;
        if (j < pivots[i]) continue;
        return number(
          `What is the entry in row ${i + 1}, column ${j + 1} of the reduced row echelon form of $${mTex(a)}$?`,
          r[i][j],
          {
            check: py(`rref(${mPy(a)})[0][${i}][${j}]`),
            explanation: `Elimination leaves two pivot rows and a zero row. Dividing by the pivots and clearing above them gives ${vText(r[0])} and ${vText(r[1])}, with pivots in columns ${pivots[0] + 1} and ${pivots[1] + 1}.`,
            hints: [
              "Eliminate down first: one row becomes zero.",
              "Divide each pivot row by its pivot, then clear the entry above the second pivot.",
            ],
          },
        );
      }
    },
  }),
  // The complete solution.
  quick({
    id: "la2.complete-solution.condition",
    concept: "la2.complete-solution",
    slot: "cs-complete",
    seconds: 60,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 3);
        const r1 = randomVec(rng, n, -2, 3);
        const r2 = randomVec(rng, n, -2, 3);
        if (rankOfWhole([r1, r2]) < 2) continue;
        const [al, be] = [nz(rng, -2, 2), nz(rng, -2, 2)];
        const r3 = r1.map((x, i) => al * x + be * r2[i] + 0);
        const b = [rng.int(-4, 5), rng.int(-4, 5)];
        const k = al * b[0] + be * b[1];
        const a = [r1, r2, r3];
        const item = number(`For which number $k$ does $${mTex(a)} x = (${b[0]}, ${b[1]}, k)$ have a solution?`, k, {
          check: py(
            `next(k for k in range(-60, 61) if rank([${a.map((row, i) => `[${[...row, i < 2 ? b[i] : "k"].join(", ")}]`).join(", ")}]) == 2)`,
          ),
          explanation: `Row 3 of A is ${s(al)} times row 1 plus ${s(be)} times row 2, so elimination ends with the zero row 0 = b₃ − (${s(al)}b₁ + ${s(be)}b₂). A solution exists exactly when k = ${s(al)} × ${s(b[0])} + ${s(be)} × ${s(b[1])} = ${s(k)}.`,
          hints: [
            "Find the combination of rows 1 and 2 that gives row 3.",
            "The same combination of b₁ and b₂ must give k.",
          ],
        });
        return { ...item, wrong: mistakes(String(k), [b[0] + b[1], -k, k + 1, al * b[1] + be * b[0]].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.complete-solution.member",
    concept: "la2.complete-solution",
    slot: "cs-complete",
    seconds: 45,
    make(rng) {
      const xp = randomVec(rng, 3, -3, 4);
      const k = rng.int(0, 2);
      const known = (k + rng.int(1, 2)) % 3;
      const v = randomVec(rng, 3, -2, 3).map((x, i) => (i === known && x === 0 ? 1 : x));
      const t = nz(rng, -3, 3);
      const x = xp.map((a, i) => a + t * v[i] + 0);
      const shown = x.map((a, i) => (i === k ? "c" : String(a)));
      const item = number(
        `$x = ${vTex(xp)}$ solves $Ax = b$, and the null space of $A$ is the line through $${vTex(v)}$. For which number $c$ is $(${shown.join(", ")})$ also a solution?`,
        x[k],
        {
          check: `${xp[k]} + ${v[k]} * (${x[known]} - ${xp[known]}) // ${v[known]}`,
          explanation: `Every solution is ${vText(xp)} + t${vText(v)}. Entry ${known + 1} matches when t = ${s(t)}, so c = ${s(xp[k])} + ${s(t)} × ${s(v[k])} = ${s(x[k])}.`,
          hints: [
            "Every solution is the particular one plus a multiple of the null space vector.",
            "Find the multiple from an entry you know.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(x[k]), [xp[k], xp[k] - t * v[k], x[k] + 1, t * v[k]].map(String)) };
    },
  }),
  short({
    id: "la2.complete-solution.particular",
    concept: "la2.complete-solution",
    slot: "cs-complete",
    seconds: 120,
    make(rng) {
      for (;;) {
        const { r, pivots } = reduced(rng, 2, 4);
        const d = [rng.int(-4, 5), rng.int(-4, 5)];
        const e = unimodular(rng, 2, 3);
        const a = matMul(e, r);
        const b = matMul(
          e,
          d.map((x) => [x]),
        ).map((row) => row[0]);
        if (a.flat().some((x) => Math.abs(x) > 9) || b.some((x) => Math.abs(x) > 15)) continue;
        const i = rng.int(0, 1);
        const augmented = a.map((row, k) => [...row, b[k]]);
        return number(
          `$A = ${mTex(a)}$ and $b = ${vTex(b)}$. In the particular solution of $Ax = b$ with every free variable 0, what is $x_${pivots[i] + 1}$?`,
          d[i],
          {
            check: py(`rref(${mPy(augmented)})[0][${i}][4]`),
            explanation: `Reducing [A | b] gives the rows ${vText([...r[0], d[0]])} and ${vText([...r[1], d[1]])}, with pivots in columns ${pivots[0] + 1} and ${pivots[1] + 1}. With the free variables 0, each pivot variable equals the last entry of its row: x${sub(pivots[i] + 1)} = ${s(d[i])}.`,
            hints: [
              "Reduce the augmented matrix [A | b] to [R | d].",
              "With the free variables 0, each pivot row says its pivot variable equals its entry of d.",
            ],
          },
        );
      }
    },
  }),
];

/** A subscript digit, for a variable's name in plain text. */
function sub(n: number) {
  return String(n).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)]);
}

export const generators = generated(templates);
