import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mPy, mTex, nz, py, pyq, s, vPy, vTex } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Pythagorean triples, for unit vectors with rational entries. */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
];

/** A symmetric 2 by 2 whole matrix with whole eigenvalues m ± r: [[m + t, u], [u, m − t]] with t² + u² = r². */
function symmetricWith(rng: Rng) {
  const [t, u, r] = rng.pick([
    [0, 1, 1],
    [0, 2, 2],
    [1, 0, 1],
    [2, 0, 2],
    [3, 4, 5],
    [4, 3, 5],
    [0, 3, 3],
  ] as [number, number, number][]);
  const m = rng.int(-2, 6);
  const signs = [rng.int(0, 1) ? 1 : -1, rng.int(0, 1) ? 1 : -1];
  const a = [
    [m + signs[0] * t, signs[1] * u],
    [signs[1] * u, m - signs[0] * t],
  ].map((row) => row.map((v) => v + 0));
  return { a, l: [m + r, m - r] };
}

/** A quadratic form ax² + 2bxy + cy² in TeX. */
function formTex(a: number, b: number, c: number) {
  const terms: string[] = [];
  const add = (coefficient: number, name: string) => {
    if (coefficient === 0) return;
    const size = Math.abs(coefficient) === 1 ? "" : String(Math.abs(coefficient));
    terms.push(`${terms.length === 0 ? (coefficient < 0 ? "-" : "") : coefficient < 0 ? " - " : " + "}${size}${name}`);
  };
  add(a, "x^2");
  add(2 * b, "xy");
  add(c, "y^2");
  return terms.join("") || "0";
}

