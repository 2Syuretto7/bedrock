import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { polyAt, polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const MATH = "__import__('math')";

/** A number as it is typed: at most three decimals, without float noise. */
const n3 = (x: number) => Number(x.toFixed(3));

/** A polynomial's derivative, coefficients from the highest power down. */
function differentiate(coeffs: readonly number[]): number[] {
  const top = coeffs.length - 1;
  const out = coeffs.slice(0, -1).map((c, i) => c * (top - i));
  return out.length === 0 ? [0] : out;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** A fraction in lowest terms as the checker writes it: a whole number, or \frac with any minus sign in front. */
function fractionTex(p: number, q: number): string {
  const g = gcd(p, q);
  const [n, d] = [p / g, q / g];
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

/** A function of x with corners at whole numbers, written three ways, and how many corners it has. */
function cornered(rng: Rng): { tex: string; python: string; corners: number; why: string } {
  const a = rng.int(-4, 4);
  const b = a + rng.int(1, 5);
  const shift = (v: number) => (v === 0 ? "x" : `x ${v < 0 ? "+" : "-"} ${Math.abs(v)}`);
  const kind = rng.pick(["two", "square", "smooth", "cubed", "product", "three"] as const);
  switch (kind) {
    case "two":
      return {
        tex: `|${shift(a)}| + |${shift(b)}|`,
        python: `abs(x - (${a})) + abs(x - (${b}))`,
        corners: 2,
        why: `Each |x − c| has a corner where x = c, and adding a function that has a derivative there does not smooth it: corners at ${signed(a)} and ${signed(b)}.`,
      };
    case "square": {
      const k = rng.int(1, 5);
      return {
        tex: `|x^2 - ${k * k}|`,
        python: `abs(x * x - ${k * k})`,
        corners: 2,
        why: `x² − ${k * k} changes sign at x = ±${k}, where its slope is ±${2 * k}, not 0, so the absolute value folds it into a corner at each: two points.`,
      };
    }
    case "smooth":
      return {
        tex: `(${shift(a)})\\,|${shift(a)}|`,
        python: `(x - (${a})) * abs(x - (${a}))`,
        corners: 0,
        why: `For x ≥ ${signed(a)} it is (x − ${signed(a)})², and below it is −(x − ${signed(a)})². Both have slope 0 at ${signed(a)}, so the slopes from either side agree and there is a derivative everywhere: no points.`,
      };
    case "cubed":
      return {
        tex: `|${shift(a)}|^3`,
        python: `abs(x - (${a})) ** 3`,
        corners: 0,
        why: `Near ${signed(a)} the difference quotient is |h|³ / h, which is at most h² in size and closes in on 0 from both sides: a derivative of 0, and none missing anywhere else.`,
      };
    case "product":
      return {
        tex: `|${shift(a)}| \\cdot |${shift(b)}|`,
        python: `abs(x - (${a})) * abs(x - (${b}))`,
        corners: 2,
        why: `It is |(x − ${signed(a)})(x − ${signed(b)})|, and the product changes sign at ${signed(a)} and at ${signed(b)} with a slope that is not 0, so each is a corner.`,
      };
    case "three": {
      const c = b + rng.int(1, 3);
      return {
        tex: `|(${shift(a)})(${shift(b)})(${shift(c)})|`,
        python: `abs((x - (${a})) * (x - (${b})) * (x - (${c})))`,
        corners: 3,
        why: `The cubic inside changes sign at ${signed(a)}, ${signed(b)} and ${signed(c)}, each time with a slope that is not 0, so the absolute value has a corner at each: three points.`,
      };
    }
  }
}

const templates: Generator[] = [
  // The derivative.
  quick({
    id: "calc.derivative.secant",
    concept: "calc.derivative",
    slot: "dv-secant",
    seconds: 60,
    make(rng) {
      const p = rng.pick([1, 2, 3, -1, -2]);
      const q = rng.int(-6, 6);
      const a = rng.int(-3, 4);
      const h = rng.pick([1, 0.5, 0.2, 0.1]);
      const coeffs = [p, q, 0];
      const slope = n3(2 * p * a + q + p * h);
      const item = number(
        `What is the slope of the secant of $f(x) = ${polyTex(coeffs)}$ through $x = ${a}$ and $x = ${n3(a + h)}$?`,
        slope,
        {
          check: `(lambda f: (f(${n3(a + h)}) - f(${a})) / ${h})(lambda x: ${polyPython(coeffs)})`,
          explanation: `f(${n3(a + h)}) = ${signed(n3(polyAt(coeffs, a + h)))} and f(${a}) = ${signed(polyAt(coeffs, a))}, so the slope is ${signed(n3(polyAt(coeffs, a + h) - polyAt(coeffs, a)))} over ${h}: ${signed(slope)}.`,
          hints: ["Work out f at both points.", "Divide the change in f by the change in x."],
        },
      );
      const wrong = [2 * p * a + q, n3((2 * p * a + q + p * h) * h), n3(2 * p * a + q - p * h), n3(slope + 1)];
      return { ...item, wrong: mistakes(String(slope), wrong.map(String)) };
    },
  }),
  quick({
    id: "calc.derivative.tangent",
    concept: "calc.derivative",
    slot: "dv-tangent",
    seconds: 60,
    make(rng) {
      const coeffs = [rng.pick([1, 2, -1, 3]), rng.int(-5, 5), rng.int(-6, 6)];
      const a = nonZero(rng, -3, 3);
      const fa = polyAt(coeffs, a);
      const m = polyAt(differentiate(coeffs), a);
      const c = fa - m * a;
      const item = number(
        `The tangent to $y = ${polyTex(coeffs)}$ at $x = ${a}$ is $y = mx + c$. Its slope is $m = ${m}$, the derivative at ${a}. What is $c$?`,
        c,
        {
          check: `(lambda a, m: (${polyPython(coeffs, "a")}) - m * a)(${a}, ${m})`,
          explanation: `The tangent passes through (${a}, ${signed(fa)}) with slope ${signed(m)}, so y = ${signed(fa)} + ${m < 0 ? `(${signed(m)})` : m}(x − ${a < 0 ? `(${signed(a)})` : a}), and c = ${signed(fa)} − ${m < 0 ? `(${signed(m)})` : m} × ${a < 0 ? `(${signed(a)})` : a} = ${signed(c)}.`,
          hints: [`The tangent goes through the point of the curve at x = ${a}.`, "Put that point into y = mx + c."],
        },
      );
      return { ...item, wrong: mistakes(String(c), [fa + m * a, fa, -m * a, c + m].map(String)) };
    },
  }),
  short({
    id: "calc.derivative.quotient",
    concept: "calc.derivative",
    slot: "dv-secant",
    seconds: 75,
    make(rng) {
      const p = rng.pick([1, 2, 3, -1, -2, 4]);
      const q = rng.int(-6, 6);
      const r = rng.int(-9, 9);
      const a = rng.int(-4, 5);
      const coeffs = [p, q, r];
      const lead = 2 * p * a + q;
      const answer = [p, lead];
      return expression(
        `For $f(x) = ${polyTex(coeffs)}$ and $h \\ne 0$, write $\\frac{f(${a} + h) - f(${a})}{h}$ as simply as you can.`,
        polyTex(answer, "h"),
        {
          check: polyPython(answer, "h"),
          explanation: `f(${a} + h) − f(${a}) = ${polyText([p, lead, 0], "h")}: the constant terms cancel. Dividing by h leaves ${polyText(answer, "h")}, whose limit as h → 0 is f′(${a}) = ${signed(lead)}.`,
          hints: [`Expand f(${a} + h).`, "Every term left after taking f(a) away has a factor h."],
        },
      );
    },
  }),
  short({
    id: "calc.derivative.corners",
    concept: "calc.derivative",
    slot: "dv-where",
    seconds: 75,
    make(rng) {
      const f = cornered(rng);
      return number(`At how many points $x$ does $f(x) = ${f.tex}$ have no derivative?`, f.corners, {
        check: `(lambda f: sum(1 for t in range(-12, 13) if abs((f(t + 1e-6) - f(t)) / 1e-6 - (f(t) - f(t - 1e-6)) / 1e-6) > 1e-3))(lambda x: ${f.python})`,
        explanation: f.why,
        hints: [
          "An absolute value can make a corner where what is inside changes sign.",
          "Compare the slopes just left and just right of each such point.",
        ],
      });
    },
  }),

  // Rules for derivatives.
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
    id: "calc.derivative-rules.at",
    concept: "calc.derivative-rules",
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
    id: "calc.derivative-rules.product",
    concept: "calc.derivative-rules",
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
  short({
    id: "calc.derivative-rules.quotient",
    concept: "calc.derivative-rules",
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
];

export const generators = generated(templates);
