import "server-only";
import { commas, texNumber } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

/** A whole number rounded to one significant figure, school style. */
const oneFigure = (n: number) => {
  const step = 10 ** (String(n).length - 1);
  return Math.round(n / step) * step;
};

/** A whole number whose second digit is not 5, so rounding to one figure is never a tie. */
function noTie(rng: Rng, lo: number, hi: number) {
  let n = rng.int(lo, hi);
  while (String(n)[1] === "5") n = rng.int(lo, hi);
  return n;
}

const PREFIXES = [
  ["kilo", 3],
  ["mega", 6],
  ["giga", 9],
  ["tera", 12],
] as const;

/** Questions on Rounding and estimation, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.rounding.figures-places",
    concept: "num.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-error",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      if (form === 0) {
        const figures = rng.int(1, 3);
        let n = rng.int(10_000, 999_999);
        const step = 10 ** (String(n).length - figures);
        while (n % step === step / 2) n += 1;
        const value = Math.round(n / step) * step;
        return {
          prompt: `Round $${texNumber(n)}$ to ${figures} significant figure${figures === 1 ? "" : "s"}.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Keep the first ${figures} digit${figures === 1 ? "" : "s"}, look at the next one to decide whether to round up, and fill the rest with zeros: ${commas(n)} becomes ${commas(value)}.`,
          hints: ["Significant figures count from the first digit that is not zero.", "Look at the digit just after the last one you keep: 5 or more rounds up."],
          check: `round(${n}, -${String(n).length - figures})`,
        };
      }
      if (form === 1) {
        let t = rng.int(1001, 99999);
        if (t % 10 === 0 || t % 10 === 5) t += 1;
        const shown = (t / 1000).toFixed(3);
        const value = Math.round(t / 10) / 100;
        return {
          prompt: `Round ${shown} to 2 decimal places.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Keep two digits after the point and look at the third: ${shown} rounds to ${value.toFixed(2)}.`,
          hints: ["Look at the third digit after the point.", "5 or more rounds the second digit up."],
        };
      }
      let m = rng.int(1000, 9949);
      if (m % 100 === 50) m += 1;
      const zeros = rng.int(2, 4);
      const x = m / 10 ** (3 + zeros);
      const value = Math.round(m / 100) / 10 ** (1 + zeros);
      return {
        prompt: `Round ${x.toFixed(3 + zeros)} to 2 significant figures.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `The zeros at the front are not significant; they only place the digits. Keep the first two digits that are not zero and round: ${x.toFixed(3 + zeros)} becomes ${value.toFixed(1 + zeros)}.`,
        hints: ["Zeros at the front of a decimal are not significant.", "Keep the first two digits that are not zero, then look at the next."],
      };
    },
  },
  {
    id: "num.scientific-notation.convert",
    concept: "num.scientific-notation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-python",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      const m = rng.int(1, 9) * 10 + rng.int(1, 9);
      const mantissa = `${Math.floor(m / 10)}.${m % 10}`;
      if (form === 0) {
        const n = rng.int(-4, 7);
        const value = n >= 1 ? m * 10 ** (n - 1) : m / 10 ** (1 - n);
        return {
          prompt: `Write $${mantissa} \\times 10^{${n}}$ as an ordinary number.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Multiplying by 10 to the power ${n} moves the point ${Math.abs(n)} place${Math.abs(n) === 1 ? "" : "s"} to the ${n >= 0 ? "right" : "left"}: ${mantissa} × 10^${n} = ${n >= 1 ? commas(value) : value}.`,
          hints: ["A positive power moves the point right; a negative power moves it left.", "Fill any gaps with zeros."],
          check: `${mantissa}e${n}`,
        };
      }
      if (form === 1) {
        const n = rng.int(-5, 9);
        const shown = n >= 1 ? commas(m * 10 ** (n - 1)) : (m / 10 ** (1 - n)).toFixed(1 - n);
        return {
          prompt: `Written in scientific notation, ${shown} is $${mantissa} \\times 10^{n}$. What is $n$?`,
          question: { kind: "number" },
          key: { kind: "number", value: n },
          explanation: `Move the point until one digit that is not zero is in front of it: that takes ${Math.abs(n)} place${Math.abs(n) === 1 ? "" : "s"} ${n >= 0 ? "to the left" : "to the right"}, so n is ${n}.`,
          hints: ["How many places must the point move to leave one digit in front of it?", "Numbers below 1 have a negative power."],
        };
      }
      const [big, bigPower] = rng.pick(PREFIXES.slice(1));
      const [small, smallPower] = rng.pick(PREFIXES.filter(([, p]) => p < bigPower));
      const count = rng.int(2, 9);
      const value = count * 10 ** (bigPower - smallPower);
      return {
        prompt: `How many ${small}bytes are there in ${count} ${big}bytes?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `${big} is 10^${bigPower} and ${small} is 10^${smallPower}, so each ${big}byte is 10^${bigPower - smallPower} ${small}bytes, and ${count} of them make ${commas(value)}.`,
        hints: ["kilo is 10³, mega 10⁶, giga 10⁹ and tera 10¹².", "Divide the powers of ten: subtract the exponents."],
        check: `${count} * 10 ** ${bigPower - smallPower}`,
      };
    },
  },
  {
    id: "num.estimation.estimate-error",
    concept: "num.estimation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-prime",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const a = noTie(rng, 110, 9_400);
        const b = noTie(rng, 11, 940);
        const value = oneFigure(a) * oneFigure(b);
        return {
          prompt: `Estimate $${texNumber(a)} \\times ${texNumber(b)}$ by rounding each number to 1 significant figure first.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `${commas(a)} is about ${commas(oneFigure(a))} and ${commas(b)} is about ${commas(oneFigure(b))}, so the product is about ${commas(value)}. The exact answer, ${commas(a * b)}, is close.`,
          hints: ["Round each number to its first digit, with zeros after.", "Multiply the first digits, then put back the zeros."],
          check: `round(${a}, -${String(a).length - 1}) * round(${b}, -${String(b).length - 1})`,
        };
      }
      const truth = 20 * rng.int(2, 15);
      const percent = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
      const over = rng.next() < 0.5;
      const estimate = (truth * (100 + (over ? percent : -percent))) / 100;
      return {
        prompt: `An estimate of ${estimate} is made for a true value of ${truth}. What is the relative error, as a percentage?`,
        question: { kind: "number" },
        key: { kind: "number", value: percent },
        explanation: `The absolute error is |${estimate} − ${truth}| = ${Math.abs(estimate - truth)}. Divided by the true value, ${truth}, that is ${Math.abs(estimate - truth) / truth}, or ${percent} per cent.`,
        hints: ["Find the absolute error first: the size of the miss.", "Divide by the true value, then multiply by 100."],
        check: `abs(${estimate} - ${truth}) / ${truth} * 100`,
      };
    },
  },
];

export const generators = generated(templates);
