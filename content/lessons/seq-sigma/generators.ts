import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A number for a sum in an explanation: 5 + −3 written 5 − 3. */
const plus = (k: number) => (k < 0 ? `− ${-k}` : `+ ${k}`);
/** A linear term pk + q for LaTeX, in brackets when it has two parts. */
const term = (p: number, q: number) => {
  const lead = p === 1 ? "k" : p === -1 ? "-k" : `${p}k`;
  return q === 0 ? lead : `(${lead} ${q < 0 ? "-" : "+"} ${Math.abs(q)})`;
};
const sumOf = (from: number | string, to: number | string, body: string) =>
  `\\displaystyle\\sum_{k=${from}}^{${to}} ${body}`;
const squares = (n: number) => (n * (n + 1) * (2 * n + 1)) / 6;
const naturals = (n: number) => (n * (n + 1)) / 2;

/** A whole number from lo to hi that is not 0. */
function nonzero(rng: Rng, lo: number, hi: number): number {
  let k: number;
  do k = rng.int(lo, hi);
  while (k === 0);
  return k;
}

const templates: Generator[] = [
  // Sigma notation.
  quick({
    id: "seq.sigma.value",
    concept: "seq.sigma",
    slot: "sg-read",
    seconds: 45,
    make(rng) {
      const p = nonzero(rng, -3, 5);
      const q = rng.int(-6, 6);
      const a = rng.int(0, 4);
      const b = a + rng.int(2, 4);
      const ks = Array.from({ length: b - a + 1 }, (_, i) => a + i);
      const terms = ks.map((k) => p * k + q);
      const value = terms.reduce((s, t) => s + t, 0);
      const item = number(`What is $${sumOf(a, b, term(p, q))}$?`, value, {
        explanation: `The terms for k = ${ks.join(", ")} are ${terms.join(", ")}, which add to ${value}.`,
        hints: [`Start at k = ${a}.`, "Work out each term, then add."],
        check: `sum(${p} * k + ${q} for k in range(${a}, ${b} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(value - terms[0]),
          String(value + p * (b + 1) + q),
          String(value - q * ks.length + q),
          String(value - terms.at(-1)!),
          String(value + p * (a - 1) + q),
        ]),
      };
    },
  }),
  quick({
    id: "seq.sigma.count",
    concept: "seq.sigma",
    slot: "sg-count",
    seconds: 30,
    make(rng) {
      const a = rng.int(0, 20);
      const b = a + rng.int(5, 60);
      const body = rng.pick(["k^2", "(2k + 1)", "\\dfrac{1}{k + 1}", "3^k", "(k - 4)"]);
      const value = b - a + 1;
      const item = number(`How many terms does $${sumOf(a, b, body)}$ have?`, value, {
        explanation: `k runs from ${a} to ${b}, both included: ${b} − ${a} + 1 = ${value} values, one term each.`,
        hints: [`Does the sum include k = ${a} and k = ${b}?`, "Count the values of k: b − a + 1."],
        check: `len(range(${a}, ${b} + 1))`,
      });
      return { ...item, wrong: mistakes(String(value), [String(value - 1), String(b), String(value + 1)]) };
    },
  }),
  quick({
    id: "seq.sigma.powers",
    concept: "seq.sigma",
    slot: "sg-read",
    seconds: 45,
    make(rng) {
      const r = rng.pick([2, 3]);
      const c = rng.pick([1, 2, 5]);
      const a = rng.int(0, 2);
      const b = a + rng.int(2, r === 2 ? 5 : 3);
      const ks = Array.from({ length: b - a + 1 }, (_, i) => a + i);
      const terms = ks.map((k) => c * r ** k);
      const value = terms.reduce((s, t) => s + t, 0);
      const body = c === 1 ? `${r}^k` : `${c} \\cdot ${r}^k`;
      const item = number(`What is $${sumOf(a, b, body)}$?`, value, {
        explanation: `The terms for k = ${ks.join(", ")} are ${terms.join(", ")}, which add to ${value}.${a === 0 ? ` Note ${r}⁰ = 1.` : ""}`,
        hints: [`Start at k = ${a}.`, "Work out each power, then add."],
        check: `sum(${c} * ${r} ** k for k in range(${a}, ${b} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(value - terms[0]),
          String(c * r ** b),
          String(value + c * r ** (b + 1)),
          String(ks.reduce((s, k) => s + c * r * k, 0)),
        ]),
      };
    },
  }),
  short({
    id: "seq.sigma.exceed",
    concept: "seq.sigma",
    slot: "sg-count",
    seconds: 75,
    make(rng) {
      const bound = rng.int(3, 40) * 50;
      const n = Math.floor((Math.sqrt(8 * bound + 1) - 1) / 2) + 1;
      return number(`What is the smallest $n$ for which $${sumOf(1, "n", "k")}$ is more than ${bound}?`, n, {
        explanation: `The sum is n(n + 1) ÷ 2. For n = ${n - 1} it is ${naturals(n - 1)}, not over ${bound}; for n = ${n} it is ${naturals(n)}. So n = ${n}.`,
        hints: ["Write the sum as a formula in n.", `Try n near the square root of ${2 * bound}.`],
        check: `min(n for n in range(1, 1000) if n * (n + 1) // 2 > ${bound})`,
      });
    },
  }),

  // Rules for sums.
  quick({
    id: "seq.sum-rules.linear",
    concept: "seq.sum-rules",
    slot: "sr-rules",
    seconds: 45,
    make(rng) {
      const p = nonzero(rng, -4, 6);
      const q = nonzero(rng, -9, 9);
      const n = rng.int(10, 40);
      const value = p * naturals(n) + q * n;
      const item = number(`What is $${sumOf(1, n, term(p, q))}$?`, value, {
        explanation: `Split it and take the constant out: ${p} × ${n} × ${n + 1} ÷ 2 ${plus(q)} × ${n} = ${p * naturals(n)} ${plus(q * n)} = ${value}.`,
        hints: ["Split the sum into a sum of k and a sum of a constant.", `How many times is the ${q} added?`],
        check: `sum(${p} * k + ${q} for k in range(1, ${n} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(p * naturals(n) + q),
          String(p * naturals(n)),
          String(p * n * (n + 1) + q * n),
          String(p * naturals(n - 1) + q * n),
        ]),
      };
    },
  }),
  quick({
    id: "seq.sum-rules.quadratic",
    concept: "seq.sum-rules",
    slot: "sr-rules",
    seconds: 60,
    make(rng) {
      const a = rng.pick([1, 2, 3]);
      const b = nonzero(rng, -5, 5);
      const n = rng.int(5, 20);
      const value = a * squares(n) + b * naturals(n);
      const body = `(${a === 1 ? "" : a}k^2 ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}k)`;
      const item = number(`What is $${sumOf(1, n, body)}$?`, value, {
        explanation: `Split it: the squares to ${n} add to ${squares(n)} and the numbers to ${n} add to ${naturals(n)}, so the sum is ${a} × ${squares(n)} ${plus(b)} × ${naturals(n)} = ${value}.`,
        hints: ["Split it into a sum of k² and a sum of k.", "Use n(n + 1)(2n + 1) ÷ 6 and n(n + 1) ÷ 2."],
        check: `sum(${a} * k * k + ${b} * k for k in range(1, ${n} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(a * naturals(n) ** 2 + b * naturals(n)),
          String(a * n * n + b * n),
          String(a * squares(n)),
          String(a * squares(n - 1) + b * naturals(n - 1)),
        ]),
      };
    },
  }),
  quick({
    id: "seq.sum-rules.split",
    concept: "seq.sum-rules",
    slot: "sr-rules",
    seconds: 45,
    make(rng) {
      const n = rng.int(8, 30);
      const su = rng.int(20, 200);
      const sv = rng.int(10, 100);
      const p = nonzero(rng, -3, 4);
      const q = nonzero(rng, -3, 3);
      const c = rng.int(0, 5);
      const value = p * su + q * sv + c * n;
      const inner = `${p === 1 ? "" : p === -1 ? "-" : p}u_k ${q < 0 ? "-" : "+"} ${Math.abs(q) === 1 ? "" : Math.abs(q)}v_k${c === 0 ? "" : ` + ${c}`}`;
      const item = number(
        `Given $${sumOf(1, n, "u_k")} = ${su}$ and $${sumOf(1, n, "v_k")} = ${sv}$, what is $${sumOf(1, n, `(${inner})`)}$?`,
        value,
        {
          explanation: `Split the sum and take the constants out: ${p} × ${su} ${plus(q)} × ${sv}${c === 0 ? "" : ` + ${c} × ${n}`} = ${value}.`,
          hints: [
            "Split the sum into one sum for each part.",
            c === 0 ? "Constant factors come outside." : `How many times is the ${c} added?`,
          ],
          check: `${p} * ${su} + ${q} * ${sv} + ${c} * ${n}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(p * su + q * sv + c),
          String(su + sv + c * n),
          String(p * su - q * sv + c * n),
          String(p * su + q * sv),
        ]),
      };
    },
  }),
  short({
    id: "seq.sum-rules.window",
    concept: "seq.sum-rules",
    slot: "sr-rules",
    seconds: 90,
    make(rng) {
      const m = rng.int(4, 15);
      const n = m + rng.int(5, 15);
      const value = squares(n) - squares(m - 1);
      return number(`What is $${sumOf(m, n, "k^2")}$?`, value, {
        explanation: `Take the squares to ${m - 1} from the squares to ${n}: ${squares(n)} − ${squares(m - 1)} = ${value}.`,
        hints: ["Write it as one sum from k = 1 less another.", `The second sum stops at ${m - 1}, not ${m}.`],
        check: `sum(k ** 2 for k in range(${m}, ${n} + 1))`,
      });
    },
  }),
];

export const generators = generated(templates);
