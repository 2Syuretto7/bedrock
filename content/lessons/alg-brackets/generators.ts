import "server-only";
import { mistakes, nonZero, plain, python, tex, texSpaced, type Term } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { gcd } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const LETTERS = ["x", "a", "y", "t", "n"] as const;

/** A bracket such as (2x - 3) for LaTeX. */
const bracket = (terms: readonly Term[]) => `(${texSpaced(terms)})`;

const templates: Generator[] = [
  // Expanding.
  quick({
    id: "alg.expand.single",
    concept: "alg.expand",
    slot: "br-single",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const x = rng.pick(LETTERS);
      const k = rng.pick([-7, -6, -5, -4, -3, -2, -1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const a = rng.int(1, 6);
      const b = nonZero(rng, -9, 9);
      const right: Term[] = [
        [k * a, x],
        [k * b, ""],
      ];
      const answer = tex(right);
      const item = expression(
        `Expand $${k === -1 ? "-" : k}${bracket([
          [a, x],
          [b, ""],
        ])}$.`,
        answer,
        {
          explanation: `${plain(String(k))} multiplies both terms in the bracket: ${plain(String(k))} × ${a === 1 ? x : `${a}${x}`} = ${plain(tex([[k * a, x]]))} and ${plain(String(k))} × ${b < 0 ? `(${plain(String(b))})` : b} = ${plain(String(k * b))}.`,
          hints: [`Multiply both terms inside by ${k}.`, "Check the sign of each product."],
          check: python(right),
          form: "expanded",
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          tex([
            [k * a, x],
            [b, ""],
          ]),
          tex([
            [k * a, x],
            [-k * b, ""],
          ]),
          tex([
            [-k * a, x],
            [k * b, ""],
          ]),
          tex([
            [k + a, x],
            [k * b, ""],
          ]),
        ]),
      };
    },
  }),
  quick({
    id: "alg.expand.double",
    concept: "alg.expand",
    slot: "br-double",
    seconds: 50,
    make(rng) {
      const x = rng.pick(LETTERS);
      const a = nonZero(rng, -9, 9);
      let b = nonZero(rng, -9, 9);
      if (a + b === 0) b = b + 1 === 0 ? 2 : b + 1;
      const right: Term[] = [
        [1, `${x}^2`],
        [a + b, x],
        [a * b, ""],
      ];
      const answer = tex(right);
      const item = expression(
        `Expand and simplify $${bracket([
          [1, x],
          [a, ""],
        ])}${bracket([
          [1, x],
          [b, ""],
        ])}$.`,
        answer,
        {
          explanation: `Every term times every term: ${x}², then ${plain(tex([[b, x]]))} and ${plain(tex([[a, x]]))}, which make ${plain(tex([[a + b, x]]))}, and ${plain(String(a))} × ${b < 0 ? `(${plain(String(b))})` : b} = ${plain(String(a * b))}.`,
          hints: ["There are four products.", "The two middle products are like terms."],
          check: python(right),
          form: "expanded",
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          tex([
            [1, `${x}^2`],
            [a * b, ""],
          ]),
          tex([
            [1, `${x}^2`],
            [a + b, x],
            [a + b, ""],
          ]),
          tex([
            [1, `${x}^2`],
            [a * b, x],
            [a + b, ""],
          ]),
          tex([
            [1, `${x}^2`],
            [a - b, x],
            [a * b, ""],
          ]),
        ]),
      };
    },
  }),
  short({
    id: "alg.expand.general",
    seconds: 105,
    concept: "alg.expand",
    slot: "br-double",
    make(rng) {
      const x = rng.pick(LETTERS);
      const p = rng.int(1, 4);
      const q = rng.int(2, 5);
      const a = nonZero(rng, -7, 7);
      const b = nonZero(rng, -7, 7);
      const square = rng.next() < 0.3;
      const [q2, b2] = square ? [p, a] : [q, b];
      const right: Term[] = [
        [p * q2, `${x}^2`],
        [p * b2 + q2 * a, x],
        [a * b2, ""],
      ];
      const first = bracket([
        [p, x],
        [a, ""],
      ]);
      return expression(
        `Expand and simplify $${
          square
            ? `${first}^2`
            : `${first}${bracket([
                [q2, x],
                [b2, ""],
              ])}`
        }$.`,
        tex(right),
        {
          explanation: `${square ? "Write the square as two equal brackets. " : ""}Multiply every term of the first bracket by every term of the second: ${plain(tex([[p * q2, `${x}^2`]]))}, ${plain(tex([[p * b2, x]]))}, ${plain(tex([[q2 * a, x]]))} and ${plain(String(a * b2))}. The middle two are like terms.`,
          hints: [
            square ? "A square is a bracket times itself." : "There are four products to find.",
            "Collect the two middle terms.",
          ],
          check: python(right),
          form: "expanded",
        },
      );
    },
  }),
  short({
    id: "alg.expand.simplify",
    seconds: 105,
    concept: "alg.expand",
    slot: "br-simplify",
    make(rng) {
      const x = rng.pick(LETTERS);
      const m = rng.int(2, 7);
      let n = nonZero(rng, -6, 6);
      if (m + n === 0) n += 1;
      const a = nonZero(rng, -9, 9);
      const b = nonZero(rng, -9, 9);
      const right: Term[] = [
        [m + n, x],
        [m * a + n * b, ""],
      ];
      const second = `${n < 0 ? " - " : " + "}${Math.abs(n) === 1 ? "" : Math.abs(n)}${bracket([
        [1, x],
        [b, ""],
      ])}`;
      return expression(
        `Expand and simplify $${m}${bracket([
          [1, x],
          [a, ""],
        ])}${second}$.`,
        tex(right),
        {
          explanation: `Expand each bracket, with the sign in front of the second one going in with its number: ${plain(
            texSpaced([
              [m, x],
              [m * a, ""],
            ]),
          )} and ${plain(
            texSpaced([
              [n, x],
              [n * b, ""],
            ]),
          )}. Then collect like terms.`,
          hints: [
            "Expand each bracket on its own.",
            n < 0
              ? `The second bracket is multiplied by ${plain(String(n))}, sign and all.`
              : `Collect the ${x} terms and the numbers.`,
          ],
          check: python(right),
          form: "expanded",
        },
      );
    },
  }),

  // Factorising.
  quick({
    id: "alg.factorise.fill",
    concept: "alg.factorise",
    slot: "br-factor",
    difficulty: -0.5,
    make(rng) {
      const x = rng.pick(LETTERS);
      const k = rng.int(2, 9);
      let a = rng.int(1, 7);
      let b = nonZero(rng, -9, 9);
      while (gcd(a, Math.abs(b)) !== 1) {
        a = rng.int(1, 7);
        b = nonZero(rng, -9, 9);
      }
      const inside: Term[] = [
        [a, x],
        [b, ""],
      ];
      const answer = tex(inside);
      const item = expression(
        `Complete the factorisation $${texSpaced([
          [k * a, x],
          [k * b, ""],
        ])} = ${k}(\\ldots)$. What goes inside the bracket?`,
        answer,
        {
          explanation: `Divide each term by ${k}: ${plain(tex([[k * a, x]]))} ÷ ${k} = ${plain(tex([[a, x]]))} and ${plain(String(k * b))} ÷ ${k} = ${plain(String(b))}. Check by expanding: ${k}(${plain(texSpaced(inside))}) gives back the expression.`,
          hints: [`Divide every term by ${k}.`, "Check by expanding your answer."],
          check: python(inside),
          form: "expanded",
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          tex([
            [k * a, x],
            [b, ""],
          ]),
          tex([
            [a, x],
            [k * b, ""],
          ]),
          tex([
            [a, x],
            [-b, ""],
          ]),
          tex([
            [a * k, x],
            [b * k, ""],
          ]),
        ]),
      };
    },
  }),
  quick({
    id: "alg.factorise.hcf",
    concept: "alg.factorise",
    slot: "br-factor",
    seconds: 40,
    make(rng) {
      const x = rng.pick(["x", "a", "y"]);
      const g = rng.int(2, 9);
      let [m, n] = [rng.int(1, 6), rng.int(1, 6)];
      while (m === n || gcd(m, n) !== 1) [m, n] = [rng.int(1, 6), rng.int(1, 6)];
      const [p, q] = rng.next() < 0.5 ? [rng.int(1, 3), rng.int(1, 3)] : [2, 1];
      const low = Math.min(p, q);
      const high = Math.max(p, q);
      const power = (k: number) => (k === 1 ? x : `${x}^${k}`);
      const answer = tex([[g, power(low)]]);
      const item = expression(
        `What is the highest common factor of $${tex([[g * m, power(p)]])}$ and $${tex([[g * n, power(q)]])}$?`,
        answer,
        {
          explanation: `The highest common factor of ${g * m} and ${g * n} is ${g}. Both terms contain ${x} at least ${low === 1 ? "once" : `${low} times`}, so the factor is ${plain(answer)}.`,
          hints: [`Find the highest common factor of ${g * m} and ${g * n}.`, `How many ${x}'s do both terms contain?`],
          check: `${g}*${x}**${low}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(answer, [
          String(g),
          tex([[g, power(high)]]),
          tex([[g * Math.min(m, n), power(low)]]),
          tex([[g * m * n, power(high)]]),
        ]).filter((w) => w !== tex([[g, power(low)]])),
      };
    },
  }),
  short({
    id: "alg.factorise.x-factor",
    seconds: 105,
    concept: "alg.factorise",
    slot: "br-factor",
    make(rng) {
      const x = rng.pick(["x", "a", "y", "n"]);
      const g = rng.int(1, 8);
      let [a, b] = [rng.int(1, 9), nonZero(rng, -9, 9)];
      while (gcd(a, Math.abs(b)) !== 1) [a, b] = [rng.int(1, 9), nonZero(rng, -9, 9)];
      const inside: Term[] = [
        [a, x],
        [b, ""],
      ];
      const outside = tex([[g, x]]);
      return expression(
        `Factorise $${texSpaced([
          [g * a, `${x}^2`],
          [g * b, x],
        ])}$ fully, as $${outside}(\\ldots)$. What goes inside the bracket?`,
        tex(inside),
        {
          explanation: `The highest common factor of the two terms is ${outside}. Divide each term by it, the numbers and the ${x}'s both, and check by expanding.`,
          hints: [`Divide each term by ${outside}.`, `${x}² divided by ${x} is ${x}.`],
          check: python(inside),
          form: "expanded",
        },
      );
    },
  }),
  short({
    id: "alg.factorise.number",
    seconds: 75,
    concept: "alg.factorise",
    slot: "br-factor",
    make(rng) {
      const a = rng.int(11, 99);
      const total = rng.pick([100, 1000]);
      const b = rng.int(total === 100 ? 11 : 101, total === 100 ? 89 : 899);
      const c = total - b;
      return number(
        `Take out a common factor to work out $${a} \\times ${b} + ${a} \\times ${c}$ without a calculator.`,
        a * total,
        {
          explanation: `Both products contain ${a}, so the sum is ${a} × (${b} + ${c}) = ${a} × ${total} = ${a * total}.`,
          hints: ["Which number appears in both products?", `What do ${b} and ${c} add to?`],
          check: `${a}*${b} + ${a}*${c}`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
