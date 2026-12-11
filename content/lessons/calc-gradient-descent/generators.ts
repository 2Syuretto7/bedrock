import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { bendPython, FRACTION, polyPython, polyTex, polyText, signed, slopePython } from "@/content/calculus";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

/** A coefficient in front of a letter in plain text: none for 1. */
const times = (c: number) => (c === 1 ? "" : String(c));

/** A number as it reads in a product: −3 in brackets, 3 bare. */
const bracketed = (n: number) => (n < 0 ? `(${signed(n)})` : String(n));

/** Python for x after n steps of gradient descent from x0 with rate eta, the slope worked out by a five-point difference. */
const descend = (f: string, x0: string, eta: string, n: number) =>
  `__import__('functools').reduce(lambda x, _: x - ${eta} * ${slopePython(f, "x")}, range(${n}), ${x0})`;

const templates: Generator[] = [
  // Walking downhill.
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
          check: descend(`lambda x: ${polyPython(coeffs)}`, String(x0), String(rate), 1),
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
    id: "calc.gradient-descent.two-steps",
    concept: "calc.gradient-descent",
    slot: "gd-step",
    seconds: 60,
    make(rng) {
      const a = rng.pick([1, 2]);
      const m = rng.int(-3, 3);
      const d = nonZero(rng, -5, 5);
      const rate = rng.pick([0.1, 0.2, 0.25]);
      const factor = 1 - 2 * a * rate;
      const x0 = m + d;
      const coeffs = [a, -2 * a * m, a * m * m];
      const value = n6(m + factor * factor * d);
      const x1 = n6(m + factor * d);
      const item = number(
        `Gradient descent on $f(x) = ${polyTex(coeffs)}$ starts at $x_0 = ${x0}$ with $\\eta = ${rate}$. What is $x_2$?`,
        value,
        {
          check: descend(`lambda x: ${polyPython(coeffs)}`, String(x0), String(rate), 2),
          explanation: `f′(x) = ${polyText([2 * a, -2 * a * m])}. The first step gives x₁ = ${signed(x0)} − ${rate} × ${bracketed(2 * a * d)} = ${signed(x1)}, and the second x₂ = ${signed(x1)} − ${rate} × ${bracketed(n6(2 * a * (x1 - m)))} = ${signed(value)}: each step multiplies the distance to the minimum at ${signed(m)} by ${factor}.`,
          hints: ["Take one step, then another from where it lands.", "x_{n+1} = x_n − η f′(x_n)."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [x1, n6(x0 - 2 * rate * 2 * a * d), m, n6(m - factor * factor * d)].map(String)),
      };
    },
  }),

  // How long a step may be.
  quick({
    id: "calc.gradient-descent.rate",
    concept: "calc.gd-convergence",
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
            check: `${descend(`lambda x: ${a} * x * x`, "1.0", String(rate), 1)} / 1.0`,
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
          check:
            kind === "largest"
              ? `(lambda shrinks: __import__('functools').reduce(lambda ab, _: ((ab[0] + ab[1]) / 2, ab[1]) if shrinks((ab[0] + ab[1]) / 2) else (ab[0], (ab[0] + ab[1]) / 2), range(60), (0.0, 10.0))[0])(lambda eta: abs(${descend(`lambda x: ${a} * x * x`, "1.0", "eta", 1)}) < 1)`
              : `(lambda x1: -x1(0.0) / (x1(1.0) - x1(0.0)))(lambda eta: ${descend(`lambda x: ${a} * x * x`, "1.0", "eta", 1)})`,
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
  quick({
    id: "calc.gd-convergence.curvature",
    concept: "calc.gd-convergence",
    slot: "gd-rate",
    seconds: 60,
    make(rng) {
      const q = rng.pick([1, 2, 4, 5, 8, 10]);
      const p = nonZero(rng, -3, 3);
      const m = rng.int(-3, 3);
      const c = rng.int(-5, 5);
      // f(x) = q(x − m)² + p(x − m)³ + c, with f′(m) = 0 and f′′(m) = 2q > 0.
      const coeffs = [p, -3 * p * m + q, 3 * p * m * m - 2 * q * m, -p * m ** 3 + q * m * m + c];
      const value = n6(1 / q);
      const second = [6 * p, -6 * p * m + 2 * q];
      const item = number(
        `$f(x) = ${polyTex(coeffs)}$ has a local minimum at $x = ${m}$. Near it, gradient descent closes in when $\\eta < \\frac{2}{f''(${m})}$. What is that bound?`,
        value,
        {
          check: `float(2 / ${bendPython(`lambda x: ${polyPython(coeffs)}`, `${FRACTION}(${m})`)})`,
          explanation: `f′′(x) = ${polyText(second)}, so f′′(${signed(m)}) = ${2 * q} and the bound is 2/${2 * q} = ${value}.`,
          hints: [`Differentiate twice and put in x = ${m}.`, "Divide 2 by it."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n6(2 / q), n6(1 / (2 * q)), q, 2 * q].map(String)) };
    },
  }),
  short({
    id: "calc.gradient-descent.steps",
    concept: "calc.gd-convergence",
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

/** The generators for Gradient descent, ready to serve. */
export const generators = generated(templates);
