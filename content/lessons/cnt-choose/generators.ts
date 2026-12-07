import "server-only";
import { commas } from "@/content/shared";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** A power as superscript digits, with nothing for a first power. */
const sup = (n: number) => (n === 1 ? "" : [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join(""));
const neg = (n: number) => (n < 0 ? `−${-n}` : String(n));

const COMBS = "__import__('itertools').combinations";
const PRODUCT = "__import__('itertools').product";

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
const places = (n: number, k: number): number => factorial(n) / factorial(n - k);
const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : places(n, k) / factorial(k));

/** Things to choose some of, order not mattering. */
const PICKS: ((n: number, k: number) => string)[] = [
  (n, k) => `In how many ways can a team of ${k} be chosen from ${n} players?`,
  (n, k) => `You may take ${k} of your ${n} books on holiday. How many different sets of ${k} can you take?`,
  (n, k) => `A pizza comes with any ${k} different toppings from a list of ${n}. How many different pizzas are there?`,
  (n, k) => `A committee of ${k} is chosen from a class of ${n}. How many different committees are there?`,
];

/** Pairs, order not mattering. */
const PAIRINGS: ((n: number) => string)[] = [
  (n) => `At a party of ${n} people, each shakes hands once with each of the others. How many handshakes are there?`,
  (n) => `In a league of ${n} teams, each team plays each other team once. How many matches are there?`,
  (n) => `${n} points are marked on a page, no three in a straight line. How many straight lines join two of them?`,
  (n) => `In a chess club of ${n}, every two members play one game against each other. How many games are played?`,
];

/** Two groups to choose from. */
const GROUPS: [string, string][] = [
  ["women", "men"],
  ["teachers", "pupils"],
  ["first years", "second years"],
  ["singers", "dancers"],
];

/** A bracket (ax + b), written as it would be printed. */
function bracket(a: number, b: number): string {
  const x = a === 1 ? "x" : `${a}x`;
  return b < 0 ? `(${x} - ${-b})` : `(${x} + ${b})`;
}

