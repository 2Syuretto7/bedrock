import "server-only";
import { sup } from "@/content/calculus";
import {
  chances,
  entropy,
  halfText,
  halvings,
  infopy,
  lg,
  listed,
  offered,
  opt,
  pick,
  pylist,
  say,
  typed,
} from "@/content/information";
import { counted, quick, retry, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** Questions on Information and entropy, each made afresh from a seed. */
const templates: Generator[] = [
  // Surprise.
  quick({
    id: "info.surprise.pair",
    concept: "info.surprise",
    slot: "en-surprise",
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const [a, b] = [rng.int(1, 6), rng.int(1, 6)];
        const [one, two] = pick(rng, [
          ["colours", "shapes"],
          ["rooms", "days"],
          ["songs", "singers"],
        ]);
        return offered(
          `A game picks one of ${2 ** a} ${one} and, independently, one of ${2 ** b} ${two}, each choice equally likely. What is the surprise, in bits, of the pair it picks?`,
          a + b,
          [a * b, 2 ** a + 2 ** b, 2 ** (a + b), Math.max(a, b), a + b + 1, a + b - 1],
          {
            explanation: `The two choices are worth log₂ ${2 ** a} = ${a} and log₂ ${2 ** b} = ${counted(b, "bit")}. They are independent, so the pair is worth ${a} + ${b} = ${a + b}.`,
            hints: ["What is each choice worth on its own?", "Surprises of independent events add."],
            check: infopy(`bits(F(1, ${2 ** a}) * F(1, ${2 ** b}))`),
          },
        );
      }),
  }),
  quick({
    id: "info.surprise.compare",
    concept: "info.surprise",
    slot: "en-surprise",
    difficulty: 0,
    seconds: 50,
    make: (rng) =>
      retry(() => {
        const a = rng.int(1, 9);
        const gap = rng.int(2, 6);
        const b = a + gap;
        return offered(
          `Event $A$ has a surprise of ${a} ${a === 1 ? "bit" : "bits"} and event $B$ one of ${counted(b, "bit")}. How many times as likely as $B$ is $A$?`,
          2 ** gap,
          [gap, b / a, 2 * gap, 2 ** (gap + 1), 2 ** (gap - 1), 2 ** b],
          {
            explanation: `P(A) = 2⁻${sup(a)} and P(B) = 2⁻${sup(b)}, so A is 2${sup(gap)} = ${2 ** gap} times as likely: each bit is a factor of 2.`,
            hints: ["Turn each surprise back into a chance.", "What does one more bit do to the chance?"],
            check: infopy(`F(1, 2 ** ${a}) / F(1, 2 ** ${b})`),
          },
          2,
        );
      }),
  }),
  short({
    id: "info.surprise.message",
    concept: "info.surprise",
    slot: "en-surprise",
    seconds: 80,
    make: (rng) =>
      retry(() => {
        const powers = Array.from({ length: rng.int(4, 5) }, () => rng.int(1, 6));
        const total = powers.reduce((x, y) => x + y, 0);
        const [who, what] = pick(rng, [
          ["A language model", "tokens"],
          ["A spelling checker", "letters"],
          ["A music program", "notes"],
        ]);
        return typed(
          `${who} gives the ${powers.length} ${what} of a message, each one given those before it, the chances ${chances(powers)}. What is the surprise of the whole message, in bits?`,
          total,
          {
            explanation: `The chances multiply, so the surprises add: ${powers.join(" + ")} = ${total}.`,
            hints: ["Find the surprise of each one.", "How do the parts of a message combine?"],
            check: infopy(`bits(math.prod(fr(${pylist(powers.map(halfText))})))`),
          },
        );
      }),
  }),

  // Entropy.
  quick({
    id: "info.entropy.powers",
    concept: "info.entropy",
    slot: "en-entropy",
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const powers = rng.shuffle([...pick(rng, [...halvings(4, 3), ...halvings(5, 4), ...halvings(6, 4)])]);
        const n = powers.length;
        const total = powers.reduce((x, y) => x + y, 0);
        const H = entropy(powers.map((k) => 2 ** -k));
        if (new Set(powers).size === 1) return null;
        return offered(
          `$X$ takes ${n} values, with chances ${chances(powers)}. What is $H(X)$, in bits?`,
          H,
          [total, lg(n), total / n, H + 0.25, H - 0.25, H + 0.5].map((x) => Number(opt(x, 3))),
          {
            explanation: `The surprises are ${listed(powers)}. Weighted by their chances they add to ${powers.map((k) => `${k}/${2 ** k}`).join(" + ")} = ${say(H)}.`,
            hints: ["Write down the surprise of each value.", "Weight each surprise by its chance, then add."],
            check: infopy(`ent(${pylist(powers.map(halfText))})`),
          },
          4,
        );
      }),
  }),
  quick({
    id: "info.entropy.two-groups",
    concept: "info.entropy",
    slot: "en-entropy",
    difficulty: 0.5,
    seconds: 65,
    make: (rng) =>
      retry(() => {
        const [a, b] = [rng.int(0, 5), rng.int(1, 6)];
        if (a >= b) return null;
        const words = pick(rng, ["a number", "a word", "a key", "a colour"]);
        const H = 1 + (a + b) / 2;
        return offered(
          `Half the time a program picks ${words} from a list of ${2 ** b}, each equally likely. The other half it ${a === 0 ? "gives the same one, which is not on the list" : `picks from another list of ${2 ** a}, each equally likely, with nothing on both`}. What is the entropy of what it picks, in bits?`,
          H,
          [(a + b) / 2, a + b, 1 + a + b, Number(opt(lg(2 ** a + 2 ** b), 3)), b, H + 1],
          {
            explanation: `Anything on the longer list has chance 1/${2 ** (b + 1)}, a surprise of ${b + 1}, and ${a === 0 ? "the fixed one has chance 1/2, a surprise of 1" : `anything on the shorter one 1/${2 ** (a + 1)}, a surprise of ${a + 1}`}. Each happens half the time, so the average is (${b + 1} + ${a + 1})/2 = ${say(H)}.`,
            hints: ["What is the chance of one item on the longer list?", "Average the two surprises."],
            check: infopy(`ent([F(1, 2 ** ${b + 1})] * 2 ** ${b} + [F(1, 2 ** ${a + 1})] * 2 ** ${a})`),
          },
        );
      }),
  }),
  short({
    id: "info.entropy.missing-chance",
    concept: "info.entropy",
    slot: "en-entropy",
    seconds: 95,
    make: (rng) =>
      retry(() => {
        const powers = rng.shuffle([...pick(rng, [...halvings(4, 4), ...halvings(5, 5), ...halvings(6, 5)])]);
        if (new Set(powers).size === 1) return null;
        const [hidden, ...seen] = powers;
        const H = entropy(powers.map((k) => 2 ** -k));
        return typed(
          `$X$ takes ${powers.length} values. All but one have the chances ${chances(seen)}. What is $H(X)$, in bits?`,
          H,
          {
            explanation: `The chances add to 1, so the last one is ${halfText(hidden)}. Then H = ${[...seen, hidden].map((k) => `${k}/${2 ** k}`).join(" + ")} = ${say(H, 5)}.`,
            hints: ["What must the last chance be?", "Now weight each surprise by its chance and add."],
            check: infopy(`(lambda ps: ent(ps + [1 - sum(ps)]))(fr(${pylist(seen.map(halfText))}))`),
          },
          5,
        );
      }),
  }),
];

export const generators = generated(templates);
