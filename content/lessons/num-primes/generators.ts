import "server-only";
import { gcd, isPrime, texNumber } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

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
        hints: ["To test n, try dividing by the primes up to the square root of n.", "Try 7, 11 and 13 as well as the small primes."],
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
          hints: ["Divide by 2 for as long as you can, then by 3, then 5, and so on.", "Stop when what is left is prime."],
          check: `max(p for p in range(2, ${n} + 1) if ${n} % p == 0 and all(p % d for d in range(2, p)))`,
        };
      }
      const [p, k] = rng.pick(factors);
      return {
        prompt: `In the prime factorisation of $${texNumber(n)}$, what is the power of ${p}?`,
        question: { kind: "number" },
        key: { kind: "number", value: k },
        explanation: `${n} = ${written(factors)}, so ${p} appears to the power ${k}: you can divide ${n} by ${p} exactly ${k} time${k === 1 ? "" : "s"}.`,
        hints: [`How many times can you divide ${n} by ${p} and still get a whole number?`, "Factorise fully, smallest primes first."],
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
        hints: [`Work out ${a} mod ${b}, then keep going with the smaller pair.`, "Stop when the remainder is 0; the gcd is the last divisor."],
        check: `__import__("math").gcd(${a}, ${b})`,
      };
    },
  },
];

export const generators = generated(templates);
