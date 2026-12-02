import "server-only";
import { commas } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Percentages, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.percentages.of-and-as",
    concept: "num.percentages",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-of",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const percent = rng.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]);
        const amount = 20 * rng.int(2, 40);
        const value = (percent * amount) / 100;
        return {
          prompt: `What is ${percent}% of ${commas(amount)}?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `${percent}% is ${percent}/100, so ${percent}% of ${commas(amount)} is ${commas(amount)} × ${percent} ÷ 100 = ${value}.`,
          hints: ["Per cent means out of a hundred.", "Find 1% or 10% first, then scale up."],
          check: `${amount} * ${percent} / 100`,
        };
      }
      const whole = rng.pick([20, 25, 40, 50, 80, 200, 250, 400]);
      // Percentages that make a whole number of the whole.
      const value = rng.pick([5, 10, 15, 20, 30, 35, 40, 45, 55, 60, 65, 70, 80, 85, 90, 95].filter((p) => (whole * p) % 100 === 0));
      const n = (whole * value) / 100;
      return {
        prompt: `${n} out of ${whole} is what percentage?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `As a fraction, ${n} out of ${whole} is ${n}/${whole}. Multiplying by 100 gives ${value}%.`,
        hints: ["Write it as a fraction first.", "Multiply by 100 to turn the fraction into a percentage."],
        check: `${n} / ${whole} * 100`,
      };
    },
  },
  {
    id: "num.percentage-change.multiplier",
    concept: "num.percentage-change",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-reverse",
    version: "1",
    make(rng) {
      const percent = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
      const up = rng.next() < 0.5;
      const multiplier = (100 + (up ? percent : -percent)) / 100;
      const original = 20 * rng.int(5, 100);
      const after = (original * (100 + (up ? percent : -percent))) / 100;
      if (rng.next() < 0.5) {
        return {
          prompt: `A price of ₹${commas(original)} ${up ? "rises" : "falls"} by ${percent}%. What is the new price, in rupees?`,
          question: { kind: "number" },
          key: { kind: "number", value: after },
          explanation: `${up ? "A rise" : "A fall"} of ${percent}% multiplies the price by ${multiplier}: ₹${commas(original)} × ${multiplier} = ₹${commas(after)}.`,
          hints: [`What single number do you multiply by for a ${percent}% ${up ? "rise" : "fall"}?`, `It is 1 ${up ? "+" : "−"} ${percent / 100}.`],
          check: `${original} * (100 ${up ? "+" : "-"} ${percent}) / 100`,
        };
      }
      return {
        prompt: `After a ${percent}% ${up ? "rise" : "discount"}, a price is ₹${commas(after)}. What was the price before, in rupees?`,
        question: { kind: "number" },
        key: { kind: "number", value: original },
        explanation: `The change multiplied the old price by ${multiplier}, so undo it by dividing: ₹${commas(after)} ÷ ${multiplier} = ₹${commas(original)}. ${up ? "Taking" : "Adding"} ${percent}% of the new price would not undo it, because the percentage was of the old price.`,
        hints: [`The old price was multiplied by ${multiplier}.`, `Divide by ${multiplier} to undo it.`],
        check: `${after} * 100 / (100 ${up ? "+" : "-"} ${percent})`,
      };
    },
  },
  {
    id: "num.compound.growth",
    concept: "num.compound",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-python",
    version: "1",
    make(rng) {
      const percent = rng.pick([5, 10, 20, 50]);
      const years = rng.int(2, 4);
      const start = rng.pick([1000, 2000, 5000, 10_000, 8000]);
      const grow = rng.next() < 0.7;
      const factor = (100 + (grow ? percent : -percent)) / 100;
      const exact = start * factor ** years;
      return {
        prompt: `₹${commas(start)} ${grow ? "grows" : "shrinks"} by ${percent}% every year. What is it worth after ${years} years, to the nearest rupee?`,
        question: { kind: "number" },
        key: { kind: "number", value: exact, tolerance: 0.5 },
        explanation: `Each year multiplies the amount by ${factor}, so after ${years} years it is ₹${commas(start)} × ${factor}^${years}, about ₹${commas(Math.round(exact))}. Adding ${percent}% of the starting amount each year would be wrong: each year's ${percent}% is of the amount at that time.`,
        hints: [`Each year multiplies the amount by ${factor}.`, `Multiply by ${factor} once for each of the ${years} years, which is multiplying by ${factor}^${years}.`],
        check: `${start} * ${factor} ** ${years}`,
      };
    },
  },
];

export const generators = generated(templates);
