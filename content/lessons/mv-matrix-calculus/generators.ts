import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, fracText, mTex, s, unimodular, vText } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const pointTex = (p: readonly (number | string)[]) => `(${p.join(", ")})`;
const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
const randomMat = (rng: Rng, rows: number, columns: number, lo = -3, hi = 3) =>
  Array.from({ length: rows }, () => Array.from({ length: columns }, () => rng.int(lo, hi)));
const matVec = (m: number[][], v: number[]) => m.map((r) => r.reduce((t, x, j) => t + x * v[j], 0));
const transpose = (m: number[][]) => m[0].map((_, j) => m.map((r) => r[j]));
const ordinal = (k: number) => ["first", "second", "third"][k];
/** A Python function of n unknowns a0, a1, …, given as an expression in them. */
const lam = (n: number, body: string) => `lambda ${Array.from({ length: n }, (_, k) => `a${k}`).join(", ")}: ${body}`;
/** The expression for entry i of Mx, in the unknowns a0, a1, …, with c added. */
const rowPy = (row: number[], c = 0) => `(${row.map((v, j) => `${v} * a${j}`).join(" + ")} + ${c})`;

const templates: Generator[] = [
  // Shapes and layouts.
  quick({
    id: "mv.vector-derivatives.shape",
    concept: "mv.vector-derivatives",
    slot: "mc-layout",
    seconds: 35,
    make(rng) {
      for (;;) {
        const [m, n] = [rng.int(2, 9), rng.int(2, 9)];
        if (m === n) continue;
        const jacobian = rng.int(0, 1) === 1;
        const rows = rng.int(0, 1) === 1;
        const value = rows ? m : n;
        const prompt = jacobian
          ? `$y = Wx$, where $W$ is ${m} by ${n}. How many ${rows ? "rows" : "columns"} has the Jacobian $\\frac{\\partial y}{\\partial x}$?`
          : `A loss $L$ depends on a matrix $W$ that is ${m} by ${n}. How many ${rows ? "rows" : "columns"} has $\\frac{\\partial L}{\\partial W}$?`;
        const item = number(prompt, value, {
          check: `len(${rows ? `[[0] * ${n} for _ in range(${m})]` : `[[0] * ${n} for _ in range(${m})][0]`})`,
          explanation: jacobian
            ? `y has ${m} entries and x has ${n}, so the Jacobian is ${m} by ${n}, a row for each output: it is W itself.`
            : `∂L/∂W has the shape of W, ${m} by ${n}, an entry for each weight.`,
          hints: jacobian
            ? [
                "A Jacobian has a row for each output and a column for each input.",
                `x has as many entries as W has columns.`,
              ]
            : ["A gradient takes the shape of its variable.", "What shape is W?"],
        });
        return { ...item, wrong: mistakes(String(value), [rows ? n : m, m * n, 1].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.vector-derivatives.det",
    concept: "mv.vector-derivatives",
    slot: "mc-layout",
    seconds: 50,
    make(rng) {
      for (;;) {
        const x = randomMat(rng, 2, 2, -5, 5);
        const cof = [
          [x[1][1], -x[1][0]],
          [-x[0][1], x[0][0]],
        ];
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const value = cof[i][j];
        const transposed = cof[j][i];
        const flat = [...new Set(x.flat())];
        if (flat.length < 4 || value === transposed || value === 0) continue;
        const item = number(
          `$f(X) = \\det X$ for 2 by 2 matrices. At $X = ${mTex(x)}$, what is the entry in row ${i + 1}, column ${j + 1} of $\\frac{\\partial f}{\\partial X}$?`,
          value,
          {
            check: mvpy(`grad(lambda a, b, c, e: a * e - b * c, [${x.flat().join(", ")}])[${2 * i + j}]`),
            explanation: `det X = X₁₁X₂₂ − X₁₂X₂₁. Its derivative in X${["₁", "₂"][i]}${["₁", "₂"][j]} is ${["X₂₂", "−X₂₁", "−X₁₂", "X₁₁"][2 * i + j]} = ${s(value)}.`,
            hints: [
              "Write det X out in its four entries.",
              `Differentiate in the entry in row ${i + 1}, column ${j + 1}.`,
            ],
          },
        );
        return { ...item, wrong: mistakes(String(value), [transposed, -value, x[i][j]].map(String)) };
      }
    },
  }),
  short({
    id: "mv.vector-derivatives.chain",
    concept: "mv.vector-derivatives",
    slot: "mc-layout",
    seconds: 120,
    make(rng) {
      for (;;) {
        const w = randomMat(rng, 2, 3, -2, 2);
        const x = [rng.int(-2, 2), rng.int(-2, 2), rng.int(-2, 2)];
        const h = matVec(w, x);
        const g = matVec(transpose(w), h).map((v) => 2 * v);
        const k = rng.int(0, 2);
        if (g[k] === 0 || h.every((v) => v === 0) || w.some((r) => r.every((v) => v === 0))) continue;
        return number(
          `$L = \\|Wx\\|^2$ with $W = ${mTex(w)}$. What is the ${ordinal(k)} entry of $\\frac{\\partial L}{\\partial x}$ at $x = ${pointTex(x)}$?`,
          g[k],
          {
            check: mvpy(`grad(${lam(3, `${rowPy(w[0])} ** 2 + ${rowPy(w[1])} ** 2`)}, [${x.join(", ")}])[${k}]`),
            explanation: `With h = Wx = ${vText(h)}, ∂L/∂h = 2h = ${vText(h.map((v) => 2 * v))}, and ∂L/∂x = Wᵀ(2h) = ${vText(g)}. Its ${ordinal(k)} entry is ${s(g[k])}.`,
            hints: ["Let h = Wx. What is ∂L/∂h?", "Then ∂L/∂x = Wᵀ ∂L/∂h, the shape of x."],
          },
        );
      }
    },
  }),

  // Gradients by hand.
  quick({
    id: "mv.matrix-identities.quadratic",
    concept: "mv.matrix-identities",
    slot: "mc-identities",
    seconds: 55,
    make(rng) {
      for (;;) {
        const a = randomMat(rng, 2, 2);
        if (a[0][1] === a[1][0]) continue;
        const x = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const k = rng.int(0, 1);
        const sym = [0, 1].map((i) => [0, 1].map((j) => a[i][j] + a[j][i]));
        const value = matVec(sym, x)[k];
        const twice = 2 * matVec(a, x)[k];
        const once = matVec(a, x)[k];
        const other = 2 * matVec(transpose(a), x)[k];
        if (value === twice || value === other) continue;
        const item = number(
          `$A = ${mTex(a)}$. What is the ${ordinal(k)} entry of $\\nabla(x^{\\mathsf T}Ax)$ at $x = ${pointTex(x)}$?`,
          value,
          {
            check: mvpy(
              `grad(lambda x, y: ${a[0][0]} * x * x + ${a[0][1] + a[1][0]} * x * y + ${a[1][1]} * y * y, [${x.join(", ")}])[${k}]`,
            ),
            explanation: `A is not symmetric, so the gradient is (A + Aᵀ)x, with A + Aᵀ having ${vText(sym[0])} and ${vText(sym[1])} as rows. At x = ${vText(x)} that is ${vText(matVec(sym, x))}. 2Ax would give ${s(twice)}.`,
            hints: ["∇(xᵀAx) = (A + Aᵀ)x.", "Is A symmetric?"],
          },
        );
        return { ...item, wrong: mistakes(String(value), [twice, once, other].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.matrix-identities.least-squares",
    concept: "mv.matrix-identities",
    slot: "mc-identities",
    seconds: 70,
    make(rng) {
      for (;;) {
        const a = randomMat(rng, 2, 2);
        const b = [rng.int(-3, 3), rng.int(-3, 3)];
        const x = [rng.int(-2, 2), rng.int(-2, 2)];
        const r = matVec(a, x).map((v, i) => v - b[i]);
        const g = matVec(transpose(a), r).map((v) => 2 * v);
        const k = rng.int(0, 1);
        const value = g[k];
        const noTranspose = 2 * matVec(a, r)[k];
        if (value === 0 || value === noTranspose || r.every((v) => v === 0)) continue;
        const item = number(
          `$A = ${mTex(a)}$ and $b = ${pointTex(b)}$. What is the ${ordinal(k)} entry of $\\nabla\\|Ax - b\\|^2$ at $x = ${pointTex(x)}$?`,
          value,
          {
            check: mvpy(
              `grad(${lam(2, `${rowPy(a[0], -b[0])} ** 2 + ${rowPy(a[1], -b[1])} ** 2`)}, [${x.join(", ")}])[${k}]`,
            ),
            explanation: `The residual is Ax − b = ${vText(r)}, and the gradient is 2Aᵀ(Ax − b) = ${vText(g)}. Its ${ordinal(k)} entry is ${s(value)}.`,
            hints: ["Work out the residual Ax − b.", "Then 2Aᵀ times it: Aᵀ, not A."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [noTranspose, value / 2, -value].map(String)) };
      }
    },
  }),
  short({
    id: "mv.matrix-identities.hessian",
    concept: "mv.matrix-identities",
    slot: "mc-identities",
    seconds: 100,
    make(rng) {
      for (;;) {
        const a = randomMat(rng, 3, 2);
        const b = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        const ata = [0, 1].map((i) => [0, 1].map((j) => a.reduce((t, r) => t + r[i] * r[j], 0)));
        const [i, j] = rng.pick([
          [0, 0],
          [0, 1],
          [1, 1],
        ]);
        const value = 2 * ata[i][j];
        if (value === 0 || a.some((r) => r.every((v) => v === 0))) continue;
        return number(
          `$A = ${mTex(a)}$ and $b = ${pointTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of the Hessian of $\\|Ax - b\\|^2$?`,
          value,
          {
            check: mvpy(`hess(${lam(2, a.map((r, k) => `${rowPy(r, -b[k])} ** 2`).join(" + "))}, [0, 0])[${i}][${j}]`),
            explanation: `The Hessian is 2AᵀA, whatever b is. Entry (${i + 1}, ${j + 1}) of AᵀA is column ${i + 1} of A dotted with column ${j + 1}, ${s(ata[i][j])}, so the answer is ${s(value)}.`,
            hints: [
              "The gradient is 2Aᵀ(Ax − b); differentiate once more.",
              "The Hessian is 2AᵀA, and b plays no part.",
            ],
          },
        );
      }
    },
  }),

  // Differentials and the trace.
  quick({
    id: "mv.matrix-differentials.trace",
    concept: "mv.matrix-differentials",
    slot: "mc-differentials",
    seconds: 40,
    make(rng) {
      for (;;) {
        const b = randomMat(rng, 2, 2, -5, 5);
        const [i, j] = rng.pick([
          [0, 1],
          [1, 0],
        ]);
        const value = b[j][i];
        if (value === b[i][j] || new Set(b.flat()).size < 4) continue;
        const terms = [0, 1].flatMap((p) => [0, 1].map((q) => `${b[q][p]} * a${2 * p + q}`)).join(" + ");
        const item = number(
          `$df = \\operatorname{tr}(B\\,dX)$ with $B = ${mTex(b)}$. What is the entry in row ${i + 1}, column ${j + 1} of $\\frac{\\partial f}{\\partial X}$?`,
          value,
          {
            check: mvpy(`grad(${lam(4, terms)}, [0, 0, 0, 0])[${2 * i + j}]`),
            explanation: `tr(B dX) = tr(Gᵀ dX) with Gᵀ = B, so ∂f/∂X = Bᵀ, and its entry in row ${i + 1}, column ${j + 1} is B${["₁", "₂"][j]}${["₁", "₂"][i]} = ${s(value)}.`,
            hints: ["Match tr(B dX) with tr(Gᵀ dX).", "So the gradient is Bᵀ."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [b[i][j], b[i][i], b[j][j]].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.matrix-differentials.log-det",
    concept: "mv.matrix-differentials",
    slot: "mc-differentials",
    seconds: 60,
    make(rng) {
      for (;;) {
        const x = randomMat(rng, 2, 2, -4, 4);
        const det = x[0][0] * x[1][1] - x[0][1] * x[1][0];
        if (det <= 0 || det > 12) continue;
        // X⁻ᵀ = (1/det) × [[x22, −x21], [−x12, x11]].
        const cof = [
          [x[1][1], -x[1][0]],
          [-x[0][1], x[0][0]],
        ];
        const [i, j] = rng.pick([
          [0, 1],
          [1, 0],
        ]);
        if (cof[i][j] === cof[j][i] || cof[i][j] === 0) continue;
        const value = fracTex(cof[i][j], det);
        const item = expression(
          `$X = ${mTex(x)}$. What is the entry in row ${i + 1}, column ${j + 1} of $\\frac{\\partial}{\\partial X}\\log\\det X$? Give an exact number.`,
          value,
          {
            check: mvpyq(`d(lambda a, b, c, e: (a * e - b * c), [${x.flat().join(", ")}], ${2 * i + j}) / ${det}`),
            explanation: `The gradient is X⁻ᵀ, and det X = ${det}. X⁻¹ has rows ${vText([x[1][1], -x[0][1]])}/${det} and ${vText([-x[1][0], x[0][0]])}/${det}; transposing, the entry in row ${i + 1}, column ${j + 1} is ${fracText(cof[i][j], det)}.`,
            hints: ["∂ log det X/∂X = X⁻ᵀ.", "Mind the transpose: it swaps the two off-diagonal entries."],
          },
        );
        return {
          ...item,
          wrong: mistakes(value, [fracTex(cof[j][i], det), fracTex(-cof[i][j], det), String(cof[i][j])]),
        };
      }
    },
  }),
  short({
    id: "mv.matrix-differentials.inverse",
    concept: "mv.matrix-differentials",
    slot: "mc-differentials",
    seconds: 130,
    make(rng) {
      for (;;) {
        const x = unimodular(rng, 2, 3);
        const det = x[0][0] * x[1][1] - x[0][1] * x[1][0];
        const inv = [
          [x[1][1] / det, -x[0][1] / det],
          [-x[1][0] / det, x[0][0] / det],
        ].map((r) => r.map((v) => v + 0));
        const [k, l] = [rng.int(0, 1), rng.int(0, 1)];
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        const value = -inv[i][k] * inv[l][j] + 0;
        if (value === 0) continue;
        const perturbed = `[[${[0, 1].map((p) => [0, 1].map((q) => (p === k && q === l ? `${x[p][q]} + t` : `${x[p][q]}`)).join(", ")).join("], [")}]]`;
        return number(
          `$X = ${mTex(x)}$, and $dX$ has $\\varepsilon$ in row ${k + 1}, column ${l + 1} and 0 elsewhere. To first order, the entry in row ${i + 1}, column ${j + 1} of $X^{-1}$ changes by $c\\varepsilon$. What is $c$?`,
          value,
          {
            check: mvpy(`round(float(d(lambda t: inv(${perturbed})[${i}][${j}], [0], 0)), 6)`),
            explanation: `d(X⁻¹) = −X⁻¹ dX X⁻¹. X⁻¹ has rows ${vText(inv[0])} and ${vText(inv[1])}, and dX = ε times the matrix with 1 in row ${k + 1}, column ${l + 1}, so entry (${i + 1}, ${j + 1}) of the change is −(X⁻¹)${["₁", "₂"][i]}${["₁", "₂"][k]} (X⁻¹)${["₁", "₂"][l]}${["₁", "₂"][j]} ε = ${s(value)}ε.`,
            hints: [
              "d(X⁻¹) = −X⁻¹ dX X⁻¹: find X⁻¹ first.",
              `With dX a single entry, entry (i, j) of the product is −(X⁻¹)_i${k + 1} (X⁻¹)_${l + 1}j.`,
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
