import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { fractionTex, fractionText, MATH, other, polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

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

  // Implicit differentiation, and inverse functions.
  quick({
    id: "calc.implicit.circle",
    concept: "calc.implicit",
    slot: "im-implicit",
    seconds: 50,
    make(rng) {
      const [p, q, r] = rng.pick([
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [4, 3, 5],
        [12, 5, 13],
        [8, 6, 10],
        [15, 8, 17],
      ]);
      const x = p * (rng.int(0, 1) === 0 ? 1 : -1);
      const y = q * (rng.int(0, 1) === 0 ? 1 : -1);
      const item = expression(
        `What is the slope of the circle $x^2 + y^2 = ${r * r}$ at the point $(${x}, ${y})$? Give an exact fraction.`,
        fractionTex(-x, y),
        {
          check: `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${y < 0 ? "-" : ""}${MATH}.sqrt(${r * r} - x * x), ${x}, 1e-4)`,
          explanation: `2x + 2y y′ = 0, so y′ = −x/y, which is −(${signed(x)}) / ${y < 0 ? `(${signed(y)})` : y} = ${fractionText(-x, y)} at (${signed(x)}, ${signed(y)}).`,
          hints: ["Differentiate both sides, with y a function of x.", "The derivative of y² is 2y y′."],
        },
      );
      return {
        ...item,
        wrong: mistakes(fractionTex(-x, y), [
          fractionTex(x, y),
          fractionTex(-y, x),
          fractionTex(y, x),
          fractionTex(-x, r),
        ]),
      };
    },
  }),
  quick({
    id: "calc.implicit.inverse",
    concept: "calc.implicit",
    slot: "im-inverse",
    seconds: 55,
    make(rng) {
      const a = rng.int(-2, 2);
      const target = rng.pick([1, 2, 4, 5, 8, 10, 16, 20, 25].filter((t) => t > 3 * a * a));
      const p = target - 3 * a * a;
      const q = rng.int(-5, 5);
      const fa = a ** 3 + p * a + q;
      const value = 1 / target;
      const item = number(`$f(x) = ${polyTex([1, 0, p, q])}$ has an inverse $g$. What is $g'(${fa})$?`, value, {
        check: `1 / (lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${polyPython([1, 0, p, q])}, ${a}, 1e-3)`,
        explanation: `f(${signed(a)}) = ${signed(fa)}, so g(${signed(fa)}) = ${signed(a)}. f′(x) = 3x² + ${p} is ${target} at ${signed(a)}, so g′(${signed(fa)}) = 1/${target} = ${value}.`,
        hints: [
          `Which x has f(x) = ${fa}? Try whole numbers near 0.`,
          "The inverse's slope is the reciprocal of f′ there.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(target), String(1 / (3 * fa * fa + p)), String(-value), String(1 / p)]),
      };
    },
  }),
  short({
    id: "calc.implicit.curve",
    concept: "calc.implicit",
    slot: "im-implicit",
    seconds: 100,
    make(rng) {
      // The curve x y + k y² = c through (a, b): y′ = −y / (x + 2k y).
      let [a, b, k] = [0, 0, 0];
      do {
        a = other(rng, -4, 4, [0]);
        b = other(rng, -4, 4, [0]);
        k = other(rng, -3, 3, [0]);
      } while (a + 2 * k * b === 0);
      const c = a * b + k * b * b;
      const sign = a + 2 * k * b > 0 ? "" : "-";
      const top = -b;
      const bottom = a + 2 * k * b;
      return expression(
        `The curve $xy ${k < 0 ? "-" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}y^2 = ${c}$ passes through $(${a}, ${b})$. What is $\\dfrac{dy}{dx}$ there? Give an exact fraction.`,
        fractionTex(top, bottom),
        {
          check: `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: (-x ${sign === "-" ? "-" : "+"} ${MATH}.sqrt(x * x + ${4 * k * c})) / ${2 * k}, ${a}, 1e-4)`,
          explanation: `Differentiating, y + x y′ + ${2 * k}y y′ = 0, so y′ = −y / (x + ${2 * k}y), which is ${signed(top)} / (${signed(a)} + ${signed(2 * k * b)}) = ${fractionText(top, bottom)} at (${signed(a)}, ${signed(b)}).`,
          hints: [
            "The product rule gives the derivative of xy, and the chain rule that of y².",
            "Gather the terms with y′ and solve.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
