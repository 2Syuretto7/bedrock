import "server-only";
import { mistakes } from "@/content/algebra";
import {
  cap,
  gcd,
  letterMap,
  lettersOf,
  negate,
  onlyOneCheck,
  pickCheck,
  power,
  put,
  pyOf,
  pyRows,
  rowText,
  sameTable,
  show,
  STATEMENTS,
  type Statements,
  tableText,
  valuesText,
} from "@/content/logic";
import { number, quick, short, word } from "@/content/make";
import { parseFormula } from "@/engine/assess/logic/formula";
import { evaluate, rows, type Valuation } from "@/engine/assess/logic/truth-table";
import { generated, type Generator } from "@/engine/learn/items";

const PQ = ["P", "Q"];
const PQR = ["P", "Q", "R"];
const py = (b: boolean) => (b ? "True" : "False");
const product = (n: number) => `__import__("itertools").product([True, False], repeat=${n})`;

/** A conditional's relatives, from its two parts, each a letter or a negated letter. */
function relatives(left: string, right: string) {
  return {
    converse: `${right} -> ${left}`,
    inverse: `${negate(left)} -> ${negate(right)}`,
    contrapositive: `${negate(right)} -> ${negate(left)}`,
  };
}

/** Ways of saying a conditional in English, and the sentence each one is. */
const READINGS: {
  english: (s: Statements) => string;
  right: string;
  wrong: string[];
  meaning: string;
  why: string;
  hint: string;
}[] = [
  {
    english: (s) => `${cap(s.p)} only if ${s.q}`,
    right: "P -> Q",
    wrong: ["Q -> P", "P <-> Q", "~P -> ~Q"],
    meaning: "(not P) or Q",
    why: "P only if Q says P cannot hold without Q, so whenever P holds, Q does",
    hint: "Only if marks what the other part cannot hold without.",
  },
  {
    english: (s) => `${cap(s.p)} if ${s.q}`,
    right: "Q -> P",
    wrong: ["P -> Q", "P <-> Q", "~Q -> ~P"],
    meaning: "(not Q) or P",
    why: "P if Q puts the if on Q: whenever Q holds, so does P",
    hint: "Which part comes straight after the word if?",
  },
  {
    english: (s) => `${cap(s.p)} if and only if ${s.q}`,
    right: "P <-> Q",
    wrong: ["P -> Q", "Q -> P", "P & Q"],
    meaning: "P == Q",
    why: "the if gives Q → P and the only if gives P → Q, and together they are P ↔ Q",
    hint: "Read the if and the only if as two separate conditionals.",
  },
  {
    english: (s) => `That ${s.q} is necessary for it to be true that ${s.p}`,
    right: "P -> Q",
    wrong: ["Q -> P", "P <-> Q", "~P -> ~Q"],
    meaning: "(not P) or Q",
    why: "a necessary condition is one P cannot hold without, so it is the then part of P → Q",
    hint: "If the necessary part fails, can the other hold?",
  },
  {
    english: (s) => `That ${s.q} is enough for it to be true that ${s.p}`,
    right: "Q -> P",
    wrong: ["P -> Q", "P <-> Q", "~Q -> ~P"],
    meaning: "(not Q) or P",
    why: "Q is sufficient for P, so Q is the if part: Q → P",
    hint: "If the part that is enough holds, what follows?",
  },
  {
    english: (s) => `${cap(s.p)} unless ${s.q}`,
    right: "~Q -> P",
    wrong: ["Q -> P", "P -> ~Q", "~P -> ~Q"],
    meaning: "Q or P",
    why: "P unless Q means if not Q, then P",
    hint: "Read unless as if not.",
  },
];

