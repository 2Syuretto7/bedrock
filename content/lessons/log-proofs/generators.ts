import "server-only";
import { mistakes } from "@/content/algebra";
import { pyOf, pyProduct } from "@/content/logic";
import { number, quick, short, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Claims of the form “if P, then Q” about a whole number n, with each part's negation. */
const CLAIMS: { p: string; q: string; notP: string; notQ: string }[] = [
  { p: "n² is odd", q: "n is odd", notP: "n² is even", notQ: "n is even" },
  { p: "n is a multiple of 6", q: "n is even", notP: "n is not a multiple of 6", notQ: "n is odd" },
  {
    p: "n² is a multiple of 3",
    q: "n is a multiple of 3",
    notP: "n² is not a multiple of 3",
    notQ: "n is not a multiple of 3",
  },
  { p: "n³ is even", q: "n is even", notP: "n³ is odd", notQ: "n is odd" },
  { p: "5n + 3 is even", q: "n is odd", notP: "5n + 3 is odd", notQ: "n is even" },
  { p: "n² + 1 is even", q: "n is odd", notP: "n² + 1 is odd", notQ: "n is even" },
  {
    p: "n is a multiple of 4",
    q: "n² is a multiple of 16",
    notP: "n is not a multiple of 4",
    notQ: "n² is not a multiple of 16",
  },
  { p: "n + 1 is odd", q: "n is even", notP: "n + 1 is even", notQ: "n is odd" },
];

/** Each method of proof for “if P, then Q”: what it assumes and what it reaches, with R for “n is even”. */
const METHODS = {
  "direct proof": { parts: [["P", "Q"]], accept: ["direct", "a direct proof"] },
  contrapositive: {
    parts: [["~Q", "~P"]],
    accept: ["proof by contrapositive", "the contrapositive", "contraposition"],
  },
  contradiction: { parts: [["P & ~Q", "_|_"]], accept: ["proof by contradiction", "by contradiction"] },
  cases: {
    parts: [
      ["R", "P -> Q"],
      ["~R", "P -> Q"],
    ],
    accept: ["proof by cases", "by cases"],
  },
} as const;
type Method = keyof typeof METHODS;

/**
 * A Python check for "which method is this proof": the one method whose
 * pattern of assumptions and results the proof's parts fit, by truth table
 * over P, Q and R.
 */
function methodCheck(parts: readonly (readonly [string, string])[]): string {
  const fn = (s: string) => `(lambda P, Q, R: ${pyOf(s)})`;
  const given = `[${parts.map(([a, r]) => `(${fn(a)}, ${fn(r)})`).join(", ")}]`;
  const same = `lambda f, g: all(f(*v) == g(*v) for v in ${pyProduct(3)})`;
  const rules = [
    `("direct proof", len(g) == 1 and same(g[0][0], ${fn("P")}) and same(g[0][1], ${fn("Q")}))`,
    `("contrapositive", len(g) == 1 and same(g[0][0], ${fn("~Q")}) and same(g[0][1], ${fn("~P")}))`,
    `("contradiction", len(g) == 1 and same(g[0][0], ${fn("P & ~Q")}) and same(g[0][1], ${fn("_|_")}))`,
    `("cases", len(g) > 1 and same(lambda *v: any(a(*v) for a, _ in g), lambda *v: True) and all(same(r, ${fn("P -> Q")}) for _, r in g))`,
  ];
  return `(lambda g, same: (lambda hits: hits[0] if len(hits) == 1 else "several")([k for k, ok in [${rules.join(", ")}] if ok]))(${given}, ${same})`;
}

/** A step of a direct proof that writes an expression as d(…) + r: the expression, and how to read the brackets. */
const STEPS: {
  what: string;
  text: (a: number, b: number) => string;
  py: (a: number, b: number) => string;
  d: number;
  r: number;
  inside: (a: number, b: number) => number;
  two: boolean;
}[] = [
  {
    what: "the product of two odd numbers is odd",
    text: (m, n) => `(2m + 1)(2n + 1) is written as 2(…) + 1. With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) * (2 * ${n} + 1)`,
    d: 2,
    r: 1,
    inside: (m, n) => 2 * m * n + m + n,
    two: true,
  },
  {
    what: "the sum of two odd numbers is even",
    text: (m, n) => `(2m + 1) + (2n + 1) is written as 2(…). With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) + (2 * ${n} + 1)`,
    d: 2,
    r: 0,
    inside: (m, n) => m + n + 1,
    two: true,
  },
  {
    what: "an odd number plus an even number is odd",
    text: (m, n) => `(2m + 1) + 2n is written as 2(…) + 1. With m = ${m} and n = ${n}`,
    py: (m, n) => `(2 * ${m} + 1) + 2 * ${n}`,
    d: 2,
    r: 1,
    inside: (m, n) => m + n,
    two: true,
  },
  {
    what: "the square of an odd number is odd",
    text: (k) => `(2k + 1)² is written as 2(…) + 1. With k = ${k}`,
    py: (k) => `(2 * ${k} + 1) ** 2`,
    d: 2,
    r: 1,
    inside: (k) => 2 * k * k + 2 * k,
    two: false,
  },
  {
    what: "a square never leaves 2 over on division by 3",
    text: (k) => `in the case n = 3k + 1, n² is written as 3(…) + 1. With k = ${k}`,
    py: (k) => `(3 * ${k} + 1) ** 2`,
    d: 3,
    r: 1,
    inside: (k) => 3 * k * k + 2 * k,
    two: false,
  },
  {
    what: "a square never leaves 2 over on division by 3",
    text: (k) => `in the case n = 3k + 2, n² is written as 3(…) + 1. With k = ${k}`,
    py: (k) => `(3 * ${k} + 2) ** 2`,
    d: 3,
    r: 1,
    inside: (k) => 3 * k * k + 4 * k + 1,
    two: false,
  },
];

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};
const PY_PRIME = "(lambda m: m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1)))";

