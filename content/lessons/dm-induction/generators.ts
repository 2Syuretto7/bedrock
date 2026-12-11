import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** Whether v is prime, by trial division, and the same test in Python. */
const isPrime = (v: number) => {
  if (v < 2) return false;
  for (let d = 2; d * d <= v; d++) if (v % d === 0) return false;
  return true;
};
const PRIME = `(lambda v: v > 1 and all(v % d for d in range(2, ${MATH}.isqrt(v) + 1)))`;

const gcd = (a: bigint, b: bigint): bigint => (b === BigInt(0) ? (a < BigInt(0) ? -a : a) : gcd(b, a % b));
const factorial = (n: number) => Array.from({ length: n }, (_, i) => BigInt(i + 1)).reduce((p, x) => p * x, BigInt(1));

/** The sums an induction proves, each with its closed form and the slips a learner makes with it. */
const SUMS = [
  {
    lo: 10,
    hi: 60,
    tex: (n: number) => `1 + 2 + 3 + \\cdots + ${n}`,
    python: (n: number) => `sum(range(1, ${n + 1}))`,
    value: (n: number) => (n * (n + 1)) / 2,
    wrong: (n: number) => [(n * (n - 1)) / 2, n * n, n * (n + 1)],
    why: (n: number) => `The first n whole numbers add to n(n + 1)/2, so this is ${n} × ${n + 1} / 2.`,
  },
  {
    lo: 6,
    hi: 30,
    tex: (n: number) => `1 + 3 + 5 + \\cdots + ${2 * n - 1}`,
    python: (n: number) => `sum(range(1, ${2 * n}, 2))`,
    value: (n: number) => n * n,
    wrong: (n: number) => [(n + 1) ** 2, (n - 1) ** 2, n * (2 * n - 1)],
    why: (n: number) =>
      `These are the first ${n} odd numbers, and the first n odd numbers add to n², so this is ${n}².`,
  },
  {
    lo: 5,
    hi: 20,
    tex: (n: number) => `1^2 + 2^2 + 3^2 + \\cdots + ${n}^2`,
    python: (n: number) => `sum(k * k for k in range(1, ${n + 1}))`,
    value: (n: number) => (n * (n + 1) * (2 * n + 1)) / 6,
    wrong: (n: number) => [
      (n * (n + 1) * (2 * n + 1)) / 3,
      (n * (n + 1) * (2 * n + 1)) / 6 - n * n,
      (n * (n + 1) * (2 * n + 1)) / 6 + (n + 1) ** 2,
    ],
    why: (n: number) =>
      `The squares up to n² add to n(n + 1)(2n + 1)/6, so this is ${n} × ${n + 1} × ${2 * n + 1} / 6.`,
  },
  {
    lo: 5,
    hi: 16,
    tex: (k: number) => `1 + 2 + 4 + \\cdots + 2^{${k}}`,
    python: (k: number) => `sum(2 ** i for i in range(${k + 1}))`,
    value: (k: number) => 2 ** (k + 1) - 1,
    wrong: (k: number) => [2 ** (k + 1), 2 ** k - 1, 2 ** (k + 1) + 1],
    why: (k: number) => `The powers of 2 up to 2^k add to 2^(k + 1) − 1, so this is 2^${k + 1} − 1.`,
  },
] as const;