/** Laws of equivalence as shapes: a sentence, sentences equivalent to it, and the usual mistakes. */
const LAWS: { from: string; right: string[]; wrong: string[] }[] = [
  { from: "~(A & B)", right: ["~A | ~B", "A -> ~B"], wrong: ["~A & ~B", "~A | B", "A | ~B"] },
  { from: "~(A | B)", right: ["~A & ~B", "~(B | A)"], wrong: ["~A | ~B", "~A & B", "A & ~B"] },
  { from: "A -> B", right: ["~A | B", "~B -> ~A"], wrong: ["A | ~B", "B -> A", "~A -> ~B"] },
  { from: "~(A -> B)", right: ["A & ~B", "~(~B -> ~A)"], wrong: ["~A & B", "A -> ~B", "~A -> ~B"] },
  { from: "A <-> B", right: ["~A <-> ~B", "B <-> A"], wrong: ["A <-> ~B", "~(A <-> B)", "A -> B"] },
  { from: "~(A <-> B)", right: ["A <-> ~B", "~A <-> B"], wrong: ["~A <-> ~B", "A <-> B", "~A & ~B"] },
  { from: "~A -> B", right: ["A | B", "~B -> A"], wrong: ["~A | B", "A & B", "~(A | B)"] },
  { from: "A & ~B", right: ["~(A -> B)", "~(~A | B)"], wrong: ["~A & B", "~(A & B)", "A -> ~B"] },
];

/** Named laws, each with instances as pairs of shapes. */
const NAMED: { name: string; accept: string[]; pairs: [string, string][] }[] = [
  {
    name: "De Morgan",
    accept: ["De Morgan's", "De Morgan's law", "De Morgan's laws", "Demorgan", "De Morgans"],
    pairs: [
      ["~(A & B)", "~A | ~B"],
      ["~(A | B)", "~A & ~B"],
      ["~A | ~B", "~(A & B)"],
      ["~A & ~B", "~(A | B)"],
    ],
  },
  {
    name: "Contraposition",
    accept: ["Contrapositive", "The contrapositive"],
    pairs: [
      ["A -> B", "~B -> ~A"],
      ["~A -> B", "~B -> A"],
      ["A -> ~B", "B -> ~A"],
    ],
  },
  {
    name: "Double negation",
    accept: ["Double negative", "Double not"],
    pairs: [
      ["~~A & B", "A & B"],
      ["~~A -> B", "A -> B"],
      ["A | ~~B", "A | B"],
    ],
  },
  {
    name: "Distribution",
    accept: ["Distributive law", "Distributivity", "Distributive"],
    pairs: [
      ["A & (B | C)", "(A & B) | (A & C)"],
      ["A | (B & C)", "(A | B) & (A | C)"],
      ["(A & B) | (A & C)", "A & (B | C)"],
    ],
  },
];

/** Conditionals about whole numbers that are true while their converses are not, with Python for each part. */
function numberConditional(rng: { int(lo: number, hi: number): number; pick<T>(xs: readonly T[]): T }) {
  const kind = rng.pick(["divides", "square", "bigger"] as const);
  if (kind === "divides") {
    for (;;) {
      const k = rng.int(6, 40);
      const divisors = Array.from({ length: k - 2 }, (_, i) => i + 2).filter((d) => k % d === 0);
      if (divisors.length === 0) continue;
      const d = rng.pick(divisors);
      return {
        a: `n is divisible by ${k}`,
        b: `n is divisible by ${d}`,
        pa: `n % ${k} == 0`,
        pb: `n % ${d} == 0`,
        answer: d,
        first: k,
        why: `${d} is divisible by ${d} but not by ${k}, and no smaller number is divisible by ${d}`,
      };
    }
  }
  if (kind === "square") {
    const k = rng.pick([4, 8, 9, 12, 16, 18, 20, 24, 25, 27, 28, 32]);
    let n = 1;
    while (!((n * n) % k === 0 && n % k !== 0)) n++;
    return {
      a: `n is divisible by ${k}`,
      b: `n² is divisible by ${k}`,
      pa: `n % ${k} == 0`,
      pb: `(n * n) % ${k} == 0`,
      answer: n,
      first: k,
      why: `${n}² = ${n * n} is divisible by ${k}, but ${n} is not, and no smaller number does this`,
    };
  }
  const m = rng.int(1, 12);
  const k = m + rng.int(2, 9);
  return {
    a: `n > ${k}`,
    b: `n > ${m}`,
    pa: `n > ${k}`,
    pb: `n > ${m}`,
    answer: m + 1,
    first: k + 1,
    why: `${m + 1} is greater than ${m} but not greater than ${k}, and it is the smallest number greater than ${m}`,
  };
}

