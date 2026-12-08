import "server-only";
import { mistakes } from "@/content/algebra";
import { polyPython, polyTex, polyText, polyTimes, signed } from "@/content/calculus";
import { number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const MATH = "__import__('math')";
const REDUCE = "__import__('functools').reduce";

/** A whole number from lo to hi other than those listed. */
function other(rng: Rng, lo: number, hi: number, not: number[]): number {
  for (;;) {
    const n = rng.int(lo, hi);
    if (!not.includes(n)) return n;
  }
}

/** A fraction that cancels at x = r: its top, its bottom, the factor left after cancelling, and its limit. */
function cancelling(rng: Rng): {
  top: number[];
  r: number;
  left: string;
  leftPython: string;
  limit: number;
  slip: number;
} {
  const r = other(rng, -6, 6, [0]);
  if (rng.int(0, 2) === 0) {
    // (x³ − r³) / (x − r) = x² + rx + r².
    return {
      top: [1, 0, 0, -(r ** 3)],
      r,
      left: polyText([1, r, r * r]),
      leftPython: polyPython([1, r, r * r]),
      limit: 3 * r * r,
      slip: r * r,
    };
  }
  const s = other(rng, -7, 7, [r]);
  return {
    top: polyTimes([1, -r], [1, -s]),
    r,
    left: polyText([1, -s]),
    leftPython: polyPython([1, -s]),
    limit: r - s,
    slip: r + s,
  };
}

const bottomTex = (r: number) => polyTex([1, -r]);

const templates: Generator[] = [
  // Limits.
  quick({
    id: "calc.limits.cancel",
    concept: "calc.limits",
    slot: "lm-limits",
    seconds: 50,
    make(rng) {
      const c = cancelling(rng);
      const item = number(`What is $\\lim_{x \\to ${c.r}} \\dfrac{${polyTex(c.top)}}{${bottomTex(c.r)}}$?`, c.limit, {
        check: `(lambda x: ${c.leftPython})(${c.r})`,
        explanation: `The top is 0 at x = ${signed(c.r)}, so ${polyText([1, -c.r])} is a factor of it, and for x ≠ ${signed(c.r)} the fraction is ${c.left}. That tends to its value at ${signed(c.r)}, which is ${signed(c.limit)}.`,
        hints: ["Putting x in gives 0 ÷ 0: factorise the top.", "Cancel the factor the top and the bottom share."],
      });
      return {
        ...item,
        wrong: mistakes(String(c.limit), ["0", String(-c.limit), String(c.slip), String(c.limit + 1)]),
      };
    },
  }),
  quick({
    id: "calc.limits.infinity",
    concept: "calc.limits",
    slot: "lm-laws",
    seconds: 45,
    make(rng) {
      const d = rng.int(1, 3);
      const q = rng.pick([1, 2, 4, 5]);
      const m = rng.int(1, 6) * (rng.int(0, 1) === 0 ? 1 : -1);
      const lower = rng.int(0, 2) === 0;
      // The bottom: q x^d plus smaller terms; the top: m q x^d, or a lower power when the limit is 0.
      const bottom = [q, ...Array.from({ length: d }, () => rng.int(-9, 9))];
      bottom[d] = bottom[d] === 0 ? 5 : bottom[d];
      const top = lower
        ? [0, ...Array.from({ length: d }, () => rng.int(1, 9))]
        : [m * q, ...Array.from({ length: d }, () => rng.int(-9, 9))];
      const value = lower ? 0 : m;
      const item = number(`What is $\\lim_{x \\to \\infty} \\dfrac{${polyTex(top)}}{${polyTex(bottom)}}$?`, value, {
        check: `round((lambda x: (${polyPython(top)}) / (${polyPython(bottom)}))(1e9), 6)`,
        explanation: lower
          ? `The top's highest power is below the bottom's x^${d}, so dividing both by x^${d} leaves the top tending to 0 and the bottom to ${q}: the limit is 0.`
          : `Dividing top and bottom by x^${d} leaves ${m * q} on top and ${q} below as x grows, the other terms tending to 0: ${m * q} ÷ ${q} = ${m}.`,
        hints: ["Divide top and bottom by the highest power of x in the bottom.", "Which terms tend to 0?"],
      });
      return {
        ...item,
        wrong: mistakes(String(value), lower ? ["1", String(top[1]), String(q)] : ["0", String(m * q), String(q)]),
      };
    },
  }),
  short({
    id: "calc.limits.delta",
    concept: "calc.limits",
    slot: "lm-limits",
    seconds: 75,
    make(rng) {
      const m = rng.pick([2, 4, 5, 8, 10, 20, 25]) * (rng.int(0, 2) === 0 ? -1 : 1);
      const b = rng.int(-9, 9);
      const a = rng.int(-4, 6);
      const eps = rng.pick([0.1, 0.2, 0.5, 0.01, 0.05]);
      const limit = m * a + b;
      const value = Number((eps / Math.abs(m)).toFixed(6));
      const near = polyTex([1, -a]);
      const gap = limit === 0 ? polyTex([m, b]) : `(${polyTex([m, b])}) ${limit < 0 ? `+ ${-limit}` : `- ${limit}`}`;
      return number(
        `$\\lim_{x \\to ${a}} (${polyTex([m, b])}) = ${limit}$. What is the largest $\\delta$ for which $0 < |${near}| < \\delta$ guarantees $|${gap}| < ${eps}$?`,
        value,
        {
          check: `${eps} / abs(${m})`,
          explanation: `The gap between ${polyText([m, b])} and ${signed(limit)} is ${Math.abs(m)}|${polyText([1, -a])}|, which is below ${eps} exactly when |${polyText([1, -a])}| < ${eps} ÷ ${Math.abs(m)} = ${value}.`,
          hints: ["Write the gap in terms of x − a.", "Divide the tolerance by the size of the slope."],
        },
      );
    },
  }),
  short({
    id: "calc.limits.trig",
    concept: "calc.limits",
    slot: "lm-laws",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["sin", "tan", "ratio", "cos"] as const);
      const b = rng.pick([1, 2, 4, 5]);
      const a = rng.int(2, 9);
      if (kind === "cos") {
        const value = (a * a) / 2;
        return number(`What is $\\lim_{x \\to 0} \\dfrac{1 - \\cos ${a}x}{x^2}$?`, value, {
          check: `(lambda x: 2 * ${MATH}.sin(${a} * x / 2) ** 2 / x ** 2)(1e-7)`,
          explanation: `1 − cos ${a}x = 2 sin²(${a}x/2), so the fraction is 2 × (sin(${a}x/2) ÷ x)², and sin(${a}x/2) ÷ x tends to ${a}/2. So the limit is 2 × (${a}/2)² = ${value}.`,
          hints: [`Write 1 − cos ${a}x using sin(${a}x/2).`, "Then use sin t ÷ t → 1."],
        });
      }
      const value = a / b;
      const below = b === 1 ? "x" : `${b}x`;
      if (kind === "ratio") {
        const c = rng.pick([2, 4, 5].filter((v) => v !== a));
        const ratio = a / c;
        return number(`What is $\\lim_{x \\to 0} \\dfrac{\\sin ${a}x}{\\sin ${c}x}$?`, ratio, {
          check: `(lambda x: ${MATH}.sin(${a} * x) / ${MATH}.sin(${c} * x))(1e-7)`,
          explanation: `Write it as (sin ${a}x ÷ ${a}x) × (${c}x ÷ sin ${c}x) × (${a} ÷ ${c}). The first two tend to 1, so the limit is ${a} ÷ ${c} = ${ratio}.`,
          hints: ["Use sin t ÷ t → 1 as t → 0, twice.", `Multiply and divide by ${a}x and by ${c}x.`],
        });
      }
      const fn = kind === "sin" ? "\\sin" : "\\tan";
      return number(`What is $\\lim_{x \\to 0} \\dfrac{${fn} ${a}x}{${below}}$?`, value, {
        check: `(lambda x: ${MATH}.${kind}(${a} * x) / (${b} * x))(1e-7)`,
        explanation:
          kind === "sin"
            ? `sin ${a}x ÷ ${below} = (sin ${a}x ÷ ${a}x) × ${a}/${b}, and sin ${a}x ÷ ${a}x → 1, so the limit is ${a}/${b} = ${value}.`
            : `tan ${a}x = sin ${a}x ÷ cos ${a}x, and cos ${a}x → 1, so this behaves as sin ${a}x ÷ ${below}, which tends to ${a}/${b} = ${value}.`,
        hints: ["Make the angle and the bottom match, as in sin t ÷ t.", "sin t ÷ t → 1 as t → 0."],
      });
    },
  }),

  // Continuity.
  quick({
    id: "calc.continuity.fill",
    concept: "calc.continuity",
    slot: "ct-continuity",
    seconds: 50,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const r = rng.pick([1, 4, 16, 25, 100]);
        const root = Math.sqrt(r);
        const value = 1 / (2 * root);
        const item = number(
          `$f(x) = \\dfrac{\\sqrt{x} - ${root}}{x - ${r}}$ for $x \\ne ${r}$. What value must $f(${r})$ be given for $f$ to be continuous at ${r}?`,
          value,
          {
            check: `1 / (${MATH}.sqrt(${r}) + ${root})`,
            explanation: `x − ${r} = (√x − ${root})(√x + ${root}), so for x ≠ ${r} the function is 1 ÷ (√x + ${root}), which tends to 1 ÷ ${2 * root} = ${value}. Continuity needs f(${r}) to be that limit.`,
            hints: ["Write the bottom as a difference of two squares.", "Continuity means the value equals the limit."],
          },
        );
        return { ...item, wrong: mistakes(String(value), ["0", String(2 * root), String(1 / root)]) };
      }
      const c = cancelling(rng);
      const item = number(
        `$f(x) = \\dfrac{${polyTex(c.top)}}{${bottomTex(c.r)}}$ for $x \\ne ${c.r}$. What value must $f(${c.r})$ be given for $f$ to be continuous at ${c.r}?`,
        c.limit,
        {
          check: `(lambda x: ${c.leftPython})(${c.r})`,
          explanation: `For x ≠ ${signed(c.r)} the fraction cancels to ${c.left}, which tends to ${signed(c.limit)} as x → ${signed(c.r)}. Giving f(${signed(c.r)}) that value fills the hole.`,
          hints: ["Factorise the top and cancel.", "Continuity means the value equals the limit."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(c.limit), ["0", String(-c.limit), String(c.slip), String(c.limit + 1)]),
      };
    },
  }),
  quick({
    id: "calc.continuity.piecewise",
    concept: "calc.continuity",
    slot: "ct-continuity",
    seconds: 55,
    make(rng) {
      const a = other(rng, -4, 5, [0]);
      const b = other(rng, -3, 3, [0]);
      const c = rng.int(-9, 9);
      const p = other(rng, -3, 4, [0]);
      const value = b * p * p + c - a * p;
      const item = number(
        `$f(x) = ${polyTex([a, 0])} + k$ for $x < ${p}$, and $f(x) = ${polyTex([b, 0, c])}$ for $x \\ge ${p}$. For which $k$ is $f$ continuous at ${p}?`,
        value,
        {
          check: `(${b}) * (${p}) ** 2 + (${c}) - (${a}) * (${p})`,
          explanation: `From the right f tends to f(${signed(p)}) = ${signed(b * p * p + c)}. From the left it tends to ${signed(a * p)} + k. They agree when k = ${signed(b * p * p + c)} − ${a * p < 0 ? `(${signed(a * p)})` : a * p} = ${signed(value)}.`,
          hints: [`Work out f(${p}) from the second piece.`, `Make the first piece's value at ${p} match it.`],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(b * p * p + c), String(b * p * p + c + a * p), String(-value)]),
      };
    },
  }),
  short({
    id: "calc.continuity.bisect",
    concept: "calc.continuity",
    slot: "ct-ivt",
    seconds: 120,
    make(rng) {
      const squares = [4, 9, 16, 25, 36, 49, 64];
      const n = other(rng, 3, 60, squares);
      const lo = Math.floor(Math.sqrt(n));
      const steps = rng.int(2, 4);
      const left = rng.int(0, 1) === 0;
      let [a, b] = [lo, lo + 1];
      const trail: string[] = [];
      for (let k = 0; k < steps; k++) {
        const m = (a + b) / 2;
        if (m * m - n > 0) b = m;
        else a = m;
        trail.push(`[${a}, ${b}]`);
      }
      const value = left ? a : b;
      return number(
        `Bisection solves $x^2 - ${n} = 0$ starting from $[${lo}, ${lo + 1}]$. Each step looks at the midpoint $m$ and keeps $[a, m]$ or $[m, b]$, whichever has values of opposite signs at its ends. After ${steps} steps the interval is $[a, b]$. What is $${left ? "a" : "b"}$?`,
        value,
        {
          check: `${REDUCE}(lambda ab, _: (ab[0], (ab[0] + ab[1]) / 2) if ((ab[0] + ab[1]) / 2) ** 2 - ${n} > 0 else ((ab[0] + ab[1]) / 2, ab[1]), range(${steps}), (${lo}, ${lo + 1}))[${left ? 0 : 1}]`,
          explanation: `The value is negative at ${lo} and positive at ${lo + 1}. A positive value at the midpoint replaces the right end, a negative one the left: the intervals are ${trail.join(", ")}. So ${left ? "a" : "b"} = ${value}, and √${n} = ${Math.sqrt(n).toFixed(4)}… lies inside.`,
          hints: ["Work out m² − n at each midpoint.", "A positive value means the root is to the left of m."],
        },
      );
    },
  }),
  slow({
    id: "calc.continuity.write",
    concept: "calc.continuity",
    slot: "ct-ivt",
    make(rng) {
      const spec = rng.pick([
        {
          name: "cube_root",
          params: "y",
          ask: "returns the cube root of the number `y >= 1`, by bisection on `[0, y]` until the interval is shorter than `1e-9`",
          arg: other(rng, 2, 60, [8, 27]),
          exact: (y: number) => {
            let [lo, hi] = [0, y];
            while (hi - lo > 1e-9) {
              const m = (lo + hi) / 2;
              if (m ** 3 < y) lo = m;
              else hi = m;
            }
            return (lo + hi) / 2;
          },
          tests: "for y in [1, 8, 9.5, 1000]:\n        expect_equal(abs(cube_root(y) - y ** (1 / 3)) < 1e-6, True)",
          body: "lo, hi = 0, y\n    while hi - lo > 1e-9:\n        mid = (lo + hi) / 2\n        if mid ** 3 < y:\n            lo = mid\n        else:\n            hi = mid\n    return (lo + hi) / 2",
        },
        {
          name: "solve_x_exp",
          params: "y",
          ask: "returns the `x` in `[0, y]` with `x * math.exp(x) == y`, for a number `y > 0`, by bisection until the interval is shorter than `1e-9`. (`x * math.exp(x)` rises with `x`, from 0 at 0 to more than `y` at `y`.)",
          arg: rng.int(1, 20),
          exact: (y: number) => {
            let [lo, hi] = [0, y];
            while (hi - lo > 1e-9) {
              const m = (lo + hi) / 2;
              if (m * Math.exp(m) < y) lo = m;
              else hi = m;
            }
            return (lo + hi) / 2;
          },
          tests:
            "for y in [0.5, 1, 4, 20]:\n        x = solve_x_exp(y)\n        expect_equal(abs(x * math.exp(x) - y) < 1e-6, True)\n    expect_equal(abs(solve_x_exp(math.e) - 1) < 1e-6, True)",
          body: "lo, hi = 0, y\n    while hi - lo > 1e-9:\n        mid = (lo + hi) / 2\n        if mid * math.exp(mid) < y:\n            lo = mid\n        else:\n            hi = mid\n    return (lo + hi) / 2",
        },
        {
          name: "cos_fixed",
          params: "c",
          ask: "returns the `x` in `[0, 2]` with `math.cos(x) == c * x`, for a number `0 < c <= 5`, by bisection until the interval is shorter than `1e-9`. (`math.cos(x) - c * x` is positive at 0 and negative at 2, and falls between.)",
          arg: rng.pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]),
          exact: (c: number) => {
            let [lo, hi] = [0, 2];
            while (hi - lo > 1e-9) {
              const m = (lo + hi) / 2;
              if (Math.cos(m) - c * m > 0) lo = m;
              else hi = m;
            }
            return (lo + hi) / 2;
          },
          tests:
            "for c in [0.5, 1, 2.5, 5]:\n        x = cos_fixed(c)\n        expect_equal(abs(math.cos(x) - c * x) < 1e-6, True)\n        expect_equal(0 <= x <= 2, True)",
          body: "lo, hi = 0, 2\n    while hi - lo > 1e-9:\n        mid = (lo + hi) / 2\n        if math.cos(mid) - c * mid > 0:\n            lo = mid\n        else:\n            hi = mid\n    return (lo + hi) / 2",
        },
      ]);
      const printed = String(Number(spec.exact(spec.arg).toFixed(6))).replace(/^(\d+)$/, "$1.0");
      const header = spec.name === "cube_root" ? "" : "import math\n\n\n";
      return program(
        `Define \`${spec.name}(${spec.params})\` that ${spec.ask}. Then print \`round(${spec.name}(${spec.arg}), 6)\`.`,
        {
          fileName: `${spec.name}.py`,
          starterCode: `${header}def ${spec.name}(${spec.params}):\n    return 0\n`,
          tests: `import math\n\n\ndef test_values():\n    ${spec.tests}\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(printed + "\n")})\n`,
        },
        `${header}def ${spec.name}(${spec.params}):\n    ${spec.body}\n\n\nprint(round(${spec.name}(${spec.arg}), 6))\n`,
        [
          "Keep an interval whose ends give values on opposite sides of the target.",
          "Halve it, and keep the half that still straddles the target.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