/** Inequalities that hold from some point on, with the first n from which they always hold. */
const BEYOND = (() => {
  const forms: { tex: string; python: string; words: string; holds: (n: number) => boolean }[] = [];
  for (const a of [2, 3, 4])
    for (const k of [2, 3, 4, 5])
      // 3^n > n^3 is a written question, and 2^n > n^2 the lesson's own example.
      if (!(a === 3 && k === 3) && !(a === 2 && k === 2))
        forms.push({
          tex: `${a}^n > n^${k}`,
          python: `${a} ** n > n ** ${k}`,
          words: `${a}ⁿ against n^${k}`,
          holds: (n) => BigInt(a) ** BigInt(n) > BigInt(n) ** BigInt(k),
        });
  // n! > 3^n is the lesson's own Try it; against 5^n and 6^n the products run to ten digits.
  for (const a of [4])
    forms.push({
      tex: `n! > ${a}^n`,
      python: `${MATH}.factorial(n) > ${a} ** n`,
      words: `n! against ${a}ⁿ`,
      holds: (n) => factorial(n) > BigInt(a) ** BigInt(n),
    });
  for (let c = 2; c <= 20; c++)
    forms.push({
      tex: `2^n > ${c}n`,
      python: `2 ** n > ${c} * n`,
      words: `2ⁿ against ${c}n`,
      holds: (n) => 2 ** n > c * n,
    });
  for (const a of [2, 3])
    for (let c = 2; c <= 9; c++)
      forms.push({
        tex: `${a}^n > ${c}n^2`,
        python: `${a} ** n > ${c} * n ** 2`,
        words: `${a}ⁿ against ${c}n²`,
        holds: (n) => BigInt(a) ** BigInt(n) > BigInt(c) * BigInt(n) ** BigInt(2),
      });
  for (const k of [2, 3, 4])
    forms.push({
      tex: `n! > n^${k}`,
      python: `${MATH}.factorial(n) > n ** ${k}`,
      words: `n! against n^${k}`,
      holds: (n) => factorial(n) > BigInt(n) ** BigInt(k),
    });
  return forms
    .map((f) => {
      const fails = Array.from({ length: 200 }, (_, n) => n).filter((n) => !f.holds(n));
      return { ...f, from: fails[fails.length - 1] + 1, firstFail: fails[0] };
    })
    .filter((f) => f.from >= 2 && f.from <= 17);
})();

/** Expressions in n whose values share a largest common divisor, which an induction proves divides them all. */
const DIVISIBLE = (() => {
  const forms: { tex: string; python: string; at: (n: bigint) => bigint }[] = [];
  for (let a = 3; a <= 20; a++)
    if (a !== 5) forms.push({ tex: `${a}^n - 1`, python: `${a} ** n - 1`, at: (n) => BigInt(a) ** n - BigInt(1) });
  for (let a = 3; a <= 13; a++)
    for (let c = 1; c <= 9; c++)
      forms.push({ tex: `${a}^n + ${c}`, python: `${a} ** n + ${c}`, at: (n) => BigInt(a) ** n + BigInt(c) });
  for (let a = 4; a <= 13; a++)
    for (let b = 2; b <= a - 2; b++)
      forms.push({
        tex: `${a}^n - ${b}^n`,
        python: `${a} ** n - ${b} ** n`,
        at: (n) => BigInt(a) ** n - BigInt(b) ** n,
      });
  forms.push(
    { tex: "n^3 - n", python: "n ** 3 - n", at: (n) => n ** BigInt(3) - n },
    { tex: "n^5 - n", python: "n ** 5 - n", at: (n) => n ** BigInt(5) - n },
    { tex: "n^7 - n", python: "n ** 7 - n", at: (n) => n ** BigInt(7) - n },
    { tex: "n^3 + 2n", python: "n ** 3 + 2 * n", at: (n) => n ** BigInt(3) + BigInt(2) * n },
    { tex: "n(n + 1)(n + 2)", python: "n * (n + 1) * (n + 2)", at: (n) => n * (n + BigInt(1)) * (n + BigInt(2)) },
    { tex: "n^4 - n^2", python: "n ** 4 - n ** 2", at: (n) => n ** BigInt(4) - n ** BigInt(2) },
    { tex: "4^n + 15n - 1", python: "4 ** n + 15 * n - 1", at: (n) => BigInt(4) ** n + BigInt(15) * n - BigInt(1) },
  );
  return forms
    .map((f) => {
      const values = Array.from({ length: 15 }, (_, i) => f.at(BigInt(i + 1)));
      return { ...f, values, divisor: Number(values.reduce((g, v) => gcd(g, v), BigInt(0))) };
    })
    .filter((f) => f.divisor >= 2);
})();

/** Quadratics that give primes for a run of n, written as TeX and Python, with how they are made. */
const QUADRATICS = [
  {
    tex: (p: number) => `n^2 + n + ${p}`,
    at: (p: number, n: number) => n * n + n + p,
    python: (p: number) => `n * n + n + ${p}`,
  },
  {
    tex: (p: number) => `n^2 - n + ${p}`,
    at: (p: number, n: number) => n * n - n + p,
    python: (p: number) => `n * n - n + ${p}`,
  },
  {
    tex: (p: number) => `2n^2 + ${p}`,
    at: (p: number, n: number) => 2 * n * n + p,
    python: (p: number) => `2 * n * n + ${p}`,
  },
] as const;

