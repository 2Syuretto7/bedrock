import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A fraction in lowest terms as the checker writes it: a whole number, or \frac with any minus sign in front. */
function fractionTex(p: number, q: number): string {
  const g = gcd(p, q) * Math.sign(q);
  const [n, d] = [p / g, q / g];
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

const templates: Generator[] = [
  // The chain rule.
  quick({
    id: "calc.chain-rule.power",
    concept: "calc.chain-rule",
    slot: "cr-chain",
    seconds: 50,
    make(rng) {
      const a = rng.pick([2, 3, 4, 5, -2, -3]);
      const b = nonZero(rng, -5, 5);
      const n = rng.int(3, 7);
      const inner = polyTex([a, b]);
      const power = (k: number) => (k === 1 ? `(${inner})` : `(${inner})^{${k}}`);
      const right = `${n * a}${power(n - 1)}`;
      const item = expression(`Differentiate $${power(n)}$.`, right, {
        check: `${n * a} * (${polyPython([a, b])}) ** ${n - 1}`,
        explanation: `The outer power ${n} gives ${n}u^${n - 1} at u = ${polyText([a, b])}, and the inner function has derivative ${signed(a)}: ${n} × ${signed(a)} = ${signed(n * a)} times (${polyText([a, b])}) to the power ${n - 1}.`,
        hints: ["What is the inner function, and its derivative?", "Multiply the outer derivative by the inner one."],
      });
      return { ...item, wrong: mistakes(right, [`${n}${power(n - 1)}`, `${n * a}${power(n)}`, `${a}${power(n - 1)}`]) };
    },
  }),
  quick({
    id: "calc.chain-rule.value",
    concept: "calc.chain-rule",
    slot: "cr-chain",
    seconds: 60,
    make(rng) {
      const c = rng.int(1, 4);
      const n = rng.int(2, 4);
      const t = nonZero(rng, -2, 2);
      const inner = t * t + c;
      const value = n * inner ** (n - 1) * 2 * t;
      const item = number(`$f(x) = (x^2 + ${c})^{${n}}$. What is $f'(${t})$?`, value, {
        check: `(lambda x: ${n} * (x * x + ${c}) ** ${n - 1} * 2 * x)(${t})`,
        explanation: `By the chain rule f′(x) = ${n}(x² + ${c})^${n - 1} · 2x. At ${signed(t)}, x² + ${c} = ${inner}, so f′(${signed(t)}) = ${n} × ${inner}^${n - 1} × ${signed(2 * t)} = ${signed(value)}.`,
        hints: ["The inner function is x² + " + c + ".", `Work out the inner value at ${signed(t)} first.`],
      });
      const wrong = [n * inner ** (n - 1), 2 * t * n * inner ** n, n * (2 * t) ** (n - 1), value / 2];
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  short({
    id: "calc.chain-rule.expression",
    concept: "calc.chain-rule",
    slot: "cr-inverse",
    seconds: 80,
    make(rng) {
      const kind = rng.pick(["exp", "sin", "log", "root"] as const);
      if (kind === "exp") {
        // A negative power keeps the values small where the check compares them, as in a bell curve.
        const p = rng.pick([-1, -2, -3]);
        const lead = p === -1 ? "-" : String(p);
        return expression(`Differentiate $e^{${lead}x^2}$.`, `${2 * p}xe^{${lead}x^2}`, {
          check: `${2 * p} * x * ${MATH}.exp(${p} * x ** 2)`,
          explanation: `The outer function eᵘ is its own derivative, and the inner ${p === -1 ? "−" : signed(p)}x² has derivative ${signed(2 * p)}x: ${signed(2 * p)}x times the original.`,
          hints: ["What is the inner function?", "eᵘ has derivative eᵘ."],
        });
      }
      if (kind === "sin") {
        const a = rng.pick([2, 3, 4, 5, -2, -3]);
        const b = nonZero(rng, -6, 6);
        const inner = polyTex([a, b]);
        return expression(`Differentiate $\\sin(${inner})$.`, `${a}\\cos(${inner})`, {
          check: `${a} * ${MATH}.cos(${polyPython([a, b])})`,
          explanation: `The outer derivative is cos, taken at ${polyText([a, b])}, and the inner derivative is ${signed(a)}: ${signed(a)} cos(${polyText([a, b])}).`,
          hints: ["The derivative of sin is cos.", "Multiply by the derivative of the inside."],
        });
      }
      const c = rng.int(1, 9);
      if (kind === "log")
        return expression(`Differentiate $\\ln(x^2 + ${c})$.`, `\\frac{2x}{x^2+${c}}`, {
          check: `2 * x / (x ** 2 + ${c})`,
          explanation: `The derivative of ln u is 1/u, at u = x² + ${c}, times the inner derivative 2x: 2x / (x² + ${c}).`,
          hints: ["The derivative of ln u is 1/u.", `What is the derivative of x² + ${c}?`],
        });
      return expression(`Differentiate $\\sqrt{x^2 + ${c}}$.`, `\\frac{x}{\\sqrt{x^2+${c}}}`, {
        check: `x / (x ** 2 + ${c}) ** 0.5`,
        explanation: `√u = u^(1/2) has derivative 1/(2√u), at u = x² + ${c}, times the inner derivative 2x: 2x / (2√(x² + ${c})) = x / √(x² + ${c}).`,
        hints: ["Write the square root as a power ½.", "Multiply by the derivative of x² + " + c + "."],
      });
    },
  }),

  // Linear approximation and Newton's method.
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
          check: `${n} + (${n6(at)} - ${n * n}) / (2 * ${n})`,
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
        check: `1 + ${k} * ${h}`,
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
    id: "calc.linear-approximation.newton-step",
    concept: "calc.linear-approximation",
    slot: "la-newton",
    seconds: 55,
    make(rng) {
      const x0 = rng.pick([1, 2, 4, 5]);
      let a = rng.int(2, 30);
      if (a === x0 * x0) a += 1;
      const value = n6((x0 + a / x0) / 2);
      const item = number(`Newton's method for $f(x) = x^2 - ${a}$ starts at $x_0 = ${x0}$. What is $x_1$?`, value, {
        check: `${x0} - (${x0} ** 2 - ${a}) / (2 * ${x0})`,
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
  short({
    id: "calc.linear-approximation.newton-cube",
    concept: "calc.linear-approximation",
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
          check: `__import__('fractions').Fraction(${top}, ${bottom})`,
          explanation: `f(${x0}) = ${signed(x0 ** 3 - a)} and f′(${x0}) = 3 × ${x0}² = ${bottom}, so x₁ = ${x0} − (${signed(x0 ** 3 - a)})/${bottom} = ${top}/${bottom}${gcd(top, bottom) > 1 ? `, which is ${fractionTex(top, bottom).replace(/\\frac\{(\d+)\}\{(\d+)\}/, "$1/$2")} in lowest terms` : ""}.`,
          hints: [`Work out f(${x0}) and f′(${x0}).`, "Put both over the same denominator."],
        },
      );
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
];

export const generators = generated(templates);
