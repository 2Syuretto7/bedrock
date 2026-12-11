import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import {
  differentiate,
  fractionTex,
  gcd,
  limitAtZero,
  MATH,
  meanPointPython,
  other,
  polyAt,
  polyPython,
  polyTex,
  polyText,
  signed,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it reads in a sum: −3 in brackets, 3 bare. */
const bracketed = (n: number) => (n < 0 ? `(${signed(n)})` : String(n));

const templates: Generator[] = [
  // Rolle's theorem and the mean value theorem.
  quick({
    id: "calc.mvt.quadratic-c",
    concept: "calc.mvt",
    slot: "mv-mvt",
    seconds: 45,
    make(rng) {
      const p = other(rng, -3, 4, [0]);
      const q = rng.int(-6, 6);
      const r = rng.int(-5, 5);
      const a = rng.int(-5, 4);
      const b = a + 2 * rng.int(1, 4);
      const coeffs = [p, q, r];
      const c = (a + b) / 2;
      const m = (polyAt(coeffs, b) - polyAt(coeffs, a)) / (b - a);
      const item = number(
        `$f(x) = ${polyTex(coeffs)}$ on $[${a}, ${b}]$. At what $c$ in $(${a}, ${b})$ is $f'(c)$ equal to the slope of the chord?`,
        c,
        {
          check: meanPointPython(`lambda x: ${polyPython(coeffs)}`, a, b, a + 0.25, b - 0.25),
          explanation: `The chord's slope is (f(${b}) − f(${a})) ÷ ${b - a} = ${signed(m)}, and f′(x) = ${polyText(differentiate(coeffs))}. Setting ${polyText(differentiate(coeffs))} = ${signed(m)} gives x = ${signed(c)}: for a quadratic, c is always the midpoint.`,
          hints: ["Work out the chord's slope first.", "Then solve f′(c) = that slope."],
        },
      );
      return { ...item, wrong: mistakes(String(c), [String(a + b), String((b - a) / 2), String(m)]) };
    },
  }),
  quick({
    id: "calc.mvt.chord",
    concept: "calc.mvt",
    slot: "mv-mvt",
    seconds: 50,
    make(rng) {
      const coeffs = [rng.pick([1, -1, 2]), rng.int(-3, 3), rng.int(-6, 6), rng.int(-5, 5)];
      const a = rng.int(-3, 1);
      const b = a + rng.int(2, 4);
      const rise = polyAt(coeffs, b) - polyAt(coeffs, a);
      const m = rise / (b - a);
      const prime = differentiate(coeffs);
      const atMiddle = polyAt(prime, (a + b) / 2);
      const endsAverage = (polyAt(prime, a) + polyAt(prime, b)) / 2;
      const item = number(
        `$f(x) = ${polyTex(coeffs)}$ on $[${a}, ${b}]$. By the mean value theorem, what value must $f'$ take somewhere in $(${a}, ${b})$?`,
        m,
        {
          check: `(lambda f: (f(${b}) - f(${a})) / (${b} - ${a}))(lambda x: ${polyPython(coeffs)})`,
          explanation: `f′ takes the chord's slope: (f(${b}) − f(${a})) ÷ (${b} − ${bracketed(a)}) = ${signed(rise)} ÷ ${b - a} = ${signed(m)}.`,
          hints: [
            "The theorem is about the chord from one end to the other.",
            "Divide the change in f by the length of the interval.",
          ],
        },
      );
      return { ...item, wrong: mistakes(String(m), [String(rise), String(atMiddle), String(endsAverage), String(-m)]) };
    },
  }),
  short({
    id: "calc.mvt.bound",
    concept: "calc.mvt",
    slot: "mv-mvt",
    seconds: 75,
    make(rng) {
      const lo = rng.int(-3, 2);
      const hi = lo + rng.int(2, 5);
      const a = rng.int(-4, 4);
      const v = rng.int(-9, 9);
      const forward = rng.int(0, 1) === 1;
      const b = forward ? a + rng.int(2, 6) : a - rng.int(2, 6);
      const largest = rng.int(0, 1) === 1;
      // f(b) = f(a) + f′(c)(b − a), with f′(c) anywhere from lo to hi.
      const ends = [v + lo * (b - a), v + hi * (b - a)];
      const value = largest ? Math.max(...ends) : Math.min(...ends);
      const used = value === ends[0] ? lo : hi;
      return number(
        `$f(${a}) = ${v}$, and $${lo} \\le f'(x) \\le ${hi}$ for every $x$. What is the ${largest ? "largest" : "smallest"} value $f(${b})$ can have?`,
        value,
        {
          check: `${largest ? "max" : "min"}(${v} + s * (${b} - (${a})) for s in (${lo}, ${hi}))`,
          explanation: `By the mean value theorem f(${b}) = f(${a}) + f′(c)(${b} − ${bracketed(a)}) = ${signed(v)} ${b > a ? "+" : "−"} ${Math.abs(b - a)}f′(c) for some c. ${b > a ? "The interval runs forwards, so a larger slope gives a larger value" : "The interval runs backwards, so a larger slope gives a smaller value"}; the ${largest ? "largest" : "smallest"} comes from f′(c) = ${signed(used)}: ${signed(v)} + ${bracketed(b - a)} × ${bracketed(used)} = ${signed(value)}, which a straight line of slope ${signed(used)} reaches.`,
          hints: [
            `Write f(${b}) − f(${a}) as f′(c) times the change in x.`,
            `Is ${b} to the left or the right of ${a}?`,
          ],
        },
      );
    },
  }),

  // What a derivative says about a function.
  quick({
    id: "calc.monotonic.interval",
    concept: "calc.monotonic",
    slot: "mo-monotonic",
    seconds: 50,
    make(rng) {
      const r = rng.int(-6, 4);
      const s = r + 2 * rng.int(1, 3);
      const k = rng.int(-9, 9);
      // f′(x) = 3(x − r)(x − s), negative exactly between r and s.
      const coeffs = [1, (-3 * (r + s)) / 2, 3 * r * s, k];
      const prime = differentiate(coeffs);
      const right = rng.int(0, 1) === 1;
      const value = right ? s : r;
      const item = number(
        `$f(x) = ${polyTex(coeffs)}$ is decreasing exactly on an interval $[p, q]$. What is $${right ? "q" : "p"}$?`,
        value,
        {
          check: `${right ? "max" : "min"}(x for x in range(-30, 31) if (lambda x: ${polyPython(prime)})(x) == 0)`,
          explanation: `f′(x) = ${polyText(prime)} = 3${[r, s]
            .sort((x, y) => Math.abs(x) - Math.abs(y))
            .map((t) => (t === 0 ? "x" : `(x ${t < 0 ? "+" : "−"} ${Math.abs(t)})`))
            .join(
              "",
            )}, which is negative between its roots ${signed(r)} and ${signed(s)} and positive outside them. So f decreases on [${signed(r)}, ${signed(s)}], and ${right ? "q" : "p"} = ${signed(value)}.`,
          hints: ["Differentiate, and factor the derivative.", "f decreases where f′ is negative."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [String(right ? r : s), String(-value), String((r + s) / 2)]) };
    },
  }),
  quick({
    id: "calc.monotonic.constant",
    concept: "calc.monotonic",
    slot: "mo-monotonic",
    seconds: 50,
    make(rng) {
      const g = [nonZero(rng, -3, 3), rng.int(-5, 5), nonZero(rng, -8, 8)];
      const at = rng.int(-2, 2);
      const b = other(rng, -3, 4, [at]);
      const A = rng.int(-9, 9);
      const value = polyAt(g, b) - polyAt(g, at) + A;
      const item = number(
        `$f'(x) = g'(x)$ for every real $x$, where $g(x) = ${polyTex(g)}$, and $f(${at}) = ${A}$. What is $f(${b})$?`,
        value,
        {
          check: `(lambda g: g(${b}) - g(${at}) + ${A})(lambda x: ${polyPython(g)})`,
          explanation: `f − g has derivative 0 on the whole line, so it is a constant: f = g + C. Then C = f(${at}) − g(${at}) = ${A} − ${bracketed(polyAt(g, at))} = ${signed(A - polyAt(g, at))}, and f(${b}) = g(${b}) + C = ${signed(polyAt(g, b))} + ${bracketed(A - polyAt(g, at))} = ${signed(value)}.`,
          hints: ["What does f − g have for its derivative?", `Find the constant from the value at ${at}.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(polyAt(g, b)),
          String(polyAt(g, b) + A),
          String(A),
          String(value + 2 * polyAt(g, at)),
        ]),
      };
    },
  }),
  short({
    id: "calc.monotonic.roots",
    concept: "calc.monotonic",
    slot: "mo-monotonic",
    seconds: 90,
    make(rng) {
      const a = rng.int(1, 3);
      const turn = 2 * a ** 3;
      const q = other(rng, -3 * a ** 3, 3 * a ** 3, [turn, -turn]);
      const coeffs = [1, 0, -3 * a * a, q];
      const roots = Math.abs(q) < turn ? 3 : 1;
      const high = polyAt(coeffs, -a);
      const low = polyAt(coeffs, a);
      return number(`How many real roots does $${polyTex(coeffs)}$ have?`, roots, {
        check: `(lambda f: sum(1 for k in range(-10000, 10000) if f(k / 1000 + 1 / 7000) * f((k + 1) / 1000 + 1 / 7000) < 0))(lambda x: ${polyPython(coeffs)})`,
        explanation: `f′(x) = 3x² − ${3 * a * a} = 3(x + ${a})(x − ${a}), so f rises to ${signed(-a)}, falls to ${a} and rises again. Its values there are f(${signed(-a)}) = ${signed(high)} and f(${a}) = ${signed(low)}. ${roots === 3 ? "The top of the hump is above 0 and the bottom of the dip below it, so f crosses 0 once on each of the three pieces" : `Both are ${low > 0 ? `above 0, so f crosses 0 only once, to the left of ${signed(-a)}` : `below 0, so f crosses 0 only once, to the right of ${a}`}`}. So it has ${roots} real ${roots === 1 ? "root" : "roots"}.`,
        hints: [
          "Find where f′ is 0, and where f rises and falls.",
          "Work out f at the turning points: which side of 0 are they on?",
        ],
      });
    },
  }),

  // L'Hôpital's rule.
  quick({
    id: "calc.lhopital.poly",
    concept: "calc.lhopital",
    slot: "lh-lhopital",
    seconds: 50,
    make(rng) {
      const m = rng.int(2, 9);
      const n = other(rng, 2, 9, [m]);
      const d = gcd(m, n);
      const right = fractionTex(m / d, n / d);
      const item = expression(
        `What is $\\displaystyle\\lim_{x \\to 1} \\frac{x^{${m}} - 1}{x^{${n}} - 1}$? Give an exact fraction.`,
        right,
        {
          check: `float((lambda x: (x ** ${m} - 1) / (x ** ${n} - 1))(__import__('fractions').Fraction(1) + __import__('fractions').Fraction(1, 10 ** 12)))`,
          explanation: `At 1 it is 0/0. The derivatives give ${m}x^${m - 1} ÷ ${n}x^${n - 1}, which is ${m}/${n} at 1${d > 1 ? `, or ${m / d}/${n / d}` : ""}.`,
          hints: ["Check that it is 0/0 at 1.", "Differentiate the top and the bottom separately."],
        },
      );
      return {
        ...item,
        wrong: mistakes(right, [
          fractionTex(n / d, m / d),
          fractionTex(m - 1, n - 1),
          fractionTex(m * (m - 1), n * (n - 1)),
        ]),
      };
    },
  }),
  quick({
    id: "calc.lhopital.exp",
    concept: "calc.lhopital",
    slot: "lh-lhopital",
    seconds: 45,
    make(rng) {
      const a = other(rng, -6, 6, [0]);
      const b = other(rng, -6, 6, [0, a]);
      const sine = rng.int(0, 1) === 1;
      const kx = (k: number) => (k === 1 ? "x" : k === -1 ? "-x" : `${k}x`);
      const term = (k: number) => (sine ? (k > 0 ? `\\sin ${kx(k)}` : `\\sin(${kx(k)})`) : `e^{${kx(k)}}`);
      const python = (k: number) => (sine ? `${MATH}.sin(${k} * x)` : `${MATH}.expm1(${k} * x)`);
      const rate = (k: number) => (sine ? `${k} cos(${k}x)` : `${k}e^(${k}x)`);
      const value = a - b;
      const item = number(`What is $\\displaystyle\\lim_{x \\to 0} \\frac{${term(a)} - ${term(b)}}{x}$?`, value, {
        check: limitAtZero(`lambda x: (${python(a)} - ${python(b)}) / x`),
        explanation: `At 0 it is 0/0. The derivatives give ${rate(a)} − ${b < 0 ? `(${rate(b)})` : rate(b)} ÷ 1, which is ${a} − ${bracketed(b)} = ${signed(value)} at 0.`,
        hints: [
          "Check that it is 0/0 at 0.",
          sine ? "The derivative of sin(kx) is k cos(kx)." : "The derivative of e^(kx) is k e^(kx).",
        ],
      });
      return { ...item, wrong: mistakes(String(value), [String(a + b), String(b - a), String(a * b), String(a)]) };
    },
  }),
  short({
    id: "calc.lhopital.twice",
    concept: "calc.lhopital",
    slot: "lh-lhopital",
    seconds: 90,
    make(rng) {
      const shape = rng.pick(["exp", "cos", "log"] as const);
      const a = shape === "cos" ? rng.int(2, 9) : rng.pick([2, 3, 4, 5, 6, 7, 8, 9]) * rng.pick([1, -1]);
      const b = shape === "cos" ? rng.pick([1, 2, 4]) : 1;
      const value = (a * a) / (2 * b);
      const ax = `${a === -1 ? "-" : a}x`;
      const tex = {
        exp: `\\frac{e^{${ax}} - 1 ${a < 0 ? "+" : "-"} ${Math.abs(a)}x}{x^2}`,
        cos: `\\frac{1 - \\cos ${a}x}{${b === 1 ? "" : b}x^2}`,
        log: `\\frac{${ax} - \\ln(1 ${a < 0 ? "-" : "+"} ${Math.abs(a)}x)}{x^2}`,
      }[shape];
      const python = {
        exp: `lambda x: (${MATH}.expm1(${a} * x) - ${a} * x) / x ** 2`,
        cos: `lambda x: 2 * ${MATH}.sin(${a} * x / 2) ** 2 / (${b} * x ** 2)`,
        log: `lambda x: (${a} * x - ${MATH}.log1p(${a} * x)) / x ** 2`,
      }[shape];
      const steps = {
        exp: `(${a}e^(${a}x) − ${bracketed(a)}) ÷ 2x, still 0/0, then ${a * a}e^(${a}x) ÷ 2, which is ${value} at 0`,
        cos: `${a} sin(${a}x) ÷ ${2 * b}x, still 0/0, then ${a * a} cos(${a}x) ÷ ${2 * b}, which is ${value} at 0`,
        log: `(${a} − ${bracketed(a)}/(1 ${a < 0 ? "−" : "+"} ${Math.abs(a)}x)) ÷ 2x, still 0/0, then ${a * a}/(1 ${a < 0 ? "−" : "+"} ${Math.abs(a)}x)² ÷ 2, which is ${value} at 0`,
      }[shape];
      return number(`What is $\\displaystyle\\lim_{x \\to 0} ${tex}$?`, value, {
        check: limitAtZero(python),
        explanation: `At 0 it is 0/0. The derivatives give ${steps}.`,
        hints: ["Apply the rule, and check whether the result is still 0/0.", "If it is, apply it again."],
      });
    },
  }),
];

/** The generators for The mean value theorem, ready to serve. */
export const generators = generated(templates);
