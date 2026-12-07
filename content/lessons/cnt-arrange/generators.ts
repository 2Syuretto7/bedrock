import "server-only";
import { commas } from "@/content/shared";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const MATH = "__import__('math')";
const PERMS = "__import__('itertools').permutations";

/**
 * A Python check that counts the different orders of a word's letters one
 * by one, choosing each next letter from those left, so that a word as long
 * as MISSISSIPPI takes a moment rather than the 11! orders of a set of
 * permutations.
 */
const distinctOrders = (word: string) =>
  `(lambda c: (g := lambda c: 1 if not c else sum(g(c - __import__('collections').Counter(k)) for k in c)) and g(c))(__import__('collections').Counter('${word}'))`;

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
/** The first k places filled in order from n different things. */
const places = (n: number, k: number): number => factorial(n) / factorial(n - k);
const choose = (n: number, k: number): number => places(n, k) / factorial(k);

/** Things put in a row: what they are, and what putting them in order means. */
const ROWS: { things: string; order: string }[] = [
  { things: "different books", order: "stand on a shelf" },
  { things: "runners", order: "finish a race, with no ties" },
  { things: "songs", order: "be played one after another" },
  { things: "people", order: "sit in a row of as many chairs" },
  { things: "different cards", order: "be laid out in a row" },
  { things: "different flags", order: "hang in a line" },
];

/** Groups who must stay together, or apart: who they are, and how the row is made. */
const SCENES: { who: string; row: string }[] = [
  { who: "friends", row: "stand in a queue" },
  { who: "people", row: "sit in a row of as many chairs" },
  { who: "cousins", row: "line up for a photograph" },
  { who: "players", row: "walk out onto the pitch one after another" },
];
const PAIRS: [string, string, string][] = [
  ["Ana", "Ben", "Chen"],
  ["Divya", "Elan", "Farah"],
  ["Gita", "Hari", "Iqbal"],
  ["Jaya", "Kabir", "Leela"],
  ["Meera", "Nikhil", "Omar"],
  ["Priya", "Rohan", "Sana"],
];
const named = (names: string[]) => names.slice(0, -1).join(", ") + " and " + names[names.length - 1];

/** Words with some letters alike, none of them used in the lesson or its written questions. */
const WORDS = [
  "PEPPER",
  "APPLE",
  "ARRAY",
  "SEESAW",
  "MAMMAL",
  "COOKIE",
  "BALLOON",
  "COCOA",
  "RADAR",
  "ERROR",
  "KAYAK",
  "LLAMA",
  "TATTOO",
  "COMMITTEE",
  "MISSISSIPPI",
  "ASSESS",
  "PUPPY",
  "TOFFEE",
  "GOOGLE",
  "PAPAYA",
  "CANNON",
  "SUCCESS",
  "ATTEMPT",
  "BUBBLE",
  "RHYTHM",
  "POPPY",
  "PIZZA",
  "HAPPY",
  "INDIA",
  "ALGEBRA",
  "STATISTICS",
  "PARALLEL",
];

/** How many times each letter of a word comes, for the letters that come more than once. */
function repeats(word: string): [string, number][] {
  const counts = new Map<string, number>();
  for (const c of word) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1);
}

/** Club posts to fill in order. */
const POSTS = ["a president", "a secretary", "a treasurer", "a captain"];

