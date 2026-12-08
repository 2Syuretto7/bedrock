import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { polyAt, polyPython, polyTex, polyText } from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";

/** A number or a fraction with a true minus sign. */
const signed = (x: number | string) => String(x).replace(/-/g, "−");

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** p/q in lowest terms as the checker writes it: a whole number, or \frac with any minus sign in front. */
function fractionTex(p: number, q: number): string {
  const g = gcd(p, q) || 1;
  const sign = q < 0 ? -1 : 1;
  const [n, d] = [(sign * p) / g, (sign * q) / g];
  if (d === 1) return String(n);
  return n < 0 ? `-\\frac{${-n}}{${d}}` : `\\frac{${n}}{${d}}`;
}

/** p/q as plain text: 26/3, −1/2, 4. */
function fractionText(p: number, q: number): string {
  const g = gcd(p, q) || 1;
  const sign = q < 0 ? -1 : 1;
  const [n, d] = [(sign * p) / g, (sign * q) / g];
  return signed(d === 1 ? String(n) : `${n}/${d}`);
}

type Rule = "left" | "right" | "midpoint";
const SHIFT: Record<Rule, number> = { left: 0, right: 1, midpoint: 0.5 };

/** A Riemann sum of a polynomial: n rectangles on [a, b], each as tall as the curve at the rule's point. */
function riemann(coeffs: readonly number[], a: number, b: number, n: number, rule: Rule): number {
  const width = (b - a) / n;
  let total = 0;
  for (let k = 0; k < n; k++) total += polyAt(coeffs, a + (k + SHIFT[rule]) * width) * width;
  return total;
}

/** The exact integral of a polynomial from a to b, as a fraction p/q. */
function exactIntegral(coeffs: readonly number[], a: number, b: number): [number, number] {
  const top = coeffs.length - 1;
  // Over a common denominator: the lcm of 1 to top + 1 is small for the powers used here.
  const q = [1, 1, 2, 6, 12, 60][top + 1];
  const p = coeffs.reduce((sum, c, i) => {
    const k = top - i + 1;
    return sum + c * (q / k) * (b ** k - a ** k);
  }, 0);
  return [p, q];
}

