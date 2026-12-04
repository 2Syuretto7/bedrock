import "server-only";
import { expression, number, output, quick, short } from "@/content/make";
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
        hints: [
          `The lowest common multiple of ${b} and ${d} makes a good common denominator.`,
          "Once the denominators match, add or subtract the numerators, then simplify.",
        ],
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
        hints: [
          "Multiply numerator by numerator and denominator by denominator.",
          "Cancel any factor shared by a top and a bottom.",
        ],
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
          hints: [
            "How many times does the piece go into the whole length?",
            `Dividing by ${c}/${d} is multiplying by ${d}/${c}.`,
          ],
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

const tf = texFraction;
const FRACTION = '__import__("fractions").Fraction';
const PIECES = [
  "",
  "",
  "halves",
  "thirds",
  "quarters",
  "fifths",
  "sixths",
  "sevenths",
  "eighths",
  "ninths",
  "tenths",
  "elevenths",
  "twelfths",
];
/** How Python prints a Fraction: p/q in simplest form, or a whole number. */
function pyFraction(p: number, q: number): string {
  const g = gcd(p, q);
  let [a, b] = [p / g, q / g];
  if (b < 0) [a, b] = [-a, -b];
  return b === 1 ? String(a) : `${a}/${b}`;
}
/** ", which simplifies to …" when a fraction is not already in simplest form. */
const simplifies = (p: number, q: number) => (gcd(p, q) > 1 ? `, which simplifies to ${plainFraction(p, q)}` : "");

