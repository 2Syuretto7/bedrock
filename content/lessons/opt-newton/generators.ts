import "server-only";
import { quick, retry, short } from "@/content/make";
import { nonzero, offered, optpy, pick, q, say, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Newton's method and its relatives, each made afresh from a seed. */
const templates: Generator[] = [
  // Newton's method.
  quick({
    id: "opt.newton.one-variable",
    concept: "opt.newton",
    slot: "nw-newton",
    difficulty: -0.5,
    seconds: 45,
    make: (rng) =>
      retry(() => {
        const [x, g, h] = [rng.int(-9, 9), nonzero(rng, -24, 24), pick(rng, [2, 3, 4, 5, 6, 8, 10])];
        const value = x - g / h;
        return offered(
          `At $x = ${x}$, $f'(x) = ${g}$ and $f''(x) = ${h}$. Where does a Newton step for minimising $f$ go?`,
          value,
          [x + g / h, x - h / g, x - g, -g / h, x - g * h],
          {
            explanation: `The step is −f′/f″ = ${say(-g)}/${h} = ${say(-g / h)}, so it goes to ${say(value)}.`,
            hints: ["Divide the slope by the curvature.", "Move against the slope."],
            check: optpy(`newton(lambda x: ${g} * (x - (${x})) + F(${h}, 2) * (x - (${x})) ** 2, [${x}])[0]`),
          },
        );
      }),
  }),
  quick({
    id: "opt.newton.squared-error",
    concept: "opt.newton",
    slot: "nw-newton",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const mu = pick(rng, [0.5, 1, 2, 4, 5]);
        const M = pick(rng, [1, 2, 3, 4, 6, 8, 10, 12, 20]);
        const e = pick(rng, [0.01, 0.02, 0.05, 0.1, 0.2]);
        const c = M / (2 * mu);
        if (c * e > 0.5) return null;
        return offered(
          `Near its minimiser a function's Hessian has eigenvalues of at least $\\mu = ${mu}$ and changes at a rate of at most $M = ${M}$. The error is ${e}. What does the theorem bound it by after one Newton step?`,
          c * e * e,
          [c * e, 2 * c * e * e, e * e, (M * e * e) / 2, (e * e) / c, 2 * mu * M * e * e],
          {
            explanation: `M/(2μ) = ${say(c)}, and ${say(c)} × ${e}² = ${say(c * e * e, 6)}.`,
            hints: ["The bound is M/(2μ) times the squared error.", "Square the error first."],
            check: optpy(`F(${M}) / (2 * ${q(mu)}) * ${q(e)} ** 2`),
          },
          6,
        );
      }),
  }),
  short({
    id: "opt.newton.two-variables",
    concept: "opt.newton",
    slot: "nw-newton",
    seconds: 115,
    make: (rng) =>
      retry(() => {
        const [a, c] = [rng.int(1, 5), rng.int(1, 5)];
        const b = nonzero(rng, -2, 2);
        const [p1, p2] = [nonzero(rng, -4, 4), nonzero(rng, -4, 4)];
        const at = [rng.int(-5, 5), rng.int(-5, 5)];
        if (a * c - b * b <= 0) return null;
        const g = [-(a * p1 + b * p2), -(b * p1 + c * p2)];
        const i = rng.int(0, 1);
        const value = at[i] + [p1, p2][i];
        if (g[0] === 0 && g[1] === 0) return null;
        return typed(
          `At $x = (${at.join(", ")})$, $\\nabla f(x) = (${g.join(", ")})$ and $H(x) = \\begin{pmatrix} ${a} & ${b} \\\\ ${b} & ${c} \\end{pmatrix}$. What is the ${["first", "second"][i]} coordinate of the point after one Newton step?`,
          value,
          {
            explanation: `Solving H p = −∇f gives p = (${say(p1)}, ${say(p2)}), so the point is (${say(at[0] + p1)}, ${say(at[1] + p2)}).`,
            hints: ["Write H p = −∇f as two equations.", "Add the step to the point you are at."],
            check: optpy(`${at[i]} - solve([[${a}, ${b}], [${b}, ${c}]], [${g.join(", ")}])[${i}]`),
          },
        );
      }),
  }),

  // Backtracking line search.
  quick({
    id: "opt.line-search.threshold",
    concept: "opt.line-search",
    slot: "nw-line",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const f = rng.int(2, 40);
        const slope = -rng.int(2, 30);
        const c = pick(rng, [0.1, 0.2, 0.25, 0.3]);
        const t = pick(rng, [1, 0.5, 0.25]);
        return offered(
          `$f(x) = ${f}$ and $\\nabla f(x)^{\\mathsf T}p = ${slope}$. With $c = ${c}$, what is the largest $f(x + tp)$ that the Armijo condition accepts at $t = ${t}$?`,
          f + c * t * slope,
          [f + t * slope, f - c * t * slope, f + c * slope, f + (c * slope) / t, f, f + (1 - c) * t * slope],
          {
            explanation: `${f} + ${c} × ${t} × (${say(slope)}) = ${say(f + c * t * slope)}.`,
            hints: [
              "The condition allows f(x) plus c times t times the slope along p.",
              "The slope along p is negative.",
            ],
            check: optpy(`${f} + ${q(c)} * ${q(t)} * ${slope}`),
          },
        );
      }),
  }),
  quick({
    id: "opt.line-search.accepted",
    concept: "opt.line-search",
    slot: "nw-line",
    difficulty: -0.5,
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const rho = pick(rng, [0.5, 0.5, 0.2, 0.1]);
        const limit = rng.int(2, 95) / 100;
        let t = 1;
        while (t > limit + 1e-12) t *= rho;
        const name = { 0.5: "halves", 0.2: "multiplies by 0.2", 0.1: "multiplies by 0.1" }[rho];
        return offered(
          `Backtracking starts at $t = 1$ and ${name} each time. The Armijo condition holds exactly when $t \\le ${limit}$. Which $t$ is accepted?`,
          t,
          [limit, t / rho, t * rho, rho * limit, rho],
          {
            explanation: `It tries 1, ${say(rho)}, ${say(rho * rho)} and so on, and stops at ${say(t, 6)}, the first that is at most ${limit}.`,
            hints: ["List the values it tries.", "It stops at the first that passes, not at the best."],
            check: optpy(`next(${q(rho)} ** k for k in range(40) if ${q(rho)} ** k <= ${q(limit)})`),
          },
          6,
        );
      }),
  }),
  short({
    id: "opt.line-search.on-a-parabola",
    concept: "opt.line-search",
    slot: "nw-line",
    difficulty: 1,
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const a = rng.int(2, 12);
        const x = nonzero(rng, -4, 4);
        const c = pick(rng, [0.1, 0.2, 0.25]);
        const limit = (1 - c) / a;
        let t = 1;
        while (t > limit) t /= 2;
        if (Math.abs(t - limit) < 1e-9 || Math.abs(2 * t - limit) < 1e-9) return null;
        return typed(
          `Minimise $f(x) = ${a}x^2$ from $x = ${x}$ along $p = -f'(x)$, backtracking from $t = 1$ by halving, with $c = ${c}$. Which $t$ is accepted?`,
          t,
          {
            explanation: `The new point is x(1 − ${2 * a}t), and the slope along p is −${4 * a * a}x². The condition becomes (1 − ${2 * a}t)² ≤ 1 − ${say(4 * a * c)}t, which holds when t ≤ (1 − ${c})/${a} ≈ ${say(limit)}. Halving from 1 first gets there at ${say(t, 6)}.`,
            hints: [
              "Write the condition for this f and divide it by f(x).",
              "Solve it for t, then halve from 1 until t is small enough.",
            ],
            check: optpy(
              `next(t for t in (F(1, 2) ** k for k in range(40)) if ${a} * (${x} - t * ${2 * a * x}) ** 2 <= ${a * x * x} - ${q(c)} * t * ${(2 * a * x) ** 2})`,
            ),
          },
          6,
        );
      }),
  }),

  // BFGS and L-BFGS.
  quick({
    id: "opt.quasi-newton.secant-curvature",
    concept: "opt.quasi-newton",
    slot: "nw-quasi",
    difficulty: -0.5,
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const [x0, s, B] = [rng.int(-6, 6), pick(rng, [-4, -2, -1, 1, 2, 4, 5]), rng.int(1, 9)];
        const g0 = rng.int(-20, 20);
        const [x1, g1] = [x0 + s, g0 + B * s];
        const inverse = rng.next() < 0.5 && [1, 2, 4, 5, 8].includes(B);
        const value = inverse ? 1 / B : B;
        return offered(
          `In one variable, a step went from $x = ${x0}$ to $x = ${x1}$, and $f'$ went from $${g0}$ to $${g1}$. ${inverse ? "What does BFGS set $C$, its stand-in for $1/f''$, to?" : "What curvature does the secant condition read off?"}`,
          value,
          [1 / value, B * s, -value, value * 2, (g1 + g0) / s, s],
          {
            explanation: `s = ${say(s)} and y = ${say(B * s)}, so ${inverse ? `C = s/y = ${say(value)}` : `the curvature is y/s = ${B}`}.`,
            hints: [
              "Work out the step s and the change y in the slope.",
              inverse ? "C y must equal s." : "Curvature is the change in slope for each unit of x.",
            ],
            check: optpy(inverse ? `F(${x1} - (${x0}), ${g1} - (${g0}))` : `F(${g1} - (${g0}), ${x1} - (${x0}))`),
          },
        );
      }),
  }),
  quick({
    id: "opt.quasi-newton.memory",
    concept: "opt.quasi-newton",
    slot: "nw-quasi",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const m = pick(rng, [5, 6, 8, 10, 12, 15, 20]);
        const n = rng.int(2, 60);
        return offered(
          `L-BFGS runs on ${n} million variables and keeps the last ${m} pairs $(s, y)$. How many million numbers do the pairs take?`,
          2 * m * n,
          [m * n, m * m * n, 2 * n, (n * (n + 1)) / 2, 4 * m * n, n * n],
          {
            explanation: `Each pair is two vectors of ${n} million numbers, so ${m} pairs take 2 × ${m} × ${n} = ${2 * m * n} million.`,
            hints: ["How long is each vector?", "How many vectors do the pairs hold?"],
            check: optpy(`sum(${n} + ${n} for _ in range(${m}))`),
          },
        );
      }),
  }),
  short({
    id: "opt.quasi-newton.secant-step",
    concept: "opt.quasi-newton",
    slot: "nw-quasi",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const x0 = rng.int(-6, 6);
        const s = nonzero(rng, -5, 5);
        const [g0, g1] = [nonzero(rng, -12, 12), nonzero(rng, -12, 12)];
        const x1 = x0 + s;
        const C = s / (g1 - g0);
        if (g1 === g0 || C <= 0) return null;
        return typed(
          `Minimising a function of one variable, a step went from $x = ${x0}$, where $f' = ${g0}$, to $x = ${x1}$, where $f' = ${g1}$. Where does the next quasi-Newton step go, with $t = 1$?`,
          x1 - C * g1,
          {
            explanation: `s = ${say(s)} and y = ${say(g1 - g0)}, so C = ${say(C)}. The step is −${say(C)} × ${g1 < 0 ? `(${say(g1)})` : g1} = ${say(-C * g1)}, to ${say(x1 - C * g1)}.`,
            hints: ["Work out s and y, then C = s/y.", "Step by −C times the latest slope."],
            check: optpy(`${x1} - F(${x1} - (${x0}), ${g1} - (${g0})) * (${g1})`),
          },
          3,
        );
      }),
  }),
];

export const generators = generated(templates);
