import "server-only";
import { mistakes, nonZero, plain, put, texSpaced, type Term } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** x² + bx + c as terms. */
const quadratic = (b: number, c: number): Term[] => [
  [1, "x^2"],
  [b, "x"],
  [c, ""],
];

/** x − r as LaTeX, for a factor: x - 3, x + 2, or x for r = 0. */
const factor = (r: number) => linear(1, "x", -r).replace(/([+-])/, " $1 ");

/** Two different whole-number roots, neither 0, and the quadratic with them. */
function rootsOf(rng: Rng) {
  for (;;) {
    const r = nonZero(rng, -9, 9);
    const s = nonZero(rng, -9, 9);
    if (r === s) continue;
    return { r, s, b: -(r + s), c: r * s, low: Math.min(r, s), high: Math.max(r, s) };
  }
}

/** A Python list of the whole-number roots of x² + bx + c, smallest first, for a check. */
const wholeRoots = (b: number, c: number) => `[x for x in range(-60, 60) if x*x + (${b})*x + (${c}) == 0]`;

const templates: Generator[] = [
  // Roots.
  quick({
    id: "fn.roots.factor",
    concept: "fn.roots",
    slot: "rt-factorise",
    seconds: 50,
    make(rng) {
      const { r, s, b, c } = rootsOf(rng);
      const answer = linear(1, "x", -s);
      const item = expression(
        `Complete the factorisation $${texSpaced(quadratic(b, c))} = (${factor(r)})(\\ldots)$. What goes in the second bracket?`,
        answer,
        {
          explanation: plain(
            `The two numbers in the brackets multiply to ${c} and add to ${b}. One is ${-r}, so the other is ${c} ÷ ${put(-r)} = ${-s}, and ${-r} + ${put(-s)} = ${b} agrees: (${factor(r)})(${factor(s)}).`,
          ),
          hints: [
            `The two numbers multiply to ${plain(String(c))}.`,
            `Check that they also add to ${plain(String(b))}.`,
          ],
          check: `x - (${s})`,
          form: "expanded",
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [linear(1, "x", s), linear(1, "x", r), linear(1, "x", c)]),
      };
    },
  }),
  quick({
    id: "fn.roots.solve",
    concept: "fn.roots",
    slot: "rt-solve",
    seconds: 50,
    make(rng) {
      const { b, c, low, high } = rootsOf(rng);
      const ask = rng.pick(["larger", "smaller"] as const);
      const answer = ask === "larger" ? high : low;
      const item = number(`What is the ${ask} root of $${texSpaced(quadratic(b, c))}$?`, answer, {
        explanation: plain(
          `${texSpaced(quadratic(b, c))} = (${factor(low)})(${factor(high)}), which is 0 when x = ${low} or x = ${high}. The ${ask} root is ${answer}.`,
        ),
        hints: [
          `Find two numbers that multiply to ${plain(String(c))} and add to ${plain(String(b))}.`,
          "Set each bracket equal to 0.",
        ],
        check: ask === "larger" ? `max(${wholeRoots(b, c)})` : `min(${wholeRoots(b, c)})`,
      });
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(-answer),
          String(ask === "larger" ? low : high),
          String(-(ask === "larger" ? low : high)),
        ]),
      };
    },
  }),
  short({
    id: "fn.roots.other",
    concept: "fn.roots",
    slot: "rt-solve",
    seconds: 90,
    make(rng) {
      const { r, s, c } = rootsOf(rng);
      return number(
        `For some number $b$, the graph of $y = x^2 + bx ${c < 0 ? "-" : "+"} ${Math.abs(c)}$ crosses the x-axis at $x = ${r}$. At what other x does it cross?`,
        s,
        {
          explanation: plain(
            `With roots ${r} and s, the quadratic is (${factor(r)})(x − s), whose number term is ${put(r)} × s. So ${linear(r, "s", 0)} = ${c}, and s = ${s}.`,
          ),
          hints: [`Write the quadratic as (${plain(factor(r))})(x − s).`, "What do the two roots multiply to?"],
          check: `${c}/(${r})`,
        },
      );
    },
  }),
  short({
    id: "fn.roots.rearrange",
    concept: "fn.roots",
    slot: "rt-zero",
    seconds: 75,
    make(rng) {
      const { b, c, low, high } = rootsOf(rng);
      const ask = rng.pick(["larger", "smaller"] as const);
      const answer = ask === "larger" ? high : low;
      // x² + bx = −c, or x² = −bx − c, so that 0 is not yet on one side.
      const shape = rng.int(0, 1);
      const left = shape === 0 ? texSpaced(quadratic(b, 0)) : "x^2";
      const right =
        shape === 0
          ? String(-c)
          : texSpaced([
              [-b, "x"],
              [-c, ""],
            ]);
      return number(`Solve $${left} = ${right}$. What is the ${ask} solution?`, answer, {
        explanation: plain(
          `Move everything to one side first: ${texSpaced(quadratic(b, c))} = 0. That is (${factor(low)})(${factor(high)}) = 0, so x = ${low} or x = ${high}. The ${ask} is ${answer}.`,
        ),
        hints: ["The product rule needs 0 on one side.", "Then factorise."],
        check: ask === "larger" ? `max(${wholeRoots(b, c)})` : `min(${wholeRoots(b, c)})`,
      });
    },
  }),

  // The quadratic formula.
  quick({
    id: "fn.quadratic-formula.exact",
    concept: "fn.quadratic-formula",
    slot: "qf-formula",
    seconds: 60,
    make(rng) {
      for (;;) {
        const a = rng.pick([2, 4, 5]);
        const r = rng.int(-5, 5);
        const u = nonZero(rng, -9, 9);
        if (u % a === 0) continue;
        // a(x − r)(x − u/a) = ax² − (ar + u)x + ru.
        const b = -(a * r + u);
        const c = r * u;
        const d = b * b - 4 * a * c;
        const roots = [r, u / a].sort((p, q) => p - q);
        const ask = rng.pick(["larger", "smaller"] as const);
        const answer = ask === "larger" ? roots[1] : roots[0];
        const other = ask === "larger" ? roots[0] : roots[1];
        const terms: Term[] = [
          [a, "x^2"],
          [b, "x"],
          [c, ""],
        ];
        const item = number(`Use the quadratic formula. What is the ${ask} root of $${texSpaced(terms)}$?`, answer, {
          explanation: plain(
            `Here a = ${a}, b = ${b} and c = ${c}, so b² − 4ac = ${b * b} − ${put(4 * a * c)} = ${d}, which is ${Math.sqrt(d)}². So x = (${-b} ± ${Math.sqrt(d)}) ÷ ${2 * a}, which gives ${roots[0]} and ${roots[1]}. The ${ask} root is ${answer}.`,
          ),
          hints: ["Write down a, b and c, with their signs.", `Divide the whole top by 2a, which is ${2 * a}.`],
          check: `((${-b}) ${ask === "larger" ? "+" : "-"} (${d})**0.5)/(${2 * a})`,
        });
        return {
          ...item,
          wrong: mistakes(String(answer), [String(other), String(answer * 2 * a), String(-answer)]),
        };
      }
    },
  }),
  quick({
    id: "fn.quadratic-formula.decimal",
    concept: "fn.quadratic-formula",
    slot: "qf-formula",
    seconds: 60,
    make(rng) {
      for (;;) {
        const b = rng.int(-7, 7);
        const c = nonZero(rng, -9, 9);
        const d = b * b - 4 * c;
        if (d <= 0 || Number.isInteger(Math.sqrt(d))) continue;
        const ask = rng.pick(["larger", "smaller"] as const);
        const sign = ask === "larger" ? 1 : -1;
        const round = (x: number) => Math.round(x * 100) / 100;
        const answer = round((-b + sign * Math.sqrt(d)) / 2);
        const other = round((-b - sign * Math.sqrt(d)) / 2);
        const noHalf = round(-b + sign * Math.sqrt(d));
        const flipped = round((b + sign * Math.sqrt(d)) / 2);
        const item = number(
          `What is the ${ask} root of $${texSpaced(quadratic(b, c))}$, to 2 decimal places?`,
          answer,
          {
            explanation: plain(
              `b² − 4ac = ${b * b} − ${put(4 * c)} = ${d}, so x = (${-b} ± √${d}) ÷ 2, about ${Math.min(answer, other)} and ${Math.max(answer, other)}. The ${ask} root is ${answer}.`,
            ),
            hints: [`Here a = 1, b = ${plain(String(b))} and c = ${plain(String(c))}.`, "Divide the whole top by 2."],
            check: `round(((${-b}) ${sign > 0 ? "+" : "-"} (${d})**0.5)/2, 2)`,
          },
        );
        return {
          ...item,
          key: { kind: "number", value: answer, tolerance: 0.005 },
          wrong: mistakes(String(answer), [String(other), String(noHalf), String(flipped)]),
        };
      }
    },
  }),
  short({
    id: "fn.quadratic-formula.solve",
    concept: "fn.quadratic-formula",
    slot: "qf-formula",
    seconds: 120,
    make(rng) {
      for (;;) {
        const a = rng.pick([2, 3]);
        const b = rng.int(-8, 8);
        const c = nonZero(rng, -6, 6);
        const d = b * b - 4 * a * c;
        if (d <= 0 || Number.isInteger(Math.sqrt(d))) continue;
        const ask = rng.pick(["larger", "smaller"] as const);
        const sign = ask === "larger" ? 1 : -1;
        const answer = Math.round(((-b + sign * Math.sqrt(d)) / (2 * a)) * 100) / 100;
        const terms: Term[] = [
          [a, "x^2"],
          [b, "x"],
          [c, ""],
        ];
        const item = number(
          `Solve $${texSpaced(terms)} = 0$. What is the ${ask} solution, to 2 decimal places?`,
          answer,
          {
            explanation: plain(
              `Here a = ${a}, b = ${b} and c = ${c}, so b² − 4ac = ${b * b} − ${put(4 * a * c)} = ${d}, and x = (${-b} ± √${d}) ÷ ${2 * a}. The ${ask} solution is about ${answer}.`,
            ),
            hints: ["Write down a, b and c, with their signs.", `Divide the whole top by 2a, which is ${2 * a}.`],
            check: `round(((${-b}) ${sign > 0 ? "+" : "-"} (${d})**0.5)/(${2 * a}), 2)`,
          },
        );
        return { ...item, key: { kind: "number", value: answer, tolerance: 0.005 } };
      }
    },
  }),

  // The discriminant.
  quick({
    id: "fn.discriminant.value",
    concept: "fn.discriminant",
    slot: "dc-count",
    seconds: 40,
    make(rng) {
      for (;;) {
        const a = rng.pick([1, 2, 3, -1, -2]);
        const b = nonZero(rng, -7, 7);
        const c = nonZero(rng, -6, 6);
        const d = b * b - 4 * a * c;
        const terms: Term[] = [
          [a, "x^2"],
          [b, "x"],
          [c, ""],
        ];
        const item = number(`What is the discriminant of $${texSpaced(terms)}$?`, d, {
          explanation: plain(
            `b² − 4ac with a = ${a}, b = ${b} and c = ${c} is ${b * b} − 4 × ${put(a)} × ${put(c)} = ${b * b} − ${put(4 * a * c)} = ${d}.`,
          ),
          hints: ["The discriminant is b² − 4ac.", "Keep every sign: b² is never negative."],
          check: `(${b})**2 - 4*(${a})*(${c})`,
        });
        const wrong = mistakes(String(d), [
          String(b * b + 4 * a * c),
          String(-b * b - 4 * a * c),
          String(b * b - 2 * a * c),
        ]);
        if (wrong.length < 3) continue;
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "fn.discriminant.count",
    concept: "fn.discriminant",
    slot: "dc-count",
    seconds: 45,
    make(rng) {
      for (;;) {
        const want = rng.int(0, 2);
        let b: number;
        let c: number;
        if (want === 1) {
          const r = nonZero(rng, -6, 6);
          b = -2 * r;
          c = r * r;
        } else {
          b = rng.int(-8, 8);
          c = nonZero(rng, -9, 12);
        }
        const d = b * b - 4 * c;
        const count = d > 0 ? 2 : d === 0 ? 1 : 0;
        if (count !== want) continue;
        const item = number(`How many real roots has $${texSpaced(quadratic(b, c))}$?`, count, {
          explanation: plain(
            `The discriminant is ${b * b} − ${put(4 * c)} = ${d}, ${
              count === 2
                ? "above 0, so there are two different roots"
                : count === 1
                  ? "exactly 0, so there is one root, repeated"
                  : "below 0, so there are no roots"
            }.`,
          ),
          hints: ["Work out b² − 4ac.", "Is it above 0, equal to 0, or below 0?"],
          check: `(lambda d: 2 if d > 0 else 1 if d == 0 else 0)((${b})**2 - 4*(${c}))`,
        });
        const others = [0, 1, 2].filter((n) => n !== count).map(String);
        const wrong = mistakes(String(count), [...others, String(d)]);
        if (wrong.length < 3) continue;
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "fn.discriminant.touch",
    concept: "fn.discriminant",
    slot: "dc-parameter",
    seconds: 75,
    make(rng) {
      const m = rng.int(1, 12);
      if (rng.int(0, 1) === 0) {
        // x² + kx + m²: one root when k² = 4m².
        return number(`For which positive number $k$ does $x^2 + kx + ${m * m}$ have exactly one root?`, 2 * m, {
          explanation: plain(
            `One root means the discriminant is 0: k² − ${4 * m * m} = 0, so k² = ${4 * m * m} and k = ${2 * m}. Then x² + ${2 * m}x + ${m * m} = (x + ${m})².`,
          ),
          hints: ["Exactly one root means b² − 4ac = 0.", "Keep the positive answer."],
          check: `(4*${m * m})**0.5`,
        });
      }
      const b = rng.pick([-1, 1]) * 2 * m;
      return number(`$x^2 ${b < 0 ? "-" : "+"} ${Math.abs(b)}x + c$ has exactly one root. What is $c$?`, m * m, {
        explanation: plain(
          `The discriminant must be 0: ${b * b} − 4c = 0, so c = ${b * b} ÷ 4 = ${m * m}, and the quadratic is (x ${b < 0 ? "−" : "+"} ${m})².`,
        ),
        hints: ["Set b² − 4ac equal to 0.", `Here b² = ${b * b}.`],
        check: `(${b})**2/4`,
      });
    },
  }),
];

export const generators = generated(templates);
