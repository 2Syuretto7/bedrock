import "server-only";
import { mistakes } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { countDice, diceEvent, pyDice } from "@/content/dice";
import { plainFraction, texFraction, commas } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const F = "__import__('fractions').Fraction";
const COMBS = "__import__('itertools').combinations";
const PRODUCT = "__import__('itertools').product";
const AS_FRACTION = "Give it as a fraction.";

const choose = (n: number, k: number): number => {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
};

const COLOURS = ["red", "blue", "green"] as const;

/** P(A), P(B) and P(A and B) in hundredths, with P(A or B) at most 0.95. */
function chances(rng: Rng): [number, number, number] {
  for (;;) {
    const a = rng.int(4, 12) * 5;
    const b = rng.int(3, 10) * 5;
    const ab = rng.int(1, Math.min(a, b) / 5 - 1) * 5;
    if (a + b - ab <= 95) return [a, b, ab];
  }
}

/** Chances in hundredths, written as decimals. */
const dec = (hundredths: number) => String(hundredths / 100);

/** A power as superscript digits. */
const sup = (n: number) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");

/** Wrong answers that are still chances: fractions strictly between 0 and 1. */
const proper = (pairs: [number, number][]) =>
  pairs.filter(([p, q]) => p > 0 && p < q).map(([p, q]) => texFraction(p, q));

