import "server-only";
import { number, quick, short } from "@/content/make";
import { commas, gcd, isPrime, texNumber } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** The primes that divide n, with their powers. */
function factorise(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let p = 2; p * p <= n; p++) {
    let k = 0;
    while (n % p === 0) {
      n /= p;
      k++;
    }
    if (k) out.push([p, k]);
  }
  if (n > 1) out.push([n, 1]);
  return out;
}

const written = (factors: [number, number][]) => factors.map(([p, k]) => (k === 1 ? `${p}` : `${p}^${k}`)).join(" × ");

/** Questions on Primes, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.primes.which",
    concept: "num.primes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-euclid-number",
    version: "1",
    make(rng) {
      let right = rng.int(50, 250);
      while (!isPrime(right)) right++;
      // Odd numbers that look prime but are not: no factor of 2 or 5 to give them away.
      const wrong = new Set<number>();
      while (wrong.size < 3) {
        const n = rng.pick([7, 11, 13, 17]) * rng.pick([7, 11, 13, 17, 19, 23]);
        if (n !== right && n < 400) wrong.add(n);
      }
      const { options, correct } = shuffled(rng, String(right), [...wrong].map(String));
      const others = [...wrong].map((n) => `${n} = ${written(factorise(n))}`).join(", ");
      return {
        prompt: "Which of these numbers is prime?",
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `${right} has no factor other than 1 and itself: no prime up to its square root, about ${Math.floor(Math.sqrt(right))}, divides it. The others factorise: ${others}.`,
        hints: [
          "To test n, try dividing by the primes up to the square root of n.",
          "Try 7, 11 and 13 as well as the small primes.",
        ],
      };
    },
  },
  {
    id: "num.prime-factorisation.parts",
    concept: "num.prime-factorisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-divisors",
    version: "1",
    make(rng) {
      const powers: [number, number][] = [
        [2, rng.int(0, 4)],
        [3, rng.int(0, 3)],
        [5, rng.int(0, 2)],
        [rng.pick([7, 11, 13]), rng.int(0, 1)],
      ];
      if (powers.filter(([, k]) => k > 0).length < 2) {
        powers[0][1] = Math.max(powers[0][1], 2);
        powers[1][1] = Math.max(powers[1][1], 1);
      }
      const n = powers.reduce((m, [p, k]) => m * p ** k, 1);
      const factors = factorise(n);
      if (rng.next() < 0.5) {
        const largest = factors.at(-1)![0];
        return {
          prompt: `What is the largest prime factor of $${texNumber(n)}$?`,
          question: { kind: "number" },
          key: { kind: "number", value: largest },
          explanation: `Divide out the smallest primes one at a time: ${n} = ${written(factors)}. The largest prime in it is ${largest}.`,
          hints: [
            "Divide by 2 for as long as you can, then by 3, then 5, and so on.",
            "Stop when what is left is prime.",
          ],
          check: `max(p for p in range(2, ${n} + 1) if ${n} % p == 0 and all(p % d for d in range(2, p)))`,
        };
      }
      const [p, k] = rng.pick(factors);
      return {
        prompt: `In the prime factorisation of $${texNumber(n)}$, what is the power of ${p}?`,
        question: { kind: "number" },
        key: { kind: "number", value: k },
        explanation: `${n} = ${written(factors)}, so ${p} appears to the power ${k}: you can divide ${n} by ${p} exactly ${k} time${k === 1 ? "" : "s"}.`,
        hints: [
          `How many times can you divide ${n} by ${p} and still get a whole number?`,
          "Factorise fully, smallest primes first.",
        ],
        check: `max(k for k in range(0, 20) if ${n} % ${p} ** k == 0)`,
      };
    },
  },
  {
    id: "num.gcd.euclid",
    concept: "num.gcd",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-python",
    version: "1",
    make(rng) {
      const g = rng.int(2, 24);
      let m = rng.int(2, 15);
      let n = rng.int(2, 15);
      while (gcd(m, n) !== 1 || m === n) n = rng.int(2, 15) + (n === m ? 1 : 0);
      if (m < n) [m, n] = [n, m];
      const a = g * m;
      const b = g * n;
      return {
        prompt: `What is $\\gcd(${a}, ${b})$?`,
        question: { kind: "number" },
        key: { kind: "number", value: g },
        explanation: `Euclid's algorithm replaces the larger number by its remainder on division by the smaller, until the remainder is 0: the last non-zero remainder, ${g}, is the gcd. As a check, ${a} = ${g} × ${m} and ${b} = ${g} × ${n}, and ${m} and ${n} share no factor.`,
        hints: [
          `Work out ${a} mod ${b}, then keep going with the smaller pair.`,
          "Stop when the remainder is 0; the gcd is the last divisor.",
        ],
        check: `__import__("math").gcd(${a}, ${b})`,
      };
    },
  },
];

/** A Python test for primes, for the checks. */
const PRIME = "(lambda m: m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1)))";
const GCD = '__import__("math").gcd';
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};
const product = (xs: number[]) => xs.reduce((p, x) => p * x, 1);
/** A number up to `limit` built from two or three of these primes, each to a power up to `most`, with its factors. */
const built = (rng: Rng, primes: number[], most: number, limit = 5000) => {
  for (;;) {
    const chosen = rng
      .shuffle(primes)
      .slice(0, rng.int(2, Math.min(3, primes.length)))
      .sort((a, b) => a - b);
    const factors = chosen.map((p) => [p, rng.int(1, most)] as [number, number]);
    const n = product(factors.map(([p, k]) => p ** k));
    if (n <= limit) return { n, factors };
  }
};
const tex = (factors: [number, number][]) =>
  factors.map(([p, k]) => (k === 1 ? `${p}` : `${p}^{${k}}`)).join(" \\times ");

