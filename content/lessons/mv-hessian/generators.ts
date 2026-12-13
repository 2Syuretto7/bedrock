import "server-only";
import { mistakes } from "@/content/algebra";
import { mTex, s, vText } from "@/content/linear";
import { number, quick, short, word } from "@/content/make";
import { mvpy, pAt, pDiff, pLambda, pTex, pText, randomPoly, tidy, type Poly } from "@/content/multivariable";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const pointTex = (p: readonly (number | string)[]) => `(${p.join(", ")})`;
const nonzero = (rng: Rng, lo: number, hi: number) => {
  for (;;) {
    const v = rng.int(lo, hi);
    if (v !== 0) return v;
  }
};
const hessAt = (f: Poly, at: readonly number[]) => [0, 1].map((i) => [0, 1].map((j) => pAt(pDiff(pDiff(f, i), j), at)));
/** Rounded to nine places, so that tenths add up to what they are on paper. */
const tidyDecimal = (x: number) => Math.round(x * 1e9) / 1e9 + 0;
/** A small step in tenths, neither entry 0. */
const step = (rng: Rng) => [nonzero(rng, -3, 3) / 10, nonzero(rng, -3, 3) / 10];
const tenths = (h: readonly number[]) => `[${h.map((v) => `F(${Math.round(v * 10)}, 10)`).join(", ")}]`;

const KINDS = ["minimum", "maximum", "saddle", "inconclusive"] as const;

