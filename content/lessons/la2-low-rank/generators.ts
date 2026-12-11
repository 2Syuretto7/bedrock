import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mPy, mTex, nz, py, pyq, s, vPy } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A list of numbers in words: "4, 1 and 9". */
const listOf = (xs: readonly number[]) =>
  xs.length === 1 ? s(xs[0]) : `${xs.slice(0, -1).map(s).join(", ")} and ${s(xs[xs.length - 1])}`;

/** Distinct whole singular values, largest first. */
function singularValues(rng: Rng, count: number, top = 12): number[] {
  for (;;) {
    const values = Array.from({ length: count }, () => rng.int(1, top)).sort((x, y) => y - x);
    if (new Set(values).size === count) return values;
  }
}

/**
 * A matrix with one entry that is not zero in each row and each column, at
 * most: its singular values are the sizes of those entries, with the axes
 * for singular vectors.
 */
function scattered(rng: Rng): number[][] {
  for (;;) {
    const [m, n] = [rng.int(2, 3), rng.int(2, 3)];
    const a = Array.from({ length: m }, () => Array.from({ length: n }, () => 0));
    const columns = [0, 1, 2].slice(0, n).sort(() => (rng.int(0, 1) ? 1 : -1));
    const used = new Set<number>();
    for (let i = 0; i < Math.min(m, n); i++) {
      const value = nz(rng, -9, 9);
      if (used.has(Math.abs(value))) continue;
      used.add(Math.abs(value));
      a[i][columns[i]] = value;
    }
    const sizes = a.flat().filter((x) => x !== 0);
    if (sizes.length >= 2) return a;
  }
}

