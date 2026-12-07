import "server-only";
import { mistakes } from "@/content/algebra";
import { countDice, diceEvent, pyDice } from "@/content/dice";
import { expression, number, quick, short } from "@/content/make";
import { plainFraction, texFraction } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const PERMS = "__import__('itertools').permutations";
const PRODUCT = "__import__('itertools').product";
const AS_FRACTION = "Give it as a fraction.";

/** Simple experiments, each with one event: what is done, the event, how many outcomes, and how many are in the event. */
const TRIALS: {
  done: string;
  thing: string;
  event: string;
  no: string;
  first: string;
  outcomes: number;
  hits: number;
  faces: string;
  hit: string;
}[] = [
  {
    done: "a fair coin is tossed",
    thing: "the coin",
    event: "a head",
    no: "no head at all",
    first: "head",
    outcomes: 2,
    hits: 1,
    faces: "'HT'",
    hit: "x == 'H'",
  },
  {
    done: "a fair die is thrown",
    thing: "the die",
    event: "a 6",
    no: "no 6 at all",
    first: "6",
    outcomes: 6,
    hits: 1,
    faces: "range(1, 7)",
    hit: "x == 6",
  },
  {
    done: "a fair die is thrown",
    thing: "the die",
    event: "an even number",
    no: "no even number at all",
    first: "even number",
    outcomes: 6,
    hits: 3,
    faces: "range(1, 7)",
    hit: "x % 2 == 0",
  },
  {
    done: "a fair die is thrown",
    thing: "the die",
    event: "a 1 or a 2",
    no: "no 1 and no 2 at all",
    first: "1 or 2",
    outcomes: 6,
    hits: 2,
    faces: "range(1, 7)",
    hit: "x <= 2",
  },
  {
    done: "a fair spinner with 4 equal sections, numbered 1 to 4, is spun",
    thing: "the spinner with 4 sections",
    event: "a 4",
    no: "no 4 at all",
    first: "4",
    outcomes: 4,
    hits: 1,
    faces: "range(1, 5)",
    hit: "x == 4",
  },
  {
    done: "a fair spinner with 5 equal sections, numbered 1 to 5, is spun",
    thing: "the spinner with 5 sections",
    event: "an odd number",
    no: "no odd number at all",
    first: "odd number",
    outcomes: 5,
    hits: 3,
    faces: "range(1, 6)",
    hit: "x % 2 == 1",
  },
  {
    done: "a card is drawn from a pack of 52",
    thing: "the card",
    event: "a heart",
    no: "no heart at all",
    first: "heart",
    outcomes: 4,
    hits: 1,
    faces: "range(4)",
    hit: "x == 0",
  },
  {
    done: "a card is drawn from a pack of 52",
    thing: "the card",
    event: "a picture card, a jack, queen or king",
    no: "no picture card at all",
    first: "picture card",
    outcomes: 13,
    hits: 3,
    faces: "range(13)",
    hit: "x >= 10",
  },
];

/** Chances in tenths and hundredths, written as decimals. */
const dec = (hundredths: number) => String(hundredths / 100);
/** A power as superscript digits. */
const sup = (n: number) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
const frac = (p: number, q: number) => plainFraction(p, q);
const unlessSame = (p: number, q: number) => (frac(p, q) === `${p}/${q}` ? "" : ` = ${frac(p, q)}`);

/** Wrong answers that are still chances: fractions strictly between 0 and 1. */
const proper = (pairs: [number, number][]) =>
  pairs.filter(([p, q]) => p > 0 && p < q).map(([p, q]) => texFraction(p, q));

