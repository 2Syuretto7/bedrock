import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { commas } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";

/** A number with a true minus sign, for an explanation. */
const sn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** A decimal without the noise of floating point. */
const tidy = (x: number, places = 6) => Number(x.toFixed(places));

/** x − h or x + 3 for LaTeX, with nothing added when h is 0. */
const inside = (h: number) => (h === 0 ? "x" : h > 0 ? `x-${h}` : `x+${-h}`);

/** + k or − k for LaTeX, or nothing when k is 0. */
const plus = (k: number) => (k === 0 ? "" : k > 0 ? ` + ${k}` : ` - ${-k}`);

const templates: Generator[] = [
  // The exponential function.
  quick({
    id: "ex.exponential-functions.value",
    concept: "ex.exponential-functions",
    slot: "eg-values",
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["whole", "negative", "half"] as const);
      if (kind === "whole") {
        const b = rng.int(2, 6);
        const x = rng.int(2, b <= 3 ? 6 : 4);
        const value = b ** x;
        const item = number(`$f(x) = ${b}^x$. What is $f(${x})$?`, value, {
          explanation: `f(${x}) = ${b}^${x}, ${x} factors of ${b}: ${Array(x).fill(b).join(" × ")} = ${value}.`,
          hints: [`Put ${x} in place of x.`, `How many factors of ${b} is that?`],
          check: `${b} ** ${x}`,
        });
        return {
          ...item,
          wrong: mistakes(String(value), [String(b * x), String(x ** b), String(b ** (x + 1)), String(b ** (x - 1))]),
        };
      }
      if (kind === "negative") {
        const b = rng.pick([2, 4, 5, 10]);
        const x = -rng.int(1, b === 10 ? 3 : 2);
        const value = tidy(b ** x);
        const item = number(`$f(x) = ${b}^x$. What is $f(${x})$, as a decimal?`, value, {
          explanation: `f(${sn(x)}) = ${b}^(${sn(x)}) = 1/${b ** -x} = ${value}: a negative index makes a reciprocal.`,
          hints: [`Put ${sn(x)} in place of x.`, "What does a negative index do?"],
          check: `${b} ** ${x}`,
        });
        return {
          ...item,
          wrong: mistakes(String(value), [
            String(-(b ** -x)),
            String(b * x),
            String(b ** -x),
            String(tidy(b ** (x - 1))),
          ]),
        };
      }
      const r = rng.int(2, 6);
      const b = r * r;
      const m = rng.pick([1, 3]);
      const value = r ** m;
      const item = number(`$f(x) = ${b}^x$. What is $f\\left(\\frac{${m}}{2}\\right)$?`, value, {
        explanation: `f(${m}/2) = ${b}^(${m}/2) = (√${b})${m === 3 ? "³" : ""} = ${m === 3 ? `${r}³ = ` : ""}${value}: the bottom of the index takes the square root${m === 3 ? " and the top cubes it" : ""}.`,
        hints: [`Put ${m}/2 in place of x.`, `What is the square root of ${b}?`],
        check: `round(${b} ** (${m} / 2), 9)`,
      });
      return {
        ...item,
        wrong: mistakes(String(value), [String((b * m) / 2), String(b ** m), String(r * m), String(r + m)]),
      };
    },
  }),
  quick({
    id: "ex.exponential-functions.asymptote",
    concept: "ex.exponential-functions",
    slot: "eg-graph",
    seconds: 35,
    make(rng) {
      const b = rng.pick(["2", "3", "5", "\\frac{1}{2}", "10"]);
      let h = rng.int(-4, 4);
      let k = rng.int(-6, 6);
      if (h === 0) h = 2;
      if (k === 0) k = -3;
      const base = b.startsWith("\\frac") ? `\\left(${b}\\right)` : b;
      const item = number(
        `The graph of $y = ${base}^{${inside(h)}}${plus(k)}$ comes ever closer to a horizontal line $y = c$ without meeting it. What is $c$?`,
        k,
        {
          explanation: `The power is always positive and comes ever closer to 0 at one end, so y comes ever closer to 0 ${k > 0 ? "+" : "−"} ${Math.abs(k)} = ${sn(k)}. The ${h > 0 ? `− ${h}` : `+ ${-h}`} in the index moves the graph across, so it leaves the asymptote where it is.`,
          hints: ["What value does the power come close to?", "Which part of the rule moves the graph up or down?"],
          check: `round(${b.startsWith("\\frac") ? 0.5 : Number(b)} ** (${b.startsWith("\\frac") ? 1000 : -1000} - (${h})) + ${k}, 9)`,
        },
      );
      return { ...item, wrong: mistakes(String(k), [String(-k), String(h), String(-h), String(k + 1), "0"]) };
    },
  }),
  short({
    id: "ex.exponential-functions.intercept",
    concept: "ex.exponential-functions",
    slot: "eg-graph",
    seconds: 75,
    make(rng) {
      const b = rng.pick([2, 4, 5, 10]);
      const h = rng.int(-2, 3) || 1;
      const k = rng.int(-5, 5);
      const right = h > 0 ? "right" : "left";
      const value = tidy(b ** -h + k);
      return number(
        `The graph of $y = ${b}^x$ is moved ${Math.abs(h)} to the ${right}${k === 0 ? "" : ` and ${Math.abs(k)} ${k > 0 ? "up" : "down"}`}. At what $y$ does the new graph cross the y-axis? Give a decimal if you need one.`,
        value,
        {
          explanation: `The new graph is y = ${b}^(${h > 0 ? `x − ${h}` : `x + ${-h}`})${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${Math.abs(k)}`}. At x = 0 this is ${b}^(${sn(-h)})${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${Math.abs(k)}`} = ${tidy(b ** -h)}${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${Math.abs(k)}`} = ${value}.`,
          hints: ["Write the rule of the new graph: moving right takes away from x.", "Then put x = 0 into it."],
          check: `round(${b} ** (0 - ${h}) + ${k}, 9)`,
        },
      );
    },
  }),
  short({
    id: "ex.exponential-functions.match",
    concept: "ex.exponential-functions",
    slot: "eg-values",
    seconds: 75,
    make(rng) {
      const [r, p] = rng.pick([
        [2, 1],
        [2, 2],
        [2, 3],
        [3, 1],
        [3, 2],
        [5, 1],
        [5, 2],
      ] as const);
      const b = r ** p;
      const qs = Array.from({ length: 21 }, (_, i) => i - 10).filter(
        (q) => q !== 0 && q !== p && r ** Math.abs(q) <= 1000 && (p !== 3 || q % 3 === 0),
      );
      const q = rng.pick(qs);
      const x = q / p;
      const target = q > 0 ? String(r ** q) : `\\frac{1}{${r ** -q}}`;
      const plain = q > 0 ? String(r ** q) : `1/${r ** -q}`;
      const power = (k: number) => `${r}^${k < 0 ? `(${sn(k)})` : k}`;
      const px = p === 1 ? "x" : `${p}x`;
      return number(`$${b}^x = ${target}$. What is $x$? Give a decimal if you need one.`, x, {
        explanation: `Write both sides as powers of ${r}: ${b} = ${p === 1 ? r : power(p)}, so ${b}^x = ${r}^(${px}), and ${plain} = ${power(q)}. The indices must match: ${px} = ${sn(q)}, so x = ${sn(x)}.`,
        hints: [`Write ${b} and ${plain} as powers of ${r}.`, "Then the indices must be equal."],
        check: `round(__import__('math').log(${q > 0 ? r ** q : `1 / ${r ** -q}`}, ${b}), 9)`,
      });
    },
  }),

  // Growth and decay models.
  quick({
    id: "ex.growth-models.factor",
    concept: "ex.growth-models",
    slot: "gm-model",
    seconds: 30,
    make(rng) {
      const r = rng.pick([2, 3, 4, 5, 7, 8, 12, 15, 20, 25, 30, 35, 40, 45]);
      const grows = rng.int(0, 1) === 1;
      const what = rng.pick(
        grows
          ? ["A town's population grows", "A savings account grows", "The number of users rises", "A price rises"]
          : [
              "A lake's fish stock falls",
              "A machine's value falls",
              "A lake's pollution level falls",
              "A car's value falls",
            ],
      );
      const b = tidy(grows ? 1 + r / 100 : 1 - r / 100);
      const item = number(
        `${what} by ${r} per cent each year, so it follows $A = A_0 \\times b^t$ with $t$ in years. What is $b$?`,
        b,
        {
          explanation: grows
            ? `Each year it becomes 100% + ${r}% = ${100 + r}% of what it was, so b = ${b}.`
            : `Each year it keeps 100% − ${r}% = ${100 - r}% of what it was, so b = ${b}.`,
          hints: [
            "After a year, what percentage of the old amount is the new one?",
            "Write that percentage as a decimal.",
          ],
          check: grows ? `1 + ${r} / 100` : `1 - ${r} / 100`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(b), [
          String(tidy(r / 100)),
          String(tidy(grows ? 1 - r / 100 : 1 + r / 100)),
          String(r),
          String(tidy(grows ? 1 + r / 10 : -r / 100)),
        ]),
      };
    },
  }),
  quick({
    id: "ex.growth-models.repeat",
    concept: "ex.growth-models",
    slot: "gm-model",
    seconds: 40,
    make(rng) {
      const f = rng.pick([2, 2, 3]);
      const word = f === 2 ? "doubles" : "triples";
      const d = rng.pick([1, 2, 3, 5]);
      const n = rng.int(2, f === 2 ? 5 : 4);
      const a0 = rng.pick([50, 100, 200, 250, 300, 400, 500, 1000]);
      const unit = rng.pick(["hours", "days", "years"]);
      const t = n * d;
      const value = a0 * f ** n;
      const item = number(
        `A quantity of ${commas(a0)} ${word} every ${d === 1 ? unit.slice(0, -1) : `${d} ${unit}`}. How much is there after ${t} ${unit}?`,
        value,
        {
          explanation: `${t} ${unit} is ${n} stretches of ${d === 1 ? `1 ${unit.slice(0, -1)}` : `${d} ${unit}`}, so the quantity is multiplied by ${f}${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"} = ${f ** n}: ${commas(a0)} × ${f ** n} = ${commas(value)}.`,
          hints: [`How many times does it ${word.slice(0, -1)} in ${t} ${unit}?`, `Each time multiplies by ${f}.`],
          check: `${a0} * ${f} ** (${t} // ${d})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(value), [
          String(a0 * f * n),
          String(a0 * f ** (n + 1)),
          String(a0 + a0 * (f - 1) * n),
          String(a0 * f ** t),
        ]),
      };
    },
  }),
  short({
    id: "ex.growth-models.half-life",
    concept: "ex.growth-models",
    slot: "gm-half-life",
    seconds: 75,
    make(rng) {
      const h = rng.pick([3, 4, 5, 6, 8, 10, 12, 20, 30]);
      const n = rng.int(2, 5);
      const unit = rng.pick(["hours", "days", "years", "minutes"]);
      const kind = rng.pick(["amount", "time"] as const);
      if (kind === "amount") {
        const a0 = 2 ** n * rng.pick([3, 5, 10, 25, 15]);
        const value = a0 / 2 ** n;
        return number(
          `A substance has a half-life of ${h} ${unit}. Of ${a0} grams, how many grams are left after ${n * h} ${unit}?`,
          value,
          {
            explanation: `${n * h} ${unit} is ${n} half-lives, so the amount halves ${n} times: ${a0} × (1/2)${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"} = ${a0} ÷ ${2 ** n} = ${value} grams.`,
            hints: [`How many half-lives are there in ${n * h} ${unit}?`, "Halve the amount that many times."],
            check: `${a0} * 0.5 ** (${n * h} / ${h})`,
          },
        );
      }
      const fraction = 2 ** n;
      return number(
        `A substance has a half-life of ${h} ${unit}. After how many ${unit} is $\\frac{1}{${fraction}}$ of it left?`,
        n * h,
        {
          explanation: `1/${fraction} = (1/2)${n === 2 ? "²" : n === 3 ? "³" : n === 4 ? "⁴" : "⁵"}, so it takes ${n} half-lives: ${n} × ${h} = ${n * h} ${unit}.`,
          hints: [`How many halvings make 1/${fraction}?`, "Each halving takes one half-life."],
          check: `[t for t in range(0, 1000) if 0.5 ** (t / ${h}) == 1 / ${fraction}][0]`,
        },
      );
    },
  }),
  short({
    id: "ex.growth-models.evaluate",
    concept: "ex.growth-models",
    slot: "gm-model",
    seconds: 75,
    make(rng) {
      const b = rng.pick([1.1, 1.2, 1.5, 0.9, 0.8, 0.5, 1.05]);
      const t = rng.int(2, 3);
      // 1.05 starts from 8000, so the answer is a whole number of things, as a count must be.
      const a0 = b === 1.05 ? 8000 : rng.pick([1000, 2000, 4000, 5000, 8000, 10000]);
      const value = tidy(a0 * b ** t, 4);
      const what = b > 1 ? rng.pick(["users", "cells", "visitors"]) : rng.pick(["fish", "deer", "trees"]);
      return number(`The number of ${what} follows $N = ${a0} \\times ${b}^t$. What is $N$ when $t = ${t}$?`, value, {
        explanation: `${b}${t === 2 ? "²" : "³"} = ${tidy(b ** t, 6)}, so N = ${commas(a0)} × ${tidy(b ** t, 6)} = ${value}.`,
        hints: [`Work out ${b}${t === 2 ? "²" : "³"} first.`, `Then multiply by ${commas(a0)}.`],
        check: `round(${a0} * ${b} ** ${t}, 4)`,
      });
    },
  }),
];

export const generators = generated(templates);