const more: Generator[] = [
  // Primes.
  quick({
    id: "num.primes.how-many",
    concept: "num.primes",
    slot: "pr-which-prime",
    make(rng) {
      const ns = new Set<number>();
      while (ns.size < 5) ns.add(rng.int(2, 99));
      const list = [...ns];
      const primes = list.filter(isPrime);
      return number(`How many of these numbers are prime? ${list.join(", ")}`, primes.length, {
        explanation: `${primes.length === 0 ? "None of them is prime" : `The primes are ${primes.join(", ")}`}. ${list
          .filter((n) => !isPrime(n))
          .map((n) => `${n} = ${smallestFactor(n)} × ${n / smallestFactor(n)}`)
          .join(", ")}${list.some((n) => !isPrime(n)) ? "." : ""}`,
        hints: [
          "For each number, try dividing by 2, 3, 5 and 7.",
          "A prime has no divisors but 1 and itself; 1 is not prime.",
        ],
        check: `sum(1 for n in ${JSON.stringify(list)} if ${PRIME}(n))`,
      });
    },
  }),
  quick({
    id: "num.primes.test-limit",
    concept: "num.primes",
    slot: "pr-test-limit",
    make(rng) {
      const n = rng.int(50, 2000);
      let p = Math.floor(Math.sqrt(n));
      while (!isPrime(p)) p--;
      return number(
        `To test whether ${commas(n)} is prime, what is the largest prime you need to try as a divisor?`,
        p,
        {
          explanation: `If ${n} has a divisor, it has one no bigger than its square root. ${Math.floor(Math.sqrt(n))} × ${Math.floor(Math.sqrt(n))} = ${Math.floor(Math.sqrt(n)) ** 2} is at most ${n}, and ${Math.floor(Math.sqrt(n)) + 1} × ${Math.floor(Math.sqrt(n)) + 1} is more, so you try the primes up to ${Math.floor(Math.sqrt(n))}. The largest is ${p}.`,
          hints: [
            `Which whole number, squared, is just at or below ${n}?`,
            "Then find the largest prime at or below that.",
          ],
          check: `max(q for q in range(2, int(${n} ** 0.5) + 1) if ${PRIME}(q))`,
        },
      );
    },
  }),
  quick({
    id: "num.primes.next",
    concept: "num.primes",
    slot: "pr-which-prime",
    make(rng) {
      const n = rng.int(20, 200);
      let p = n + 1;
      while (!isPrime(p)) p++;
      return number(`What is the smallest prime bigger than ${n}?`, p, {
        explanation: `Check the numbers after ${n} in turn: ${Array.from({ length: p - n }, (_, i) => n + 1 + i)
          .map((m) => (isPrime(m) ? `${m} is prime` : `${m} = ${smallestFactor(m)} × ${m / smallestFactor(m)}`))
          .join(", ")}.`,
        hints: ["Skip the even numbers.", "For each candidate, try the primes up to its square root."],
        check: `next(m for m in range(${n} + 1, ${2 * n + 2}) if ${PRIME}(m))`,
      });
    },
  }),
  quick({
    id: "num.primes.count-below",
    concept: "num.primes",
    slot: "pr-which-prime",
    make(rng) {
      const n = rng.int(10, 70);
      const count = Array.from({ length: n - 2 }, (_, i) => i + 2).filter(isPrime).length;
      return number(`How many primes are there less than ${n}?`, count, {
        explanation: `The primes less than ${n} are ${Array.from({ length: n - 2 }, (_, i) => i + 2)
          .filter(isPrime)
          .join(", ")}: ${count} of them.`,
        hints: ["The primes begin 2, 3, 5, 7, 11, 13.", "Remember that 1 is not prime, and 2 is."],
        check: `sum(1 for m in range(2, ${n}) if ${PRIME}(m))`,
      });
    },
  }),
  quick({
    id: "num.primes.smallest-factor",
    concept: "num.primes",
    slot: "pr-test-limit",
    make(rng) {
      const p = rng.pick([3, 5, 7, 11, 13, 17, 19, 23]);
      const q = rng.pick([7, 11, 13, 17, 19, 23, 29, 31].filter((x) => x >= p));
      const n = p * q;
      return number(`${n} is not prime. What is its smallest prime factor?`, p, {
        explanation: `${n} is odd, so not 2. Trying the primes in order, the first that divides it is ${p}: ${n} = ${p} × ${q}.`,
        hints: [
          "Try 2, then 3, then 5, and so on.",
          "A number's digits add to a multiple of 3 exactly when 3 divides it.",
        ],
        check: `next(d for d in range(2, ${n} + 1) if ${n} % d == 0)`,
      });
    },
  }),
  short({
    id: "num.primes.euclid-remainder",
    seconds: 75,
    concept: "num.primes",
    slot: "pr-euclid-number",
    make(rng) {
      const list = rng
        .shuffle([2, 3, 5, 7, 11, 13])
        .slice(0, rng.int(3, 5))
        .sort((a, b) => a - b);
      const q = rng.pick(list);
      const n = product(list) + 1;
      return number(`Let $N = ${list.join(" \\times ")} + 1$. What remainder does $N$ leave when divided by ${q}?`, 1, {
        explanation: `The product ${list.join(" × ")} is a multiple of ${q}, since ${q} is one of its factors. Adding 1 leaves remainder 1. That is why no prime on the list can divide N = ${n}.`,
        hints: [`Is the product a multiple of ${q}?`, "What does adding 1 do to the remainder?"],
        check: `(${list.join(" * ")} + 1) % ${q}`,
      });
    },
  }),
  short({
    id: "num.primes.new-prime",
    seconds: 90,
    concept: "num.primes",
    slot: "pr-euclid-number",
    difficulty: 1,
    make(rng) {
      const pool = [2, 3, 5, 7, 11, 13];
      const list = rng
        .shuffle(pool)
        .slice(0, rng.int(2, 4))
        .sort((a, b) => a - b);
      const n = product(list) + 1;
      const p = smallestFactor(n);
      return number(
        `Run Euclid's argument with the list ${list.join(", ")}: $N = ${list.join(" \\times ")} + 1 = ${n}$. What is the smallest prime factor of $N$?`,
        p,
        {
          explanation: `${n} ${p === n ? "is itself prime" : `= ${p} × ${n / p}`}. ${p} is not on the list, as the proof promises: every prime on the list leaves remainder 1.`,
          hints: ["No prime on the list divides N.", "Try the primes that are not on the list, smallest first."],
          check: `next(d for d in range(2, ${n} + 1) if ${n} % d == 0)`,
        },
      );
    },
  }),
  short({
    id: "num.primes.trials",
    seconds: 75,
    concept: "num.primes",
    slot: "pr-test-limit",
    make(rng) {
      const n = rng.int(100, 3000);
      const limit = Math.floor(Math.sqrt(n));
      const tries = Array.from({ length: limit - 1 }, (_, i) => i + 2).filter(isPrime);
      return number(
        `To prove that a number near ${n} is prime by the square-root test, you try every prime up to $\\sqrt{${n}}$. How many primes is that?`,
        tries.length,
        {
          explanation: `√${n} is between ${limit} and ${limit + 1}, so you try the primes up to ${limit}: ${tries.join(", ")}. That is ${tries.length} divisions.`,
          hints: [
            `Which whole number squared is just at or below ${n}?`,
            "List the primes up to there and count them.",
          ],
          check: `sum(1 for q in range(2, int(${n} ** 0.5) + 1) if ${PRIME}(q))`,
        },
      );
    },
  }),

  // Prime factorisation.
  quick({
    id: "num.prime-factorisation.largest",
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    make(rng) {
      const big = rng.pick([7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);
      const { n: small } = built(rng, [2, 3, 5], 2);
      const n = small * big;
      return number(
        `What is the largest prime factor of ${commas(n)}?`,
        Math.max(big, ...factorise(small).map(([p]) => p)),
        {
          explanation: `Split it into primes: ${n} = ${written(factorise(n))}. The largest is ${Math.max(...factorise(n).map(([p]) => p))}.`,
          hints: [
            "Divide out the small primes first: 2, then 3, then 5.",
            "What is left when no small prime divides it?",
          ],
          check: `max(p for p in range(2, ${n} + 1) if ${n} % p == 0 and ${PRIME}(p))`,
        },
      );
    },
  }),
  quick({
    id: "num.prime-factorisation.power",
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 4);
      const p = rng.pick(factors)[0];
      const k = factors.find(([q]) => q === p)![1];
      return number(`In the prime factorisation of ${commas(n)}, what is the power of ${p}?`, k, {
        explanation: `${n} = ${written(factors)}, so ${p} appears ${k} ${k === 1 ? "time" : "times"}.`,
        hints: [`Divide by ${p} again and again until it no longer divides.`, "Count how many times you divided."],
        check: `next(k for k in range(40) if ${n} % ${p} ** (k + 1) != 0)`,
      });
    },
  }),
  quick({
    id: "num.prime-factorisation.multiply-out",
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    seconds: 30,
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 3);
      return number(`Work out $${tex(factors)}$.`, n, {
        explanation: `${factors.map(([p, k]) => (k === 1 ? `${p}` : `${p} to the power ${k} is ${p ** k}`)).join(", ")}; multiplied together they make ${n}.`,
        hints: ["Work out each power first.", "Then multiply, in any convenient order."],
        check: factors.map(([p, k]) => `${p} ** ${k}`).join(" * "),
      });
    },
  }),
  quick({
    id: "num.prime-factorisation.distinct",
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7, 11], 2);
      return number(`How many different primes divide ${commas(n)}?`, factors.length, {
        explanation: `${n} = ${written(factors)}, so the primes that divide it are ${factors.map(([p]) => p).join(", ")}: ${factors.length} of them.`,
        hints: ["Find the prime factorisation first.", "Count each prime once, however many times it appears."],
        check: `sum(1 for p in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31] if ${n} % p == 0)`,
      });
    },
  }),
  quick({
    id: "num.prime-factorisation.count",
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 3);
      const count = factors.reduce((s, [, k]) => s + k, 0);
      return number(
        `Write ${commas(n)} as a product of primes. How many primes are in the product, counting repeats?`,
        count,
        {
          explanation: `${n} = ${written(factors)}, which is ${count} primes multiplied together.`,
          hints: ["Split it into factors, and keep splitting until every piece is prime.", "2³ counts as three 2s."],
          check: `(lambda f: f(f, ${n}, 2))(lambda f, m, p: 0 if m == 1 else (1 + f(f, m // p, p) if m % p == 0 else f(f, m, p + 1)))`,
        },
      );
    },
  }),
  short({
    id: "num.prime-factorisation.divisors",
    seconds: 75,
    concept: "num.prime-factorisation",
    slot: "pr-divisors",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5], 3);
      const count = factors.reduce((s, [, k]) => s * (k + 1), 1);
      return number(
        `How many positive divisors does $${tex(factors)} = ${texNumber(n)}$ have, counting 1 and itself?`,
        count,
        {
          explanation: `Every divisor uses some of the same primes: ${factors.map(([p, k]) => `${p} to a power from 0 to ${k}, ${k + 1} choices`).join(", and ")}. Different choices give different divisors, so there are ${factors.map(([, k]) => k + 1).join(" × ")} = ${count}.`,
          hints: [
            "Each divisor picks a power of each prime, from 0 up to the power in the number.",
            "Multiply the numbers of choices.",
          ],
          check: `sum(1 for d in range(1, ${n} + 1) if ${n} % d == 0)`,
        },
      );
    },
  }),
  short({
    id: "num.prime-factorisation.largest-power",
    seconds: 75,
    concept: "num.prime-factorisation",
    slot: "pr-divisors",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 4);
      const [p, k] = rng.pick(factors);
      return number(
        `What is the largest power of ${p} that divides ${commas(n)}? Give the number itself, not the power.`,
        p ** k,
        {
          explanation: `${n} = ${written(factors)}, so ${p} to the power ${k}, which is ${p ** k}, divides it, and ${p} to the power ${k + 1} does not.`,
          hints: [`How many times can you divide by ${p}?`, "Then multiply that many copies of the prime together."],
          check: `max(${p} ** k for k in range(40) if ${n} % ${p} ** k == 0)`,
        },
      );
    },
  }),
  short({
    id: "num.prime-factorisation.missing",
    seconds: 75,
    concept: "num.prime-factorisation",
    slot: "pr-largest-factor",
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 3);
      const hidden = rng.int(0, factors.length - 1);
      const [p, k] = factors[hidden];
      const shown = factors
        .map(([q, j], i) => (i === hidden ? "\\square" : j === 1 ? `${q}` : `${q}^{${j}}`))
        .join(" \\times ");
      return number(`What number goes in the box? $${shown} = ${texNumber(n)}$`, p ** k, {
        explanation: `Divide ${n} by the factors you can see: what is left is ${p ** k}${k > 1 ? `, which is ${p} to the power ${k}` : ""}.`,
        hints: ["Multiply the factors you can see.", `Divide ${n} by that.`],
        check: `${n} // (${
          factors
            .filter((_, i) => i !== hidden)
            .map(([q, j]) => `${q} ** ${j}`)
            .join(" * ") || "1"
        })`,
      });
    },
  }),
  short({
    id: "num.prime-factorisation.make-square",
    seconds: 75,
    concept: "num.prime-factorisation",
    slot: "pr-divisors",
    difficulty: 1,
    make(rng) {
      const { n, factors } = built(rng, [2, 3, 5, 7], 3);
      const odd = factors.filter(([, k]) => k % 2 === 1).map(([p]) => p);
      const k = product(odd);
      return number(`What is the smallest whole number you can multiply ${commas(n)} by to make a perfect square?`, k, {
        explanation: `${n} = ${written(factors)}. A perfect square has every prime to an even power, so multiply by one more of each prime with an odd power${odd.length ? `: ${odd.join(" × ")} = ${k}` : ". Every power is already even, so the answer is 1"}.`,
        hints: ["Find the prime factorisation.", "In a perfect square, every prime appears an even number of times."],
        check: `next(m for m in range(1, ${n} + 1) if int(round((${n} * m) ** 0.5)) ** 2 == ${n} * m)`,
      });
    },
  }),

  // The greatest common divisor.
  quick({
    id: "num.gcd.find",
    concept: "num.gcd",
    slot: "pr-gcd",
    make(rng) {
      const g = rng.int(2, 15);
      let x: number;
      let y: number;
      do {
        x = rng.int(2, 15);
        y = rng.int(2, 15);
      } while (x === y || gcd(x, y) !== 1);
      const [a, b] = [g * x, g * y];
      return number(`Find $\\gcd(${a}, ${b})$.`, g, {
        explanation: `${a} = ${g} × ${x} and ${b} = ${g} × ${y}, and ${x} and ${y} share no factor but 1, so the greatest common divisor is ${g}.`,
        hints: [
          "Use Euclid: divide the larger by the smaller and keep the remainder.",
          "Repeat until the remainder is 0.",
        ],
        check: `${GCD}(${a}, ${b})`,
      });
    },
  }),
  quick({
    id: "num.gcd.simplest-ratio",
    concept: "num.gcd",
    slot: "pr-gcd",
    make(rng) {
      const g = rng.int(2, 40);
      let x = rng.int(2, 20);
      let y = rng.int(1, 19);
      while (gcd(x, y) !== 1 || x <= y) {
        x = rng.int(2, 20);
        y = rng.int(1, 19);
      }
      const [a, b] = [g * x, g * y];
      const ask = rng.pick(["first", "second"] as const);
      return number(
        `Write the ratio $${texNumber(a)} : ${texNumber(b)}$ in its simplest form. What is the ${ask} number?`,
        ask === "first" ? x : y,
        {
          explanation: `gcd(${a}, ${b}) = ${g}. Dividing both by it gives ${x} : ${y}.`,
          hints: ["Find the greatest common divisor of the two numbers.", "Divide both numbers by it."],
          check: `${ask === "first" ? a : b} // ${GCD}(${a}, ${b})`,
        },
      );
    },
  }),
  quick({
    id: "num.gcd.first-step",
    concept: "num.gcd",
    slot: "pr-gcd",
    make(rng) {
      const b = rng.int(20, 300);
      const a = b * rng.int(1, 4) + rng.int(1, b - 1);
      return number(
        `The first step of Euclid's algorithm turns $\\gcd(${a}, ${b})$ into $\\gcd(${b}, r)$. What is $r$?`,
        a % b,
        {
          explanation: `r is the remainder when ${a} is divided by ${b}: ${a} = ${Math.floor(a / b)} × ${b} + ${a % b}.`,
          hints: [`How many whole ${b}s fit into ${a}?`, "r is what is left over."],
          check: `${a} % ${b}`,
        },
      );
    },
  }),
  quick({
    id: "num.gcd.tiles",
    concept: "num.gcd",
    slot: "pr-gcd",
    make(rng) {
      const g = rng.pick([10, 12, 15, 20, 24, 25, 30, 40, 45, 50, 60]);
      let x = rng.int(3, 15);
      let y = rng.int(2, 14);
      while (gcd(x, y) !== 1 || x === y) {
        x = rng.int(3, 15);
        y = rng.int(2, 14);
      }
      return number(
        `A floor is ${g * x} cm by ${g * y} cm. What is the side, in cm, of the largest square tile that covers it exactly, with no cutting?`,
        g,
        {
          explanation: `The tile's side must divide both lengths, and the largest such number is gcd(${g * x}, ${g * y}) = ${g}.`,
          hints: [
            "The side must divide both lengths exactly.",
            "The largest number dividing both is the greatest common divisor.",
          ],
          check: `${GCD}(${g * x}, ${g * y})`,
        },
      );
    },
  }),
  short({
    id: "num.gcd.steps",
    seconds: 75,
    concept: "num.gcd",
    slot: "pr-why-euclid",
    make(rng) {
      const a = rng.int(100, 999);
      const b = rng.int(20, a - 1);
      let [x, y] = [a, b];
      const rows: string[] = [];
      while (y !== 0) {
        rows.push(`${x} = ${Math.floor(x / y)} × ${y} + ${x % y}`);
        [x, y] = [y, x % y];
      }
      return number(
        `How many divisions does Euclid's algorithm take to find $\\gcd(${a}, ${b})$, counting the last one, whose remainder is 0?`,
        rows.length,
        {
          explanation: `${rows.join("; ")}. That is ${rows.length} divisions, and the gcd is ${x}.`,
          hints: ["Write each step as a = q × b + r.", "Stop when the remainder is 0, and count the lines."],
          check: `(lambda f: f(f, ${a}, ${b}))(lambda f, x, y: 1 + f(f, y, x % y) if x % y else 1)`,
        },
      );
    },
  }),
  short({
    id: "num.gcd.screen",
    seconds: 75,
    concept: "num.gcd",
    slot: "pr-why-euclid",
    make(rng) {
      const [x, y] = rng.pick([
        [16, 9],
        [4, 3],
        [16, 10],
        [21, 9],
        [3, 2],
        [5, 4],
      ]);
      const g = rng.int(40, 240);
      const [w, h] = [x * g, y * g];
      const s = gcd(x, y);
      return number(
        `A screen is ${commas(w)} by ${commas(h)} pixels. Written in simplest form as $a : b$, what is $b$?`,
        y / s,
        {
          explanation: `gcd(${w}, ${h}) = ${g * s}. Dividing both by it gives ${x / s} : ${y / s}.`,
          hints: ["Use Euclid's algorithm on the two numbers.", "Divide both by the gcd."],
          check: `${h} // ${GCD}(${w}, ${h})`,
        },
      );
    },
  }),
  short({
    id: "num.gcd.three",
    seconds: 75,
    concept: "num.gcd",
    slot: "pr-why-euclid",
    make(rng) {
      const g = rng.int(2, 20);
      const [x, y, z] = [rng.int(2, 20), rng.int(2, 20), rng.int(2, 20)];
      const value = g * gcd(gcd(x, y), z);
      return number(`Find the largest number that divides all three of ${g * x}, ${g * y} and ${g * z}.`, value, {
        explanation: `Find the gcd of two, then of that with the third: gcd(${g * x}, ${g * y}) = ${g * gcd(x, y)}, and gcd(${g * gcd(x, y)}, ${g * z}) = ${value}.`,
        hints: ["Find the gcd of the first two.", "Then the gcd of that with the third."],
        check: `${GCD}(${GCD}(${g * x}, ${g * y}), ${g * z})`,
      });
    },
  }),
];

export const generators = generated([...templates, ...more]);
