import "server-only";
import { mistakes, nonZero, plain, put, python, texSpaced, type Term } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A rule's value at a number, worked out in Python by putting the number in for x. */
const at = (terms: readonly Term[], n: number) => `(lambda x: ${python(terms)})(${n})`;

/** The value of the terms at x, worked out here for the answer. */
function value(terms: readonly Term[], x: number): number {
  return terms.reduce((sum, [c, letters]) => sum + c * (letters === "x^2" ? x * x : letters === "x" ? x : 1), 0);
}

const NAMES = ["f", "g", "h", "p"] as const;

const templates: Generator[] = [
  // Functions and notation.
  quick({
    id: "fn.function.evaluate",
    concept: "fn.function",
    slot: "fu-evaluate",
    seconds: 45,
    make(rng) {
      const name = rng.pick(NAMES);
      if (rng.int(0, 1) === 0) {
        const a = nonZero(rng, -5, 7);
        const b = nonZero(rng, -9, 12);
        const n = nonZero(rng, -6, 9);
        const terms: Term[] = [
          [a, "x"],
          [b, ""],
        ];
        const answer = value(terms, n);
        const item = number(`If $${name}(x) = ${texSpaced(terms)}$, what is $${name}(${n})$?`, answer, {
          explanation: plain(
            `Put ${put(n)} in place of x and multiply before adding: ${a} × ${put(n)} + ${put(b)} = ${a * n} + ${put(b)} = ${answer}.`,
          ),
          hints: [`Put ${plain(String(n))} wherever x appears.`, "Multiply before you add."],
          check: at(terms, n),
        });
        return { ...item, wrong: mistakes(String(answer), [String(a * n - b), String(a * (n + b)), String(-answer)]) };
      }
      const b = nonZero(rng, -6, 6);
      const c = rng.int(-9, 9);
      const n = rng.int(-5, -1);
      const terms: Term[] = [
        [1, "x^2"],
        [b, "x"],
        [c, ""],
      ];
      const answer = value(terms, n);
      const item = number(`If $${name}(x) = ${texSpaced(terms)}$, what is $${name}(${n})$?`, answer, {
        explanation: plain(
          `Put ${n} in place of x, in a bracket: (${n})² + ${put(b)} × (${n}) + ${put(c)} = ${n * n} + ${put(b * n)} + ${put(c)} = ${answer}.`,
        ),
        hints: [`Put ${plain(String(n))} in a bracket before squaring it.`, `(${plain(String(n))})² is positive.`],
        check: at(terms, n),
      });
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(-n * n + b * n + c),
          String(n * n - b * n + c),
          String(2 * n + b * n + c),
        ]),
      };
    },
  }),
  quick({
    id: "fn.function.substitute",
    concept: "fn.function",
    slot: "fu-notation",
    seconds: 50,
    make(rng) {
      const name = rng.pick(NAMES);
      const letter = rng.pick(["a", "t", "n", "k"]);
      const a = rng.int(2, 7) * (rng.int(0, 3) === 0 ? -1 : 1);
      const b = nonZero(rng, -9, 9);
      const k = nonZero(rng, -5, 6);
      const answer = linear(a, letter, a * k + b);
      const rule: Term[] = [
        [a, "x"],
        [b, ""],
      ];
      const input: Term[] = [
        [1, letter],
        [k, ""],
      ];
      const item = expression(
        `If $${name}(x) = ${texSpaced(rule)}$, write $${name}(${texSpaced(input)})$ as simply as you can.`,
        answer,
        {
          explanation: plain(
            `Put the whole of ${texSpaced(input)} in place of x, in a bracket: ${a}(${texSpaced(input)}) + ${put(b)} = ${texSpaced(
              [
                [a, letter],
                [a * k, ""],
              ],
            )} + ${put(b)} = ${texSpaced([
              [a, letter],
              [a * k + b, ""],
            ])}.`,
          ),
          hints: [`Put ${plain(texSpaced(input))} in place of x, in a bracket.`, "Multiply both terms in the bracket."],
          check: `${a}*(${letter} + ${k}) + ${b}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          linear(a, letter, k + b),
          linear(a, letter, a * k),
          linear(1, letter, a * k + b),
          linear(a, letter, b - a * k),
        ]).slice(0, 3),
      };
    },
  }),
  short({
    id: "fn.function.square-back",
    concept: "fn.function",
    slot: "fu-solve",
    seconds: 60,
    make(rng) {
      const name = rng.pick(NAMES);
      const k = rng.int(2, 9);
      const c = nonZero(rng, -12, 15);
      const target = k * k + c;
      const terms: Term[] = [
        [1, "x^2"],
        [c, ""],
      ];
      return number(
        `If $${name}(x) = ${texSpaced(terms)}$, which positive number $x$ has $${name}(x) = ${target}$?`,
        k,
        {
          explanation: plain(
            `Set the output equal to ${target}: x² + ${put(c)} = ${target}, so x² = ${k * k}. The numbers whose square is ${k * k} are ${k} and −${k}, and the positive one is ${k}.`,
          ),
          hints: [`Write ${name}(x) = ${plain(String(target))} as an equation in x.`, "Get x² on its own first."],
          check: `(${target} - (${c}))**0.5`,
        },
      );
    },
  }),
  short({
    id: "fn.function.two-values",
    concept: "fn.function",
    slot: "fu-solve",
    seconds: 90,
    make(rng) {
      const name = rng.pick(NAMES);
      const a = nonZero(rng, -6, 8);
      const b = nonZero(rng, -9, 9);
      const p = rng.int(2, 5);
      const q = rng.pick([-3, -2, -1, 6, 7, 10]);
      const given = a * p + b;
      const answer = a * q + b;
      return number(
        `A function has the rule $${name}(x) = ax ${b < 0 ? "-" : "+"} ${Math.abs(b)}$, for some number $a$, and $${name}(${p}) = ${given}$. What is $${name}(${q})$?`,
        answer,
        {
          explanation: plain(
            `Put x = ${p} into the rule: ${p}a + ${put(b)} = ${given}, so ${p}a = ${given - b} and a = ${a}. Then ${name}(${q}) = ${a} × ${put(q)} + ${put(b)} = ${answer}.`,
          ),
          hints: [
            `What does ${name}(${p}) = ${plain(String(given))} say about a?`,
            `Find a first, then put in ${plain(String(q))}.`,
          ],
          check: `((${given} - (${b}))/${p})*(${q}) + (${b})`,
        },
      );
    },
  }),

  // Graphs, domain and range.
  quick({
    id: "fn.graph.point",
    concept: "fn.graph",
    slot: "gr-points",
    seconds: 45,
    make(rng) {
      const a = nonZero(rng, -5, 6);
      const b = nonZero(rng, -9, 9);
      const terms: Term[] = [
        [a, "x"],
        [b, ""],
      ];
      const x = nonZero(rng, -6, 8);
      const y = a * x + b;
      if (rng.int(0, 1) === 0) {
        const item = number(`The point $(${x}, k)$ lies on the graph of $y = ${texSpaced(terms)}$. What is $k$?`, y, {
          explanation: plain(
            `A point lies on the graph when its y-coordinate is the output at its x-coordinate: k = ${a} × ${put(x)} + ${put(b)} = ${y}.`,
          ),
          hints: [`Put x = ${plain(String(x))} into the rule.`, "The output is the y-coordinate."],
          check: at(terms, x),
        });
        return {
          ...item,
          wrong: mistakes(
            String(y),
            [String(a * x - b), String(-y), String((x - b) / a)].filter((w) => Number.isInteger(Number(w))),
          ),
        };
      }
      const item = number(`The point $(k, ${y})$ lies on the graph of $y = ${texSpaced(terms)}$. What is $k$?`, x, {
        explanation: plain(
          `Here the output is known, so solve for the input: ${a}k + ${put(b)} = ${y}, so ${a}k = ${y - b} and k = ${x}.`,
        ),
        hints: ["The point's y-coordinate is the output.", "Solve for the input that gives it."],
        check: `(${y} - (${b}))/(${a})`,
      });
      return { ...item, wrong: mistakes(String(x), [String(-x), String(y), String(a * y + b)]) };
    },
  }),
  quick({
    id: "fn.graph.axes",
    concept: "fn.graph",
    slot: "gr-read",
    seconds: 40,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const a = nonZero(rng, -5, 6);
        const x = nonZero(rng, -7, 9);
        const b = -a * x;
        const terms: Term[] = [
          [a, "x"],
          [b, ""],
        ];
        const item = number(
          `The graph of $y = ${texSpaced(terms)}$ crosses the x-axis at one point. What is its x-coordinate?`,
          x,
          {
            explanation: plain(`On the x-axis, y = 0. So ${texSpaced(terms)} = 0, and x = ${x}.`),
            hints: ["What is y everywhere on the x-axis?", `Solve ${plain(texSpaced(terms))} = 0.`],
            check: `-(${b})/(${a})`,
          },
        );
        return { ...item, wrong: mistakes(String(x), [String(-x), String(b), String(-b)]) };
      }
      const b = nonZero(rng, -7, 7);
      const c = nonZero(rng, -12, 12);
      const terms: Term[] = [
        [1, "x^2"],
        [b, "x"],
        [c, ""],
      ];
      const item = number(
        `The graph of $y = ${texSpaced(terms)}$ crosses the y-axis at one point. What is its y-coordinate?`,
        c,
        {
          explanation: plain(`On the y-axis, x = 0, and every term with an x vanishes: y = ${c}.`),
          hints: ["What is x everywhere on the y-axis?", "Put x = 0 into the rule."],
          check: at(terms, 0),
        },
      );
      return { ...item, wrong: mistakes(String(c), [String(b), String(-c), String(1 + b + c)]) };
    },
  }),
  short({
    id: "fn.graph.cross",
    concept: "fn.graph",
    slot: "gr-read",
    seconds: 75,
    make(rng) {
      for (;;) {
        const a = nonZero(rng, -4, 5);
        const c = nonZero(rng, -4, 5);
        if (a === c) continue;
        const x = rng.int(-5, 7);
        const b = rng.int(-9, 9);
        const d = (a - c) * x + b;
        if (Math.abs(d) > 30) continue;
        const ask = rng.pick(["x", "y"] as const);
        const y = a * x + b;
        const first: Term[] = [
          [a, "x"],
          [b, ""],
        ];
        const second: Term[] = [
          [c, "x"],
          [d, ""],
        ];
        return number(
          `The graphs of $y = ${texSpaced(first)}$ and $y = ${texSpaced(second)}$ cross at one point. What is its ${ask}-coordinate?`,
          ask === "x" ? x : y,
          {
            explanation: plain(
              `At the crossing both rules give the same y: ${texSpaced(first)} = ${texSpaced(second)}, so ${linear(a - c, "x", 0)} = ${d - b} and x = ${x}. Then y = ${y}.`,
            ),
            hints: [
              "Where the graphs cross, the two outputs are equal.",
              ask === "x" ? "Solve for x." : "Find x first, then y.",
            ],
            check: ask === "x" ? `(${d} - (${b}))/(${a} - (${c}))` : `${a}*((${d} - (${b}))/(${a} - (${c}))) + (${b})`,
          },
        );
      }
    },
  }),
  short({
    id: "fn.graph.distance-count",
    concept: "fn.graph",
    slot: "gr-points",
    seconds: 60,
    make(rng) {
      const p = rng.int(-6, 9);
      const r = rng.int(1, 6);
      const strict = rng.int(0, 1) === 1;
      const name = rng.pick(NAMES);
      const inside: Term[] = [
        [1, "x"],
        [-p, ""],
      ];
      const count = strict ? 2 * r - 1 : 2 * r + 1;
      const low = strict ? p - r + 1 : p - r;
      const high = strict ? p + r - 1 : p + r;
      return number(
        `For $${name}(x) = |${texSpaced(inside)}|$, how many integers $x$ have $${name}(x) ${strict ? "<" : "\\leq"} ${r}$?`,
        count,
        {
          explanation: plain(
            `|${texSpaced(inside)}| is the distance from x to ${p}. It is ${strict ? "less than" : "at most"} ${r} for the integers from ${low} to ${high}, which is ${count} of them.`,
          ),
          hints: [
            `|${plain(texSpaced(inside))}| is the distance from x to ${plain(String(p))}.`,
            `Which integers are ${strict ? "closer than" : "within"} ${r} of ${plain(String(p))}?`,
          ],
          check: `len([x for x in range(-50, 50) if abs(x - (${p})) ${strict ? "<" : "<="} ${r}])`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