const templates: Generator[] = [
  // The Hessian.
  quick({
    id: "mv.hessian.entry",
    concept: "mv.hessian",
    slot: "hs-hessian",
    seconds: 55,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = [rng.int(-2, 2), rng.int(-2, 2)];
        const h = hessAt(f, at);
        const [i, j] = rng.pick([
          [0, 0],
          [0, 1],
          [1, 1],
        ]);
        const value = h[i][j];
        const names = ["x", "y"];
        const name = `f_{${names[i]}${names[j]}}`;
        const first = pAt(pDiff(f, i), at);
        const others = [h[0][0], h[0][1], h[1][1]].filter((v) => v !== value);
        if (new Set(others).size < 2) continue;
        const item = number(`$f(x, y) = ${pTex(f)}$. What is $${name}${pointTex(at)}$?`, value, {
          check: mvpy(`hess(${pLambda(f)}, [${at.join(", ")}])[${i}][${j}]`),
          explanation: `Differentiate in ${names[i]}, then in ${names[j]}: ${name.replace(/[{}]/g, "")} = ${pText(pDiff(pDiff(f, i), j))}, which at ${vText(at)} is ${s(value)}.`,
          hints: [`First find f_${names[i]} = ${pText(pDiff(f, i))}.`, `Then differentiate that in ${names[j]}.`],
        });
        return { ...item, wrong: mistakes(String(value), [...others, first].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.hessian.quadratic-det",
    concept: "mv.hessian",
    slot: "hs-hessian",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [a, b, c] = [nonzero(rng, -4, 4), nonzero(rng, -5, 5), nonzero(rng, -4, 4)];
        const [d, e] = [rng.int(-5, 5), rng.int(-5, 5)];
        const f = tidy([
          [a, 2, 0, 0],
          [b, 1, 1, 0],
          [c, 0, 2, 0],
          [d, 1, 0, 0],
          [e, 0, 1, 0],
        ]);
        const value = 4 * a * c - b * b;
        if (value === 0) continue;
        const item = number(`$f(x, y) = ${pTex(f)}$. What is the determinant of its Hessian?`, value, {
          check: mvpy(`det(hess(${pLambda(f)}, [0, 0]))`),
          explanation: `f_xx = ${s(2 * a)}, f_xy = ${s(b)} and f_yy = ${s(2 * c)}, the same at every point, so det H = ${s(2 * a)} × ${s(2 * c)} − (${s(b)})² = ${s(value)}.`,
          hints: [
            "f_xy is the coefficient of xy itself; f_xx is twice the coefficient of x².",
            "det H = f_xx f_yy − f_xy².",
          ],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [a * c - b * b, 4 * a * c + b * b, 4 * a * c - 4 * b * b].map(String)),
        };
      }
    },
  }),
  short({
    id: "mv.hessian.det",
    concept: "mv.hessian",
    slot: "hs-hessian",
    seconds: 110,
    make(rng) {
      for (;;) {
        const f = randomPoly(rng, 2, 3);
        const at = [rng.int(-2, 2), rng.int(-2, 2)];
        const h = hessAt(f, at);
        const value = h[0][0] * h[1][1] - h[0][1] * h[1][0];
        if (value === 0 || Math.abs(value) > 400) continue;
        return number(`$f(x, y) = ${pTex(f)}$. What is $\\det H$ at $${pointTex(at)}$?`, value, {
          check: mvpy(`det(hess(${pLambda(f)}, [${at.join(", ")}]))`),
          explanation: `f_xx = ${pText(pDiff(pDiff(f, 0), 0)) || "0"}, f_xy = ${pText(pDiff(pDiff(f, 0), 1)) || "0"} and f_yy = ${pText(pDiff(pDiff(f, 1), 1)) || "0"}, which at ${vText(at)} are ${s(h[0][0])}, ${s(h[0][1])} and ${s(h[1][1])}. So det H = ${s(h[0][0])} × ${s(h[1][1])} − (${s(h[0][1])})² = ${s(value)}.`,
          hints: ["Find the three second partial derivatives.", "det H = f_xx f_yy − f_xy²."],
        });
      }
    },
  }),

  // The second-order Taylor expansion.
  quick({
    id: "mv.second-order-taylor.estimate",
    concept: "mv.second-order-taylor",
    slot: "hs-taylor",
    seconds: 75,
    make(rng) {
      for (;;) {
        const c = rng.int(-5, 8);
        const g = [rng.int(-4, 4), rng.int(-4, 4)];
        const [r, t, u] = [nonzero(rng, -4, 4), rng.int(-3, 3), nonzero(rng, -4, 4)];
        const h = step(rng);
        const linear = g[0] * h[0] + g[1] * h[1];
        const form = r * h[0] * h[0] + 2 * t * h[0] * h[1] + u * h[1] * h[1];
        const value = tidyDecimal(c + linear + form / 2);
        const noHalf = tidyDecimal(c + linear + form);
        const flat = tidyDecimal(c + linear);
        const oneCross = tidyDecimal(c + linear + (r * h[0] * h[0] + t * h[0] * h[1] + u * h[1] * h[1]) / 2);
        if (new Set([value, noHalf, flat]).size < 3) continue;
        const item = number(
          `$f(a) = ${c}$, $\\nabla f(a) = ${pointTex(g)}$ and $H(a) = ${mTex([
            [r, t],
            [t, u],
          ])}$. What is the second-order estimate of $f(a + h)$ for $h = ${pointTex(h)}$?`,
          value,
          {
            check: `round(${c} + ${g[0]} * ${h[0]} + ${g[1]} * ${h[1]} + (${r} * (${h[0]}) ** 2 + 2 * ${t} * ${h[0]} * ${h[1]} + ${u} * (${h[1]}) ** 2) / 2, 9)`,
            explanation: `∇f · h = ${s(tidyDecimal(linear))} and hᵀHh = ${s(tidyDecimal(form))}, so the estimate is ${s(c)} + ${s(tidyDecimal(linear))} + ½ × ${s(tidyDecimal(form))} = ${s(value)}.`,
            hints: ["Add f(a), ∇f(a) · h and half of hᵀHh.", "hᵀHh has the cross term twice."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [noHalf, flat, oneCross].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.second-order-taylor.coefficient",
    concept: "mv.second-order-taylor",
    slot: "hs-taylor",
    seconds: 40,
    make(rng) {
      for (;;) {
        const [r, t, u] = [nonzero(rng, -6, 6), nonzero(rng, -6, 6), nonzero(rng, -6, 6)];
        const which = rng.pick(["p^2", "pq", "q^2"] as const);
        const value = which === "p^2" ? r / 2 : which === "pq" ? t : u / 2;
        const wrong = which === "p^2" ? [r, r / 4, t] : which === "pq" ? [2 * t, t / 2, r] : [u, u / 4, t];
        if (new Set([value, ...wrong]).size < 4) continue;
        const item = number(
          `$H(a) = ${mTex([
            [r, t],
            [t, u],
          ])}$ and $h = (p, q)$. What is the coefficient of $${which}$ in $\\tfrac{1}{2}h^{\\mathsf T}H(a)h$?`,
          value,
          {
            check: `[${r} / 2, ${t}, ${u} / 2][${["p^2", "pq", "q^2"].indexOf(which)}]`,
            explanation: `hᵀHh = ${s(r)}p² + ${s(2 * t)}pq + ${s(u)}q², the cross term coming once from each off-diagonal entry. Halved, the coefficient of ${which.replace("^2", "²")} is ${s(value)}.`,
            hints: ["Multiply hᵀHh out: each off-diagonal entry gives a pq term.", "Then halve everything."],
          },
        );
        return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
      }
    },
  }),
  short({
    id: "mv.second-order-taylor.error",
    concept: "mv.second-order-taylor",
    slot: "hs-taylor",
    seconds: 130,
    make(rng) {
      for (;;) {
        const [a, b] = [nonzero(rng, -2, 2), nonzero(rng, -2, 2)];
        const f = tidy([
          [a, 3, 0, 0],
          [b, 0, 3, 0],
          [rng.int(-3, 3), 1, 1, 0],
          [rng.int(-3, 3), 1, 0, 0],
        ]);
        const at = [rng.int(-1, 1), rng.int(-1, 1)];
        const h = step(rng);
        // For a cubic, f(a + h) minus its second-order polynomial is the cubic part at h.
        const value = tidyDecimal(a * h[0] ** 3 + b * h[1] ** 3);
        if (value === 0) continue;
        return number(
          `$f(x, y) = ${pTex(f)}$. By how much does $f(a + h)$ exceed its second-order Taylor estimate from $a = ${pointTex(at)}$, for $h = ${pointTex(h)}$?`,
          value,
          {
            check: mvpy(
              `round(float((lambda f: f(*[v + s for v, s in zip([${at.join(", ")}], ${tenths(h)})]) - taylor2(f, [${at.join(", ")}], ${tenths(h)}))(${pLambda(f)})), 9)`,
            ),
            explanation: `A cubic's Taylor expansion stops at third order, and the second-order polynomial takes everything up to second order. What is left is the third-order part, the cubic terms with h in place of (x, y): ${s(a)} × (${s(h[0])})³ + ${s(b)} × (${s(h[1])})³ = ${s(value)}.`,
            hints: [
              "Every term of degree 2 or less is matched exactly by the second-order polynomial.",
              "What is left is the cubic terms evaluated at h.",
            ],
          },
        );
      }
    },
  }),

  // Critical points.
  quick({
    id: "mv.critical-points.location",
    concept: "mv.critical-points",
    slot: "hs-critical",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [a, b] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const [p, q] = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        if (Math.abs(p) === Math.abs(q)) continue;
        const f = tidy([
          [a, 2, 0, 0],
          [b, 0, 2, 0],
          [-2 * a * p, 1, 0, 0],
          [-2 * b * q, 0, 1, 0],
        ]);
        const k = rng.int(0, 1);
        const value = k === 0 ? p : q;
        const v = k === 0 ? "x" : "y";
        const item = number(`$f(x, y) = ${pTex(f)}$. What is the $${v}$-coordinate of its critical point?`, value, {
          check: `${k === 0 ? 2 * a * p : 2 * b * q} / ${k === 0 ? 2 * a : 2 * b}`,
          explanation:
            `f_${v} = ${k === 0 ? `${s(2 * a)}x − ${s(2 * a * p)}` : `${s(2 * b)}y − ${s(2 * b * q)}`} = 0 gives ${v} = ${s(value)}.`.replace(
              /− −/g,
              "+ ",
            ),
          hints: [`Set f_${v} = 0.`, "Each variable appears in its own terms only."],
        });
        return { ...item, wrong: mistakes(String(value), [-value, 2 * value, k === 0 ? q : p].map(String)) };
      }
    },
  }),
  quick({
    id: "mv.critical-points.classify",
    concept: "mv.critical-points",
    slot: "hs-critical",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [r, t, u] = [nonzero(rng, -6, 6), nonzero(rng, -5, 5), nonzero(rng, -6, 6)];
        const det = r * u - t * t;
        if (det === 0) continue;
        const kind = det < 0 ? "saddle" : r > 0 ? "minimum" : "maximum";
        return {
          ...word(
            `At a critical point, $H = ${mTex([
              [r, t],
              [t, u],
            ])}$. Is it a minimum, a maximum or a saddle?`,
            kind,
            {
              accept: [
                `a ${kind}`,
                `local ${kind}`,
                `a local ${kind}`,
                ...(kind === "saddle" ? ["saddle point", "a saddle point"] : []),
              ],
              check: `'saddle' if ${r} * ${u} - (${t}) ** 2 < 0 else ('minimum' if ${r} > 0 else 'maximum')`,
              explanation: `det H = ${s(r)} × ${s(u)} − (${s(t)})² = ${s(det)}. ${det < 0 ? "A negative determinant means eigenvalues of opposite signs: a saddle." : `A positive determinant means the eigenvalues share a sign, the sign of f_xx = ${s(r)}: a ${kind}.`}`,
              hints: ["Work out det H first.", "If it is positive, the sign of f_xx decides."],
            },
          ),
          wrong: KINDS.filter((k) => k !== kind),
        };
      }
    },
  }),
  short({
    id: "mv.critical-points.value",
    concept: "mv.critical-points",
    slot: "hs-critical",
    seconds: 130,
    make(rng) {
      for (;;) {
        const sign = rng.pick([1, -1]);
        const [a, b, c] = [sign * rng.int(1, 3), rng.int(-3, 3), sign * rng.int(1, 3)];
        if (4 * a * c - b * b <= 0) continue;
        const [p, q, k] = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-9, 9)];
        if (p === 0 && q === 0) continue;
        // a(x − p)² + b(x − p)(y − q) + c(y − q)² + k, multiplied out.
        const f = tidy([
          [a, 2, 0, 0],
          [b, 1, 1, 0],
          [c, 0, 2, 0],
          [-2 * a * p - b * q, 1, 0, 0],
          [-2 * c * q - b * p, 0, 1, 0],
          [a * p * p + b * p * q + c * q * q + k, 0, 0, 0],
        ]);
        const kind = sign > 0 ? "minimum" : "maximum";
        return number(
          `$f(x, y) = ${pTex(f)}$ has one critical point, a local ${kind}. What is the value of $f$ there?`,
          k,
          {
            check: mvpy(
              `(lambda f: f(${p}, ${q}) if grad(f, [${p}, ${q}]) == [0, 0] and det(hess(f, [${p}, ${q}])) > 0 else None)(${pLambda(f)})`,
            ),
            explanation: `Setting ∇f = 0 gives two linear equations, solved by (${s(p)}, ${s(q)}). There H has rows (${s(2 * a)}, ${s(b)}) and (${s(b)}, ${s(2 * c)}), with determinant ${s(4 * a * c - b * b)} > 0 and f_xx = ${s(2 * a)}: a ${kind}. f(${s(p)}, ${s(q)}) = ${s(k)}.`,
            hints: [
              "Set both partial derivatives to 0 and solve the two linear equations.",
              "Then put the point into f.",
            ],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
