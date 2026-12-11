import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import {
  differentiate,
  fractionTex,
  FRACTION,
  gcd,
  MATH,
  polyAt,
  polyPython,
  polyTex,
  signed,
  slopePython,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

/** Python for f'(x) in exact fractions: exact for a polynomial of degree four or less. */
const exactSlope = (f: string, x: number) => slopePython(f, `${FRACTION}(${x})`, `${FRACTION}(1, 1000)`);

const templates: Generator[] = [
  // The tangent as an estimate.
  quick({
    id: "calc.linear-approximation.estimate",
    concept: "calc.linear-approximation",
    slot: "la-estimate",
    seconds: 55,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const n = rng.pick([2, 4, 5, 10]);
        // √4.1 is the lesson's own example.
        const d = n === 2 ? rng.pick([2, 3, -1, -2, -3]) : rng.pick([1, 2, 3, -1, -2, -3]);
        const at = n * n + d / 10;
        const value = n6(n + d / 10 / (2 * n));
        const item = number(`Use the tangent to $\\sqrt{x}$ at ${n * n} to estimate $\\sqrt{${n6(at)}}$.`, value, {
          check: `${MATH}.sqrt(${n * n}) + ${slopePython(`${MATH}.sqrt`, String(n * n))} * (${n6(at)} - ${n * n})`,
          explanation: `√${n * n} = ${n}, and the slope 1/(2√x) is 1/${2 * n} at ${n * n}. The step is ${signed(d / 10)}, so √${n6(at)} ≈ ${n} + ${signed(d / 10)}/${2 * n} = ${value}.`,
          hints: [`What are √${n * n} and the slope of √x there?`, "Add the slope times the step."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [n6(n + d / 10 / n), n6(n + d / 10), n6(n - d / 10 / (2 * n))].map(String)),
        };
      }
      const k = rng.int(2, 12);
      const h = rng.pick([0.01, 0.02, 0.03, 0.05]);
      const value = n6(1 + k * h);
      const item = number(`Use the tangent to $(1 + h)^{${k}}$ at $h = 0$ to estimate $${n6(1 + h)}^{${k}}$.`, value, {
        check: `float(1 + ${slopePython(`lambda t: (1 + t) ** ${k}`, `${FRACTION}(0)`, `${FRACTION}(1, 10 ** 4)`)} * ${FRACTION}(${Math.round(h * 100)}, 100))`,
        explanation: `At h = 0 the value is 1 and the slope ${k}(1 + h)^${k - 1} is ${k}, so the estimate is 1 + ${k} × ${h} = ${value}. The true value is ${n6((1 + h) ** k)}, a little more.`,
        hints: ["What are the value and the slope at h = 0?", `Multiply the slope by ${h}.`],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [n6(1 + h), n6(1 + (k * h) / 2), n6(1 + k * h + h)].map(String)),
      };
    },
  }),
  quick({
    id: "calc.linear-approximation.tangent",
    concept: "calc.linear-approximation",
    slot: "la-estimate",
    seconds: 55,
    make(rng) {
      const coeffs =
        rng.int(0, 1) === 0
          ? [nonZero(rng, -3, 3), rng.int(-6, 6), rng.int(-9, 9)]
          : [rng.pick([1, -1]), 0, rng.int(-5, 5), rng.int(-9, 9)];
      const a = nonZero(rng, -3, 3);
      const m = polyAt(differentiate(coeffs), a);
      const c = polyAt(coeffs, a) - a * m;
      const askSlope = rng.int(0, 2) === 0;
      const value = askSlope ? m : c;
      const item = number(
        `The tangent to $f(x) = ${polyTex(coeffs)}$ at $x = ${a}$ is $y = mx + c$. What is $${askSlope ? "m" : "c"}$?`,
        value,
        {
          check: `(lambda f: float(${askSlope ? exactSlope("f", a) : `f(${a}) - ${exactSlope("f", a)} * ${a}`}))(lambda x: ${polyPython(coeffs)})`,
          explanation: `f(${a}) = ${signed(polyAt(coeffs, a))} and f′(${a}) = ${signed(m)}, so the tangent is y = ${signed(polyAt(coeffs, a))} + ${m < 0 ? `(${signed(m)})` : m}(x − ${a < 0 ? `(${signed(a)})` : a}), which expands to y = ${signed(m)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}. So ${askSlope ? "m" : "c"} = ${signed(value)}.`,
          hints: [`Work out f(${a}) and f′(${a}).`, `Write y = f(${a}) + f′(${a})(x − ${a}) and expand.`],
        },
      );
      const wrong = askSlope
        ? [polyAt(coeffs, a), -m, m * a, c]
        : [polyAt(coeffs, a), -c, polyAt(coeffs, a) + a * m, m];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  short({
    id: "calc.linear-approximation.error",
    concept: "calc.linear-approximation",
    slot: "la-estimate",
    seconds: 80,
    make(rng) {
      const a = rng.int(1, 5);
      const h = rng.pick([0.1, 0.2, 0.5]);
      const cube = rng.int(0, 1) === 0;
      const value = cube ? n6(3 * a * h * h + h ** 3) : n6(h * h);
      const tangent = cube ? `${a ** 3} + ${3 * a * a}h` : `${a * a} + ${2 * a}h`;
      return number(
        `The tangent to $x^${cube ? 3 : 2}$ at ${a} estimates $(${a} + h)^${cube ? 3 : 2} \\approx ${tangent}$. By how much does the estimate fall short when $h = ${h}$?`,
        value,
        {
          check: `round((${a} + ${h}) ** ${cube ? 3 : 2} - (${tangent.replace("h", ` * ${h}`)}), 9)`,
          explanation: cube
            ? `(${a} + h)³ = ${a ** 3} + ${3 * a * a}h + ${3 * a}h² + h³ exactly, so the tangent leaves out ${3 * a}h² + h³, which at h = ${h} is ${value}.`
            : `(${a} + h)² = ${a * a} + ${2 * a}h + h² exactly, so the tangent leaves out h², which at h = ${h} is ${value}.`,
          hints: [`Expand (${a} + h) to the power ${cube ? 3 : 2} exactly.`, "Which terms does the tangent leave out?"],
        },
      );
    },
  }),

  // Newton's method.
  quick({
    id: "calc.linear-approximation.newton-step",
    concept: "calc.newton",
    slot: "la-newton",
    seconds: 55,
    make(rng) {
      const x0 = rng.pick([1, 2, 4, 5]);
      let a = rng.int(2, 30);
      if (a === x0 * x0) a += 1;
      const value = n6((x0 + a / x0) / 2);
      const item = number(`Newton's method for $f(x) = x^2 - ${a}$ starts at $x_0 = ${x0}$. What is $x_1$?`, value, {
        check: `(lambda f: float(${x0} - f(${x0}) / ${exactSlope("f", x0)}))(lambda x: x * x - ${a})`,
        explanation: `f(${x0}) = ${signed(x0 * x0 - a)} and f′(${x0}) = ${2 * x0}, so x₁ = ${x0} − (${signed(x0 * x0 - a)})/${2 * x0} = ${value}. √${a} is ${n6(Math.sqrt(a))}.`,
        hints: [`Work out f(${x0}) and f′(${x0}).`, "x₁ = x₀ − f(x₀)/f′(x₀): watch the signs."],
      });
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [x0 - (x0 * x0 - a), n6((x0 - a / x0) / 2), n6(x0 + (x0 * x0 - a) / (2 * x0))].map(String),
        ),
      };
    },
  }),
  quick({
    id: "calc.newton.quadratic-step",
    concept: "calc.newton",
    slot: "la-newton",
    seconds: 55,
    make(rng) {
      const x0 = rng.int(-3, 4);
      const d = rng.pick([1, 2, 4, 5, -1, -2, -4, -5]);
      const v = nonZero(rng, -9, 9);
      // f(x) = (x − x₀)² + d(x − x₀) + v, so f(x₀) = v and f′(x₀) = d.
      const coeffs = [1, d - 2 * x0, x0 * x0 - d * x0 + v];
      const value = n6(x0 - v / d);
      const item = number(
        `Newton's method for $f(x) = ${polyTex(coeffs)}$ starts at $x_0 = ${x0}$. What is $x_1$?`,
        value,
        {
          check: `(lambda f: float(${x0} - f(${x0}) / ${exactSlope("f", x0)}))(lambda x: ${polyPython(coeffs)})`,
          explanation: `f(${x0}) = ${signed(v)} and f′(${x0}) = ${signed(d)}, so x₁ = ${x0} − (${signed(v)})/(${signed(d)}) = ${signed(value)}.`,
          hints: [`Work out f(${x0}) and f′(${x0}).`, "x₁ = x₀ − f(x₀)/f′(x₀): watch the signs."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [n6(x0 + v / d), n6(x0 - d / v), n6(-v / d)].map(String)) };
    },
  }),
  short({
    id: "calc.linear-approximation.newton-cube",
    concept: "calc.newton",
    slot: "la-newton",
    seconds: 90,
    make(rng) {
      const x0 = rng.int(1, 4);
      let a = rng.int(2, 60);
      if (a === x0 ** 3) a += 1;
      // x1 = x0 − (x0³ − a) / (3 x0²) = (2 x0³ + a) / (3 x0²)
      const top = 2 * x0 ** 3 + a;
      const bottom = 3 * x0 * x0;
      return expression(
        `Newton's method for $f(x) = x^3 - ${a}$ starts at $x_0 = ${x0}$. What is $x_1$, as an exact fraction?`,
        fractionTex(top, bottom),
        {
          check: `(lambda f: ${x0} - f(${FRACTION}(${x0})) / ${exactSlope("f", x0)})(lambda x: x ** 3 - ${a})`,
          explanation: `f(${x0}) = ${signed(x0 ** 3 - a)} and f′(${x0}) = 3 × ${x0}² = ${bottom}, so x₁ = ${x0} − (${signed(x0 ** 3 - a)})/${bottom} = ${top}/${bottom}${gcd(top, bottom) > 1 ? `, which is ${fractionTex(top, bottom).replace(/\\frac\{(\d+)\}\{(\d+)\}/, "$1/$2")} in lowest terms` : ""}.`,
          hints: [`Work out f(${x0}) and f′(${x0}).`, "Put both over the same denominator."],
        },
      );
    },
  }),
];

/** The generators for Linear approximation and Newton's method, ready to serve. */
export const generators = generated(templates);
