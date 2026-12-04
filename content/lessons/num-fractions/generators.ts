import "server-only";
import { expression, number, output, quick, short } from "@/content/make";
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
        hints: [
          `How many ${part.unit} make ${part.whole}?`,
          "Divide the top and bottom by their greatest common divisor.",
        ],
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
          hints: [
            "List multiples of the larger number until the smaller one divides one of them.",
            "Or: lcm(a, b) = a × b ÷ gcd(a, b).",
          ],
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
          hints: [
            "Rewrite both over a common denominator, such as the lcm of the denominators.",
            "Then compare the numerators.",
          ],
        };
      }
    },
  },
];

const F = '__import__("fractions").Fraction';
const M = '__import__("math")';
const tf = texFraction;
const bool = (b: boolean) => (b ? "True" : "False");
/** The value of 2^a × 3^b × 5^c, and the same in LaTeX with powers of 0 left out. */
const powers = (e: number[]) => ({
  value: 2 ** e[0] * 3 ** e[1] * 5 ** e[2],
  tex: [2, 3, 5]
    .map((p, i) => (e[i] === 0 ? "" : e[i] === 1 ? String(p) : `${p}^{${e[i]}}`))
    .filter(Boolean)
    .join(" \\times "),
});

const more: Generator[] = [
  // Fractions as division.
  quick({
    id: "num.fractions.share",
    concept: "num.fractions",
    slot: "fr-share",
    difficulty: -0.5,
    make(rng) {
      const thing = rng.pick(["pizzas", "litres of juice", "metres of rope", "hours of work", "kilograms of rice"]);
      const people = rng.int(2, 12);
      let n = rng.int(2, 20);
      if (n % people === 0) n += 1;
      return expression(
        `${n} ${thing} are shared equally among ${people} people. How much does each get? Give a fraction in its simplest form.`,
        tf(n, people),
        {
          form: "fraction",
          explanation: `Sharing is dividing: each gets ${n} ÷ ${people} = ${n}/${people}${gcd(n, people) > 1 ? `, which simplifies to ${plainFraction(n, people)}` : ""}.`,
          hints: ["A fraction is a division.", "Which goes on top: the amount shared, or the number of people?"],
          check: `${F}(${n}, ${people})`,
        },
      );
    },
  }),
  quick({
    id: "num.fractions.to-mixed",
    concept: "num.fractions",
    slot: "fr-improper",
    make(rng) {
      const q = rng.int(2, 12);
      const w = rng.int(1, 12);
      let r = 1;
      do r = rng.int(1, q - 1);
      while (gcd(r, q) !== 1);
      const p = w * q + r;
      const words = {
        explanation: `${p} ÷ ${q} is ${w} with ${r} left over, since ${w} × ${q} + ${r} = ${p}. So ${p}/${q} is ${w} and ${r}/${q}.`,
        hints: [`How many whole ${q}s are there in ${p}?`, "What is left over is the numerator of the fraction part."],
      };
      if (rng.next() < 0.5) {
        return number(`Write $${tf(p, q)}$ as a mixed number. What is its whole-number part?`, w, {
          ...words,
          check: `${p} // ${q}`,
        });
      }
      return expression(
        `Write $${tf(p, q)}$ as a mixed number. What fraction is left over beside the whole part?`,
        tf(r, q),
        {
          ...words,
          form: "fraction",
          check: `${F}(${p} % ${q}, ${q})`,
        },
      );
    },
  }),
  quick({
    id: "num.fractions.from-mixed",
    concept: "num.fractions",
    slot: "fr-improper",
    make(rng) {
      const q = rng.int(2, 12);
      const w = rng.int(1, 9);
      let r = 1;
      do r = rng.int(1, q - 1);
      while (gcd(r, q) !== 1);
      return expression(`Write $${w}\\tfrac{${r}}{${q}}$ as a single fraction.`, tf(w * q + r, q), {
        form: "fraction",
        explanation: `Each whole is ${q} pieces of size 1/${q}, so ${w} wholes are ${w} × ${q} = ${w * q} pieces. ${r} more makes ${w * q + r}, so the answer is ${w * q + r}/${q}.`,
        hints: [
          "How many pieces of that size make one whole?",
          "Multiply the whole part by the denominator, then add the numerator.",
        ],
        check: `${F}(${w} * ${q} + ${r}, ${q})`,
      });
    },
  }),
  quick({
    id: "num.fractions.of-amount",
    concept: "num.fractions",
    slot: "fr-share",
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const n = q * rng.int(2, 30);
      return number(`What is $${tf(p, q)}$ of ${n}?`, (n / q) * p, {
        explanation: `Share ${n} into ${q} equal parts of ${n / q} each, then take ${p} of them: ${p} × ${n / q} = ${(n / q) * p}.`,
        hints: ["Find one part first: divide by the denominator.", "Then take as many parts as the numerator says."],
        check: `${n} // ${q} * ${p}`,
      });
    },
  }),
  short({
    id: "num.fractions.reverse",
    seconds: 75,
    concept: "num.fractions",
    slot: "fr-share",
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const whole = q * rng.int(2, 25);
      const part = (whole / q) * p;
      return number(`$${tf(p, q)}$ of a number is ${part}. What is the number?`, whole, {
        explanation: `${p} of the ${q} equal parts make ${part}, so one part is ${part} ÷ ${p} = ${whole / q}. The whole is ${q} parts: ${q} × ${whole / q} = ${whole}.`,
        hints: ["How big is one part?", "How many parts make the whole?"],
        check: `${part} * ${q} // ${p}`,
      });
    },
  }),
  short({
    id: "num.fractions.between",
    seconds: 75,
    concept: "num.fractions",
    slot: "fr-improper",
    make(rng) {
      const [b, d] = [rng.int(2, 9), rng.int(2, 9)];
      let a = rng.int(1, 8 * b);
      if (a % b === 0) a += 1;
      let c = Math.ceil((a * d) / b) + rng.int(d, 6 * d);
      if (c % d === 0) c += 1;
      const [fa, fc] = [Math.floor(a / b), Math.floor(c / d)];
      return number(`How many whole numbers lie strictly between $${tf(a, b)}$ and $${tf(c, d)}$?`, fc - fa, {
        explanation: `${plainFraction(a, b)} lies between ${fa} and ${fa + 1}, and ${plainFraction(c, d)} between ${fc} and ${fc + 1}. The whole numbers strictly between them run from ${fa + 1} to ${fc}, which is ${fc - fa} of them.`,
        hints: [
          "Turn each fraction into a mixed number.",
          "Which whole number comes just after the first, and just before the second?",
        ],
        check: `len([n for n in range(-1, 200) if ${F}(${a}, ${b}) < n < ${F}(${c}, ${d})])`,
      });
    },
  }),
  short({
    id: "num.fractions.cross-multiply",
    seconds: 135,
    concept: "num.fractions",
    slot: "fr-python",
    make(rng) {
      for (;;) {
        const [a, b] = coprime(rng, 15);
        const [c, d] = coprime(rng, 15);
        if (b === d || a * d === c * b) continue;
        const bigger = a * d > c * b;
        return output(
          `a = ${a}\nb = ${b}\nc = ${c}\nd = ${d}\nprint(a * d, c * b)\nprint(a * d > c * b)\n`,
          `${a * d} ${c * b}\n${bool(bigger)}`,
          {
            explanation: `Over the common denominator ${b} × ${d} = ${b * d}, the numerators are a × d = ${a * d} and c × b = ${c * b}. ${bigger ? `${a * d} is more, so ${a}/${b} is the larger fraction.` : `${a * d} is less, so ${c}/${d} is the larger fraction.`}`,
            hints: ["Work out each product.", "Which fraction does each product stand for?"],
          },
          `This program compares $\\frac{${a}}{${b}}$ with $\\frac{${c}}{${d}}$ by cross-multiplying. What does it print?`,
        );
      }
    },
  }),
  short({
    id: "num.fractions.mixed-in-python",
    seconds: 135,
    concept: "num.fractions",
    slot: "fr-python",
    make(rng) {
      const q = rng.int(2, 12);
      const w = rng.int(1, 20);
      let r = 1;
      do r = rng.int(1, q - 1);
      while (gcd(r, q) !== 1);
      const p = w * q + r;
      return output(
        `p = ${p}\nq = ${q}\nwhole = p // q\nleft = p % q\nprint(whole, left)\nprint(f"{p}/{q} is {whole} and {left}/{q}")\n`,
        `${w} ${r}\n${p}/${q} is ${w} and ${r}/${q}`,
        {
          explanation: `p // q counts the whole ${q}s in ${p}, which is ${w}, and p % q is what is left over, ${r}. Those are exactly the parts of the mixed number.`,
          hints: [`How many whole ${q}s are there in ${p}?`, "The f-string puts each value in place of its name."],
        },
        `This program turns $\\frac{${p}}{${q}}$ into a mixed number. What does it print?`,
      );
    },
  }),

  // Equivalent fractions and simplest form.
  quick({
    id: "num.equivalent-fractions.missing-bottom",
    concept: "num.equivalent-fractions",
    slot: "fr-missing",
    difficulty: -0.5,
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const k = rng.int(2, 9);
      return number(`What number goes in the box? $\\frac{${p}}{${q}} = \\frac{${p * k}}{\\square}$`, q * k, {
        explanation: `The numerator went from ${p} to ${p * k}, multiplied by ${k}, so the denominator must be too: ${q} × ${k} = ${q * k}.`,
        hints: [`What was ${p} multiplied by to give ${p * k}?`, "Multiply the bottom by the same number."],
        check: `${q} * ${p * k} // ${p}`,
      });
    },
  }),
  quick({
    id: "num.equivalent-fractions.scale-down",
    concept: "num.equivalent-fractions",
    slot: "fr-missing",
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const k = rng.int(2, 12);
      return number(`What number goes in the box? $\\frac{${p * k}}{${q * k}} = \\frac{\\square}{${q}}$`, p, {
        explanation: `The denominator was divided by ${k}, from ${q * k} to ${q}, so the numerator must be too: ${p * k} ÷ ${k} = ${p}.`,
        hints: [`What was ${q * k} divided by to give ${q}?`, "Divide the top by the same number."],
        check: `${p * k} * ${q} // ${q * k}`,
      });
    },
  }),
  quick({
    id: "num.equivalent-fractions.gcd-step",
    concept: "num.equivalent-fractions",
    slot: "fr-simplify",
    make(rng) {
      const [p, q] = coprime(rng, 15);
      const k = rng.int(2, 15);
      return number(
        `To put $\\frac{${p * k}}{${q * k}}$ in its simplest form in one step, what number do you divide the top and the bottom by?`,
        k,
        {
          explanation: `The largest number dividing both ${p * k} and ${q * k} is their gcd, ${k}. Dividing by it gives ${p}/${q}, whose top and bottom share no factor.`,
          hints: ["You need the largest number that divides both.", "That is the greatest common divisor."],
          check: `${M}.gcd(${p * k}, ${q * k})`,
        },
      );
    },
  }),
  quick({
    id: "num.equivalent-fractions.simplify-big",
    concept: "num.equivalent-fractions",
    slot: "fr-simplify",
    seconds: 60,
    make(rng) {
      const [p, q] = coprime(rng, 20);
      const k = rng.pick([12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 36]);
      return expression(`Write $\\frac{${p * k}}{${q * k}}$ in its simplest form.`, tf(p, q), {
        form: "fraction",
        explanation: `gcd(${p * k}, ${q * k}) = ${k}. Dividing the top and the bottom by ${k} gives ${p}/${q}, and ${p} and ${q} share no factor.`,
        hints: [
          `Find the gcd of ${p * k} and ${q * k}, or divide by small primes again and again.`,
          "Stop when the top and the bottom share no factor.",
        ],
        check: `${F}(${p * k}, ${q * k})`,
      });
    },
  }),
  short({
    id: "num.equivalent-fractions.count-simplest",
    seconds: 75,
    concept: "num.equivalent-fractions",
    slot: "fr-simplify",
    make(rng) {
      const pairs = Array.from({ length: 5 }, () => {
        const q = rng.int(4, 30);
        return [rng.int(2, q - 1), q] as [number, number];
      });
      const count = pairs.filter(([p, q]) => gcd(p, q) === 1).length;
      return number(
        `How many of these fractions are already in their simplest form? $${pairs.map(([p, q]) => `\\frac{${p}}{${q}}`).join(",\\ ")}$`,
        count,
        {
          explanation: `A fraction is in simplest form when its top and bottom share no factor but 1. ${pairs.map(([p, q]) => `gcd(${p}, ${q}) = ${gcd(p, q)}`).join(", ")}. So ${count} ${count === 1 ? "is" : "are"}.`,
          hints: [
            "For each, look for a number bigger than 1 that divides both the top and the bottom.",
            "Two even numbers always share the factor 2.",
          ],
          check: `sum(1 for p, q in ${JSON.stringify(pairs)} if ${M}.gcd(p, q) == 1)`,
        },
      );
    },
  }),
  short({
    id: "num.equivalent-fractions.sum",
    seconds: 75,
    concept: "num.equivalent-fractions",
    slot: "fr-missing",
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const k = rng.int(2, 12);
      const s = (p + q) * k;
      return number(
        `A fraction equal to $\\frac{${p}}{${q}}$ has a numerator and a denominator that add up to ${s}. What is its denominator?`,
        q * k,
        {
          explanation: `Every fraction equal to ${p}/${q} is ${p} × k over ${q} × k for some whole number k, and its top and bottom add up to ${p + q} × k. So ${p + q} × k = ${s}, k = ${k}, and the denominator is ${q} × ${k} = ${q * k}.`,
          hints: [
            `Every fraction equal to ${p}/${q} is ${p} times some number over ${q} times the same number.`,
            "What do the top and the bottom add up to, in terms of that number?",
          ],
          check: `${s} // ${p + q} * ${q}`,
        },
      );
    },
  }),
  short({
    id: "num.equivalent-fractions.how-many",
    seconds: 75,
    concept: "num.equivalent-fractions",
    slot: "fr-missing",
    make(rng) {
      const [p, q] = coprime(rng, 12);
      const n = rng.int(20, 120);
      const count = Math.floor(n / q);
      return number(
        `How many fractions equal to $\\frac{${p}}{${q}}$, with whole numbers on top and bottom, have a denominator from 1 to ${n}?`,
        count,
        {
          explanation: `${p}/${q} is in simplest form, so every fraction equal to it is ${p} × k over ${q} × k for a whole number k. The denominator ${q} × k is at most ${n} when k is at most ${count}, so there are ${count}.`,
          hints: [
            "Every equal fraction has a denominator that is a multiple of the simplest one's.",
            `How many multiples of ${q} are there up to ${n}?`,
          ],
          check: `len([d for d in range(1, ${n + 1}) if d * ${p} % ${q} == 0])`,
        },
      );
    },
  }),
  short({
    id: "num.equivalent-fractions.python",
    seconds: 135,
    concept: "num.equivalent-fractions",
    slot: "fr-simplify",
    make(rng) {
      const [p, q] = coprime(rng, 15);
      const k = rng.int(2, 15);
      return output(
        `import math\n\ntop = ${p * k}\nbottom = ${q * k}\ng = math.gcd(top, bottom)\nprint(g)\nprint(top // g, bottom // g)\n`,
        `${k}\n${p} ${q}`,
        {
          explanation: `math.gcd gives the greatest common divisor, ${k}. Dividing the top and the bottom by it gives the simplest form, ${p}/${q}, and // keeps both whole numbers.`,
          hints: ["What is the largest number dividing both?", "Divide each by it."],
        },
        "This program puts a fraction in its simplest form. What does it print?",
      );
    },
  }),

  // The lowest common multiple.
  quick({
    id: "num.lcm.from-gcd",
    concept: "num.lcm",
    slot: "fr-lcm",
    make(rng) {
      const g = rng.int(2, 9);
      const [x, y] = coprime(rng, 9);
      const [a, b] = [g * x, g * y];
      return number(`The gcd of ${a} and ${b} is ${g}. What is their lowest common multiple?`, (a * b) / g, {
        explanation: `gcd × lcm = a × b, so the lcm is ${a} × ${b} ÷ ${g} = ${(a * b) / g}.`,
        hints: [
          "How are the gcd and the lcm of two numbers related?",
          "Multiply the two numbers, then divide by the gcd.",
        ],
        check: `${M}.lcm(${a}, ${b})`,
      });
    },
  }),
  quick({
    id: "num.lcm.rename",
    concept: "num.lcm",
    slot: "fr-lcm",
    make(rng) {
      for (;;) {
        const [a, b] = coprime(rng, 12);
        const d = rng.int(3, 12);
        const L = lcm(b, d);
        if (d === b || L === b) continue;
        return number(
          `To compare $\\frac{${a}}{${b}}$ with a fraction over ${d}, both are written over ${L}, the lcm of ${b} and ${d}. What is the numerator of $\\frac{${a}}{${b}}$ over ${L}?`,
          (a * L) / b,
          {
            explanation: `${L} ÷ ${b} = ${L / b}, so multiply the top and the bottom by ${L / b}: ${a} × ${L / b} = ${(a * L) / b}.`,
            hints: [`What do you multiply ${b} by to get ${L}?`, "Multiply the top by the same number."],
            check: `${a} * ${L} // ${b}`,
          },
        );
      }
    },
  }),
  quick({
    id: "num.lcm.three",
    concept: "num.lcm",
    slot: "fr-lcm",
    seconds: 60,
    make(rng) {
      const [a, b, c] = rng.shuffle([2, 3, 4, 5, 6, 8, 9, 10, 12, 15]).slice(0, 3);
      const L = lcm(lcm(a, b), c);
      return number(`What is the lowest common multiple of ${a}, ${b} and ${c}?`, L, {
        explanation: `Take two at a time: lcm(${a}, ${b}) = ${lcm(a, b)}, and lcm(${lcm(a, b)}, ${c}) = ${L}. Every one of the three divides ${L}, and no smaller number works.`,
        hints: [
          "Find the lcm of the first two, then of that and the third.",
          "Or take each prime at the highest power it has in any of the three.",
        ],
        check: `${M}.lcm(${a}, ${b}, ${c})`,
      });
    },
  }),
  quick({
    id: "num.lcm.prime-powers",
    concept: "num.lcm",
    slot: "fr-lcm",
    make(rng) {
      const pick = () => [rng.int(0, 3), rng.int(0, 2), rng.int(0, 2)];
      let [ea, eb] = [pick(), pick()];
      while (powers(ea).value === 1 || powers(eb).value === 1 || powers(ea).value === powers(eb).value)
        [ea, eb] = [pick(), pick()];
      const [a, b] = [powers(ea), powers(eb)];
      const top = [0, 1, 2].map((i) => Math.max(ea[i], eb[i]));
      const L = powers(top).value;
      return number(`$a = ${a.tex}$ and $b = ${b.tex}$. What is $\\operatorname{lcm}(a, b)$?`, L, {
        explanation: `The lcm takes each prime at the higher of its two powers: ${[2, 3, 5].map((p, i) => `${p} to the power ${top[i]}`).join(", ")}. That makes ${L}.`,
        hints: ["For each prime, which of the two numbers has more of it?", "Multiply each prime at its higher power."],
        check: `${M}.lcm(${a.value}, ${b.value})`,
      });
    },
  }),
  short({
    id: "num.lcm.meet-again",
    seconds: 75,
    concept: "num.lcm",
    slot: "fr-lcm",
    make(rng) {
      let [a, b] = [rng.int(4, 30), rng.int(4, 30)];
      while (a === b || a % b === 0 || b % a === 0) [a, b] = [rng.int(4, 30), rng.int(4, 30)];
      const L = lcm(a, b);
      const prompt = rng.pick([
        `Two lights flash together now. One flashes every ${a} seconds and the other every ${b} seconds. After how many seconds do they next flash together?`,
        `Two buses leave the depot together at 8 o'clock. One leaves every ${a} minutes and the other every ${b} minutes. After how many minutes do they next leave together?`,
        `A training run saves a checkpoint every ${a} steps and measures its accuracy every ${b} steps, both starting at step 0. At which step do both next happen together?`,
      ]);
      return number(prompt, L, {
        explanation: `They happen together at every number that both ${a} and ${b} divide, and the first of these after 0 is the lcm: ${a} × ${b} ÷ gcd(${a}, ${b}) = ${a * b} ÷ ${gcd(a, b)} = ${L}.`,
        hints: [
          "List the times for each, and look for the first one in both lists.",
          "That is the smallest number both divide.",
        ],
        check: `${M}.lcm(${a}, ${b})`,
      });
    },
  }),
  short({
    id: "num.lcm.find-other",
    seconds: 75,
    concept: "num.lcm",
    slot: "fr-lcm",
    make(rng) {
      const g = rng.int(2, 8);
      const [x, y] = coprime(rng, 10);
      const [a, b] = rng.shuffle([g * x, g * y]);
      const L = g * x * y;
      return number(`Two numbers have gcd ${g} and lcm ${L}. One of them is ${a}. What is the other?`, b, {
        explanation: `The gcd times the lcm is the product of the two numbers, so the other is ${g} × ${L} ÷ ${a} = ${b}.`,
        hints: [
          "How are the gcd, the lcm and the two numbers related?",
          "Divide the gcd times the lcm by the number you know.",
        ],
        check: `${g} * ${L} // ${a}`,
      });
    },
  }),
  short({
    id: "num.lcm.landmark",
    seconds: 75,
    concept: "num.lcm",
    slot: "fr-order",
    make(rng) {
      const fractions = Array.from({ length: 5 }, () => coprime(rng, 15));
      const count = fractions.filter(([p, q]) => 2 * p > q).length;
      return number(
        `How many of these fractions are bigger than $\\frac{1}{2}$? $${fractions.map(([p, q]) => `\\frac{${p}}{${q}}`).join(",\\ ")}$`,
        count,
        {
          explanation: `A fraction is bigger than a half when twice its top is more than its bottom. ${fractions.map(([p, q]) => `${p}/${q}: ${2 * p} against ${q}`).join("; ")}. So ${count} ${count === 1 ? "is" : "are"}.`,
          hints: [
            "Compare each with a half, a landmark, rather than with each other.",
            "What is half of each denominator?",
          ],
          check: `sum(1 for p, q in ${JSON.stringify(fractions)} if ${F}(p, q) > ${F}(1, 2))`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
