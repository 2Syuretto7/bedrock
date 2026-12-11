import "server-only";
import { mistakes } from "@/content/algebra";
import { number, quick, short } from "@/content/make";
import { commas, plainFraction, texFraction, texNumber } from "@/content/shared";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

/** A number with a true minus sign, for an explanation. */
const sn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** A decimal without the noise of floating point. */
const tidy = (x: number, places = 6) => Number(x.toFixed(places));

/** b to a whole index k for LaTeX: a whole number, or 1 over one. */
const powerTex = (b: number, k: number) => (k >= 0 ? texNumber(b ** k) : `\\frac{1}{${texNumber(b ** -k)}}`);

/** The same for an explanation: 1/8. */
const powerText = (b: number, k: number) => (k >= 0 ? commas(b ** k) : `1/${commas(b ** -k)}`);

/** Python for b to a whole index k, exact enough for a logarithm. */
const powerPy = (b: number, k: number) => (k >= 0 ? String(b ** k) : `1 / ${b ** -k}`);

/** An index k in an explanation, bracketed when negative: 2^(−3). */
const raised = (b: number, k: number) => `${b}^${k < 0 ? `(${sn(k)})` : k}`;

/** A whole index k with b^k no more than a limit, never 0 or 1 unless allowed. */
function index(rng: Rng, b: number, limit = 100000) {
  const ks = Array.from({ length: 21 }, (_, i) => i - 6).filter((k) => k !== 0 && k !== 1 && b ** Math.abs(k) <= limit);
  return rng.pick(ks);
}

/** Whether n is a whole power of b. */
function powerOf(n: number, b: number): boolean {
  let v = 1;
  while (v < n) v *= b;
  return v === n;
}

