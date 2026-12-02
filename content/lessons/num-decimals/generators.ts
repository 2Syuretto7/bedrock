import "server-only";
import { gcd, plainFraction, texFraction } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const fraction = (p: number, q: number) => `__import__("fractions").Fraction(${p}, ${q})`;

/** Whether p/q, in simplest form, has only 2s and 5s in its denominator. */
function terminates(p: number, q: number): boolean {
  let d = q / gcd(p, q);
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

/** Questions on Decimals, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.fraction-decimal.both-ways",
    concept: "num.fraction-decimal",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "de-to-fraction",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const q = rng.pick([4, 5, 8, 16, 20, 25, 40, 50]);
        let p = rng.int(1, q - 1);
        while (gcd(p, q) !== 1) p += 1;
        return {
          prompt: `Write $${texFraction(p, q)}$ as a decimal.`,
          question: { kind: "number" },
          key: { kind: "number", value: p / q },
          explanation: `Divide ${p} by ${q}, or make the denominator a power of 10: ${p}/${q} = ${p / q}.`,
          hints: [`Can you scale ${q} up to 10, 100, 1000 or 10,000?`, "Or divide the numerator by the denominator, adding zeros after the point."],
          check: `${p} / ${q}`,
        };
      }
      const places = rng.pick([2, 3]);
      let n = rng.int(2, 10 ** places - 1);
      while (gcd(n, 10 ** places) === 1 || n % 10 === 0) n = rng.int(2, 10 ** places - 1);
      const decimal = `0.${String(n).padStart(places, "0")}`;
      return {
        prompt: `Write ${decimal} as a fraction in its simplest form.`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(n, 10 ** places), form: "fraction" },
        explanation: `${decimal} is ${n}/${10 ** places}. Dividing the top and bottom by their gcd, ${gcd(n, 10 ** places)}, gives ${plainFraction(n, 10 ** places)}.`,
        hints: [`The last digit is in the ${places === 2 ? "hundredths" : "thousandths"} place.`, "Then simplify with the gcd."],
        check: fraction(n, 10 ** places),
      };
    },
  },
  {
    id: "num.recurring-decimals.which",
    concept: "num.recurring-decimals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "de-binary",
    version: "1",
    make(rng) {
      const recurring = rng.next() < 0.5;
      const pick = (wantTerminating: boolean): [number, number] => {
        for (;;) {
          const q = rng.int(3, 40);
          const p = rng.int(1, q - 1);
          if (terminates(p, q) === wantTerminating) return [p, q];
        }
      };
      const [rp, rq] = pick(!recurring);
      const wrong = new Set<string>();
      while (wrong.size < 3) {
        const [p, q] = pick(recurring);
        if (`${p}/${q}` !== `${rp}/${rq}`) wrong.add(`${p}/${q}`);
      }
      const { options, correct } = shuffled(rng, `${rp}/${rq}`, [...wrong]);
      const simplest = rq / gcd(rp, rq);
      return {
        prompt: `Which of these fractions ${recurring ? "gives a recurring decimal" : "gives a decimal that stops"}?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `Put each fraction in simplest form first. A decimal stops exactly when the denominator then has no prime factors but 2 and 5. ${gcd(rp, rq) > 1 ? `${rp}/${rq} simplifies to ${plainFraction(rp, rq)}, with` : `${rp}/${rq} has`} denominator ${simplest}, so its decimal ${recurring ? "recurs" : "stops"}; ${recurring ? "each of the others stops" : "each of the others recurs"}.`,
        hints: ["Simplify each fraction first.", "Does the denominator have any prime factor other than 2 and 5?"],
      };
    },
  },
  {
    id: "num.recurring-to-fraction.convert",
    concept: "num.recurring-to-fraction",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "de-back-late",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      if (form === 0) {
        const d = rng.int(1, 8);
        return {
          prompt: `Write $0.\\overline{${d}}$ as a fraction in its simplest form.`,
          question: { kind: "expression" },
          key: { kind: "expression", expected: texFraction(d, 9), form: "fraction" },
          explanation: `Let x = 0.${d}${d}${d}... Then 10x = ${d}.${d}${d}${d}..., and subtracting, 9x = ${d}, so x = ${d}/9${gcd(d, 9) > 1 ? `, which is ${plainFraction(d, 9)}` : ""}.`,
          hints: ["Call the number x and multiply by 10.", "Subtract x from 10x: the recurring tails cancel."],
          check: fraction(d, 9),
        };
      }
      if (form === 1) {
        let ab = rng.int(1, 98);
        if (ab % 11 === 0) ab += 1;
        const digits = String(ab).padStart(2, "0");
        return {
          prompt: `Write $0.\\overline{${digits}}$ as a fraction in its simplest form.`,
          question: { kind: "expression" },
          key: { kind: "expression", expected: texFraction(ab, 99), form: "fraction" },
          explanation: `Let x = 0.${digits}${digits}... Two digits repeat, so multiply by 100: 100x − x = ${ab}, so x = ${ab}/99${gcd(ab, 99) > 1 ? `, which is ${plainFraction(ab, 99)}` : ""}.`,
          hints: ["Two digits repeat, so multiply by 100.", "Subtract x from 100x and solve."],
          check: fraction(ab, 99),
        };
      }
      const a = rng.int(1, 9);
      let b = rng.int(1, 9);
      if (b === a) b = (b % 9) + 1;
      const top = 10 * a + b - a;
      return {
        prompt: `Write $0.${a}\\overline{${b}}$ as a fraction in its simplest form.`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(top, 90), form: "fraction" },
        explanation: `Let x = 0.${a}${b}${b}${b}... Then 100x = ${a}${b}.${b}${b}... and 10x = ${a}.${b}${b}..., so 90x = ${10 * a + b} − ${a} = ${top}, and x = ${top}/90${gcd(top, 90) > 1 ? `, which is ${plainFraction(top, 90)}` : ""}.`,
        hints: ["Multiply by 10 to bring the repeating part to just after the point, and by 100 to move one repeat past it.", "Subtract the two so the tails cancel."],
        check: fraction(top, 90),
      };
    },
  },
];

export const generators = generated(templates);
