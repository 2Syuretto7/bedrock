import "server-only";
import { mistakes } from "@/content/algebra";
import { det2, matMul, matVec, mPy, mTex, nz, py, s, unimodular, vPy, vTex } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** The inverse of a 2 by 2 matrix of determinant 1 or −1, whole like it. */
const inverse2 = (m: number[][]) => {
  const d = det2(m);
  return [
    [m[1][1] / d + 0, -m[0][1] / d + 0],
    [-m[1][0] / d + 0, m[0][0] / d + 0],
  ];
};

/** A 2 by 2 whole matrix X diag(l1, l2) X⁻¹ with two different whole eigenvalues, small entries, and its eigenvector matrix. */
function withEigenvalues(rng: Rng, lo = -3, hi = 5) {
  for (;;) {
    const x = unimodular(rng, 2, 3);
    const l = [rng.int(lo, hi), rng.int(lo, hi)];
    if (l[0] === l[1]) continue;
    const a = matMul(
      matMul(x, [
        [l[0], 0],
        [0, l[1]],
      ]),
      inverse2(x),
    ).map((r) => r.map((v) => v + 0));
    if (a.flat().some((v) => Math.abs(v) > 12)) continue;
    if (a[0][1] === 0 && a[1][0] === 0) continue;
    return { a, x, l };
  }
}

