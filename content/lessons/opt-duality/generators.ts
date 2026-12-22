import "server-only";
import { quick, retry, short } from "@/content/make";
import { co, nonzero, offered, optpy, pick, plus, q, say, shifted, typed } from "@/content/optimisation";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Constraints and duality, each made afresh from a seed. */
const templates: Generator[] = [
  // The KKT conditions.
  quick({
    id: "opt.kkt.one-limit",
    concept: "opt.kkt",
    slot: "du-kkt",
    seconds: 55,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 5);
        const p = rng.int(-8, 8);
        const below = rng.next() < 0.5;
        // How far the free minimum lies past the limit: positive when the constraint is active.
        const past = rng.next() < 0.8 ? rng.int(1, 6) : -rng.int(1, 6);
        const limit = below ? p - past : p + past;
        const value = past > 0 ? 2 * a * past : 0;
        return offered(
          `Minimise $${co(a)}${shifted("x", p)}^2$ subject to $x ${below ? "\\le" : "\\ge"} ${limit}$. What is the multiplier of the constraint, written as $${below ? `x ${plus(-limit)}` : limit === 0 ? "-x" : `${limit} - x`} \\le 0$?`,
          value,
          past > 0
            ? [-value, a * past, past, 0, a * past * past]
            : [2 * a * past, -2 * a * past, -past, limit, a, a * past * past],
          {
            explanation:
              past > 0
                ? `The free minimum, ${say(p)}, is not allowed, so x* = ${say(limit)}. The slope of f there is ${say(2 * a * (limit - p))}, and stationarity asks the multiplier to balance it: λ = ${value}.`
                : `The free minimum, ${say(p)}, is allowed, so the constraint is idle and its multiplier is 0.`,
            hints: [
              "Where is the minimum without the constraint, and is that allowed?",
              "If the constraint is active, the multiplier balances the slope of f at the limit.",
            ],
            check: optpy(`max(0, ${below ? "-" : ""}grad(lambda x: ${a} * (x - (${p})) ** 2, [${limit}])[0])`),
          },
        );
      }),
  }),
  quick({
    id: "opt.kkt.sum-limit",
    concept: "opt.kkt",
    slot: "du-kkt",
    difficulty: 0.5,
    seconds: 70,
    make: (rng) =>
      retry(() => {
        const [a, b] = [rng.int(-4, 9), rng.int(-4, 9)];
        const over = rng.int(1, 9);
        const c = a + b - over;
        if (a === 0 || b === 0 || a === b) return null;
        return offered(
          `Minimise $${shifted("x", a)}^2 + ${shifted("y", b)}^2$ subject to $x + y \\le ${c}$. What is the multiplier?`,
          over,
          [0, 2 * over, over / 2, -over, a + b, c],
          {
            explanation: `(${say(a)}, ${say(b)}) breaks the limit, so it is active. x = ${say(a)} − λ/2 and y = ${say(b)} − λ/2 add up to ${say(a + b)} − λ = ${say(c)}, so λ = ${over}.`,
            hints: ["Write stationarity for x and for y.", "Add the two up, and use that x + y equals the limit."],
            check: optpy(`round(zero(lambda l: ${c} - (${a} - l / 2 + ${b} - l / 2)), 9)`),
          },
        );
      }),
  }),
  short({
    id: "opt.kkt.nearest-point",
    concept: "opt.kkt",
    slot: "du-kkt",
    seconds: 120,
    make: (rng) =>
      retry(() => {
        const [w1, w2] = pick(rng, [
          [1, 2],
          [2, 1],
          [1, -2],
          [1, 3],
          [3, 1],
          [3, 4],
          [2, -1],
        ] as const);
        const lambda = rng.int(1, 4);
        const [x1, x2] = [rng.int(-5, 5), rng.int(-5, 5)];
        const a = [x1 + lambda * w1, x2 + lambda * w2];
        const b = w1 * x1 + w2 * x2;
        const i = rng.int(0, 1);
        return typed(
          `Minimise $\\frac12\\|x - a\\|^2$ with $a = (${a.join(", ")})$, subject to $${co(w1)}x_1 ${plus(w2).replace(/ 1$/, " ")}x_2 \\le ${b}$. What is the ${["first", "second"][i]} coordinate of the minimiser?`,
          [x1, x2][i],
          {
            explanation: `At a the left side is ${say(w1 * a[0] + w2 * a[1])}, above ${say(b)}, so the constraint is active. x = a − λ(${w1}, ${say(w2)}), and the limit gives λ = ${say(w1 * a[0] + w2 * a[1] - b)}/${w1 * w1 + w2 * w2} = ${lambda}. So x = (${say(x1)}, ${say(x2)}).`,
            hints: [
              "Stationarity says that x is a, moved back along the constraint's normal.",
              "Put that into the constraint, taken as an equality, to find λ.",
            ],
            check: optpy(`solve([[1, 0, ${w1}], [0, 1, ${w2}], [${w1}, ${w2}, 0]], [${a.join(", ")}, ${b}])[${i}]`),
          },
        );
      }),
  }),

  // The dual problem.
  quick({
    id: "opt.duality.dual-value",
    concept: "opt.duality",
    slot: "du-dual",
    difficulty: 0.5,
    seconds: 75,
    make: (rng) =>
      retry(() => {
        const a = pick(rng, [1, 2, 4, 5]);
        const b = rng.int(1, 6);
        const lambda = rng.int(1, 12);
        const value = lambda * b - (lambda * lambda) / (4 * a);
        if (lambda === 2 * a * b) return null;
        return offered(
          `Minimise $${co(a)}x^2$ subject to $${b} - x \\le 0$. What is the dual function's value at $\\lambda = ${lambda}$?`,
          value,
          [
            a * b * b,
            lambda * b,
            lambda * b - (lambda * lambda) / (2 * a),
            lambda * b + (lambda * lambda) / (4 * a),
            lambda * b - lambda * lambda,
            (lambda * lambda) / (4 * a),
          ],
          {
            explanation: `L = ${a === 1 ? "" : a}x² + ${lambda === 1 ? "" : lambda}(${b} − x) is least at x = ${lambda}/${2 * a} = ${say(lambda / (2 * a))}, where it is ${say(value)}. The optimal value is ${a * b * b}, which is no smaller.`,
            hints: [
              "Write L at this price, and minimise it over every x.",
              "Differentiate L in x, find where that is 0, and put it back.",
            ],
            check: optpy(`least(lambda x: ${a} * x * x + ${lambda} * (${b} - x), grid(0, 20, 800))`),
          },
        );
      }),
  }),
  quick({
    id: "opt.duality.shadow-price",
    concept: "opt.duality",
    slot: "du-prices",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const lambda = rng.int(1, 20) / pick(rng, [1, 2, 4]);
        const optimum = rng.int(5, 90);
        const u = pick(rng, [0.01, 0.02, 0.05, 0.1, 0.2]);
        const loosen = rng.next() < 0.6;
        const value = optimum + (loosen ? -1 : 1) * lambda * u;
        return offered(
          `A minimum is ${optimum}, and the constraint $g(x) \\le 0$ has the multiplier ${lambda}. The limit is ${loosen ? "loosened" : "tightened"} to $g(x) \\le ${loosen ? u : -u}$. About what does the minimum become?`,
          value,
          [
            optimum + (loosen ? 1 : -1) * lambda * u,
            optimum + (loosen ? -1 : 1) * lambda,
            optimum + (loosen ? -1 : 1) * u,
            optimum,
            optimum - lambda / u,
          ],
          {
            explanation: `The minimum changes by about −λu = ${say(-lambda * (loosen ? u : -u))}, to ${say(value)}. ${loosen ? "More room can only lower it." : "Less room can only raise it."}`,
            hints: [
              "The multiplier is the worth of a little more room.",
              `Can ${loosen ? "more" : "less"} room make a minimum ${loosen ? "higher" : "lower"}?`,
            ],
            check: optpy(`${optimum} ${loosen ? "-" : "+"} ${q(lambda)} * ${q(u)}`),
          },
        );
      }),
  }),
  short({
    id: "opt.duality.how-far-at-most",
    concept: "opt.duality",
    slot: "du-dual",
    seconds: 110,
    make: (rng) =>
      retry(() => {
        const a = pick(rng, [1, 2, 4]);
        const b = rng.int(1, 5);
        const x = b + pick(rng, [0.5, 1, 1.5, 2]);
        const lambda = nonzero(rng, 1, 4 * a * b - 1);
        const dual = lambda * b - (lambda * lambda) / (4 * a);
        const value = a * x * x - dual;
        return typed(
          `Minimise $${co(a)}x^2$ subject to $${b} - x \\le 0$. Someone offers the feasible point $x = ${x}$ and the price $\\lambda = ${lambda}$. By weak duality, by how much at most does $f(${x})$ exceed the minimum?`,
          value,
          {
            explanation: `The Lagrangian ${a === 1 ? "" : a}x² + ${lambda === 1 ? "" : lambda}(${b} − x) is least at x = ${say(lambda / (2 * a))}, so q(λ) = ${say(dual)}. f(${x}) = ${say(a * x * x)}, and ${say(a * x * x)} − ${dual < 0 ? `(${say(dual)})` : say(dual)} = ${say(value)}.`,
            hints: ["Find q at this price: the least of the Lagrangian over every x.", "The minimum is at least q(λ)."],
            check: optpy(
              `${a} * ${q(x)} ** 2 - least(lambda x: ${a} * x * x + ${lambda} * (${b} - x), grid(0, 25, 1000))`,
            ),
          },
        );
      }),
  }),
];

export const generators = generated(templates);
