import "server-only";
import { signed } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

/** A number for LaTeX, bracketed when negative: (-7). */
const br = (n: number) => (n < 0 ? `(${n})` : String(n));
const nonzero = (rng: { int(lo: number, hi: number): number }, lo: number, hi: number) => {
  const n = rng.int(lo, hi);
  return n === 0 ? hi : n;
};

/** Questions on Negative numbers, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.integers.order",
    concept: "num.integers",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-python",
    version: "1",
    make(rng) {
      const values = new Set<number>();
      while (values.size < 4) values.add(rng.int(-30, 20));
      const list = [...values];
      const smallest = rng.next() < 0.5;
      const right = smallest ? Math.min(...list) : Math.max(...list);
      const { options, correct } = shuffled(
        rng,
        signed(right),
        list.filter((v) => v !== right).map(signed),
      );
      return {
        prompt: `Which of these numbers is the ${smallest ? "smallest" : "largest"}?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `On the number line, numbers grow from left to right, and a negative number is further left the bigger its size. ${signed(right)} is furthest ${smallest ? "left" : "right"}.`,
        hints: ["Picture the numbers on a number line.", "Among negative numbers, the one with the bigger size is further left."],
      };
    },
  },
  {
    id: "num.number-line.moves",
    concept: "num.number-line",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-subtract",
    version: "1",
    make(rng) {
      const a = nonzero(rng, -15, 15);
      const b = nonzero(rng, -15, 15);
      const c = nonzero(rng, -15, 15);
      const first = rng.pick(["+", "-"] as const);
      const second = rng.pick(["+", "-"] as const);
      const value = (first === "+" ? a + b : a - b) + (second === "+" ? c : -c);
      return {
        prompt: `Work out $${a} ${first} ${br(b)} ${second} ${br(c)}$.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation:
          "Adding a positive number moves right and adding a negative moves left. Subtracting a number is adding its opposite, so subtracting a negative moves right. Work from left to right.",
        hints: ["Subtracting a negative is the same as adding its opposite.", "Work from left to right, one move at a time."],
        check: `${a} ${first} ${br(b)} ${second} ${br(c)}`,
      };
    },
  },
  {
    id: "num.absolute-value.distance",
    concept: "num.absolute-value",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-always",
    version: "1",
    make(rng) {
      const a = rng.int(-40, 10);
      let b = rng.int(-10, 40);
      if (b === a) b += 7;
      if (rng.next() < 0.5) {
        const distance = Math.abs(b - a);
        return {
          prompt: `How far apart are ${signed(a)} and ${signed(b)} on the number line?`,
          question: { kind: "number" },
          key: { kind: "number", value: distance },
          explanation: `The distance between two numbers is the absolute value of their difference: |${signed(b)} − ${a < 0 ? `(${signed(a)})` : a}| = ${distance}.`,
          hints: ["Distance is the size of the difference.", "Subtract one from the other, then drop any minus sign."],
          check: `abs(${b} - (${a}))`,
        };
      }
      // At least one inside is negative, so the bars matter.
      const c = a < 0 ? a : -rng.int(1, 40);
      const value = Math.abs(c) - Math.abs(b);
      return {
        prompt: `Work out $|${c}| - |${b}|$.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `The absolute value of a number is its distance from 0: |${signed(c)}| = ${Math.abs(c)} and |${signed(b)}| = ${Math.abs(b)}. Then ${Math.abs(c)} − ${Math.abs(b)} = ${signed(value)}.`,
        hints: ["The absolute value of a number is its distance from 0, never negative.", "Work out each absolute value before subtracting."],
        check: `abs(${c}) - abs(${b})`,
      };
    },
  },
  {
    id: "num.negative-multiplication.signs",
    concept: "num.negative-multiplication",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "int-times",
    version: "1",
    make(rng) {
      if (rng.next() < 0.6) {
        const xs = [nonzero(rng, -9, 9), nonzero(rng, -9, 9), nonzero(rng, -6, 6)];
        if (!xs.some((x) => x < 0)) xs[rng.int(0, 2)] *= -1;
        const value = xs[0] * xs[1] * xs[2];
        const negatives = xs.filter((x) => x < 0).length;
        return {
          prompt: `Work out $${xs.map(br).join(" \\times ")}$.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Multiply the sizes, ${xs.map((x) => Math.abs(x)).join(" × ")} = ${Math.abs(value)}. There ${negatives === 1 ? "is 1 negative factor" : `are ${negatives} negative factors`}, an ${negatives % 2 ? "odd" : "even"} number, so the product is ${value < 0 ? "negative" : "positive"}: ${signed(value)}.`,
          hints: ["Multiply the sizes first.", "Count the negative factors: an even number of them gives a positive product."],
          check: xs.map((x) => `(${x})`).join(" * "),
        };
      }
      const b = nonzero(rng, -12, 12);
      const q = nonzero(rng, -12, 12);
      const a = b * q;
      return {
        prompt: `Work out $${a} \\div ${br(b)}$.`,
        question: { kind: "number" },
        key: { kind: "number", value: q },
        explanation: `Division follows the same sign rule as multiplication, because ${signed(b)} × ${q < 0 ? `(${signed(q)})` : q} = ${signed(a)}. So ${signed(a)} ÷ ${b < 0 ? `(${signed(b)})` : b} = ${signed(q)}.`,
        hints: ["Divide the sizes first.", "Same signs give a positive answer; different signs give a negative one."],
        check: `${a} // ${br(b)}`,
      };
    },
  },
];

export const generators = generated(templates);