const templates: Generator[] = [
  // Eigenvectors.
  quick({
    id: "la2.eigenvectors.check",
    concept: "la2.eigenvectors",
    slot: "ev-vectors",
    seconds: 40,
    make(rng) {
      const { a, x, l } = withEigenvalues(rng);
      const k = rng.int(0, 1);
      const v = [x[0][k], x[1][k]];
      const i = v[0] !== 0 ? 0 : 1;
      const item = number(
        `$A = ${mTex(a)}$ and $x = ${vTex(v)}$. For which number $\\lambda$ is $Ax = \\lambda x$?`,
        l[k],
        {
          check: py(`mv(${mPy(a)}, ${vPy(v)})[${i}] / ${v[i]}`),
          explanation: `Ax = ${vTex(matVec(a, v))} = ${s(l[k])}x, so x is an eigenvector with eigenvalue ${s(l[k])}.`,
          hints: ["Work out Ax.", "Compare it with x."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(l[k]), [l[1 - k], a[0][0], a[0][0] + a[1][1], matVec(a, v)[i]].map(String)),
      };
    },
  }),
  quick({
    id: "la2.eigenvectors.related",
    concept: "la2.eigenvectors",
    slot: "ev-vectors",
    seconds: 35,
    make(rng) {
      const l = nz(rng, -3, 4);
      const c = nz(rng, -3, 3);
      const k = rng.int(2, 3);
      const forms: [string, number, string, number[]][] = [
        [`A^${k}`, l ** k, `A${k === 2 ? "²" : "³"}x = λ${k === 2 ? "²" : "³"}x`, [l * k, l ** k + 1, l]],
        [`A ${c < 0 ? "-" : "+"} ${Math.abs(c)}I`, l + c, `(A + cI)x = (λ + c)x`, [l * c, l, l - c]],
        [`${c}A`, c * l, `(cA)x = cλx`, [c + l, l, -c * l]],
        [
          `A^2 ${c < 0 ? "-" : "+"} ${Math.abs(c)}A`,
          l * l + c * l,
          `(A² + cA)x = (λ² + cλ)x`,
          [l * l + c, l * l, 2 * l + c],
        ],
      ];
      const [name, value, rule, slips] = rng.pick(forms);
      const item = number(`$Ax = ${l}x$ for a nonzero $x$. For which number $\\mu$ is $(${name})x = \\mu x$?`, value, {
        check: String(value),
        explanation: `The same x is an eigenvector of ${name.replace(/\^2/g, "²").replace(/\^3/g, "³")}: ${rule}, so with λ = ${s(l)} the eigenvalue is ${s(value)}.`,
        hints: ["Apply each part of the matrix to x separately.", "A sends x to λx."],
      });
      return { ...item, wrong: mistakes(String(value), slips.map(String)) };
    },
  }),
  short({
    id: "la2.eigenvectors.vector",
    concept: "la2.eigenvectors",
    slot: "ev-vectors",
    seconds: 80,
    make(rng) {
      for (;;) {
        const p = nz(rng, -3, 3);
        const q = rng.pick([p - 1, p + 1]);
        if (q === 0) continue;
        const x = [
          [p, q],
          [1, 1],
        ];
        const l = [rng.int(-2, 5), rng.int(-2, 5)];
        if (l[0] === l[1]) continue;
        const a = matMul(
          matMul(x, [
            [l[0], 0],
            [0, l[1]],
          ]),
          inverse2(x),
        ).map((r) => r.map((v) => v + 0));
        if (a.flat().some((v) => Math.abs(v) > 12) || a[0][0] === l[0]) continue;
        const shifted = [
          [a[0][0] - l[0], a[0][1]],
          [a[1][0], a[1][1] - l[0]],
        ];
        return number(
          `$A = ${mTex(a)}$ has eigenvalue ${l[0]}. Its eigenvectors for ${l[0]} are the multiples of $(k, 1)$. What is $k$?`,
          p,
          {
            check: py(`null(${mPy(shifted)})[0][0]`),
            explanation: `The eigenvectors for ${s(l[0])} are the null space of A − ${s(l[0])}I, which has rows ${vTex(shifted[0])} and ${vTex(shifted[1])}. Its special solution with second entry 1 is (${s(p)}, 1).`,
            hints: [
              `The eigenvectors are the null space of A − ${s(l[0])}I.`,
              "Subtract the eigenvalue from each diagonal entry and solve.",
            ],
          },
        );
      }
    },
  }),
  // The characteristic polynomial.
  quick({
    id: "la2.characteristic-polynomial.trace-det",
    concept: "la2.characteristic-polynomial",
    slot: "ev-poly",
    seconds: 30,
    make(rng) {
      const n = rng.int(2, 3);
      const l = Array.from({ length: n }, () => nz(rng, -4, 5));
      const which = rng.pick(["trace", "determinant"] as const);
      const sum = l.reduce((t, x) => t + x, 0);
      const product = l.reduce((t, x) => t * x, 1);
      const value = which === "trace" ? sum : product;
      const list = l
        .map((x) => (x < 0 ? `$${x}$` : String(x)))
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
      const item = number(`A $${n} \\times ${n}$ matrix has eigenvalues ${list}. What is its ${which}?`, value, {
        check: which === "trace" ? `sum(${vPy(l)})` : `__import__("math").prod(${vPy(l)})`,
        explanation: `The ${which} is the ${which === "trace" ? "sum" : "product"} of the eigenvalues: ${s(value)}.`,
        hints: [`The ${which} is the ${which === "trace" ? "sum" : "product"} of the eigenvalues.`],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [which === "trace" ? product : sum, -value, value + 1].map(String)),
      };
    },
  }),
  quick({
    id: "la2.characteristic-polynomial.from-matrix",
    concept: "la2.characteristic-polynomial",
    slot: "ev-poly",
    seconds: 60,
    make(rng) {
      const { a, l } = withEigenvalues(rng);
      const which = rng.pick(["larger", "smaller"] as const);
      const value = which === "larger" ? Math.max(...l) : Math.min(...l);
      const trace = a[0][0] + a[1][1];
      const det = det2(a);
      const item = number(`What is the ${which} eigenvalue of $${mTex(a)}$?`, value, {
        check: py(
          `${which === "larger" ? "max" : "min"}(k for k in range(-20, 21) if det([[${a[0][0]} - k, ${a[0][1]}], [${a[1][0]}, ${a[1][1]} - k]]) == 0)`,
        ),
        explanation: `Trace ${s(trace)} and determinant ${s(det)} give λ² ${trace < 0 ? "+" : "−"} ${Math.abs(trace)}λ ${det < 0 ? "−" : "+"} ${Math.abs(det)} = (λ ${l[0] < 0 ? "+" : "−"} ${Math.abs(l[0])})(λ ${l[1] < 0 ? "+" : "−"} ${Math.abs(l[1])}), so the eigenvalues are ${s(l[0])} and ${s(l[1])}.`,
        hints: ["Write λ² − (trace)λ + det.", "Factorise it."],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [which === "larger" ? Math.min(...l) : Math.max(...l), trace, det, a[0][0]].map(String),
        ),
      };
    },
  }),
  short({
    id: "la2.characteristic-polynomial.parameter",
    concept: "la2.characteristic-polynomial",
    slot: "ev-poly",
    seconds: 80,
    make(rng) {
      for (;;) {
        const [p, d, c] = [rng.int(-3, 4), rng.int(-3, 4), nz(rng, -3, 3)];
        const l = rng.int(-3, 6);
        const top = (p - l) * (d - l);
        if (top % c !== 0) continue;
        const k = top / c + 0;
        if (Math.abs(k) > 20 || l === p || l === d) continue;
        return number(
          `For which number $k$ does $${mTex([
            [p, "k"],
            [c, d],
          ])}$ have ${l} as an eigenvalue?`,
          k,
          {
            check: py(`next(k for k in range(-20, 21) if det([[${p} - ${l}, k], [${c}, ${d} - ${l}]]) == 0)`),
            explanation: `${s(l)} is an eigenvalue when det(A − ${s(l)}I) = (${s(p - l)})(${s(d - l)}) − ${s(c)}k = 0, so k = ${s(top)}/${s(c)} = ${s(k)}.`,
            hints: [
              `${s(l)} is an eigenvalue exactly when A − ${s(l)}I is singular.`,
              `Set det(A − ${s(l)}I) = 0 and solve for k.`,
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
