import "server-only";
import { mistakes } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { plainFraction, texFraction } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const AS_FRACTION = "Give it as a fraction.";

/** Chances in hundredths, written as decimals. */
const dec = (hundredths: number) => String(hundredths / 100);
/** A decimal worked out exactly, then written without the float's noise. */
const clean = (x: number) => String(Math.round(x * 1e9) / 1e9);
const frac = (p: number, q: number) => plainFraction(p, q);

/** Two sources that split what a shop or factory has, and what can be wrong with one. */
const SOURCES = [
  ["Machine X makes", "machine Y", "a factory's bolts", "faulty", "bolt"],
  ["Farm X grows", "farm Y", "the mangoes a shop sells", "bruised", "mango"],
  ["Supplier X supplies", "supplier Y", "a shop's phone chargers", "faulty", "charger"],
  ["Printer X prints", "printer Y", "an office's pages", "smudged", "page"],
] as const;

/** Wrong answers that are still chances: fractions strictly between 0 and 1, or 1 itself. */
const chances = (pairs: [number, number][]) =>
  pairs.filter(([p, q]) => p > 0 && p <= q).map(([p, q]) => texFraction(p, q));

const templates: Generator[] = [
  // The law of total probability.
  quick({
    id: "prob.total-probability.tree",
    concept: "prob.total-probability",
    slot: "tp-cases",
    seconds: 45,
    make(rng) {
      const x = rng.int(2, 8) * 10;
      const p = rng.int(1, 9);
      let q = rng.int(1, 9);
      while (q === p) q = rng.int(1, 9);
      const y = 100 - x;
      const [one, two, made, bad, thing] = rng.pick(SOURCES);
      const total = x * p + y * q;
      const item = number(
        `${one} ${x}% of ${made} and ${two} the rest. ${p}% of those from X are ${bad}, and ${q}% of those from Y. A ${thing} is picked at random. What is the probability that it is ${bad}?`,
        total / 10000,
        {
          explanation: `X and Y split them, so add over the two, each weighted by its share: ${dec(p)} × ${dec(x)} + ${dec(q)} × ${dec(y)} = ${clean((x * p) / 10000)} + ${clean((y * q) / 10000)} = ${clean(total / 10000)}.`,
          hints: [`The other ${y}% come from Y.`, "Weight each source's rate by its share."],
          check: `round(${p} / 100 * ${x} / 100 + ${q} / 100 * ${y} / 100, 10)`,
        },
      );
      return {
        ...item,
        wrong: mistakes(clean(total / 10000), [
          clean((p + q) / 100),
          clean((p + q) / 200),
          clean((x * p) / 10000),
          clean((p * q) / 10000),
        ]),
      };
    },
  }),
  quick({
    id: "prob.total-probability.bags",
    concept: "prob.total-probability",
    slot: "tp-cases",
    seconds: 50,
    make(rng) {
      for (;;) {
        const [r1, b1, r2, b2] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
        const n1 = r1 + b1;
        const n2 = r2 + b2;
        if (n1 === n2 && r1 === r2) continue;
        const die = rng.next() < 0.5;
        const [w1, w2] = die ? [2, 4] : [1, 1];
        const top = w1 * r1 * n2 + w2 * r2 * n1;
        const bottom = (w1 + w2) * n1 * n2;
        const right = texFraction(top, bottom);
        const wrong = mistakes(
          right,
          chances([
            [r1 + r2, n1 + n2],
            [r1 * n2 + r2 * n1, n1 * n2],
            [r1, n1],
            [r2, n2],
          ]),
        );
        if (wrong.filter((w) => w !== "1").length < 3) continue;
        const choice = die
          ? "A fair die is thrown to choose a bag: a 1 or a 2 picks the first bag, and anything else the second"
          : "A fair coin is tossed to choose a bag: heads picks the first bag, and tails the second";
        const item = expression(
          `The first bag holds ${r1} red and ${b1} blue balls, and the second ${r2} red and ${b2} blue. ${choice}. A ball is taken at random from the chosen bag. What is the probability that it is red? ${AS_FRACTION}`,
          right,
          {
            explanation: `Add over the two bags, each weighted by its chance of being chosen: ${frac(r1, n1)} × ${frac(w1, w1 + w2)} + ${frac(r2, n2)} × ${frac(w2, w1 + w2)} = ${frac(top, bottom)}.`,
            hints: ["What is the chance of red from each bag?", "How likely is each bag to be chosen?"],
            check: `${F}(${w1}, ${w1 + w2}) * ${F}(${r1}, ${n1}) + ${F}(${w2}, ${w1 + w2}) * ${F}(${r2}, ${n2})`,
            form: "number",
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  short({
    id: "prob.total-probability.prior",
    concept: "prob.total-probability",
    slot: "tp-cases",
    seconds: 90,
    make(rng) {
      for (;;) {
        const hi = rng.int(4, 9) * 10;
        const lo = rng.int(1, hi / 10 - 2) * 10;
        const b = rng.int(1, 9) * 10;
        const a = hi * b + lo * (100 - b);
        if (a % 100 !== 0) continue;
        return number(
          `$P(A \\mid B) = ${dec(hi)}$, $P(A \\mid \\text{not } B) = ${dec(lo)}$ and $P(A) = ${clean(a / 10000)}$. What is $P(B)$?`,
          b / 100,
          {
            explanation: `By the law of total probability, ${clean(a / 10000)} = ${dec(hi)}b + ${dec(lo)}(1 − b), where b = P(B). So ${clean(a / 10000)} − ${dec(lo)} = ${clean((hi - lo) / 100)}b, and b = ${clean((a / 100 - lo) / 100)} ÷ ${clean((hi - lo) / 100)} = ${dec(b)}.`,
            hints: ["Call P(B) = b, so P(not B) = 1 − b.", "Write P(A) by adding over B and not B, and solve for b."],
            check: `round((${a} / 10000 - ${lo} / 100) / (${hi} / 100 - ${lo} / 100), 10)`,
          },
        );
      }
    },
  }),

  // Bayes' theorem.
  quick({
    id: "prob.bayes.tree",
    concept: "prob.bayes",
    slot: "by-reverse",
    seconds: 60,
    make(rng) {
      for (;;) {
        const x = rng.int(2, 8) * 10;
        const p = rng.int(1, 9);
        const q = rng.int(1, 9);
        if (q === p) continue;
        const y = 100 - x;
        const [one, two, made, bad, thing] = rng.pick(SOURCES);
        const fromX = x * p;
        const fromY = y * q;
        const right = texFraction(fromX, fromX + fromY);
        const wrong = mistakes(
          right,
          chances([
            [x, 100],
            [p, p + q],
            [fromY, fromX + fromY],
            [fromX, 10000],
          ]),
        );
        if (wrong.length < 3) continue;
        const item = expression(
          `${one} ${x}% of ${made} and ${two} the rest. ${p}% of those from X are ${bad}, and ${q}% of those from Y. A ${thing} picked at random is ${bad}. What is the probability that it came from X? ${AS_FRACTION}`,
          right,
          {
            explanation: `P(from X and ${bad}) = ${dec(p)} × ${dec(x)} = ${clean(fromX / 10000)}, and P(${bad}) = ${clean(fromX / 10000)} + ${dec(q)} × ${dec(y)} = ${clean((fromX + fromY) / 10000)}. By Bayes' theorem, ${clean(fromX / 10000)} ÷ ${clean((fromX + fromY) / 10000)} = ${frac(fromX, fromX + fromY)}.`,
            hints: [
              `First find the chance that a ${thing} is ${bad} at all, from either source.`,
              "Then take X's share of it.",
            ],
            check: `${F}(${x} * ${p}, 10000) / (${F}(${x} * ${p}, 10000) + ${F}(${y} * ${q}, 10000))`,
            form: "number",
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "prob.bayes.formula",
    concept: "prob.bayes",
    slot: "by-reverse",
    seconds: 40,
    make(rng) {
      for (;;) {
        const likely = rng.int(1, 19) * 5;
        const prior = rng.int(1, 19) * 5;
        const evidence = rng.int(1, 19) * 5;
        const top = likely * prior;
        if (top % evidence !== 0) continue;
        const post = top / evidence;
        if (post >= 100 || post === prior || post === likely) continue;
        // A without B can be no likelier than not B.
        if (evidence - top / 100 > 100 - prior) continue;
        const item = number(
          `$P(A \\mid B) = ${dec(likely)}$, $P(B) = ${dec(prior)}$ and $P(A) = ${dec(evidence)}$. What is $P(B \\mid A)$?`,
          post / 100,
          {
            explanation: `By Bayes' theorem, P(B | A) = P(A | B) × P(B) ÷ P(A) = ${dec(likely)} × ${dec(prior)} ÷ ${dec(evidence)} = ${clean(top / 10000)} ÷ ${dec(evidence)} = ${clean(post / 100)}.`,
            hints: ["Multiply the likelihood by the prior, then divide by the chance of the evidence."],
            check: `round(${likely} / 100 * ${prior} / 100 / (${evidence} / 100), 10)`,
          },
        );
        return {
          ...item,
          wrong: mistakes(
            clean(post / 100),
            [top / 10000, likely / 100, (likely * evidence) / prior / 100, (evidence * prior) / 10000]
              .filter((w) => w > 0 && w < 1)
              .map(clean),
          ),
        };
      }
    },
  }),
  short({
    id: "prob.bayes.test",
    concept: "prob.bayes",
    slot: "by-base",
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
];

/** Fresh questions for Reversing a condition: Bayes' theorem, made from a seed. */
export const generators = generated(templates);
