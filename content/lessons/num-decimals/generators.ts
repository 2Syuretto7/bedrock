import "server-only";
import { counted, expression, number, quick, short } from "@/content/make";
import { commas, gcd, plainFraction, texFraction } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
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
          hints: [
            `Can you scale ${q} up to 10, 100, 1000 or 10,000?`,
            "Or divide the numerator by the denominator, adding zeros after the point.",
          ],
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
        hints: [
          `The last digit is in the ${places === 2 ? "hundredths" : "thousandths"} place.`,
          "Then simplify with the gcd.",
        ],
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
        hints: [
          "Multiply by 10 to bring the repeating part to just after the point, and by 100 to move one repeat past it.",
          "Subtract the two so the tails cancel.",
        ],
        check: fraction(top, 90),
      };
    },
  },
];

const tf = texFraction;
const FRACTION = '__import__("fractions").Fraction';
const STOPPING = [2, 4, 5, 8, 10, 16, 20, 25, 40, 50, 80, 125];
/** A fraction in simplest form, p from 1 to q − 1, over a denominator from the list. */
function over(rng: Rng, denominators: number[]): [number, number] {
  const q = rng.pick(denominators);
  let p = rng.int(1, q - 1);
  while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
  return [p, q];
}
/** Digits a terminating p/q has after the point. */
function places(p: number, q: number): number {
  let k = 0;
  while ((p * 10 ** k) % q !== 0) k += 1;
  return k;
}
/** The length of the repeating block of 1/q, for q with no factor 2 or 5. */
function period(q: number): number {
  let [k, r] = [1, 10 % q];
  while (r !== 1) [k, r] = [k + 1, (r * 10) % q];
  return k;
}
const DIGITS = (rng: Rng, n: number) => Array.from({ length: n }, () => rng.int(0, 9)).join("");