const templates: Generator[] = [
  // The best approximation of rank k.
  quick({
    id: "la2.eckart-young.error",
    concept: "la2.eckart-young",
    slot: "lr-best",
    seconds: 40,
    make(rng) {
      const count = rng.int(3, 5);
      const sigma = singularValues(rng, count, 9);
      const k = rng.int(1, count - 1);
      const frobenius = rng.int(0, 1) === 1;
      const dropped = sigma.slice(k);
      const value = frobenius ? dropped.reduce((t, x) => t + x * x, 0) : sigma[k];
      const item = number(
        `$A$ has singular values ${listOf(sigma)}. What is ${frobenius ? `$\\|A - A_${k}\\|_F^2$` : `$\\|A - A_${k}\\|$`}, for $A_${k}$ its best approximation of rank ${k}?`,
        value,
        {
          check: frobenius ? `sum(x * x for x in ${vPy(sigma)}[${k}:])` : `${vPy(sigma)}[${k}]`,
          explanation: frobenius
            ? `A − A${k === 1 ? "₁" : "ₖ"} keeps the singular values left out, ${listOf(dropped)}, so its squared Frobenius norm is the sum of their squares, ${value}.`
            : `A − Aₖ is σₖ₊₁uₖ₊₁vₖ₊₁ᵀ + …, whose largest singular value is σ${k + 1 === 2 ? "₂" : k + 1 === 3 ? "₃" : k + 1 === 4 ? "₄" : "₅"} = ${value}.`,
          hints: [
            "What does Aₖ leave out?",
            frobenius ? "Add the squares of what is left out." : "The norm is the largest singular value left out.",
          ],
        },
      );
      const sum = dropped.reduce((t, x) => t + x, 0);
      return {
        ...item,
        wrong: mistakes(
          String(value),
          (frobenius
            ? [sum, value - dropped[0] * dropped[0], sigma[k - 1] * sigma[k - 1] + value, value + 1]
            : [sigma[k - 1], sigma[count - 1], sigma[k] * sigma[k], value + 1]
          ).map(String),
        ),
      };
    },
  }),
  quick({
    id: "la2.eckart-young.storage",
    concept: "la2.eckart-young",
    slot: "lr-best",
    seconds: 40,
    make(rng) {
      const [m, n] = [rng.pick([20, 40, 50, 60, 80, 100, 200]), rng.pick([10, 20, 30, 40, 50])];
      const k = rng.int(1, 5);
      const saved = rng.int(0, 1) === 1;
      const stored = k * (m + n + 1);
      const value = saved ? m * n - stored : stored;
      const item = number(
        saved
          ? `A $${m} \\times ${n}$ matrix is replaced by its best approximation of rank ${k}, stored as ${k === 1 ? "one number $\\sigma_1$ and vectors $u_1$, $v_1$" : `${k} numbers $\\sigma_i$ and ${k} pairs of vectors $u_i$, $v_i$`}. How many fewer numbers is that than the whole matrix?`
          : `How many numbers does it take to store the best approximation of rank ${k} of a $${m} \\times ${n}$ matrix, as its ${k === 1 ? "one number $\\sigma_1$ and vectors $u_1$, $v_1$" : `${k} numbers $\\sigma_i$ and ${k} pairs of vectors $u_i$, $v_i$`}?`,
        value,
        {
          check: saved ? `${m} * ${n} - ${k} * (${m} + ${n} + 1)` : `${k} * (${m} + ${n} + 1)`,
          explanation: `Each piece σuvᵀ needs 1 + ${m} + ${n} = ${m + n + 1} numbers, so ${k} ${k === 1 ? "piece needs" : "pieces need"} ${stored}${saved ? `, against ${m * n} for the whole matrix: ${value} fewer` : ""}.`,
          hints: [`u has ${m} entries and v has ${n}.`, "Count one piece, with its σ, then multiply."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [m * n, k * (m + n), k * m * n, m + n + 1, value + k].map(String)),
      };
    },
  }),
  short({
    id: "la2.eckart-young.closest",
    concept: "la2.eckart-young",
    slot: "lr-best",
    seconds: 90,
    make(rng) {
      const a = scattered(rng);
      const sizes = a
        .flat()
        .filter((x) => x !== 0)
        .map(Math.abs)
        .sort((x, y) => y - x);
      const k = rng.int(1, sizes.length - 1);
      const frobenius = rng.int(0, 1) === 1;
      const value = frobenius ? sizes.slice(k).reduce((t, x) => t + x * x, 0) : sizes[k];
      const n = a[0].length;
      const diagonal = `sorted([mul(T(${mPy(a)}), ${mPy(a)})[i][i] for i in range(${n})], reverse=True)`;
      return number(
        `What is the least value of ${frobenius ? "$\\|A - B\\|_F^2$" : "$\\|A - B\\|$"} over matrices $B$ of rank ${k}, for $A = ${mTex(a)}$?`,
        value,
        {
          check: py(frobenius ? `sum(${diagonal}[${k}:])` : `${diagonal}[${k}] ** 0.5`),
          explanation: `AᵀA is diagonal, with the squares of the entries, so the singular values are ${listOf(sizes)}. By Eckart–Young the least error keeps the ${k} largest${frobenius ? `, and leaves the sum of the squares of the rest, ${value}` : `, and leaves σ${k === 1 ? "₂" : "₃"} = ${value}`}.`,
          hints: ["Find the singular values: what is AᵀA?", "Keep the largest, and measure what is left out."],
        },
      );
    },
  }),
  // The pseudoinverse.
  quick({
    id: "la2.pseudoinverse.diagonal",
    concept: "la2.pseudoinverse",
    slot: "lr-pseudo",
    seconds: 40,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 3);
        const d = Array.from({ length: n }, () => rng.int(-1, 1) * rng.int(0, 6));
        const positive = d.filter((x) => x !== 0);
        if (positive.length === 0 || positive.length === n) continue;
        const a = d.map((x, i) => d.map((_, j) => (i === j ? x : 0) + 0));
        const i = rng.int(0, n - 1);
        const value = d[i] === 0 ? "0" : fracTex(1, d[i]);
        const item = expression(
          `What is the entry in row ${i + 1}, column ${i + 1} of $A^+$ for $A = ${mTex(a)}$? Give an exact number.`,
          value,
          {
            check: pyq(`pinv(${mPy(a)})[${i}][${i}]`),
            explanation:
              d[i] === 0
                ? "A⁺ inverts the diagonal entries that are not zero and leaves the zeros as zeros, so this entry is 0."
                : `A⁺ inverts the diagonal entries that are not zero, so this entry is 1/${s(d[i])} = ${fracText(1, d[i])}.`,
            hints: [
              "The pseudoinverse of a diagonal matrix is diagonal.",
              "Invert what is not zero, and leave the zeros.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(value, [
            String(d[i]),
            d[i] === 0 ? "1" : fracTex(-1, d[i]),
            d[i] === 0 ? fracTex(1, positive[0]) : "0",
          ]),
        };
      }
    },
  }),
  quick({
    id: "la2.pseudoinverse.sigma",
    concept: "la2.pseudoinverse",
    slot: "lr-pseudo",
    seconds: 40,
    make(rng) {
      const count = rng.int(2, 3);
      const sigma = singularValues(rng, count, 9);
      const [m, n] = [rng.int(count, 6), rng.int(count, 6)];
      const kind = rng.pick(["largest", "smallest", "trace"] as const);
      const smallest = sigma[count - 1];
      const prompt = `A $${m} \\times ${n}$ matrix $A$ has singular values ${listOf(sigma)}. `;
      if (kind === "trace") {
        const item = number(`${prompt}What is the trace of $AA^+$?`, count, {
          check: `len(${vPy(sigma)})`,
          explanation: `AA⁺ = U(ΣΣ⁺)Uᵀ is the projection onto the column space; ΣΣ⁺ has ${count} ones, so the trace is the rank, ${count}.`,
          hints: ["AA⁺ is a projection.", "The trace of a projection is its rank."],
        });
        return {
          ...item,
          wrong: mistakes(String(count), [m, n, sigma.reduce((t, x) => t + x, 0), count + 1].map(String)),
        };
      }
      const value = kind === "largest" ? fracTex(1, smallest) : fracTex(1, sigma[0]);
      const item = expression(`${prompt}What is the ${kind} singular value of $A^+$? Give an exact number.`, value, {
        check: pyq(`F(1, ${kind === "largest" ? `min(${vPy(sigma)})` : `max(${vPy(sigma)})`})`),
        explanation: `A⁺ = VΣ⁺Uᵀ has singular values ${sigma.map((x) => `1/${x}`).join(", ")}. The ${kind} is ${kind === "largest" ? `1/${smallest}, from the smallest singular value of A` : `1/${sigma[0]}, from the largest singular value of A`}.`,
        hints: ["Σ⁺ holds the reciprocals of the singular values.", "Which reciprocal is the " + kind + "?"],
      });
      return {
        ...item,
        wrong: mistakes(value, [
          String(kind === "largest" ? smallest : sigma[0]),
          kind === "largest" ? fracTex(1, sigma[0]) : fracTex(1, smallest),
          String(kind === "largest" ? sigma[0] : smallest),
        ]),
      };
    },
  }),
  short({
    id: "la2.pseudoinverse.shortest",
    concept: "la2.pseudoinverse",
    slot: "lr-pseudo",
    seconds: 100,
    make(rng) {
      const kind = rng.int(0, 1);
      if (kind === 0) {
        // One equation in three unknowns: the shortest solution lies along its row.
        const row = [nz(rng, -3, 3), nz(rng, -3, 3), nz(rng, -3, 3)];
        const c = nz(rng, -12, 12);
        const i = rng.int(0, 2);
        const length = row.reduce((t, x) => t + x * x, 0);
        const value = fracTex(row[i] * c, length);
        const terms = row
          .map(
            (x, j) =>
              `${j === 0 ? (x < 0 ? "-" : "") : x < 0 ? " - " : " + "}${Math.abs(x) === 1 ? "" : Math.abs(x)}x_${j + 1}`,
          )
          .join("");
        return expression(
          `What is $x_${i + 1}$ in the shortest solution of $${terms} = ${c}$? Give an exact number.`,
          value,
          {
            check: pyq(`pinv_solve([${vPy(row)}], [${c}])[${i}]`),
            explanation: `The shortest solution lies along the row (${row.map(s).join(", ")}), of length squared ${length}: x⁺ = (${row.map(s).join(", ")}) × ${s(c)}/${length}. So x${i + 1 === 1 ? "₁" : i + 1 === 2 ? "₂" : "₃"} = ${fracText(row[i] * c, length)}.`,
            hints: ["The shortest solution lies in the row space.", "Try x = t × (the row) and solve for t."],
          },
        );
      }
      // A matrix of rank one, uvᵀ, where least squares has a line of answers.
      const u = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const v = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const a = u.map((x) => v.map((y) => x * y));
      const b = [rng.int(-6, 6), rng.int(-6, 6)];
      if (b[0] === 0 && b[1] === 0) b[0] = 1;
      const i = rng.int(0, 1);
      const uu = u[0] * u[0] + u[1] * u[1];
      const vv = v[0] * v[0] + v[1] * v[1];
      const ub = u[0] * b[0] + u[1] * b[1];
      const value = fracTex(v[i] * ub, uu * vv);
      return expression(
        `$A = ${mTex(a)}$ and $b = (${b.map(s).join(", ")})$, so $A^\\mathsf{T}A$ is singular. What is entry ${i + 1} of $x^+ = A^+b$? Give an exact number.`,
        value,
        {
          check: pyq(`pinv_solve(${mPy(a)}, ${vPy(b)})[${i}]`),
          explanation: `A = uvᵀ with u = (${u.map(s).join(", ")}) and v = (${v.map(s).join(", ")}), of rank one, so A⁺ = vuᵀ/(‖u‖²‖v‖²) = vuᵀ/${uu * vv}. Then A⁺b = v × (u · b)/${uu * vv} = (${v.map(s).join(", ")}) × ${s(ub)}/${uu * vv}, whose entry ${i + 1} is ${fracText(v[i] * ub, uu * vv)}.`,
          hints: ["A has rank one: write it as uvᵀ.", "A⁺ = (1/σ₁)v₁u₁ᵀ, with σ₁ = ‖u‖‖v‖."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