const templates: Generator[] = [
  // Conditional probability.
  quick({
    id: "prob.conditional.dice",
    concept: "prob.conditional",
    slot: "cd-given",
    seconds: 50,
    make(rng) {
      for (;;) {
        const given = diceEvent(rng);
        const event = diceEvent(rng);
        if (given.words === event.words) continue;
        const nB = countDice(given.holds);
        const nA = countDice(event.holds);
        const both = countDice((a, b) => given.holds(a, b) && event.holds(a, b));
        if (both === 0 || both === nB) continue;
        const item = expression(
          `Two fair dice are thrown, and you are told that ${given.words}. What is the probability that ${event.words}? ${AS_FRACTION}`,
          texFraction(both, nB),
          {
            explanation: `Only the ${nB} throws in which ${given.words} are left, all equally likely, and in ${both} of them ${event.words}: ${both}/${nB}${unlessSame(both, nB)}.`,
            hints: ["Which throws are still possible once you know that?"],
            check: `${pyDice(`(${given.py}) and (${event.py})`)} / ${pyDice(given.py)}`,
            form: "number",
          },
        );
        return {
          ...item,
          wrong: mistakes(texFraction(both, nB), [
            texFraction(both, 36),
            texFraction(nA, 36),
            texFraction(both, nA),
            texFraction(both, nB + 1),
          ]),
        };
      }
    },
  }),
  quick({
    id: "prob.conditional.draws",
    concept: "prob.conditional",
    slot: "cd-multiply",
    seconds: 45,
    make(rng) {
      const r = rng.int(2, 8);
      const b = rng.int(2, 8);
      const n = r + b;
      const kind = rng.pick(["both red", "red then blue", "both blue"] as const);
      const [first, second] = kind === "both red" ? [r, r - 1] : kind === "red then blue" ? [r, b] : [b, b - 1];
      const top = first * second;
      const bottom = n * (n - 1);
      const cond =
        kind === "both red"
          ? `p[0] < ${r} and p[1] < ${r}`
          : kind === "red then blue"
            ? `p[0] < ${r} and p[1] >= ${r}`
            : `p[0] >= ${r} and p[1] >= ${r}`;
      const item = expression(
        `A bag holds ${r} red balls and ${b} blue balls. Two are taken out, one after the other, without the first being put back. What is the probability that ${kind === "both red" ? "both are red" : kind === "red then blue" ? "the first is red and the second blue" : "both are blue"}? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: `By the multiplication rule: the first with ${first}/${n}, and then, with one ball gone, the second with ${second}/${n - 1}. ${first}/${n} × ${second}/${n - 1} = ${top}/${bottom}${unlessSame(top, bottom)}.`,
          hints: ["After the first ball is taken, how many balls of each colour are left?"],
          check: `${F}(len([p for p in ${PERMS}(range(${n}), 2) if ${cond}]), ${bottom})`,
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(top, bottom),
          proper([
            [first * (kind === "red then blue" ? b : first), n * n],
            [first * second, n * n],
            [first + second, 2 * n - 1],
            [2 * top, bottom],
          ]),
        ),
      };
    },
  }),
  short({
    id: "prob.conditional.tree",
    concept: "prob.conditional",
    slot: "cd-multiply",
    seconds: 120,
    make(rng) {
      const x = rng.int(2, 8) * 10;
      const p = rng.int(1, 9);
      let q = rng.int(1, 9);
      while (q === p) q = rng.int(1, 9);
      const y = 100 - x;
      const [one, two, made, bad] = rng.pick([
        ["Machine X makes", "machine Y", "a factory's bolts", "faulty"],
        ["Farm X grows", "farm Y", "the mangoes a shop sells", "bruised"],
        ["Supplier X supplies", "supplier Y", "a shop's chips", "faulty"],
      ] as const);
      const faultyX = x * p;
      const faultyY = y * q;
      const total = faultyX + faultyY;
      const turned = rng.next() < 0.5;
      const prompt = `${one} ${x}% of ${made} and ${two} the rest. ${p}% of those from X are ${bad}, and ${q}% of those from Y.`;
      if (!turned)
        return number(`${prompt} One is picked at random. What is the probability that it is ${bad}?`, total / 10000, {
          explanation: `Multiply along each branch and add the ${bad} ends: ${dec(x)} × ${dec(p)} + ${dec(y)} × ${dec(q)} = ${faultyX / 10000} + ${faultyY / 10000} = ${total / 10000}.`,
          hints: [
            "Draw a branch for X and one for Y, then a branch for each outcome from each.",
            `The other ${y}% come from Y.`,
          ],
          check: `${x} / 100 * ${p} / 100 + ${y} / 100 * ${q} / 100`,
        });
      return expression(
        `${prompt} One is picked at random and is ${bad}. What is the probability that it came from X? ${AS_FRACTION}`,
        texFraction(faultyX, total),
        {
          explanation: `P(from X and ${bad}) = ${dec(x)} × ${dec(p)} = ${faultyX / 10000}, and P(${bad}) = ${faultyX / 10000} + ${dec(y)} × ${dec(q)} = ${total / 10000}. Given ${bad}, ${faultyX / 10000} ÷ ${total / 10000} = ${frac(faultyX, total)}.`,
          hints: [
            `First find the chance that one is ${bad} at all, along both branches.`,
            "Then divide the X branch by that total.",
          ],
          check: `${F}(${x} * ${p}, 10000) / (${F}(${x} * ${p}, 10000) + ${F}(${y} * ${q}, 10000))`,
          form: "number",
        },
      );
    },
  }),
  short({
    id: "prob.conditional.test",
    concept: "prob.conditional",
    slot: "cd-multiply",
    seconds: 150,
    make(rng) {
      const n = rng.pick([20, 25, 50, 100, 200]);
      const s = rng.pick([80, 85, 90, 95, 98]);
      const f = rng.int(2, 10);
      const top = s;
      const bottom = s + (n - 1) * f;
      return expression(
        `1 person in ${n} has a condition. A test for it is positive for ${s}% of those who have it, and for ${f}% of those who do not. A person picked at random tests positive. What is the probability that they have the condition? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: `Out of ${100 * n} people, 100 have it and ${s} of them test positive; ${100 * (n - 1)} do not and ${(n - 1) * f} of them test positive. So given a positive test, ${s}/(${s} + ${(n - 1) * f}) = ${frac(top, bottom)}.`,
          hints: [
            "Work out the chance of a positive test along each branch: has it, and does not.",
            "Then divide the branch you want by the total chance of a positive test.",
          ],
          check: `${F}(1, ${n}) * ${F}(${s}, 100) / (${F}(1, ${n}) * ${F}(${s}, 100) + ${F}(${n - 1}, ${n}) * ${F}(${f}, 100))`,
          form: "number",
        },
      );
    },
  }),

  // Independence.
  quick({
    id: "prob.independence.both",
    concept: "prob.independence",
    slot: "cd-independent",
    seconds: 40,
    make(rng) {
      const one = rng.pick(TRIALS);
      let two = rng.pick(TRIALS);
      while (two.done === one.done && two.event === one.event) two = rng.pick(TRIALS);
      const top = one.hits * two.hits;
      const bottom = one.outcomes * two.outcomes;
      const same = one.done === two.done;
      const done = same
        ? one.done.includes("card")
          ? "A card is drawn from a pack of 52 and put back, and then a second card is drawn"
          : `${capital(one.done)} twice`
        : `${capital(one.done)}, and ${two.done}`;
      const item = expression(
        `${done}. What is the probability of ${one.event} ${same ? "the first time" : `on ${one.thing}`} and ${two.event} ${same ? "the second time" : `on ${two.thing}`}? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: `The two are independent, so multiply: ${frac(one.hits, one.outcomes)} × ${frac(two.hits, two.outcomes)} = ${frac(top, bottom)}.`,
          hints: ["Does the first result change the chances of the second?"],
          check: `${F}(len([1 for x, y in ${PRODUCT}(${one.faces}, ${two.faces}) if (${one.hit}) and (${two.hit.replace(/x/g, "y")})]), ${bottom})`,
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(top, bottom),
          proper([
            [one.hits * two.outcomes + two.hits * one.outcomes, bottom],
            [one.hits * two.outcomes + two.hits * one.outcomes - top, bottom],
            [top, one.outcomes + two.outcomes],
            [one.hits, one.outcomes * two.outcomes],
            [Math.min(one.hits, two.hits), Math.max(one.outcomes, two.outcomes) * 2],
          ]),
        ),
      };
    },
  }),
  quick({
    id: "prob.independence.repeat",
    concept: "prob.independence",
    slot: "cd-independent",
    seconds: 40,
    make(rng) {
      const t = rng.pick(TRIALS.filter((x) => !x.done.includes("card")));
      const k = rng.int(2, t.outcomes > 4 ? 3 : 5);
      const none = rng.next() < 0.5;
      const per = none ? t.outcomes - t.hits : t.hits;
      const top = per ** k;
      const bottom = t.outcomes ** k;
      const item = expression(
        `${capital(t.done)} ${k} times. What is the probability of ${none ? t.no : `${t.event} every time`}? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: `Each time the chance is ${frac(per, t.outcomes)}, and the ${k} times are independent: (${frac(per, t.outcomes)})${sup(k)} = ${frac(top, bottom)}.`,
          hints: ["What is the chance on one go? The goes are independent."],
          check: `${F}(len([t for t in ${PRODUCT}(${t.faces}, repeat=${k}) if all(${none ? `not (${t.hit})` : t.hit} for x in t)]), ${bottom})`,
          form: "number",
        },
      );
      return {
        ...item,
        wrong: mistakes(
          texFraction(top, bottom),
          proper([
            [per, t.outcomes],
            [k * per, t.outcomes],
            [bottom - top, bottom],
            [per, t.outcomes * k],
          ]),
        ),
      };
    },
  }),
  short({
    id: "prob.independence.first",
    concept: "prob.independence",
    slot: "cd-independent",
    seconds: 75,
    make(rng) {
      const t = rng.pick(TRIALS.filter((x) => !x.done.includes("card")));
      const n = rng.int(2, 5);
      const miss = t.outcomes - t.hits;
      const top = miss ** (n - 1) * t.hits;
      const bottom = t.outcomes ** n;
      const [goes, many] = t.done.endsWith("tossed")
        ? ["toss", "tosses"]
        : t.done.endsWith("thrown")
          ? ["throw", "throws"]
          : ["spin", "spins"];
      return expression(
        `${capital(t.done)} again and again until it gives ${t.event}. What is the probability that the first ${t.first} comes on ${goes} ${n}? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: `${n - 1 === 1 ? `The first ${goes} must miss, with` : `The first ${n - 1} ${many} must miss, each with`} ${frac(miss, t.outcomes)}, and ${goes} ${n} must hit, with ${frac(t.hits, t.outcomes)}. They are independent: ${n - 1 === 1 ? frac(miss, t.outcomes) : `(${frac(miss, t.outcomes)})${sup(n - 1)}`} × ${frac(t.hits, t.outcomes)} = ${frac(top, bottom)}.`,
          hints: [`What must happen on the ${many} before it?`],
          check: `${F}(len([t for t in ${PRODUCT}(${t.faces}, repeat=${n}) if all(not (${t.hit}) for x in t[:-1]) and (${t.hit.replace(/x/g, "t[-1]")})]), ${bottom})`,
          form: "number",
        },
      );
    },
  }),
  short({
    id: "prob.independence.combine",
    concept: "prob.independence",
    slot: "cd-independent",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 9) * 10;
      const b = rng.int(1, 9) * 10;
      const ab = (a * b) / 100;
      const kind = rng.pick(["or", "neither", "only"] as const);
      const lead = `A and B are independent, with P(A) = ${dec(a)} and P(B) = ${dec(b)}.`;
      if (kind === "or")
        return number(`${lead} What is P(A or B)?`, (a + b - ab) / 100, {
          explanation: `P(A and B) = ${dec(a)} × ${dec(b)} = ${dec(ab)}, as they are independent. So P(A or B) = ${dec(a)} + ${dec(b)} − ${dec(ab)} = ${dec(a + b - ab)}.`,
          hints: ["Find P(A and B) first.", "Then use the rule for A or B."],
          check: `${a} / 100 + ${b} / 100 - ${a} / 100 * ${b} / 100`,
        });
      if (kind === "neither")
        return number(`${lead} What is the probability that neither happens?`, ((100 - a) * (100 - b)) / 10000, {
          explanation: `P(A and B) = ${dec(a)} × ${dec(b)} = ${dec(ab)}, as they are independent, so P(A or B) = ${dec(a)} + ${dec(b)} − ${dec(ab)} = ${dec(a + b - ab)}. Neither is the complement of A or B, so P(neither) = 1 − ${dec(a + b - ab)} = ${dec(100 - a - b + ab)}.`,
          hints: ["Find P(A or B) first.", "Neither is everything except A or B."],
          check: `(1 - ${a} / 100) * (1 - ${b} / 100)`,
        });
      return number(`${lead} What is the probability that A happens and B does not?`, (a * (100 - b)) / 10000, {
        explanation: `P(A and B) = ${dec(a)} × ${dec(b)} = ${dec(ab)}, as they are independent. A happens either with B or without it, never both, so P(A and not B) = P(A) − P(A and B) = ${dec(a)} − ${dec(ab)} = ${dec(a - ab)}.`,
        hints: ["Find P(A and B) first.", "A happens with B or without it, never both."],
        check: `${a} / 100 * (1 - ${b} / 100)`,
      });
    },
  }),
];

/** Fresh questions for Conditional chance, made from a seed. */
export const generators = generated(templates);
