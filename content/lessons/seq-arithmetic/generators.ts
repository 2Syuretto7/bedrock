import "server-only";
import { mistakes } from "@/content/algebra";
import { counted, nth, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A number for a sum in an explanation: 5 + −3 written 5 − 3. */
const plus = (k: number) => (k < 0 ? `− ${-k}` : `+ ${k}`);
/** A number written for an explanation, with a true minus sign. */
const show = (k: number) => (k < 0 ? `−${-k}` : String(k));
/** The first terms of a sequence, as a prompt lists them. */
const list = (xs: number[]) => xs.map((x) => String(x)).join(", ");

/** A whole number from lo to hi that is not 0. */
function nonzero(rng: Rng, lo: number, hi: number): number {
  let k: number;
  do k = rng.int(lo, hi);
  while (k === 0);
  return k;
}

const templates: Generator[] = [
  // Arithmetic sequences.
  quick({
    id: "seq.arithmetic.term",
    concept: "seq.arithmetic",
    slot: "ar-term",
    seconds: 35,
    make(rng) {
      const a = rng.int(-10, 30);
      const d = nonzero(rng, -9, 12);
      const n = rng.int(12, 60);
      const value = a + (n - 1) * d;
      const start = [0, 1, 2, 3].map((k) => a + k * d);
      const item = number(`An arithmetic sequence begins ${list(start)}. What is its ${nth(n)} term?`, value, {
        explanation: `The first term is ${show(a)} and the common difference ${show(d)}. The ${nth(n)} term has had ${n - 1} steps added: ${show(a)} ${plus((n - 1) * d)} = ${show(value)}.`,
        hints: [`How many steps lie between the 1st term and the ${nth(n)}?`, "Use a + (n − 1)d."],
        check: `${a} + (${n} - 1) * ${d}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(a + n * d), String(n * d), String(value - d), String(a + (n - 1) * -d)]),
      };
    },
  }),
  quick({
    id: "seq.arithmetic.count",
    concept: "seq.arithmetic",
    slot: "ar-count",
    seconds: 40,
    make(rng) {
      const a = rng.int(1, 40);
      const d = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 11]);
      const count = rng.int(15, 80);
      const last = a + (count - 1) * d;
      const item = number(
        `How many terms does the arithmetic sequence ${list([a, a + d, a + 2 * d])}, …, ${last} have?`,
        count,
        {
          explanation: `From ${a} to ${last} is ${last - a}, which is ${count - 1} steps of ${d}. There is one more term than step, so ${count}.`,
          hints: [`How many steps of ${d} take ${a} to ${last}?`, "Are there more terms or steps?"],
          check: `len(range(${a}, ${last} + 1, ${d}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(count), [
          String(count - 1),
          String(count + 1),
          String(last - a),
          String(Math.round(last / d)),
        ]),
      };
    },
  }),
  quick({
    id: "seq.arithmetic.difference",
    concept: "seq.arithmetic",
    slot: "ar-term",
    seconds: 45,
    make(rng) {
      const a = rng.int(-10, 25);
      const d = nonzero(rng, -8, 9);
      const p = rng.int(2, 6);
      const q = p + rng.int(2, 6);
      const up = a + (p - 1) * d;
      const uq = a + (q - 1) * d;
      if (rng.pick([true, false])) {
        const item = number(
          `An arithmetic sequence has $u_{${p}} = ${up}$ and $u_{${q}} = ${uq}$. What is its common difference?`,
          d,
          {
            explanation: `From the ${nth(p)} term to the ${nth(q)} is ${q - p} steps, and they change the term by ${show(uq - up)}, so each step is ${show(uq - up)} ÷ ${q - p} = ${show(d)}.`,
            hints: [
              `How many steps lie between the ${nth(p)} term and the ${nth(q)}?`,
              "Share the change between those steps.",
            ],
            check: `(${uq} - ${up}) / (${q} - ${p})`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(d), [
            String(uq - up),
            String(-d),
            ...[q - p + 1, q - p - 1, q].filter((k) => (uq - up) % k === 0).map((k) => String((uq - up) / k)),
            String(d + 1),
          ]),
        };
      }
      const item = number(
        `An arithmetic sequence has $u_{${p}} = ${up}$ and common difference ${show(d)}. What is its first term?`,
        a,
        {
          explanation: `The ${nth(p)} term is ${counted(p - 1, "step")} on from the first, so the first is ${show(up)} ${plus(-(p - 1) * d)} = ${show(a)}.`,
          hints: [`How many steps lie between the 1st term and the ${nth(p)}?`, "Take those steps back."],
          check: `${up} - (${p} - 1) * ${d}`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(a), [String(up - p * d), String(up + (p - 1) * d), String(up - (p - 2) * d)]),
      };
    },
  }),
  short({
    id: "seq.arithmetic.beyond",
    concept: "seq.arithmetic",
    slot: "ar-count",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 20);
      const d = rng.int(3, 13);
      const bound = rng.int(150, 900);
      const n = Math.floor((bound - a) / d) + 2;
      return number(
        `The arithmetic sequence ${list([a, a + d, a + 2 * d])}, … goes on for ever. In which position is the first term greater than ${bound}?`,
        n,
        {
          explanation: `uₙ = ${a} + ${d}(n − 1) > ${bound} needs ${d}(n − 1) > ${bound - a}. The first whole number that works is n = ${n}, where the term is ${a + (n - 1) * d}; the term before is ${a + (n - 2) * d}.`,
          hints: [`Write the nth term and set it greater than ${bound}.`, "n must be a whole number."],
          check: `min(n for n in range(1, 2000) if ${a} + ${d} * (n - 1) > ${bound})`,
        },
      );
    },
  }),

  // Arithmetic series.
  quick({
    id: "seq.arithmetic-sum.one-to-n",
    concept: "seq.arithmetic-sum",
    slot: "as-sum",
    seconds: 35,
    make(rng) {
      const n = rng.int(20, 150);
      const value = (n * (n + 1)) / 2;
      const item = number(`What is $1 + 2 + 3 + \\cdots + ${n}$?`, value, {
        explanation: `${n} terms, the first 1 and the last ${n}, so the sum is ${n} ÷ 2 × ${n + 1} = ${value}.`,
        hints: ["What are the first term, the last term and the number of terms?", "Pair the first with the last."],
        check: `sum(range(1, ${n} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(Math.floor((n * n) / 2)),
          String(n * (n + 1)),
          String(((n - 1) * n) / 2),
          String(value + n),
        ]),
      };
    },
  }),
  quick({
    id: "seq.arithmetic-sum.series",
    concept: "seq.arithmetic-sum",
    slot: "as-sum",
    seconds: 50,
    make(rng) {
      const a = rng.int(-5, 25);
      const d = nonzero(rng, -6, 9);
      const n = rng.int(8, 30);
      const last = a + (n - 1) * d;
      const value = (n * (a + last)) / 2;
      const item = number(
        `What is the sum of the first ${n} terms of the arithmetic sequence ${list([a, a + d, a + 2 * d])}, …?`,
        value,
        {
          explanation: `The ${nth(n)} term is ${show(a)} ${plus((n - 1) * d)} = ${show(last)}, so the sum is ${n} ÷ 2 × (${show(a)} ${plus(last)}) = ${show(value)}.`,
          hints: [`Find the ${nth(n)} term first.`, "Use n ÷ 2 times the first term plus the last."],
          check: `sum(${a} + ${d} * k for k in range(${n}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(Math.round((n * (a + a + n * d)) / 2)),
          String(n * (a + last)),
          String(Math.round((n * last) / 2)),
          String(Math.round(((n - 1) * (a + last)) / 2)),
        ]),
      };
    },
  }),
  quick({
    id: "seq.arithmetic-sum.ends",
    concept: "seq.arithmetic-sum",
    slot: "as-sum",
    seconds: 35,
    make(rng) {
      const n = rng.int(6, 40);
      const a = rng.int(-20, 30);
      const d = nonzero(rng, -5, 8);
      const last = a + (n - 1) * d;
      const value = (n * (a + last)) / 2;
      const item = number(
        `An arithmetic series has ${n} terms. Its first term is ${show(a)} and its last is ${show(last)}. What is its sum?`,
        value,
        {
          explanation: `The sum is ${n} ÷ 2 × (${show(a)} ${plus(last)}) = ${show(value)}.`,
          hints: ["Pair the first term with the last.", "How many such pairs are there?"],
          check: `${n} * (${a} + ${last}) / 2`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(n * (a + last)),
          String(Math.round((n * last) / 2)),
          String(a + last),
          String(Math.round(((n + 1) * (a + last)) / 2)),
        ]),
      };
    },
  }),
  short({
    id: "seq.arithmetic-sum.multiples",
    concept: "seq.arithmetic-sum",
    slot: "as-solve",
    seconds: 90,
    make(rng) {
      const k = rng.pick([3, 4, 6, 7, 8, 9, 11, 12, 13]);
      let lo = rng.int(20, 120);
      let hi = lo + rng.int(100, 400);
      // Neither end a multiple, so "between" needs no word on whether the ends count.
      if (lo % k === 0) lo += 1;
      if (hi % k === 0) hi -= 1;
      const first = Math.ceil(lo / k) * k;
      const last = Math.floor(hi / k) * k;
      const count = (last - first) / k + 1;
      const value = (count * (first + last)) / 2;
      return number(`What is the sum of the multiples of ${k} between ${lo} and ${hi}?`, value, {
        explanation: `The first is ${first} and the last ${last}. There are (${last} − ${first}) ÷ ${k} + 1 = ${count} of them, so the sum is ${count} ÷ 2 × (${first} + ${last}) = ${value}.`,
        hints: [`Find the first and last multiples of ${k} in the range.`, "Count them: steps plus one."],
        check: `sum(x for x in range(${lo}, ${hi} + 1) if x % ${k} == 0)`,
      });
    },
  }),
];

export const generators = generated(templates);
