import "server-only";
import { mistakes } from "@/content/algebra";
import { expression, number, quick, short } from "@/content/make";
import { plainFraction, texFraction } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const PRODUCT = "__import__('itertools').product";
const AS_FRACTION = "Give it as a fraction.";

const choose = (n: number, k: number): number => {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c;
};

/** A power as superscript digits. */
const sup = (n: number) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
const frac = (p: number, q: number) => plainFraction(p, q);
/** A decimal worked out exactly, then written without the float's noise. */
const clean = (x: number) => String(Math.round(x * 1e9) / 1e9);
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Fair experiments for a whole run of trials: what is done, a success, its chance as a fraction, and how Python sees one go. */
const FAIR: {
  done: string;
  goes: string;
  success: string;
  one: string;
  successes: string;
  hits: number;
  outcomes: number;
  faces: string;
  hit: string;
}[] = [
  {
    done: "a fair die is thrown",
    goes: "throws",
    success: "a six",
    one: "six",
    successes: "sixes",
    hits: 1,
    outcomes: 6,
    faces: "range(1, 7)",
    hit: "x == 6",
  },
  {
    done: "a fair die is thrown",
    goes: "throws",
    success: "a 1 or a 2",
    one: "throw showing a 1 or a 2",
    successes: "throws showing a 1 or a 2",
    hits: 2,
    outcomes: 6,
    faces: "range(1, 7)",
    hit: "x <= 2",
  },
  {
    done: "a fair spinner with 4 equal sections, one of them red, is spun",
    goes: "spins",
    success: "red",
    one: "red",
    successes: "reds",
    hits: 1,
    outcomes: 4,
    faces: "range(4)",
    hit: "x == 0",
  },
  {
    done: "a fair spinner with 5 equal sections, two of them blue, is spun",
    goes: "spins",
    success: "blue",
    one: "blue",
    successes: "blues",
    hits: 2,
    outcomes: 5,
    faces: "range(5)",
    hit: "x < 2",
  },
  {
    done: "a fair coin is tossed",
    goes: "tosses",
    success: "a head",
    one: "head",
    successes: "heads",
    hits: 1,
    outcomes: 2,
    faces: "'HT'",
    hit: "x == 'H'",
  },
];

/** Things that happen with a chance in tenths, each time independently: what happens, the run of n, all of them, and none. */
const HABITS: { lead: string; run: (n: number) => string; all: string; none: string }[] = [
  {
    lead: "A bus is late on any one day with probability",
    run: (n) => `Think of ${n} days`,
    all: "the bus is late on every one of them",
    none: "the bus is never late",
  },
  {
    lead: "Each seed in a packet grows with probability",
    run: (n) => `${n} seeds are planted`,
    all: "every one of them grows",
    none: "none of them grows",
  },
  {
    lead: "An archer hits the centre with each arrow with probability",
    run: (n) => `The archer shoots ${n} arrows`,
    all: "every arrow hits the centre",
    none: "no arrow hits the centre",
  },
  {
    lead: "A light bulb lasts a year with probability",
    run: (n) => `${n} bulbs are fitted`,
    all: "every one of them lasts a year",
    none: "none of them lasts a year",
  },
];

