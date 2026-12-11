import "server-only";
import { mistakes } from "@/content/algebra";
import { det2, fracTex, fracText, matMul, mPy, mTex, mText, nz, py, pyq, s, unimodular, vPy } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** The inverse of a 2 by 2 matrix of determinant 1 or −1, whole like it. */
const inverse2 = (m: number[][]) => {
  const d = det2(m);
  return [
    [m[1][1] / d + 0, -m[0][1] / d + 0],
    [-m[1][0] / d + 0, m[0][0] / d + 0],
  ];
};
const diag = (l: number[]) => l.map((x, i) => l.map((_, j) => (i === j ? x : 0)));
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const templates: Generator[] = [
  // Diagonalisation.
  quick({
    id: "la2.diagonalisation.lambda",
    concept: "la2.diagonalisation",
    slot: "dg-diagonal",
    seconds: 60,
    make(rng) {
      for (;;) {
        const x = unimodular(rng, 2, 3);
        const l = [rng.int(-3, 5), rng.int(-3, 5)];
        if (l[0] === l[1]) continue;
        const a = matMul(matMul(x, diag(l)), inverse2(x)).map((r) => r.map((v) => v + 0));
        if (a.flat().some((v) => Math.abs(v) > 12)) continue;
        const k = rng.int(0, 1);
        const item = number(
          `$A = ${mTex(a)}$ and $X = ${mTex(x)}$, whose columns are eigenvectors of $A$. What is the entry in row ${k + 1}, column ${k + 1} of $X^{-1}AX$?`,
          l[k],
          {
            check: py(`mul(mul(inv(${mPy(x)}), ${mPy(a)}), ${mPy(x)})[${k}][${k}]`),
            explanation: `X⁻¹AX = Λ, with the eigenvalue of column ${k + 1} of X in place ${k + 1}. A times that column is ${s(l[k])} times it, so the entry is ${s(l[k])}.`,
            hints: ["X⁻¹AX is diagonal, holding the eigenvalues.", `Multiply A by column ${k + 1} of X.`],
          },
        );
        return { ...item, wrong: mistakes(String(l[k]), [l[1 - k], a[k][k], a[0][0] + a[1][1], x[k][k]].map(String)) };
      }
    },
  }),
  quick({
    id: "la2.diagonalisation.invariants",
    concept: "la2.diagonalisation",
    slot: "dg-diagonal",
    seconds: 35,
    make(rng) {
      const n = rng.int(2, 3);
      const l = Array.from({ length: n }, () => nz(rng, -3, 4));
      const which = rng.pick(["determinant", "trace", "determinant of A²"] as const);
      const product = l.reduce((t, x) => t * x, 1);
      const sum = l.reduce((t, x) => t + x, 0);
      const value = which === "determinant" ? product : which === "trace" ? sum : product * product;
      const entries = l
        .map((x) => (x < 0 ? `$${x}$` : String(x)))
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
      const item = number(
        `$A = X\\Lambda X^{-1}$ where $\\Lambda$ is diagonal with entries ${entries}. What is the ${which.replace("A²", "$A^2$")}?`,
        value,
        {
          check:
            which === "trace"
              ? `sum(${vPy(l)})`
              : `__import__("math").prod(${vPy(l)}) ** ${which === "determinant" ? 1 : 2}`,
          explanation: `A is similar to Λ, so it shares Λ's ${which === "trace" ? "trace, the sum of its diagonal" : "determinant, the product of its diagonal"}${which === "determinant of A²" ? `, and det A² = (det A)²` : ""}: ${s(value)}.`,
          hints: ["Similar matrices share trace and determinant.", "Read them off the diagonal of Λ."],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [which === "trace" ? product : sum, -value, which === "determinant of A²" ? product : product * product].map(
            String,
          ),
        ),
      };
    },
  }),
  short({
    id: "la2.diagonalisation.entry",
    concept: "la2.diagonalisation",
    slot: "dg-diagonal",
    seconds: 100,
    make(rng) {
      for (;;) {
        const x = unimodular(rng, 2, 3);
        const l = [rng.int(-3, 4), rng.int(-3, 4)];
        if (l[0] === l[1]) continue;
        const a = matMul(matMul(x, diag(l)), inverse2(x)).map((r) => r.map((v) => v + 0));
        if (a.flat().some((v) => Math.abs(v) > 12)) continue;
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        return number(
          `$X = ${mTex(x)}$ and $\\Lambda = ${mTex(diag(l))}$. What is the entry in row ${i + 1}, column ${j + 1} of $A = X\\Lambda X^{-1}$?`,
          a[i][j],
          {
            check: py(`mul(mul(${mPy(x)}, ${mPy(diag(l))}), inv(${mPy(x)}))[${i}][${j}]`),
            explanation: `X has determinant ${s(det2(x))}, so X⁻¹ has ${mText(inverse2(x))}, and XΛX⁻¹ has ${mText(a)}.`,
            hints: ["Find X⁻¹ first.", "Multiply XΛ, then by X⁻¹."],
          },
        );
      }
    },
  }),
  // Powers.
  quick({
    id: "la2.matrix-powers.markov",
    concept: "la2.matrix-powers",
    slot: "dg-powers",
    seconds: 50,
    make(rng) {
      for (;;) {
        const p = rng.int(1, 5);
        const q = rng.int(1, 5);
        if (p === q && rng.int(0, 1) === 0) continue;
        const a = [
          [(10 - p) / 10, q / 10],
          [p / 10, (10 - q) / 10],
        ];
        const k = rng.int(0, 1);
        const top = k === 0 ? q : p;
        const g = gcd(top, p + q);
        const value = fracTex(top / g, (p + q) / g);
        const item = expression(
          `The Markov matrix $${mTex(a.map((r) => r.map((v) => String(v))))}$ drives $u_{k+1} = Au_k$. In the long run, what fraction of the total is in the ${k === 0 ? "first" : "second"} state?`,
          value,
          {
            check: pyq(`F(${top}, ${p + q})`),
            explanation: `The steady state solves (A − I)x = 0, whose first row is (−${p / 10}, ${q / 10}), so x is a multiple of (${q}, ${p}). The ${k === 0 ? "first" : "second"} state holds ${top} out of ${p + q}: ${fracText(top, p + q)}.`,
            hints: ["The steady state is the eigenvector for 1.", "Solve (A − I)x = 0 and scale x to add up to 1."],
          },
        );
        const other = k === 0 ? p : q;
        return {
          ...item,
          wrong: mistakes(value, [fracTex(other, p + q), fracTex(top, 10), fracTex(10 - top, 10), fracTex(1, 2)]),
        };
      }
    },
  }),
  quick({
    id: "la2.matrix-powers.long-run",
    concept: "la2.matrix-powers",
    slot: "dg-powers",
    seconds: 40,
    make(rng) {
      const c = [nz(rng, -3, 4), nz(rng, -3, 4)];
      const x2 = [nz(rng, -3, 3), nz(rng, -3, 3)];
      const small = rng.pick(["\\tfrac{1}{2}", "\\tfrac{1}{3}", "-\\tfrac{1}{2}", "0.9"]);
      const k = rng.int(0, 1);
      const value = c[1] * x2[k];
      const item = number(
        `$u_k = ${c[0]}(${small})^k x_1 ${c[1] < 0 ? "-" : "+"} ${Math.abs(c[1])} \\cdot 1^k x_2$, where $x_2 = (${x2.join(", ")})$. What is the ${k === 0 ? "first" : "second"} entry of the vector $u_k$ approaches as $k$ grows?`,
        value,
        {
          check: `${c[1]} * ${x2[k]}`,
          explanation: `The power of a number smaller than 1 in size dies away, while 1ᵏ stays 1, so uₖ approaches ${s(c[1])}x₂, whose ${k === 0 ? "first" : "second"} entry is ${s(value)}.`,
          hints: ["Which power dies away as k grows?", "Only the part with eigenvalue 1 is left."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [c[1], x2[k], c[0] + value, -value].map(String)) };
    },
  }),
  short({
    id: "la2.matrix-powers.power-entry",
    concept: "la2.matrix-powers",
    slot: "dg-powers",
    seconds: 110,
    make(rng) {
      for (;;) {
        const x = unimodular(rng, 2, 2);
        const l = [rng.pick([-2, -1, 2, 3]), rng.pick([-1, 0, 1, 2])];
        if (l[0] === l[1]) continue;
        const k = rng.int(2, 4);
        const lk = l.map((v) => v ** k + 0);
        const ak = matMul(matMul(x, diag(lk)), inverse2(x)).map((r) => r.map((v) => v + 0));
        const a = matMul(matMul(x, diag(l)), inverse2(x)).map((r) => r.map((v) => v + 0));
        if (ak.flat().some((v) => Math.abs(v) > 99) || (a[0][1] === 0 && a[1][0] === 0)) continue;
        const [i, j] = [rng.int(0, 1), rng.int(0, 1)];
        return number(
          `$A = X\\Lambda X^{-1}$ with $X = ${mTex(x)}$ and $\\Lambda = ${mTex(diag(l))}$. What is the entry in row ${i + 1}, column ${j + 1} of $A^${k}$?`,
          ak[i][j],
          {
            check: py(`mul(mul(${mPy(x)}, ${mPy(diag(lk))}), inv(${mPy(x)}))[${i}][${j}]`),
            explanation: `A${"²³⁴"[k - 2]} = XΛ${"²³⁴"[k - 2]}X⁻¹, and Λ${"²³⁴"[k - 2]} has ${s(lk[0])} and ${s(lk[1])} on its diagonal. Multiplying out gives ${mText(ak)}.`,
            hints: [
              `A${"²³⁴"[k - 2]} = XΛ${"²³⁴"[k - 2]}X⁻¹.`,
              "Raise the diagonal entries to the power, then multiply out.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