const templates: Generator[] = [
  // What a logarithm is.
  quick({
    id: "ex.logarithms.value",
    concept: "ex.logarithms",
    slot: "lg-value",
    difficulty: -0.5,
    seconds: 30,
    make(rng) {
      const b = rng.pick([2, 3, 4, 5, 10]);
      const k = index(rng, b, b === 10 ? 1000000 : 1000);
      const item = number(`What is $\\log_{${b}} ${powerTex(b, k)}$?`, k, {
        explanation: `${raised(b, k)} = ${powerText(b, k)}, so the power of ${b} that gives ${powerText(b, k)} is ${sn(k)}.`,
        hints: [
          `Which power of ${b} is ${powerText(b, Math.abs(k))}?`,
          k < 0 ? "A negative index makes a reciprocal." : "Count the factors of the base.",
        ],
        check: `round(__import__('math').log(${powerPy(b, k)}, ${b}), 9)`,
      });
      const wrong =
        k > 0
          ? [String(b ** k / b), String(k + 1), String(-k), String(b * k)]
          : [String(-k), String(b ** -k), String(k - 1), String(-(b ** -k))];
      return { ...item, wrong: mistakes(String(k), wrong) };
    },
  }),
  quick({
    id: "ex.logarithms.inverse",
    concept: "ex.logarithms",
    slot: "lg-inverse",
    seconds: 30,
    make(rng) {
      const b = rng.pick([2, 3, 5, 7, 10, 12]);
      const kind = rng.pick(["log-of-power", "power-of-log", "one", "base"] as const);
      if (kind === "log-of-power") {
        const k = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13]);
        const item = number(`What is $\\log_{${b}} \\left(${b}^{${k}}\\right)$?`, k, {
          explanation: `A logarithm undoes a power of the same base: the power of ${b} that gives ${raised(b, k)} is ${sn(k)}.`,
          hints: ["log_b asks: which power of b gives this?", "The number inside is already a power of the base."],
          check: `round(__import__('math').log(${b} ** ${k}, ${b}), 9)`,
        });
        return { ...item, wrong: mistakes(String(k), [String(b * k), String(-k), String(k + 1), String(k - 1)]) };
      }
      if (kind === "power-of-log") {
        const n = rng.int(2, 60);
        const item = number(`What is $${b}^{\\log_{${b}} ${n}}$?`, n, {
          explanation: `log_${b} ${n} is the power of ${b} that gives ${n}, so raising ${b} to it gives ${n}: the power undoes the logarithm.`,
          hints: [`What does log_${b} ${n} mean, as a power of ${b}?`, "Each undoes the other."],
          check: `round(${b} ** __import__('math').log(${n}, ${b}), 6)`,
        });
        return { ...item, wrong: mistakes(String(n), [String(b), String(b * n), "1", String(n + b)]) };
      }
      const value = kind === "one" ? 0 : 1;
      const item = number(`What is $\\log_{${b}} ${kind === "one" ? 1 : b}$?`, value, {
        explanation:
          kind === "one"
            ? `${b}⁰ = 1, so the power of ${b} that gives 1 is 0, in every base.`
            : `${b}¹ = ${b}, so the power of ${b} that gives ${b} is 1, in every base.`,
        hints: ["Which power of the base gives this number?", kind === "one" ? "a⁰ = 1." : "a¹ = a."],
        check: `round(__import__('math').log(${kind === "one" ? 1 : b}, ${b}), 9)`,
      });
      return { ...item, wrong: mistakes(String(value), [String(1 - value), String(b), String(-1), "10"]) };
    },
  }),
  short({
    id: "ex.logarithms.between",
    concept: "ex.logarithms",
    slot: "lg-value",
    seconds: 60,
    make(rng) {
      const b = rng.pick([2, 3, 10]);
      const k = b === 10 ? rng.int(1, 6) : b === 3 ? rng.int(2, 7) : rng.int(3, 12);
      const lo = b ** k;
      const hi = b ** (k + 1);
      const n = b === 10 ? rng.int(2, 9) * lo + rng.pick([0, lo / 2]) : rng.int(lo + 1, hi - 1);
      return number(
        `$\\log_{${b}} ${texNumber(n)}$ lies between two whole numbers next to each other. What is the smaller of them?`,
        k,
        {
          explanation: `${raised(b, k)} = ${commas(lo)} and ${raised(b, k + 1)} = ${commas(hi)}, and ${commas(n)} lies between them, so log_${b} ${commas(n)} lies between ${k} and ${k + 1}.`,
          hints: [`Which powers of ${b} lie either side of ${commas(n)}?`, "A larger number has a larger logarithm."],
          check: `[k for k in range(0, 40) if ${b} ** k <= ${n} < ${b} ** (k + 1)][0]`,
        },
      );
    },
  }),
  short({
    id: "ex.logarithms.solve",
    concept: "ex.logarithms",
    slot: "lg-inverse",
    seconds: 60,
    make(rng) {
      const kind = rng.pick(["number", "base"] as const);
      if (kind === "number") {
        const b = rng.pick([2, 3, 4, 5, 10]);
        const k = rng.pick(b === 10 ? [-3, -2, -1, 2, 3, 4] : b === 3 || b === 5 ? [2, 3, 4] : [-2, -1, 2, 3, 4, 5]);
        const value = tidy(b ** k);
        return number(`$\\log_{${b}} x = ${k}$. What is $x$? Give a decimal if you need one.`, value, {
          explanation: `log_${b} x = ${sn(k)} means ${raised(b, k)} = x, so x = ${value}.`,
          hints: [
            "Write the logarithm as a power.",
            k < 0 ? "A negative index makes a reciprocal." : `Work out ${raised(b, k)}.`,
          ],
          check: `round(${b} ** ${k}, 9)`,
        });
      }
      const x = rng.int(2, 9);
      const k = rng.pick(x <= 4 ? [2, 3, 4] : [2, 3]);
      const n = x ** k;
      return number(`$\\log_x ${n} = ${k}$, with $x > 0$. What is $x$?`, x, {
        explanation: `log_x ${n} = ${k} means x^${k} = ${n}, so x is the ${k === 2 ? "square" : k === 3 ? "cube" : "fourth"} root of ${n}, which is ${x}.`,
        hints: ["Write the logarithm as a power.", `Which number to the power ${k} is ${n}?`],
        check: `[x for x in range(2, 100) if x ** ${k} == ${n}][0]`,
      });
    },
  }),

  // The laws of logarithms.
  quick({
    id: "ex.log-laws.combine",
    concept: "ex.log-laws",
    slot: "ll-combine",
    seconds: 40,
    make(rng) {
      const b = rng.pick([2, 3, 5, 6, 10]);
      const k = rng.int(2, b === 2 ? 6 : b === 10 ? 4 : 3);
      const target = b ** k;
      const divisors = Array.from({ length: target - 1 }, (_, i) => i + 2).filter(
        (d) => target % d === 0 && d * d < target && !powerOf(d, b),
      );
      const product = divisors.length > 0 && rng.int(0, 1) === 0;
      if (product) {
        const m = rng.pick(divisors);
        const n = target / m;
        const item = number(`What is $\\log_{${b}} ${texNumber(m)} + \\log_{${b}} ${texNumber(n)}$?`, k, {
          explanation: `Adding logarithms of one base multiplies the numbers: log_${b} ${commas(m)} + log_${b} ${commas(n)} = log_${b} ${commas(target)}, and ${b}^${k} = ${commas(target)}, so it is ${k}.`,
          hints: ["Join the two logarithms into one.", `Which power of ${b} is ${m} × ${n}?`],
          check: `round(__import__('math').log(${m}, ${b}) + __import__('math').log(${n}, ${b}), 9)`,
        });
        return { ...item, wrong: mistakes(String(k), [String(m + n), String(target), String(k - 1), String(k + 1)]) };
      }
      const d = rng.pick([2, 3, 5, 7].filter((v) => v !== b && b % v !== 0));
      const big = target * d;
      const item = number(`What is $\\log_{${b}} ${texNumber(big)} - \\log_{${b}} ${d}$?`, k, {
        explanation: `Taking away logarithms of one base divides the numbers: log_${b} ${commas(big)} − log_${b} ${d} = log_${b} ${commas(target)}, and ${b}^${k} = ${commas(target)}, so it is ${k}.`,
        hints: ["Join the two logarithms into one.", `Which power of ${b} is ${big} ÷ ${d}?`],
        check: `round(__import__('math').log(${big}, ${b}) - __import__('math').log(${d}, ${b}), 9)`,
      });
      return { ...item, wrong: mistakes(String(k), [String(target), String(big - d), String(k + 1), String(k - 1)]) };
    },
  }),
  quick({
    id: "ex.log-laws.power",
    concept: "ex.log-laws",
    slot: "ll-combine",
    seconds: 35,
    make(rng) {
      const b = rng.pick([2, 3, 5, 10]);
      const p = rng.int(2, b === 2 ? 5 : 3);
      const n = b ** p;
      const k = rng.int(2, 9);
      const value = p * k;
      const item = number(`What is $\\log_{${b}} \\left(${n}^{${k}}\\right)$?`, value, {
        explanation: `The power law brings the index down: log_${b}(${n}^${k}) = ${k} × log_${b} ${n} = ${k} × ${p} = ${value}.`,
        hints: [`What does the power law do with the index ${k}?`, `What is log_${b} ${n}?`],
        check: `round(${k} * __import__('math').log(${n}, ${b}), 9)`,
      });
      return { ...item, wrong: mistakes(String(value), [String(p + k), String(n * k), String(p ** k), String(k)]) };
    },
  }),
  short({
    id: "ex.log-laws.change",
    concept: "ex.log-laws",
    slot: "ll-change",
    seconds: 75,
    make(rng) {
      const r = rng.pick([2, 3, 5, 10]);
      const p = rng.int(2, r === 2 ? 5 : 3);
      const qs = Array.from({ length: 9 }, (_, i) => i + 1).filter((q) => q % p !== 0 && r ** q <= 100000);
      const q = rng.pick(qs);
      const b = r ** p;
      const n = r ** q;
      return {
        prompt: `What is $\\log_{${b}} ${n}$? Write it as a fraction in its simplest form.`,
        question: { kind: "expression" },
        key: { kind: "expression", expected: texFraction(q, p), form: "fraction" },
        explanation: `Both are powers of ${r}, so change to base ${r}: log_${b} ${n} = log_${r} ${n} ÷ log_${r} ${b} = ${q}/${p}${plainFraction(q, p) !== `${q}/${p}` ? ` = ${plainFraction(q, p)}` : ""}.`,
        hints: [`Write ${b} and ${n} as powers of ${r}.`, `log_${b} ${n} = log_${r} ${n} ÷ log_${r} ${b}.`],
        check: `__import__('fractions').Fraction(${q}, ${p})`,
      };
    },
  }),
  short({
    id: "ex.log-laws.expand",
    concept: "ex.log-laws",
    slot: "ll-change",
    seconds: 75,
    make(rng) {
      const a = rng.int(1, 5);
      const c = rng.int(1, 4);
      const kind = rng.pick(["over", "times", "root"] as const);
      const pow = (v: string, k: number) => (k === 1 ? v : `${v}^{${k}}`);
      const term = (k: number, v: string) => (k === 1 ? v : `${k}${v}`);
      const [inside, expected, check, say] =
        kind === "over"
          ? [
              `\\frac{${pow("x", a)}}{${pow("y", c)}}`,
              `${term(a, "p")}-${term(c, "q")}`,
              `${a}*p - ${c}*q`,
              "The quotient law splits it into a difference",
            ]
          : kind === "times"
            ? [
                `${pow("x", a)}${pow("y", c)}`,
                `${term(a, "p")}+${term(c, "q")}`,
                `${a}*p + ${c}*q`,
                "The product law splits it into a sum",
              ]
            : [
                `${pow("x", a)}\\sqrt{y}`,
                `${term(a, "p")}+\\frac{q}{2}`,
                `${a}*p + q/2`,
                "A square root is the power 1/2, and the product law splits it into a sum",
              ];
      return {
        prompt: `Let $p = \\log_b x$ and $q = \\log_b y$, for $x, y > 0$. Write $\\log_b ${inside}$ in terms of $p$ and $q$.`,
        question: { kind: "expression" },
        key: { kind: "expression", expected },
        explanation: `${say}, and the power law brings each index down in front of its logarithm.`,
        hints: ["Split the product or quotient first.", "Then bring each index down."],
        check,
      };
    },
  }),

  // Logarithmic scales.
  quick({
    id: "ex.log-scales.read",
    concept: "ex.log-scales",
    slot: "ls-read",
    seconds: 40,
    make(rng) {
      if (rng.int(0, 1) === 0) {
        const m = rng.int(-2, 2);
        const j = rng.int(1, 2);
        const low = tidy(10 ** m);
        const high = tidy(10 ** (m + 2 * j));
        const value = tidy(10 ** (m + j));
        const item = number(
          `On a logarithmic scale, a point lies exactly halfway between the marks ${texNumber(low)} and ${texNumber(high)}. What number does it stand for?`,
          value,
          {
            explanation: `A logarithmic scale places each number at its logarithm: ${commas(low)} at ${sn(m)} and ${commas(high)} at ${m + 2 * j}. Halfway is at ${m + j}, the place of ${commas(value)}. Each half of the way multiplies by the same factor, ${commas(10 ** j)}.`,
            hints: [
              `Where do ${commas(low)} and ${commas(high)} sit, as logarithms to base 10?`,
              "Halfway along the scale is halfway between the logarithms.",
            ],
            check: `round(10 ** ((__import__('math').log10(${low}) + __import__('math').log10(${high})) / 2), 9)`,
          },
        );
        const wrong = [tidy((low + high) / 2), tidy(high / 2), tidy(value * 10), tidy(value / 10)].map(String);
        return { ...item, wrong: mistakes(String(value), wrong) };
      }
      const m = rng.int(-1, 2);
      const n = rng.int(2, 4);
      const i = rng.int(1, n - 1);
      const step = rng.int(1, 3);
      const from = tidy(10 ** m);
      const to = tidy(10 ** (m + n));
      const at = tidy(10 ** (m + i));
      const room = n * step;
      const value = i * step;
      const item = number(
        `On a logarithmic scale, the marks ${texNumber(from)} and ${texNumber(to)} are ${room} cm apart. How far is the mark ${texNumber(at)} from the mark ${texNumber(from)}, in centimetres?`,
        value,
        {
          explanation: `From ${commas(from)} to ${commas(to)} is ${n} tenfold steps, so each step takes ${room} ÷ ${n} = ${step} cm. From ${commas(from)} to ${commas(at)} is ${i} of them, so ${value} cm.`,
          hints: [
            `How many tenfold steps are there from ${commas(from)} to ${commas(to)}?`,
            "Each tenfold step takes the same room.",
          ],
          check: `round(${room} * (__import__('math').log10(${at}) - __import__('math').log10(${from})) / (__import__('math').log10(${to}) - __import__('math').log10(${from})), 9)`,
        },
      );
      const ordinary = Number((((at - from) / (to - from)) * room).toFixed(2));
      const wrong = [ordinary, room - value, value + step, room / 2].map(String);
      return { ...item, wrong: mistakes(String(value), wrong) };
    },
  }),
  quick({
    id: "ex.log-scales.gradient",
    concept: "ex.log-scales",
    slot: "ls-power",
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["power", "exponential", "crossing"] as const);
      if (kind === "power") {
        const a = rng.pick([2, 3, 5, 7, 20, 100]);
        const k = rng.pick([-3, -2, -1, -0.5, 0.5, 1.5, 2, 3, 4]);
        const item = number(
          `On log axes both ways, the graph of $y = ${a}x^{${k}}$ is a straight line. What is its gradient?`,
          k,
          {
            explanation: `Taking logarithms, log y = log ${a} + ${sn(k)} log x, a straight line in log x of gradient ${sn(k)}. The power is the gradient; the ${a} only moves the line up or down.`,
            hints: ["Take logarithms of both sides.", "Which number multiplies log x?"],
            check: `round(__import__('math').log10(${a} * 100 ** ${k}) - __import__('math').log10(${a} * 10 ** ${k}), 9)`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [String(a), String(tidy(a * k)), String(k < 0 ? -k : k * 2), String(k + 1)]),
        };
      }
      if (kind === "exponential") {
        const a = rng.pick([2, 3, 4, 5, 7]);
        const k = rng.pick([-2, -1, 0.5, 2, 3]);
        const item = number(
          `With $x$ across on an ordinary scale and $\\log_{10} y$ up, the graph of $y = ${a} \\times 10^{${k}x}$ is a straight line. What is its gradient?`,
          k,
          {
            explanation: `Taking logarithms, log y = log ${a} + ${sn(k)}x, a straight line in x of gradient ${sn(k)}. Each step of 1 in x multiplies y by 10 to the power ${sn(k)}.`,
            hints: ["Take logarithms of both sides.", `What is log of 10 to the power ${sn(k)}x?`],
            check: `round(__import__('math').log10(${a} * 10 ** (${k} * 2)) - __import__('math').log10(${a} * 10 ** (${k} * 1)), 9)`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [
            String(a),
            String(tidy(a * k)),
            String(tidy(10 * k)),
            String(k < 0 ? -k : k + 1),
          ]),
        };
      }
      const c = rng.int(1, 4);
      const a = 10 ** c;
      const k = rng.pick([-3, -2, -1, 2, 3]);
      const item = number(
        `With $\\log_{10} x$ across and $\\log_{10} y$ up, the graph of $y = ${texNumber(a)}x^{${k}}$ is a straight line. Where does it cross the vertical axis, $\\log_{10} x = 0$?`,
        c,
        {
          explanation: `Taking logarithms, log y = log ${commas(a)} + ${sn(k)} log x = ${c} + ${sn(k)} log x. Where log x = 0, log y = ${c}: the axes count logarithms, so the line crosses at ${c}, the place of ${commas(a)}.`,
          hints: ["Take logarithms of both sides.", "What is log y when log x = 0, that is when x = 1?"],
          check: `round(__import__('math').log10(${a} * 1 ** ${k}), 9)`,
        },
      );
      return { ...item, wrong: mistakes(String(c), [String(a), String(k), String(c + k), "0"]) };
    },
  }),
  short({
    id: "ex.log-scales.power",
    concept: "ex.log-scales",
    slot: "ls-power",
    seconds: 90,
    make(rng) {
      const k = rng.pick([-1, 1, 2, 3]);
      const a = rng.pick([2, 3, 4, 5, 6, 8]);
      const p = k === 3 ? 0 : rng.int(0, 1);
      const [x1, x2, x3] = [p, p + 1, p + 2].map((e) => 10 ** e);
      const [y1, y2, y3] = [x1, x2, x3].map((x) => tidy(a * x ** k));
      if (rng.int(0, 1) === 0) {
        return number(
          `The points $(${texNumber(x1)}, ${texNumber(y1)})$ and $(${texNumber(x2)}, ${texNumber(y2)})$ lie on the graph of a power law $y = ax^k$. What is $y$ when $x = ${texNumber(x3)}$?`,
          y3,
          {
            explanation: `On log axes the points rise by log ${commas(y2)} − log ${commas(y1)} = ${sn(k)} over one tenfold step in x, so k = ${sn(k)}: each tenfold step in x multiplies y by 10 to the power ${sn(k)}. One more step from x = ${commas(x2)} to ${commas(x3)} gives y = ${commas(y3)}.`,
            hints: ["The power is the gradient on log axes both ways.", "What does one tenfold step in x do to y?"],
            check: `round(${y2} * (${x3} / ${x2}) ** ((__import__('math').log10(${y2}) - __import__('math').log10(${y1})) / (__import__('math').log10(${x2}) - __import__('math').log10(${x1}))), 9)`,
          },
        );
      }
      return number(
        `The points $(${texNumber(x1)}, ${texNumber(y1)})$ and $(${texNumber(x3)}, ${texNumber(y3)})$ lie on the graph of a power law $y = ax^k$. What is $k$?`,
        k,
        {
          explanation: `On log axes the gradient between the points is k: log ${commas(y3)} − log ${commas(y1)} = ${2 * k}, over log ${commas(x3)} − log ${commas(x1)} = 2, so k = ${sn(k)}.`,
          hints: [
            "The power is the gradient on log axes both ways.",
            "Work out the change in log y over the change in log x.",
          ],
          check: `round((__import__('math').log10(${y3}) - __import__('math').log10(${y1})) / (__import__('math').log10(${x3}) - __import__('math').log10(${x1})), 9)`,
        },
      );
    },
  }),
];

export const generators = generated(templates);
