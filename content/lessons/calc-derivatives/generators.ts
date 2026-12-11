import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { differentiate, other, polyAt, polyPython, polyTex, polyText, signed } from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const FRACTION = "__import__('fractions').Fraction";

/** A number as it is typed: at most three decimals, without float noise. */
const n3 = (x: number) => Number(x.toFixed(3));

/** Python for the kth derivative of a polynomial at a point, by finite differences in exact fractions, which are exact for a cubic. */
function derivativeCheck(coeffs: readonly number[], k: 1 | 2 | 3, at: number, v = "x"): string {
  const f = `lambda ${v}: ${polyPython(coeffs, v)}`;
  const formula = {
    1: "(f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h)",
    2: "(f(x + h) - 2 * f(x) + f(x - h)) / h ** 2",
    3: "(f(x + 2 * h) - 2 * f(x + h) + 2 * f(x - h) - f(x - 2 * h)) / (2 * h ** 3)",
  }[k];
  return `float((lambda f, x, h: ${formula})(${f}, ${FRACTION}(${at}), ${FRACTION}(1, 10)))`;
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
    concept: "calc.differentiability",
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

  // Where a derivative fails.
  quick({
    id: "calc.differentiability.sides",
    concept: "calc.differentiability",
    slot: "dv-where",
    seconds: 50,
    make(rng) {
      const k = rng.int(1, 5);
      const m = other(rng, -5, 5, [0]);
      const a = rng.int(-5, 5);
      const right = rng.int(0, 1) === 0;
      const value = right ? m + k : m - k;
      const shiftTex = a === 0 ? "x" : `x ${a < 0 ? "+" : "-"} ${Math.abs(a)}`;
      const shiftText = polyText([1, -a]);
      const mTerm = `${m < 0 ? "-" : "+"} ${Math.abs(m) === 1 ? "" : Math.abs(m)}x`;
      const mShown = m < 0 ? `(${signed(m)})` : String(m);
      const item = number(
        `$f(x) = ${k === 1 ? "" : k}|${shiftTex}| ${mTerm}$. What is the ${right ? "right" : "left"} derivative of $f$ at ${a}, the limit of the difference quotient as $h \\to 0$ ${right ? "from above" : "from below"}?`,
        value,
        {
          check: `float((lambda f, h: (f(${a} + h) - f(${a})) / h)(lambda x: ${k} * abs(x - (${a})) + (${m}) * x, ${right ? "" : "-"}${FRACTION}(1, 10 ** 12)))`,
          explanation: `${right ? "Just right" : "Just left"} of ${signed(a)}, |${shiftText}| is ${right ? shiftText : `−(${shiftText})`}, so f has slope ${right ? k : `−${k}`} + ${mShown} = ${signed(value)} there. The two one-sided derivatives, ${signed(m + k)} and ${signed(m - k)}, differ, so f has a corner at ${signed(a)}.`,
          hints: [
            `On that side of ${a}, write |${shiftText}| without the bars.`,
            "Then add the slope of the other term.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(right ? m - k : m + k), String(m), String(k), String(-value)]),
      };
    },
  }),
  quick({
    id: "calc.differentiability.match",
    concept: "calc.differentiability",
    slot: "dv-where",
    seconds: 60,
    make(rng) {
      const k = rng.pick([1, 2, 3, -1, -2]);
      const p = other(rng, -4, 4, [0]);
      const m = 2 * k * p;
      const c = k * p * p - m * p;
      const askC = rng.int(0, 1) === 0;
      const value = askC ? c : m;
      const pShown = p < 0 ? `(${signed(p)})` : String(p);
      const mShown = m < 0 ? `(${signed(m)})` : String(m);
      const item = number(
        `$f(x) = ${polyTex([k, 0, 0])}$ for $x \\le ${p}$ and $f(x) = mx + c$ for $x > ${p}$. For one pair $m$, $c$ the function has a derivative at ${p}. What is $${askC ? "c" : "m"}$?`,
        value,
        {
          check: `(lambda m: ${askC ? `${k} * (${p}) ** 2 - m * (${p})` : "m"})(float((lambda f, h: (f(${p} + h) - f(${p} - h)) / (2 * h))(lambda x: ${k} * x * x, ${FRACTION}(1, 10))))`,
          explanation: `The line must meet the curve at ${signed(p)}, where f(${signed(p)}) = ${signed(k * p * p)}, and its slope m must match the left derivative, ${2 * k} × ${pShown} = ${signed(m)}. So m = ${signed(m)} and c = ${signed(k * p * p)} − ${mShown} × ${pShown} = ${signed(c)}: the line is the tangent.`,
          hints: [
            `The line's slope must equal the slope of ${polyText([k, 0, 0])} at ${p}.`,
            "The two pieces must also meet.",
          ],
        },
      );
      const slips = askC ? [k * p * p, -c, c + m, k * p * p + m * p] : [k * p, -m, m + k, k * p * p];
      return { ...item, wrong: mistakes(String(value), slips.map(String)) };
    },
  }),

  // The derivative as a function, and higher derivatives.
  quick({
    id: "calc.higher-derivatives.cubic",
    concept: "calc.higher-derivatives",
    slot: "hd-higher",
    seconds: 50,
    make(rng) {
      const coeffs = [other(rng, -4, 4, [0]), rng.int(-6, 6), rng.int(-9, 9), rng.int(-9, 9)];
      const a = rng.int(-3, 3);
      const order = rng.pick([2, 2, 3] as const);
      const d1 = differentiate(coeffs);
      const d2 = differentiate(d1);
      const value = order === 2 ? polyAt(d2, a) : 6 * coeffs[0];
      const name = order === 2 ? "f''" : "f'''";
      const item = number(`$f(x) = ${polyTex(coeffs)}$. What is $${name}(${a})$?`, value, {
        check: derivativeCheck(coeffs, order, a),
        explanation: `f′(x) = ${polyText(d1)} and f″(x) = ${polyText(d2)}${order === 3 ? `, so f‴(x) = ${signed(value)} at every x` : `, which is ${signed(value)} at ${signed(a)}`}.`,
        hints: [
          "Differentiate the cubic as the lesson's cubic example does.",
          order === 2 ? "Then differentiate again." : "Differentiate three times: the result is a constant.",
        ],
      });
      const slips =
        order === 2
          ? [polyAt(d1, a), polyAt(d2, a) + 2 * coeffs[1], 3 * coeffs[0] * a + coeffs[1], value + 1]
          : [3 * coeffs[0], 2 * coeffs[0], 0, value + 6];
      return { ...item, wrong: mistakes(String(value), slips.map(String)) };
    },
  }),
  quick({
    id: "calc.higher-derivatives.motion",
    concept: "calc.higher-derivatives",
    slot: "hd-higher",
    seconds: 55,
    make(rng) {
      const coeffs = [rng.pick([1, 2, -1]), rng.int(-6, 6), rng.int(-9, 9), rng.int(0, 9)];
      const t = rng.int(1, 4);
      const ask = rng.pick(["velocity", "acceleration"] as const);
      const v = differentiate(coeffs);
      const acc = differentiate(v);
      const value = ask === "velocity" ? polyAt(v, t) : polyAt(acc, t);
      const item = number(
        `A particle is at $s(t) = ${polyTex(coeffs, "t")}$ metres after $t$ seconds. What is its ${ask} at $t = ${t}$?`,
        value,
        {
          check: derivativeCheck(coeffs, ask === "velocity" ? 1 : 2, t, "t"),
          explanation: `v(t) = s′(t) = ${polyText(v, "t")}${ask === "velocity" ? `, which is ${signed(value)} at t = ${t}` : `, and a(t) = v′(t) = ${polyText(acc, "t")}, which is ${signed(value)} at t = ${t}`}.`,
          hints: [
            ask === "velocity"
              ? "Velocity is the derivative of position."
              : "Acceleration is the derivative of velocity.",
            `Then put t = ${t} in.`,
          ],
        },
      );
      const other_ = ask === "velocity" ? polyAt(acc, t) : polyAt(v, t);
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(other_),
          String(polyAt(coeffs, t)),
          String(value * t),
          String(value + 1),
        ]),
      };
    },
  }),
  short({
    id: "calc.higher-derivatives.match",
    concept: "calc.higher-derivatives",
    slot: "hd-higher",
    seconds: 90,
    make(rng) {
      const cubic = rng.int(0, 1) === 0;
      const f0 = rng.int(-5, 5);
      const f1 = rng.int(-6, 6);
      const f2 = 2 * rng.int(-4, 4);
      const f3 = cubic ? 6 * other(rng, -2, 2, [0]) : 0;
      const at = other(rng, -2, 3, [0]);
      const coeffs = cubic ? [f3 / 6, f2 / 2, f1, f0] : [f2 / 2, f1, f0];
      const value = polyAt(coeffs, at);
      return number(
        `$f$ is a ${cubic ? "cubic" : "quadratic"} with $f(0) = ${f0}$, $f'(0) = ${f1}$${cubic ? `, $f''(0) = ${f2}$ and $f'''(0) = ${f3}$` : ` and $f''(0) = ${f2}$`}. What is $f(${at})$?`,
        value,
        {
          check: `(lambda c: sum(c[k] * (${at}) ** k for k in range(len(c))))([${f0}, ${f1}, ${f2} / 2${cubic ? `, ${f3} / 6` : ""}])`,
          explanation: `Write f(x) = ${cubic ? "ax³ + " : ""}bx² + cx + d. Then f(0) = d, f′(0) = c, f″(0) = 2b${cubic ? " and f‴(0) = 6a" : ""}, so f(x) = ${polyText(coeffs)}, and f(${signed(at)}) = ${signed(value)}.`,
          hints: [
            `Write f with unknown coefficients and differentiate${cubic ? " three times" : " twice"}.`,
            `f″(0) is twice the coefficient of x²${cubic ? ", and f‴(0) six times that of x³" : ""}.`,
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
