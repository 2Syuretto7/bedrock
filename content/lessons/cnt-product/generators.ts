import "server-only";
import { commas } from "@/content/shared";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** Things to choose one of each of, with how many there are of each kind. */
const MENUS: { what: string; parts: [string, number, number][] }[] = [
  {
    what: "a meal of one starter, one main and one pudding",
    parts: [
      ["starters", 2, 6],
      ["mains", 3, 8],
      ["puddings", 2, 5],
    ],
  },
  {
    what: "an outfit of one shirt, one pair of trousers and one pair of shoes",
    parts: [
      ["shirts", 2, 7],
      ["pairs of trousers", 2, 5],
      ["pairs of shoes", 2, 4],
    ],
  },
  {
    what: "a trip of one train, one bus and one ferry",
    parts: [
      ["trains", 2, 6],
      ["buses", 3, 9],
      ["ferries", 2, 3],
    ],
  },
  {
    what: "a pizza of one base, one sauce and one topping",
    parts: [
      ["bases", 2, 4],
      ["sauces", 2, 5],
      ["toppings", 4, 12],
    ],
  },
];

/** Alphabets for codes: what a symbol is, and how many there are. */
const ALPHABETS: [string, number][] = [
  ["digits from 0 to 9", 10],
  ["letters from A to Z", 26],
  ["bits, 0 and 1", 2],
  ["hexadecimal digits, 0 to 9 and A to F", 16],
  ["vowels, A, E, I, O or U", 5],
  ["letters A, B, C and D", 4],
];

/** Restricted codes, counted by the product rule with the restricted choice first, and checked by listing them. */
type Restricted = { prompt: string; value: number; check: string; explanation: string; hints: string[] };

function restricted(rng: Rng): Restricted {
  const k = rng.int(3, 5);
  const kind = rng.pick(["distinct", "even", "no-zero-start", "distinct-odd", "arrange", "arrange"] as const);
  if (kind === "arrange") {
    const m = rng.int(5, 9);
    const j = rng.int(2, 4);
    const factors = Array.from({ length: j }, (_, i) => m - i);
    const value = factors.reduce((a, b) => a * b, 1);
    return {
      prompt: `How many codes of ${j} digits can be made from the digits 1 to ${m}, with no digit used twice?`,
      value,
      check: `len(list(__import__('itertools').permutations(range(1, ${m + 1}), ${j})))`,
      explanation: `The first digit has ${m} choices, and each later one has one fewer, whichever digits went before: ${factors.join(" × ")} = ${commas(value)}.`,
      hints: ["How many digits can go first?", "Once a digit is used, how many are left for the next place?"],
    };
  }
  const lo = 10 ** (k - 1);
  const hi = 10 ** k;
  const listed = (cond: string) => `len([n for n in range(${lo}, ${hi}) if ${cond}])`;
  if (kind === "distinct") {
    const value = 9 * [9, 8, 7, 6].slice(0, k - 1).reduce((a, b) => a * b, 1);
    return {
      prompt: `How many ${k}-digit numbers have all their digits different?`,
      value,
      check: listed(`len(set(str(n))) == ${k}`),
      explanation: `The first digit cannot be 0: 9 choices. Each later digit can be any digit not used yet, 0 included: ${[9, 8, 7, 6].slice(0, k - 1).join(", then ")}. So ${[9, 9, 8, 7, 6].slice(0, k).join(" × ")} = ${commas(value)}.`,
      hints: [
        "The first digit cannot be 0. How many can it be?",
        "After the first, 0 is allowed, but no digit already used.",
      ],
    };
  }
  if (kind === "even") {
    const value = 9 * 10 ** (k - 2) * 5;
    return {
      prompt: `How many ${k}-digit numbers are even?`,
      value,
      check: listed("n % 2 == 0"),
      explanation: `The first digit has 9 choices (not 0), the last 5 (0, 2, 4, 6 or 8), and each digit between 10: 9 × ${k > 2 ? `${"10 × ".repeat(k - 2)}` : ""}5 = ${commas(value)}.`,
      hints: ["Which digits can an even number end in?", "The first digit cannot be 0."],
    };
  }
  if (kind === "no-zero-start") {
    const d = rng.int(1, 9);
    const value = 8 * 9 ** (k - 1);
    return {
      prompt: `How many ${k}-digit numbers have no digit ${d} anywhere in them?`,
      value,
      check: listed(`'${d}' not in str(n)`),
      explanation: `The first digit cannot be 0 or ${d}: 8 choices. Every other digit can be anything but ${d}: 9 choices each. So 8 × 9${"⁰¹²³⁴⁵"[k - 1]} = ${commas(value)}.`,
      hints: [
        `The first digit can be neither 0 nor ${d}. How many is that?`,
        "How many digits can each other place take?",
      ],
    };
  }
  const value = 5 * 8 * [8, 7, 6].slice(0, k - 2).reduce((a, b) => a * b, 1);
  return {
    prompt: `How many odd ${k}-digit numbers have all their digits different?`,
    value,
    check: listed(`n % 2 == 1 and len(set(str(n))) == ${k}`),
    explanation: `Choose the most restricted digits first. The last digit is odd: 5 choices. The first is not 0 and not the last: 8. The digits between take what is left: ${[8, 7, 6].slice(0, k - 2).join(", then ")}. So 5 × 8 × ${[8, 7, 6].slice(0, k - 2).join(" × ")} = ${commas(value)}.`,
    hints: [
      "Which place has the most rules on it? Make that choice first.",
      "The first digit cannot be 0, nor the digit put last.",
    ],
  };
}