const templates: Generator[] = [
  // The definite integral.
  quick({
    id: "calc.integral.sum",
    concept: "calc.integral",
    slot: "in-sums",
    seconds: 70,
    make(rng) {
      const quadratic = rng.int(0, 1) === 0;
      const coeffs = quadratic
        ? [rng.pick([1, 2, -1]), rng.int(-3, 3), rng.int(-2, 4)]
        : [nonZero(rng, -3, 3), rng.int(-2, 5)];
      const a = rng.int(-2, 2);
      const b = a + rng.pick([1, 2, 4]);
      const n = rng.pick([2, 4]);
      const rule = rng.pick(["left", "right", "midpoint"] as const);
      const value = n6(riemann(coeffs, a, b, n, rule));
      const width = (b - a) / n;
      const item = number(
        `What is the ${rule} Riemann sum for $\\int_{${a}}^{${b}} (${polyTex(coeffs)}) \\, dx$ with ${n} rectangles of equal width, each as tall as the curve at its ${rule === "midpoint" ? "middle" : `${rule} edge`}?`,
        value,
        {
          check: `sum((lambda x: ${polyPython(coeffs)})(${a} + (k + ${SHIFT[rule]}) * ${width}) * ${width} for k in range(${n}))`,
          explanation: `Each rectangle is ${width} wide, with heights taken at ${Array.from({ length: n }, (_, k) => signed(String(n6(a + (k + SHIFT[rule]) * width)))).join(", ")}. The heights are ${Array.from({ length: n }, (_, k) => signed(String(n6(polyAt(coeffs, a + (k + SHIFT[rule]) * width))))).join(", ")}, and their total times the width is ${signed(String(value))}.`,
          hints: [
            "How wide is each rectangle, and where is each height taken?",
            "Add the heights, then multiply by the width.",
          ],
        },
      );
      const [p, q] = exactIntegral(coeffs, a, b);
      const others = (["left", "right", "midpoint"] as const)
        .filter((r) => r !== rule)
        .map((r) => n6(riemann(coeffs, a, b, n, r)));
      return {
        ...item,
        wrong: mistakes(String(value), [...others, n6(value / width), n6(p / q)].map(String)),
      };
    },
  }),
  quick({
    id: "calc.integral.rules",
    concept: "calc.integral",
    slot: "in-rules",
    seconds: 50,
    make(rng) {
      const kind = rng.pick(["split", "reverse", "combine"] as const);
      if (kind === "combine") {
        const p = nonZero(rng, -6, 9);
        const q = nonZero(rng, -6, 9);
        const al = nonZero(rng, -4, 5);
        const be = nonZero(rng, -4, 5);
        const value = al * p + be * q;
        const sum = `${al === 1 ? "" : al === -1 ? "-" : al}f(x) ${be < 0 ? "-" : "+"} ${Math.abs(be) === 1 ? "" : Math.abs(be)}g(x)`;
        const item = number(
          `$\\int_0^2 f(x) \\, dx = ${p}$ and $\\int_0^2 g(x) \\, dx = ${q}$. What is $\\int_0^2 (${sum}) \\, dx$?`,
          value,
          {
            check: `${al} * ${p} + ${be} * (${q})`,
            explanation: `Integrals split over sums and let constants out: ${signed(String(al))} × ${signed(String(p))} + ${signed(String(be))} × ${signed(String(q))} = ${signed(String(value))}.`,
            hints: ["The integral of a sum is the sum of the integrals.", "Constants come outside."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [al * p - be * q, p + q, al + be, al * q + be * p].map(String)),
        };
      }
      const a = rng.int(-3, 1);
      const b = a + rng.int(1, 3);
      const c = b + rng.int(1, 3);
      const whole = nonZero(rng, -8, 12);
      const part = nonZero(rng, -8, 12);
      if (kind === "split") {
        const value = whole - part;
        const item = number(
          `$\\int_{${a}}^{${c}} f(x) \\, dx = ${whole}$ and $\\int_{${a}}^{${b}} f(x) \\, dx = ${part}$. What is $\\int_{${b}}^{${c}} f(x) \\, dx$?`,
          value,
          {
            check: `${whole} - (${part})`,
            explanation: `The integral from ${signed(String(a))} to ${c} is the integral to ${signed(String(b))} and then on to ${c}, so the second part is ${signed(String(whole))} − ${part < 0 ? `(${signed(String(part))})` : part} = ${signed(String(value))}.`,
            hints: [`Split the interval at ${b}.`, "The two parts add up to the whole."],
          },
        );
        return { ...item, wrong: mistakes(String(value), [whole + part, part - whole, whole, part].map(String)) };
      }
      const value = -part;
      const item = number(
        `$\\int_{${a}}^{${b}} f(x) \\, dx = ${part}$. What is $\\int_{${b}}^{${a}} f(x) \\, dx$?`,
        value,
        {
          check: `-(${part})`,
          explanation: `Swapping the ends of an integral changes its sign, as the strips are then crossed from right to left: ${signed(String(value))}.`,
          hints: ["What happens to each strip's width when the ends swap?"],
        },
      );
      return { ...item, wrong: mistakes(String(value), [part, 0, 2 * part, b - a].map(String)) };
    },
  }),
  short({
    id: "calc.integral.signed",
    concept: "calc.integral",
    slot: "in-rules",
    seconds: 90,
    make(rng) {
      const r = rng.int(1, 5);
      const b = r + rng.int(1, 4);
      const total = rng.int(0, 1) === 0;
      // The line r − x on [0, b]: a triangle r by r above the axis, then (b − r) by (b − r) below.
      const above = (r * r) / 2;
      const below = ((b - r) * (b - r)) / 2;
      const value = total ? above + below : above - below;
      return number(
        total
          ? `What is the total area between the line $y = ${r} - x$ and the $x$-axis from $x = 0$ to $x = ${b}$, counting area below the axis as positive?`
          : `What is $\\int_0^{${b}} (${r} - x) \\, dx$?`,
        value,
        {
          check: total ? `${r} ** 2 / 2 + (${b} - ${r}) ** 2 / 2` : `${r} * ${b} - ${b} ** 2 / 2`,
          explanation: `The line crosses the axis at ${r}. Above it, from 0 to ${r}, is a triangle of area ${r} × ${r} / 2 = ${above}; below it, from ${r} to ${b}, a triangle of area ${b - r} × ${b - r} / 2 = ${below}. ${total ? `Counting both as positive gives ${value}.` : `The integral counts the second as negative: ${above} − ${below} = ${signed(String(value))}.`}`,
          hints: ["Where does the line cross the axis?", "Each piece is a triangle."],
        },
      );
    },
  }),

  // The fundamental theorem.
  quick({
    id: "calc.ftc.power",
    concept: "calc.ftc",
    slot: "ftc-theorem",
    seconds: 55,
    make(rng) {
      for (;;) {
        const k = rng.int(1, 4);
        const m = rng.int(1, 3);
        const a = rng.int(0, 2);
        const b = a + rng.int(1, 2);
        if (k === 1 && m === 2 && a === 1 && b === 3) continue;
        const p = k * (b ** (m + 1) - a ** (m + 1));
        const q = m + 1;
        const integrand = `${k === 1 ? "" : k}x${m === 1 ? "" : `^${m}`}`;
        const item = expression(`What is $\\int_{${a}}^{${b}} ${integrand} \\, dx$?`, fractionTex(p, q), {
          check: `${F}(${p}, ${q})`,
          explanation: `${polyText([k, ...Array(m + 1).fill(0)])}/${m + 1} has derivative ${polyText([k, ...Array(m).fill(0)])}, so the integral is its value at ${b} minus its value at ${a}: ${fractionText(p, q)}.`,
          hints: [
            "Raise the power by one and divide by the new power.",
            `Subtract the value at ${a} from the value at ${b}.`,
          ],
        });
        const wrong = [
          fractionTex(p, 1),
          fractionTex(k * b ** (m + 1), q),
          fractionTex(k * m * (b ** (m - 1) - a ** (m - 1)), 1),
          fractionTex(p, q + 1),
        ];
        return { ...item, wrong: mistakes(fractionTex(p, q), wrong) };
      }
    },
  }),
  quick({
    id: "calc.ftc.accumulate",
    concept: "calc.ftc",
    slot: "ftc-theorem",
    seconds: 50,
    make(rng) {
      const coeffs = [nonZero(rng, -3, 3), rng.int(-4, 4), rng.int(-5, 5)];
      const c = rng.int(-2, 2);
      const v = nonZero(rng, -3, 3);
      const value = polyAt(coeffs, v);
      const item = number(`$F(x) = \\int_{${c}}^{x} (${polyTex(coeffs, "t")}) \\, dt$. What is $F'(${v})$?`, value, {
        check: `(lambda t: ${polyPython(coeffs, "t")})(${v})`,
        explanation: `By the fundamental theorem the area so far grows at the rate of the curve's height, so F′(x) is the function inside at x, whatever the lower end: F′(${signed(String(v))}) = ${signed(String(value))}.`,
        hints: ["What is the derivative of the area so far?", `Put ${v} into the function inside the integral.`],
      });
      const [p, q] = exactIntegral(coeffs, c, v);
      const slope = 2 * coeffs[0] * v + coeffs[1];
      return {
        ...item,
        wrong: mistakes(String(value), [n6(p / q), slope, polyAt(coeffs, c), value - polyAt(coeffs, c)].map(String)),
      };
    },
  }),
  short({
    id: "calc.ftc.rate",
    concept: "calc.ftc",
    slot: "ftc-change",
    seconds: 90,
    make(rng) {
      const A = rng.int(0, 2);
      const B = rng.int(0, 3);
      const C = rng.int(1, 6);
      const t1 = rng.int(0, 2);
      const t2 = t1 + rng.int(1, 3);
      const rate = [3 * A, 2 * B, C];
      const total = (t: number) => A * t ** 3 + B * t ** 2 + C * t;
      const value = total(t2) - total(t1);
      const story = rng.pick([
        ["Water flows into a tank at", "litres a minute", "minutes after a tap is opened", "How many litres flow in"],
        [
          "A cyclist's speed is",
          "metres a second",
          "seconds after the start",
          "How many metres does the cyclist cover",
        ],
        [
          "A server receives requests at",
          "thousand a minute",
          "minutes after midnight",
          "How many thousand requests arrive",
        ],
      ] as const);
      return number(
        `${story[0]} $${polyTex(rate, "t")}$ ${story[1]}, $t$ ${story[2]}. ${story[3]} between $t = ${t1}$ and $t = ${t2}$?`,
        value,
        {
          check: `(lambda T: T(${t2}) - T(${t1}))(lambda t: ${A} * t ** 3 + ${B} * t ** 2 + ${C} * t)`,
          explanation: `The total is the integral of the rate. ${polyText([A, B, C, 0], "t")} has derivative ${polyText(rate, "t")}, so it is its value at ${t2} minus its value at ${t1}: ${total(t2)} − ${total(t1)} = ${value}.`,
          hints: ["The total change is the integral of the rate.", "Find a function whose derivative is the rate."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