/** Polynomials whose primes can be counted over a short range. */
const COUNTED = [
  { tex: "n^2 + 1", python: "n * n + 1", at: (n: number) => n * n + 1 },
  { tex: "n^2 + n + 1", python: "n * n + n + 1", at: (n: number) => n * n + n + 1 },
  { tex: "n^2 + 4", python: "n * n + 4", at: (n: number) => n * n + 4 },
  { tex: "2n^2 - 1", python: "2 * n * n - 1", at: (n: number) => 2 * n * n - 1 },
  { tex: "n^2 - n + 1", python: "n * n - n + 1", at: (n: number) => n * n - n + 1 },
  { tex: "4n + 1", python: "4 * n + 1", at: (n: number) => 4 * n + 1 },
  { tex: "6n - 1", python: "6 * n - 1", at: (n: number) => 6 * n - 1 },
] as const;

/** Sets of steps for climbing stairs, by the number of ways to climb n of them. */
const STEPS = [
  [1, 2],
  [1, 3],
  [1, 2, 3],
  [2, 3],
  [1, 4],
  [1, 3, 5],
] as const;
const climbs = (steps: readonly number[], n: number): number[] => {
  const ways = [1];
  for (let m = 1; m <= n; m++) ways.push(steps.filter((s) => s <= m).reduce((t, s) => t + ways[m - s], 0));
  return ways;
};

