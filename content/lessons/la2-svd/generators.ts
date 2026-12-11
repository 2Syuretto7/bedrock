import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mPy, mTex, nz, py, pyq, s } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Pythagorean triples, for unit vectors with rational entries. */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
];

/** Vectors of whole length in three dimensions, with that length. */
const WHOLE3: [number[], number][] = [
  [[1, 2, 2], 3],
  [[2, 3, 6], 7],
  [[1, 4, 8], 9],
  [[2, 6, 9], 11],
];

/** A list of numbers in words: "4, 1 and 9". */
const listOf = (xs: readonly number[]) =>
  xs.length === 1 ? s(xs[0]) : `${xs.slice(0, -1).map(s).join(", ")} and ${s(xs[xs.length - 1])}`;

/** A vector of whole length with its entries' signs and order mixed: in two or three dimensions. */
function wholeVector(rng: Rng): [number[], number] {
  if (rng.int(0, 1)) {
    const [p, q, r] = rng.pick(TRIPLES);
    const v = rng.int(0, 1) ? [p, q] : [q, p];
    return [v.map((x) => (rng.int(0, 1) ? -x : x)), r];
  }
  const [v, r] = rng.pick(WHOLE3);
  const order = rng.pick([
    [0, 1, 2],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
  ]);
  return [order.map((i) => (rng.int(0, 1) ? -v[i] : v[i])), r];
}

/**
 * A matrix whose singular values are whole: two perpendicular columns of
 * whole length, k(p, q) and j(−q, p), or k(a, b, c) and j(…) from a
 * vector of whole length in three dimensions; or a rank one matrix uvᵀ.
 */
function wholeSingular(rng: Rng): { a: number[][]; sigma: [number, number]; why: string } {
  const kind = rng.int(0, 2);
  if (kind === 0) {
    const [p, q, r] = rng.pick(TRIPLES);
    const [k, j] = [rng.int(1, 3), rng.int(1, 3)];
    const first = [k * p, k * q];
    const sign = rng.int(0, 1) ? 1 : -1;
    const second = [-j * q * sign, j * p * sign];
    const columns = rng.int(0, 1) ? [first, second] : [second, first];
    const a = [0, 1].map((i) => columns.map((c) => c[i] + 0));
    const lengths = [k * r, j * r].sort((x, y) => y - x) as [number, number];
    return {
      a,
      sigma: lengths,
      why: `The columns are perpendicular, of lengths ${k * r} and ${j * r}, so AᵀA is diagonal with their squares.`,
    };
  }
  if (kind === 1) {
    // Perpendicular columns in three dimensions: (1, 2, 2) and (2, 1, −2), and so on.
    const pairs: [number[], number[]][] = [
      [
        [1, 2, 2],
        [2, 1, -2],
      ],
      [
        [2, -2, 1],
        [1, 2, 2],
      ],
      [
        [2, 3, 6],
        [6, 2, -3],
      ],
      [
        [3, -6, 2],
        [2, 3, 6],
      ],
    ];
    const [c1, c2] = rng.pick(pairs);
    const r = Math.round(Math.hypot(...c1));
    const [k, j] = [rng.int(1, 3), nz(rng, -2, 2)];
    const a = [0, 1, 2].map((i) => [k * c1[i], j * c2[i]]);
    const lengths = [k * r, Math.abs(j) * r].sort((x, y) => y - x) as [number, number];
    return {
      a,
      sigma: lengths,
      why: `The columns are perpendicular, of lengths ${k * r} and ${Math.abs(j) * r}, so AᵀA is diagonal with their squares.`,
    };
  }
  for (;;) {
    const [u, lu] = wholeVector(rng);
    const [v, lv] = wholeVector(rng);
    if (u.length + v.length > 5) continue;
    const a = u.map((x) => v.map((y) => x * y));
    if (a[0].length !== 2 && a.length !== 2) continue;
    return {
      a,
      sigma: [lu * lv, 0],
      why: `Every column is a multiple of ${`(${u.map(s).join(", ")})`}: A = uvᵀ with u = (${u.map(s).join(", ")}) and v = (${v.map(s).join(", ")}), of rank one, and its one singular value is ‖u‖‖v‖ = ${lu} × ${lv}.`,
    };
  }
}