/** A number's prime factors with their powers: 72 gives [[2, 3], [3, 2]]. */
function primePowers(k: number): (readonly [number, number])[] {
  const out: (readonly [number, number])[] = [];
  for (let p = 2; k > 1; p++) {
    let e = 0;
    while (k % p === 0) {
      k /= p;
      e++;
    }
    if (e > 0) out.push([p, e]);
  }
  return out;
}

/** Prime powers as they are printed: 2³ × 3². */
const powers = (factors: readonly (readonly [number, number])[]) =>
  factors.map(([p, e]) => (e === 1 ? String(p) : power(p, e))).join(" × ");

/** Python that gives the smallest counterexample to "if b then a", after checking "if a then b" holds up to 2000. */
const converseCheck = (pa: string, pb: string) =>
  `(next(n for n in range(1, 2000) if (${pb}) and not (${pa})) if all((${pb}) for n in range(1, 2000) if (${pa})) else -1)`;

const templates: Generator[] = [
  // Conditionals.
  quick({
    id: "logic.conditionals.contrapositive",
    concept: "logic.conditionals",
    slot: "cv-converse",
    seconds: 45,
    make(rng) {
      const english = rng.next() < 0.5;
      const names = english ? PQ : PQR;
      const map = letterMap(rng, names);
      const left = rng.next() < 0.3 ? `~${map.A}` : map.A;
      const right = rng.next() < 0.3 ? `~${map.B}` : map.B;
      const base = `${left} -> ${right}`;
      const r = relatives(left, right);
      const odd = `${negate(left)} -> ${right}`;
      const s = english ? rng.pick(STATEMENTS) : null;
      const said = (literal: string) =>
        literal === "P" ? s!.p : literal === "~P" ? s!.notP : literal === "Q" ? s!.q : s!.notQ;
      const prompt = s
        ? `Let P be “${s.p}” and Q be “${s.q}”. Which sentence is the contrapositive of “if ${said(left)}, then ${said(right)}”?`
        : `Which sentence is the contrapositive of ${show(base)}?`;
      const item = word(prompt, show(r.contrapositive), {
        explanation: `${s ? `The sentence is ${show(base)}, and its` : "Its"} contrapositive negates both parts and swaps them: ${show(r.contrapositive)}. ${show(r.converse)} is its converse, only swapped, and ${show(r.inverse)} its inverse, only negated.`,
        hints: ["The contrapositive does two things to a conditional: it swaps the parts and it negates both."],
        check: onlyOneCheck(
          names,
          [r.contrapositive, r.converse, r.inverse, odd],
          `[f(*row) for row in ${product(names.length)}] == ${pyRows(names, pyOf(base))}`,
        ),
      });
      return { ...item, wrong: [r.converse, r.inverse, odd].map(show) };
    },
  }),
  quick({
    id: "logic.conditionals.converse-fails",
    concept: "logic.conditionals",
    slot: "cv-converse",
    seconds: 50,
    make(rng) {
      const c = numberConditional(rng);
      const item = number(
        `“If ${c.a}, then ${c.b}” is true for every positive whole number n, but its converse is not. What is the smallest positive whole number n that shows the converse is false?`,
        c.answer,
        {
          explanation: `The converse is “if ${c.b}, then ${c.a}”. A counterexample makes its if part true and its then part false: ${c.why}.`,
          hints: ["Write the converse. What must a number do to break it?"],
          check: converseCheck(c.pa, c.pb),
        },
      );
      return {
        ...item,
        wrong: mistakes(String(c.answer), [String(c.first), String(c.answer + 1), String(c.answer * 2)]),
      };
    },
  }),
  quick({
    id: "logic.conditionals.only-if",
    concept: "logic.conditionals",
    slot: "cv-only-if",
    seconds: 50,
    make(rng) {
      const s = rng.pick(STATEMENTS);
      const reading = rng.pick(READINGS);
      const english = reading.english(s);
      const item = word(`Let P be “${s.p}” and Q be “${s.q}”. Which sentence says “${english}”?`, show(reading.right), {
        explanation: `“${english}” is ${show(reading.right)}: ${reading.why}.`,
        hints: [reading.hint],
        check: pickCheck(PQ, reading.meaning, reading.right, reading.wrong),
      });
      return { ...item, wrong: reading.wrong.map(show) };
    },
  }),
  short({
    id: "logic.conditionals.relatives-true",
    concept: "logic.conditionals",
    slot: "cv-converse",
    seconds: 75,
    make(rng) {
      const map = letterMap(rng, PQR);
      const left = rng.next() < 0.4 ? `~${map.A}` : map.A;
      const right = rng.next() < 0.4 ? `~${map.B}` : map.B;
      const base = `${left} -> ${right}`;
      const r = relatives(left, right);
      const names = lettersOf(base);
      const v: Valuation = Object.fromEntries(names.map((n) => [n, rng.next() < 0.5]));
      const four = [base, r.converse, r.inverse, r.contrapositive];
      const values = four.map((s) => evaluate(parseFormula(s), v));
      const count = values.filter(Boolean).length;
      return number(
        `${valuesText(v)}. How many of these four are true: ${show(base)}, its converse, its inverse and its contrapositive?`,
        count,
        {
          explanation: `${show(base)} is ${values[0] ? "true" : "false"}, and so is its contrapositive, ${show(r.contrapositive)}. Its converse, ${show(r.converse)}, is ${values[1] ? "true" : "false"}, and so is its inverse, ${show(r.inverse)}. So ${count} of the four are true.`,
          hints: [
            "Write out the converse, the inverse and the contrapositive.",
            "A conditional and its contrapositive always agree, and so do the converse and the inverse.",
          ],
          check: `(lambda ${names.join(", ")}: sum([${four.map(pyOf).join(", ")}]))(${names.map((n) => py(v[n])).join(", ")})`,
        },
      );
    },
  }),
  short({
    id: "logic.conditionals.smallest-counterexample",
    concept: "logic.conditionals",
    slot: "cv-only-if",
    seconds: 90,
    make(rng) {
      if (rng.next() < 0.5) {
        for (;;) {
          const a = rng.int(2, 15);
          const b = rng.int(2, 15);
          if (a >= b || gcd(a, b) === 1) continue;
          const lcm = (a * b) / gcd(a, b);
          return number(
            `Give the smallest positive whole number n that shows this is false: “if n is divisible by ${a} and by ${b}, then n is divisible by ${a * b}”.`,
            lcm,
            {
              explanation: `A counterexample is divisible by ${a} and by ${b} but not by ${a * b}. The smallest number divisible by both is their lowest common multiple, ${lcm}, and since ${a} and ${b} share a factor, ${lcm} is less than ${a * b}, so it is not divisible by ${a * b}.`,
              hints: [
                "A counterexample makes the if part true and the then part false.",
                `What is the smallest number divisible by both ${a} and ${b}?`,
              ],
              check: `next(n for n in range(1, 10000) if n % ${a} == 0 and n % ${b} == 0 and n % ${a * b} != 0)`,
            },
          );
        }
      }
      const k = rng.pick([4, 8, 9, 12, 16, 18, 20, 24, 25, 27, 28, 32, 36, 45, 48, 50, 54, 63, 72, 75]);
      let n = 1;
      while (!((n * n) % k === 0 && n % k !== 0)) n++;
      const factors = primePowers(k);
      const halves = factors.map(([p, e]) => [p, Math.ceil(e / 2)] as const);
      return number(
        `Give the smallest positive whole number n that shows this is false: “if n² is divisible by ${k}, then n is divisible by ${k}”.`,
        n,
        {
          explanation: `A counterexample has n² divisible by ${k} and n not. n² holds each prime factor of n twice over, so for n² to be divisible by ${k} = ${powers(factors)}, n needs each of those primes at least half as many times, rounded up: n must be a multiple of ${powers(halves)} = ${n}. And ${n} itself works: ${n}² = ${n * n} is divisible by ${k}, while ${n} is not.`,
          hints: [
            "Write the prime factors of the number. What must n contain for n² to contain them all?",
            "Try the small numbers whose squares could be divisible by it.",
          ],
          check: `next(n for n in range(1, 10000) if (n * n) % ${k} == 0 and n % ${k} != 0)`,
        },
      );
    },
  }),

  // Equivalence.
  quick({
    id: "logic.equivalence.law",
    concept: "logic.equivalence",
    slot: "cv-laws",
    seconds: 45,
    make(rng) {
      const law = rng.pick(LAWS);
      const map = letterMap(rng, PQR);
      const from = put(law.from, map);
      const right = put(rng.pick(law.right), map);
      const wrong = law.wrong.map((w) => put(w, map));
      const names = lettersOf(from);
      const item = word(`Which sentence is equivalent to ${show(from)}?`, show(right), {
        explanation: `${show(from)} and ${show(right)} have the same column, ${tableText(from, names)}, in the usual order of rows. Each of the others differs from it in at least one row.`,
        hints: [
          "Use a law you know, or find the rows where the sentence is false and look for an option false in just those rows.",
        ],
        check: pickCheck(names, pyOf(from), right, wrong),
      });
      return { ...item, wrong: wrong.map(show) };
    },
  }),
  quick({
    id: "logic.equivalence.differ-count",
    concept: "logic.equivalence",
    slot: "cv-equivalent",
    seconds: 50,
    make(rng) {
      const SMALL = ["A & B", "A | B", "A -> B", "A <-> B", "~(A & B)", "~(A | B)", "~A -> B", "A & ~B"];
      for (;;) {
        const a = put(rng.pick(SMALL), letterMap(rng, PQ));
        const b = put(rng.pick(SMALL), letterMap(rng, PQ));
        if (a === b) continue;
        const ta = tableText(a, PQ);
        const tb = tableText(b, PQ);
        const k = [...ta].filter((x, i) => x !== tb[i]).length;
        const item = number(
          `In how many of the four rows of a truth table on P and Q do ${show(a)} and ${show(b)} have different values?`,
          k,
          {
            explanation: `${show(a)} has the column ${ta} and ${show(b)} has ${tb}, from the top row down, so they differ in ${k} of the four rows${k === 0 ? ": they are equivalent" : ""}.`,
            hints: ["Work out each sentence's column, then compare them row by row."],
            check: `sum(x != y for x, y in zip(${pyRows(PQ, pyOf(a))}, ${pyRows(PQ, pyOf(b))}))`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [k + 1, k - 1, 4 - k, k + 2, k - 2].filter((x) => x >= 0 && x <= 4).map(String)),
        };
      }
    },
  }),
  quick({
    id: "logic.equivalence.law-name",
    concept: "logic.equivalence",
    slot: "cv-laws",
    seconds: 40,
    make(rng) {
      const law = rng.pick(NAMED);
      const map = letterMap(rng, PQR);
      const [left, right] = rng.pick(law.pairs).map((s) => put(s, map));
      const names = lettersOf(left, right);
      const item = word(`Which law shows that ${show(left)} ≡ ${show(right)}?`, law.name, {
        accept: law.accept,
        explanation: `${law.name === "De Morgan" ? "De Morgan's laws move a not inside brackets, swapping ∧ and ∨" : law.name === "Contraposition" ? "Contraposition swaps the two parts of an if and negates both, removing any double not" : law.name === "Double negation" ? "Double negation removes two nots in a row" : "Distribution spreads one connective over the other, as multiplication spreads over addition"}: that turns ${show(left)} into ${show(right)}.`,
        hints: ["What changes from the left side to the right: brackets, nots, or the order of the parts?"],
        check: `(${JSON.stringify(law.name)} if ${pyRows(names, pyOf(left))} == ${pyRows(names, pyOf(right))} else "not equivalent")`,
      });
      return { ...item, wrong: NAMED.filter((n) => n !== law).map((n) => n.name) };
    },
  }),
  short({
    id: "logic.equivalence.check",
    concept: "logic.equivalence",
    slot: "cv-equivalent",
    seconds: 75,
    make(rng) {
      const law = rng.pick(LAWS);
      const map = letterMap(rng, PQ);
      const from = put(law.from, map);
      const other = put(rng.next() < 0.5 ? rng.pick(law.right) : rng.pick(law.wrong), map);
      const differing = rows(PQ)
        .filter((v) => evaluate(parseFormula(from), v) !== evaluate(parseFormula(other), v))
        .map((v) => rowText(v, PQ));
      const expected = differing.length === 0 ? "equivalent" : differing[0];
      return word(
        `Are ${show(from)} and ${show(other)} equivalent? If they are, type equivalent. If not, type a row where they differ, as P's value then Q's, such as TF.`,
        expected,
        {
          ...(differing.length > 1 ? { accept: differing.slice(1) } : {}),
          explanation:
            differing.length === 0
              ? `They have the same column, ${tableText(from, PQ)}, so they are equivalent.`
              : `${show(from)} has the column ${tableText(from, PQ)} and ${show(other)} has ${tableText(other, PQ)}, with the rows TT, TF, FT and FF, so they differ in ${differing.length === 1 ? "the row" : "the rows"} ${differing.join(" and ")}${differing.length > 1 ? ", and either is right" : ""}.`,
          hints: ["Work out both columns and compare them row by row."],
          check: `(lambda a, b: "equivalent" if a == b else ["".join("T" if v else "F" for v in row) for row, x, y in zip(${product(2)}, a, b) if x != y][0])(${pyRows(PQ, pyOf(from))}, ${pyRows(PQ, pyOf(other))})`,
        },
      );
    },
  }),
  short({
    id: "logic.equivalence.how-many",
    concept: "logic.equivalence",
    slot: "cv-laws",
    seconds: 90,
    make(rng) {
      const law = rng.pick(LAWS);
      const map = letterMap(rng, PQR);
      const from = put(law.from, map);
      const four = rng
        .shuffle([...law.right, ...law.wrong])
        .slice(0, 4)
        .map((s) => put(s, map));
      const names = lettersOf(from, ...four);
      const same = four.filter((s) => sameTable(from, s, names));
      return number(
        `How many of these four sentences are equivalent to ${show(from)}?\n\n1. ${show(four[0])}\n2. ${show(four[1])}\n3. ${show(four[2])}\n4. ${show(four[3])}`,
        same.length,
        {
          explanation:
            same.length === 0
              ? `None of them: each differs from ${show(from)} in some row.`
              : `${same.map(show).join(" and ")} ${same.length === 1 ? "has" : "have"} the same column as ${show(from)}; the others differ from it in at least one row. So ${same.length} of the four.`,
          hints: [
            "Find the rows where the sentence is false, then check each option against them.",
            "Laws such as De Morgan's and the contrapositive give equivalent sentences quickly.",
          ],
          check: `sum(${pyRows(names, pyOf(from))} == col for col in [${four.map((s) => pyRows(names, pyOf(s))).join(", ")}])`,
        },
      );
    },
  }),
];

/** Fresh questions for If, only if and equivalence, made from a seed. */
export const generators = generated(templates);