const more: Generator[] = [
  // Fractions to decimals and back.
  quick({
    id: "num.fraction-decimal.scale",
    concept: "num.fraction-decimal",
    slot: "de-to-decimal",
    difficulty: -0.5,
    make(rng) {
      const [p, q] = over(rng, [2, 4, 5, 8, 20, 25, 40, 50, 125, 200, 250]);
      return number(`What number goes in the box? $${tf(p, q)} = \\frac{\\square}{1000}$`, (p * 1000) / q, {
        explanation: `1000 ÷ ${q} = ${1000 / q}, so multiply the top by ${1000 / q} too: ${p} × ${1000 / q} = ${(p * 1000) / q}. So ${p}/${q} is ${(p * 1000) / q} thousandths, ${p / q}.`,
        hints: [`What do you multiply ${q} by to get 1000?`, "Multiply the top by the same number."],
        check: `${p} * 1000 // ${q}`,
      });
    },
  }),
  quick({
    id: "num.fraction-decimal.mixed",
    concept: "num.fraction-decimal",
    slot: "de-to-decimal",
    make(rng) {
      const [p, q] = over(rng, [2, 4, 5, 8, 20, 25]);
      const w = rng.int(1, 12);
      return number(`Write $${w}\\tfrac{${p}}{${q}}$ as a decimal.`, w + p / q, {
        explanation: `${p}/${q} = ${p / q}, so ${w} and ${p}/${q} is ${w + p / q}.`,
        hints: ["The whole part stays in front of the point.", `Turn ${p}/${q} into a decimal on its own.`],
        check: `${w} + ${p} / ${q}`,
      });
    },
  }),
  quick({
    id: "num.fraction-decimal.past-one",
    concept: "num.fraction-decimal",
    slot: "de-to-fraction",
    make(rng) {
      const w = rng.int(1, 9);
      const digits = rng.pick([1, 2]);
      let n = rng.int(1, 10 ** digits - 1);
      while (n % 10 === 0) n = rng.int(1, 10 ** digits - 1);
      const decimal = `${w}.${String(n).padStart(digits, "0")}`;
      const [top, den] = [w * 10 ** digits + n, 10 ** digits];
      return expression(`Write ${decimal} as a fraction in its simplest form.`, tf(top, den), {
        form: "fraction",
        explanation: `${decimal} is ${top} ${digits === 1 ? "tenths" : "hundredths"}, so ${top}/${den}${gcd(top, den) > 1 ? `, which simplifies to ${plainFraction(top, den)}` : ""}.`,
        hints: ["Read the whole number as a count of the smallest place: tenths or hundredths.", "Then simplify."],
        check: fraction(top, den),
      });
    },
  }),
  short({
    id: "num.fraction-decimal.round",
    seconds: 75,
    concept: "num.fraction-decimal",
    slot: "de-to-fraction",
    make(rng) {
      const [p, q] = over(rng, [3, 6, 7, 9, 11, 12, 13, 15, 21]);
      const k = rng.int(2, 4);
      const rounded = Math.floor((2 * p * 10 ** k + q) / (2 * q));
      const value = rounded / 10 ** k;
      return number(`Write $${tf(p, q)}$ as a decimal rounded to ${k} decimal places.`, value, {
        explanation: `${p} ÷ ${q} = ${(p / q).toFixed(k + 3)}... To ${k} decimal places, look at the digit after the ${k === 2 ? "second" : k === 3 ? "third" : "fourth"} to decide whether to round up: ${value.toFixed(k)}.`,
        hints: [`Divide ${p} by ${q} to ${k + 1} decimal places.`, "The next digit decides whether to round up."],
        check: `round(${p} / ${q}, ${k})`,
      });
    },
  }),
  short({
    id: "num.fraction-decimal.order",
    seconds: 75,
    concept: "num.fraction-decimal",
    slot: "de-to-decimal",
    make(rng) {
      const hundredths = rng.int(20, 80);
      const x = hundredths / 100;
      const fractions = Array.from({ length: 5 }, () => over(rng, [4, 5, 8, 20, 25]));
      const count = fractions.filter(([p, q]) => p * 100 > hundredths * q).length;
      return number(
        `How many of these fractions are bigger than ${x}? $${fractions.map(([p, q]) => `\\frac{${p}}{${q}}`).join(",\\ ")}$`,
        count,
        {
          explanation: `As decimals they are ${fractions.map(([p, q]) => `${p}/${q} = ${p / q}`).join(", ")}. So ${count} ${count === 1 ? "is" : "are"} bigger than ${x}.`,
          hints: ["Turn each fraction into a decimal.", `Compare each with ${x}, place by place.`],
          check: `sum(1 for p, q in ${JSON.stringify(fractions)} if ${FRACTION}(p, q) > ${FRACTION}("${x}"))`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-decimal.remainder",
    seconds: 75,
    concept: "num.fraction-decimal",
    slot: "de-to-decimal",
    make(rng) {
      const q = rng.pick([3, 6, 7, 9, 11, 12, 13, 14, 17]);
      let p = rng.int(1, q - 1);
      while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
      const k = rng.int(2, 4);
      return number(
        `In the long division of ${p} by ${q}, what is the remainder after the ${k === 2 ? "second" : k === 3 ? "third" : "fourth"} digit after the point?`,
        (p * 10 ** k) % q,
        {
          explanation: `Each step brings down a 0, so it divides the last remainder times ten by ${q}. After ${k} digits the remainder is ${p} × 10 to the ${k}, mod ${q}, which is ${(p * 10 ** k) % q}.`,
          hints: [
            "Start from the remainder " + p + ". Each step: times ten, divide, keep the remainder.",
            `Do it ${k} times.`,
          ],
          check: `${p} * 10 ** ${k} % ${q}`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-decimal.sum",
    seconds: 105,
    concept: "num.fraction-decimal",
    slot: "de-to-fraction",
    make(rng) {
      const t = rng.int(1, 99);
      const decimal = `0.${String(t).padStart(2, "0")}`.replace(/0$/, "");
      const [p, q] = over(rng, [3, 4, 6, 8, 12]);
      const [top, den] = [t * q + 100 * p, 100 * q];
      return expression(`Work out $${decimal} + ${tf(p, q)}$ as a fraction in its simplest form.`, tf(top, den), {
        form: "fraction",
        explanation: `${decimal} is ${t}/100. Over the common denominator ${100 * q}: ${t * q}/${100 * q} + ${100 * p}/${100 * q} = ${top}/${den}, which is ${plainFraction(top, den)}.`,
        hints: ["Write the decimal as a fraction first.", "Then add over a common denominator."],
        check: `${fraction(t, 100)} + ${fraction(p, q)}`,
      });
    },
  }),
  short({
    id: "num.fraction-decimal.places",
    seconds: 75,
    concept: "num.fraction-decimal",
    slot: "de-to-decimal",
    make(rng) {
      const [p, q] = over(rng, STOPPING);
      const k = places(p, q);
      return number(`$${tf(p, q)}$ is a decimal that stops. How many digits does it have after the point?`, k, {
        explanation: `${q} divides 10 to the ${k} but no smaller power of ten, so ${p}/${q} is a whole number of ${k === 1 ? "tenths" : k === 2 ? "hundredths" : k === 3 ? "thousandths" : `parts in ${commas(10 ** k)}`}: ${p / q}.`,
        hints: [
          `What is the smallest power of ten that ${q} divides?`,
          `Count the 2s and the 5s in ${q}: the larger count is the answer.`,
        ],
        check: `next(k for k in range(12) if 10 ** k * ${p} % ${q} == 0)`,
      });
    },
  }),

  // Stopping or repeating.
  quick({
    id: "num.recurring-decimals.how-many-stop",
    concept: "num.recurring-decimals",
    slot: "de-which-stops",
    make(rng) {
      const fractions = Array.from({ length: 5 }, () => {
        const q = rng.int(3, 40);
        let p = rng.int(1, q - 1);
        while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
        return [p, q] as [number, number];
      });
      const count = fractions.filter(([p, q]) => terminates(p, q)).length;
      return number(
        `How many of these fractions give a decimal that stops? $${fractions.map(([p, q]) => `\\frac{${p}}{${q}}`).join(",\\ ")}$`,
        count,
        {
          explanation: `Each is in simplest form, so look only at the denominators: ${fractions.map(([, q]) => `${q} ${terminates(1, q) ? "has only 2s and 5s" : "has another prime"}`).join(", ")}. So ${count} ${count === 1 ? "stops" : "stop"}.`,
          hints: ["Is each fraction in its simplest form?", "Does the denominator have any prime factor but 2 and 5?"],
          check: `sum(1 for p, q in ${JSON.stringify(fractions)} if 10 ** 30 * p % q == 0)`,
        },
      );
    },
  }),
  quick({
    id: "num.recurring-decimals.nth-digit",
    concept: "num.recurring-decimals",
    slot: "de-period",
    make(rng) {
      const length = rng.int(2, 4);
      let block = DIGITS(rng, length);
      while (new Set(block).size < 2) block = DIGITS(rng, length);
      const n = rng.int(10, 120);
      const digit = Number(block[(n - 1) % length]);
      return number(`What is digit number ${n} after the point in $0.\\overline{${block}}$?`, digit, {
        explanation: `The block ${block} has ${length} digits. ${n} = ${Math.floor((n - 1) / length)} × ${length} + ${((n - 1) % length) + 1}, so digit ${n} is digit ${((n - 1) % length) + 1} of the block, ${digit}.`,
        hints: [
          `The block has ${length} digits.`,
          `Divide ${n} by ${length}: the remainder says which digit of the block it is.`,
        ],
        check: `int(("${block}" * 200)[${n} - 1])`,
      });
    },
  }),
  quick({
    id: "num.recurring-decimals.next-remainder",
    concept: "num.recurring-decimals",
    slot: "de-period",
    make(rng) {
      const q = rng.pick([3, 7, 9, 11, 13, 17, 19, 21]);
      const r = rng.int(1, q - 1);
      return number(
        `In the long division of 1 by ${q}, one step leaves remainder ${r}. What remainder does the next step leave?`,
        (r * 10) % q,
        {
          explanation: `The next step divides ${r} × 10 = ${r * 10} by ${q}: ${r * 10} = ${Math.floor((r * 10) / q)} × ${q} + ${(r * 10) % q}. So the next remainder is ${(r * 10) % q}, and the next digit is ${Math.floor((r * 10) / q)}.`,
          hints: ["Bring down a 0: multiply the remainder by 10.", `Then divide by ${q} and keep what is left over.`],
          check: `${r} * 10 % ${q}`,
        },
      );
    },
  }),
  quick({
    id: "num.recurring-decimals.over-nines",
    concept: "num.recurring-decimals",
    slot: "de-period",
    make(rng) {
      const length = rng.int(1, 3);
      const nines = 10 ** length - 1;
      let p = rng.int(10 ** (length - 1), nines - 1);
      while (new Set(String(p)).size < Math.min(2, length) || p % 9 === 0) p = rng.int(10 ** (length - 1), nines - 1);
      return number(`$\\frac{${p}}{${nines}} = 0.\\overline{\\square}$. What is the repeating block?`, p, {
        explanation: `Dividing by ${nines} repeats the numerator in blocks of ${length}: ${p}/${nines} = 0.${String(p).repeat(3)}...`,
        hints: ["Try 1/9, then 1/99: what do they give?", `A numerator over ${nines} repeats in blocks of ${length}.`],
        check: `int(str(__import__("decimal").Decimal(${p}) / __import__("decimal").Decimal(${nines}))[2:${2 + length}])`,
      });
    },
  }),
  quick({
    id: "num.recurring-decimals.block-short",
    concept: "num.recurring-decimals",
    slot: "de-period",
    seconds: 60,
    make(rng) {
      const q = rng.pick([3, 9, 11, 27, 33, 37, 99, 111]);
      let p = rng.int(1, q - 1);
      while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
      return number(`How many digits are in the repeating block of $${tf(p, q)}$?`, period(q), {
        explanation: `The block repeats once the remainder returns to where it started. For a denominator of ${q} that takes ${period(q)} step${period(q) === 1 ? "" : "s"}, so the block has ${period(q)} digit${period(q) === 1 ? "" : "s"}.`,
        hints: ["Do the long division and watch the remainders.", "Stop when a remainder comes back."],
        check: `next(k for k in range(1, 200) if (10 ** k - 1) % ${q} == 0)`,
      });
    },
  }),
  short({
    id: "num.recurring-decimals.simplify-first",
    seconds: 75,
    concept: "num.recurring-decimals",
    slot: "de-simplest",
    make(rng) {
      const [p, q] = over(rng, [4, 5, 8, 16, 20, 25, 40]);
      const k = rng.pick([3, 7, 9, 11, 21]);
      return number(
        `$\\frac{${p * k}}{${q * k}}$ is a decimal that stops. How many digits does it have after the point?`,
        places(p, q),
        {
          explanation: `${p * k}/${q * k} simplifies to ${p}/${q}: the factor ${k} cancels. Only 2s and 5s are left below, and ${p}/${q} = ${p / q}, with ${counted(places(p, q), "digit")} after the point.`,
          hints: ["Simplify first.", "Then find the smallest power of ten the denominator divides."],
          check: `next(k for k in range(12) if 10 ** k * ${p * k} % ${q * k} == 0)`,
        },
      );
    },
  }),
  short({
    id: "num.recurring-decimals.block-long",
    seconds: 75,
    concept: "num.recurring-decimals",
    slot: "de-period",
    make(rng) {
      const q = rng.pick([7, 13, 21, 41, 63, 101]);
      let p = rng.int(1, q - 1);
      while (gcd(p, q) !== 1) p = rng.int(1, q - 1);
      return number(`How many digits are in the repeating block of $${tf(p, q)}$?`, period(q), {
        explanation: `The long division repeats as soon as a remainder comes back. Dividing by ${q}, the remainders return after ${period(q)} steps, so the block has ${period(q)} digits. It can never be longer than ${q - 1}, the number of non-zero remainders.`,
        hints: [
          "Follow the remainders, not the digits.",
          "Multiply each remainder by 10 and divide again, until one repeats.",
        ],
        check: `next(k for k in range(1, 200) if (10 ** k - 1) % ${q} == 0)`,
      });
    },
  }),

  // Back to a fraction.
  quick({
    id: "num.recurring-to-fraction.whole-part",
    concept: "num.recurring-to-fraction",
    slot: "de-back",
    make(rng) {
      const [w, d] = [rng.int(1, 9), rng.int(1, 8)];
      return expression(`Write $${w}.\\overline{${d}}$ as a fraction in its simplest form.`, tf(9 * w + d, 9), {
        form: "fraction",
        explanation: `0.${d}${d}${d}... is ${d}/9, so ${w}.${d}${d}${d}... is ${w} + ${d}/9 = ${9 * w + d}/9${gcd(9 * w + d, 9) > 1 ? `, which is ${plainFraction(9 * w + d, 9)}` : ""}.`,
        hints: [`What fraction is 0.${d}${d}${d}...?`, "Add the whole part."],
        check: `${w} + ${fraction(d, 9)}`,
      });
    },
  }),
  quick({
    id: "num.recurring-to-fraction.three-digits",
    concept: "num.recurring-to-fraction",
    slot: "de-back",
    make(rng) {
      let block = DIGITS(rng, 3);
      while (new Set(block).size < 2 || Number(block) === 0) block = DIGITS(rng, 3);
      const n = Number(block);
      return expression(`Write $0.\\overline{${block}}$ as a fraction in its simplest form.`, tf(n, 999), {
        form: "fraction",
        explanation: `Let x = 0.${block}${block}... Three digits repeat, so 1000x = ${n}.${block}..., and 1000x − x = ${n}. So x = ${n}/999${gcd(n, 999) > 1 ? `, which simplifies to ${plainFraction(n, 999)}` : ""}.`,
        hints: ["Three digits repeat, so multiply by 1000.", "Subtract x from 1000x, then simplify."],
        check: fraction(n, 999),
      });
    },
  }),
  quick({
    id: "num.recurring-to-fraction.shift",
    concept: "num.recurring-to-fraction",
    slot: "de-back",
    make(rng) {
      const length = rng.int(1, 4);
      let block = DIGITS(rng, length);
      while (new Set(block).size < Math.min(2, length) || Number(block) === 0) block = DIGITS(rng, length);
      return number(
        `To turn $x = 0.\\overline{${block}}$ into a fraction, you multiply x by a power of ten so that the repeating tails line up. Which power of ten?`,
        10 ** length,
        {
          explanation: `The block ${block} has ${length} digit${length === 1 ? "" : "s"}, so multiply by 10 to the ${length}, which is ${commas(10 ** length)}. Then ${commas(10 ** length)}x and x have the same tail, and subtracting cancels it.`,
          hints: ["How many digits are in the repeating block?", "Multiplying by 10 moves the point one place."],
          check: `10 ** len("${block}")`,
        },
      );
    },
  }),
  quick({
    id: "num.recurring-to-fraction.subtract",
    concept: "num.recurring-to-fraction",
    slot: "de-back",
    make(rng) {
      let ab = rng.int(10, 98);
      if (ab % 11 === 0) ab += 1;
      return number(`$x = 0.\\overline{${ab}}$. What is $100x - x$?`, ab, {
        explanation: `100x = ${ab}.${ab}${ab}..., and x = 0.${ab}${ab}..., so the tails cancel and 100x − x = ${ab}. That gives 99x = ${ab}.`,
        hints: ["Write out 100x and x one above the other.", "What is left when the tails cancel?"],
        check: `round(99 * ${fraction(ab, 99)})`,
      });
    },
  }),
  quick({
    id: "num.recurring-to-fraction.late-denominator",
    concept: "num.recurring-to-fraction",
    slot: "de-back-late",
    make(rng) {
      const [before, repeating] = [rng.int(1, 2), rng.int(1, 2)];
      const lead = DIGITS(rng, before);
      let block = DIGITS(rng, repeating);
      while (block[0] === lead.at(-1) || new Set(block).size < repeating || Number(block) === 0)
        block = DIGITS(rng, repeating);
      const den = 10 ** before * (10 ** repeating - 1);
      return number(
        `The shift-and-subtract trick turns $0.${lead}\\overline{${block}}$ into a fraction. Before simplifying, what is its denominator?`,
        den,
        {
          explanation: `Multiply by 10 to the ${before} to bring the repeating part to the point, and by 10 to the ${before + repeating} to move one block past it. Subtracting gives (${commas(10 ** (before + repeating))} − ${commas(10 ** before)})x, so the denominator is ${commas(den)}.`,
          hints: [
            "How many digits come before the repeating part, and how many repeat?",
            "Subtract the two shifts: the denominator is their difference.",
          ],
          check: `10 ** ${before + repeating} - 10 ** ${before}`,
        },
      );
    },
  }),
  short({
    id: "num.recurring-to-fraction.late-two",
    seconds: 105,
    concept: "num.recurring-to-fraction",
    slot: "de-back-late",
    make(rng) {
      const a = rng.int(1, 9);
      let bc = rng.int(10, 98);
      while (bc % 11 === 0 || Math.floor(bc / 10) === a) bc = rng.int(10, 98);
      const top = a * 100 + bc - a;
      return expression(`Write $0.${a}\\overline{${bc}}$ as a fraction in its simplest form.`, tf(top, 990), {
        form: "fraction",
        explanation: `Let x = 0.${a}${bc}${bc}... Then 1000x = ${a}${bc}.${bc}... and 10x = ${a}.${bc}..., which share a tail. So 990x = ${a * 100 + bc} − ${a} = ${top}, and x = ${top}/990${gcd(top, 990) > 1 ? `, which simplifies to ${plainFraction(top, 990)}` : ""}.`,
        hints: [
          "Multiply by 10 to bring the repeating part to the point.",
          "Multiply by 1000 to move one block past it, then subtract.",
        ],
        check: `${fraction(a, 10)} + ${fraction(bc, 990)}`,
      });
    },
  }),
  short({
    id: "num.recurring-to-fraction.nines",
    seconds: 75,
    concept: "num.recurring-to-fraction",
    slot: "de-back-late",
    make(rng) {
      const w = rng.int(0, 99);
      const d = rng.int(1, 9);
      const tenths = `${w}.${d}`;
      return number(`What number is $${tenths}\\overline{9}$ equal to?`, (10 * w + d + 1) / 10, {
        explanation: `0.0999... is exactly 0.1, just as 0.999... is exactly 1: shift and subtract gives 90x = 9 for x = 0.0999..., so x = 1/10. So ${tenths}999... is ${tenths} + 0.1.`,
        hints: ["What is 0.999... equal to?", "So what is 0.0999... equal to?"],
        check: `float(${w} + ${fraction(d, 10)} + ${fraction(9, 90)})`,
      });
    },
  }),
  short({
    id: "num.recurring-to-fraction.sum",
    seconds: 105,
    concept: "num.recurring-to-fraction",
    slot: "de-back",
    make(rng) {
      let [ab, cd] = [rng.int(10, 98), rng.int(10, 98)];
      while (ab % 11 === 0) ab = rng.int(10, 98);
      while (cd % 11 === 0) cd = rng.int(10, 98);
      return expression(
        `Work out $0.\\overline{${ab}} + 0.\\overline{${cd}}$ as a fraction in its simplest form.`,
        tf(ab + cd, 99),
        {
          form: "fraction",
          explanation: `Each is its block over 99: ${ab}/99 and ${cd}/99. Their sum is ${ab + cd}/99${gcd(ab + cd, 99) > 1 ? `, which simplifies to ${plainFraction(ab + cd, 99)}` : ""}.`,
          hints: ["Turn each into a fraction first.", "They share the denominator 99."],
          check: `${fraction(ab, 99)} + ${fraction(cd, 99)}`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
