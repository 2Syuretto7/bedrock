import "server-only";
import { gcd, lcm, plainFraction, texFraction } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

/** p and q with no common factor, p < q unless improper is asked for. */
function coprime(rng: Rng, maxQ: number): [number, number] {
  for (;;) {
    const q = rng.int(3, maxQ);
    const p = rng.int(1, q - 1);
    if (gcd(p, q) === 1) return [p, q];
  }
}

const PARTS = [
  { whole: "an hour", unit: "minutes", size: 60 },
  { whole: "a day", unit: "hours", size: 24 },
  { whole: "a metre", unit: "centimetres", size: 100 },
  { whole: "a kilogram", unit: "grams", size: 1000 },
  { whole: "a year", unit: "months", size: 12 },
] as const;

/** Questions on Fractions, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.fractions.meaning",
    concept: "num.fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fr-python",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const q = rng.int(3, 12);
        const whole = rng.int(1, 9);
        let r = rng.int(1, q - 1);
        while (gcd(whole * q + r, q) !== 1) r = (r % (q - 1)) + 1;
        const p = whole * q + r;
        const right = `${whole} and ${whole + 1}`;
        const { options, correct } = shuffled(rng, right, [
          `${whole - 1} and ${whole}`,
          `${whole + 1} and ${whole + 2}`,
          `${p - 1} and ${p}`,
        ]);
        return {
          prompt: `Between which two whole numbers does $${texFraction(p, q)}$ lie?`,
          question: { kind: "choice", options },
          key: { kind: "choice", correct, options: options.length },
          explanation: `A fraction is a division: ${p} ÷ ${q} is ${whole} with ${r} left over, so ${p}/${q} is ${whole} and ${r}/${q}, between ${whole} and ${whole + 1}.`,
          hints: ["A fraction is its numerator divided by its denominator.", `How many whole ${q}s are there in ${p}?`],
        };
      }
      const part = rng.pick(PARTS);
      let n = rng.int(2, part.size - 1);
      while (gcd(n, part.size) === 1 && part.size > 12) n = rng.int(2, part.size - 1);
      return {
        prompt: `What fraction of ${part.whole} is ${n} ${part.unit}? Give it in its simplest form.`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(n, part.size), form: "fraction" },
        explanation: `There are ${part.size} ${part.unit} in ${part.whole}, so ${n} of them are ${n}/${part.size} of it, which simplifies to ${plainFraction(n, part.size)}.`,
        hints: [`How many ${part.unit} make ${part.whole}?`, "Divide the top and bottom by their greatest common divisor."],
        check: `__import__("fractions").Fraction(${n}, ${part.size})`,
      };
    },
  },
  {
    id: "num.equivalent-fractions.simplest",
    concept: "num.equivalent-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fr-simplify",
    version: "1",
    make(rng) {
      const [p, q] = coprime(rng, 15);
      const k = rng.int(2, 12);
      if (rng.next() < 0.6) {
        return {
          prompt: `Write $\\frac{${p * k}}{${q * k}}$ in its simplest form.`,
          question: { kind: "expression" },
          key: { kind: "expression", expected: texFraction(p, q), form: "fraction" },
          explanation: `The greatest common divisor of ${p * k} and ${q * k} is ${k * gcd(p, q)}. Dividing the top and bottom by it gives ${p}/${q}, and ${p} and ${q} share no factor, so it is in simplest form.`,
          hints: [`Find the gcd of ${p * k} and ${q * k}.`, "Divide the top and bottom by it."],
          check: `__import__("fractions").Fraction(${p * k}, ${q * k})`,
        };
      }
      return {
        prompt: `What number goes in the box? $\\frac{${p}}{${q}} = \\frac{\\square}{${q * k}}$`,
        question: { kind: "number" },
        key: { kind: "number", value: p * k },
        explanation: `The denominator was multiplied by ${k}, from ${q} to ${q * k}, so the numerator must be too: ${p} × ${k} = ${p * k}.`,
        hints: [`What was ${q} multiplied by to give ${q * k}?`, "Multiply the top by the same number."],
        check: `${p} * ${q * k} // ${q}`,
      };
    },
  },
  {
    id: "num.lcm.compare",
    concept: "num.lcm",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fr-order",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const g = rng.int(2, 6);
        const a = g * rng.int(2, 9);
        let b = g * rng.int(2, 9);
        if (b === a) b += g;
        const value = lcm(a, b);
        return {
          prompt: `What is the lowest common multiple of ${a} and ${b}?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `The lcm is the product divided by the gcd: ${a} × ${b} ÷ ${gcd(a, b)} = ${value}. It is the smallest number both divide into.`,
          hints: ["List multiples of the larger number until the smaller one divides one of them.", "Or: lcm(a, b) = a × b ÷ gcd(a, b)."],
          check: `__import__("math").lcm(${a}, ${b})`,
        };
      }
      for (;;) {
        const [a, b] = coprime(rng, 12);
        const [c, d] = coprime(rng, 12);
        if (b === d || a * d === b * c) continue;
        const common = lcm(b, d);
        const first = a * d > c * b;
        const right = first ? `${a}/${b}` : `${c}/${d}`;
        const { options, correct } = shuffled(rng, right, [first ? `${c}/${d}` : `${a}/${b}`, "They are equal"]);
        return {
          prompt: `Which is larger, $\\frac{${a}}{${b}}$ or $\\frac{${c}}{${d}}$?`,
          question: { kind: "choice", options },
          key: { kind: "choice", correct, options: options.length },
          explanation: `Over the common denominator ${common}, ${a}/${b} is ${(a * common) / b}/${common} and ${c}/${d} is ${(c * common) / d}/${common}, so ${right} is larger.`,
          hints: ["Rewrite both over a common denominator, such as the lcm of the denominators.", "Then compare the numerators."],
        };
      }
    },
  },
];

export const generators = generated(templates);