const templates: Generator[] = [
  // Induction.
  quick({
    id: "dm.induction.sums",
    concept: "dm.induction",
    slot: "in-sums",
    seconds: 50,
    make(rng) {
      const sum = rng.pick(SUMS);
      let n = rng.int(sum.lo, sum.hi);
      if (sum.lo === 6 && n === 10) n = 11;
      const value = sum.value(n);
      const item = number(`What is $${sum.tex(n)}$?`, value, {
        check: sum.python(n),
        explanation: `${sum.why(n)} That is ${value}.`,
        hints: [
          "Each of these sums has a closed form that an induction proves.",
          "Check the closed form on a small case first.",
        ],
      });
      return { ...item, wrong: mistakes(String(value), sum.wrong(n).map(String)) };
    },
  }),
  quick({
    id: "dm.induction.base",
    concept: "dm.induction",
    slot: "in-ineq",
    seconds: 60,
    make(rng) {
      const form = rng.pick(BEYOND);
      const item = number(
        `What is the smallest $n_0$ for which $${form.tex}$ holds for every $n \\ge n_0$?`,
        form.from,
        {
          check: `min(m for m in range(60) if all(${form.python} for n in range(m, 200)))`,
          explanation: `Comparing ${form.words}, the inequality fails last at n = ${form.from - 1}, and holds at n = ${form.from}; from there an induction carries it on, as each step multiplies the left side by more than the right.`,
          hints: [
            "Work out both sides for small n.",
            "The answer is one more than the last n at which it fails, not the first at which it holds.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(form.from), [
          String(form.from - 1),
          String(form.from + 1),
          String(form.firstFail),
          String(form.from + 2),
        ]),
      };
    },
  }),
  short({
    id: "dm.induction.divisor",
    concept: "dm.induction",
    slot: "in-sums",
    seconds: 90,
    make(rng) {
      const form = rng.pick(DIVISIBLE);
      const value = form.divisor;
      const first = form.values.slice(0, 3).map(String);
      return number(`What is the largest whole number that divides $${form.tex}$ for every $n \\ge 1$?`, value, {
        check: `${MATH}.gcd(*[${form.python} for n in range(1, 16)])`,
        explanation: `For n = 1, 2 and 3 the values are ${first.join(", ")}, and the largest number dividing all of them is ${value}. So nothing larger divides every value, and an induction on n shows ${value} does.`,
        hints: [
          "Work out the first few values: the answer must divide each of them.",
          "Their largest common divisor is the only candidate; an induction confirms it.",
        ],
      });
    },
  }),
  short({
    id: "dm.induction.prime-pattern",
    concept: "dm.induction",
    slot: "in-sums",
    seconds: 120,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const form = rng.pick(QUADRATICS);
        const p = rng.pick([3, 5, 7, 11, 13, 23, 29, 41]);
        let n = 0;
        while (isPrime(form.at(p, n))) n++;
        const at = form.at(p, n);
        return number(
          `$${form.tex(p)}$ is prime for $n = 0$. What is the first whole number $n \\ge 0$ for which it is not prime?`,
          n,
          {
            check: `next(n for n in range(200) if not ${PRIME}(${form.python(p)}))`,
            explanation: `At n = ${n} it is ${at}, which is not prime, and for every n before that it is prime. A run of true cases, however long, proves nothing about the next.`,
            hints: [
              "Look for an n that makes every term a multiple of the constant.",
              "Check the small cases too: the run may end early.",
            ],
          },
        );
      }
      const form = rng.pick(COUNTED);
      const top = rng.int(8, 12);
      const primes = Array.from({ length: top }, (_, i) => i + 1).filter((n) => isPrime(form.at(n)));
      return number(`For how many whole numbers $n$ from 1 to ${top} is $${form.tex}$ prime?`, primes.length, {
        check: `sum(1 for n in range(1, ${top + 1}) if ${PRIME}(${form.python}))`,
        explanation: `It is prime for n = ${primes.join(", ")}: ${primes.length} of the ${top}. A pattern of primes can break at any n, which is why a claim needs a proof rather than examples.`,
        hints: ["Work out each value in turn.", "Test each value for a factor up to its square root."],
      });
    },
  }),

  // Strong induction.
  short({
    id: "dm.strong-induction.stamps",
    concept: "dm.strong-induction",
    slot: "si-strong",
    seconds: 120,
    make(rng) {
      // 3 and 5 is the lesson's Try it, 4 and 5 its proof question, and 3 and 7 a written question.
      const pairs: [number, number][] = [];
      for (let a = 3; a <= 6; a++)
        for (let b = a + 1; b <= 13; b++)
          if (Number(gcd(BigInt(a), BigInt(b))) === 1 && ![35, 45, 37].includes(10 * a + b)) pairs.push([a, b]);
      const kind = rng.pick(["largest", "from"] as const);
      const [a, b] = rng.pick(pairs);
      const unpaid = `(n for n in range(1, 200) if not any((n - ${b} * k) % ${a} == 0 for k in range(n // ${b} + 1)))`;
      const largest = a * b - a - b;
      const opens = Array.from({ length: a - 1 }, (_, k) => `${(k + 1) * b} (remainder ${((k + 1) * b) % a})`);
      const why = `Sort the amounts by their remainder on division by ${a}. Those with remainder 0 are made from ${a}s alone, and those with another remainder can be made once they reach the first multiple of ${b} with that remainder: ${opens.join(", ")}. The last of these is ${(a - 1) * b}, so ${(a - 1) * b} − ${a} = ${largest} cannot be made, while the ${a} amounts from ${largest + 1} to ${largest + a} can, and adding ${a}s carries each on: a strong induction with ${a} base cases.`;
      const hints = [
        `Sort the amounts by their remainder on division by ${a}.`,
        `In each remainder, what is the first amount that uses ${b}s and can be made?`,
      ];
      if (kind === "largest")
        return number(
          `Stamps come in values of ${a} and ${b}. What is the largest whole amount that cannot be made exactly from them?`,
          largest,
          { check: `max${unpaid}`, explanation: `${why} So ${largest}.`, hints },
        );
      return number(
        `Stamps come in values of ${a} and ${b}. What is the smallest whole amount from which every amount can be made exactly from them?`,
        largest + 1,
        { check: `max${unpaid} + 1`, explanation: `${why} So ${largest + 1}.`, hints },
      );
    },
  }),
  short({
    id: "dm.strong-induction.halving",
    concept: "dm.strong-induction",
    slot: "si-strong",
    seconds: 100,
    make(rng) {
      const kind = rng.pick(["plus", "bits", "split"] as const);
      const n = rng.int(20, 500);
      if (kind === "plus") {
        const c = rng.int(1, 4);
        const start = rng.int(0, 3);
        const value = start + c * Math.floor(Math.log2(n));
        return number(
          `A sequence has $a_1 = ${start}$ and $a_n = a_{\\lfloor n/2 \\rfloor} + ${c}$ for $n \\ge 2$. What is $a_{${n}}$?`,
          value,
          {
            check: `(lambda f: f(f, ${n}))(lambda f, n: ${start} if n == 1 else f(f, n // 2) + ${c})`,
            explanation: `Halving ${n} and rounding down reaches 1 after ${Math.floor(Math.log2(n))} steps, each adding ${c}: ${start} + ${c} × ${Math.floor(Math.log2(n))} = ${value}.`,
            hints: ["Follow n, ⌊n/2⌋, ⌊n/4⌋, … down to 1.", "Count the steps, and add for each."],
          },
        );
      }
      if (kind === "bits") {
        const value = n.toString(2).replace(/0/g, "").length;
        return number(
          `A sequence has $a_1 = 1$ and $a_n = a_{\\lfloor n/2 \\rfloor} + (n \\bmod 2)$ for $n \\ge 2$. What is $a_{${n}}$?`,
          value,
          {
            check: `(lambda f: f(f, ${n}))(lambda f, n: 1 if n == 1 else f(f, n // 2) + n % 2)`,
            explanation: `Halving and rounding down drops the last binary digit, and n mod 2 is that digit, so aₙ counts the 1s in n written in binary: ${n} is ${n.toString(2)}, with ${value}.`,
            hints: ["Work out a₂ to a₈ and look for a pattern.", "Think of n in binary."],
          },
        );
      }
      const start = rng.int(0, 1);
      const value = start === 0 ? n - 1 : 2 * n - 1;
      return number(
        `A sequence has $a_1 = ${start}$ and $a_n = a_{\\lfloor n/2 \\rfloor} + a_{\\lceil n/2 \\rceil} + 1$ for $n \\ge 2$. What is $a_{${n}}$?`,
        value,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: ${start} if n == 1 else f(f, n // 2) + f(f, (n + 1) // 2) + 1)`,
          explanation:
            start === 0
              ? `aₙ = n − 1 for every n: it holds at 1, and if it holds below n then aₙ = (⌊n/2⌋ − 1) + (⌈n/2⌉ − 1) + 1 = n − 1. So the answer is ${value}.`
              : `aₙ = 2n − 1 for every n: it holds at 1, and if it holds below n then aₙ = (2⌊n/2⌋ − 1) + (2⌈n/2⌉ − 1) + 1 = 2n − 1. So the answer is ${value}.`,
          hints: [
            "Work out a₂, a₃, a₄ and guess a formula.",
            "Prove the guess by strong induction, as ⌊n/2⌋ + ⌈n/2⌉ = n.",
          ],
        },
      );
    },
  }),
  quick({
    id: "dm.strong-induction.factors",
    concept: "dm.strong-induction",
    slot: "si-strong",
    seconds: 45,
    make(rng) {
      let n = 1;
      const primes: number[] = [];
      const count = rng.int(3, 7);
      for (let i = 0; i < count; i++) {
        const p = rng.pick([2, 2, 2, 3, 3, 5, 7, 11, 13]);
        if (n * p > 6000) break;
        n *= p;
        primes.push(p);
      }
      primes.sort((a, b) => a - b);
      const value = primes.length;
      const distinct = new Set(primes).size;
      const item = number(
        `Strong induction proves every integer from 2 up is a product of primes. How many primes, counted with repeats, multiply to ${n}?`,
        value,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: 0 if n == 1 else 1 + f(f, n // next(d for d in range(2, n + 1) if n % d == 0)))`,
          explanation: `${n} = ${primes.join(" × ")}: ${value} primes counted with repeats${distinct === value ? "" : `, ${distinct} different ones`}.`,
          hints: ["Split off one prime factor at a time, as the proof does.", "Count a prime as often as it divides."],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(distinct), String(value + 1), String(value - 1), String(value + 2)]),
      };
    },
  }),
  quick({
    id: "dm.strong-induction.breaks",
    concept: "dm.strong-induction",
    slot: "si-strong",
    seconds: 40,
    make(rng) {
      const kind = rng.pick(["bar", "tournament", "piles", "jigsaw"] as const);
      if (kind === "bar") {
        const a = rng.int(3, 12);
        const b = rng.int(3, 12);
        const value = a * b - 1;
        const item = number(
          `A bar of chocolate ${a} squares by ${b} is broken into single squares, each break splitting one piece in two along a line. How many breaks does it take?`,
          value,
          {
            check: `${a} * ${b} - 1`,
            explanation: `Each break makes one more piece, from 1 piece to ${a * b}, so it takes ${a * b} − 1 = ${value} breaks whatever the order.`,
            hints: ["How many pieces are there at the end?", "Each break adds exactly one piece."],
          },
        );
        return {
          ...item,
          wrong: mistakes(String(value), [String(a * b), String(a + b - 2), String(a + b), String(a * b - 2)]),
        };
      }
      const n = rng.int(12, 200);
      const words = {
        tournament: {
          prompt: `A knockout tournament starts with ${n} players. Each match is between two players still in, and the loser goes out, until one is left. How many matches are played?`,
          why: `Each match puts out exactly one player, and ${n} − 1 must go out, so ${n - 1} matches, however the rounds are arranged.`,
          hints: ["How many players must go out?", "Each match puts out one."],
        },
        piles: {
          prompt: `A pile of ${n} counters is split into single counters, each move splitting one pile into two smaller piles. How many moves does it take?`,
          why: `Each move makes one more pile, from 1 pile to ${n}, so it takes ${n - 1} moves, however the piles are split.`,
          hints: ["How many piles are there at the end?", "Each move adds exactly one pile."],
        },
        jigsaw: {
          prompt: `A jigsaw has ${n} pieces. Each move joins two clumps (a single piece counts as a clump) into one. How many moves does it take to finish it?`,
          why: `Each move makes one fewer clump, from ${n} clumps to 1, so it takes ${n - 1} moves, in any order.`,
          hints: ["How many clumps are there at the start, and at the end?", "Each move removes exactly one clump."],
        },
      }[kind];
      const value = n - 1;
      const item = number(words.prompt, value, { check: `${n} - 1`, explanation: words.why, hints: words.hints });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(n),
          String(Math.ceil(n / 2)),
          String(Math.ceil(Math.log2(n))),
          String(n - 2),
        ]),
      };
    },
  }),

  // Recursive definitions.
  quick({
    id: "dm.strong-induction.recurrence",
    concept: "dm.recursive-definitions",
    slot: "rd-define",
    seconds: 55,
    make(rng) {
      const p = rng.int(1, 2);
      const q = rng.pick([1, 2, 3, -1]);
      const a0 = rng.int(0, 3);
      const a1 = rng.int(1, 4);
      const k = rng.int(5, 7);
      const run = (x: number, y: number) => {
        const seq = [a0, a1];
        while (seq.length <= k + 1) seq.push(x * seq[seq.length - 1] + y * seq[seq.length - 2]);
        return seq;
      };
      const seq = run(p, q);
      const swapped = run(q, p);
      const value = seq[k];
      const term = (c: number, sub: string) => (c === 1 ? `a_{${sub}}` : c === -1 ? `-a_{${sub}}` : `${c}a_{${sub}}`);
      const tail = q < 0 ? ` - ${term(-q, "n-2")}` : ` + ${term(q, "n-2")}`;
      const item = number(
        `A sequence has $a_0 = ${a0}$, $a_1 = ${a1}$ and $a_n = ${term(p, "n-1")}${tail}$ for $n \\ge 2$. What is $a_${k}$?`,
        value,
        {
          check: `(lambda f: f(f, ${k}))(lambda f, n: [${a0}, ${a1}][n] if n < 2 else ${p} * f(f, n - 1) + (${q}) * f(f, n - 2))`,
          explanation: `The terms from a₀ run ${seq.slice(0, k + 1).join(", ")}, so a${String(k).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])} = ${value}.`,
          hints: [
            "Work out a₂, a₃, … in turn.",
            "Each term needs the two before it, which is why there are two base cases.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(seq[k - 1]), String(seq[k + 1]), String(swapped[k])]),
      };
    },
  }),
  quick({
    id: "dm.strong-induction.stairs",
    concept: "dm.recursive-definitions",
    slot: "rd-define",
    seconds: 55,
    make(rng) {
      const steps = rng.pick(STEPS);
      const n = rng.int(5, 10);
      const ways = climbs(steps, n + 1);
      const value = ways[n];
      const named =
        steps.length === 2
          ? `${steps[0]} or ${steps[1]}`
          : `${steps.slice(0, -1).join(", ")} or ${steps[steps.length - 1]}`;
      const item = number(
        `Each move up a flight of stairs goes up ${named} stairs. How many different sequences of moves climb a flight of ${n} stairs?`,
        value,
        {
          check: `(lambda f: f(f, ${n}))(lambda f, n: 1 if n == 0 else sum(f(f, n - s) for s in ${JSON.stringify(steps)} if s <= n))`,
          explanation: `Count by the last step: the ways to climb n stairs are the ways to climb ${steps.map((s) => `n − ${s}`).join(", ")}, added. From 0 stairs (one way, doing nothing) the counts run ${ways.slice(0, n + 1).join(", ")}.`,
          hints: [
            "Sort the climbs by their last step.",
            "Build the counts up from 0 stairs, which can be climbed in one way.",
          ],
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(ways[n - 1]), String(ways[n + 1]), String(2 ** (n - 1))]),
      };
    },
  }),
  short({
    id: "dm.recursive-definitions.calls",
    concept: "dm.recursive-definitions",
    slot: "rd-programs",
    seconds: 100,
    make(rng) {
      const kind = rng.pick(["steps", "halving", "pair", "skip"] as const);
      const fenced = (code: string) => "```python\n" + code + "\n```";
      const ask = (code: string, call: string) =>
        `${fenced(code)}\n\nHow many calls of \`f\` does \`${call}\` make, counting the first?`;
      if (kind === "steps") {
        const k = rng.int(2, 5);
        const n = rng.int(10, 60);
        const value = Math.ceil(n / k) + 1;
        return number(
          ask(`def f(n):\n    if n <= 0:\n        return 0\n    return f(n - ${k}) + 1`, `f(${n})`),
          value,
          {
            check: `(lambda C: C(C, ${n}))(lambda C, n: 1 if n <= 0 else 1 + C(C, n - ${k}))`,
            explanation: `The calls are on ${n}, ${n - k}, ${n - 2 * k}, … down to the first value at most 0, which is ${n - (value - 1) * k}. That is ${value - 1} calls above 0 and one more that stops: ${value}.`,
            hints: ["List the arguments of the calls in turn.", "Do not forget the call that reaches the base case."],
          },
        );
      }
      if (kind === "halving") {
        const n = rng.int(20, 3000);
        const bits = n.toString(2).length;
        const value = bits + 1;
        return number(ask(`def f(n):\n    if n == 0:\n        return 0\n    return f(n // 2) + 1`, `f(${n})`), value, {
          check: `(lambda C: C(C, ${n}))(lambda C, n: 1 if n == 0 else 1 + C(C, n // 2))`,
          explanation: `Halving and rounding down drops one binary digit each time. ${n} is ${n.toString(2)} in binary, ${bits} digits, so ${bits} calls on positive numbers and one on 0: ${value}.`,
          hints: ["Follow n, n // 2, n // 4, … down to 0.", "Think of n in binary."],
        });
      }
      const n = rng.int(5, 11);
      const back = kind === "pair" ? 2 : 3;
      const counts: number[] = [];
      for (let m = 0; m <= n; m++) counts.push(m < back ? 1 : 1 + counts[m - 1] + counts[m - back]);
      const value = counts[n];
      return number(
        ask(`def f(n):\n    if n < ${back}:\n        return 1\n    return f(n - 1) + f(n - ${back})`, `f(${n})`),
        value,
        {
          check: `(lambda C: C(C, ${n}))(lambda C, n: 1 if n < ${back} else 1 + C(C, n - 1) + C(C, n - ${back}))`,
          explanation: `Let C(n) be the calls f(n) makes: C(n) = 1 for n below ${back}, and C(n) = 1 + C(n − 1) + C(n − ${back}) after. From C(0) the counts run ${counts.join(", ")}, so ${value}.`,
          hints: [
            `Count calls with a recursion of their own: C(n) from C(n − 1) and C(n − ${back}).`,
            `C(n) = 1 for n below ${back}.`,
          ],
        },
      );
    },
  }),
];

export const generators = generated(templates);
