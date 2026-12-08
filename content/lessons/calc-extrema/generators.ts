import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { polyAt, polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

/** A coefficient in front of a letter in plain text: none for 1. */
const times = (c: number) => (c === 1 ? "" : String(c));

const templates: Generator[] = [
  // Maxima and minima.
  quick({
    id: "calc.extrema.vertex",
    concept: "calc.extrema",
    slot: "ex-critical",
    seconds: 55,
    make(rng) {
      const a = rng.pick([1, 2, 3, -1, -2]);
      const h = nonZero(rng, -6, 6);
      const c = rng.int(-9, 9);
      const coeffs = [a, -2 * a * h, c];
      const best = polyAt(coeffs, h);
      const where = rng.int(0, 1) === 0;
      const word = a > 0 ? "least" : "greatest";
      const item = where
        ? number(`At what $x$ is the derivative of $f(x) = ${polyTex(coeffs)}$ equal to 0?`, h, {
            check: `${2 * a * h} / ${2 * a}`,
            explanation: `f′(x) = ${polyText([2 * a, -2 * a * h])}, which is 0 when x = ${signed(h)}.`,
            hints: ["Differentiate term by term.", "Set the derivative equal to 0 and solve."],
          })
        : number(`What is the ${word} value of $f(x) = ${polyTex(coeffs)}$?`, best, {
            check: `(lambda x: ${polyPython(coeffs)})(${h})`,
            explanation: `f′(x) = ${polyText([2 * a, -2 * a * h])} is 0 at x = ${signed(h)}, and as the parabola opens ${a > 0 ? "upwards" : "downwards"} that is its ${a > 0 ? "lowest" : "highest"} point. The ${word} value is f(${signed(h)}) = ${signed(best)}.`,
            hints: ["Find where f′(x) = 0 first.", "Then put that x back into f."],
          });
      const wrong = where ? [-h, 2 * a * h, -2 * a * h, 2 * h] : [h, c, polyAt(coeffs, -h), -best];
      return { ...item, wrong: mistakes(String(where ? h : best), wrong.map(String)) };
    },
  }),
  quick({
    id: "calc.extrema.classify",
    concept: "calc.extrema",
    slot: "ex-test",
    seconds: 60,
    make(rng) {
      const p = rng.int(2, 6);
      const k = rng.pick([1, 2, -1, -2]);
      const q = rng.int(-9, 9);
      const coeffs = [k, 0, -3 * k * p * p, q];
      const max = rng.int(0, 1) === 0;
      // f′(x) = 3k(x − p)(x + p), and f′′(x) = 6kx: with k > 0 the maximum is at −p.
      const value = k > 0 === max ? -p : p;
      const item = number(
        `At which $x$ does $f(x) = ${polyTex(coeffs)}$ have its local ${max ? "maximum" : "minimum"}?`,
        value,
        {
          check: `(lambda k, p: ${max ? "-p if k > 0 else p" : "p if k > 0 else -p"})(${k}, ${p})`,
          explanation: `f′(x) = ${polyText([3 * k, 0, -3 * k * p * p])} = ${3 * k === 1 ? "" : 3 * k === -1 ? "−" : signed(3 * k)}(x − ${p})(x + ${p}), which is 0 at x = ±${p}. f′′(x) = ${signed(6 * k)}x, so f′′(${signed(value)}) = ${signed(6 * k * value)}, ${max ? "negative: a maximum" : "positive: a minimum"}.`,
          hints: ["Find the two points where f′(x) = 0.", "Use the sign of f′′ at each to tell them apart."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [-value, 0, p * p, -p * p, q].map(String)) };
    },
  }),
  short({
    id: "calc.extrema.interval",
    concept: "calc.extrema",
    slot: "ex-interval",
    seconds: 100,
    make(rng) {
      const p = rng.int(1, 4);
      const coeffs = [1, 0, -3 * p * p, rng.int(-5, 5)];
      const lo = rng.int(-2 * p, 0);
      const hi = rng.int(1, 2 * p + 1);
      const greatest = rng.int(0, 1) === 0;
      const inside = [-p, p].filter((x) => x > lo && x < hi);
      const candidates = [lo, ...inside, hi];
      const values = candidates.map((x) => polyAt(coeffs, x));
      const value = greatest ? Math.max(...values) : Math.min(...values);
      const ats = candidates.filter((_, i) => values[i] === value);
      const fx = polyPython(coeffs);
      return number(
        `What is the ${greatest ? "greatest" : "least"} value of $f(x) = ${polyTex(coeffs)}$ on the interval $[${lo}, ${hi}]$?`,
        value,
        {
          check: `${greatest ? "max" : "min"}((lambda x: ${fx})(x) for x in [${candidates.join(", ")}])`,
          explanation: `f′(x) = 3x² − ${3 * p * p} is 0 at x = ±${p}${inside.length === 0 ? ", neither of them inside the interval" : inside.length === 1 ? `, and only ${signed(inside[0])} is inside the interval` : ", both inside the interval"}. The candidates are ${candidates.map((x, i) => `f(${signed(x)}) = ${signed(values[i])}`).join(", ")}, so the ${greatest ? "greatest" : "least"} is ${signed(value)}, at x = ${ats.map(signed).join(" and at x = ")}.`,
          hints: ["Find the critical points inside the interval.", "Compare f at those points and at the two ends."],
        },
      );
    },
  }),

  // Gradient descent.
  quick({
    id: "calc.gradient-descent.step",
    concept: "calc.gradient-descent",
    slot: "gd-step",
    seconds: 55,
    make(rng) {
      const a = rng.pick([1, 2, 3]);
      const m = rng.int(-4, 4);
      const x0 = m + nonZero(rng, -5, 5);
      const rate = rng.pick([0.1, 0.05, 0.2, 0.25]);
      const coeffs = [a, -2 * a * m, a * m * m];
      const slope = 2 * a * (x0 - m);
      const value = n6(x0 - rate * slope);
      const item = number(
        `Gradient descent on $f(x) = ${polyTex(coeffs)}$ starts at $x_0 = ${x0}$ with learning rate $\\eta = ${rate}$. What is $x_1$?`,
        value,
        {
          check: `${x0} - ${rate} * (${2 * a} * ${x0} - ${2 * a * m})`,
          explanation: `f′(x) = ${polyText([2 * a, -2 * a * m])}, so f′(${signed(x0)}) = ${signed(slope)} and x₁ = ${signed(x0)} − ${rate} × ${slope < 0 ? `(${signed(slope)})` : slope} = ${signed(value)}.`,
          hints: ["Work out the slope at x₀.", "x₁ = x₀ − η f′(x₀)."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [n6(x0 + rate * slope), n6(x0 - rate), n6(x0 - slope), m].map(String)),
      };
    },
  }),
  quick({
    id: "calc.gradient-descent.rate",
    concept: "calc.gradient-descent",
    slot: "gd-rate",
    seconds: 55,
    make(rng) {
      const a = rng.pick([2, 4, 5, 10, 0.5, 0.25]);
      const kind = rng.pick(["factor", "largest", "one"] as const);
      const f = `f(x) = ${a === 0.5 ? "\\frac{1}{2}" : a === 0.25 ? "\\frac{1}{4}" : a}x^2`;
      if (kind === "factor") {
        const rate = rng.pick([0.01, 0.05, 0.1, 0.2]);
        const value = n6(1 - 2 * a * rate);
        const item = number(
          `On $${f}$, each step of gradient descent with $\\eta = ${rate}$ multiplies $x$ by the same number. What is it?`,
          value,
          {
            check: `1 - 2 * ${a} * ${rate}`,
            explanation: `f′(x) = ${times(2 * a)}x, so a step gives x − ${rate} × ${times(2 * a)}x = (1 − ${n6(2 * a * rate)})x = ${value < 0 ? `(${signed(value)})` : value}x.`,
            hints: ["Write f′(x) first.", "x − η f′(x) = (1 − η × something)x."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [n6(1 - a * rate), n6(2 * a * rate), n6(1 + 2 * a * rate)].map(String)),
        };
      }
      const value = n6(kind === "largest" ? 1 / a : 1 / (2 * a));
      const item = number(
        kind === "largest"
          ? `Gradient descent on $${f}$ closes in on the minimum from every start exactly when $0 < \\eta < c$. What is $c$?`
          : `Which learning rate $\\eta$ takes gradient descent on $${f}$ to the minimum in one step, from any start?`,
        value,
        {
          check: kind === "largest" ? `1 / ${a}` : `1 / (2 * ${a})`,
          explanation:
            kind === "largest"
              ? `Each step multiplies x by 1 − ${times(2 * a)}η, which must lie strictly between −1 and 1. That needs 0 < ${times(2 * a)}η < 2, so η < ${value}, which is 1/a for a = ${a}.`
              : `A step multiplies x by 1 − ${times(2 * a)}η, and landing on 0 at once needs that to be 0: η = 1/${2 * a} = ${value}.`,
          hints: [
            "What does one step multiply x by?",
            kind === "largest" ? "That number must be between −1 and 1." : "Make that number 0.",
          ],
        },
      );
      const other = n6(kind === "largest" ? 1 / (2 * a) : 1 / a);
      return { ...item, wrong: mistakes(String(value), [other, n6(2 / a), a, 2 * a].map(String)) };
    },
  }),
  short({
    id: "calc.gradient-descent.steps",
    concept: "calc.gradient-descent",
    slot: "gd-rate",
    seconds: 100,
    make(rng) {
      const a = rng.pick([1, 2, 5]);
      const factor = rng.pick([0.5, 0.8, 0.9, -0.5, -0.8, 0.2]);
      const rate = n6((1 - factor) / (2 * a));
      const x0 = rng.pick([1, 2, 4, 10]);
      const tol = rng.pick([0.01, 0.001]);
      const r = 1 - 2 * a * rate;
      let n = 0;
      while (Math.abs(x0 * r ** n) >= tol) n++;
      return number(
        `Gradient descent on $f(x) = ${a === 1 ? "" : a}x^2$ with $\\eta = ${rate}$ starts at $x_0 = ${x0}$. After how many steps is $|x|$ first below $${tol}$?`,
        n,
        {
          check: `next(n for n in range(1000) if abs(${x0} * (1 - 2 * ${a} * ${rate}) ** n) < ${tol})`,
          explanation: `Each step multiplies x by 1 − 2 × ${a} × ${rate} = ${signed(factor)}, so after n steps |x| = ${x0} × ${Math.abs(factor)}ⁿ. That is ${n6(Math.abs(x0 * factor ** (n - 1)))} after ${n - 1} steps, not yet below ${tol}, and ${n6(Math.abs(x0 * factor ** n))} after ${n}.`,
          hints: [
            "Find the factor each step multiplies x by.",
            "Find the first power of it that brings |x| below the target.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
