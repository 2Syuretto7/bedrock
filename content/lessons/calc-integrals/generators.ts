import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import {
  FRACTION as F,
  fractionTex,
  fractionText,
  MATH,
  polyAt,
  polyPython,
  polyTex,
  polyText,
  signed,
  simpsonPython as simpson,
  sup,
} from "@/content/calculus";
import { expression, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A number as it is typed: at most six decimals, without float noise. */
const n6 = (x: number) => Number(x.toFixed(6));

type Rule = "left" | "right" | "midpoint";
const SHIFT: Record<Rule, number> = { left: 0, right: 1, midpoint: 0.5 };

/** A Riemann sum of a polynomial: n rectangles on [a, b], each as tall as the curve at the rule's point. */
function riemann(coeffs: readonly number[], a: number, b: number, n: number, rule: Rule): number {
  const width = (b - a) / n;
  let total = 0;
  for (let k = 0; k < n; k++) total += polyAt(coeffs, a + (k + SHIFT[rule]) * width) * width;
  return total;
}

/** The trapezium rule for a polynomial with n strips on [a, b]. */
function trapezium(coeffs: readonly number[], a: number, b: number, n: number): number {
  const h = (b - a) / n;
  let total = (polyAt(coeffs, a) + polyAt(coeffs, b)) / 2;
  for (let k = 1; k < n; k++) total += polyAt(coeffs, a + k * h);
  return total * h;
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
          explanation: `Each rectangle is ${width} wide, with heights taken at ${Array.from({ length: n }, (_, k) => signed(n6(a + (k + SHIFT[rule]) * width))).join(", ")}. The heights are ${Array.from({ length: n }, (_, k) => signed(n6(polyAt(coeffs, a + (k + SHIFT[rule]) * width)))).join(", ")}, and their total times the width is ${signed(value)}.`,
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
    id: "calc.integral.area",
    concept: "calc.integral",
    slot: "in-sums",
    seconds: 50,
    make(rng) {
      // A line that stays on or above the axis over [a, b]: the region is a trapezium.
      for (;;) {
        const m = nonZero(rng, -3, 3);
        const c = rng.int(0, 9);
        const a = rng.int(0, 3);
        const b = a + rng.int(1, 4);
        const [ya, yb] = [m * a + c, m * b + c];
        if (ya < 0 || yb < 0 || ya === yb) continue;
        const value = ((ya + yb) * (b - a)) / 2;
        const item = number(
          `What is $\\int_{${a}}^{${b}} (${polyTex([m, c])}) \\, dx$? The line stays on or above the axis there, so the region under it is a trapezium.`,
          value,
          {
            check: simpson(`lambda x: ${polyPython([m, c])}`, a, b),
            explanation: `The region is a trapezium with parallel sides ${ya} and ${yb}, the line's heights at ${a} and ${b}, and width ${b - a}: (${ya} + ${yb}) / 2 × ${b - a} = ${value}.`,
            hints: [
              `How tall is the line at ${a}, and at ${b}?`,
              "A trapezium's area is the average of its parallel sides times its width.",
            ],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [(ya + yb) * (b - a), ya * (b - a), yb * (b - a), (ya + yb) / 2].map(String)),
        };
      }
    },
  }),
  short({
    id: "calc.integral.signed",
    concept: "calc.integral",
    slot: "in-sums",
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
          check: simpson(total ? `lambda x: abs(${r} - x)` : `lambda x: ${r} - x`, 0, b, 2 * b),
          explanation: `The line crosses the axis at ${r}. Above it, from 0 to ${r}, is a triangle of area ${r} × ${r} / 2 = ${above}; below it, from ${r} to ${b}, a triangle of area ${b - r} × ${b - r} / 2 = ${below}. ${total ? `Counting both as positive gives ${value}.` : `The integral counts the second as negative: ${above} − ${below} = ${signed(value)}.`}`,
          hints: ["Where does the line cross the axis?", "Each piece is a triangle."],
        },
      );
    },
  }),

  // Properties of the integral.
  quick({
    id: "calc.integral.rules",
    concept: "calc.integral-properties",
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
            explanation: `Integrals split over sums and let constants out: ${signed(al)} × ${signed(p)} + ${signed(be)} × ${signed(q)} = ${signed(value)}.`,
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
            explanation: `The integral from ${signed(a)} to ${c} is the integral to ${signed(b)} and then on to ${c}, so the second part is ${signed(whole)} − ${part < 0 ? `(${signed(part)})` : part} = ${signed(value)}.`,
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
          explanation: `Swapping the ends of an integral changes its sign, as the strips are then crossed from right to left: ${signed(value)}.`,
          hints: ["What happens to each strip's width when the ends swap?"],
        },
      );
      return { ...item, wrong: mistakes(String(value), [part, 0, 2 * part, b - a].map(String)) };
    },
  }),
  quick({
    id: "calc.integral-properties.symmetric",
    concept: "calc.integral-properties",
    slot: "in-rules",
    seconds: 60,
    make(rng) {
      // p x³ + q x² + r x + s on [−a, a]: the odd terms cancel, the even ones count twice.
      for (;;) {
        const p = nonZero(rng, -3, 3);
        const q = rng.pick([-6, -3, 0, 3, 6]);
        const r = rng.int(-5, 5);
        const s = rng.int(-4, 4);
        const a = rng.int(1, 3);
        if (q === 0 && s === 0) continue;
        const coeffs = [p, q, r, s];
        const value = 2 * ((q * a ** 3) / 3 + s * a);
        const half = value / 2;
        const [whole, wq] = exactIntegral(coeffs, 0, a);
        const item = number(`What is $\\int_{-${a}}^{${a}} (${polyTex(coeffs)}) \\, dx$?`, value, {
          check: simpson(`lambda x: ${polyPython(coeffs)}`, -a, a),
          explanation: `The odd terms, ${polyText([p, 0, r, 0])}, have as much area below the axis as above it over [−${a}, ${a}], so they give 0. The even terms, ${polyText([q, 0, s])}, count twice their integral from 0 to ${a}: 2 × ${signed(half)} = ${signed(value)}.`,
          hints: ["Which terms are odd functions?", `The even terms give twice their integral from 0 to ${a}.`],
        });
        return {
          ...item,
          wrong: mistakes(String(value), [0, half, n6((2 * whole) / wq), -value].map(String)),
        };
      }
    },
  }),
  short({
    id: "calc.integral-properties.bounds",
    concept: "calc.integral-properties",
    slot: "in-rules",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["root", "reciprocal", "square"] as const);
      const upper = rng.int(0, 1) === 0;
      const word = upper ? "upper" : "lower";
      const which = upper ? "greatest" : "least";
      let tex: string;
      let python: string;
      let a: number;
      let b: number;
      let at: number;
      let [p, q] = [0, 1];
      if (kind === "root") {
        const lo = rng.int(upper ? 0 : 1, 3);
        const hi = lo + rng.int(1, 3);
        [a, b] = [lo * lo, hi * hi];
        tex = "\\sqrt{x}";
        python = `lambda x: ${MATH}.sqrt(x)`;
        at = upper ? b : a;
        p = (upper ? hi : lo) * (b - a);
      } else if (kind === "reciprocal") {
        a = rng.int(1, 4);
        b = a + rng.int(1, 4);
        tex = "\\frac{1}{x}";
        python = "lambda x: 1 / x";
        at = upper ? a : b;
        [p, q] = [b - a, at];
      } else {
        const c = rng.int(1, 5);
        a = rng.int(0, 3);
        b = a + rng.int(1, 3);
        tex = `x^2 + ${c}`;
        python = `lambda x: x * x + ${c}`;
        at = upper ? b : a;
        p = (at * at + c) * (b - a);
      }
      const answer = fractionTex(p, q);
      // The bound from the function's least or greatest value on a fine grid of [a, b], in exact fractions.
      const grid = `(${python})(${F}(${a}) + ${F}(${b - a}, 600) * k) for k in range(601)`;
      return expression(
        `What ${word} bound for $\\int_{${a}}^{${b}} ${tex} \\, dx$ does the ${which} value of $${tex}$ on $[${a}, ${b}]$ give?`,
        answer,
        {
          check: `float(${upper ? "max" : "min"}(${grid}) * ${b - a})`,
          explanation: `f is ${(kind === "reciprocal") === upper ? "decreasing" : "increasing"} on [${a}, ${b}], so its ${which} value there is f(${at}). The region lies ${upper ? "under" : "over"} a rectangle that tall and ${b - a} wide, so the integral is at ${upper ? "most" : "least"} ${fractionText(p, q)}.`,
          hints: [
            `Where on [${a}, ${b}] is f ${upper ? "largest" : "smallest"}?`,
            "Multiply that value by the width of the interval.",
          ],
        },
      );
    },
  }),

  // Working integrals out numerically.
  quick({
    id: "calc.numerical-integration.trapezium",
    concept: "calc.numerical-integration",
    slot: "ni-rules",
    seconds: 70,
    make(rng) {
      const coeffs = rng.pick([true, false])
        ? [rng.pick([1, -1, 2]), rng.int(-3, 3), rng.int(-2, 4)]
        : [1, rng.int(-2, 2), rng.int(-3, 3), rng.int(-2, 4)];
      const a = rng.int(-2, 1);
      const n = rng.pick([2, 4]);
      const b = a + rng.pick([2, 4]);
      const h = (b - a) / n;
      const value = n6(trapezium(coeffs, a, b, n));
      const ends = [polyAt(coeffs, a), polyAt(coeffs, b)];
      const inner = Array.from({ length: n - 1 }, (_, k) => polyAt(coeffs, a + (k + 1) * h));
      const item = number(
        `What does the trapezium rule with ${n} strips give for $\\int_{${a}}^{${b}} (${polyTex(coeffs)}) \\, dx$?`,
        value,
        {
          check: `float((lambda f, a, h, n: h * ((f(a) + f(a + n * h)) / 2 + sum(f(a + k * h) for k in range(1, n))))(lambda x: ${polyPython(coeffs)}, ${F}(${a}), ${F}(${b - a}, ${n}), ${n}))`,
          explanation: `Each strip is ${h} wide. The end values are ${ends.map((v) => signed(n6(v))).join(" and ")}, which count half, and the inner ones ${inner.map((v) => signed(n6(v))).join(", ")}, which count fully: T = ${h} × (${signed(n6((ends[0] + ends[1]) / 2))} + ${signed(n6(inner.reduce((s, v) => s + v, 0)))}) = ${signed(value)}.`,
          hints: ["Halve the two end values and add the inner ones.", "Multiply by the width of a strip."],
        },
      );
      const [p, q] = exactIntegral(coeffs, a, b);
      const unhalved = n6(h * (ends[0] + ends[1] + inner.reduce((s, v) => s + v, 0)));
      return {
        ...item,
        wrong: mistakes(
          String(value),
          [unhalved, n6(riemann(coeffs, a, b, n, "midpoint")), n6(riemann(coeffs, a, b, n, "left")), n6(p / q)].map(
            String,
          ),
        ),
      };
    },
  }),
  quick({
    id: "calc.numerical-integration.simpson",
    concept: "calc.numerical-integration",
    slot: "ni-rules",
    seconds: 75,
    make(rng) {
      // Simpson's rule with 2 strips of whole width h: (h/3)(f(a) + 4 f(a + h) + f(b)).
      const coeffs = rng.pick([true, false])
        ? [1, 0, rng.int(-3, 3), rng.int(-4, 4), rng.int(-3, 5)]
        : [rng.pick([1, 2, -1]), rng.int(-3, 3), rng.int(-2, 4)];
      const a = rng.int(-2, 1);
      const h = rng.int(1, 2);
      const b = a + 2 * h;
      const [f0, f1, f2] = [polyAt(coeffs, a), polyAt(coeffs, a + h), polyAt(coeffs, b)];
      const p = h * (f0 + 4 * f1 + f2);
      const answer = fractionTex(p, 3);
      const item = expression(
        `What does Simpson's rule with 2 strips give for $\\int_{${a}}^{${b}} (${polyTex(coeffs)}) \\, dx$?`,
        answer,
        {
          check: simpson(`lambda x: ${polyPython(coeffs)}`, a, b),
          explanation: `Each strip is ${h} wide, and the values at ${a}, ${a + h} and ${b} are ${[f0, f1, f2].map(signed).join(", ")}. With weights 1, 4 and 1, S = (${h}/3) × (${signed(f0)} + 4 × ${signed(f1)} + ${signed(f2)}) = ${fractionText(p, 3)}.`,
          hints: ["The weights are 1, 4, 1, times h/3.", "Put in the values at the two ends and the middle."],
        },
      );
      const [ip, iq] = exactIntegral(coeffs, a, b);
      const wrong = [
        fractionTex(h * (f0 + 2 * f1 + f2), 3),
        fractionTex(h * (f0 + 4 * f1 + f2), 6),
        fractionTex(h * (f0 + 2 * f1 + f2), 2),
        fractionTex(ip, iq),
      ];
      return { ...item, wrong: mistakes(answer, wrong) };
    },
  }),
  short({
    id: "calc.numerical-integration.strips",
    concept: "calc.numerical-integration",
    slot: "ni-rules",
    seconds: 100,
    make(rng) {
      const M = rng.int(1, 6);
      const L = rng.int(1, 3);
      const d = rng.int(2, 6);
      // The trapezium rule's bound M L h² / 12 with h = L / n, that is M L³ / (12 n²).
      let n = 1;
      while (M * L ** 3 * 10 ** d >= 12 * n * n) n++;
      return number(
        `The trapezium rule on an interval of length ${L} with $n$ strips is out by at most $\\frac{M L h^2}{12}$, where $h = \\frac{${L}}{n}$ and $|f''| \\le M$. For a function with $M = ${M}$, what is the smallest $n$ that makes that bound less than $10^{-${d}}$?`,
        n,
        {
          check: `next(n for n in range(1, 10 ** 6) if ${F}(${M} * ${L ** 3}, 12 * n * n) < ${F}(1, 10 ** ${d}))`,
          explanation: `The bound is ${M} × ${L}³ / (12n²) = ${fractionText(M * L ** 3, 12)} / n². It falls below 10⁻${sup(d)} once n² > ${fractionText(M * L ** 3 * 10 ** d, 12)}, which first happens at n = ${n}.`,
          hints: ["Put h = L/n into the bound.", "Solve for n², then take the square root and round up."],
        },
      );
    },
  }),
];

export const generators = generated(templates);
