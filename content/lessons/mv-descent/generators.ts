import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, mTex, s } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { mvpy, type Poly, pAt, pDiff, pLambda, pTex, randomPoly } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
/** Three distinct wrong answers, or null when the mistakes coincide with each other or the answer. */
const three = (right: number, wrong: number[]) => {
  const w = mistakes(String(right), wrong.map(String));
  return w.length >= 3 ? w.slice(0, 3) : null;
};
/** A number with any float noise of a few operations rounded away. */
const tidyNumber = (v: number) => Number(v.toFixed(10));
const pick = <T>(rng: Rng, options: readonly T[]) => options[rng.int(0, options.length - 1)];
const RATES = [0.05, 0.1, 0.2, 0.25, 0.5] as const;
const fraction = (p: number, q: number) => `str(__import__('fractions').Fraction(${p}, ${q}))`;
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const templates: Generator[] = [
  // Gradient descent.
  quick({
    id: "mv.gradient-descent.step",
    concept: "mv.gradient-descent",
    slot: "ds-descent",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [a, b] = [rng.int(1, 4), rng.int(1, 4)];
        const at = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const eta = pick(rng, RATES);
        const k = rng.int(0, 1);
        const g = [2 * a * at[0], 2 * b * at[1]];
        const value = tidyNumber(at[k] - eta * g[k]);
        // Stepping uphill, keeping only the step, or forgetting the square's 2.
        const wrong = three(value, [
          tidyNumber(at[k] + eta * g[k]),
          tidyNumber(-eta * g[k]),
          tidyNumber(at[k] - (eta * g[k]) / 2),
        ]);
        if (!wrong || a === b) continue;
        const name = ["first", "second"][k];
        const f = `${a === 1 ? "" : a}x^2 + ${b === 1 ? "" : b}y^2`;
        const item = number(
          `One step of gradient descent on $f(x, y) = ${f}$ from $(${at.join(", ")})$ with $\\eta = ${eta}$. What is the ${name} coordinate of the new point?`,
          value,
          {
            check: `${at[k]} - ${eta} * (2 * ${[a, b][k]} * ${at[k]})`,
            explanation: `∇f = (${2 * a}x, ${2 * b}y) = (${g.join(", ")}) at the start, so the ${name} coordinate becomes ${s(at[k])} − ${eta} × ${s(g[k])} = ${value}.`,
            hints: ["Find ∇f at the start.", "Take η times the gradient away from the point."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.gradient-descent.safe-rate",
    concept: "mv.gradient-descent",
    slot: "ds-descent",
    seconds: 50,
    make(rng) {
      for (;;) {
        const a = rng.int(-5, 5);
        const b = nonzero(rng, -5, 5);
        const eigen = [a - Math.abs(b), a + Math.abs(b)];
        const big = Math.max(...eigen.map(Math.abs));
        if (![1, 2, 4, 5, 8, 10].includes(big)) continue;
        const value = 2 / big;
        const plain = Math.max(Math.abs(a), Math.abs(b));
        // Taking a largest eigenvalue that is not the largest in size, or the entries for the eigenvalues.
        const wrong = three(value, [1 / big, tidyNumber(2 / Math.max(...eigen)), 2 * big, tidyNumber(2 / plain)]);
        if (!wrong || Math.max(...eigen) <= 0) continue;
        const item = number(
          `The Hessian of $f$ is $${mTex([
            [a, b],
            [b, a],
          ])}$ everywhere. Below what learning rate does the descent inequality promise that every step lowers $f$, unless the gradient is 0?`,
          value,
          {
            check: mvpy(`2 / max(abs(e) for e in eig2([[${a}, ${b}], [${b}, ${a}]]))`),
            explanation: `The eigenvalues are ${a} ± ${Math.abs(b)}, that is ${s(eigen[0])} and ${s(eigen[1])}. All lie within ±${big}, so L = ${big} and η < 2/L = ${value}.`,
            hints: [
              "For rows (a, b) and (b, a) the eigenvalues are a ± b.",
              "L is the largest size of an eigenvalue; the bound is 2/L.",
            ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.gradient-descent.value",
    concept: "mv.gradient-descent",
    slot: "ds-descent",
    seconds: 110,
    make(rng) {
      for (;;) {
        const p: Poly = randomPoly(rng, 2, 3, 2);
        const at = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const eta = pick(rng, [0.1, 0.5] as const);
        const g = [pAt(pDiff(p, 0), at), pAt(pDiff(p, 1), at)];
        const next = [tidyNumber(at[0] - eta * g[0]), tidyNumber(at[1] - eta * g[1])];
        const before = pAt(p, at);
        const value = tidyNumber(pAt(p, next));
        if (g.includes(0) || value === before) continue;
        return number(
          `One step of gradient descent on $f(x, y) = ${pTex(p)}$ from $(${at.join(", ")})$ with $\\eta = ${eta}$. What is $f$ at the new point?`,
          value,
          {
            check: mvpy(
              `(${pLambda(p)})(F(${at[0]}) - F('${eta}') * (${g[0]}), F(${at[1]}) - F('${eta}') * (${g[1]}))`,
            ),
            explanation: `∇f = (${g.join(", ")}) at (${at.join(", ")}), so the step goes to (${next.join(", ")}), where f = ${value}${value < before ? `, down from ${before}` : `, up from ${before}: this η is too large here`}.`,
            hints: ["Work out both partial derivatives at the start.", "Take the step, then put the new point into f."],
          },
        );
      }
    },
  }),

  // Conditioning.
  quick({
    id: "mv.conditioning.limit",
    concept: "mv.conditioning",
    slot: "ds-condition",
    seconds: 45,
    make(rng) {
      for (;;) {
        const low = pick(rng, [0.5, 1, 2, 4] as const);
        const high = pick(rng, [2, 4, 5, 8, 10, 20] as const);
        if (high <= low) continue;
        const tilted = rng.int(0, 1) === 1;
        const kappa = rng.int(0, 1) === 1;
        const value = kappa ? high / low : 2 / high;
        const wrong = three(
          value,
          kappa
            ? [high - low, low / high, tidyNumber(2 / high)]
            : [tidyNumber(2 / low), 1 / high, tidyNumber(2 / (low + high))],
        );
        if (!wrong) continue;
        const [m, r] = [(low + high) / 2, (high - low) / 2];
        const h = tilted
          ? mTex([
              [m, r],
              [r, m],
            ])
          : `\\operatorname{diag}(${low}, ${high})`;
        const item = number(
          kappa
            ? `A quadratic's Hessian is $${h}$. What is its condition number $\\kappa$?`
            : `Gradient descent on a quadratic whose Hessian is $${h}$. Below what learning rate does it converge from every start?`,
          value,
          {
            check: kappa
              ? mvpy(
                  `(lambda e: max(e) / min(e))(eig2([[${tilted ? m : low}, ${tilted ? r : 0}], [${tilted ? r : 0}, ${tilted ? m : high}]]))`,
                )
              : mvpy(
                  `2 / max(eig2([[${tilted ? m : low}, ${tilted ? r : 0}], [${tilted ? r : 0}, ${tilted ? m : high}]]))`,
                ),
            explanation: `${tilted ? `The eigenvalues are ${m} ± ${r}, that is ${low} and ${high}.` : `The eigenvalues are ${low} and ${high}.`} ${kappa ? `κ = λmax/λmin = ${value}.` : `Descent converges exactly when η < 2/λmax = ${value}.`}`,
            hints: tilted
              ? ["For rows (a, b) and (b, a) the eigenvalues are a ± b.", kappa ? "κ = λmax/λmin." : "η < 2/λmax."]
              : [
                  "The eigenvalues of a diagonal matrix are its diagonal entries.",
                  kappa ? "κ = λmax/λmin." : "η < 2/λmax.",
                ],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.conditioning.factor",
    concept: "mv.conditioning",
    slot: "ds-condition",
    seconds: 40,
    make(rng) {
      for (;;) {
        const lambda = pick(rng, [0.5, 1, 2, 4, 5, 8, 10, 20] as const);
        const eta = pick(rng, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3] as const);
        const value = tidyNumber(1 - eta * lambda);
        const wrong = three(value, [
          tidyNumber(eta * lambda),
          tidyNumber(1 + eta * lambda),
          tidyNumber(eta * lambda - 1),
        ]);
        if (!wrong || value === 0) continue;
        const item = number(
          `Gradient descent on a quadratic with $\\eta = ${eta}$. Each step multiplies the error along an eigenvector with eigenvalue ${lambda} by what?`,
          value,
          {
            check: `1 - ${eta} * ${lambda}`,
            explanation: `(I − ηH)q = (1 − ηλ)q, so the factor is 1 − ${eta} × ${lambda} = ${value}${Math.abs(value) > 1 ? ": larger than 1 in size, so this direction runs away" : value < 0 ? ": it shrinks and changes sign, a zigzag" : ": it shrinks without changing sign"}.`,
            hints: ["A step multiplies the error by I − ηH.", "On an eigenvector, H acts as λ."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.conditioning.best",
    concept: "mv.conditioning",
    slot: "ds-condition",
    seconds: 90,
    make(rng) {
      for (;;) {
        const low = rng.int(1, 6);
        const high = rng.int(2, 30);
        if (high <= low) continue;
        const rate = rng.int(0, 1) === 1;
        const [p, q] = rate ? [high - low, high + low] : [2, low + high];
        const d = gcd(p, q);
        const expected = fracTex(p / d, q / d);
        return expression(
          rate
            ? `A quadratic's Hessian has eigenvalues ${low} and ${high}. With the best fixed learning rate, by what factor does the error shrink a step? Give an exact fraction.`
            : `A quadratic's Hessian has eigenvalues ${low} and ${high}. What fixed learning rate makes gradient descent converge fastest? Give an exact fraction.`,
          expected,
          {
            check: fraction(p, q),
            explanation: rate
              ? `The best rate gives (λmax − λmin)/(λmax + λmin) = ${high - low}/${high + low}${d > 1 ? ` = ${p / d}/${q / d}` : ""}, which is (κ − 1)/(κ + 1).`
              : `η* = 2/(λmin + λmax) = 2/${low + high}${d > 1 ? ` = ${p / d}/${q / d}` : ""}, where the flat and steep factors are equal in size.`,
            hints: rate
              ? ["At the best rate, r = (λmax − λmin)/(λmax + λmin).", "Simplify the fraction."]
              : ["The best rate balances |1 − ηλmin| against |1 − ηλmax|.", "η* = 2/(λmin + λmax)."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