const templates: Generator[] = [
  // The spectral theorem.
  quick({
    id: "la2.spectral-theorem.perpendicular",
    concept: "la2.spectral-theorem",
    slot: "sy-spectral",
    seconds: 40,
    make(rng) {
      for (;;) {
        const v = [nz(rng, -3, 3), nz(rng, -3, 3)];
        const p = nz(rng, -3, 3);
        if ((v[0] * p) % v[1] !== 0) continue;
        const k = -(v[0] * p) / v[1] + 0;
        const [l1, l2] = [rng.int(-2, 6), rng.int(-2, 6)];
        if (l1 === l2) continue;
        const item = number(
          `A symmetric $2 \\times 2$ matrix has eigenvector $${vTex(v)}$ for eigenvalue ${l1}, and eigenvalue ${l2} with eigenvector $(${p}, k)$. What is $k$?`,
          k,
          {
            check: `-(${v[0]} * ${p}) / ${v[1]}`,
            explanation: `Eigenvectors of a symmetric matrix with different eigenvalues are perpendicular, so ${s(v[0] * p)} ${v[1] < 0 ? "−" : "+"} ${Math.abs(v[1]) === 1 ? "" : Math.abs(v[1])}k = 0, which gives k = ${s(k)}.`,
            hints: [
              "What does the spectral theorem say about the angle between eigenvectors?",
              "Set the dot product to 0.",
            ],
          },
        );
        return { ...item, wrong: mistakes(String(k), [-k, v[1], p, k + 1].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.spectral-theorem.squares",
    concept: "la2.spectral-theorem",
    slot: "sy-spectral",
    seconds: 40,
    make(rng) {
      const n = rng.int(2, 3);
      const l = Array.from({ length: n }, () => nz(rng, -3, 4));
      const which = rng.pick(["trace of A²", "sum of the squares of all its entries", "trace of A"] as const);
      const squares = l.reduce((t, x) => t + x * x, 0);
      const sum = l.reduce((t, x) => t + x, 0);
      const value = which === "trace of A" ? sum : squares;
      const list = l
        .map((x) => (x < 0 ? `$${x}$` : String(x)))
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
      const item = number(
        `A symmetric $${n} \\times ${n}$ matrix $A$ has eigenvalues ${list}. What is the ${which.replace("A²", "$A^2$").replace("of A", "of $A$")}?`,
        value,
        {
          check: which === "trace of A" ? `sum(${vPy(l)})` : `sum(x * x for x in ${vPy(l)})`,
          explanation:
            which === "trace of A"
              ? `The trace is the sum of the eigenvalues: ${s(value)}.`
              : `A² = QΛ²Qᵀ has the squared eigenvalues, so its trace is ${s(squares)}; and for a symmetric matrix that trace, of AᵀA, is the sum of the squares of the entries.`,
          hints: ["A = QΛQᵀ, so A² = QΛ²Qᵀ.", "The trace is the sum of the eigenvalues."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [which === "trace of A" ? squares : sum, sum * sum, -value, value + 1].map(String),
        ),
      };
    },
  }),
  short({
    id: "la2.spectral-theorem.entry",
    concept: "la2.spectral-theorem",
    slot: "sy-spectral",
    seconds: 90,
    make(rng) {
      const [p, q, r] = rng.pick(TRIPLES);
      const q1 = [p, q];
      const q2 = [-q, p];
      const l = [rng.int(-3, 5), rng.int(-3, 5)];
      if (l[0] === l[1]) l[1] = l[0] + 1;
      const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
      const top = l[0] * q1[i] * q1[j] + l[1] * q2[i] * q2[j];
      const frac = (a: number) => (a < 0 ? `-\\tfrac{${-a}}{${r}}` : `\\tfrac{${a}}{${r}}`);
      return expression(
        `$A = ${l[0]}q_1q_1^\\mathsf{T} ${l[1] < 0 ? "-" : "+"} ${Math.abs(l[1]) === 1 ? "" : Math.abs(l[1])}q_2q_2^\\mathsf{T}$ with $q_1 = (${frac(q1[0])}, ${frac(q1[1])})$ and $q_2 = (${frac(q2[0])}, ${frac(q2[1])})$. What is the entry in row ${i + 1}, column ${j + 1} of $A$? Give an exact number.`,
        fracTex(top, r * r),
        {
          check: pyq(`F(${l[0]} * ${q1[i]} * ${q1[j]} + ${l[1]} * ${q2[i]} * ${q2[j]}, ${r * r})`),
          explanation: `Entry (${i + 1}, ${j + 1}) of qqᵀ is entry ${i + 1} of q times entry ${j + 1}. So the entry is ${s(l[0])} × ${s(q1[i] * q1[j])}/${r * r} + ${s(l[1])} × ${s(q2[i] * q2[j])}/${r * r} = ${fracText(top, r * r)}.`,
          hints: ["Work out the entry of each qᵢqᵢᵀ separately.", "Weight them by the eigenvalues and add."],
        },
      );
    },
  }),
  // Positive definite matrices.
  quick({
    id: "la2.positive-definite.pivot",
    concept: "la2.positive-definite",
    slot: "sy-definite",
    seconds: 45,
    make(rng) {
      const a = rng.int(1, 5);
      const b = nz(rng, -4, 4);
      const c = rng.int(1, 9);
      const value = fracTex(a * c - b * b, a);
      const item = expression(
        `Elimination on $${mTex([
          [a, b],
          [b, c],
        ])}$, without row exchanges, has which second pivot? Give an exact number.`,
        value,
        {
          check: pyq(`F(${a} * ${c} - ${b} * ${b}, ${a})`),
          explanation: `The multiplier is ${s(b)}/${a}, so the second pivot is ${c} − (${s(b)}/${a}) × ${s(b)} = ${fracText(a * c - b * b, a)}. It is ${a * c - b * b > 0 ? "positive, so the matrix is positive definite" : "not positive, so the matrix is not positive definite"}.`,
          hints: [`The multiplier is ${s(b)}/${a}.`, "Subtract that multiple of row 1 from row 2."],
        },
      );
      return {
        ...item,
        wrong: mistakes(value, [String(c), fracTex(a * c + b * b, a), String(a * c - b * b), fracTex(a * c - b, a)]),
      };
    },
  }),
  quick({
    id: "la2.positive-definite.energy",
    concept: "la2.positive-definite",
    slot: "sy-definite",
    seconds: 45,
    make(rng) {
      const a = rng.int(1, 4);
      const b = rng.int(-3, 3);
      const c = rng.int(1, 4);
      const x = [nz(rng, -2, 2), nz(rng, -2, 2)];
      const value = a * x[0] * x[0] + 2 * b * x[0] * x[1] + c * x[1] * x[1];
      const item = number(
        `$A = ${mTex([
          [a, b],
          [b, c],
        ])}$ and $x = ${vTex(x)}$. What is $x^\\mathsf{T}Ax$?`,
        value,
        {
          check: py(
            `dot(${vPy(x)}, mv(${mPy([
              [a, b],
              [b, c],
            ])}, ${vPy(x)}))`,
          ),
          explanation: `xᵀAx = ax² + 2bxy + cy² with these entries: ${a} × ${x[0] * x[0]} + 2 × ${s(b)} × ${s(x[0] * x[1])} + ${c} × ${x[1] * x[1]} = ${s(value)}.`,
          hints: ["Find Ax, then dot it with x.", "Or use ax² + 2bxy + cy²."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [value - b * x[0] * x[1], a * x[0] + c * x[1], value + 1, -value].map(String)),
      };
    },
  }),
  short({
    id: "la2.positive-definite.corner",
    concept: "la2.positive-definite",
    slot: "sy-definite",
    seconds: 100,
    make(rng) {
      for (;;) {
        const a = rng.int(1, 3);
        const b = rng.int(-2, 2);
        const c = rng.int(1, 4);
        const d = nz(rng, -2, 2);
        const minor = a * c - b * b;
        if (minor <= 0) continue;
        // det = k · minor − a d², positive when k > a d² / minor.
        const k = Math.floor((a * d * d) / minor) + 1;
        const m = [
          [a, b, 0],
          [b, c, d],
          [0, d, "k"],
        ];
        return number(`What is the smallest whole number $k$ for which $${mTex(m)}$ is positive definite?`, k, {
          check: py(`min(k for k in range(-20, 21) if det([[${a}, ${b}, 0], [${b}, ${c}, ${d}], [0, ${d}, k]]) > 0)`),
          explanation: `The first two leading determinants are ${a} and ${minor}, both positive. The whole determinant is ${minor}k − ${a * d * d}, positive when k > ${fracText(a * d * d, minor)}, so the smallest whole k is ${k}.`,
          hints: [
            "Check the leading determinants in turn.",
            "The last one is the whole determinant, a linear expression in k.",
          ],
        });
      }
    },
  }),
  // Quadratic forms.
  quick({
    id: "la2.quadratic-forms.matrix",
    concept: "la2.quadratic-forms",
    slot: "sy-forms",
    seconds: 35,
    make(rng) {
      const [a, b, c] = [nz(rng, -5, 6), nz(rng, -4, 4), nz(rng, -5, 6)];
      const which = rng.pick(["row 1, column 2", "row 2, column 1", "row 2, column 2", "row 1, column 1"] as const);
      const value =
        which.includes("column 2") && which.includes("row 1")
          ? b
          : which === "row 2, column 1"
            ? b
            : which === "row 2, column 2"
              ? c
              : a;
      const item = number(
        `$${formTex(a, b, c)} = x^\\mathsf{T}Ax$ with $A$ symmetric. What is the entry in ${which} of $A$?`,
        value,
        {
          check: String(value),
          explanation: `ax² + 2bxy + cy² has matrix (a, b; b, c), so the xy coefficient ${s(2 * b)} is split as ${s(b)} in each place off the diagonal. A = (${s(a)}, ${s(b)}; ${s(b)}, ${s(c)}).`,
          hints: [
            "The xy coefficient is twice the off-diagonal entry.",
            "The squares' coefficients go on the diagonal.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(value), [2 * b, a, c, -value].map(String)) };
    },
  }),
  quick({
    id: "la2.quadratic-forms.value",
    concept: "la2.quadratic-forms",
    slot: "sy-forms",
    seconds: 35,
    make(rng) {
      const [a, b, c] = [nz(rng, -3, 4), rng.int(-3, 3), nz(rng, -3, 4)];
      const [x, y] = [nz(rng, -2, 2), nz(rng, -2, 2)];
      const value = a * x * x + 2 * b * x * y + c * y * y;
      const item = number(`$f(x, y) = ${formTex(a, b, c)}$. What is $f(${x}, ${y})$?`, value, {
        check: `${a} * (${x}) ** 2 + 2 * ${b} * ${x} * ${y} + ${c} * (${y}) ** 2`,
        explanation: `${s(a)} × ${x * x} + ${s(2 * b)} × ${s(x * y)} + ${s(c)} × ${y * y} = ${s(value)}.`,
        hints: [`Put x = ${s(x)} and y = ${s(y)} into each term.`],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [value - b * x * y, a * x + 2 * b * x * y + c * y, -value, value + 2].map(String),
        ),
      };
    },
  }),
  short({
    id: "la2.quadratic-forms.extreme",
    concept: "la2.quadratic-forms",
    slot: "sy-forms",
    seconds: 80,
    make(rng) {
      const { a, l } = symmetricWith(rng);
      const which = rng.pick(["smallest", "largest"] as const);
      const value = which === "smallest" ? Math.min(...l) : Math.max(...l);
      return number(
        `What is the ${which} value of $${formTex(a[0][0], a[0][1], a[1][1])}$ on the unit circle $x^2 + y^2 = 1$?`,
        value,
        {
          check: py(
            `${which === "smallest" ? "min" : "max"}(k for k in range(-20, 21) if det([[${a[0][0]} - k, ${a[0][1]}], [${a[1][0]}, ${a[1][1]} - k]]) == 0)`,
          ),
          explanation: `The matrix ${`(${s(a[0][0])}, ${s(a[0][1])}; ${s(a[1][0])}, ${s(a[1][1])})`} has eigenvalues ${s(l[0])} and ${s(l[1])}. On the unit circle the form runs between them, so its ${which} value is ${s(value)}, along the eigenvector.`,
          hints: [
            "On the unit circle the form lies between the smallest and largest eigenvalues.",
            "Find the eigenvalues of its matrix.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