const more: Generator[] = [
  // Adding and subtracting.
  quick({
    id: "num.fraction-add.same-denominator",
    concept: "num.fraction-add",
    slot: "fa-add",
    difficulty: -0.5,
    make(rng) {
      const n = rng.int(3, 15);
      let [a, b] = [rng.int(1, n - 1), rng.int(1, n - 1)];
      const subtract = rng.next() < 0.4;
      if (subtract && a < b) [a, b] = [b, a];
      if (subtract && a === b) a += 1;
      const top = subtract ? a - b : a + b;
      return expression(`Work out $${frac(a, n)} ${subtract ? "-" : "+"} ${frac(b, n)}$. ${SIMPLEST}`, tf(top, n), {
        form: "fraction",
        explanation: `The denominators already match, so ${subtract ? "subtract" : "add"} the numerators and keep the denominator: ${top}/${n}${simplifies(top, n)}.`,
        hints: [
          "Are the pieces already the same size?",
          "Combine the numerators, keep the denominator, then simplify.",
        ],
        check: `${fraction(a, n)} ${subtract ? "-" : "+"} ${fraction(b, n)}`,
      });
    },
  }),
  quick({
    id: "num.fraction-add.unit-pair",
    concept: "num.fraction-add",
    slot: "fa-add",
    make(rng) {
      let [m, n] = [rng.int(2, 12), rng.int(2, 12)];
      while (m === n) n = rng.int(2, 12);
      const subtract = rng.next() < 0.4;
      if (subtract && m > n) [m, n] = [n, m];
      const L = lcm(m, n);
      const top = subtract ? L / m - L / n : L / m + L / n;
      return expression(`Work out $${frac(1, m)} ${subtract ? "-" : "+"} ${frac(1, n)}$. ${SIMPLEST}`, tf(top, L), {
        form: "fraction",
        explanation: `Over the lowest common denominator ${L}, 1/${m} is ${L / m}/${L} and 1/${n} is ${L / n}/${L}. So the answer is ${top}/${L}${simplifies(top, L)}.`,
        hints: [`What is the lcm of ${m} and ${n}?`, "Rename both over it, then combine the numerators."],
        check: `${fraction(1, m)} ${subtract ? "-" : "+"} ${fraction(1, n)}`,
      });
    },
  }),
  quick({
    id: "num.fraction-add.whole-and-part",
    concept: "num.fraction-add",
    slot: "fa-mixed",
    make(rng) {
      const [p, q] = proper(rng, 12);
      const w = rng.int(1, 9);
      const subtract = rng.next() < 0.5;
      const top = subtract ? w * q - p : w * q + p;
      return expression(`Write $${w} ${subtract ? "-" : "+"} ${frac(p, q)}$ as a single fraction.`, tf(top, q), {
        form: "fraction",
        explanation: `${w} is ${w * q}/${q}, so the answer is ${w * q} ${subtract ? "−" : "+"} ${p} over ${q}, which is ${top}/${q}.`,
        hints: [`Write ${w} as a fraction over ${q}.`, "Then combine the numerators."],
        check: `${w} ${subtract ? "-" : "+"} ${fraction(p, q)}`,
      });
    },
  }),
  short({
    id: "num.fraction-add.missing",
    seconds: 105,
    concept: "num.fraction-add",
    slot: "fa-add",
    make(rng) {
      let [a, b] = proper(rng, 10);
      let [c, d] = proper(rng, 10);
      while (a * d >= c * b || b === d) {
        [a, b] = proper(rng, 10);
        [c, d] = proper(rng, 10);
      }
      const [top, den] = [c * b - a * d, b * d];
      return expression(`What goes in the box? $${frac(a, b)} + \\square = ${frac(c, d)}$. ${SIMPLEST}`, tf(top, den), {
        form: "fraction",
        explanation: `The box is the difference, ${c}/${d} − ${a}/${b}. Over the common denominator ${den} that is ${c * b}/${den} − ${a * d}/${den} = ${top}/${den}${simplifies(top, den)}.`,
        hints: ["What do you add to the first fraction to reach the second?", "Subtract, over a common denominator."],
        check: `${fraction(c, d)} - ${fraction(a, b)}`,
      });
    },
  }),
  short({
    id: "num.fraction-add.mixed-sum",
    seconds: 105,
    concept: "num.fraction-add",
    slot: "fa-mixed",
    make(rng) {
      const [a, b] = proper(rng, 8);
      let [c, d] = proper(rng, 8);
      while (d === b) [c, d] = proper(rng, 8);
      const [u, v] = [rng.int(2, 6), rng.int(1, 5)];
      const subtract = rng.next() < 0.4 && u > v;
      const [first, second] = [u * b + a, v * d + c];
      const L = lcm(b, d);
      const top = subtract ? (first * L) / b - (second * L) / d : (first * L) / b + (second * L) / d;
      return expression(
        `Work out $${u}\\tfrac{${a}}{${b}} ${subtract ? "-" : "+"} ${v}\\tfrac{${c}}{${d}}$. Give a single fraction in its simplest form.`,
        tf(top, L),
        {
          form: "fraction",
          explanation: `As single fractions these are ${first}/${b} and ${second}/${d}. Over the common denominator ${L} they are ${(first * L) / b}/${L} and ${(second * L) / d}/${L}, so the answer is ${top}/${L}${simplifies(top, L)}.`,
          hints: [
            "Turn each mixed number into a single fraction first.",
            `Then use a common denominator, such as ${L}.`,
          ],
          check: `(${u} + ${fraction(a, b)}) ${subtract ? "-" : "+"} (${v} + ${fraction(c, d)})`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-add.three",
    seconds: 105,
    concept: "num.fraction-add",
    slot: "fa-wrong",
    make(rng) {
      const ds = rng.shuffle([2, 3, 4, 5, 6, 8, 9, 10, 12]).slice(0, 3);
      const ns = ds.map((d) => {
        let n = rng.int(1, d - 1);
        while (gcd(n, d) !== 1) n = rng.int(1, d - 1);
        return n;
      });
      const subtract = rng.next() < 0.5;
      const L = lcm(lcm(ds[0], ds[1]), ds[2]);
      const parts = ns.map((n, i) => (n * L) / ds[i]);
      const top = parts[0] + parts[1] + (subtract ? -parts[2] : parts[2]);
      return expression(
        `Work out $${frac(ns[0], ds[0])} + ${frac(ns[1], ds[1])} ${subtract ? "-" : "+"} ${frac(ns[2], ds[2])}$. ${SIMPLEST}`,
        tf(top, L),
        {
          form: "fraction",
          explanation: `The lcm of ${ds.join(", ")} is ${L}. Over ${L} the numerators are ${parts[0]}, ${parts[1]} and ${parts[2]}, so the answer is ${top}/${L}${simplifies(top, L)}.`,
          hints: [
            "Find one denominator that all three divide.",
            "Rename each fraction over it, then combine the numerators.",
          ],
          check: `${fraction(ns[0], ds[0])} + ${fraction(ns[1], ds[1])} ${subtract ? "-" : "+"} ${fraction(ns[2], ds[2])}`,
        },
      );
    },
  }),

  // Multiplying.
  quick({
    id: "num.fraction-multiply.whole-times",
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    difficulty: -0.5,
    make(rng) {
      const [a, b] = proper(rng, 12);
      const n = rng.int(2, 15);
      return expression(`Work out $${n} \\times ${frac(a, b)}$. ${SIMPLEST}`, tf(n * a, b), {
        form: "fraction",
        explanation: `${n} is ${n}/1, so multiply the tops, ${n} × ${a} = ${n * a}, and keep ${b} below: ${n * a}/${b}${simplifies(n * a, b)}.`,
        hints: ["Write the whole number as a fraction over 1.", "Multiply the tops and the bottoms, then simplify."],
        check: `${n} * ${fraction(a, b)}`,
      });
    },
  }),
  quick({
    id: "num.fraction-multiply.cancel",
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [k, m] = [rng.int(2, 9), rng.int(2, 9)];
      const [p, q, r, s] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
      const [a, b, c, d] = [p * k, q * m, r * m, s * k];
      return expression(
        `Work out $${frac(a, b)} \\times ${frac(c, d)}$, cancelling first. ${SIMPLEST}`,
        tf(a * c, b * d),
        {
          form: "fraction",
          explanation: `${k} divides ${a} and ${d}, and ${m} divides ${b} and ${c}. Cancelling them leaves ${p}/${q} × ${r}/${s} = ${p * r}/${q * s}${simplifies(p * r, q * s)}.`,
          hints: [
            "Look for a factor shared by a top and the other fraction's bottom.",
            "Cancel it, then multiply what is left.",
          ],
          check: `${fraction(a, b)} * ${fraction(c, d)}`,
        },
      );
    },
  }),
  quick({
    id: "num.fraction-multiply.square",
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [a, b] = proper(rng, 12);
      return expression(`Work out $\\left(${frac(a, b)}\\right)^2$.`, tf(a * a, b * b), {
        form: "fraction",
        explanation: `Squaring multiplies the fraction by itself: ${a} × ${a} = ${a * a} on top and ${b} × ${b} = ${b * b} below, so ${a * a}/${b * b}.`,
        hints: ["Squaring means multiplying by itself.", "Square the top and the bottom."],
        check: `${fraction(a, b)} ** 2`,
      });
    },
  }),
  quick({
    id: "num.fraction-multiply.of-of",
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    seconds: 60,
    make(rng) {
      const [a, b] = proper(rng, 6);
      const [c, d] = proper(rng, 6);
      const N = b * d * rng.int(1, 10);
      const value = (N * a * c) / (b * d);
      return number(`What is $${frac(a, b)}$ of $${frac(c, d)}$ of ${N}?`, value, {
        explanation: `${c}/${d} of ${N} is ${(N * c) / d}, and ${a}/${b} of that is ${value}. Or multiply the fractions first: ${a * c}/${b * d} of ${N}.`,
        hints: ["Work from the right: find the second fraction of the number first.", "Of means multiply."],
        check: `${N} * ${a * c} // ${b * d}`,
      });
    },
  }),
  short({
    id: "num.fraction-multiply.area",
    seconds: 105,
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [a, b] = proper(rng, 9);
      const [c, d] = proper(rng, 9);
      return expression(
        `A rectangle is $${frac(a, b)}$ of a metre long and $${frac(c, d)}$ of a metre wide. What is its area, in square metres? ${SIMPLEST}`,
        tf(a * c, b * d),
        {
          form: "fraction",
          explanation: `Area is length times width: ${a}/${b} × ${c}/${d} = ${a * c}/${b * d}${simplifies(a * c, b * d)}. It is the picture from the lesson: a block ${a} by ${c} cells, in a square metre cut into ${b} by ${d} cells.`,
          hints: ["How do you find the area of a rectangle?", "Multiply the tops and the bottoms."],
          check: `${fraction(a, b)} * ${fraction(c, d)}`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-multiply.what-is-left",
    seconds: 105,
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [a, b] = proper(rng, 8);
      const [c, d] = proper(rng, 8);
      const [top, den] = [(b - a) * (d - c), b * d];
      return expression(
        `You spend $${frac(a, b)}$ of your money on rent, then $${frac(c, d)}$ of what is left on food. What fraction of your money is left? ${SIMPLEST}`,
        tf(top, den),
        {
          form: "fraction",
          explanation: `After rent, ${b - a}/${b} of the money is left. Spending ${c}/${d} of that leaves ${d - c}/${d} of it, so ${d - c}/${d} × ${b - a}/${b} = ${top}/${den}${simplifies(top, den)} of the money is left.`,
          hints: [
            "What fraction is left after the rent?",
            "What fraction of that is left after the food? Of means multiply.",
          ],
          check: `(1 - ${fraction(a, b)}) * (1 - ${fraction(c, d)})`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-multiply.smaller",
    seconds: 75,
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const N = rng.int(12, 60);
      const fractions = Array.from({ length: 5 }, () => {
        const q = rng.int(2, 9);
        let p = rng.int(1, 2 * q);
        if (p === q) p += 1;
        return [p, q] as [number, number];
      });
      const count = fractions.filter(([p, q]) => p < q).length;
      return number(
        `How many of these products are less than ${N}? $${fractions.map(([p, q]) => `${N} \\times ${frac(p, q)}`).join(",\\ ")}$`,
        count,
        {
          explanation: `Multiplying by a number less than 1 makes ${N} smaller, and by a number more than 1 makes it bigger. ${fractions.map(([p, q]) => `${p}/${q} is ${p < q ? "less" : "more"} than 1`).join(", ")}. So ${count} ${count === 1 ? "is" : "are"} less than ${N}.`,
          hints: ["You do not need to work any of them out.", "Is each fraction more or less than 1?"],
          check: `sum(1 for p, q in ${JSON.stringify(fractions)} if ${N} * ${FRACTION}(p, q) < ${N})`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-multiply.chain",
    seconds: 105,
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [k, step, length] = [rng.int(1, 6), rng.int(1, 2), rng.int(3, 5)];
      const terms = Array.from({ length }, (_, i) => [k + step * i, k + step * (i + 1)] as [number, number]);
      const last = k + step * length;
      return expression(`Work out $${terms.map(([p, q]) => frac(p, q)).join(" \\times ")}$. ${SIMPLEST}`, tf(k, last), {
        form: "fraction",
        explanation: `Each denominator cancels the next numerator, so everything cancels but the first numerator, ${k}, and the last denominator, ${last}. The product is ${plainFraction(k, last)}.`,
        hints: ["Do not multiply anything out yet.", "Which tops and bottoms cancel?"],
        check: terms.map(([p, q]) => fraction(p, q)).join(" * "),
      });
    },
  }),
  short({
    id: "num.fraction-multiply.recipe",
    seconds: 105,
    concept: "num.fraction-multiply",
    slot: "fa-multiply",
    make(rng) {
      const [a, b] = proper(rng, 8);
      const p = rng.int(2, 8);
      let r = rng.int(2, 16);
      while (r === p) r = rng.int(2, 16);
      return expression(
        `A recipe for ${p} people uses $${frac(a, b)}$ of a kilogram of flour. How much flour, in kilograms, is needed for ${r} people? ${SIMPLEST}`,
        tf(a * r, b * p),
        {
          form: "fraction",
          explanation: `${r} people need ${r}/${p} times as much as ${p} people: ${a}/${b} × ${r}/${p} = ${a * r}/${b * p}${simplifies(a * r, b * p)}.`,
          hints: [`How many times as many people is ${r} as ${p}?`, "Multiply the flour by that fraction."],
          check: `${fraction(a, b)} * ${fraction(r, p)}`,
        },
      );
    },
  }),

  // Dividing.
  quick({
    id: "num.fraction-divide.reciprocal-of",
    concept: "num.fraction-divide",
    slot: "fa-divide",
    difficulty: -0.5,
    make(rng) {
      const words = {
        explanation:
          "The reciprocal is the number that multiplies by it to give 1, so turn the fraction upside down. A whole number n is n/1, and a mixed number must first become a single fraction.",
        hints: ["What multiplies by it to make 1?", "Write it as a single fraction, then turn it upside down."],
      };
      const kind = rng.pick(["fraction", "whole", "mixed"] as const);
      if (kind === "fraction") {
        const [a, b] = proper(rng, 15);
        return expression(`What is the reciprocal of $${frac(a, b)}$?`, tf(b, a), {
          ...words,
          form: "fraction",
          check: `1 / ${fraction(a, b)}`,
        });
      }
      if (kind === "whole") {
        const n = rng.int(2, 20);
        return expression(`What is the reciprocal of ${n}?`, tf(1, n), {
          ...words,
          form: "fraction",
          check: `${FRACTION}(1, ${n})`,
        });
      }
      const [r, q] = proper(rng, 9);
      const w = rng.int(1, 5);
      return expression(`What is the reciprocal of $${w}\\tfrac{${r}}{${q}}$?`, tf(q, w * q + r), {
        ...words,
        form: "fraction",
        check: `1 / (${w} + ${fraction(r, q)})`,
      });
    },
  }),
  quick({
    id: "num.fraction-divide.by-whole",
    concept: "num.fraction-divide",
    slot: "fa-divide",
    make(rng) {
      const [a, b] = proper(rng, 12);
      const n = rng.int(2, 9);
      return expression(`Work out $${frac(a, b)} \\div ${n}$. ${SIMPLEST}`, tf(a, b * n), {
        form: "fraction",
        explanation: `Dividing by ${n} is multiplying by 1/${n}: ${a}/${b} × 1/${n} = ${a}/${b * n}${simplifies(a, b * n)}.`,
        hints: [`What is the reciprocal of ${n}?`, "Multiply by it."],
        check: `${fraction(a, b)} / ${n}`,
      });
    },
  }),
  quick({
    id: "num.fraction-divide.same-denominator",
    concept: "num.fraction-divide",
    slot: "fa-divide",
    make(rng) {
      const n = rng.int(3, 15);
      const a = rng.int(1, n - 1);
      let b = rng.int(1, n - 1);
      while (b === a) b = rng.int(1, n - 1);
      return expression(`Work out $${frac(a, n)} \\div ${frac(b, n)}$. ${SIMPLEST}`, tf(a, b), {
        form: "fraction",
        explanation: `Multiply by the reciprocal: ${a}/${n} × ${n}/${b}. The ${n}s cancel, leaving ${a}/${b}${simplifies(a, b)}. With the same denominator, dividing fractions is just dividing the numerators.`,
        hints: ["Turn the second fraction upside down and multiply.", "What cancels?"],
        check: `${fraction(a, n)} / ${fraction(b, n)}`,
      });
    },
  }),
  quick({
    id: "num.fraction-divide.how-many-pieces",
    concept: "num.fraction-divide",
    slot: "fa-how-many",
    make(rng) {
      const n = rng.int(2, 20);
      const k = rng.int(2, 12);
      return number(`How many ${PIECES[k]} are there in ${n}? That is, what is $${n} \\div ${frac(1, k)}$?`, n * k, {
        explanation: `Each whole holds ${k} ${PIECES[k]}, so ${n} wholes hold ${n} × ${k} = ${n * k}. Dividing by 1/${k} is multiplying by ${k}.`,
        hints: [`How many ${PIECES[k]} make one whole?`, `What is the reciprocal of 1/${k}?`],
        check: `int(${n} / ${fraction(1, k)})`,
      });
    },
  }),
  quick({
    id: "num.fraction-divide.python",
    concept: "num.fraction-divide",
    slot: "fa-python",
    seconds: 60,
    make(rng) {
      const [a, b] = proper(rng, 9);
      const [c, d] = proper(rng, 9);
      const rows = rng.shuffle([
        { code: `Fraction(${a}, ${b}) / Fraction(${c}, ${d})`, out: pyFraction(a * d, b * c) },
        { code: `Fraction(${a}, ${b}) * Fraction(${d}, ${c})`, out: pyFraction(a * d, b * c) },
        { code: `1 / Fraction(${c}, ${d})`, out: pyFraction(d, c) },
      ]);
      return output(
        `from fractions import Fraction\n\n${rows.map((r) => `print(${r.code})`).join("\n")}\n`,
        rows.map((r) => r.out).join("\n"),
        {
          explanation: `Dividing by ${c}/${d} is multiplying by its reciprocal, ${d}/${c}, so the division and the multiplication give the same answer, ${pyFraction(a * d, b * c)}. 1 divided by a fraction is its reciprocal. A Fraction always prints in simplest form.`,
          hints: [`What is the reciprocal of ${c}/${d}?`, "Work each one as on paper, then simplify."],
        },
      );
    },
  }),
  short({
    id: "num.fraction-divide.glasses",
    seconds: 75,
    concept: "num.fraction-divide",
    slot: "fa-how-many",
    make(rng) {
      const [a, b] = proper(rng, 6);
      const [c, d] = proper(rng, 6);
      const whole = rng.int(2, 6);
      const top = (whole * d + c) * b;
      const den = d * a;
      const fit = Math.floor(top / den);
      return number(
        `A jug holds $${whole}\\tfrac{${c}}{${d}}$ litres. How many glasses of $${frac(a, b)}$ of a litre can it fill completely?`,
        fit,
        {
          explanation: `${whole} and ${c}/${d} is ${whole * d + c}/${d}. Dividing by ${a}/${b}: ${whole * d + c}/${d} × ${b}/${a} = ${plainFraction(top, den)}. So ${fit} glasses can be filled completely.`,
          hints: ["How many times does a glass go into the jug?", "Divide, then keep only the whole glasses."],
          check: `int((${whole} + ${fraction(c, d)}) / ${fraction(a, b)})`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-divide.missing-factor",
    seconds: 105,
    concept: "num.fraction-divide",
    slot: "fa-divide",
    make(rng) {
      const [a, b] = proper(rng, 9);
      const [p, q] = proper(rng, 12);
      return expression(
        `What goes in the box? $${frac(a, b)} \\times \\square = ${frac(p, q)}$. ${SIMPLEST}`,
        tf(p * b, q * a),
        {
          form: "fraction",
          explanation: `The box is ${p}/${q} ÷ ${a}/${b}, which is ${p}/${q} × ${b}/${a} = ${p * b}/${q * a}${simplifies(p * b, q * a)}.`,
          hints: ["Undo a multiplication with a division.", "Divide by a fraction by multiplying by its reciprocal."],
          check: `${fraction(p, q)} / ${fraction(a, b)}`,
        },
      );
    },
  }),
  short({
    id: "num.fraction-divide.speed",
    seconds: 105,
    concept: "num.fraction-divide",
    slot: "fa-how-many",
    make(rng) {
      let a = rng.int(1, 11);
      const b = rng.int(2, 4);
      while (gcd(a, b) !== 1) a = rng.int(1, 11);
      const [c, d] = proper(rng, 6);
      return expression(
        `You walk $${frac(a, b)}$ of a kilometre in $${frac(c, d)}$ of an hour. What is your speed, in kilometres per hour? ${SIMPLEST}`,
        tf(a * d, b * c),
        {
          form: "fraction",
          explanation: `Speed is distance ÷ time: ${a}/${b} ÷ ${c}/${d} = ${a}/${b} × ${d}/${c} = ${a * d}/${b * c}${simplifies(a * d, b * c)} kilometres per hour.`,
          hints: ["Speed is distance divided by time.", "Divide by a fraction by multiplying by its reciprocal."],
          check: `${fraction(a, b)} / ${fraction(c, d)}`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