/** sv2 works on matrices with two columns; a matrix with two rows has the same singular values as its transpose. */
const svCheck = (a: number[][], which: 0 | 1) =>
  a[0].length === 2 ? py(`sv2(${mPy(a)})[${which}]`) : py(`sv2(T(${mPy(a)}))[${which}]`);

const templates: Generator[] = [
  // The singular value decomposition.
  quick({
    id: "la2.svd.from-gram",
    concept: "la2.svd",
    slot: "sv-svd",
    seconds: 35,
    make(rng) {
      for (;;) {
        const n = rng.int(2, 4);
        const roots = Array.from({ length: n }, () => rng.int(0, 9));
        const positive = roots.filter((x) => x > 0);
        if (positive.length === 0 || new Set(roots).size < n) continue;
        const values = roots.map((x) => x * x);
        const kind = rng.pick(["largest", "smallest", "rank"] as const);
        if (kind === "smallest" && positive.length < 2) continue;
        const value =
          kind === "largest" ? Math.max(...positive) : kind === "smallest" ? Math.min(...positive) : positive.length;
        const asked =
          kind === "largest"
            ? "the largest singular value of $A$"
            : kind === "smallest"
              ? "the smallest singular value of $A$ that is not zero"
              : "the rank of $A$";
        const list = `[${values.join(", ")}]`;
        const item = number(`$A^\\mathsf{T}A$ has eigenvalues ${listOf(values)}. What is ${asked}?`, value, {
          check:
            kind === "largest"
              ? `max(x ** 0.5 for x in ${list})`
              : kind === "smallest"
                ? `min(x ** 0.5 for x in ${list} if x > 0)`
                : `sum(1 for x in ${list} if x > 0)`,
          explanation:
            kind === "rank"
              ? `The rank is the number of singular values that are not zero, the square roots of the positive eigenvalues of AᵀA: ${positive.length}.`
              : `The singular values are the square roots of the positive eigenvalues of AᵀA: ${listOf([...positive].sort((x, y) => y - x))}. The ${kind} is ${value}.`,
          hints: ["Singular values come from the eigenvalues of AᵀA.", "Take square roots, and leave out the zeros."],
        });
        const other = kind === "largest" ? Math.min(...positive) : Math.max(...positive);
        return { ...item, wrong: mistakes(String(value), [value * value, n, other, value + 1].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.svd.subspaces",
    concept: "la2.svd",
    slot: "sv-svd",
    seconds: 40,
    make(rng) {
      for (;;) {
        const [m, n] = [rng.int(2, 7), rng.int(2, 7)];
        const r = rng.int(1, Math.min(m, n));
        const kind = rng.pick(["null", "left", "nonzero"] as const);
        const value = kind === "null" ? n - r : kind === "left" ? m - r : r;
        if (value === 0) continue;
        const prompt =
          kind === "null"
            ? `A $${m} \\times ${n}$ matrix $A$ has rank ${r}. How many of its right singular vectors $v_1, \\dots, v_${n}$ lie in its null space?`
            : kind === "left"
              ? `A $${m} \\times ${n}$ matrix $A$ has rank ${r}. How many of its left singular vectors $u_1, \\dots, u_${m}$ lie in its left null space?`
              : `A $${m} \\times ${n}$ matrix $A$ has a null space of dimension ${n - r}. How many of its singular values are not zero?`;
        const item = number(prompt, value, {
          check: kind === "null" ? `${n} - ${r}` : kind === "left" ? `${m} - ${r}` : `${n} - ${n - r}`,
          explanation:
            kind === "null"
              ? `v₁, …, v${r === 1 ? "₁" : "ᵣ"} span the row space and the other ${n - r} span the null space, of dimension n − r = ${n} − ${r}.`
              : kind === "left"
                ? `u₁, …, uᵣ span the column space and the other ${m - r} span the left null space, of dimension m − r = ${m} − ${r}.`
                : `By rank–nullity the rank is ${n} − ${n - r} = ${r}, and the rank is the number of singular values that are not zero.`,
          hints: [
            "The SVD splits each basis between two of the four subspaces.",
            "The rank counts the singular values that are not zero.",
          ],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [r, m - r, n - r, m, n, value + 1].filter((x) => x >= 0).map(String)),
        };
      }
    },
  }),
  short({
    id: "la2.svd.rebuild",
    concept: "la2.svd",
    slot: "sv-svd",
    seconds: 100,
    make(rng) {
      const [p, q, r] = rng.pick(TRIPLES);
      const [p2, q2, r2] = rng.pick(TRIPLES);
      const u1 = [p, q];
      const u2 = [-q, p];
      const v1 = rng.int(0, 1) ? [p2, q2] : [q2, p2];
      const v2 = [-v1[1], v1[0]];
      const sigma = [rng.int(3, 9), rng.int(1, 2)];
      const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
      const top = sigma[0] * u1[i] * v1[j] + sigma[1] * u2[i] * v2[j];
      const frac = (a: number, d: number) => (a < 0 ? `-\\tfrac{${-a}}{${d}}` : `\\tfrac{${a}}{${d}}`);
      const vec = (x: number[], d: number) => `(${frac(x[0], d)}, ${frac(x[1], d)})`;
      return expression(
        `$A = ${sigma[0]}u_1v_1^\\mathsf{T} + ${sigma[1] === 1 ? "" : sigma[1]}u_2v_2^\\mathsf{T}$ with $u_1 = ${vec(u1, r)}$, $u_2 = ${vec(u2, r)}$, $v_1 = ${vec(v1, r2)}$ and $v_2 = ${vec(v2, r2)}$. What is the entry in row ${i + 1}, column ${j + 1} of $A$? Give an exact number.`,
        fracTex(top, r * r2),
        {
          check: pyq(`F(${sigma[0]} * ${u1[i]} * ${v1[j]} + ${sigma[1]} * ${u2[i]} * ${v2[j]}, ${r * r2})`),
          explanation: `Entry (${i + 1}, ${j + 1}) of uvᵀ is entry ${i + 1} of u times entry ${j + 1} of v. So the entry is ${sigma[0]} × ${s(u1[i] * v1[j])}/${r * r2} + ${sigma[1]} × ${s(u2[i] * v2[j])}/${r * r2} = ${fracText(top, r * r2)}.`,
          hints: ["Work out the entry of each uᵢvᵢᵀ separately.", "Weight them by the singular values and add."],
        },
      );
    },
  }),
  // Rotate, stretch, rotate.
  quick({
    id: "la2.svd-geometry.volume",
    concept: "la2.svd-geometry",
    slot: "sv-geometry",
    seconds: 35,
    make(rng) {
      const n = rng.int(2, 3);
      const sigma = Array.from({ length: n }, () => rng.int(1, 9)).sort((x, y) => y - x);
      const kind = rng.pick(
        n === 2 ? (["det", "area", "norm", "stretch"] as const) : (["det", "norm", "stretch"] as const),
      );
      const product = sigma.reduce((t, x) => t * x, 1);
      const length = rng.int(2, 4);
      const value = kind === "det" || kind === "area" ? product : kind === "norm" ? sigma[0] : sigma[0] * length;
      const asked =
        kind === "det"
          ? "What is $|\\det A|$?"
          : kind === "area"
            ? "It sends the unit circle, of area $\\pi$, to an ellipse of area $k\\pi$. What is $k$?"
            : kind === "norm"
              ? "What is $\\|A\\|$?"
              : `What is the largest value of $\\|Ax\\|$ over vectors $x$ of length ${length}?`;
      const item = number(`A $${n} \\times ${n}$ matrix $A$ has singular values ${listOf(sigma)}. ${asked}`, value, {
        check:
          kind === "det" || kind === "area"
            ? sigma.join(" * ")
            : kind === "norm"
              ? `max(${sigma.join(", ")})`
              : `max(${sigma.join(", ")}) * ${length}`,
        explanation:
          kind === "det"
            ? `det U and det V are ±1, so |det A| is the product of the singular values, ${product}.`
            : kind === "area"
              ? `The ellipse has half-axes ${sigma[0]} and ${sigma[1]}, so its area is ${product}π.`
              : kind === "norm"
                ? `The norm is the largest singular value, ${sigma[0]}.`
                : `A lengthens a vector at most σ₁ = ${sigma[0]} times, at multiples of v₁, so the largest value is ${sigma[0]} × ${length} = ${value}.`,
        hints: ["The orthogonal factors keep lengths, areas and volumes.", "Σ does all the stretching."],
      });
      const sum = sigma.reduce((t, x) => t + x, 0);
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [sum, product * product, sigma[0], sigma[n - 1], value + 1, sigma[0] * sigma[0]].map(String),
        ),
      };
    },
  }),
  quick({
    id: "la2.svd-geometry.stretch",
    concept: "la2.svd-geometry",
    slot: "sv-geometry",
    seconds: 45,
    make(rng) {
      for (;;) {
        const sigma = [rng.int(2, 6), rng.int(1, 5)];
        if (sigma[1] >= sigma[0]) continue;
        const c = [nz(rng, -3, 3), nz(rng, -3, 3)];
        const value = c[0] * c[0] * sigma[0] * sigma[0] + c[1] * c[1] * sigma[1] * sigma[1];
        const term = (k: number, name: string, first: boolean) =>
          `${first ? (k < 0 ? "-" : "") : k < 0 ? " - " : " + "}${Math.abs(k) === 1 ? "" : Math.abs(k)}${name}`;
        const item = number(
          `$A$ has singular values ${sigma[0]} and ${sigma[1]}, with right singular vectors $v_1$ and $v_2$. What is $\\|Ax\\|^2$ for $x = ${term(c[0], "v_1", true)}${term(c[1], "v_2", false)}$?`,
          value,
          {
            check: `(${c[0]} * ${sigma[0]}) ** 2 + (${c[1]} * ${sigma[1]}) ** 2`,
            explanation: `Ax = ${s(c[0] * sigma[0])}u₁ ${c[1] < 0 ? "−" : "+"} ${Math.abs(c[1] * sigma[1])}u₂ with u₁ and u₂ orthonormal, so ‖Ax‖² = ${c[0] * c[0] * sigma[0] * sigma[0]} + ${c[1] * c[1] * sigma[1] * sigma[1]} = ${value}.`,
            hints: ["Avᵢ = σᵢuᵢ.", "The uᵢ are orthonormal, so the squares add."],
          },
        );
        const plain = (Math.abs(c[0]) * sigma[0] + Math.abs(c[1]) * sigma[1]) ** 2;
        return {
          ...item,
          wrong: mistakes(
            String(value),
            [c[0] * c[0] + c[1] * c[1], plain, c[0] * c[0] * sigma[0] + c[1] * c[1] * sigma[1], value + 1].map(String),
          ),
        };
      }
    },
  }),
  short({
    id: "la2.svd-geometry.norm",
    concept: "la2.svd-geometry",
    slot: "sv-geometry",
    seconds: 90,
    make(rng) {
      const { a, sigma, why } = wholeSingular(rng);
      const smaller = sigma[1] > 0 && rng.int(0, 2) === 0;
      const value = smaller ? sigma[1] : sigma[0];
      return number(
        smaller
          ? `What is the least value of $\\|Ax\\|$ over unit vectors $x$, for $A = ${mTex(a)}$?`
          : `What is $\\|A\\|$, the most $A$ lengthens a vector, for $A = ${mTex(a)}$?`,
        value,
        {
          check: svCheck(a, smaller ? 1 : 0),
          explanation: `${why} ${smaller ? `The least stretch of a unit vector is the smaller singular value, ${value}.` : `The norm is the largest singular value, ${value}.`}`,
          hints: ["Look at the columns: are they perpendicular, or all multiples of one vector?", "Then find AᵀA."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