const templates: Generator[] = [
  // Exactly k successes.
  quick({
    id: "prob.binomial-trials.exactly",
    concept: "prob.binomial-trials",
    slot: "bt-exactly",
    seconds: 60,
    make(rng) {
      for (;;) {
        const t = rng.pick(FAIR);
        const n = rng.int(3, t.outcomes === 2 ? 8 : 5);
        const k = rng.int(1, n - 1);
        const miss = t.outcomes - t.hits;
        const ways = choose(n, k);
        const one = t.hits ** k * miss ** (n - k);
        const bottom = t.outcomes ** n;
        const right = texFraction(ways * one, bottom);
        const wrong = mistakes(right, [
          texFraction(one, bottom),
          texFraction(t.hits ** k, t.outcomes ** k),
          texFraction(ways * t.hits ** k, t.outcomes ** k),
          texFraction(k, n),
        ]);
        if (wrong.length < 3) continue;
        const item = expression(
          `${capital(t.done)} ${n} times. What is the probability of exactly ${k} ${k === 1 ? t.one : t.successes}? ${AS_FRACTION}`,
          right,
          {
            explanation: `One order of ${k} ${k === 1 ? "success" : "successes"} and ${n - k} ${n - k === 1 ? "failure" : "failures"} has chance (${frac(t.hits, t.outcomes)})${sup(k)} × (${frac(miss, t.outcomes)})${sup(n - k)} = ${frac(one, bottom)}, and there are C(${n}, ${k}) = ${ways} orders: ${ways} × ${frac(one, bottom)} = ${frac(ways * one, bottom)}.`,
            hints: ["What is the chance of one particular order?", "How many orders are there?"],
            check: `${F}(len([t for t in ${PRODUCT}(${t.faces}, repeat=${n}) if sum(1 for x in t if ${t.hit}) == ${k}]), ${bottom})`,
            form: "number",
          },
        );
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "prob.binomial-trials.ends",
    concept: "prob.binomial-trials",
    slot: "bt-exactly",
    seconds: 40,
    make(rng) {
      const h = rng.pick(HABITS);
      const p = rng.int(1, 9);
      const n = rng.int(2, 4);
      const every = rng.next() < 0.5;
      const per = every ? p / 10 : 1 - p / 10;
      const value = Number(clean(per ** n));
      const item = number(
        `${h.lead} ${p / 10}, each time independently. ${h.run(n)}. What is the probability that ${every ? h.all : h.none}?`,
        value,
        {
          explanation: every
            ? `Each time the chance is ${p / 10}, independently, so all ${n}: ${p / 10}${sup(n)} = ${clean(per ** n)}.`
            : `Each time the chance that it does not happen is 1 − ${p / 10} = ${clean(per)}, independently, so none of the ${n}: ${clean(per)}${sup(n)} = ${clean(per ** n)}.`,
          hints: [every ? "Multiply the chances, one for each." : "What is the chance that it does not happen, once?"],
          check: `round(${every ? `${p} / 10` : `1 - ${p} / 10`}, 10) ** ${n}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(clean(per ** n), [
          clean(1 - per ** n),
          clean((1 - per) ** n),
          clean(per),
          clean(per * n <= 1 ? per * n : per ** (n + 1)),
        ]),
      };
    },
  }),
  short({
    id: "prob.binomial-trials.cumulative",
    concept: "prob.binomial-trials",
    slot: "bt-cumulative",
    seconds: 120,
    make(rng) {
      const t = rng.pick(FAIR);
      const n = rng.int(3, t.outcomes === 2 ? 8 : 4);
      const kind = rng.pick(["at most", "at least"] as const);
      const k = kind === "at least" ? rng.int(1, n - 1) : rng.int(1, n - 2 || 1);
      const miss = t.outcomes - t.hits;
      const bottom = t.outcomes ** n;
      const counts = Array.from({ length: n + 1 }, (_, j) => choose(n, j) * t.hits ** j * miss ** (n - j));
      const inRange = (j: number) => (kind === "at most" ? j <= k : j >= k);
      const top = counts.filter((_, j) => inRange(j)).reduce((a, b) => a + b, 0);
      const fewer = kind === "at least" && k === 1;
      const terms = counts
        .map((c, j) => [c, j] as const)
        .filter(([, j]) => inRange(j))
        .map(([c]) => frac(c, bottom));
      return expression(
        `${capital(t.done)} ${n} times. What is the probability of ${kind} ${k} ${k === 1 ? t.one : t.successes}? ${AS_FRACTION}`,
        texFraction(top, bottom),
        {
          explanation: fewer
            ? `At least one is everything except none. None has chance (${frac(miss, t.outcomes)})${sup(n)} = ${frac(miss ** n, bottom)}, so at least one has 1 − ${frac(miss ** n, bottom)} = ${frac(top, bottom)}.`
            : `Add the chances of exactly ${kind === "at most" ? `0, 1, … ${k}` : `${k}, … ${n}`}, each C(n, j) pʲ(1 − p)ⁿ⁻ʲ with n = ${n} and p = ${frac(t.hits, t.outcomes)}: ${terms.join(" + ")} = ${frac(top, bottom)}.`,
          hints: [
            kind === "at most"
              ? `At most ${k} means 0, 1, … or ${k}.`
              : `At least ${k} means ${k}, ${k + 1}, … or ${n}.`,
            "Would it be quicker to work out the counts that are left out, and take them from 1?",
          ],
          check: `${F}(len([t for t in ${PRODUCT}(${t.faces}, repeat=${n}) if sum(1 for x in t if ${t.hit}) ${kind === "at most" ? "<=" : ">="} ${k}]), ${bottom})`,
          form: "number",
        },
      );
    },
  }),

  // Expected value.
  quick({
    id: "prob.expected-value.table",
    concept: "prob.expected-value",
    slot: "ev-mean",
    seconds: 45,
    make(rng) {
      for (;;) {
        const values = [rng.int(0, 3), rng.int(4, 6), rng.int(7, 12)];
        const a = rng.int(1, 6);
        const b = rng.int(1, 8 - a);
        const c = 10 - a - b;
        const tenths = [a, b, c];
        const e = values.reduce((s, v, i) => s + v * tenths[i], 0) / 10;
        const plain = values.reduce((s, v) => s + v, 0) / 3;
        if (Math.abs(plain - e) < 0.05) continue;
        const item = number(
          `A game pays ₹${values[0]} with probability ${a / 10}, ₹${values[1]} with probability ${b / 10} and ₹${values[2]} with probability ${c / 10}. What is the expected payout, in rupees?`,
          Number(clean(e)),
          {
            explanation: `Weight each payout by its chance and add: ${values.map((v, i) => `${v} × ${tenths[i] / 10}`).join(" + ")} = ${clean(e)}.`,
            hints: ["Multiply each payout by its chance, then add."],
            check: `round(${values.map((v, i) => `${v} * ${tenths[i]}`).join(" + ")}, 10) / 10`,
          },
        );
        const wrong = mistakes(clean(e), [
          clean(Math.round(plain * 100) / 100),
          clean(values.reduce((s, v) => s + v, 0)),
          clean(values[2] * (c / 10)),
          clean(e + 1),
        ]);
        return { ...item, wrong };
      }
    },
  }),
  quick({
    id: "prob.expected-value.game",
    concept: "prob.expected-value",
    slot: "ev-mean",
    seconds: 45,
    make(rng) {
      const t = rng.pick(FAIR);
      const prize = t.outcomes * rng.int(2, 8) * 5;
      const stake = rng.int(1, 12) * 5;
      const expected = (prize * t.hits) / t.outcomes;
      const gain = expected - stake;
      const item = number(
        `You pay ₹${stake} to play a game in which ${t.done} once, and you win ₹${prize} on ${t.success}, and nothing otherwise. What is your expected gain per game, in rupees, after paying?`,
        gain,
        {
          explanation: `The expected prize is ${prize} × ${frac(t.hits, t.outcomes)} = ${expected} rupees, and every game costs ${stake}, so the expected gain is ${expected} − ${stake} = ${gain < 0 ? `−${-gain}` : gain}.`,
          hints: ["Find the expected prize first, then take off the stake."],
          check: `int(${F}(${prize} * ${t.hits}, ${t.outcomes}) - ${stake})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(gain), [
          String(expected),
          String(prize - stake),
          String(-stake),
          String(gain + stake / 5),
        ]),
      };
    },
  }),
  short({
    id: "prob.expected-value.fair",
    concept: "prob.expected-value",
    slot: "ev-mean",
    seconds: 90,
    make(rng) {
      for (;;) {
        const red = rng.int(1, 6);
        const blue = rng.int(1, 6);
        const green = rng.int(0, 4);
        const [x, y, z] = [rng.int(2, 20) * 5, rng.int(0, 6) * 5, rng.int(1, 10) * 5];
        if (x === y || (green > 0 && (z === x || z === y))) continue;
        const total = red + blue + green;
        const top = red * x + blue * y + green * z;
        const balls = `${red} red, ${blue} blue${green ? ` and ${green} green` : ""} balls`;
        const pays = `₹${x} for red, ${y ? `₹${y}` : "nothing"} for blue${green ? ` and ₹${z} for green` : ""}`;
        return expression(
          `A bag holds ${balls}. One is taken at random, and the game pays ${pays}. What stake, in rupees, makes the game fair? ${AS_FRACTION}`,
          texFraction(top, total),
          {
            explanation: `A game is fair when the stake equals the expected payout: ${x} × ${frac(red, total)} + ${y} × ${frac(blue, total)}${green ? ` + ${z} × ${frac(green, total)}` : ""} = ${frac(top, total)}.`,
            hints: ["Fair means the expected gain, payout less stake, is 0.", `There are ${total} balls in all.`],
            check: `${F}(${red} * ${x} + ${blue} * ${y} + ${green} * ${z}, ${total})`,
            form: "number",
          },
        );
      }
    },
  }),
];

/** Fresh questions for Repeated trials and expected value, made from a seed. */
export const generators = generated(templates);
