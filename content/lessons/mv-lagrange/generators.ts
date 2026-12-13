import "server-only";
import { mistakes } from "@/content/algebra";
import { fracTex, mTex, s } from "@/content/linear";
import { expression, number, quick, short } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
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
const tidyNumber = (v: number) => Number(v.toFixed(10));
const pick = <T>(rng: Rng, options: readonly T[]) => options[rng.int(0, options.length - 1)];
/** Normals of whole length: (3, 4) has length 5. */
const PYTHAGOREAN = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [6, 8, 10],
  [8, 6, 10],
] as const;
const signed = (rng: Rng, [p, q, n]: readonly [number, number, number]) =>
  [rng.int(0, 1) === 1 ? p : -p, rng.int(0, 1) === 1 ? q : -q, n] as const;
/** a·x + b·y written in TeX, with signs tidied: 3x - 4y. */
const linearTex = (a: number, b: number, u = "x", v = "y") =>
  `${a === 1 ? "" : a === -1 ? "-" : a}${u} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${v}`;

const templates: Generator[] = [
  // Lagrange's condition.
  quick({
    id: "mv.lagrange.multiplier",
    concept: "mv.lagrange",
    slot: "lm-lagrange",
    seconds: 35,
    make(rng) {
      for (;;) {
        const g = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const lambda = pick(rng, [-3, -2, -1.5, -0.5, 0.5, 1.5, 2, 3, 4] as const);
        const f = g.map((v) => tidyNumber(lambda * v));
        const wrong = three(lambda, [tidyNumber(1 / lambda), -lambda, tidyNumber(f[0] - g[0])]);
        if (!wrong) continue;
        const item = number(
          `At a constrained maximum of $f$ on $g = c$, $\\nabla g = (${g.join(", ")})$ and $\\nabla f = (${f.join(", ")})$. What is the multiplier $\\lambda$?`,
          lambda,
          {
            check: `${f[0]} / ${g[0]}`,
            explanation: `∇f = λ∇g, and (${f.join(", ")}) = ${s(lambda)} × (${g.join(", ")}).`,
            hints: ["∇f = λ∇g.", "Divide an entry of ∇f by the same entry of ∇g."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.lagrange.circle",
    concept: "mv.lagrange",
    slot: "lm-lagrange",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [p, q, n] = signed(rng, pick(rng, PYTHAGOREAN));
        const r = rng.int(1, 3);
        const largest = rng.int(0, 1) === 1;
        const value = (largest ? 1 : -1) * r * n;
        const wrong = three(value, [
          -value,
          (largest ? 1 : -1) * n,
          (largest ? 1 : -1) * r * r * n,
          (largest ? 1 : -1) * r * (Math.abs(p) + Math.abs(q)),
        ]);
        if (!wrong) continue;
        const item = number(
          `What is the ${largest ? "largest" : "smallest"} value of $${linearTex(p, q)}$ on the circle $x^2 + y^2 = ${r * r}$?`,
          value,
          {
            check: mvpy(
              `round(${largest ? "max" : "min"}(${p} * ${r} * math.cos(2 * math.pi * k / 100000) + ${q} * ${r} * math.sin(2 * math.pi * k / 100000) for k in range(100000)), 6)`,
            ),
            explanation: `(${p}, ${q}) = λ(2x, 2y) makes (x, y) a multiple of (${p}, ${q}), which has length ${n}. On the circle of radius ${r}, (x, y) = ±(${r}/${n})(${p}, ${q}), where the value is ±${r} × ${n} = ±${r * n}. The ${largest ? "largest" : "smallest"} is ${s(value)}.`,
            hints: ["∇f = λ∇g makes (x, y) parallel to the coefficients.", `The circle has radius ${r}.`],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.lagrange.budget",
    concept: "mv.lagrange",
    slot: "lm-lagrange",
    seconds: 110,
    make(rng) {
      for (;;) {
        const [p, q] = [rng.int(1, 4), rng.int(1, 4)];
        const k = rng.int(1, 3);
        const c = 2 * p * q * k;
        const ask = pick(rng, ["value", "x", "lambda"] as const);
        const [x, y] = [q * k, p * k];
        const value = ask === "value" ? x * y : ask === "x" ? x : k;
        if (p === q && ask === "x") continue;
        const prompt =
          ask === "value"
            ? `What is the largest value of $xy$ subject to $${linearTex(p, q)} = ${c}$?`
            : ask === "x"
              ? `Which point maximises $xy$ subject to $${linearTex(p, q)} = ${c}$? Give its $x$ coordinate.`
              : `Maximise $xy$ subject to $${linearTex(p, q)} = ${c}$. What is the multiplier $\\lambda$?`;
        return number(prompt, value, {
          // Python searches the line for the best x; there λ = y/p, from the first of Lagrange's equations.
          check: mvpy(
            `(lambda best: ${ask === "value" ? "best[0]" : ask === "x" ? "best[1]" : `(${c} - ${p} * best[1]) / ${q} / ${p}`})(max((z * (${c} - ${p} * z) / ${q}, z) for z in [F(j, 1000) for j in range(0, ${(1000 * c) / p + 1})]))`,
          ),
          explanation: `(y, x) = λ(${p}, ${q}) gives y = ${p}λ and x = ${q}λ. The constraint gives ${2 * p * q}λ = ${c}, so λ = ${k}, the point is (${x}, ${y}), and xy = ${x * y}.`,
          hints: [
            `∇(xy) = (y, x) must be λ(${p}, ${q}).`,
            "Write x and y in terms of λ and put them into the constraint.",
          ],
        });
      }
    },
  }),

  // Three problems solved.
  quick({
    id: "mv.constrained-examples.distance",
    concept: "mv.constrained-examples",
    slot: "lm-examples",
    seconds: 45,
    make(rng) {
      for (;;) {
        const [a, b, n] = signed(rng, pick(rng, PYTHAGOREAN));
        const point = [rng.int(-3, 3), rng.int(-3, 3)];
        const t = pick(rng, [1, 2, 3, 0.5, 1.5] as const) * (rng.int(0, 1) === 1 ? 1 : -1);
        // The line a·x = c lies t·n from the point along the normal.
        const c = a * point[0] + b * point[1] + t * n;
        if (!Number.isInteger(c)) continue;
        const value = Math.abs(t);
        const gap = Math.abs(c - a * point[0] - b * point[1]);
        const wrong = three(value, [
          gap,
          tidyNumber(gap / (n * n)),
          tidyNumber(Math.hypot(...point)),
          tidyNumber(Math.abs(c) / n),
        ]);
        if (!wrong) continue;
        const item = number(
          `How far is the point $(${point.join(", ")})$ from the line $${linearTex(a, b)} = ${c}$?`,
          value,
          {
            check: `abs(${c} - (${a} * ${point[0]} + ${b} * ${point[1]})) / (${a * a + b * b}) ** 0.5`,
            explanation: `The nearest point is reached along the normal (${a}, ${b}), of length ${n}, and the distance is |c − aᵀp|/‖a‖ = ${gap}/${n} = ${value}.`,
            hints: ["The distance is |b − aᵀp|/‖a‖.", `‖(${a}, ${b})‖ = ${n}.`],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.constrained-examples.variance",
    concept: "mv.constrained-examples",
    slot: "lm-examples",
    seconds: 45,
    make(rng) {
      for (;;) {
        const a = rng.int(2, 8);
        const b = nonzero(rng, -3, 3);
        if (Math.abs(b) >= a) continue;
        const largest = rng.int(0, 1) === 1;
        const value = largest ? a + Math.abs(b) : a - Math.abs(b);
        const wrong = three(value, [
          largest ? a - Math.abs(b) : a + Math.abs(b),
          a,
          2 * a,
          a + b === value ? a - b : a + b,
        ]);
        if (!wrong) continue;
        const item = number(
          `Data has covariance matrix $\\Sigma = ${mTex([
            [a, b],
            [b, a],
          ])}$. What is the ${largest ? "greatest" : "least"} variance $u^{\\mathsf T}\\Sigma u$ along a unit vector $u$?`,
          value,
          {
            check: mvpy(`${largest ? "max" : "min"}(eig2([[${a}, ${b}], [${b}, ${a}]]))`),
            explanation: `Lagrange's condition makes u an eigenvector, where the variance is its eigenvalue. Σ's eigenvalues are ${a} ± ${Math.abs(b)}, so the ${largest ? "greatest" : "least"} variance is ${value}.`,
            hints: ["At the best u, Σu = λu and uᵀΣu = λ.", "For rows (a, b) and (b, a) the eigenvalues are a ± b."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.constrained-examples.nearest",
    concept: "mv.constrained-examples",
    slot: "lm-examples",
    seconds: 110,
    make(rng) {
      for (;;) {
        const a = [nonzero(rng, -2, 2), rng.int(-2, 2), nonzero(rng, -2, 2)];
        const p = [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)];
        const t = nonzero(rng, -2, 2);
        const size = a.reduce((sum, v) => sum + v * v, 0);
        const b = a.reduce((sum, v, i) => sum + v * p[i], 0) + t * size;
        const nearest = p.map((v, i) => v + t * a[i]);
        const k = rng.int(0, 2);
        if (nearest[k] === p[k]) continue;
        const plane = `${a[0] === 1 ? "" : a[0] === -1 ? "-" : a[0]}x${a[1] === 0 ? "" : ` ${a[1] < 0 ? "-" : "+"} ${Math.abs(a[1]) === 1 ? "" : Math.abs(a[1])}y`} ${a[2] < 0 ? "-" : "+"} ${Math.abs(a[2]) === 1 ? "" : Math.abs(a[2])}z`;
        // Python solves Lagrange's equations 2(x − p) = λa, aᵀx = b as one linear system.
        const system = [
          [2, 0, 0, -a[0]],
          [0, 2, 0, -a[1]],
          [0, 0, 2, -a[2]],
          [a[0], a[1], a[2], 0],
        ];
        return number(
          `Which point of the plane $${plane} = ${b}$ is nearest $(${p.join(", ")})$? Give its ${["x", "y", "z"][k]} coordinate.`,
          nearest[k],
          {
            check: mvpy(`solve(M(${JSON.stringify(system)}), [${2 * p[0]}, ${2 * p[1]}, ${2 * p[2]}, ${b}])[${k}]`),
            explanation: `Move from p along the normal a = (${a.join(", ")}): x = p + ((b − aᵀp)/‖a‖²)a, and (b − aᵀp)/‖a‖² = ${t * size}/${size} = ${t}. So the nearest point is (${nearest.join(", ")}).`,
            hints: [
              "Lagrange's condition makes x − p a multiple of the normal a.",
              "Find how far along a by putting x = p + ta into the plane's equation.",
            ],
          },
        );
      }
    },
  }),

  // What the multiplier measures.
  quick({
    id: "mv.multiplier-meaning.change",
    concept: "mv.multiplier-meaning",
    slot: "lm-meaning",
    seconds: 35,
    make(rng) {
      for (;;) {
        const lambda = pick(rng, [-4, -2, -1.5, 0.5, 1.5, 2, 3, 5, 8] as const);
        const delta = pick(rng, [0.1, 0.2, 0.5, -0.5, 2, -1] as const);
        const before = rng.int(10, 60);
        const asksValue = rng.int(0, 1) === 1;
        const change = tidyNumber(lambda * delta);
        const value = asksValue ? tidyNumber(before + change) : change;
        const wrong = three(
          value,
          asksValue
            ? [tidyNumber(before - change), tidyNumber(before + lambda), tidyNumber(before + delta)]
            : [lambda, tidyNumber(lambda / delta), -change, tidyNumber(lambda + delta)],
        );
        if (!wrong) continue;
        const item = number(
          asksValue
            ? `At the best point, $\\lambda = ${lambda}$ and the best value is ${before}. Estimate the best value once $c$ changes by ${delta}.`
            : `At the best point, $\\lambda = ${lambda}$. If $c$ changes by ${delta}, about how much does the best value change?`,
          value,
          {
            check: asksValue ? `${before} + ${lambda} * ${delta}` : `${lambda} * ${delta}`,
            explanation: `V′(c) = λ, so the best value changes by about λΔc = ${s(lambda)} × ${s(delta)} = ${s(change)}${asksValue ? `, to ${s(value)}` : ""}.`,
            hints: ["The multiplier is the rate V′(c).", "V(c + Δc) ≈ V(c) + λΔc."],
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "mv.multiplier-meaning.product",
    concept: "mv.multiplier-meaning",
    slot: "lm-meaning",
    seconds: 45,
    make(rng) {
      for (;;) {
        const kind = pick(rng, ["pair", "triple", "squares"] as const);
        const c = kind === "triple" ? 3 * rng.int(1, 8) : rng.int(1, kind === "pair" ? 24 : 16);
        const PROBLEMS = {
          pair: {
            prompt: `The best $xy$ subject to $x + y = c$ is $V(c) = c^2/4$. What is the multiplier at $c = ${c}$?`,
            value: c / 2,
            best: (c * c) / 4,
            slip: c / 4,
            python: "c ** 2 / 4",
            explanation: `λ = V′(c) = c/2 = ${c / 2}. Directly, x = y = ${c / 2} and λ = y = ${c / 2}.`,
          },
          triple: {
            prompt: `The best $xyz$ subject to $x + y + z = c$, with $x, y, z > 0$, is $V(c) = (c/3)^3$. What is the multiplier at $c = ${c}$?`,
            value: (c / 3) ** 2,
            best: (c / 3) ** 3,
            slip: c / 3,
            python: "(c / 3) ** 3",
            explanation: `λ = V′(c) = (c/3)² = ${(c / 3) ** 2}. Directly, x = y = z = ${c / 3} and λ = yz = ${(c / 3) ** 2}.`,
          },
          squares: {
            prompt: `The least $x^2 + y^2$ subject to $x + y = c$ is $V(c) = c^2/2$. What is the multiplier at $c = ${c}$?`,
            value: c,
            best: (c * c) / 2,
            slip: c / 2,
            python: "c ** 2 / 2",
            explanation: `λ = V′(c) = c = ${c}. Directly, x = y = ${c / 2} and 2x = λ gives λ = ${c}.`,
          },
        };
        const problem = PROBLEMS[kind];
        const wrong = three(problem.value, [problem.best, problem.slip, kind === "squares" ? 2 * c : c]);
        if (!wrong) continue;
        const item = number(problem.prompt, problem.value, {
          check: mvpy(`d(lambda c: ${problem.python}, [${c}], 0)`),
          explanation: problem.explanation,
          hints: ["λ = V′(c).", "Differentiate V and put c in."],
        });
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "mv.multiplier-meaning.least-norm",
    concept: "mv.multiplier-meaning",
    slot: "lm-meaning",
    seconds: 110,
    make(rng) {
      for (;;) {
        const [p, q] = [nonzero(rng, -3, 3), nonzero(rng, -3, 3)];
        const c = nonzero(rng, -6, 6);
        const size = p * p + q * q;
        const expected = fracTex(2 * c, size);
        if (expected === "0") continue;
        return expression(
          `Minimise $x^2 + y^2$ subject to $${linearTex(p, q)} = c$. What is the multiplier when $c = ${c}$? Give an exact fraction.`,
          expected,
          {
            check: mvpyq(`d(lambda c: c ** 2 / ${size}, [${c}], 0)`),
            explanation: `(2x, 2y) = λ(${p}, ${q}) gives (x, y) = (λ/2)(${p}, ${q}), and the constraint gives (λ/2) × ${size} = c, so λ = 2c/${size}. As a check, V(c) = c²/${size} and V′(c) = 2c/${size}.`,
            hints: ["Write (x, y) as (λ/2) times the normal.", "Or find V(c), the least value, and differentiate it."],
          },
        );
      }
    },
  }),
];

export const generators = generated(templates);