const templates: Generator[] = [
  // Factorials.
  quick({
    id: "count.factorial.arrange",
    concept: "count.factorial",
    slot: "ca-factorial",
    seconds: 30,
    make(rng) {
      const row = rng.pick(ROWS);
      const n = rng.int(3, 10);
      const value = factorial(n);
      const item = number(`In how many different orders can ${n} ${row.things} ${row.order}?`, value, {
        explanation: `${n} choices for the first place, then ${n - 1} for the next, and so on down to 1: ${n}! = ${commas(value)}.`,
        hints: ["How many can go first? And once one has, how many can go second?"],
        check: `${MATH}.factorial(${n})`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(n * n),
          String((n * (n + 1)) / 2),
          String(factorial(n - 1)),
          String(2 ** n),
          String(value * n),
        ]),
      };
    },
  }),
  quick({
    id: "count.factorial.ratio",
    concept: "count.factorial",
    slot: "ca-factorial",
    seconds: 35,
    make(rng) {
      const a = rng.int(5, 15);
      const d = rng.int(1, 4);
      const b = a - d;
      const factors = Array.from({ length: d }, (_, i) => a - i);
      const value = factors.reduce((x, y) => x * y, 1);
      const item = number(`What is $\\dfrac{${a}!}{${b}!}$?`, value, {
        explanation: `${a}! is ${factors.join(" × ")} × ${b}!, so the ${b}! cancels and leaves ${factors.join(" × ")}${d > 1 ? ` = ${commas(value)}` : ""}.`,
        hints: [`Write ${a}! as ${a} × ${a - 1} × ⋯ until you reach ${b}!.`],
        check: `${MATH}.factorial(${a}) // ${MATH}.factorial(${b})`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(d),
          String(factorial(d)),
          String(value * b),
          String(a * b),
          String(a + b),
          String(a - 1),
        ]),
      };
    },
  }),
  short({
    id: "count.factorial.block",
    concept: "count.factorial",
    slot: "ca-block",
    seconds: 75,
    make(rng) {
      const scene = rng.pick(SCENES);
      const n = rng.int(4, 8);
      const k = rng.int(2, 3);
      const names = rng.pick(PAIRS).slice(0, k);
      const units = n - k + 1;
      const value = factorial(k) * factorial(units);
      const inBlock = `max(p.index(i) for i in range(${k})) - min(p.index(i) for i in range(${k})) == ${k - 1}`;
      return number(
        `${n} ${scene.who}, ${named(names)} among them, ${scene.row}. ${named(names)} must be next to each other. In how many orders can the ${n} ${scene.row.startsWith("sit") ? "sit" : "go"}?`,
        value,
        {
          explanation: `Tie ${named(names)} into one block: that leaves ${units} things to order, in ${units}! = ${factorial(units)} ways. Inside the block, ${named(names)} can be in ${k}! = ${factorial(k)} orders. So ${factorial(units)} × ${factorial(k)} = ${commas(value)}.`,
          hints: [
            "Treat the ones who must be together as one thing. How many things are there to order then?",
            "In how many orders can those inside the block stand?",
          ],
          check: `len([p for p in ${PERMS}(range(${n})) if ${inBlock}])`,
        },
      );
    },
  }),
  short({
    id: "count.factorial.zeros",
    concept: "count.factorial",
    slot: "ca-factorial",
    seconds: 75,
    make(rng) {
      const n = rng.int(30, 130);
      const fives = Math.floor(n / 5);
      const twentyFives = Math.floor(n / 25);
      const big = Math.floor(n / 125);
      const value = fives + twentyFives + big;
      return number(`How many zeros are there at the end of ${n}! written out in full?`, value, {
        explanation: `Each zero at the end is a factor 10 = 2 × 5, and there are far more 2s than 5s, so count the 5s. ${fives} of the numbers up to ${n} are multiples of 5, ${twentyFives} of them are multiples of 25 and give a second 5${big > 0 ? `, and ${big} is a multiple of 125 and gives a third` : ""}. So ${[fives, twentyFives, ...(big > 0 ? [big] : [])].join(" + ")} = ${commas(value)}.`,
        hints: [
          "A zero at the end needs a 2 and a 5. Which is scarcer?",
          "Some numbers, like 25 and 50, bring two 5s.",
        ],
        check: `len(str(${MATH}.factorial(${n}))) - len(str(${MATH}.factorial(${n})).rstrip('0'))`,
      });
    },
  }),

  // Permutations.
  quick({
    id: "count.permutations.places",
    concept: "count.permutations",
    slot: "ca-perm",
    seconds: 35,
    make(rng) {
      const n = rng.int(5, 12);
      const k = rng.int(2, 4);
      const value = places(n, k);
      const prompt = rng.pick([
        () =>
          `A club of ${n} members chooses ${named(POSTS.slice(0, k))}, and no one holds two posts. In how many ways can it fill the posts?`,
        () => `${n} horses run a race with no ties. In how many ways can the first ${k} places be filled?`,
        () =>
          `${k} of ${n} different flags are run up a pole, one above another. How many different signals can be made?`,
        () =>
          `${n} guests arrive, and ${k} numbered seats are left at the top table. In how many ways can the seats be filled?`,
      ])();
      const factors = Array.from({ length: k }, (_, i) => n - i);
      const item = number(prompt, value, {
        explanation: `Fill the places in order: ${factors.join(" × ")} = ${commas(value)}, which is ${n}!/${n - k}!.`,
        hints: ["How many choices are there for the first place? And for the second, once the first is filled?"],
        check: `len(list(${PERMS}(range(${n}), ${k})))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(n ** k),
          String(choose(n, k)),
          String(n * k),
          String(factorial(k)),
          String(places(n, k + 1)),
        ]),
      };
    },
  }),
  quick({
    id: "count.permutations.alike",
    concept: "count.permutations",
    slot: "ca-alike",
    seconds: 50,
    make(rng) {
      const w = rng.pick(WORDS);
      const reps = repeats(w);
      const n = w.length;
      const divisor = reps.reduce((x, [, c]) => x * factorial(c), 1);
      const value = factorial(n) / divisor;
      const most = Math.max(...reps.map(([, c]) => c));
      const distinct = new Set(w).size;
      const prompt = rng.pick([
        `In how many different orders can the letters of ${w} be written?`,
        `How many different strings can be made by rearranging all the letters of ${w}, the word itself included?`,
      ]);
      const item = number(prompt, value, {
        explanation: `${n} letters in ${n}! orders if they were all different, but ${reps
          .map(([c, k]) => `the ${k} ${c}s can swap in ${k}! ways`)
          .join(
            " and ",
          )} without changing the word. So ${n}! ÷ ${reps.map(([, k]) => `${k}!`).join(" × ")} = ${value}.`,
        hints: ["Which letters repeat, and how many times?", "Swapping two of the same letter makes the same string."],
        check: distinctOrders(w),
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(factorial(n)),
          String(factorial(n) / factorial(most)),
          String(value * 2),
          String(factorial(distinct)),
          String(Number.isInteger(value / 2) ? value / 2 : value * 3),
        ]),
      };
    },
  }),
  short({
    id: "count.permutations.apart",
    concept: "count.permutations",
    slot: "ca-block",
    seconds: 75,
    make(rng) {
      const scene = rng.pick(SCENES);
      const n = rng.int(4, 8);
      const [a, b] = rng.pick(PAIRS);
      const value = factorial(n) - 2 * factorial(n - 1);
      return number(
        `${n} ${scene.who}, ${a} and ${b} among them, ${scene.row}. ${a} and ${b} must not be next to each other. In how many orders can the ${n} ${scene.row.startsWith("sit") ? "sit" : "go"}?`,
        value,
        {
          explanation: `Count the opposite and take it away. All orders: ${n}! = ${factorial(n)}. With ${a} and ${b} together, as one block in either order: 2 × ${n - 1}! = ${2 * factorial(n - 1)}. So ${factorial(n)} − ${2 * factorial(n - 1)} = ${commas(value)}.`,
          hints: [
            "Is it easier to count the orders where they are together?",
            "Every order has them together or apart.",
          ],
          check: `len([p for p in ${PERMS}(range(${n})) if abs(p.index(0) - p.index(1)) != 1])`,
        },
      );
    },
  }),
  short({
    id: "count.permutations.role",
    concept: "count.permutations",
    slot: "ca-perm",
    seconds: 75,
    make(rng) {
      const n = rng.int(6, 12);
      const s = rng.int(2, 4);
      const more = rng.int(1, 2);
      const rest = POSTS.slice(1, 1 + more);
      const value = s * places(n - 1, more);
      const factors = Array.from({ length: more }, (_, i) => n - 1 - i);
      return number(
        `A committee of ${n}, ${s} of them seniors, chooses a chair, who must be a senior, and then ${rest.length > 1 ? named(rest) : rest[0]} from the ${n - 1} members left, senior or not. No one holds two posts. In how many ways can the posts be filled?`,
        value,
        {
          explanation: `Make the choice with the rule first: ${s} seniors can be chair. Then the other post${more > 1 ? "s are" : " is"} filled from the ${n - 1} left, in order: ${factors.join(" × ")}. So ${s} × ${factors.join(" × ")} = ${commas(value)}.`,
          hints: [
            "Which post has a rule on it? Fill that one first.",
            "Once the chair is chosen, how many people are left?",
          ],
          check: `len([p for p in ${PERMS}(range(${n}), ${more + 1}) if p[0] < ${s}])`,
        },
      );
    },
  }),
];

/** Fresh questions for Arrangements, made from a seed. */
export const generators = generated(templates);
