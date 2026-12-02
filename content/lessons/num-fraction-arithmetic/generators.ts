import "server-only";
import { gcd, lcm, plainFraction, texFraction } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

/** A proper fraction in simplest form with a denominator up to max. */
function proper(rng: Rng, max: number): [number, number] {
  for (;;) {
    const q = rng.int(2, max);
    const p = rng.int(1, q - 1);
    if (gcd(p, q) === 1) return [p, q];
  }
}

const frac = (p: number, q: number) => `\\frac{${p}}{${q}}`;
const fraction = (p: number, q: number) => `__import__("fractions").Fraction(${p}, ${q})`;
const SIMPLEST = "Give your answer in its simplest form.";

/** Questions on Fraction arithmetic, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.fraction-add.common-denominator",
    concept: "num.fraction-add",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fa-mixed",
    version: "1",
    make(rng) {
      let [a, b] = proper(rng, 12);
      let [c, d] = proper(rng, 12);
      while (d === b) [c, d] = proper(rng, 12);
      const subtract = rng.next() < 0.4;
      if (subtract && a * d < c * b) [a, b, c, d] = [c, d, a, b];
      const num = subtract ? a * d - c * b : a * d + c * b;
      const den = b * d;
      const common = lcm(b, d);
      return {
        prompt: `Work out $${frac(a, b)} ${subtract ? "-" : "+"} ${frac(c, d)}$. ${SIMPLEST}`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(num, den), form: "fraction" },
        explanation: `Rewrite both over the lowest common denominator, ${common}: ${(a * common) / b}/${common} ${subtract ? "−" : "+"} ${(c * common) / d}/${common} = ${subtract ? (a * common) / b - (c * common) / d : (a * common) / b + (c * common) / d}/${common}, which is ${plainFraction(num, den)} in simplest form.`,
        hints: [`The lowest common multiple of ${b} and ${d} makes a good common denominator.`, "Once the denominators match, add or subtract the numerators, then simplify."],
        check: `${fraction(a, b)} ${subtract ? "-" : "+"} ${fraction(c, d)}`,
      };
    },
  },
  {
    id: "num.fraction-multiply.product-or-of",
    concept: "num.fraction-multiply",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fa-multiply",
    version: "1",
    make(rng) {
      const [a, b] = proper(rng, 12);
      if (rng.next() < 0.5) {
        const amount = b * rng.int(2, 20);
        const value = (a * amount) / b;
        return {
          prompt: `What is $${frac(a, b)}$ of ${amount}?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `"Of" means multiply: ${amount} ÷ ${b} = ${amount / b} is one ${b === 2 ? "half" : `part in ${b}`}, and ${a} of those parts make ${value}.`,
          hints: [`Divide ${amount} by ${b} first.`, `Then multiply by ${a}.`],
          check: `${amount} * ${a} // ${b}`,
        };
      }
      const [c, d] = proper(rng, 12);
      return {
        prompt: `Work out $${frac(a, b)} \\times ${frac(c, d)}$. ${SIMPLEST}`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(a * c, b * d), form: "fraction" },
        explanation: `Multiply the tops and the bottoms: ${a * c}/${b * d}, which is ${plainFraction(a * c, b * d)} in simplest form. Cancelling common factors before multiplying gives the same answer with smaller numbers.`,
        hints: ["Multiply numerator by numerator and denominator by denominator.", "Cancel any factor shared by a top and a bottom."],
        check: `${fraction(a, b)} * ${fraction(c, d)}`,
      };
    },
  },
  {
    id: "num.fraction-divide.reciprocal",
    concept: "num.fraction-divide",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fa-python",
    version: "1",
    make(rng) {
      const [c, d] = proper(rng, 9);
      if (rng.next() < 0.4) {
        const whole = c * rng.int(2, 12);
        const value = (whole * d) / c;
        return {
          prompt: `How many pieces, each $${frac(c, d)}$ of a metre long, can be cut from ${whole} metres of ribbon?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `That is ${whole} ÷ ${c}/${d}, and dividing by a fraction is multiplying by its reciprocal: ${whole} × ${d}/${c} = ${value}.`,
          hints: ["How many times does the piece go into the whole length?", `Dividing by ${c}/${d} is multiplying by ${d}/${c}.`],
          check: `${whole} * ${d} // ${c}`,
        };
      }
      const [a, b] = proper(rng, 12);
      return {
        prompt: `Work out $${frac(a, b)} \\div ${frac(c, d)}$. ${SIMPLEST}`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(a * d, b * c), form: "fraction" },
        explanation: `Dividing by ${c}/${d} is multiplying by its reciprocal, ${d}/${c}: ${a}/${b} × ${d}/${c} = ${a * d}/${b * c}, which is ${plainFraction(a * d, b * c)} in simplest form.`,
        hints: ["Turn the second fraction upside down.", "Then multiply, and simplify."],
        check: `${fraction(a, b)} / ${fraction(c, d)}`,
      };
    },
  },
];

export const generators = generated(templates);
