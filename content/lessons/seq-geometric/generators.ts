import "server-only";
import { mistakes } from "@/content/algebra";
import { nth, number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

/** The first terms of a sequence, as a prompt lists them, with true minus signs. */
const list = (xs: number[]) => xs.map((x) => (x < 0 ? `−${-x}` : String(x))).join(", ");
const show = (x: number) => (x < 0 ? `−${-x}` : String(x));
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) =>
  String(k)
    .split("")
    .map((c) => SUPERSCRIPT[Number(c)])
    .join("");

const templates: Generator[] = [
  // Geometric sequences.
  quick({
    id: "seq.geometric.term",
    concept: "seq.geometric",
    slot: "gm-term",
    seconds: 40,
    make(rng) {
      const r = rng.pick([2, 3, -2, -3, 4]);
      const a = rng.int(1, 7) * rng.pick([1, 1, -1]);
      const n = rng.int(5, Math.abs(r) === 2 ? 11 : 7);
      const value = a * r ** (n - 1);
      const item = number(
        `A geometric sequence begins ${list([a, a * r, a * r * r])}. What is its ${nth(n)} term?`,
        value,
        {
          explanation: `a = ${show(a)} and r = ${show(r)}. The ${nth(n)} term has been multiplied by r ${n - 1} times: ${show(a)} × (${show(r)})${sup(n - 1)} = ${show(value)}.`,
          hints: [`How many times has the ${nth(n)} term been multiplied by the ratio?`, "Use a × rⁿ⁻¹."],
          check: `${a} * (${r}) ** (${n} - 1)`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(a * r ** n),
          String(-value),
          String(a * r ** (n - 2)),
          String((a * r) ** (n - 1)),
        ]),
      };
    },
  }),
  quick({
    id: "seq.geometric.ratio",
    concept: "seq.geometric",
    slot: "gm-term",
    seconds: 45,
    make(rng) {
      const r = rng.pick([2, 3, 4, 5]);
      const steps = rng.int(2, 3);
      const a = rng.int(1, 6);
      const p = rng.int(1, 3);
      const q = p + steps;
      const up = a * r ** (p - 1);
      const uq = a * r ** (q - 1);
      const item = number(
        `A geometric sequence with positive terms has $u_{${p}} = ${up}$ and $u_{${q}} = ${uq}$. What is its common ratio?`,
        r,
        {
          explanation: `${steps} steps take ${up} to ${uq}, so r${sup(steps)} = ${uq} ÷ ${up} = ${uq / up}, and r = ${r}.`,
          hints: [
            `How many steps lie between the ${nth(p)} term and the ${nth(q)}?`,
            "Divide, then take the root that matches the steps.",
          ],
          check: `round((${uq} / ${up}) ** (1 / ${steps}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(r), [
          String(uq / up),
          ...(Number.isInteger((uq - up) / steps) ? [String((uq - up) / steps)] : []),
          String(r + 1),
          String(r * steps),
          String(r * r),
        ]),
      };
    },
  }),
  quick({
    id: "seq.geometric.shrink",
    concept: "seq.geometric",
    slot: "gm-term",
    seconds: 40,
    make(rng) {
      const d = rng.pick([2, 4, 5, 10]);
      const n = rng.int(4, d === 2 ? 8 : 5);
      const a = d ** (n - 1) * rng.int(1, 9);
      const value = a / d ** (n - 1);
      const item = number(
        `A geometric sequence begins ${list([a, a / d, a / (d * d)])}. What is its ${nth(n)} term?`,
        value,
        {
          explanation: `The ratio is 1/${d}, and the ${nth(n)} term has been divided by ${d}, ${n - 1} times over: ${a} ÷ ${d}${sup(n - 1)} = ${value}.`,
          hints: ["What is the ratio?", `How many times has the ${nth(n)} term been divided by ${d}?`],
          check: `${a} / ${d} ** (${n} - 1)`,
        },
      );
      return {
        ...item,
        // Only answers a learner could write down: no long float tails.
        wrong: mistakes(
          String(value),
          [value / d, value * d, a / (d * (n - 1)), value + 1].filter((w) => Number.isInteger(w * 1000)).map(String),
        ),
      };
    },
  }),
  short({
    id: "seq.geometric.past",
    concept: "seq.geometric",
    slot: "gm-which",
    seconds: 90,
    make(rng) {
      const r = rng.pick([2, 3, 5]);
      const a = rng.int(2, 9);
      const bound = rng.int(2, 9) * 10 ** rng.int(3, 5);
      let n = 1;
      while (a * r ** (n - 1) <= bound) n += 1;
      return number(
        `The geometric sequence ${list([a, a * r, a * r * r])}, … goes on for ever. In which position is the first term greater than ${bound}?`,
        n,
        {
          explanation: `${a} × ${r}ⁿ⁻¹ > ${bound} needs ${r}ⁿ⁻¹ > ${bound} ÷ ${a}. ${r}${sup(n - 2)} = ${r ** (n - 2)} is not enough and ${r}${sup(n - 1)} = ${r ** (n - 1)} is, so n − 1 = ${n - 1} and n = ${n}, where the term is ${a * r ** (n - 1)}.`,
          hints: [`Divide both sides by ${a} first.`, `Which power of ${r} first passes it?`],
          check: `min(n for n in range(1, 100) if ${a} * ${r} ** (n - 1) > ${bound})`,
        },
      );
    },
  }),

  // Geometric series.
  quick({
    id: "seq.geometric-sum.series",
    concept: "seq.geometric-sum",
    slot: "gs-sum",
    seconds: 50,
    make(rng) {
      const r = rng.pick([2, 3, -2]);
      const a = rng.int(1, 9);
      const n = rng.int(4, r === 3 ? 6 : 9);
      const value = (a * (r ** n - 1)) / (r - 1);
      const item = number(
        `What is the sum of the first ${n} terms of the geometric sequence ${list([a, a * r, a * r * r])}, …?`,
        value,
        {
          explanation: `a = ${a}, r = ${show(r)} and n = ${n}, so the sum is ${a} × ((${show(r)})${sup(n)} − 1) ÷ (${show(r)} − 1) = ${show(value)}.`,
          hints: ["What are a, r and n?", "Use a(rⁿ − 1) ÷ (r − 1)."],
          check: `sum(${a} * (${r}) ** k for k in range(${n}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String((a * (r ** (n + 1) - 1)) / (r - 1)),
          String((a * (r ** (n - 1) - 1)) / (r - 1)),
          String(a * r ** n),
          String(a * r ** (n - 1)),
        ]),
      };
    },
  }),
  quick({
    id: "seq.geometric-sum.powers",
    concept: "seq.geometric-sum",
    slot: "gs-sum",
    seconds: 45,
    make(rng) {
      const r = rng.pick([2, 3, 4, 10]);
      const j = rng.pick([0, 1]);
      const m = rng.int(3, r === 2 ? 10 : 5);
      const value = (r ** (m + 1) - r ** j) / (r - 1);
      const count = m - j + 1;
      const item = number(`What is $\\displaystyle\\sum_{k=${j}}^{${m}} ${r}^k$?`, value, {
        explanation: `k runs from ${j} to ${m}, ${count} terms from ${r}${sup(j)} = ${r ** j} with ratio ${r}, so the sum is ${r ** j} × (${r}${sup(count)} − 1) ÷ (${r} − 1) = ${value}.`,
        hints: ["How many terms are there, and what is the first?", "Use a(rⁿ − 1) ÷ (r − 1)."],
        check: `sum(${r} ** k for k in range(${j}, ${m} + 1))`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String((r ** m - r ** j) / (r - 1)),
          String(r ** (m + 1)),
          String(value - r ** j),
          String(r ** m),
          String(value + 1),
        ]),
      };
    },
  }),
  quick({
    id: "seq.geometric-sum.halves",
    concept: "seq.geometric-sum",
    slot: "gs-sum",
    seconds: 50,
    make(rng) {
      const n = rng.int(4, 8);
      const last = rng.int(1, 9);
      const a = last * 2 ** (n - 1);
      const terms = Array.from({ length: n }, (_, k) => a / 2 ** k);
      const value = terms.reduce((s, t) => s + t, 0);
      const item = number(
        `What is the sum of the first ${n} terms of the geometric sequence ${list(terms.slice(0, 3))}, …?`,
        value,
        {
          explanation: `The ratio is ½, and the terms are ${terms.join(", ")}, which add to ${value}. By the formula, ${a} × (1 − (½)${sup(n)}) ÷ (1 − ½) = ${value}.`,
          hints: ["What is the ratio?", "Use a(1 − rⁿ) ÷ (1 − r), or list the terms."],
          check: `sum(${a} / 2 ** k for k in range(${n}))`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(2 * a),
          String(value - terms[n - 1]),
          String(value + terms[n - 1] / 2),
          String(a + n),
        ]),
      };
    },
  }),
  short({
    id: "seq.geometric-sum.enough",
    concept: "seq.geometric-sum",
    slot: "gs-solve",
    seconds: 90,
    make(rng) {
      const r = rng.pick([2, 3]);
      const a = rng.int(1, 5);
      const bound = rng.int(1, 9) * 10 ** rng.int(3, 5);
      let n = 1;
      while ((a * (r ** n - 1)) / (r - 1) <= bound) n += 1;
      const sum = (k: number) => (a * (r ** k - 1)) / (r - 1);
      return number(
        `How many terms of the geometric series ${list([a, a * r, a * r * r]).replaceAll(", ", " + ")} + ⋯ must be added for the sum to pass ${bound}?`,
        n,
        {
          explanation: `n terms add to ${a} × (${r}ⁿ − 1) ÷ ${r - 1}. ${n - 1} terms make ${sum(n - 1)}, not past ${bound}, and ${n} terms make ${sum(n)}, so ${n}.`,
          hints: ["Write the sum of n terms as a formula.", "Try values of n until the sum passes the bound."],
          check: `min(n for n in range(1, 100) if sum(${a} * ${r} ** k for k in range(n)) > ${bound})`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