const templates: Generator[] = [
  // Equally likely outcomes.
  quick({
    id: "prob.equally-likely.dice",
    concept: "prob.equally-likely",
    slot: "ch-equal",
    seconds: 45,
    make(rng) {
      const e = diceEvent(rng);
      const n = countDice(e.holds);
      const item = expression(
        `Two fair dice are thrown. What is the probability that ${e.words}? ${AS_FRACTION}`,
        texFraction(n, 36),
        {
          explanation: `All 36 throws of two dice are equally likely, and in ${n} of them ${e.words}: ${n}/36${plainFraction(n, 36) === `${n}/36` ? "" : ` = ${plainFraction(n, 36)}`}.`,
          hints: ["Count throws of two dice, the first and second told apart, not totals."],
          check: pyDice(e.py),
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(n, 36),
          proper([
            [n, 36 - n],
            [36 - n, 36],
            [n + 1, 36],
            [n, 18],
            ...(e.words.includes("total") ? ([[1, 11]] as [number, number][]) : []),
          ]),
        ),
      };
    },
  }),
  quick({
    id: "prob.equally-likely.bag",
    concept: "prob.equally-likely",
    slot: "ch-equal",
    seconds: 35,
    make(rng) {
      const counts = COLOURS.map(() => rng.int(2, 9));
      const total = counts.reduce((x, y) => x + y, 0);
      const i = rng.int(0, 2);
      const not = rng.next() < 0.5;
      const n = not ? total - counts[i] : counts[i];
      const bag = COLOURS.map((c, j) => `${counts[j]} ${c}`)
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
      const letters = COLOURS.map((c, j) => `'${c[0]}' * ${counts[j]}`).join(" + ");
      const item = expression(
        `A bag holds ${bag} counters. One is taken out at random. What is the probability that it is ${not ? "not " : ""}${COLOURS[i]}? ${AS_FRACTION}`,
        texFraction(n, total),
        {
          explanation: `Each of the ${commas(total)} counters is equally likely, and ${n} of them are ${not ? "not " : ""}${COLOURS[i]}: ${n}/${commas(total)}${plainFraction(n, total) === `${n}/${commas(total)}` ? "" : ` = ${plainFraction(n, total)}`}.`,
          hints: ["How many counters are there in all?"],
          check: `${F}(len([c for c in ${letters} if c ${not ? "!=" : "=="} '${COLOURS[i][0]}']), ${total})`,
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(n, total),
          proper([
            [n, total - n],
            [total - n, total],
            [1, 3],
            [not ? 2 : 1, 3],
            [n + 1, total],
          ]),
        ),
      };
    },
  }),
  short({
    id: "prob.equally-likely.draw-two",
    concept: "prob.equally-likely",
    slot: "ch-count",
    seconds: 90,
    make(rng) {
      const r = rng.int(3, 8);
      const b = rng.int(3, 8);
      const n = r + b;
      const pairs = choose(n, 2);
      const kind = rng.pick(["both red", "one of each", "same colour"] as const);
      const good = kind === "both red" ? choose(r, 2) : kind === "one of each" ? r * b : choose(r, 2) + choose(b, 2);
      const cond =
        kind === "both red"
          ? `all(x < ${r} for x in c)`
          : kind === "one of each"
            ? `(c[0] < ${r}) != (c[1] < ${r})`
            : `(c[0] < ${r}) == (c[1] < ${r})`;
      const how =
        kind === "both red"
          ? `C(${r}, 2) = ${good} are both red`
          : kind === "one of each"
            ? `${r} × ${b} = ${good} have one of each, a red and a blue`
            : `C(${r}, 2) + C(${b}, 2) = ${choose(r, 2)} + ${choose(b, 2)} = ${good} are the same colour`;
      return expression(
        `A box holds ${r} red pens and ${b} blue pens. Two are taken out at random. What is the probability that ${kind === "both red" ? "both are red" : kind === "one of each" ? "one is red and one is blue" : "both are the same colour"}? ${AS_FRACTION}`,
        texFraction(good, pairs),
        {
          explanation: `Every pair of the ${n} pens is equally likely: C(${n}, 2) = ${pairs} pairs. Of those, ${how}. So ${good}/${pairs}${plainFraction(good, pairs) === `${good}/${pairs}` ? "" : ` = ${plainFraction(good, pairs)}`}.`,
          hints: ["Count pairs of pens, with no order, both above and below the line."],
          check: `${F}(len([c for c in ${COMBS}(range(${n}), 2) if ${cond}]), ${pairs})`,
          form: "number",
        },
      );
    },
  }),
  short({
    id: "prob.equally-likely.at-least-one",
    concept: "prob.equally-likely",
    slot: "ch-not",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["die", "die", "spinner", "coin"] as const);
      const k = kind === "coin" ? rng.int(2, 6) : rng.int(2, 4);
      let sides: number;
      let miss: number;
      let what: string;
      let faces: string;
      let hit: string;
      if (kind === "coin") {
        [sides, miss, faces, hit] = [2, 1, "'HT'", "'H' in t"];
        what = `A fair coin is tossed ${k} times. What is the probability of at least one head?`;
      } else if (kind === "spinner") {
        sides = rng.int(3, 8);
        miss = sides - 1;
        [faces, hit] = [`range(1, ${sides + 1})`, "1 in t"];
        what = `A fair spinner has ${sides} equal sections, numbered 1 to ${sides}. It is spun ${k} times. What is the probability that it lands on 1 at least once?`;
      } else {
        const [words, misses, test] = rng.pick([
          ["a six", 5, "6 in t"],
          ["an even number", 3, "any(x % 2 == 0 for x in t)"],
          ["a 1 or a 2", 4, "any(x <= 2 for x in t)"],
          ["a number greater than 3", 3, "any(x > 3 for x in t)"],
          ["a number greater than 4", 4, "any(x > 4 for x in t)"],
          ["a 1 or a 4", 4, "any(x in (1, 4) for x in t)"],
        ] as const);
        [sides, miss, faces, hit] = [6, misses, "range(1, 7)", test];
        what = `A fair die is thrown ${k} times. What is the probability of ${words} at least once?`;
      }
      const all = sides ** k;
      const none = miss ** k;
      return expression(`${what} ${AS_FRACTION}`, texFraction(all - none, all), {
        explanation: `There are ${sides}${sup(k)} = ${commas(all)} equally likely results, and ${miss}${sup(k)} = ${commas(none)} of them have none. So 1 − ${commas(none)}/${commas(all)} = ${plainFraction(all - none, all)}.`,
        hints: ["Count the results with none at all.", "Not none means at least one."],
        check: `${F}(len([t for t in ${PRODUCT}(${faces}, repeat=${k}) if ${hit}]), ${all})`,
        form: "number",
      });
    },
  }),

  // Either or both.
  quick({
    id: "prob.union.numbers",
    concept: "prob.union",
    slot: "ch-union",
    seconds: 50,
    make(rng) {
      const [a, b] = rng.pick([
        [2, 3],
        [2, 5],
        [3, 4],
        [3, 5],
        [4, 6],
        [2, 7],
        [3, 7],
        [4, 5],
      ] as const);
      const N = rng.int(12, 40);
      const nums = Array.from({ length: N }, (_, i) => i + 1);
      const nA = nums.filter((x) => x % a === 0).length;
      const nB = nums.filter((x) => x % b === 0).length;
      const both = nums.filter((x) => x % a === 0 && x % b === 0).length;
      const either = nA + nB - both;
      const item = expression(
        `A whole number from 1 to ${N} is chosen at random. What is the probability that it is a multiple of ${a} or a multiple of ${b}? ${AS_FRACTION}`,
        texFraction(either, N),
        {
          explanation: `${nA} are multiples of ${a} and ${nB} are multiples of ${b}, and ${both} ${both === 1 ? "is" : "are"} both: (${nA} + ${nB} − ${both})/${N} = ${plainFraction(either, N)}.`,
          hints: ["Which numbers are on both lists?"],
          check: `${F}(len([x for x in range(1, ${N + 1}) if x % ${a} == 0 or x % ${b} == 0]), ${N})`,
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(either, N),
          [texFraction(nA + nB, N), texFraction(both, N), texFraction(nA, N), texFraction(N - either, N)].filter(
            (w) => w !== "0" && w !== "1" && /^\\frac/.test(w),
          ),
        ),
      };
    },
  }),
  quick({
    id: "prob.union.rule",
    concept: "prob.union",
    slot: "ch-union",
    seconds: 30,
    make(rng) {
      const [a, b, ab] = chances(rng);
      const value = a + b - ab;
      const item = number(
        `P(A) = ${dec(a)}, P(B) = ${dec(b)} and P(A and B) = ${dec(ab)}. What is P(A or B)?`,
        value / 100,
        {
          explanation: `P(A or B) = P(A) + P(B) − P(A and B) = ${dec(a)} + ${dec(b)} − ${dec(ab)} = ${dec(value)}.`,
          hints: ["Adding P(A) and P(B) counts the overlap twice."],
          check: `(${a} + ${b} - ${ab}) / 100`,
        },
      );
      return {
        ...item,
        wrong: mistakes(dec(value), [dec(a + b), dec(a + b + ab), dec(a + b - 2 * ab), dec(100 - value)]),
      };
    },
  }),
  short({
    id: "prob.union.solve",
    concept: "prob.union",
    slot: "ch-union",
    seconds: 60,
    make(rng) {
      const [a, b, ab] = chances(rng);
      const or = a + b - ab;
      const kind = rng.pick(["both", "b", "neither"] as const);
      if (kind === "both")
        return number(`P(A) = ${dec(a)}, P(B) = ${dec(b)} and P(A or B) = ${dec(or)}. What is P(A and B)?`, ab / 100, {
          explanation: `From P(A or B) = P(A) + P(B) − P(A and B): ${dec(or)} = ${dec(a)} + ${dec(b)} − P(A and B), so P(A and B) = ${dec(a + b)} − ${dec(or)} = ${dec(ab)}.`,
          hints: ["Put what you know into the rule for A or B, and solve for what you do not."],
          check: `(${a} + ${b} - ${or}) / 100`,
        });
      if (kind === "b")
        return number(`P(A) = ${dec(a)}, P(A and B) = ${dec(ab)} and P(A or B) = ${dec(or)}. What is P(B)?`, b / 100, {
          explanation: `From P(A or B) = P(A) + P(B) − P(A and B): ${dec(or)} = ${dec(a)} + P(B) − ${dec(ab)}, so P(B) = ${dec(or)} − ${dec(a)} + ${dec(ab)} = ${dec(b)}.`,
          hints: ["Put what you know into the rule for A or B, and solve for P(B)."],
          check: `(${or} - ${a} + ${ab}) / 100`,
        });
      return number(
        `P(A) = ${dec(a)}, P(B) = ${dec(b)} and P(A and B) = ${dec(ab)}. What is the probability that neither A nor B happens?`,
        (100 - or) / 100,
        {
          explanation: `P(A or B) = ${dec(a)} + ${dec(b)} − ${dec(ab)} = ${dec(or)}, and neither is the opposite of at least one: 1 − ${dec(or)} = ${dec(100 - or)}.`,
          hints: ["First find the chance that at least one happens.", "Neither is its opposite."],
          check: `1 - (${a} + ${b} - ${ab}) / 100`,
        },
      );
    },
  }),
  short({
    id: "prob.union.dice",
    concept: "prob.union",
    slot: "ch-union",
    seconds: 90,
    make(rng) {
      const e = diceEvent(rng);
      let f = diceEvent(rng);
      while (f.words === e.words) f = diceEvent(rng);
      const nE = countDice(e.holds);
      const nF = countDice(f.holds);
      const both = countDice((a, b) => e.holds(a, b) && f.holds(a, b));
      const either = nE + nF - both;
      return expression(
        `Two fair dice are thrown. What is the probability that ${e.words}, or ${f.words}, or both? ${AS_FRACTION}`,
        texFraction(either, 36),
        {
          explanation: `Of the 36 equally likely throws, ${nE} are in the first event and ${nF} in the second, and ${both} ${both === 1 ? "is" : "are"} in both: (${nE} + ${nF} − ${both})/36 = ${plainFraction(either, 36)}.`,
          hints: [
            "Count each event's throws, then the throws in both.",
            "Adding the two counts counts the overlap twice.",
          ],
          check: pyDice(`(${e.py}) or (${f.py})`),
          form: "number",
        },
      );
    },
  }),
];

/** Fresh questions for Chance, made from a seed. */
export const generators = generated(templates);