const templates: Generator[] = [
  // Combinations.
  quick({
    id: "count.combinations.team",
    concept: "count.combinations",
    slot: "cc-choose",
    seconds: 35,
    make(rng) {
      const n = rng.int(6, 15);
      const k = rng.int(2, 5);
      const value = choose(n, k);
      const item = number(rng.pick(PICKS)(n, k), value, {
        explanation: `Order does not matter, so count ordered choices and divide by the ${k}! = ${factorial(k)} orders of each: ${places(n, k)} ÷ ${factorial(k)} = ${commas(value)}.`,
        hints: ["Does choosing the same things in another order give something different?"],
        check: `len(list(${COMBS}(range(${n}), ${k})))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(places(n, k)),
          String(n ** k),
          String(n * k),
          String(choose(n, k - 1)),
          String(choose(n, k + 1)),
        ]),
      };
    },
  }),
  quick({
    id: "count.combinations.pairs",
    concept: "count.combinations",
    slot: "cc-choose",
    seconds: 30,
    make(rng) {
      const n = rng.int(5, 30);
      const value = choose(n, 2);
      const item = number(rng.pick(PAIRINGS)(n), value, {
        explanation: `Each one is a pair from the ${n}, and a pair has no order: C(${n}, 2) = ${n} × ${n - 1} ÷ 2 = ${commas(value)}.`,
        hints: ["Is the pair of A and B the same as the pair of B and A?"],
        check: `len(list(${COMBS}(range(${n}), 2)))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(n * (n - 1)), String(n * n), String((n * (n + 1)) / 2), String(n)]),
      };
    },
  }),
  short({
    id: "count.combinations.mixed",
    concept: "count.combinations",
    slot: "cc-team",
    seconds: 75,
    make(rng) {
      const [one, two] = rng.pick(GROUPS);
      const A = rng.int(4, 9);
      const B = rng.int(4, 9);
      const a = rng.int(1, 3);
      const b = rng.int(1, 3);
      const value = choose(A, a) * choose(B, b);
      return number(
        `A group of ${a + b} is chosen from ${A} ${one} and ${B} ${two}, with exactly ${a} of the ${one} in it. How many different groups are there?`,
        value,
        {
          explanation: `Choose the ${one}, C(${A}, ${a}) = ${choose(A, a)} ways, and then the ${b} of the ${two}, C(${B}, ${b}) = ${choose(B, b)} ways. Each choice of one goes with each of the other, so ${choose(A, a)} × ${choose(B, b)} = ${commas(value)}.`,
          hints: [`How many of the ${two} are in the group?`, "Choose from each group, then join the choices."],
          check: `len([c for c in ${COMBS}(range(${A + B}), ${a + b}) if sum(1 for x in c if x < ${A}) == ${a}])`,
        },
      );
    },
  }),
  short({
    id: "count.combinations.at-least",
    concept: "count.combinations",
    slot: "cc-team",
    seconds: 75,
    make(rng) {
      const [one, two] = rng.pick(GROUPS);
      const k = rng.int(3, 5);
      const A = rng.int(k + 1, 8);
      const B = rng.int(3, 7);
      const all = choose(A + B, k);
      const none = choose(A, k);
      const value = all - none;
      return number(
        `A committee of ${k} is chosen from ${A} ${one} and ${B} ${two}. How many of the possible committees have at least one of the ${two}?`,
        value,
        {
          explanation: `Count what is left out. All committees of ${k} from ${A + B}: C(${A + B}, ${k}) = ${commas(all)}. Those with none of the ${two} are ${k} of the ${A} ${one}: C(${A}, ${k}) = ${commas(none)}. So ${commas(all)} − ${commas(none)} = ${commas(value)}.`,
          hints: [
            `Every committee has at least one of the ${two} or has none.`,
            `How many committees have none of the ${two}?`,
          ],
          check: `len([c for c in ${COMBS}(range(${A + B}), ${k}) if any(x >= ${A} for x in c)])`,
        },
      );
    },
  }),

  // Pascal's triangle.
  quick({
    id: "count.pascal.rule",
    concept: "count.pascal",
    slot: "cc-pascal",
    seconds: 30,
    make(rng) {
      const n = rng.int(6, 14);
      const k = rng.int(2, n - 2);
      const x = choose(n, k - 1);
      const y = choose(n, k);
      const value = x + y;
      const item = number(
        `$\\dbinom{${n}}{${k - 1}} = ${x}$ and $\\dbinom{${n}}{${k}} = ${y}$. What is $\\dbinom{${n + 1}}{${k}}$?`,
        value,
        {
          explanation: `By Pascal's rule, C(${n + 1}, ${k}) = C(${n}, ${k - 1}) + C(${n}, ${k}) = ${x} + ${y} = ${commas(value)}.`,
          hints: [`Which two numbers in row ${n} sit just above C(${n + 1}, ${k})?`],
          check: `__import__('math').comb(${n + 1}, ${k})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(x * y),
          String(Math.abs(y - x) || x + 1),
          String(2 * Math.max(x, y)),
          String(2 * Math.min(x, y)),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "count.pascal.coefficient",
    concept: "count.pascal",
    slot: "cc-binomial",
    seconds: 35,
    make(rng) {
      const n = rng.int(4, 10);
      const k = rng.int(2, n - 1);
      const value = choose(n, k);
      const item = number(`What is the coefficient of $x^{${k}}$ in the expansion of $(1 + x)^{${n}}$?`, value, {
        explanation: `x${sup(k)} comes from taking x in ${k} of the ${n} brackets and 1 in the rest: C(${n}, ${k}) = ${commas(value)} ways.`,
        hints: [`In how many ways can you pick the ${k} brackets that give an x?`],
        check: `sum(1 for c in ${PRODUCT}([0, 1], repeat=${n}) if sum(c) == ${k})`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(n * k),
          String(n),
          String(choose(n, k - 1)),
          String(n ** k),
          String(places(n, k)),
        ]),
      };
    },
  }),
  short({
    id: "count.pascal.binomial",
    concept: "count.pascal",
    slot: "cc-binomial",
    seconds: 90,
    make(rng) {
      const n = rng.int(3, 6);
      const k = rng.int(1, n - 1);
      const a = rng.pick([1, 2, 3]);
      const b = rng.pick(a === 1 ? [2, 3, -2, -3] : [1, 2, 3, -1, -2]);
      const value = choose(n, k) * a ** k * b ** (n - k);
      const xPart = a === 1 ? `x${sup(k)}` : k === 1 ? `${a}x` : `(${a}x)${sup(k)} = ${a ** k}x${sup(k)}`;
      return number(
        `What is the coefficient of $${k === 1 ? "x" : `x^{${k}}`}$ in the expansion of $${bracket(a, b)}^{${n}}$?`,
        value,
        {
          explanation: `The x${sup(k)} terms take ${a === 1 ? "x" : `${a}x`} from ${k} of the ${n} brackets and ${b < 0 ? `−${-b}` : b} from the other ${n - k}: C(${n}, ${k}) = ${choose(n, k)} ways, each giving ${xPart} times (${b < 0 ? `−${-b}` : b})${sup(n - k)} = ${neg(b ** (n - k))}. So ${choose(n, k)} × ${a ** k} × ${b ** (n - k) < 0 ? `(${neg(b ** (n - k))})` : b ** (n - k)} = ${neg(value)}.`,
          hints: [
            "Which brackets give the x terms, and what does each bracket give?",
            "Carry the numbers in the bracket into the coefficient, signs and all.",
          ],
          check: `sum(${a} ** sum(c) * (${b}) ** (${n} - sum(c)) for c in ${PRODUCT}([0, 1], repeat=${n}) if sum(c) == ${k})`,
        },
      );
    },
  }),
  short({
    id: "count.pascal.routes",
    concept: "count.pascal",
    slot: "cc-pascal",
    seconds: 75,
    make(rng) {
      const e = rng.int(2, 6);
      const m = rng.int(2, 6);
      const value = choose(e + m, m);
      const [prompt, up] = rng.pick([
        [
          `A town's streets form a square grid. How many shortest routes along the streets lead from one corner to the corner ${e} blocks east and ${m} blocks north of it?`,
          "north",
        ],
        [
          `A robot on a grid moves one square right or one square up at a time. In how many ways can it get from its square to the square ${e} to the right and ${m} up?`,
          "up",
        ],
      ] as const);
      return number(prompt, value, {
        explanation: `Every way is ${e + m} moves, ${e} one way and ${m} the other, in some order. Choosing which ${m} of the ${e + m} moves go ${up} fixes the route: C(${e + m}, ${m}) = ${commas(value)}.`,
        hints: [`How many moves does every shortest way take, and how many of them go ${up}?`],
        check: `sum(1 for c in ${PRODUCT}([0, 1], repeat=${e + m}) if sum(c) == ${m})`,
      });
    },
  }),
];

/** Fresh questions for Choosing, made from a seed. */
export const generators = generated(templates);
