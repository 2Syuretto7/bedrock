import "server-only";
import { mistakes } from "@/content/algebra";
import { expression, linear, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const FRACTION = "__import__('fractions').Fraction";
const show = (x: number) => (x < 0 ? `−${-x}` : String(x));
/** Wrong options a learner could write down: no float tails such as 3.3333333333333335. */
const tidy = (xs: number[]) => xs.map(String).filter((w) => !/\.\d{4,}/.test(w));
/** + 3/n or − 3/n, for an explanation. */
const overN = (k: number) => `${k < 0 ? "−" : "+"} ${Math.abs(k)}/n`;

/** A whole number from lo to hi that is not 0. */
function nonzero(rng: Rng, lo: number, hi: number): number {
  let k: number;
  do k = rng.int(lo, hi);
  while (k === 0);
  return k;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const templates: Generator[] = [
  // Limits.
  quick({
    id: "seq.limits.fraction",
    concept: "seq.limits",
    slot: "lm-tend",
    seconds: 40,
    make(rng) {
      const c = rng.pick([1, 2, 3, 4, 5]);
      const limit = nonzero(rng, -5, 6);
      const a = limit * c;
      const b = nonzero(rng, -9, 9);
      // d above 0, so the bottom is never 0 at any n.
      const d = rng.int(1, 9);
      const item = number(`What does $u_n = \\dfrac{${linear(a, "n", b)}}{${linear(c, "n", d)}}$ tend to?`, limit, {
        explanation: `Divide top and bottom by n: (${show(a)} ${overN(b)}) ÷ (${c} ${overN(d)}). The parts over n tend to 0, so this tends to ${show(a)} ÷ ${c} = ${show(limit)}.`,
        hints: ["Divide the top and the bottom by n.", "What do the parts over n tend to?"],
        check: `float(${FRACTION}(${a}, ${c}))`,
      });
      return {
        ...item,
        wrong: mistakes(String(limit), tidy([a, b / d, limit + 1, c, 0])),
      };
    },
  }),
  quick({
    id: "seq.limits.decay",
    concept: "seq.limits",
    slot: "lm-tend",
    seconds: 30,
    make(rng) {
      const L = nonzero(rng, -9, 12);
      const k = nonzero(rng, -6, 6);
      const r = rng.pick(["0.5", "0.9", "-0.5", "0.2", "0.75"]);
      const item = number(`What does $u_n = ${L} ${k < 0 ? "-" : "+"} ${Math.abs(k)}\\times(${r})^n$ tend to?`, L, {
        explanation: `The ratio ${r} lies between −1 and 1, so (${r})ⁿ tends to 0, and so does ${Math.abs(k)} times it. uₙ tends to ${show(L)}.`,
        hints: [`What does (${r})ⁿ do as n grows?`, "Limits add and multiply as the terms do."],
        check: `${L} + ${k} * (${r}) ** 500`,
      });
      return { ...item, wrong: mistakes(String(L), [String(L + k), String(k), "0", String(L - k)]) };
    },
  }),
  quick({
    id: "seq.limits.rule",
    concept: "seq.limits",
    slot: "lm-fixed",
    seconds: 50,
    make(rng) {
      const [r, top, bottom] = rng.pick([
        ["0.5", 1, 2],
        ["0.2", 1, 5],
        ["0.25", 1, 4],
        ["0.75", 3, 4],
        ["0.6", 3, 5],
        ["0.8", 4, 5],
      ] as const);
      // L = d ÷ (1 − r), a whole number: d is a multiple of 1 − r.
      const L = bottom * rng.int(1, 4);
      const d = (L * (bottom - top)) / bottom;
      // Never start at the limit, which would make every term the same.
      const first = rng.pick([0, 1, 2, 3].filter((k) => k !== L));
      const item = number(
        `$u_1 = ${first}$ and $u_{n+1} = ${r}u_n + ${d}$. The terms settle on a limit. What is it?`,
        L,
        {
          explanation: `A limit L must satisfy L = ${r}L + ${d}, so ${(1 - top / bottom).toFixed(2).replace(/0+$/, "")}L = ${d} and L = ${L}.`,
          hints: ["If the terms settle on L, what equation does L satisfy?", `Solve L = ${r}L + ${d}.`],
          check: `__import__('functools').reduce(lambda u, _: ${r} * u + ${d}, range(600), ${first})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(L), tidy([d, d * Number(r), d / Number(r), L + d, 2 * L])),
      };
    },
  }),
  short({
    id: "seq.limits.from",
    concept: "seq.limits",
    slot: "lm-n",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(1, 9);
      const eps = rng.pick([
        { text: "0.1", num: 1, den: 10 },
        { text: "0.05", num: 1, den: 20 },
        { text: "0.02", num: 1, den: 50 },
        { text: "0.01", num: 1, den: 100 },
        { text: "0.001", num: 1, den: 1000 },
      ]);
      // b/n < num/den exactly when n > b·den/num.
      const bound = (b * eps.den) / eps.num;
      const n = Math.floor(bound) + 1;
      return number(
        `$u_n = \\dfrac{${linear(a, "n", b)}}{n}$ tends to ${a}. What is the smallest $n$ from which every term is within ${eps.text} of ${a}?`,
        n,
        {
          explanation: `uₙ − ${a} = ${b}/n, so the terms are within ${eps.text} once ${b}/n < ${eps.text}, that is n > ${bound}. ${Number.isInteger(bound) ? `At n = ${bound} the gap is exactly ${eps.text}, so from ${n}.` : `The first whole number past it is ${n}.`}`,
          hints: [`Write uₙ − ${a} as one fraction.`, `Solve ${b}/n < ${eps.text}.`],
          check: `min(n for n in range(1, 20000) if ${FRACTION}(${b}, n) < ${FRACTION}(${eps.num}, ${eps.den}))`,
        },
      );
    },
  }),

  // Sums to infinity.
  quick({
    id: "seq.infinite-sum.sum",
    concept: "seq.infinite-sum",
    slot: "is-sum",
    seconds: 40,
    make(rng) {
      const [p, q] = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 4],
        [-1, 2],
        [-1, 3],
        [1, 5],
        [2, 5],
        [-1, 4],
      ] as const);
      // a ÷ (1 − p/q) = a·q ÷ (q − p): a multiple of (q − p) and of q², so the sum and every listed term are whole.
      const a = (q - p) * q * q * rng.int(1, 4);
      const value = (a * q) / (q - p);
      const terms = [a, (a * p) / q, (a * p * p) / (q * q)];
      const shown = terms.map((t, i) => (i === 0 ? String(t) : t < 0 ? `- ${-t}` : `+ ${t}`)).join(" ");
      const item = number(`What is the sum to infinity of $${shown} ${p < 0 ? "-" : "+"} \\cdots$?`, value, {
        explanation: `a = ${a} and r = ${p < 0 ? "−" : ""}${Math.abs(p)}/${q}, so the sum is ${a} ÷ (1 ${p < 0 ? "+" : "−"} ${Math.abs(p)}/${q}) = ${value}.`,
        hints: ["What are the first term and the ratio?", "Use a ÷ (1 − r)."],
        check: `float(${FRACTION}(${a}) / (1 - ${FRACTION}(${p}, ${q})))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          ...tidy([(a * q) / (q + p)]),
          String(a / q),
          String(terms[0] + terms[1] + terms[2]),
          String(2 * a),
        ]),
      };
    },
  }),
  quick({
    id: "seq.infinite-sum.decimal",
    concept: "seq.infinite-sum",
    slot: "is-decimal",
    seconds: 50,
    make(rng) {
      const twoDigit = rng.pick([true, false]);
      // A two-digit block such as 33 would read as a one-digit one, so those are left out.
      const block = twoDigit
        ? rng.pick(Array.from({ length: 89 }, (_, i) => i + 10).filter((k) => k % 11 !== 0))
        : rng.int(1, 8);
      const den = twoDigit ? 99 : 9;
      const g = gcd(block, den);
      const digits = String(block);
      const decimal = `0.${digits.repeat(twoDigit ? 3 : 6)}\\ldots`;
      const item = expression(
        `Write the recurring decimal $${decimal}$ as a fraction in its simplest form.`,
        `\\frac{${block / g}}{${den / g}}`,
        {
          form: "fraction",
          explanation: `It is ${block}/${den + 1} + ${block}/${den + 1}² + ⋯, with ratio 1/${den + 1}, so the sum is (${block}/${den + 1}) ÷ (${den}/${den + 1}) = ${block}/${den}${g > 1 ? ` = ${block / g}/${den / g}` : ""}.`,
          hints: ["Write it as a geometric series: what are a and r?", "Simplify the fraction at the end."],
          check: `${FRACTION}(${block}, ${den})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(`\\frac{${block / g}}{${den / g}}`, [
          `\\frac{${block}}{${den + 1}}`,
          `\\frac{${block}}{${den * 10 + 9}}`,
          `\\frac{${den / g}}{${block / g}}`,
        ]),
      };
    },
  }),
  quick({
    id: "seq.infinite-sum.first",
    concept: "seq.infinite-sum",
    slot: "is-sum",
    seconds: 45,
    make(rng) {
      const [r, top, bottom] = rng.pick([
        ["0.5", 1, 2],
        ["0.75", 3, 4],
        ["0.8", 4, 5],
        ["0.9", 9, 10],
        ["0.6", 3, 5],
      ] as const);
      const a = (bottom - top) * rng.int(1, 8);
      const S = (a * bottom) / (bottom - top);
      const item = number(`A geometric series has ratio ${r} and sum to infinity ${S}. What is its first term?`, a, {
        explanation: `a ÷ (1 − ${r}) = ${S} gives a = ${S} × ${(1 - top / bottom).toFixed(2).replace(/0+$/, "")} = ${a}.`,
        hints: ["Write the sum to infinity with a unknown.", "Multiply both sides by 1 − r."],
        check: `float(${FRACTION}(${S}) * (1 - ${FRACTION}(${top}, ${bottom})))`,
      });
      return {
        ...item,
        wrong: mistakes(String(a), [String(S * Number(r)), String(S / (bottom - top)), String(S - a), String(S * 2)]),
      };
    },
  }),
  short({
    id: "seq.infinite-sum.bounce",
    concept: "seq.infinite-sum",
    slot: "is-decimal",
    seconds: 120,
    make(rng) {
      const [top, bottom] = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 4],
        [2, 5],
        [3, 5],
        [4, 5],
      ] as const);
      const k = rng.int(1, 5);
      const h = bottom * k * (bottom - top);
      const first = k * top * (bottom - top);
      const bounces = k * top * bottom;
      const value = h + 2 * bounces;
      return number(
        `A ball is dropped from ${h} metres, and each bounce takes it back up to ${top}/${bottom} of the height it fell from. How many metres does it travel in all, up and down, before it comes to rest?`,
        value,
        {
          explanation: `It falls ${h} metres, then each bounce goes up and down the same height: ${first}, then ${top}/${bottom} of that, and so on. The bounce heights add to ${first} ÷ (1 − ${top}/${bottom}) = ${bounces}, travelled twice, so the total is ${h} + 2 × ${bounces} = ${value}.`,
          hints: [
            "The first fall happens once; every bounce after it is travelled twice.",
            "The bounce heights form a geometric series.",
          ],
          check: `float(${h} + 2 * (${FRACTION}(${h} * ${top}, ${bottom}) / (1 - ${FRACTION}(${top}, ${bottom}))))`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
