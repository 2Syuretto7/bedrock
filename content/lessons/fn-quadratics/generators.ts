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

/** x − r in a bracket, or x alone when r is 0, for a product of factors. */
const bracket = (r: number) => (r === 0 ? "x" : `(${factor(r)})`);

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

  // The vertex.
  quick({
    id: "fn.vertex.complete",
    concept: "fn.vertex",
    slot: "vx-complete",
    seconds: 50,
    make(rng) {
      const p = nonZero(rng, -6, 6);
      const c = rng.int(-9, 12);
      const q = c - p * p;
      const ask = rng.pick(["p", "q"] as const);
      const answer = ask === "p" ? p : q;
      const item = number(
        `Write $${texSpaced(quadratic(2 * p, c))}$ in the form $(x + p)^2 + q$. What is $${ask}$?`,
        answer,
        {
          explanation: plain(
            `Half of ${2 * p} is ${p}, and (${linear(1, "x", p).replace(/([+-])/, " $1 ")})² = ${texSpaced(quadratic(2 * p, p * p))}. That has ${p * p} where ${c} is wanted, so ${texSpaced(quadratic(2 * p, c))} = (${linear(1, "x", p).replace(/([+-])/, " $1 ")})²${q === 0 ? "" : ` ${q < 0 ? "−" : "+"} ${Math.abs(q)}`}: p = ${p} and q = ${q}.`,
          ),
          hints: [`Halve ${plain(String(2 * p))} to find p.`, "Expand (x + p)² and compare the numbers."],
          check: ask === "p" ? `${2 * p}/2` : `${c} - (${2 * p}/2)**2`,
        },
      );
      return {
        ...item,
        wrong: mistakes(
          String(answer),
          ask === "p" ? [String(-p), String(2 * p), String(p * p)] : [String(c), String(c + p * p), String(-p * p)],
        ),
      };
    },
  }),
  quick({
    id: "fn.vertex.read",
    concept: "fn.vertex",
    slot: "vx-vertex",
    seconds: 35,
    make(rng) {
      const h = nonZero(rng, -8, 8);
      const k = nonZero(rng, -9, 9);
      const ask = rng.pick(["value", "where"] as const);
      const shape = `(${factor(h)})^2 ${k < 0 ? "-" : "+"} ${Math.abs(k)}`;
      const answer = ask === "value" ? k : h;
      const item = number(
        ask === "value"
          ? `What is the least value of $${shape}$?`
          : `At which value of $x$ does $y = ${shape}$ take its least value?`,
        answer,
        {
          explanation: plain(
            `The square is never below 0, and is 0 when ${factor(h)} = 0, at x = ${h}. So the least value is ${k}, at x = ${h}: the vertex is (${h}, ${k}).`,
          ),
          hints: ["What is the smallest a square can be?", "When is the squared bracket 0?"],
          check: ask === "value" ? `min((x - (${h}))**2 + (${k}) for x in range(-50, 50))` : `${h}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(-answer),
          String(ask === "value" ? h : k),
          String(-(ask === "value" ? h : k)),
        ]),
      };
    },
  }),
  short({
    id: "fn.vertex.least",
    concept: "fn.vertex",
    slot: "vx-vertex",
    seconds: 75,
    make(rng) {
      const p = nonZero(rng, -6, 6);
      const c = rng.int(-10, 20);
      const name = rng.pick(["f", "g", "h"]);
      const least = c - p * p;
      return number(
        `What is the smallest number in the range of $${name}(x) = ${texSpaced(quadratic(2 * p, c))}$?`,
        least,
        {
          explanation: plain(
            `Complete the square: ${texSpaced(quadratic(2 * p, c))} = (${linear(1, "x", p).replace(/([+-])/, " $1 ")})²${least === 0 ? "" : ` ${least < 0 ? "−" : "+"} ${Math.abs(least)}`}. The square is never negative and is 0 at x = ${-p}, so the smallest output is ${least}.`,
          ),
          hints: ["Complete the square.", "What is the least the squared bracket can be?"],
          check: `min(x*x + (${2 * p})*x + (${c}) for x in range(-50, 50))`,
        },
      );
    },
  }),
  short({
    id: "fn.vertex.from-roots",
    concept: "fn.vertex",
    slot: "vx-symmetry",
    seconds: 75,
    make(rng) {
      const r = rng.int(-8, 6);
      const s = r + 2 * rng.int(1, 6);
      const m = (r + s) / 2;
      const least = (m - r) * (m - s);
      const ask = rng.pick(["x", "value"] as const);
      return number(
        `A parabola $y = x^2 + bx + c$ crosses the x-axis at $x = ${r}$ and $x = ${s}$. ${
          ask === "x" ? "At what x is its vertex?" : "What is the least value of $y$?"
        }`,
        ask === "x" ? m : least,
        {
          explanation: plain(
            `The vertex is halfway between the roots, at x = (${r} + ${put(s)}) ÷ 2 = ${m}.${
              ask === "x"
                ? ""
                : ` The rule is y = ${bracket(r)}${bracket(s)}, so its least value is (${m} − ${put(r)})(${m} − ${put(s)}) = ${least}.`
            }`,
          ),
          hints: [
            "Where is the vertex, compared with the roots?",
            ask === "x"
              ? "Halfway between two numbers is their mean."
              : "Write the rule from its roots, then put in the vertex's x.",
          ],
          check: ask === "x" ? `(${r} + ${s})/2` : `min((x - (${r}))*(x - (${s})) for x in range(-50, 50))`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
