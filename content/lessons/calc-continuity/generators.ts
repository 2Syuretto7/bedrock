import "server-only";
import { mistakes } from "@/content/algebra";
import { cancelling, MATH, other, polyPython, polyTex, polyText, rounded, signed } from "@/content/calculus";
import { number, program, quick, short, slow } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const REDUCE = "__import__('functools').reduce";

const bottomTex = (r: number) => polyTex([1, -r]);

/** a(x − h)² + k as TeX, and as text for an explanation. */
function vertexTex(a: number, h: number, k: number): string {
  const lead = a === 1 ? "" : a === -1 ? "-" : String(a);
  const square = h === 0 ? "x^2" : `(${polyTex([1, -h])})^2`;
  return k === 0 ? `${lead}${square}` : `${lead}${square} ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
}
function vertexText(a: number, h: number, k: number): string {
  const lead = a === 1 ? "" : a === -1 ? "−" : String(a);
  const square = h === 0 ? "x²" : `(${polyText([1, -h])})²`;
  return k === 0 ? `${lead}${square}` : `${lead}${square} ${k < 0 ? "−" : "+"} ${Math.abs(k)}`;
}

/** Functions on intervals, and whether the extreme value theorem's conditions hold for them. */
const EVT_CASES: { tex: string; holds: boolean }[] = [
  { tex: "x^2 \\text{ on } [-1, 2]", holds: true },
  { tex: "\\sin x \\text{ on } [0, 10]", holds: true },
  { tex: "e^x \\text{ on } [0, 1]", holds: true },
  { tex: "|x| \\text{ on } [-3, 3]", holds: true },
  { tex: "\\tfrac{1}{x} \\text{ on } [1, 2]", holds: true },
  { tex: "\\sqrt{x} \\text{ on } [0, 4]", holds: true },
  { tex: "x^3 - x \\text{ on } [-2, 2]", holds: true },
  { tex: "\\cos x \\text{ on } [0, \\pi]", holds: true },
  { tex: "\\tfrac{1}{x} \\text{ on } (0, 1]", holds: false },
  { tex: "x \\text{ on } (0, 1)", holds: false },
  { tex: "\\tan x \\text{ on } [0, \\tfrac{\\pi}{2})", holds: false },
  { tex: "\\lfloor x \\rfloor \\text{ on } [0, 2]", holds: false },
  { tex: "x^2 \\text{ on } [0, \\infty)", holds: false },
  { tex: "e^x \\text{ on } (-\\infty, 0]", holds: false },
  { tex: "\\ln x \\text{ on } (0, 1]", holds: false },
  { tex: "\\tfrac{1}{x - 1} \\text{ on } [0, 2] \\text{, with value 0 at } 1", holds: false },
];

const templates: Generator[] = [
  // The ε–δ definition.
  short({
    id: "calc.limits.delta",
    concept: "calc.epsilon-delta",
    slot: "ed-delta",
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
  quick({
    id: "calc.epsilon-delta.square-window",
    concept: "calc.epsilon-delta",
    slot: "ed-delta",
    seconds: 60,
    make(rng) {
      const a = rng.int(1, 12);
      const d = rng.pick([0.1, 0.2, 0.5, 1, 2]);
      const eps = rounded(2 * a * d + d * d, 4);
      const item = number(
        `$\\lim_{x \\to ${a}} x^2 = ${a * a}$. What is the largest $\\delta$ for which $|x - ${a}| < \\delta$ guarantees $|x^2 - ${a * a}| < ${eps}$?`,
        d,
        {
          check: `${MATH}.sqrt(${a * a} + ${eps}) - ${a}`,
          explanation: `x² stays within ${eps} of ${a * a} for x between √(${a * a} − ${eps}) and √(${a * a} + ${eps}) = ${a + d}. The right-hand end is the nearer one to ${a}, ${d} away, since x² climbs faster above ${a} than it falls below. So δ = ${d}.`,
          hints: [
            `Solve x² = ${a * a} + ${eps} for the positive x.`,
            `Of the two ends of the window, the one nearer ${a} sets δ.`,
          ],
        },
      );
      const linear = rounded(eps / (2 * a), 4);
      const left = a * a - eps > 0 ? rounded(a - Math.sqrt(a * a - eps), 4) : rounded(2 * d, 4);
      return {
        ...item,
        wrong: mistakes(String(d), [String(linear), String(left), String(eps), String(rounded(d / 2, 4))]),
      };
    },
  }),
  quick({
    id: "calc.epsilon-delta.k-bound",
    concept: "calc.epsilon-delta",
    slot: "ed-delta",
    seconds: 60,
    make(rng) {
      const a = other(rng, -6, 6, [0]);
      const b = rng.int(-5, 5);
      const limit = a * a + b * a;
      const k = Math.abs(2 * a + b) + 1;
      const item = number(
        `To prove $\\lim_{x \\to ${a}} (${polyTex([1, b, 0])}) = ${limit}$, write $|${polyTex([1, b, -limit])}| = |${polyTex([1, -a])}|\\,|${polyTex([1, a + b])}|$ and first keep $|${polyTex([1, -a])}| < 1$. What is the least number $K$ for which then $|${polyTex([1, a + b])}| < K$?`,
        k,
        {
          check: `max(abs(x + (${a + b})) for x in (${a - 1}, ${a + 1}))`,
          explanation: `With |${polyText([1, -a])}| < 1, x lies between ${a - 1 < 0 ? signed(a - 1) : a - 1} and ${a + 1 < 0 ? signed(a + 1) : a + 1}, so ${polyText([1, a + b])} lies between ${signed(2 * a + b - 1)} and ${signed(2 * a + b + 1)}, and its size stays below ${k}. Then δ = min(1, ε ÷ ${k}) finishes the proof.`,
          hints: [`Which values can x take when it is within 1 of ${a}?`, "Take the larger size at the two ends."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [String(k - 1), String(Math.abs(a + b) + 1), String(k + 1), String(2 * k - 1)]),
      };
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
    id: "calc.continuity.trig-fill",
    concept: "calc.continuity",
    slot: "ct-continuity",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["sin", "tan", "cos"] as const);
      const a = rng.int(2, 9);
      const b = rng.pick([1, 2, 4, 5]);
      const other_ = rng.pick(["line", "cos", "square"] as const);
      const c = other(rng, -5, 5, [0]);
      const value = kind === "cos" ? (a * a) / (2 * b) : a / b;
      const below = b === 1 ? "" : String(b);
      const left = kind === "cos" ? `\\dfrac{1 - \\cos ${a}x}{${below}x^2}` : `\\dfrac{\\${kind} ${a}x}{${below}x}`;
      const right = other_ === "line" ? `${polyTex([c, 0])} + k` : other_ === "cos" ? "k \\cos x" : "x^2 + k";
      const python =
        kind === "cos"
          ? `(lambda x: 2 * ${MATH}.sin(${a} * x / 2) ** 2 / (${b} * x ** 2))(-1e-7)`
          : `(lambda x: ${MATH}.${kind}(${a} * x) / (${b} * x))(-1e-7)`;
      return number(
        `$f(x) = ${left}$ for $x < 0$, and $f(x) = ${right}$ for $x \\ge 0$. For which $k$ is $f$ continuous at 0?`,
        value,
        {
          check: python,
          explanation:
            kind === "cos"
              ? `1 − cos ${a}x = 2 sin²(${a}x/2), so the left piece tends to 2 × (${a}/2)² ÷ ${b} = ${value} as x → 0. The right piece is k at 0 and continuous, so f is continuous at 0 exactly when k = ${value}.`
              : `As x → 0 from the left, ${kind} ${a}x ÷ ${a}x → 1, so the left piece tends to ${a}/${b} = ${value}. The right piece is k at 0 and continuous, so f is continuous at 0 exactly when k = ${value}.`,
          hints: [
            "Work out the left piece's limit at 0, using sin t ÷ t → 1.",
            "Continuity at 0 needs the two pieces to meet there.",
          ],
        },
      );
    },
  }),

  // The intermediate value theorem.
  short({
    id: "calc.continuity.bisect",
    concept: "calc.ivt",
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
    concept: "calc.ivt",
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
  quick({
    id: "calc.ivt.sign-changes",
    concept: "calc.ivt",
    slot: "ct-ivt",
    seconds: 45,
    make(rng) {
      const values = Array.from({ length: 6 }, () => other(rng, -9, 9, [0]));
      const changes = values.slice(1).filter((v, i) => v * values[i] < 0).length;
      const listed = values.map((v, i) => `f(${i}) = ${v}`).join(",\\ ");
      const item = number(
        `$f$ is continuous on $[0, 5]$, with $${listed}$. How many roots in $[0, 5]$ does the intermediate value theorem guarantee, at least?`,
        changes,
        {
          check: `sum(1 for p, q in zip(${JSON.stringify(values)}, ${JSON.stringify(values.slice(1))}) if p * q < 0)`,
          explanation: `Each of the intervals [0, 1], …, [4, 5] whose ends have opposite signs holds a root, and these intervals overlap only at whole numbers, where f is not 0. There are ${changes} sign changes, so at least ${changes} roots. f may have more, which the theorem cannot see.`,
          hints: ["Look at each pair of neighbouring values.", "Count the pairs with opposite signs."],
        },
      );
      const negatives = values.filter((v) => v < 0).length;
      return {
        ...item,
        wrong: mistakes(String(changes), [
          String(changes + 1),
          String(negatives),
          String(Math.max(changes - 1, 0)),
          "5",
        ]),
      };
    },
  }),
  quick({
    id: "calc.ivt.steps",
    concept: "calc.ivt",
    slot: "ct-ivt",
    seconds: 50,
    make(rng) {
      const length = rng.pick([1, 2, 3, 4, 5, 8, 10]);
      const power = rng.int(1, 6);
      const tol = Number(`1e-${power}`);
      const tolTex = power === 1 ? "0.1" : `10^{-${power}}`;
      let steps = 0;
      while (length / 2 ** steps > tol) steps += 1;
      const item = number(
        `Bisection starts on an interval of length ${length} and halves it at every step. After how many steps, at the fewest, is the interval's length at most $${tolTex}$?`,
        steps,
        {
          check: `next(n for n in range(200) if ${length} / 2 ** n <= ${tol})`,
          explanation: `After n steps the length is ${length} ÷ 2ⁿ, which is at most ${tol} once 2ⁿ ≥ ${length} ÷ ${tol} = ${rounded(length / tol, 2)}. The least such n is ${steps}, since 2^${steps} = ${2 ** steps} and 2^${steps - 1} = ${2 ** (steps - 1)}.`,
          hints: ["After n steps the length is the start divided by 2ⁿ.", "2¹⁰ is about a thousand."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(steps), [String(steps - 1), String(steps + 1), String(power), String(power * 3)]),
      };
    },
  }),

  // The extreme value theorem.
  quick({
    id: "calc.evt.vertex",
    concept: "calc.evt",
    slot: "ev-evt",
    seconds: 60,
    make(rng) {
      const a = rng.pick([1, 2, -1, -2]);
      const h = rng.int(-4, 4);
      const k = rng.int(-9, 9);
      const p = rng.int(h - 4, h + 2);
      const q = rng.int(Math.max(p + 1, h - 1), p + 6);
      const greatest = rng.int(0, 1) === 0;
      const coeffs = [a, -2 * a * h, a * h * h + k];
      const f = (x: number) => a * (x - h) ** 2 + k;
      const candidates = [p, q, ...(p <= h && h <= q ? [h] : [])].map(f);
      const value = greatest ? Math.max(...candidates) : Math.min(...candidates);
      const vertexForm = rng.int(0, 1) === 0;
      const shown = vertexForm ? vertexTex(a, h, k) : polyTex(coeffs);
      const item = number(
        `$f(x) = ${shown}$ on $[${p}, ${q}]$. What is the ${greatest ? "greatest" : "least"} value of $f$ there?`,
        value,
        {
          check: `${greatest ? "max" : "min"}(${polyPython(coeffs)} for x in range(${p}, ${q + 1}))`,
          explanation: `f(x) = ${vertexText(a, h, k)} has its turning point at x = ${signed(h)}, which is ${p <= h && h <= q ? "inside" : "outside"} the interval. The ${greatest ? "greatest" : "least"} value is the ${greatest ? "largest" : "smallest"} of f at the ends${p <= h && h <= q ? " and at the turning point" : ""}: ${candidates.map(signed).join(", ")}. So it is ${signed(value)}.`,
          hints: [
            "Find the turning point, and check whether it lies in the interval.",
            "Compare f there with f at the two ends.",
          ],
        },
      );
      const ends = [f(p), f(q)];
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(k),
          String(greatest ? Math.min(...candidates) : Math.max(...candidates)),
          ...ends.map(String),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "calc.evt.applies",
    concept: "calc.evt",
    slot: "ev-evt",
    seconds: 60,
    make(rng) {
      const pool = [...EVT_CASES];
      const chosen: typeof EVT_CASES = [];
      for (let i = 0; i < 4; i++) chosen.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
      const count = chosen.filter((c) => c.holds).length;
      const item = number(
        `For how many of these does the extreme value theorem guarantee a greatest and a least value: $${chosen.map((c) => c.tex).join(";\\quad ")}$?`,
        count,
        {
          check: `sum([${chosen.map((c) => (c.holds ? "True" : "False")).join(", ")}])`,
          explanation: `The theorem needs a function continuous on a closed, bounded interval. ${count === 0 ? "None of these is" : `${count} of these ${count === 1 ? "is" : "are"}`}; for the rest an end is missing, the interval runs to infinity, or the function breaks somewhere in it. Some of those may still have a greatest value, but the theorem does not promise one.`,
          hints: [
            "Check each interval: does it include both ends, and are they finite?",
            "Then check the function has no break inside it.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(count),
          ["0", "1", "2", "3", "4"].filter((n) => Math.abs(Number(n) - count) <= 2),
        ).slice(0, 3),
      };
    },
  }),
  short({
    id: "calc.evt.range",
    concept: "calc.evt",
    slot: "ev-evt",
    seconds: 90,
    make(rng) {
      const a = rng.pick([1, -1, 2]);
      const h = rng.int(-4, 4);
      const k = rng.int(-9, 9);
      const p = rng.int(h - 5, h);
      const q = rng.int(h + 1, h + 5);
      const coeffs = [a, -2 * a * h, a * h * h + k];
      const f = (x: number) => a * (x - h) ** 2 + k;
      const values = [f(p), f(q), f(h)];
      const width = Math.max(...values) - Math.min(...values);
      return number(
        `$f(x) = ${polyTex(coeffs)}$ on $[${p}, ${q}]$. By the extreme value theorem $f$ takes a greatest value $M$ and a least value $m$ there. What is $M - m$?`,
        width,
        {
          check: `(lambda v: max(v) - min(v))([${polyPython(coeffs)} for x in range(${p}, ${q + 1})])`,
          explanation: `Completing the square, f(x) = ${vertexText(a, h, k)}, with its turning point at ${signed(h)}, inside [${p}, ${q}]. The extremes are among f(${signed(p)}) = ${signed(f(p))}, f(${signed(q)}) = ${signed(f(q))} and f(${signed(h)}) = ${signed(k)}, so M − m = ${signed(Math.max(...values))} − ${Math.min(...values) < 0 ? `(${signed(Math.min(...values))})` : Math.min(...values)} = ${width}.`,
          hints: [
            "Complete the square to find the turning point.",
            "Compare f at the turning point and at the two ends.",
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
