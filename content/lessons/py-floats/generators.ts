import "server-only";
import { gcd, pyFloat } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const py = (b: boolean) => (b ? "True" : "False");

/** How Python prints a Fraction: 3/4, -3/4, or a whole number on its own. */
function fractionText(p: number, q: number): string {
  const g = gcd(p, q);
  const [a, b] = [p / g, q / g];
  return b === 1 ? String(a) : `${a}/${b}`;
}

/** Questions on Floats as they really are, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "py.float-representation.exact",
    concept: "py.float-representation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-sci",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const m = rng.int(2, 5);
        let k = rng.int(1, 2 ** m - 1);
        if (k % 2 === 0) k += 1;
        // Built as text, so no float arithmetic touches the digits shown.
        const right = `${rng.int(0, 9)}.${String(k / 2 ** m).slice(2)}`;
        const wrong = new Set<string>();
        while (wrong.size < 3) {
          const n = rng.int(1, 99);
          if (n % 25 !== 0) wrong.add(`${rng.int(0, 9)}.${String(n).padStart(2, "0").replace(/0$/, "")}`);
        }
        const { options, correct } = shuffled(rng, right, [...wrong]);
        return {
          prompt: "Which of these numbers can a float store exactly?",
          question: { kind: "choice", options },
          key: { kind: "choice", correct, options: options.length },
          explanation: `A float stores a whole number times a power of 2, so only fractions whose denominator is a power of 2 are exact. ${right} has fractional part ${k}/${2 ** m}; each of the others needs a 5 in its denominator, so its binary digits go on for ever.`,
          hints: ["Write each fractional part as a fraction in simplest form.", "Which denominator is a power of 2?"],
        };
      }
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const c = rng.pick([5, 25, 75]);
      const lines = rng.shuffle([
        { code: `print(0.${a} + 0.${b})`, out: pyFloat(Number(`0.${a}`) + Number(`0.${b}`)) },
        { code: `print(0.${c} + 0.${c})`, out: pyFloat(Number(`0.${c}`) * 2) },
      ]);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: lines.map((l) => l.code).join("\n") + "\n" },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "Tenths are not exact in binary, so each is stored slightly off, and the sum may land on a float that prints with a long tail. Halves and quarters are exact, so their sums print cleanly. Python prints the shortest decimal that reads back as the same float.",
        hints: [`Is 0.${a} stored exactly? Is 0.${c}?`, "A sum of slightly-off tenths need not land on the float nearest the true answer."],
      };
    },
  },
  {
    id: "py.float-comparison.isclose",
    concept: "py.float-comparison",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-isclose",
    version: "1",
    make(rng) {
      let a = rng.int(1, 9);
      let b = rng.int(1, 9);
      // Mostly pairs whose float sum misses, so the question has teeth.
      for (let tries = 0; tries < 10 && Number(`0.${a}`) + Number(`0.${b}`) === (a + b) / 10; tries++) {
        a = rng.int(1, 9);
        b = rng.int(1, 9);
      }
      const total = (a + b) / 10;
      const x = Number(`0.${a}`) + Number(`0.${b}`);
      const literal = String(total);
      const equal = x === Number(literal);
      const lines = rng.shuffle([
        { code: `print(x == ${literal})`, out: py(equal) },
        { code: `print(math.isclose(x, ${literal}))`, out: "True" },
        { code: `print(math.isclose(x - ${literal}, 0))`, out: py(equal) },
        { code: `print(math.isclose(x - ${literal}, 0, abs_tol=1e-12))`, out: "True" },
      ]).slice(0, 3);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `import math\n\nx = 0.${a} + 0.${b}\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation: `As a float, 0.${a} + 0.${b} is ${pyFloat(x)}, which ${equal ? "happens to be" : "is not"} exactly the float ${literal}. math.isclose allows a relative difference of a billionth, so it says True. Near 0 a relative tolerance is no help, because a billionth of 0 is 0: comparing with 0 needs abs_tol.`,
        hints: [`What is 0.${a} + 0.${b} as a float?`, "math.isclose(a, 0) is True only when a is exactly 0, unless abs_tol is given."],
      };
    },
  },
  {
    id: "py.exact-fractions.fraction",
    concept: "py.exact-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-true-value",
    version: "1",
    make(rng) {
      const [b, d] = [rng.int(2, 9), rng.int(2, 9)];
      const [a, c] = [rng.int(1, b * 2), rng.int(1, d * 2)];
      const k = rng.int(2, 6);
      const [p, q] = [rng.int(1, 8), rng.int(2, 9)];
      const op = rng.pick(["+", "-", "*"] as const);
      const [num, den] =
        op === "+" ? [a * d + c * b, b * d] : op === "-" ? [a * d - c * b, b * d] : [a * c, b * d];
      const power = rng.int(55, 70);
      const lines = rng.shuffle([
        { code: `print(Fraction(${a}, ${b}) ${op} Fraction(${c}, ${d}))`, out: fractionText(num, den) },
        { code: `print(Fraction(${p * k}, ${q * k}))`, out: fractionText(p, q) },
        { code: `print(2 ** ${power} + 1)`, out: String(BigInt(2) ** BigInt(power) + BigInt(1)) },
      ]).slice(0, 2);
      return {
        prompt: "What does this program print?",
        question: { kind: "output", code: `from fractions import Fraction\n\n${lines.map((l) => l.code).join("\n")}\n` },
        key: { kind: "output", expected: lines.map((l) => l.out).join("\n") },
        explanation:
          "A Fraction keeps an exact numerator and denominator, always in simplest form, and prints as p/q, or as a whole number when the denominator is 1. An int is exact at any size: Python keeps every digit.",
        hints: ["Work the fraction out exactly, as on paper, then simplify.", "An int never loses digits, however large."],
      };
    },
  },
];

export const generators = generated(templates);
