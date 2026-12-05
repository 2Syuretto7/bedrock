import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { commas } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** A number with a true minus sign, for an explanation. */
const sn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** A decimal rounded as a learner would round it. */
const round = (x: number, places: number) => Number(x.toFixed(places));

const templates: Generator[] = [
  // An unknown in the index.
  quick({
    id: "ex.exponential-equations.coefficient",
    concept: "ex.exponential-equations",
    slot: "ee-solve",
    seconds: 40,
    make(rng) {
      const b = rng.pick([2, 3, 4, 5, 10]);
      const k = rng.int(2, b === 2 ? 7 : b === 10 ? 4 : 4);
      const a = rng.pick([2, 3, 4, 5, 6, 7, 8, 12, 15, 20, 25].filter((v) => v !== b));
      const n = a * b ** k;
      const item = number(`$${a} \\times ${b}^x = ${commas(n).replace(/,/g, "{,}")}$. What is $x$?`, k, {
        explanation: `Divide by ${a} first: ${b}ˣ = ${commas(b ** k)}. Since ${b}^${k} = ${commas(b ** k)}, x = ${k}.`,
        hints: [`Divide out the ${a} before anything else.`, `Which power of ${b} is ${commas(b ** k)}?`],
        check: `round(__import__('math').log(${n} / ${a}, ${b}), 9)`,
      });
      return {
        ...item,
        wrong: mistakes(String(k), [
          String(k + 1),
          String(b ** k),
          String(round(Math.log(n) / Math.log(a * b), 2)),
          String(k - 1),
        ]),
      };
    },
  }),
  quick({
    id: "ex.exponential-equations.log-solve",
    concept: "ex.exponential-equations",
    slot: "ee-solve",
    seconds: 50,
    make(rng) {
      const b = rng.pick([2, 3, 5, 1.5, 1.1, 1.2]);
      const c = rng.pick(
        [7, 10, 12, 20, 30, 40, 50, 75, 100, 200].filter((v) => !Number.isInteger(Math.log(v) / Math.log(b))),
      );
      const x = Math.log(c) / Math.log(b);
      const value = round(x, 2);
      const item = number(`$${b}^x = ${c}$. What is $x$, to 2 decimal places?`, value, {
        explanation: `Take logarithms of both sides: x log ${b} = log ${c}, so x = log ${c} ÷ log ${b} ≈ ${value}.`,
        hints: ["Take the logarithm of both sides.", `x = log ${c} ÷ log ${b}.`],
        check: `round(__import__('math').log(${c}) / __import__('math').log(${b}), 2)`,
      });
      return {
        ...{ ...item, key: { kind: "number" as const, value, tolerance: 0.005 } },
        wrong: mistakes(String(value), [
          String(round(c / b, 2)),
          String(round(Math.log10(c), 2)),
          String(round(Math.log(b) / Math.log(c), 2)),
          String(round(x + 1, 2)),
        ]),
      };
    },
  }),
  short({
    id: "ex.exponential-equations.threshold",
    concept: "ex.exponential-equations",
    slot: "ee-model",
    seconds: 90,
    make(rng) {
      const grows = rng.int(0, 1) === 1;
      if (grows) {
        const r = rng.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 20]);
        const a0 = rng.pick([1000, 2000, 5000, 10000, 20000]);
        const factor = rng.pick([2, 3, 5]);
        const b = 1 + r / 100;
        let t = 0;
        while (a0 * b ** t <= a0 * factor) t++;
        return number(
          `₹${commas(a0)} grows by ${r} per cent a year, added each year. After how many whole years is it first worth more than ₹${commas(a0 * factor)}?`,
          t,
          {
            explanation: `It is worth ${commas(a0)} × ${b}ᵗ, which passes ${commas(a0 * factor)} when ${b}ᵗ > ${factor}, that is t > log ${factor} ÷ log ${b} ≈ ${round(Math.log(factor) / Math.log(b), 2)}. The first whole number of years is ${t}.`,
            hints: [`Divide by ${commas(a0)} first.`, `Solve ${b}ᵗ = ${factor}, then take the next whole number.`],
            check: `[t for t in range(0, 500) if ${a0} * ${b} ** t > ${a0 * factor}][0]`,
          },
        );
      }
      const keep = rng.pick([0.5, 0.8, 0.9, 0.95, 0.99]);
      const start = rng.pick([1, 0.1, 100]);
      const target = rng.pick([0.1, 0.01, 0.05]);
      let n = 0;
      while (start * keep ** n >= start * target) n++;
      return number(
        `A value starts at ${start} and is multiplied by ${keep} at every step. After how many steps is it first below ${round(start * target, 6)}?`,
        n,
        {
          explanation: `After n steps it is ${start} × ${keep}ⁿ, which is below ${round(start * target, 6)} when ${keep}ⁿ < ${target}, that is n > log ${target} ÷ log ${keep} ≈ ${round(Math.log(target) / Math.log(keep), 2)}. The first whole number of steps is ${n}.`,
          hints: [`Divide by ${start} first.`, `Solve ${keep}ⁿ = ${target}, then take the next whole number.`],
          check: `[n for n in range(0, 2000) if ${start} * ${keep} ** n < ${start} * ${target}][0]`,
        },
      );
    },
  }),
  short({
    id: "ex.exponential-equations.indices",
    concept: "ex.exponential-equations",
    slot: "ee-solve",
    seconds: 90,
    make(rng) {
      const r = rng.pick([2, 3]);
      const [p, q] = rng.pick([
        [1, 2],
        [1, 3],
        [2, 3],
        [2, 1],
        [3, 1],
      ] as const);
      const x = rng.int(-3, 5);
      // r^(p(x + a)) = r^(q(x + c)) holds at x when p(x + a) = q(x + c), so c = p(x + a)/q − x, kept whole.
      const a = rng.pick(Array.from({ length: 9 }, (_, i) => i - 4).filter((v) => (p * (x + v)) % q === 0));
      const c = (p * (x + a)) / q - x;
      const bp = r ** p;
      const bq = r ** q;
      const index = (k: number) => (k === 0 ? "x" : `x${k > 0 ? "+" : "-"}${Math.abs(k)}`);
      // One side of the equation of indices, such as 3(x − 2), x + 4 or 2x.
      const side = (m: number, k: number) => {
        const inner = k === 0 ? "x" : `x ${k < 0 ? "−" : "+"} ${Math.abs(k)}`;
        return m === 1 ? inner : k === 0 ? `${m}x` : `${m}(${inner})`;
      };
      const powers = [
        [bp, p],
        [bq, q],
      ]
        .filter(([, e]) => e > 1)
        .map(([v, e]) => `${v} = ${r}^${e}`);
      return number(`$${bp}^{${index(a)}} = ${bq}^{${index(c)}}$. What is $x$?`, x, {
        explanation: `Write ${powers.join(" and ")}, so both sides are powers of ${r}. The indices must match: ${side(p, a)} = ${side(q, c)}, which gives x = ${sn(x)}.`,
        hints: [`Write ${bp} and ${bq} as powers of ${r}.`, "Set the indices equal and solve the linear equation."],
        check: `[x for x in range(-50, 51) if __import__('fractions').Fraction(${bp}) ** (x + ${a}) == __import__('fractions').Fraction(${bq}) ** (x + ${c})][0]`,
      });
    },
  }),

  // The natural base.
  quick({
    id: "ex.natural-log.inverse",
    concept: "ex.natural-log",
    slot: "ne-value",
    seconds: 30,
    make(rng) {
      const kind = rng.pick(["ln-power", "power-ln", "product", "root"] as const);
      if (kind === "ln-power") {
        const k = rng.pick([-4, -3, -2, 2, 3, 5, 6, 7, 8, 9, 10, 12]);
        const item = number(`What is $\\ln \\left(e^{${k}}\\right)$?`, k, {
          explanation: `ln is the logarithm to base e, so it undoes a power of e: the power of e that gives e^${k < 0 ? `(${sn(k)})` : k} is ${sn(k)}.`,
          hints: ["What base is ln?", "A logarithm undoes a power of its own base."],
          check: `round(__import__('math').log(__import__('math').e ** ${k}), 9)`,
        });
        return { ...item, wrong: mistakes(String(k), [String(round(Math.E ** k, 2)), String(-k), "1", String(k + 1)]) };
      }
      if (kind === "power-ln") {
        const n = rng.int(2, 40);
        const item = number(`What is $e^{\\ln ${n}}$?`, n, {
          explanation: `ln ${n} is the power of e that gives ${n}, so raising e to it gives ${n}.`,
          hints: [`What does ln ${n} mean, as a power of e?`, "Each undoes the other."],
          check: `round(__import__('math').e ** __import__('math').log(${n}), 9)`,
        });
        return { ...item, wrong: mistakes(String(n), [String(round(Math.log(n), 2)), "2.72", String(n + 1), "1"]) };
      }
      if (kind === "product") {
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        const item = number(`What is $\\ln \\left(e^{${a}} \\times e^{${b}}\\right)$?`, a + b, {
          explanation: `e^${a} × e^${b} = e^${a + b}, by the law for multiplying powers, and ln undoes the power: ${a + b}.`,
          hints: ["Multiply the powers of e first.", "Or use the product law of logarithms."],
          check: `round(__import__('math').log(__import__('math').e ** ${a} * __import__('math').e ** ${b}), 9)`,
        });
        return {
          ...item,
          wrong: mistakes(String(a + b), [String(a * b), String(a + b + 1), String(Math.abs(a - b)), "1"]),
        };
      }
      const n = rng.pick([2, 4, 5]);
      const value = round(1 / n, 4);
      const item = number(`What is $\\ln ${n === 2 ? "\\sqrt{e}" : `\\sqrt[${n}]{e}`}$, as a decimal?`, value, {
        explanation: `The ${n === 2 ? "square" : `${n}th`} root of e is e^(1/${n}), and ln undoes the power: 1/${n} = ${value}.`,
        hints: ["Write the root as a power of e.", "A root is a fractional index."],
        check: `round(__import__('math').log(__import__('math').e ** (1 / ${n})), 9)`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String(n), String(round(Math.E ** (1 / n), 2)), String(-value), "1"]),
      };
    },
  }),
  quick({
    id: "ex.natural-log.rate",
    concept: "ex.natural-log",
    slot: "ne-model",
    seconds: 35,
    make(rng) {
      const r = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30]);
      const grows = rng.int(0, 1) === 1;
      const what = rng.pick(
        grows
          ? ["A population", "A colony of cells", "An investment"]
          : ["A radioactive sample", "A machine's value", "A lake's pollution level"],
      );
      const k = round((grows ? r : -r) / 100, 4);
      const item = number(
        `${what} ${grows ? "grows" : "decays"} continuously at ${r} per cent a year, so it follows $A = A_0 e^{kt}$ with $t$ in years. What is $k$?`,
        k,
        {
          explanation: `Continuous ${grows ? "growth" : "decay"} at ${r} per cent a year puts the rate itself, as a decimal, in the index: k = ${grows ? "" : "−"}${r}/100 = ${k}.`,
          hints: ["Write the rate as a decimal.", grows ? "Growth makes k positive." : "Decay makes k negative."],
          check: grows ? `${r} / 100` : `-${r} / 100`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(k), [
          String(grows ? r : -r),
          String(round(1 + k, 4)),
          String(-k),
          String(round(grows ? 1 - r / 100 : 1 + r / 100, 4)),
        ]),
      };
    },
  }),
  short({
    id: "ex.natural-log.solve",
    concept: "ex.natural-log",
    slot: "ne-model",
    seconds: 90,
    make(rng) {
      const kind = rng.pick(["solve", "double", "value"] as const);
      if (kind === "double") {
        const r = rng.pick([2, 3, 4, 5, 6, 7, 8, 10, 12, 14]);
        const value = round(Math.log(2) / (r / 100), 1);
        return {
          ...number(
            `A quantity grows continuously at ${r} per cent a year, so $A = A_0 e^{${r / 100}t}$. After how many years has it doubled, to 1 decimal place?`,
            value,
            {
              explanation: `It doubles when e^(${r / 100}t) = 2, so ${r / 100}t = ln 2 ≈ 0.6931, and t ≈ 0.6931 ÷ ${r / 100} ≈ ${value} years.`,
              hints: ["Set e^(kt) equal to 2.", "Take ln of both sides."],
              check: `round(__import__('math').log(2) / ${r / 100}, 1)`,
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.05 },
        };
      }
      if (kind === "value") {
        const a0 = rng.pick([100, 200, 500, 1000]);
        const k = rng.pick([0.02, 0.05, 0.1, 0.2, -0.05, -0.1]);
        const t = rng.pick([5, 10, 20]);
        const value = Math.round(a0 * Math.exp(k * t));
        return {
          ...number(
            `A quantity follows $A = ${a0}e^{${k}t}$. What is $A$ when $t = ${t}$, to the nearest whole number?`,
            value,
            {
              explanation: `When t = ${t}, the index is ${k} × ${t} = ${round(k * t, 4)}, so A = ${a0} × e^${round(k * t, 4)} ≈ ${a0} × ${round(Math.exp(k * t), 4)} ≈ ${value}.`,
              hints: ["Work out the index first.", `Then e to that power, times ${a0}.`],
              check: `round(${a0} * __import__('math').exp(${k} * ${t}))`,
            },
          ),
          key: { kind: "number" as const, value, tolerance: 0.5 },
        };
      }
      const k = rng.pick([2, 3, 4, 5, 0.5]);
      const c = rng.pick([5, 8, 10, 15, 20, 50, 100]);
      const value = round(Math.log(c) / k, 2);
      return {
        ...number(`$e^{${k}x} = ${c}$. What is $x$, to 2 decimal places?`, value, {
          explanation: `Take ln of both sides: ${k}x = ln ${c} ≈ ${round(Math.log(c), 4)}, so x ≈ ${value}.`,
          hints: ["Take the natural logarithm of both sides.", `Then divide by ${k}.`],
          check: `round(__import__('math').log(${c}) / ${k}, 2)`,
        }),
        key: { kind: "number" as const, value, tolerance: 0.005 },
      };
    },
  }),
  short({
    id: "ex.natural-log.laws",
    concept: "ex.natural-log",
    slot: "ne-value",
    seconds: 60,
    make(rng) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 5);
      const n = rng.pick([2, 4]);
      const kind = rng.pick(["quotient", "power", "root"] as const);
      const [tex, value, say] =
        kind === "quotient"
          ? [`\\ln \\frac{e^{${a + b}}}{e^{${b}}}`, a, `e^${a + b} ÷ e^${b} = e^${a}, and ln undoes the power`]
          : kind === "power"
            ? [
                `\\ln \\left(\\left(e^{${a}}\\right)^{${b}}\\right)`,
                a * b,
                `(e^${a})^${b} = e^${a * b}, and ln undoes the power`,
              ]
            : [
                `${b}\\ln \\left(e^{${a}}\\right) - \\ln \\sqrt${n === 2 ? "" : `[${n}]`}{e}`,
                round(a * b - 1 / n, 4),
                `${b} ln(e^${a}) = ${a * b}, and the ${n === 2 ? "square" : "fourth"} root of e is e^(1/${n}), so the answer is ${a * b} − ${1 / n}`,
              ];
      return number(`What is $${tex}$? Give a decimal if you need one.`, value, {
        explanation: `${say}: ${value}.`,
        hints: ["Write everything as a power of e first.", "ln undoes a power of e."],
        check: `round(${
          kind === "quotient"
            ? `__import__('math').log(__import__('math').e ** ${a + b} / __import__('math').e ** ${b})`
            : kind === "power"
              ? `__import__('math').log((__import__('math').e ** ${a}) ** ${b})`
              : `${b} * __import__('math').log(__import__('math').e ** ${a}) - __import__('math').log(__import__('math').e ** (1 / ${n}))`
        }, 9)`,
      });
    },
  }),
];

export const generators = generated(templates);