const templates: Generator[] = [
  // Methods of proof.
  quick({
    id: "logic.proof-methods.name",
    concept: "logic.proof-methods",
    slot: "pf-cases",
    seconds: 40,
    make(rng) {
      const c = rng.pick(CLAIMS);
      const method = rng.pick(Object.keys(METHODS) as Method[]);
      const does: Record<Method, string> = {
        "direct proof": `assumes that ${c.p} and shows that ${c.q}`,
        contrapositive: `assumes that ${c.notQ} and shows that ${c.notP}`,
        contradiction: `assumes that ${c.p} and that ${c.notQ}, and reaches a contradiction`,
        cases: `splits into the cases n even and n odd, and shows in each that if ${c.p}, then ${c.q}`,
      };
      const why: Record<Method, string> = {
        "direct proof": "A direct proof assumes the if part and reaches the then part.",
        contrapositive: "It proves the contrapositive, “if not Q, then not P”, which is equivalent to “if P, then Q”.",
        contradiction:
          "It assumes the claim is false, the if part true and the then part false, and reaches a contradiction: proof by contradiction.",
        cases: "Every whole number is even or odd, so the two cases cover them all: proof by cases.",
      };
      const item = word(
        `To prove “if ${c.p}, then ${c.q}”, a proof ${does[method]}. Which method of proof is that?`,
        method,
        {
          accept: [...METHODS[method].accept],
          explanation: why[method],
          hints: ["What does the proof assume at the start, and what does it reach?"],
          check: methodCheck(METHODS[method].parts),
        },
      );
      return { ...item, wrong: (Object.keys(METHODS) as Method[]).filter((m) => m !== method) };
    },
  }),
  quick({
    id: "logic.proof-methods.algebra",
    concept: "logic.proof-methods",
    slot: "pf-direct",
    seconds: 45,
    make(rng) {
      const step = rng.pick(STEPS);
      const a = rng.int(2, 9);
      const b = step.two ? rng.int(2, 9) : 0;
      const value = step.inside(a, b);
      return number(`In a proof that ${step.what}, ${step.text(a, b)}, what number is in the brackets?`, value, {
        explanation: `The expression is ${step.d} × ${value}${step.r ? ` + ${step.r}` : ""} = ${step.d * value + step.r}, so the brackets hold ${value}. In the proof they hold an expression in the letters, a whole number whatever the letters are, which is what makes the result ${step.d === 2 ? (step.r ? "odd" : "even") : "1 more than a multiple of 3"}.`,
        hints: ["Work out the expression for these numbers, then undo the multiply and the add."],
        check: `(${step.py(a, b)} - ${step.r}) // ${step.d} if (${step.py(a, b)} - ${step.r}) % ${step.d} == 0 else "not whole"`,
      });
    },
  }),
  short({
    id: "logic.proof-methods.disprove",
    concept: "logic.cases",
    slot: "pf-cases",
    seconds: 120,
    make(rng) {
      const kind = rng.pick(["linear", "linear", "euler"] as const);
      let claim: string;
      let from: number;
      let f: (k: number) => number;
      let py: string;
      let shortcut: string;
      if (kind === "linear") {
        const a = rng.pick([4, 6, 8, 10, 12, 14, 16, 18, 20, 30]);
        const b = rng.pick([1, 3, 5, 7, 9, 11, 13].filter((v) => v < a && gcd(v, a) === 1 && isPrime(a + v)));
        claim = `${a}k + ${b}`;
        from = 1;
        f = (k) => a * k + b;
        py = `${a} * k + ${b}`;
        shortcut = "Look for a k that makes the number a multiple of a small prime, such as 3, 5 or 7.";
      } else {
        const c = rng.pick([2, 3, 5]);
        const minus = rng.next() < 0.5;
        claim = minus ? `k² − k + ${c}` : `k² + k + ${c}`;
        from = 0;
        f = minus ? (k) => k * k - k + c : (k) => k * k + k + c;
        py = minus ? `k * k - k + ${c}` : `k * k + k + ${c}`;
        shortcut = `Try k = ${c}: every term is then a multiple of ${c}. Is a smaller k a counterexample too?`;
      }
      let k = from;
      while (isPrime(f(k))) k += 1;
      const value = f(k);
      const factor = smallestFactor(value);
      return number(
        `Disprove the claim that ${claim} is prime for every whole number k from ${from} upwards: what is the smallest k that is a counterexample?`,
        k,
        {
          explanation: `For ${k - 1 === from ? `k = ${from}` : `k = ${from} to ${k - 1}`}, ${claim} is prime, but k = ${k} gives ${value} = ${factor} × ${value / factor}, which is not. One counterexample disproves the claim.`,
          hints: [
            `Work out ${claim} for k = ${from}, ${from + 1}, ${from + 2}, … and test each for a factor.`,
            shortcut,
          ],
          check: `next(k for k in range(${from}, 1000) if not ${PY_PRIME}(${py}))`,
        },
      );
    },
  }),
  quick({
    id: "logic.contradiction.larger",
    concept: "logic.contradiction",
    slot: "pf-contradiction",
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["multiple", "square", "power"] as const);
      if (kind === "multiple") {
        const m = rng.int(3, 9);
        const n = m * rng.int(6, 40);
        return number(
          `To prove there is no largest multiple of ${m}, suppose, for a contradiction, that ${n} is the largest. What is the next multiple of ${m} after it, which contradicts this?`,
          n + m,
          {
            explanation: `${n} + ${m} = ${n + m} is a multiple of ${m}, as ${n} is, and it is larger than ${n}. So ${n} is not the largest: the assumption fails, and the same works for any multiple N of ${m}, with N + ${m}.`,
            hints: [`Add ${m} to ${n}.`],
            check: `min(x for x in range(${n + 1}, ${n + 100}) if x % ${m} == 0)`,
          },
        );
      }
      if (kind === "square") {
        const t = rng.int(6, 30);
        return number(
          `To prove there is no largest perfect square, suppose, for a contradiction, that ${t * t} = ${t}² is the largest. What is the next perfect square after it, which contradicts this?`,
          (t + 1) ** 2,
          {
            explanation: `${t + 1}² = ${(t + 1) ** 2} is a perfect square larger than ${t}² = ${t * t}. So ${t * t} is not the largest: the assumption fails, and the same works for any square N², with (N + 1)².`,
            hints: [`Square ${t + 1}.`],
            check: `min(x * x for x in range(1, 1000) if x * x > ${t * t})`,
          },
        );
      }
      const t = rng.int(5, 20);
      return number(
        `To prove there is no largest power of 2, suppose, for a contradiction, that ${2 ** t} = 2^${t} is the largest. What is the next power of 2 after it, which contradicts this?`,
        2 ** (t + 1),
        {
          explanation: `2^${t + 1} = 2 × ${2 ** t} = ${2 ** (t + 1)} is a power of 2 larger than ${2 ** t}. So ${2 ** t} is not the largest: the assumption fails, and the same works for any power of 2, doubled.`,
          hints: [`Double ${2 ** t}.`],
          check: `min(2 ** x for x in range(60) if 2 ** x > ${2 ** t})`,
        },
      );
    },
  }),
  quick({
    id: "logic.contradiction.euclid",
    concept: "logic.contradiction",
    slot: "pf-contradiction",
    seconds: 40,
    make(rng) {
      const primes = rng
        .shuffle([2, 3, 5, 7, 11, 13])
        .slice(0, rng.int(2, 4))
        .sort((a, b) => a - b);
      const product = primes.reduce((a, p) => a * p, 1);
      const list = `${primes.slice(0, -1).join(", ")} and ${primes[primes.length - 1]}`;
      if (rng.int(0, 1) === 0) {
        return number(
          `Euclid's proof, given the list of primes ${list}, multiplies them and adds 1. What number does it build?`,
          product + 1,
          {
            explanation: `${primes.join(" × ")} = ${product}, and adding 1 gives ${product + 1}. Each prime on the list leaves 1 over when it divides ${product + 1}, so none of them is a factor of it.`,
            hints: ["Multiply first, then add 1."],
            check: `__import__('math').prod([${primes.join(", ")}]) + 1`,
          },
        );
      }
      const p = rng.pick(primes);
      const item = number(
        `In Euclid's proof, N = ${primes.join(" × ")} + 1. What does N leave over on division by ${p}?`,
        1,
        {
          explanation: `${primes.join(" × ")} is a multiple of ${p}, so N is 1 more than a multiple of ${p} and leaves 1 over. The same holds for every prime on the list, which is why none of them divides N.`,
          hints: [`Is ${primes.join(" × ")} a multiple of ${p}?`],
          check: `(__import__('math').prod([${primes.join(", ")}]) + 1) % ${p}`,
        },
      );
      return { ...item, wrong: mistakes("1", ["0", String(p - 1), "2", String(p), String(p + 1)]).slice(0, 3) };
    },
  }),
  quick({
    id: "logic.cases.count",
    concept: "logic.cases",
    slot: "pf-cases",
    seconds: 35,
    make(rng) {
      const m = rng.int(2, 9);
      if (rng.int(0, 2) === 0) {
        const item = number(
          `A proof about every whole number n splits into cases by what n leaves over on division by ${m}. How many cases does it need to cover every n?`,
          m,
          {
            explanation: `n leaves 0, 1, …, ${m - 1} over on division by ${m}, so n = ${m}k, ${m}k + 1, …, ${m}k + ${m - 1}: ${m} cases, which between them cover every whole number.`,
            hints: [`What remainders can a whole number leave on division by ${m}?`],
            check: `len({n % ${m} for n in range(1000)})`,
          },
        );
        return { ...item, wrong: mistakes(String(m), [String(m - 1), String(m + 1), String(2 * m)]) };
      }
      const j = rng.int(2, 6);
      const item = number(
        `A proof about every pair of whole numbers a and b splits into cases by what a leaves over on division by ${m} and what b leaves over on division by ${j}. How many cases does it need?`,
        m * j,
        {
          explanation: `a has ${m} cases and b has ${j}, and each case of a goes with each case of b, so there are ${m} × ${j} = ${m * j}.`,
          hints: ["How many cases for a, and for each of them, how many for b?"],
          check: `len({(a % ${m}, b % ${j}) for a in range(100) for b in range(100)})`,
        },
      );
      return { ...item, wrong: mistakes(String(m * j), [String(m + j), String(m * j - 1), String(m * j + 1)]) };
    },
  }),
  quick({
    id: "logic.cases.square",
    concept: "logic.cases",
    slot: "pf-cases",
    seconds: 45,
    make(rng) {
      const m = rng.int(3, 10);
      const r = rng.int(1, m - 1);
      const s = (r * r) % m;
      const item = number(
        `A proof by cases on what n leaves over on division by ${m} takes the case n = ${m}k + ${r}. Then n² = ${m}(…) + s, with s from 0 to ${m - 1}. What is s?`,
        s,
        {
          explanation: `(${m}k + ${r})² = ${m * m}k² + ${2 * m * r}k + ${r * r}. The first two terms are multiples of ${m}, and ${r * r} = ${m} × ${Math.floor((r * r) / m)} + ${s}, so n² leaves ${s} over.`,
          hints: [`Expand (${m}k + ${r})².`, `What does ${r}² leave over on division by ${m}?`],
          check: `(${m} * 7 + ${r}) ** 2 % ${m}`,
        },
      );
      const near = [r * r, r, (s + 1) % m, (s + 2) % m, m - s, m].map(String);
      return { ...item, wrong: mistakes(String(s), near).slice(0, 3) };
    },
  }),
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Fresh questions for Proofs in words, made from a seed. */
export const generators = generated(templates);
