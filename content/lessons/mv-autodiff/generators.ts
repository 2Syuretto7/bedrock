import "server-only";
import { mistakes } from "@/content/algebra";
import { mTex, s, vText } from "@/content/linear";
import { number, quick, short } from "@/content/make";
import { mvpy, type Poly, pAt, pDiff, pLambda, pTex, randomPoly, varName } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
const ordinal = (k: number) => ["first", "second", "third"][k];
/** Three distinct wrong answers, or null when the mistakes coincide with each other or the answer. */
const three = (right: number, wrong: number[]) => {
  const w = mistakes(String(right), wrong.map(String));
  return w.length >= 3 ? w.slice(0, 3) : null;
};
/** A number with any float noise of a few operations rounded away. */
const tidyNumber = (v: number) => Number(v.toFixed(10));
const dual = (a: number, b: number) => `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}\\varepsilon`;
const grad2 = (p: Poly, at: number[]) => [pAt(pDiff(p, 0), at), pAt(pDiff(p, 1), at)];

const templates: Generator[] = [
  // Forward mode.
  quick({
    id: "mv.forward-mode.product",
    concept: "mv.forward-mode",
    slot: "ad-forward",
    seconds: 40,
    make(rng) {
      for (;;) {
        const [a, b, c, d] = [nonzero(rng, -5, 5), nonzero(rng, -5, 5), nonzero(rng, -5, 5), nonzero(rng, -5, 5)];
        const value = a * d + b * c;
        // Multiplying the tangents, keeping the value, or keeping one cross term.
        const wrong = three(value, [b * d, a * c, a * d, b * c, b * d + a * c]);
        // The lesson's Try it multiplies (1 + 2ε)(3 − ε).
        if (!wrong || value === 0 || (a === 1 && b === 2 && c === 3 && d === -1)) continue;
        const item = number(
          `What is the $\\varepsilon$ part of the dual number $(${dual(a, b)})(${dual(c, d)})$?`,
          value,
          {
            check: `${a} * ${d} + ${b} * ${c}`,
            explanation: `(a + bε)(c + dε) = ac + (ad + bc)ε, as ε² = 0. The ε part is ${s(a)} × ${s(d)} + ${s(b)} × ${s(c)} = ${s(value)}.`,
            hints: ["Multiply out and drop the ε² term.", "The ε part is ad + bc."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.forward-mode.polynomial",
    concept: "mv.forward-mode",
    slot: "ad-forward",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [c2, c1, c0] = [nonzero(rng, -4, 4), nonzero(rng, -6, 6), rng.int(-5, 5)];
        const a = nonzero(rng, -3, 3);
        const p: Poly = [
          [c2, 2, 0, 0],
          [c1, 1, 0, 0],
          [c0, 0, 0, 0],
        ];
        const value = 2 * c2 * a + c1;
        const at = c2 * a * a + c1 * a + c0;
        // The value part, the square's 2 forgotten, or the linear term dropped.
        const wrong = three(value, [at, c2 * a + c1, 2 * c2 * a, value + c0]);
        if (!wrong) continue;
        const item = number(
          `Run $f(x) = ${pTex(p)}$ on the dual number $${dual(a, 1)}$. What is the $\\varepsilon$ part of the result?`,
          value,
          {
            check: mvpy(`d(${pLambda(p, 1)}, [${a}], 0)`),
            explanation: `f(a + ε) = f(a) + f′(a)ε. Here f′(x) = ${2 * c2}x ${c1 < 0 ? "−" : "+"} ${Math.abs(c1)}, so the ε part is f′(${a}) = ${s(value)}; the value part is f(${a}) = ${s(at)}.`,
            hints: ["(a + ε)² = a² + 2aε.", "The ε part is f′(a)."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.forward-mode.direction",
    concept: "mv.forward-mode",
    slot: "ad-forward",
    seconds: 100,
    make(rng) {
      for (;;) {
        const p = randomPoly(rng, 2, 3, 2);
        const at = [rng.int(-2, 2), rng.int(-2, 2)];
        const u = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const g = grad2(p, at);
        const value = g[0] * u[0] + g[1] * u[1];
        if (value === 0 || g.includes(0)) continue;
        return number(
          `$f(x, y) = ${pTex(p)}$. A forward pass at $(${at.join(", ")})$ is seeded with $u = (${u.join(", ")})$. What tangent does it give for $f$?`,
          value,
          {
            check: mvpy(`along(${pLambda(p)}, [${at.join(", ")}], [${u.join(", ")}])`),
            explanation: `A pass seeded with u gives ∇f · u. ∇f = ${vText(g)} at (${at.join(", ")}), so the tangent is ${s(g[0])} × ${s(u[0])} + ${s(g[1])} × ${s(u[1])} = ${s(value)}.`,
            hints: [
              "A forward pass seeded with u gives the derivative along u, ∇f · u.",
              "Find ∇f at the point first.",
            ],
          },
        );
      }
    },
  }),

  // Reverse mode.
  quick({
    id: "mv.reverse-mode.passes",
    concept: "mv.reverse-mode",
    slot: "ad-reverse",
    seconds: 35,
    make(rng) {
      for (;;) {
        const [n, m] = [rng.int(1, 12), rng.int(1, 12)];
        if (n === m) continue;
        const cheaper = rng.int(0, 1) === 1;
        const value = cheaper ? Math.min(n, m) : m;
        const wrong = three(value, cheaper ? [Math.max(n, m), n * m, n + m] : [n, n * m, n + m]);
        if (!wrong) continue;
        const item = number(
          cheaper
            ? `How many passes does the cheaper mode take for the whole Jacobian of $f: \\mathbb{R}^{${n}} \\to \\mathbb{R}^{${m}}$?`
            : `How many reverse-mode passes does the whole Jacobian of $f: \\mathbb{R}^{${n}} \\to \\mathbb{R}^{${m}}$ take?`,
          value,
          {
            check: cheaper ? `min(${n}, ${m})` : `${m}`,
            explanation: `Forward mode takes a pass for each input, ${n}; reverse mode one for each output, ${m}.${cheaper ? ` The cheaper is ${n < m ? "forward" : "reverse"} mode, with ${value}.` : ""}`,
            hints: [
              "A reverse pass gives one row of the Jacobian; a forward pass one column.",
              `The Jacobian is ${m} by ${n}.`,
            ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.reverse-mode.vjp",
    concept: "mv.reverse-mode",
    slot: "ad-reverse",
    seconds: 50,
    make(rng) {
      for (;;) {
        const j = [
          [rng.int(-3, 3), rng.int(-3, 3)],
          [rng.int(-3, 3), rng.int(-3, 3)],
        ];
        const w = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const k = rng.int(0, 1);
        const value = w[0] * j[0][k] + w[1] * j[1][k];
        const jw = j[k][0] * w[0] + j[k][1] * w[1];
        const wrong = three(value, [jw, -value, w[k] * j[k][k], value + w[0]]);
        if (!wrong || j[0][1] === j[1][0]) continue;
        const item = number(
          `A reverse pass is seeded with $w = (${w.join(", ")})$, and $J = ${mTex(j)}$. What is the ${ordinal(k)} entry of $w^{\\mathsf T} J$?`,
          value,
          {
            check: mvpy(`mul(M([[${w.join(", ")}]]), M([[${j[0].join(", ")}], [${j[1].join(", ")}]]))[0][${k}]`),
            explanation: `wᵀJ = ${s(w[0])} × row 1 + ${s(w[1])} × row 2. Its ${ordinal(k)} entry is ${s(w[0])} × ${s(j[0][k])} + ${s(w[1])} × ${s(j[1][k])} = ${s(value)}. Jw would give ${s(jw)}.`,
            hints: [
              "wᵀJ is a combination of the rows of J, weighted by w.",
              `Entry ${k + 1} uses column ${k + 1} of J.`,
            ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.reverse-mode.weighted",
    concept: "mv.reverse-mode",
    slot: "ad-reverse",
    seconds: 110,
    make(rng) {
      for (;;) {
        const f: [Poly, Poly] = [randomPoly(rng, 2, 2, 2), randomPoly(rng, 2, 2, 2)];
        const at = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const w = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const k = rng.int(0, 1);
        const rows = f.map((p) => grad2(p, at));
        const value = w[0] * rows[0][k] + w[1] * rows[1][k];
        if (value === 0 || rows.flat().includes(0)) continue;
        return number(
          `$F(x, y) = \\left(${pTex(f[0])},\\ ${pTex(f[1])}\\right)$ at $(${at.join(", ")})$. A reverse pass is seeded with $w = (${w.join(", ")})$. What adjoint does it give $${varName(k)}$?`,
          value,
          {
            check: mvpy(
              `d(lambda x, y: ${w[0]} * (${pLambda(f[0])})(x, y) + ${w[1]} * (${pLambda(f[1])})(x, y), [${at.join(", ")}], ${k})`,
            ),
            explanation: `The pass gives wᵀJ. The rows of J at (${at.join(", ")}) are ${vText(rows[0])} and ${vText(rows[1])}, so ${varName(k)}'s adjoint is ${s(w[0])} × ${s(rows[0][k])} + ${s(w[1])} × ${s(rows[1][k])} = ${s(value)}.`,
            hints: [
              "wᵀJ is the gradient of the single function w₁F₁ + w₂F₂.",
              `Find ∂F₁/∂${varName(k)} and ∂F₂/∂${varName(k)} at the point.`,
            ],
          },
        );
      }
    },
  }),

  // Checking a gradient.
  quick({
    id: "mv.gradient-checking.central",
    concept: "mv.gradient-checking",
    slot: "ad-check",
    seconds: 55,
    make(rng) {
      for (;;) {
        const x = nonzero(rng, -3, 3);
        const k = rng.int(-4, 4);
        const h = [0.1, 0.2, 0.5][rng.int(0, 2)];
        const exact = 3 * x * x + k;
        const value = tidyNumber(exact + h * h);
        const forward = tidyNumber(exact + 3 * x * h + h * h);
        const wrong = three(value, [exact, forward, tidyNumber(exact + h)]);
        if (!wrong) continue;
        const f = k === 0 ? "x^3" : `x^3 ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}x`;
        const item = number(
          `What is the central difference $\\frac{f(x + h) - f(x - h)}{2h}$ for $f(x) = ${f}$ at $x = ${x}$ with $h = ${h}$?`,
          value,
          {
            check: mvpy(
              `(lambda x, h: (((x + h) ** 3 + ${k} * (x + h)) - ((x - h) ** 3 + ${k} * (x - h))) / (2 * h))(F(${x}), F('${h}'))`,
            ),
            explanation: `For x³ the central difference is exactly 3x² + h², and the linear term's is exact, so it is f′(${x}) + h² = ${s(exact)} + ${tidyNumber(h * h)} = ${value}.`,
            hints: ["(x + h)³ − (x − h)³ = 6x²h + 2h³.", "Its error is h² f‴/6, and f‴ = 6."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.gradient-checking.relative",
    concept: "mv.gradient-checking",
    slot: "ad-check",
    seconds: 45,
    make(rng) {
      for (;;) {
        const big = [2, 4, 5, 8, 10][rng.int(0, 4)];
        const small = rng.int(1, big - 1);
        const [g, estimate] = rng.int(0, 1) === 1 ? [big, small] : [small, big];
        const value = (big - small) / big;
        const wrong = three(value, [
          tidyNumber((big - small) / small),
          big - small,
          tidyNumber((big - small) / (big + small)),
        ]);
        if (!wrong || !Number.isInteger(value * 1000)) continue;
        const item = number(
          `A coded gradient entry is $g = ${g}$ and its central difference is $\\hat g = ${estimate}$. What is their relative error $\\frac{|g - \\hat g|}{\\max(|g|, |\\hat g|)}$?`,
          value,
          {
            check: `abs(${g} - ${estimate}) / max(abs(${g}), abs(${estimate}))`,
            explanation: `|${g} − ${estimate}| / ${big} = ${big - small}/${big} = ${value}.`,
            hints: [`The difference is ${big - small}.`, "Divide by the larger of the two sizes."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.gradient-checking.error",
    concept: "mv.gradient-checking",
    slot: "ad-check",
    seconds: 90,
    make(rng) {
      for (;;) {
        const c = rng.int(1, 5);
        const x = nonzero(rng, -4, 4);
        const central = rng.int(0, 1) === 1;
        const h = central ? [0.1, 0.2, 0.5][rng.int(0, 2)] : [0.01, 0.1, 0.5][rng.int(0, 2)];
        const value = tidyNumber(central ? c * h * h : c * h);
        if (value === 0) continue;
        const f = central ? `${c === 1 ? "" : c}x^3` : `${c === 1 ? "" : c}x^2`;
        return number(
          central
            ? `In exact arithmetic, by how much does the central difference with $h = ${h}$ overestimate $f'(${x})$ for $f(x) = ${f}$?`
            : `In exact arithmetic, by how much does the forward difference with $h = ${h}$ overestimate $f'(${x})$ for $f(x) = ${f}$?`,
          value,
          {
            check: central
              ? mvpy(
                  `(lambda x, h: (${c} * (x + h) ** 3 - ${c} * (x - h) ** 3) / (2 * h) - 3 * ${c} * x ** 2)(F(${x}), F('${h}'))`,
                )
              : mvpy(`(lambda x, h: (${c} * (x + h) ** 2 - ${c} * x ** 2) / h - 2 * ${c} * x)(F(${x}), F('${h}'))`),
            explanation: central
              ? `The central difference's error is h² f‴/6, and f‴ = ${6 * c} everywhere, so it is exactly ${c === 1 ? "" : `${c}`}h² = ${value}, whatever x is.`
              : `The forward difference's error is h f″/2, and f″ = ${2 * c} everywhere, so it is exactly ${c === 1 ? "" : `${c}`}h = ${value}, whatever x is.`,
            hints: [
              central
                ? "The central difference's error is h² f‴(η)/6."
                : "The forward difference's error is h f″(ξ)/2.",
              central ? "What is f‴ for this f?" : "What is f″ for this f?",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
