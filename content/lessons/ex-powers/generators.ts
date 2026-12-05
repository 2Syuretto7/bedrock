import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";

const SUPER: Record<string, string> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

/** A power for an explanation, with its index raised: 5⁻². */
const pw = (base: number | string, k: number) => `${base}${[...String(k)].map((c) => SUPER[c]).join("")}`;

/** A number for an explanation, with a true minus sign. */
const sn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** An index in LaTeX, braced: 2^{-3}. */
const tp = (base: number | string, k: number) => `${base}^{${k}}`;

/** The check that finds k with base ** k equal to a value, exactly, for whole k from −40 to 40. */
const indexCheck = (base: number, value: string) =>
  `[k for k in range(-40, 41) if __import__('fractions').Fraction(${base}) ** k == ${value}][0]`;

/** A Python Fraction for base ** k, exact even when k is negative. */
const frac = (base: number, k: number) => `__import__('fractions').Fraction(${base}) ** ${k}`;

const templates: Generator[] = [
  // The laws of indices.
  quick({
    id: "ex.laws.combine",
    concept: "ex.laws",
    slot: "ix-multiply",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const base = rng.pick([2, 3, 5, 7, 10, 11]);
      const kind = rng.pick(["times", "divide", "power"] as const);
      const m = rng.int(3, 9);
      const n = kind === "divide" ? rng.int(2, m - 1) : rng.int(2, 6);
      const k = kind === "times" ? m + n : kind === "divide" ? m - n : m * n;
      const prompt =
        kind === "times"
          ? `$${tp(base, m)} \\times ${tp(base, n)} = ${base}^k$. What is $k$?`
          : kind === "divide"
            ? `$\\frac{${tp(base, m)}}{${tp(base, n)}} = ${base}^k$. What is $k$?`
            : `$(${tp(base, m)})^{${n}} = ${base}^k$. What is $k$?`;
      const item = number(prompt, k, {
        explanation:
          kind === "times"
            ? `${m} factors of ${base} and ${n} more make ${k}: multiplying powers of one base adds the indices.`
            : kind === "divide"
              ? `Dividing cancels ${n} of the ${m} factors of ${base}, leaving ${k}: the indices take away.`
              : `${n} groups of ${m} factors of ${base} make ${k} factors: a power of a power multiplies the indices.`,
        hints: ["Count the factors of the base.", "Do the indices add, take away or multiply?"],
        check:
          kind === "times"
            ? indexCheck(base, `${frac(base, m)} * ${frac(base, n)}`)
            : kind === "divide"
              ? indexCheck(base, `${frac(base, m)} / ${frac(base, n)}`)
              : indexCheck(base, `(${frac(base, m)}) ** ${n}`),
      });
      const wrong =
        kind === "times"
          ? [String(m * n), String(m - n), String(m + n + 1)]
          : kind === "divide"
            ? [String(m + n), String(m * n), String(n - m)]
            : [String(m + n), String(m ** n), String(m * n + 1)];
      return { ...item, wrong: mistakes(String(k), wrong) };
    },
  }),
  quick({
    id: "ex.laws.value",
    concept: "ex.laws",
    slot: "ix-divide",
    seconds: 40,
    make(rng) {
      const base = rng.pick([2, 3, 10]);
      const k = base === 2 ? rng.int(3, 8) : base === 3 ? rng.int(2, 5) : rng.int(2, 5);
      const n = rng.int(1, k - 1);
      const kind = rng.pick(["times", "divide"] as const);
      const [a, b] = kind === "times" ? [k - n, n] : [k + n, n];
      const value = base ** k;
      const prompt =
        kind === "times"
          ? `What is $${tp(base, a)} \\times ${tp(base, b)}$?`
          : `What is $\\frac{${tp(base, a)}}{${tp(base, b)}}$?`;
      const item = number(prompt, value, {
        explanation: `${kind === "times" ? `The indices add, ${a} + ${b}` : `The indices take away, ${a} − ${b}`} = ${k}, so it is ${pw(base, k)} = ${value}.`,
        hints: ["Combine the powers into one power first.", "Then work out that power."],
        check: kind === "times" ? `${base} ** ${a} * ${base} ** ${b}` : `${base} ** ${a} // ${base} ** ${b}`,
      });
      const wrong =
        kind === "times"
          ? [String(base * k), String(base ** (a * b)), String(base ** a + base ** b)]
          : [String(base * k), String(base ** a - base ** b), String(base ** (k + 1))];
      return { ...item, wrong: mistakes(String(value), wrong) };
    },
  }),
  short({
    id: "ex.laws.common-base",
    concept: "ex.laws",
    slot: "ix-power",
    seconds: 90,
    make(rng) {
      const a = rng.int(1, 6);
      const b = rng.int(1, 5);
      // k stays 1 or more: the question comes before zero and negative indices are taught.
      const c = rng.int(1, Math.min(9, 2 * a + 3 * b - 1));
      const k = 2 * a + 3 * b - c;
      return number(`$\\frac{${tp(4, a)} \\times ${tp(8, b)}}{${tp(2, c)}} = 2^k$. What is $k$?`, k, {
        explanation: `Write each power in base 2: ${pw(4, a)} = ${pw(2, 2 * a)} and ${pw(8, b)} = ${pw(2, 3 * b)}. Then k = ${2 * a} + ${3 * b} − ${c} = ${sn(k)}.`,
        hints: ["Write 4 and 8 as powers of 2.", "Add the indices on top, then take away the one below."],
        check: indexCheck(2, `${frac(4, a)} * ${frac(8, b)} / ${frac(2, c)}`),
      });
    },
  }),
  short({
    id: "ex.laws.zeros",
    concept: "ex.laws",
    slot: "ix-divide",
    seconds: 75,
    make(rng) {
      const p = rng.int(2, 9);
      let q = rng.int(2, 9);
      if (q === p) q = p + 1;
      const zeros = Math.min(p, q);
      return number(`How many zeros does the number $${tp(2, p)} \\times ${tp(5, q)}$ end in?`, zeros, {
        explanation: `Each factor of 2 pairs with a factor of 5 to make a 10. There are ${zeros} pairs, and what is left over, ${p > q ? pw(2, p - q) : pw(5, q - p)}, ends in no zero, so the number is ${p > q ? pw(2, p - q) : pw(5, q - p)} × ${pw(10, zeros)}.`,
        hints: ["2 × 5 = 10.", "How many pairs of a 2 and a 5 are there?"],
        check: `len(str(2 ** ${p} * 5 ** ${q})) - len(str(2 ** ${p} * 5 ** ${q}).rstrip('0'))`,
      });
    },
  }),

  // Zero and negative indices.
  quick({
    id: "ex.zero-negative.value",
    concept: "ex.zero-negative",
    slot: "ix-negative",
    difficulty: -0.5,
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["plain", "flip", "scaled"] as const);
      if (kind === "plain") {
        const [base, n] = rng.pick([
          [2, 1],
          [2, 2],
          [2, 3],
          [2, 4],
          [4, 1],
          [4, 2],
          [5, 1],
          [5, 2],
          [10, 1],
          [10, 2],
          [10, 3],
          [20, 1],
          [25, 1],
        ] as const);
        const value = 1 / base ** n;
        const item = number(`What is $${tp(base, -n)}$, as a decimal?`, value, {
          explanation: `A negative index makes a reciprocal: ${pw(base, -n)} = 1/${pw(base, n)} = 1/${base ** n} = ${value}.`,
          hints: [`What is ${pw(base, n)}?`, "Take its reciprocal."],
          check: `${base} ** -${n}`,
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(-(base ** n)), String(-base * n), String(base ** n)]),
        };
      }
      if (kind === "flip") {
        const base = rng.int(2, 6);
        const n = rng.int(1, 3);
        const value = base ** n;
        const item = number(`What is $\\left(\\frac{1}{${base}}\\right)^{-${n}}$?`, value, {
          explanation: `A negative index takes the reciprocal, and the reciprocal of 1/${base} is ${base}: (1/${base})${pw("", -n)} = ${pw(base, n)} = ${value}.`,
          hints: [`What is (1/${base})${pw("", n)}?`, "Then take its reciprocal."],
          check: `(1 / ${base}) ** -${n}`,
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(-value), String(-base * n), String(base * n)]),
        };
      }
      const c = rng.int(2, 9);
      const n = rng.int(1, 4);
      const value = Number((c / 10 ** n).toFixed(n));
      const item = number(`What is $${c} \\times ${tp(10, -n)}$, as a decimal?`, value, {
        explanation: `${pw(10, -n)} = 1/${10 ** n}, so ${c} × ${pw(10, -n)} = ${c}/${10 ** n} = ${value}: the digit ${c} moves ${n} place${n === 1 ? "" : "s"} to the right of the point.`,
        hints: [`What is ${pw(10, -n)} as a decimal?`, "Multiply it by the number in front."],
        check: `${c} * 10 ** -${n}`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(-c * 10 ** n),
          String(Number((c / 10 ** (n + 1)).toFixed(n + 1))),
          String(c * 10 ** n),
        ]),
      };
    },
  }),
  quick({
    id: "ex.zero-negative.index",
    concept: "ex.zero-negative",
    slot: "ix-zero",
    seconds: 35,
    make(rng) {
      const base = rng.pick([2, 3, 5, 7, 10]);
      const m = rng.int(1, 5);
      const n = m + rng.int(1, 5);
      const kind = rng.pick(["divide", "reciprocal", "zero"] as const);
      const k = kind === "divide" ? m - n : kind === "reciprocal" ? -n : 0;
      const prompt =
        kind === "divide"
          ? `$\\frac{${tp(base, m)}}{${tp(base, n)}} = ${base}^k$. What is $k$?`
          : kind === "reciprocal"
            ? `$\\frac{1}{${tp(base, n)}} = ${base}^k$. What is $k$?`
            : `$\\frac{${tp(base, n)}}{${tp(base, n)}} = ${base}^k$. What is $k$?`;
      const item = number(prompt, k, {
        explanation:
          kind === "divide"
            ? `Dividing takes away the indices, ${m} − ${n} = ${sn(k)}, and a negative index is allowed: ${pw(base, k)} = 1/${pw(base, -k)}.`
            : kind === "reciprocal"
              ? `One over a power is that power with its index made negative: 1/${pw(base, n)} = ${pw(base, -n)}.`
              : `Anything non-zero divided by itself is 1, and the dividing law gives ${pw(base, n - n)}, so ${pw(base, 0)} = 1 and k = 0.`,
        hints: ["Take away the index below from the index on top.", "a⁻ⁿ = 1/aⁿ."],
        check:
          kind === "divide"
            ? indexCheck(base, `${frac(base, m)} / ${frac(base, n)}`)
            : kind === "reciprocal"
              ? indexCheck(base, `1 / ${frac(base, n)}`)
              : indexCheck(base, `${frac(base, n)} / ${frac(base, n)}`),
      });
      const wrong =
        kind === "divide"
          ? [String(n - m), String(m + n), String(m * n)]
          : kind === "reciprocal"
            ? [String(n), String(-n - 1), String(1 - n)]
            : ["1", String(n), String(2 * n)];
      return { ...item, wrong: mistakes(String(k), wrong) };
    },
  }),
  short({
    id: "ex.zero-negative.combine",
    concept: "ex.zero-negative",
    slot: "ix-negative",
    seconds: 75,
    make(rng) {
      const base = rng.pick([2, 3, 5, 10]);
      const p = rng.int(-6, 6);
      const q = rng.int(-7, -1);
      const r = rng.int(-6, 4);
      const k = p + q - r;
      return number(`$\\frac{${tp(base, p)} \\times ${tp(base, q)}}{${tp(base, r)}} = ${base}^k$. What is $k$?`, k, {
        explanation: `The laws hold for every integer index: on top ${sn(p)} + (${sn(q)}) = ${sn(p + q)}, and dividing takes away ${sn(r)}, so k = ${sn(p + q)} − ${r < 0 ? `(${sn(r)})` : r} = ${sn(k)}.`,
        hints: ["Add the indices on top.", "Taking away a negative index adds."],
        check: indexCheck(base, `${frac(base, p)} * ${frac(base, q)} / ${frac(base, r)}`),
      });
    },
  }),
  short({
    id: "ex.zero-negative.evaluate",
    concept: "ex.zero-negative",
    slot: "ix-zero",
    seconds: 75,
    make(rng) {
      const kind = rng.pick(["sum", "product", "product"] as const);
      if (kind === "sum") {
        // Bases whose reciprocals are short decimals, so the sum can be typed exactly.
        const base = rng.pick([2, 4, 5, 10]);
        const n = rng.int(1, 2);
        const value = 1 / base ** n + 1 + base ** n;
        return number(`What is $${tp(base, -n)} + ${tp(base, 0)} + ${tp(base, n)}$, as a decimal?`, value, {
          explanation: `${pw(base, -n)} = 1/${base ** n} = ${1 / base ** n}, ${pw(base, 0)} = 1 and ${pw(base, n)} = ${base ** n}, which add up to ${value}.`,
          hints: ["Work out each power on its own.", `${pw(base, 0)} is not 0.`],
          check: `${base} ** -${n} + ${base} ** 0 + ${base} ** ${n}`,
        });
      }
      const base = rng.pick([2, 3, 4, 5, 10]);
      const m = rng.int(-5, -1);
      const n = rng.int(1, 4) - m;
      const value = base ** (m + n);
      return number(`What is $${tp(base, m)} \\times ${tp(base, n)}$?`, value, {
        explanation: `The indices add, ${sn(m)} + ${n} = ${m + n}, so it is ${pw(base, m + n)} = ${value}.`,
        hints: ["Combine the two into one power of the base.", "Then work that power out."],
        check: `${base} ** ${m} * ${base} ** ${n}`,
      });
    },
  }),
];

export const generators = generated(templates);
