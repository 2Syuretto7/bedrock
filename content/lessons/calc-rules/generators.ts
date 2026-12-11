import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import {
  differentiate,
  fractionTex,
  gcd,
  MATH,
  other,
  polyAt,
  polyPython,
  polyTex,
  polyText,
  signed,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const templates: Generator[] = [
  // Powers, sums and multiples.
  quick({
    id: "calc.derivative-rules.polynomial",
    concept: "calc.derivative-rules",
    slot: "dr-power",
    seconds: 50,
    make(rng) {
      const degree = rng.int(3, 4);
      const coeffs = [
        nonZero(rng, -6, 6),
        ...Array.from({ length: degree - 1 }, () => rng.int(-9, 9)),
        nonZero(rng, -9, 9),
      ];
      const right = differentiate(coeffs);
      const item = expression(`Differentiate $${polyTex(coeffs)}$.`, polyTex(right), {
        check: polyPython(right),
        explanation: `Term by term with the power rule, each c xⁿ becoming n c xⁿ⁻¹ and the constant ${signed(coeffs[coeffs.length - 1])} giving 0: ${polyText(right)}.`,
        hints: ["Each xⁿ becomes n xⁿ⁻¹.", "What is the slope of a constant?"],
      });
      const top = coeffs.length - 1;
      const keptPower = [...coeffs.slice(0, -1).map((c, i) => c * (top - i)), 0];
      const notTimes = coeffs.slice(0, -1);
      const keptConstant = [...right.slice(0, -1), right[right.length - 1] + coeffs[coeffs.length - 1]];
      return {
        ...item,
        wrong: mistakes(polyTex(right), [polyTex(keptPower), polyTex(notTimes), polyTex(keptConstant)]),
      };
    },
  }),
  quick({
    id: "calc.derivative-rules.powers",
    concept: "calc.derivative-rules",
    slot: "dr-power",
    seconds: 55,
    make(rng) {
      const shape = rng.pick(["over", "root", "over-square"] as const);
      const c = rng.pick([2, 3, 4, 6, 8, 12]);
      if (shape === "root") {
        // c√x at a perfect square a: c / (2√a).
        const r = rng.pick([1, 2, 4, 5]);
        const a = r * r;
        const value = c / (2 * r);
        const item = number(`$f(x) = ${c}\\sqrt{x}$. What is $f'(${a})$?`, value, {
          check: `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${c} * __import__('math').sqrt(x), ${a}, 1e-3)`,
          explanation: `${c}√x = ${c}x^(1/2), so f′(x) = ${c / 2}x^(−1/2) = ${c / 2} ÷ √x, which is ${c / 2} ÷ ${r} = ${value} at ${a}.`,
          hints: ["Write √x as x^(1/2).", "Bring the power down and lower it by one."],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(c / r), String((c * r) / 2), String(-value), String(c / (2 * a))]),
        };
      }
      const n = shape === "over" ? 1 : 2;
      const a = rng.pick([1, 2, -1, -2, 4]);
      // c / xⁿ = c x⁻ⁿ, whose derivative is −n c x⁻ⁿ⁻¹.
      const value = (-n * c) / a ** (n + 1);
      const item = number(`$f(x) = \\dfrac{${c}}{${n === 1 ? "x" : "x^2"}}$. What is $f'(${a})$?`, value, {
        check: `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${c} / x ** ${n}, ${a}, 1e-4)`,
        explanation: `${c}/x${n === 1 ? "" : "²"} = ${c}x^(−${n}), so f′(x) = ${-n * c}x^(−${n + 1}), which is ${signed(-n * c)} ÷ ${a ** (n + 1) < 0 ? `(${signed(a ** (n + 1))})` : a ** (n + 1)} = ${signed(value)} at ${signed(a)}.`,
        hints: [
          `Write ${c}/x${n === 1 ? "" : "²"} as a negative power of x.`,
          "The power goes down by one: −1 becomes −2.",
        ],
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(-value),
          String((-n * c) / a ** n),
          String(c / a ** (n + 1)),
          String(value * 2),
        ]),
      };
    },
  }),

  // Products and quotients.
  quick({
    id: "calc.product-quotient.quotient-top",
    concept: "calc.product-quotient",
    slot: "dr-product",
    seconds: 60,
    make(rng) {
      let a = 0;
      let b = 0;
      let c = 0;
      let d = 0;
      do {
        a = other(rng, -5, 5, [0]);
        b = rng.int(-6, 6);
        c = other(rng, -3, 3, [0]);
        d = rng.int(-6, 6);
      } while (a * d - b * c === 0);
      const k = a * d - b * c;
      const item = number(
        `$f(x) = \\dfrac{${polyTex([a, b])}}{${polyTex([c, d])}}$. Its derivative is $f'(x) = \\dfrac{k}{(${polyTex([c, d])})^2}$. What is $k$?`,
        k,
        {
          check: `float((lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h) * (${c} * x + ${d}) ** 2)(lambda x: (${a} * x + ${b}) / (${c} * x + ${d}), __import__('fractions').Fraction(${-d * 7 + 3}, ${c * 7}), __import__('fractions').Fraction(1, 10 ** 6)))`,
          explanation: `By the quotient rule the top is ${signed(a)}(${polyText([c, d])}) − (${polyText([a, b])}) × ${c < 0 ? `(${signed(c)})` : c}. The x terms cancel, leaving ${signed(a)} × ${d < 0 ? `(${signed(d)})` : d} − ${b < 0 ? `(${signed(b)})` : b} × ${c < 0 ? `(${signed(c)})` : c} = ${signed(k)}.`,
          hints: ["Use (f′g − fg′) / g², with f′g first.", "The x terms on top cancel."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [String(-k), String(a * d + b * c), String(b * c - a * d + 1), String(a * c)]),
      };
    },
  }),

  quick({
    id: "calc.derivative-rules.at",
    concept: "calc.product-quotient",
    slot: "dr-product",
    seconds: 60,
    make(rng) {
      const p = nonZero(rng, -4, 4);
      const q = nonZero(rng, -3, 3);
      const r = rng.int(-5, 5);
      const a = nonZero(rng, -2, 3);
      const f = [1, 0, p];
      const g = [q, r];
      const value = polyAt(differentiate(f), a) * polyAt(g, a) + polyAt(f, a) * polyAt(differentiate(g), a);
      const item = number(`$f(x) = (${polyTex(f)})(${polyTex(g)})$. What is $f'(${a})$?`, value, {
        check: `(lambda x: 2 * x * (${polyPython(g)}) + (${polyPython(f)}) * ${q})(${a})`,
        explanation: `By the product rule, f′(x) = 2x(${polyText(g)}) + (${polyText(f)}) · ${signed(q)}. At ${a} that is ${signed(2 * a)} × ${signed(polyAt(g, a))} + ${signed(polyAt(f, a))} × ${signed(q)} = ${signed(value)}.`,
        hints: ["Use f′g + fg′ with the two brackets.", `Work out each bracket and its derivative at ${a} first.`],
      });
      const slip = 2 * a * q;
      const half = polyAt(differentiate(f), a) * polyAt(g, a);
      return {
        ...item,
        wrong: mistakes(String(value), [slip, half, polyAt(f, a) * polyAt(g, a), value + 2].map(String)),
      };
    },
  }),
  short({
    id: "calc.derivative-rules.quotient",
    concept: "calc.product-quotient",
    slot: "dr-product",
    seconds: 90,
    make(rng) {
      let a = 0;
      let b = 0;
      let c = 0;
      let d = 0;
      let t = 0;
      do {
        a = nonZero(rng, -5, 5);
        b = rng.int(-6, 6);
        c = nonZero(rng, -3, 3);
        d = rng.int(-6, 6);
        t = rng.int(-3, 3);
      } while (a * d - b * c === 0 || c * t + d === 0);
      const top = a * d - b * c;
      const bottom = (c * t + d) ** 2;
      const num = polyTex([a, b]);
      const den = polyTex([c, d]);
      return expression(
        `For $f(x) = \\frac{${num}}{${den}}$, what is $f'(${t})$? Give an exact fraction.`,
        fractionTex(top, bottom),
        {
          check: `__import__('fractions').Fraction(${top}, ${bottom})`,
          explanation: `By the quotient rule, f′(x) = (${signed(a)} · (${polyText([c, d])}) − (${polyText([a, b])}) · ${signed(c)}) / (${polyText([c, d])})², which simplifies to ${signed(top)} / (${polyText([c, d])})². At ${signed(t)} the bottom is (${signed(c * t + d)})² = ${bottom}, so f′(${signed(t)}) = ${signed(top)}/${bottom}${
            gcd(top, bottom) > 1
              ? ", in lowest terms " +
                fractionTex(top, bottom)
                  .replace(/\\frac\{(\d+)\}\{(\d+)\}/, "$1/$2")
                  .replace("-", "−")
              : ""
          }.`,
          hints: ["Use (f′g − fg′) / g².", "The x terms on top cancel, leaving a number."],
        },
      );
    },
  }),
  short({
    id: "calc.derivative-rules.product",
    concept: "calc.product-quotient",
    slot: "dr-table",
    seconds: 90,
    make(rng) {
      const n = rng.int(1, 4);
      const k = rng.pick([1, 2, 3, 5, -1, -2]);
      const g = rng.pick([
        {
          tex: "e^{x}",
          d: "e^{x}",
          py: `${MATH}.exp(x)`,
          dpy: `${MATH}.exp(x)`,
          sign: 1,
          words: "eˣ is its own derivative",
        },
        {
          tex: "\\sin x",
          d: "\\cos x",
          py: `${MATH}.sin(x)`,
          dpy: `${MATH}.cos(x)`,
          sign: 1,
          words: "sin x has derivative cos x",
        },
        {
          tex: "\\cos x",
          d: "\\sin x",
          py: `${MATH}.cos(x)`,
          dpy: `${MATH}.sin(x)`,
          sign: -1,
          words: "cos x has derivative −sin x",
        },
      ]);
      /** c times x to the power p as TeX, a coefficient of 1 or −1 left as its sign, for a term multiplied by a function. */
      const term = (c: number, p: number) => {
        const x = p === 0 ? "" : p === 1 ? "x" : `x^{${p}}`;
        const size = Math.abs(c) === 1 ? "" : String(Math.abs(c));
        return { sign: c < 0 ? "-" : "+", body: `${size}${x}` };
      };
      const lead = (t: { sign: string; body: string }) => (t.sign === "-" ? "-" : "") + t.body;
      const given = term(k, n);
      const first = term(k * n, n - 1);
      const second = term(k * g.sign, n);
      const expected = `${lead(first)}${g.tex}${second.sign}${second.body}${g.d}`;
      return expression(`Differentiate $${lead(given)}${g.tex}$.`, expected, {
        check: `${k * n} * x ** ${n - 1} * ${g.py} + ${k * g.sign} * x ** ${n} * ${g.dpy}`,
        explanation: `By the product rule with ${k === 1 ? "" : k === -1 ? "−" : signed(k)}x${n === 1 ? "" : "⁰¹²³⁴"[n]} and the other factor: the first's derivative times the second, plus the first times the second's derivative, where ${g.words}.`,
        hints: ["Which two functions are multiplied?", "Use f′g + fg′."],
      });
    },
  }),

  // Four functions to know.
  quick({
    id: "calc.elementary-derivatives.at-zero",
    concept: "calc.elementary-derivatives",
    slot: "dr-table",
    seconds: 50,
    make(rng) {
      const a = other(rng, -5, 5, [0]);
      const b = other(rng, -5, 5, [0]);
      const c = other(rng, -5, 5, [0]);
      const d = rng.int(-4, 4);
      const second = rng.int(0, 2) === 0;
      const value = second ? a - c + 2 * d : a + b;
      const term = (k: number, body: string, first: boolean) =>
        `${k < 0 ? "-" : first ? "" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}${body}`;
      const shown = `${term(a, "e^x", true)} ${term(b, "\\sin x", false)} ${term(c, "\\cos x", false)}${d === 0 ? "" : ` ${term(d, "x^2", false)}`}`;
      const item = number(`$f(x) = ${shown}$. What is $${second ? "f''" : "f'"}(0)$?`, value, {
        check: second
          ? `(lambda x: ${a} * ${MATH}.exp(x) - ${b} * ${MATH}.sin(x) - ${c} * ${MATH}.cos(x) + 2 * ${d})(0)`
          : `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${a} * __import__('math').exp(x) + ${b} * __import__('math').sin(x) + ${c} * __import__('math').cos(x) + ${d} * x * x, 0, 1e-3)`,
        explanation: second
          ? `f′(x) = ${signed(a)}eˣ + ${b < 0 ? `(${signed(b)})` : b} cos x − ${c < 0 ? `(${signed(c)})` : c} sin x + ${2 * d}x, and f″(x) = ${signed(a)}eˣ − ${b < 0 ? `(${signed(b)})` : b} sin x − ${c < 0 ? `(${signed(c)})` : c} cos x + ${2 * d}. At 0, eˣ and cos x are 1 and sin x is 0: ${signed(a)} − ${c < 0 ? `(${signed(c)})` : c} + ${2 * d} = ${signed(value)}.`
          : `f′(x) = ${signed(a)}eˣ + ${b < 0 ? `(${signed(b)})` : b} cos x − ${c < 0 ? `(${signed(c)})` : c} sin x + ${2 * d}x. At 0, eˣ and cos x are 1 and sin x and x are 0, so f′(0) = ${signed(a)} + ${b < 0 ? `(${signed(b)})` : b} = ${signed(value)}.`,
        hints: ["eˣ stays eˣ, sin becomes cos, and cos becomes −sin.", "At 0: e⁰ = cos 0 = 1 and sin 0 = 0."],
      });
      const slips = second ? [a + c + 2 * d, a - c + d, a + b, value + 1] : [a + b + c, a - b, a + c, value + 1];
      return { ...item, wrong: mistakes(String(value), slips.map(String)) };
    },
  }),
  quick({
    id: "calc.elementary-derivatives.log",
    concept: "calc.elementary-derivatives",
    slot: "dr-table",
    seconds: 50,
    make(rng) {
      const k = rng.pick([1, 2, 3, 4, 5]);
      const a = k * other(rng, -4, 4, [0]);
      const b = other(rng, -3, 3, [0]);
      const n = rng.int(1, 3);
      const value = a / k + n * b * k ** (n - 1);
      const power = n === 1 ? "x" : `x^${n}`;
      const item = number(
        `$f(x) = ${a}\\ln x ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${power}$. What is $f'(${k})$?`,
        value,
        {
          check: `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: ${a} * __import__('math').log(x) + ${b} * x ** ${n}, ${k}, 1e-3)`,
          explanation: `f′(x) = ${a}/x + ${n * b < 0 ? `(${signed(n * b)})` : n * b}${n === 1 ? "" : n === 2 ? "x" : "x²"}, which is ${signed(a / k)} + ${signed(n * b * k ** (n - 1))} = ${signed(value)} at ${k}.`,
          hints: ["The derivative of ln x is 1/x.", `Put x = ${k} in.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(a * k + n * b * k ** (n - 1)),
          String(a / k + b * k ** n),
          String(n * b * k ** (n - 1)),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "calc.elementary-derivatives.cycle",
    concept: "calc.elementary-derivatives",
    slot: "dr-table",
    seconds: 75,
    make(rng) {
      const a = other(rng, -5, 5, [0]);
      const b = other(rng, -5, 5, [0]);
      const c = rng.int(-5, 5);
      const n = rng.int(5, 60);
      // The nth derivatives at 0: sin gives 0, 1, 0, −1; cos gives 1, 0, −1, 0; eˣ gives 1.
      const sinAt = [0, 1, 0, -1][n % 4];
      const cosAt = [1, 0, -1, 0][n % 4];
      const value = a * sinAt + b * cosAt + c;
      const shown = `${a}\\sin x ${b < 0 ? "-" : "+"} ${Math.abs(b)}\\cos x${c === 0 ? "" : ` ${c < 0 ? "-" : "+"} ${Math.abs(c)}e^x`}`;
      return number(`$f(x) = ${shown}$. What is the ${n}th derivative of $f$ at $x = 0$?`, value, {
        check: `(lambda n: ${a} * [${MATH}.sin, ${MATH}.cos, lambda x: -${MATH}.sin(x), lambda x: -${MATH}.cos(x)][n % 4](0) + ${b} * [${MATH}.cos, lambda x: -${MATH}.sin(x), lambda x: -${MATH}.cos(x), ${MATH}.sin][n % 4](0) + ${c} * ${MATH}.exp(0))(${n})`,
        explanation: `Differentiating sin x four times brings it back, and the same for cos x, so only ${n} mod 4 = ${n % 4} counts: the ${n}th derivative of sin x at 0 is ${signed(sinAt)}, of cos x is ${signed(cosAt)}, and of eˣ is 1. So it is ${signed(a)} × ${signed(sinAt)} + ${b < 0 ? `(${signed(b)})` : b} × ${signed(cosAt)} + ${c < 0 ? `(${signed(c)})` : c} = ${signed(value)}.`,
        hints: ["sin, cos, −sin, −cos, then round again.", `Divide ${n} by 4 and keep the remainder.`],
      });
    },
  }),
];

export const generators = generated(templates);
