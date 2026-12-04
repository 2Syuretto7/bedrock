import "server-only";
import { mistakes, nonZero } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { commas } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

/** a·x + b·y as LaTeX, with 1 and −1 left as signs and terms that are 0 left out. */
function side(a: number, b: number): string {
  const term = (c: number, v: string, first: boolean) => {
    if (c === 0) return "";
    const size = Math.abs(c) === 1 ? "" : String(Math.abs(c));
    if (first) return `${c < 0 ? "-" : ""}${size}${v}`;
    return ` ${c < 0 ? "-" : "+"} ${size}${v}`;
  };
  return a === 0 ? term(b, "y", true) : `${term(a, "x", true)}${term(b, "y", false)}`;
}

/** A whole-number solution and a pair of equations with it, neither a multiple of the other. */
function pair(rng: Rng, coefficients: () => [number, number, number, number]) {
  for (;;) {
    const x = rng.int(-4, 9);
    const y = rng.int(-4, 9);
    const [a, b, c, d] = coefficients();
    if (a * d - b * c === 0) continue;
    return { x, y, a, b, c, d, e: a * x + b * y, f: c * x + d * y };
  }
}

const templates: Generator[] = [
  // Substitution.
  quick({
    id: "alg.substitution.given",
    concept: "alg.substitution",
    slot: "si-sub",
    seconds: 50,
    make(rng) {
      const m = nonZero(rng, -3, 4);
      const k = rng.int(-6, 6);
      let x = rng.int(-3, 8);
      let a = rng.int(1, 5);
      let b = rng.int(1, 4);
      while (a + b * m === 0) [a, b] = [rng.int(1, 5), rng.int(1, 4)];
      if (x === 0) x = 2;
      const y = m * x + k;
      const e = a * x + b * y;
      const ask = rng.pick(["x", "y"] as const);
      const answer = ask === "x" ? x : y;
      const given = `y = ${m === 1 ? "" : m === -1 ? "-" : m}x${k === 0 ? "" : ` ${k < 0 ? "-" : "+"} ${Math.abs(k)}`}`;
      const item = number(`Solve $${given}$ and $${side(a, b)} = ${e}$ together. What is $${ask}$?`, answer, {
        explanation:
          `Put ${given.slice(4).replace(/-/g, "−")} in place of y in the second equation, in a bracket. That leaves one equation in x, which gives x = ${x}. Then y = ${y}.`.replace(
            /(-)(\d)/g,
            "−$2",
          ),
        hints: [
          "The first equation says what y is: put it into the second.",
          ask === "y" ? "Find x first, then y." : "Expand the bracket before collecting.",
        ],
        check:
          ask === "x"
            ? `(${e} - ${b}*(${k}))/(${a} + ${b}*(${m}))`
            : `${m}*(${e} - ${b}*(${k}))/(${a} + ${b}*(${m})) + (${k})`,
      });
      return {
        ...item,
        wrong: mistakes(String(answer), [String(ask === "x" ? y : x), String(-answer), String(answer + 1), String(e)]),
      };
    },
  }),
  quick({
    id: "alg.substitution.check",
    concept: "alg.substitution",
    slot: "si-check",
    seconds: 40,
    difficulty: -0.5,
    make(rng) {
      const { x, y, a, b, c, d, e, f } = pair(rng, () => [
        rng.int(1, 5),
        rng.int(1, 4),
        rng.int(1, 4),
        nonZero(rng, -4, 5),
      ]);
      const item = number(
        `The pair $x = ${x}$, $y = k$ solves both $${side(a, b)} = ${e}$ and $${side(c, d)} = ${f}$. What is $k$?`,
        y,
        {
          explanation:
            `Put x = ${x} into the first equation: ${a * x} + ${b === 1 ? "" : b}y = ${e}, so y = ${y}. Checking in the second, ${c * x} + ${d * y} = ${f}.`
              .replace(/\+ (-)/g, "− ")
              .replace(/(-)(\d)/g, "−$2"),
          hints: [`Put x = ${x} into either equation.`, "Check your value in the other one."],
          check: `(${e} - ${a}*(${x}))/${b}`,
        },
      );
      return { ...item, wrong: mistakes(String(y), [String(x), String(-y), String(y + 1), String(e - a * x)]) };
    },
  }),
  short({
    id: "alg.substitution.rearrange",
    seconds: 75,
    concept: "alg.substitution",
    slot: "si-sub",
    make(rng) {
      const { x, y, a, b, c, d, e, f } = pair(rng, () => [1, rng.int(2, 4), rng.int(2, 5), nonZero(rng, -3, 3)]);
      const ask = rng.pick(["x", "y"] as const);
      return number(
        `Solve $${side(a, b)} = ${e}$ and $${side(c, d)} = ${f}$ together. What is $${ask}$?`,
        ask === "x" ? x : y,
        {
          explanation:
            `Make x the subject of the first equation: x = ${e} − ${b}y. Put that into the second, in a bracket, and solve for y: y = ${y}. Then x = ${x}.`.replace(
              /(-)(\d)/g,
              "−$2",
            ),
          hints: [
            "The first equation has x on its own: make x its subject.",
            "Put that into the second equation, in a bracket.",
          ],
          check: ask === "x" ? `(${e}*${d} - ${b}*${f})/(${d} - ${b}*${c})` : `(${f} - ${c}*${e})/(${d} - ${b}*${c})`,
        },
      );
    },
  }),
  short({
    id: "alg.substitution.word",
    seconds: 75,
    concept: "alg.substitution",
    slot: "si-form",
    make(rng) {
      const forms = [
        () => {
          const child = rng.int(10, 40) * 10;
          const more = rng.int(5, 30) * 10;
          const [adults, children] = [rng.int(1, 4), rng.int(1, 5)];
          const total = adults * (child + more) + children * child;
          return number(
            `An adult's ticket costs ₹${more} more than a child's. ${adults === 1 ? "One adult's ticket" : `${["Two", "Three", "Four"][adults - 2]} adults' tickets`} and ${children === 1 ? "one child's" : `${["two", "three", "four", "five"][children - 2]} children's`} cost ₹${commas(total)} in all. How many rupees does a child's ticket cost?`,
            child,
            {
              explanation: `With c for a child's ticket and a for an adult's, a = c + ${more} and ${adults === 1 ? "" : adults}a + ${children === 1 ? "" : children}c = ${total}. Substituting, ${adults}(c + ${more}) + ${children}c = ${total}, so ${adults + children}c = ${total - adults * more} and c = ${child}.`,
              hints: [
                "Write one equation for each fact.",
                "The first fact says what an adult's ticket costs in terms of a child's.",
              ],
              check: `(${total} - ${adults}*${more})/${adults + children}`,
            },
          );
        },
        () => {
          const w = rng.int(3, 20);
          const more = rng.int(1, 9);
          const l = w + more;
          const ask = rng.pick(["area", "length", "width"] as const);
          const answer = ask === "area" ? l * w : ask === "length" ? l : w;
          return number(
            `A rectangle's perimeter is ${2 * (l + w)} cm, and its length is ${more} cm more than its width. What is its ${ask}, in ${ask === "area" ? "square centimetres" : "centimetres"}?`,
            answer,
            {
              explanation: `With length l and width w, 2l + 2w = ${2 * (l + w)} and l = w + ${more}. Substituting, 4w + ${2 * more} = ${2 * (l + w)}, so w = ${w} and l = ${l}${ask === "area" ? `, and the area is ${l} × ${w} = ${l * w}` : ""}.`,
              hints: ["Write the two facts as equations in l and w.", `The question asks for the ${ask}.`],
              check:
                ask === "area"
                  ? `${l}*${w}`
                  : ask === "length"
                    ? `(${2 * (l + w)} - ${2 * more})/4 + ${more}`
                    : `(${2 * (l + w)} - ${2 * more})/4`,
            },
          );
        },
      ];
      return rng.pick(forms)();
    },
  }),

  // Elimination.
  quick({
    id: "alg.elimination.add",
    concept: "alg.elimination",
    slot: "si-elim",
    difficulty: -0.5,
    seconds: 40,
    make(rng) {
      const x = rng.int(2, 20);
      const y = rng.int(-5, x - 1);
      const ask = rng.pick(["x", "y"] as const);
      const answer = ask === "x" ? x : y;
      const item = number(`Solve $x + y = ${x + y}$ and $x - y = ${x - y}$ together. What is $${ask}$?`, answer, {
        explanation:
          `Adding the equations cancels y: 2x = ${2 * x}, so x = ${x}. Taking the second from the first cancels x: 2y = ${2 * y}, so y = ${y}.`.replace(
            /(-)(\d)/g,
            "−$2",
          ),
        hints: [
          ask === "x" ? "Adding the equations cancels y." : "Taking one equation from the other cancels x.",
          "Divide by 2 at the end.",
        ],
        check: ask === "x" ? `(${x + y} + ${x - y})/2` : `(${x + y} - ${x - y})/2`,
      });
      return {
        ...item,
        wrong: mistakes(String(answer), [
          String(ask === "x" ? y : x),
          String(2 * answer),
          String(x + y),
          String(-answer),
        ]),
      };
    },
  }),
  quick({
    id: "alg.elimination.same",
    concept: "alg.elimination",
    slot: "si-elim",
    seconds: 50,
    make(rng) {
      const { x, y, a, b, c, d, e, f } = pair(rng, () => {
        const shared = nonZero(rng, -4, 5);
        let [p, q] = [rng.int(2, 7), rng.int(1, 6)];
        while (p === q) [p, q] = [rng.int(2, 7), rng.int(1, 6)];
        return [p, shared, q, shared];
      });
      const item = number(`Solve $${side(a, b)} = ${e}$ and $${side(c, d)} = ${f}$ together. What is $x$?`, x, {
        explanation:
          `Both contain ${side(0, b)}, so take the second equation from the first: ${a - c}x = ${e - f}, and x = ${x}. Then y = ${y}.`.replace(
            /(-)(\d)/g,
            "−$2",
          ),
        hints: ["Which letter has the same number in front of it in both?", "Take one equation from the other."],
        check: `(${e} - ${f})/(${a} - ${c})`,
      });
      return {
        ...item,
        wrong: mistakes(String(x), [
          String(y),
          String(-x),
          String(e - f),
          String(Math.round(((e + f) / (a + c)) * 100) / 100),
        ]),
      };
    },
  }),
  short({
    id: "alg.elimination.scale",
    seconds: 75,
    concept: "alg.elimination",
    slot: "si-scale",
    make(rng) {
      const { x, y, a, b, c, d, e, f } = pair(rng, () => [
        rng.int(1, 5),
        nonZero(rng, -4, 5),
        rng.int(1, 5),
        nonZero(rng, -4, 5),
      ]);
      const ask = rng.pick(["x", "y"] as const);
      return number(
        `Solve $${side(a, b)} = ${e}$ and $${side(c, d)} = ${f}$ together. What is $${ask}$?`,
        ask === "x" ? x : y,
        {
          explanation:
            `Multiply the equations so that one letter has the same number in front of it in both, then add or take away to eliminate it. Here x = ${x} and y = ${y}: check both in each equation.`.replace(
              /(-)(\d)/g,
              "−$2",
            ),
          hints: [
            "Multiply one equation, or both, so that the numbers in front of x match.",
            "Then take one from the other, and put the value you find back in.",
          ],
          check:
            ask === "x"
              ? `(${e}*${d} - ${b}*${f})/(${a}*${d} - ${b}*${c})`
              : `(${a}*${f} - ${e}*${c})/(${a}*${d} - ${b}*${c})`,
        },
      );
    },
  }),
  short({
    id: "alg.elimination.word",
    seconds: 75,
    concept: "alg.elimination",
    slot: "si-form",
    make(rng) {
      const [one, two] = rng.pick([
        [
          ["pen", "pens"],
          ["notebook", "notebooks"],
        ],
        [
          ["mango", "mangoes"],
          ["banana", "bananas"],
        ],
        [
          ["cup of chai", "cups of chai"],
          ["samosa", "samosas"],
        ],
        [
          ["pencil", "pencils"],
          ["eraser", "erasers"],
        ],
      ]);
      const p = rng.int(2, 30) * 5;
      const q = rng.int(2, 30) * 5;
      const [a, c] = [rng.int(1, 4), rng.int(5, 8)];
      const b = rng.int(1, 4);
      const askFirst = rng.next() < 0.5;
      const ask = askFirst ? one[0] : two[0];
      const NUMBERS = ["one", "two", "three", "four", "five", "six", "seven", "eight"];
      const some = (n: number, [single, many]: string[]) => `${NUMBERS[n - 1]} ${n === 1 ? single : many}`;
      const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
      return number(
        `${capital(some(a, one))} and ${some(b, two)} cost ₹${a * p + b * q}. ${capital(some(c, one))} and ${some(b, two)} cost ₹${c * p + b * q}. How many rupees does one ${ask} cost?`,
        askFirst ? p : q,
        {
          explanation: `Both purchases include ${some(b, two)}, so taking the first from the second leaves ${some(c - a, one)} costing ₹${(c - a) * p}: one ${one[0]} costs ₹${p}. Then the first purchase gives one ${two[0]} as ₹${q}.`,
          hints: [
            "Write one equation for each purchase.",
            `Both have the same number of ${two[1]}: take one equation from the other.`,
          ],
          check: askFirst
            ? `(${c * p + b * q} - ${a * p + b * q})/(${c} - ${a})`
            : `(${a * p + b * q} - ${a}*${p})/${b}`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