const templates: Generator[] = [
  // The product rule.
  quick({
    id: "count.product-rule.menu",
    concept: "count.product-rule",
    slot: "cp-product",
    seconds: 30,
    make(rng) {
      const m = rng.pick(MENUS);
      const counts = m.parts.map(([, lo, hi]) => rng.int(lo, hi));
      const value = counts.reduce((a, b) => a * b, 1);
      const sum = counts.reduce((a, b) => a + b, 0);
      const item = number(
        `There are ${m.parts
          .map(([name], i) => `${counts[i]} ${name}`)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")}. How many ways are there to choose ${m.what}?`,
        value,
        {
          explanation: `Three choices in a row, each free of the others, so multiply: ${counts.join(" × ")} = ${commas(value)}.`,
          hints: ["Does each choice go with every way of making the others?"],
          check: counts.join(" * "),
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(sum),
          String(counts[0] * counts[1]),
          String(value * 2),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "count.product-rule.codes",
    // 2: "from the letters", never "from the the letters", and plainer words on repeats.
    version: "2",
    concept: "count.product-rule",
    slot: "cp-codes",
    seconds: 35,
    make(rng) {
      const [what, n] = rng.pick(ALPHABETS);
      const k = rng.int(2, n > 10 ? 4 : 6);
      const value = n ** k;
      const item = number(
        `How many codes of ${k} symbols can be made from the ${what}, if a symbol may repeat?`,
        value,
        {
          explanation: `${k} choices in a row from ${n} symbols each: ${n}${k > 1 ? `^${k}` : ""} = ${commas(value)}.`,
          hints: ["How many choices are there for each place in the code?"],
          check: `${n}**${k}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(n * k), String(k ** n), String(n ** (k - 1)), String(n + k)]).filter(
          (w) => Number(w) !== value,
        ),
      };
    },
  }),
  short({
    id: "count.product-rule.restricted",
    concept: "count.product-rule",
    slot: "cp-codes",
    seconds: 75,
    make(rng) {
      const r = restricted(rng);
      return number(r.prompt, r.value, {
        explanation: r.explanation,
        hints: r.hints,
        check: r.check,
      });
    },
  }),
  short({
    id: "count.product-rule.divisors",
    concept: "count.product-rule",
    slot: "cp-codes",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 5);
      const b = rng.int(1, 3);
      const c = rng.int(0, 2);
      const n = 2 ** a * 3 ** b * 5 ** c;
      const value = (a + 1) * (b + 1) * (c + 1);
      const factors = [`2^${a}`, `3^${b}`, ...(c > 0 ? [`5^${c}`] : [])].join(" \\times ");
      return number(`$${n} = ${factors}$. How many positive divisors does ${n} have?`, value, {
        explanation: `A divisor is 2ᵃ × 3ᵇ${c > 0 ? " × 5ᶜ" : ""} with each power from 0 up to its power in ${n}: ${a + 1} choices for the 2s, ${b + 1} for the 3s${c > 0 ? ` and ${c + 1} for the 5s` : ""}, so ${[a + 1, b + 1, ...(c > 0 ? [c + 1] : [])].join(" × ")} = ${commas(value)}.`,
        hints: [
          "What does a divisor look like in terms of its prime factors?",
          "Each power can also be 0: the divisor 1 has every power 0.",
        ],
        check: `len([d for d in range(1, ${n} + 1) if ${n} % d == 0])`,
      });
    },
  }),

  // The sum rule.
  quick({
    id: "count.sum-rule.either",
    concept: "count.sum-rule",
    slot: "cp-sum",
    seconds: 25,
    make(rng) {
      const [what, a, b, c] = rng.pick([
        ["a book to read: a novel, a poem or a play", rng.int(3, 12), rng.int(2, 9), rng.int(2, 6)],
        ["a club to join: a sports, music or chess club", rng.int(2, 8), rng.int(2, 6), rng.int(1, 3)],
        ["a trip: by train, by bus or by plane", rng.int(3, 9), rng.int(4, 12), rng.int(1, 4)],
      ] as const);
      const value = a + b + c;
      const item = number(
        `There are ${a}, ${b} and ${c} of each kind, and nothing is of two kinds. In how many ways can you choose ${what}?`,
        value,
        {
          explanation: `One choice from groups that share nothing, so add: ${a} + ${b} + ${c} = ${commas(value)}.`,
          hints: ["Is this one choice, or one after another?"],
          check: `${a} + ${b} + ${c}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [String(a * b * c), String(value - 1), String(a + b), String(value + 1)]),
      };
    },
  }),
  quick({
    id: "count.sum-rule.at-least-one",
    concept: "count.sum-rule",
    slot: "cp-complement",
    seconds: 45,
    make(rng) {
      const [what, n, x] = rng.pick([
        ["digits from 0 to 9", 10, "a 5"],
        ["letters A, B, C, D and E", 5, "an A"],
        ["digits 1 to 6, as on a die", 6, "a 6"],
        ["bits, 0 or 1", 2, "a 1"],
        ["letters A, B and C", 3, "a C"],
        ["letters A to Z", 26, "a Z"],
        ["vowels A, E, I, O and U", 5, "an E"],
      ] as const);
      const k = rng.int(2, n > 10 ? 4 : n > 6 ? 5 : 6);
      const value = n ** k - (n - 1) ** k;
      const item = number(
        `How many codes of ${k} symbols from the ${what}, symbols repeating allowed, have at least one ${x.slice(x.indexOf(" ") + 1)} in them?`,
        value,
        {
          explanation: `Every code has ${x} or has none. All codes: ${n}^${k} = ${n ** k}. With none: ${n - 1}^${k} = ${(n - 1) ** k}. So ${n ** k} − ${(n - 1) ** k} = ${commas(value)}.`,
          hints: [`Count the codes with no ${x.slice(x.indexOf(" ") + 1)} first.`],
          check: `${n}**${k} - ${n - 1}**${k}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String((n - 1) ** k),
          String(k * n ** (k - 1)),
          String(n ** k),
          String(value - 1),
        ]).filter((w) => Number(w) > 0),
      };
    },
  }),
  short({
    id: "count.sum-rule.lengths",
    concept: "count.sum-rule",
    slot: "cp-sum",
    seconds: 60,
    make(rng) {
      const [what, n] = rng.pick([
        ["bits", 2],
        ["the letters A, B and C", 3],
        ["the letters A, B, C and D", 4],
        ["digits", 10],
        ["the letters A to E", 5],
        ["hexadecimal digits", 16],
      ] as const);
      const k = rng.int(2, n === 2 ? 10 : n === 3 ? 6 : n <= 5 ? 5 : 3);
      const terms = Array.from({ length: k }, (_, j) => n ** (j + 1));
      const value = terms.reduce((a, b) => a + b, 0);
      return number(`How many strings of ${what}, of any length from 1 to ${k}, are there, repeats allowed?`, value, {
        explanation: `A string has exactly one length, so add the counts for each length: ${terms.join(" + ")} = ${commas(value)}.`,
        hints: ["How many strings are there of each length?", "Does any string have two lengths?"],
        check: `sum(${n}**j for j in range(1, ${k + 1}))`,
      });
    },
  }),
  short({
    id: "count.sum-rule.divisible",
    concept: "count.sum-rule",
    slot: "cp-complement",
    seconds: 75,
    make(rng) {
      const [a, b] = rng.pick([
        [2, 5],
        [3, 5],
        [2, 3],
        [3, 7],
        [4, 6],
        [2, 7],
      ] as const);
      const N = rng.int(4, 12) * 10;
      const value = Array.from({ length: N }, (_, k) => k + 1).filter((x) => x % a === 0 || x % b === 0).length;
      const onlyB = Array.from({ length: N }, (_, k) => k + 1).filter((x) => x % b === 0 && x % a !== 0).length;
      return number(`How many whole numbers from 1 to ${N} are divisible by ${a} or by ${b}, or by both?`, value, {
        explanation: `Split them so no number is counted twice: ${Math.floor(N / a)} are divisible by ${a}, and ${onlyB} more are divisible by ${b} but not by ${a}. So ${Math.floor(N / a)} + ${onlyB} = ${commas(value)}.`,
        hints: [
          "Which numbers are on both lists?",
          "Count the multiples of one, then the multiples of the other that are new.",
        ],
        check: `len([x for x in range(1, ${N + 1}) if x % ${a} == 0 or x % ${b} == 0])`,
      });
    },
  }),
];

/** Fresh questions for Counting choices, made from a seed. */
export const generators = generated(templates);
