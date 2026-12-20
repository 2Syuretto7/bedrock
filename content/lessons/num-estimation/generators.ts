import "server-only";
import { number, output, program, quick, short, slow } from "@/content/make";
import { commas, pyFloat, texNumber } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { generated, type Generator } from "@/engine/learn/items";

/** A whole number rounded to one significant figure, school style. */
const oneFigure = (n: number) => {
  const step = 10 ** (String(n).length - 1);
  return Math.round(n / step) * step;
};

/** A whole number whose second digit is not 5, so rounding to one figure is never a tie. */
function noTie(rng: Rng, lo: number, hi: number) {
  let n = rng.int(lo, hi);
  while (String(n)[1] === "5") n = rng.int(lo, hi);
  return n;
}

const PREFIXES = [
  ["kilo", 3],
  ["mega", 6],
  ["giga", 9],
  ["tera", 12],
] as const;

/** Questions on Rounding and estimation, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.rounding.figures-places",
    concept: "num.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-error",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      if (form === 0) {
        const figures = rng.int(1, 3);
        let n = rng.int(10_000, 999_999);
        const step = 10 ** (String(n).length - figures);
        while (n % step === step / 2) n += 1;
        const value = Math.round(n / step) * step;
        return {
          prompt: `Round $${texNumber(n)}$ to ${figures} significant figure${figures === 1 ? "" : "s"}.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Keep the first ${figures} digit${figures === 1 ? "" : "s"}, look at the next one to decide whether to round up, and fill the rest with zeros: ${commas(n)} becomes ${commas(value)}.`,
          hints: [
            "Significant figures count from the first digit that is not zero.",
            "Look at the digit just after the last one you keep: 5 or more rounds up.",
          ],
          check: `round(${n}, -${String(n).length - figures})`,
        };
      }
      if (form === 1) {
        let t = rng.int(1001, 99999);
        if (t % 10 === 0 || t % 10 === 5) t += 1;
        const shown = (t / 1000).toFixed(3);
        const value = Math.round(t / 10) / 100;
        return {
          prompt: `Round ${shown} to 2 decimal places.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Keep two digits after the point and look at the third: ${shown} rounds to ${value.toFixed(2)}.`,
          hints: ["Look at the third digit after the point.", "5 or more rounds the second digit up."],
        };
      }
      let m = rng.int(1000, 9949);
      if (m % 100 === 50) m += 1;
      const zeros = rng.int(2, 4);
      const x = m / 10 ** (3 + zeros);
      const value = Math.round(m / 100) / 10 ** (1 + zeros);
      return {
        prompt: `Round ${x.toFixed(3 + zeros)} to 2 significant figures.`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `The zeros at the front are not significant; they only place the digits. Keep the first two digits that are not zero and round: ${x.toFixed(3 + zeros)} becomes ${value.toFixed(1 + zeros)}.`,
        hints: [
          "Zeros at the front of a decimal are not significant.",
          "Keep the first two digits that are not zero, then look at the next.",
        ],
      };
    },
  },
  {
    id: "num.scientific-notation.convert",
    concept: "num.scientific-notation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-python",
    version: "1",
    make(rng) {
      const form = rng.int(0, 2);
      const m = rng.int(1, 9) * 10 + rng.int(1, 9);
      const mantissa = `${Math.floor(m / 10)}.${m % 10}`;
      if (form === 0) {
        const n = rng.int(-4, 7);
        const value = n >= 1 ? m * 10 ** (n - 1) : m / 10 ** (1 - n);
        return {
          prompt: `Write $${mantissa} \\times 10^{${n}}$ as an ordinary number.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Multiplying by 10 to the power ${n} moves the point ${Math.abs(n)} place${Math.abs(n) === 1 ? "" : "s"} to the ${n >= 0 ? "right" : "left"}: ${mantissa} × 10^${n} = ${n >= 1 ? commas(value) : value}.`,
          hints: [
            "A positive power moves the point right; a negative power moves it left.",
            "Fill any gaps with zeros.",
          ],
          check: `${mantissa}e${n}`,
        };
      }
      if (form === 1) {
        const n = rng.int(-5, 9);
        const shown = n >= 1 ? commas(m * 10 ** (n - 1)) : (m / 10 ** (1 - n)).toFixed(1 - n);
        return {
          prompt: `Written in scientific notation, ${shown} is $${mantissa} \\times 10^{n}$. What is $n$?`,
          question: { kind: "number" },
          key: { kind: "number", value: n },
          explanation: `Move the point until one digit that is not zero is in front of it: that takes ${Math.abs(n)} place${Math.abs(n) === 1 ? "" : "s"} ${n >= 0 ? "to the left" : "to the right"}, so n is ${n}.`,
          hints: [
            "How many places must the point move to leave one digit in front of it?",
            "Numbers below 1 have a negative power.",
          ],
        };
      }
      const [big, bigPower] = rng.pick(PREFIXES.slice(1));
      const [small, smallPower] = rng.pick(PREFIXES.filter(([, p]) => p < bigPower));
      const count = rng.int(2, 9);
      const value = count * 10 ** (bigPower - smallPower);
      return {
        prompt: `How many ${small}bytes are there in ${count} ${big}bytes?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `${big} is 10^${bigPower} and ${small} is 10^${smallPower}, so each ${big}byte is 10^${bigPower - smallPower} ${small}bytes, and ${count} of them make ${commas(value)}.`,
        hints: ["kilo is 10³, mega 10⁶, giga 10⁹ and tera 10¹².", "Divide the powers of ten: subtract the exponents."],
        check: `${count} * 10 ** ${bigPower - smallPower}`,
      };
    },
  },
  {
    id: "num.estimation.estimate-error",
    concept: "num.estimation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "est-prime",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const a = noTie(rng, 110, 9_400);
        const b = noTie(rng, 11, 940);
        const value = oneFigure(a) * oneFigure(b);
        return {
          prompt: `Estimate $${texNumber(a)} \\times ${texNumber(b)}$ by rounding each number to 1 significant figure first.`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `${commas(a)} is about ${commas(oneFigure(a))} and ${commas(b)} is about ${commas(oneFigure(b))}, so the product is about ${commas(value)}. The exact answer, ${commas(a * b)}, is close.`,
          hints: [
            "Round each number to its first digit, with zeros after.",
            "Multiply the first digits, then put back the zeros.",
          ],
          check: `round(${a}, -${String(a).length - 1}) * round(${b}, -${String(b).length - 1})`,
        };
      }
      const truth = 20 * rng.int(2, 15);
      const percent = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
      const over = rng.next() < 0.5;
      const estimate = (truth * (100 + (over ? percent : -percent))) / 100;
      return {
        prompt: `An estimate of ${estimate} is made for a true value of ${truth}. What is the relative error, as a percentage?`,
        question: { kind: "number" },
        key: { kind: "number", value: percent },
        explanation: `The absolute error is |${estimate} − ${truth}| = ${Math.abs(estimate - truth)}. Divided by the true value, ${truth}, that is ${Math.abs(estimate - truth) / truth}, or ${percent} per cent.`,
        hints: [
          "Find the absolute error first: the size of the miss.",
          "Divide by the true value, then multiply by 100.",
        ],
        check: `abs(${estimate} - ${truth}) / ${truth} * 100`,
      };
    },
  },
];

const MATH = '__import__("math")';
/** A string of digits whose digit at `at` is not 5, so rounding there is never a tie. */
const digitsNoFive = (rng: Rng, length: number, at: number) =>
  Array.from({ length }, (_, i) =>
    i === 0 ? rng.int(1, 9) : i === at ? rng.pick([0, 1, 2, 3, 4, 6, 7, 8, 9]) : rng.int(0, 9),
  ).join("");
/** A number in scientific notation for LaTeX. */
const sci = (a: number | string, n: number) => `${a} \\times 10^{${n}}`;

const more: Generator[] = [
  // Rounding with purpose.
  quick({
    id: "num.rounding.whole-figures",
    concept: "num.rounding",
    slot: "est-sigfig",
    make(rng) {
      const length = rng.int(4, 7);
      const k = rng.int(1, 3);
      const text = digitsNoFive(rng, length, k);
      const n = Number(text);
      const step = 10 ** (length - k);
      const value = Math.round(n / step) * step;
      return number(`Round ${commas(n)} to ${k} significant figure${k === 1 ? "" : "s"}.`, value, {
        explanation: `Keep the first ${k} digit${k === 1 ? "" : "s"}, ${text.slice(0, k)}. The next digit is ${text[k]}, so ${Number(text[k]) >= 5 ? "round up" : "leave them as they are"}, and fill the remaining places with zeros: ${commas(value)}.`,
        hints: [
          `Keep ${k} digit${k === 1 ? "" : "s"} from the left.`,
          "Look at the next digit: 5 or more rounds up. Zeros keep the number's size.",
        ],
        check: `round(${n}, ${-(length - k)})`,
      });
    },
  }),
  quick({
    id: "num.rounding.small-figures",
    concept: "num.rounding",
    slot: "est-sigfig",
    make(rng) {
      const zeros = rng.int(1, 4);
      const k = rng.int(1, 3);
      const digits = digitsNoFive(rng, k + 2, k);
      const text = `0.${"0".repeat(zeros)}${digits}`;
      const x = Number(text);
      const value = Number(x.toPrecision(k));
      return number(`Round ${text} to ${k} significant figure${k === 1 ? "" : "s"}.`, value, {
        explanation: `The zeros at the front only place the digits, so they are not significant. Keep ${digits.slice(0, k)}, look at the next digit, ${digits[k]}, and ${Number(digits[k]) >= 5 ? "round up" : "leave it"}: ${value}.`,
        hints: [
          "Start counting at the first digit that is not zero.",
          "Look at the digit after the last one you keep.",
        ],
        check: `float(f"{${text}:.${k}g}")`,
      });
    },
  }),
  quick({
    id: "num.rounding.places",
    concept: "num.rounding",
    slot: "est-sigfig",
    make(rng) {
      const d = rng.int(1, 3);
      const whole = rng.int(0, 99);
      const decimals = digitsNoFive(rng, d + 2, d).replace(/^./, String(rng.int(0, 9)));
      const text = `${whole}.${decimals}`;
      const x = Number(text);
      const value = Number(x.toFixed(d));
      return number(`Round ${text} to ${d} decimal place${d === 1 ? "" : "s"}.`, value, {
        explanation: `Keep ${d} digit${d === 1 ? "" : "s"} after the point. The next digit is ${decimals[d]}, so ${Number(decimals[d]) >= 5 ? "round up" : "leave it"}: ${value}.`,
        hints: ["Decimal places count digits after the point.", "5 or more rounds up."],
        check: `round(${text}, ${d})`,
      });
    },
  }),
  quick({
    id: "num.rounding.python-tens",
    concept: "num.rounding",
    slot: "est-python",
    make(rng) {
      const k = rng.int(1, 3);
      const length = k + rng.int(1, 3);
      const text = digitsNoFive(rng, length, length - k);
      const n = Number(text);
      const step = 10 ** k;
      return output(`print(round(${n}, -${k}))\n`, String(Math.round(n / step) * step), {
        explanation: `A negative number of digits rounds to the left of the point: -${k} rounds to the nearest ${commas(step)}. ${n} becomes ${Math.round(n / step) * step}.`,
        hints: [
          `round(n, -${k}) rounds to the nearest ${commas(step)}.`,
          "Look at the digit just right of where you cut.",
        ],
      });
    },
  }),
  quick({
    id: "num.rounding.absolute-error",
    concept: "num.rounding",
    slot: "est-error",
    make(rng) {
      const truth = rng.int(1000, 99999);
      const estimate =
        Number(String(truth).slice(0, 1) + "0".repeat(String(truth).length - 1)) +
        rng.pick([0, 1]) * 10 ** (String(truth).length - 1);
      return number(
        `You estimate ${commas(truth)} as ${commas(estimate)}. What is the absolute error?`,
        Math.abs(estimate - truth),
        {
          explanation: `The absolute error is the distance between the estimate and the true value: |${estimate} − ${truth}| = ${Math.abs(estimate - truth)}.`,
          hints: ["Subtract one from the other.", "Only the size of the miss matters, so drop any minus sign."],
          check: `abs(${estimate} - ${truth})`,
        },
      );
    },
  }),
  short({
    id: "num.rounding.relative-error",
    seconds: 75,
    concept: "num.rounding",
    slot: "est-error",
    make(rng) {
      let truth: number;
      let estimate: number;
      let pct: number;
      do {
        truth = rng.int(1000, 99999);
        const step = 10 ** (String(truth).length - 1);
        estimate = Math.round(truth / step) * step;
        pct = (Math.abs(estimate - truth) / truth) * 100;
      } while (Math.abs(pct - Math.floor(pct) - 0.5) < 0.02 || estimate === truth);
      return number(
        `You round ${commas(truth)} to ${commas(estimate)}. What is the relative error, in per cent, to the nearest whole number?`,
        Math.round(pct),
        {
          explanation: `The absolute error is ${Math.abs(estimate - truth)}. Dividing by the true value, ${truth}, gives about ${(pct / 100).toFixed(4)}, which is ${pct.toFixed(2)} per cent, or ${Math.round(pct)} to the nearest whole number.`,
          hints: ["First find the absolute error.", "Divide by the true value, then multiply by 100."],
          check: `round(abs(${estimate} - ${truth}) / ${truth} * 100)`,
        },
      );
    },
  }),
  short({
    id: "num.rounding.lowest",
    seconds: 75,
    concept: "num.rounding",
    slot: "est-sigfig",
    make(rng) {
      const k = rng.int(1, 3);
      const length = k + rng.int(1, 3);
      const kept = rng.int(10 ** (k - 1) + 1, 10 ** k - 1);
      const step = 10 ** (length - k);
      const shown = kept * step;
      const low = shown - step / 2;
      return number(
        `A whole number, rounded to ${k} significant figure${k === 1 ? "" : "s"}, is ${commas(shown)}. What is the smallest it could have been?`,
        low,
        {
          explanation: `Rounding to ${k} significant figure${k === 1 ? "" : "s"} here rounds to the nearest ${commas(step)}. Anything from ${commas(low)} up rounds to ${commas(shown)}, because 5 or more rounds up, and ${commas(low - 1)} would round down.`,
          hints: [`To the nearest what is ${commas(shown)} rounded?`, "Halfway rounds up."],
          check: `${shown} - ${step} // 2`,
        },
      );
    },
  }),
  short({
    id: "num.rounding.drift",
    seconds: 90,
    concept: "num.rounding",
    slot: "est-error",
    difficulty: 1,
    make(rng) {
      const a = Number(digitsNoFive(rng, 3, 1));
      const b = Number(digitsNoFive(rng, 2, 1));
      const ra = Math.round(a / 100) * 100;
      const rb = Math.round(b / 10) * 10;
      return number(
        `Round ${a} and ${b} to 1 significant figure each, then multiply. How far is that from the exact product ${a} × ${b}? Give the absolute error.`,
        Math.abs(ra * rb - a * b),
        {
          explanation: `${a} rounds to ${ra} and ${b} to ${rb}. ${ra} × ${rb} = ${ra * rb}, and the exact product is ${a * b}, so the estimate is off by ${Math.abs(ra * rb - a * b)}. Rounding errors grow when the rounded numbers are multiplied.`,
          hints: ["Round each number first, then multiply.", "Then work out the exact product and subtract."],
          check: `abs(${ra} * ${rb} - ${a} * ${b})`,
        },
      );
    },
  }),
  slow({
    id: "num.rounding.write-round",
    concept: "num.rounding",
    slot: "est-python",
    make(rng) {
      const d = rng.int(1, 3);
      const x = Number(`${rng.int(1, 99)}.${digitsNoFive(rng, d + 2, d).replace(/^./, String(rng.int(0, 9)))}`);
      const n = Number(digitsNoFive(rng, 6, 3));
      const nearest = Math.round(n / 1000) * 1000;
      return program(
        `Use \`round\` to print \`x\` rounded to ${d} decimal place${d === 1 ? "" : "s"}, then on the next line \`n\` rounded to the nearest thousand.`,
        {
          fileName: "rounding.py",
          starterCode: `x = ${x}\nn = ${n}\nprint(x)\nprint(n)\n`,
          tests: `def test_values_unchanged():\n    expect_equal((x, n), (${x}, ${n}))\n\n\ndef test_places():\n    expect_equal(output().split("\\n")[0], str(round(${x}, ${d})))\n\n\ndef test_thousands():\n    expect_equal(output().split("\\n")[1], "${nearest}")\n\n\ndef test_with_other_values():\n    for x, n in [(3.14159, 2500), (12.0, 999), (0.98765, 123456)]:\n        ran = run_with(x=x, n=n)\n        expect_equal(ran.output, f"{round(x, ${d})}\\n{round(n, -3)}\\n", f"what it prints, with x = {x} and n = {n}")\n`,
        },
        `x = ${x}\nn = ${n}\nprint(round(x, ${d}))\nprint(round(n, -3))\n`,
        [
          "round(x, 2) keeps two places after the point.",
          "A negative number of digits rounds to tens, hundreds or thousands.",
        ],
      );
    },
  }),

  // Scientific notation.
  quick({
    id: "num.scientific-notation.big",
    concept: "num.scientific-notation",
    slot: "est-exponent",
    make(rng) {
      const length = rng.int(4, 13);
      const n = Number(
        String(rng.int(1, 9)) +
          Array.from({ length: length - 1 }, () => (rng.next() < 0.5 ? 0 : rng.int(0, 9))).join(""),
      );
      return number(
        `Written in scientific notation as $a \\times 10^{n}$, with $1 \\le a < 10$, what is $n$ for ${commas(n)}?`,
        length - 1,
        {
          explanation: `${commas(n)} has ${length} digits, so the point moves ${length - 1} places to give a number between 1 and 10: n is ${length - 1}.`,
          hints: ["Count the digits.", "The point moves until one digit is left in front of it."],
          check: `len(str(${n})) - 1`,
        },
      );
    },
  }),
  quick({
    id: "num.scientific-notation.small",
    concept: "num.scientific-notation",
    slot: "est-exponent",
    make(rng) {
      const zeros = rng.int(0, 6);
      const text = `0.${"0".repeat(zeros)}${rng.int(1, 9)}${rng.int(0, 9)}`;
      return number(
        `Written in scientific notation as $a \\times 10^{n}$, with $1 \\le a < 10$, what is $n$ for ${text}?`,
        -(zeros + 1),
        {
          explanation: `The point moves ${zeros + 1} place${zeros === 0 ? "" : "s"} to the right to give a number between 1 and 10, so n is −${zeros + 1}.`,
          hints: [
            "How many places must the point move to put one digit before it?",
            "Moving right means a negative power.",
          ],
          check: `${MATH}.floor(${MATH}.log10(${text}))`,
        },
      );
    },
  }),
  quick({
    id: "num.scientific-notation.multiply",
    concept: "num.scientific-notation",
    slot: "est-product",
    make(rng) {
      const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
      const [m, n] = [rng.int(-6, 9), rng.int(-6, 9)];
      const carry = a * b >= 10 ? 1 : 0;
      return number(
        `$(${sci(a, m)}) \\times (${sci(b, n)})$ in scientific notation is $a \\times 10^{n}$. What is $n$?`,
        m + n + carry,
        {
          explanation: `Multiply the numbers and the powers separately: ${a} × ${b} = ${a * b}, and the exponents add, ${m} + ${n} = ${m + n}. ${carry ? `${a * b} is 10 or more, so it becomes ${(a * b) / 10} × 10, adding one more to the power: ${m + n + 1}.` : `${a * b} is already between 1 and 10, so n is ${m + n}.`}`,
          hints: ["Multiply the front numbers, and add the powers.", "Is the front number still less than 10?"],
          check: `${MATH}.floor(${MATH}.log10(${a * b})) + ${m} + ${n}`,
        },
      );
    },
  }),
  quick({
    id: "num.scientific-notation.write-out",
    concept: "num.scientific-notation",
    slot: "est-exponent",
    make(rng) {
      const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
      const k = rng.int(2, 8);
      const value = (a * 10 + b) * 10 ** (k - 1);
      return number(`Write $${sci(`${a}.${b}`, k)}$ as an ordinary number.`, value, {
        explanation: `Times 10 to the ${k} moves the point ${k} places to the right: ${a}.${b} becomes ${commas(value)}.`,
        hints: [`Move the point ${k} places to the right.`, "Fill the empty places with zeros."],
        check: `${a * 10 + b} * 10 ** ${k - 1}`,
      });
    },
  }),
  short({
    id: "num.scientific-notation.divide",
    seconds: 75,
    concept: "num.scientific-notation",
    slot: "est-product",
    make(rng) {
      const b = rng.int(1, 9);
      const a = rng.int(1, 9);
      const [m, n] = [rng.int(-4, 12), rng.int(-6, 8)];
      const borrow = a < b ? 1 : 0;
      return number(
        `$(${sci(a, m)}) \\div (${sci(b, n)})$ in scientific notation is $c \\times 10^{p}$. What is $p$?`,
        m - n - borrow,
        {
          explanation: `Divide the numbers and the powers separately: ${a} ÷ ${b}, and the exponents subtract, ${m} − (${n}) = ${m - n}. ${borrow ? `${a} ÷ ${b} is less than 1, so it is written as ten times itself times 10 to the −1, taking one from the power: ${m - n - 1}.` : `${a} ÷ ${b} is between 1 and 10, so p is ${m - n}.`}`,
          hints: ["Subtract the powers.", "Is the front number between 1 and 10, or less than 1?"],
          check: `${MATH}.floor(${MATH}.log10(${a} / ${b})) + ${m} - (${n})`,
        },
      );
    },
  }),
  short({
    id: "num.scientific-notation.python",
    seconds: 90,
    concept: "num.scientific-notation",
    slot: "est-python",
    make(rng) {
      const a = rng.int(1, 9);
      const k = rng.int(3, 12);
      const b = rng.int(1, 9);
      const d = rng.int(0, 9);
      const j = rng.int(2, 6);
      return output(
        `print(${a}e${k})\nprint(f"{${b}.${d}e-${j}:.1e}")\n`,
        `${pyFloat(a * 10 ** k)}\n${b}.${d}e-0${j}`,
        {
          explanation: `${a}e${k} is ${a} × 10 to the ${k}, always a float, so it prints in full with .0. The .1e format writes a number in scientific notation with one digit after the point.`,
          hints: [
            "Is a number written with e an int or a float?",
            "Python writes the power in .1e with at least two digits.",
          ],
        },
      );
    },
  }),
  short({
    id: "num.scientific-notation.prefixes",
    seconds: 75,
    concept: "num.scientific-notation",
    slot: "est-gpu",
    make(rng) {
      const units = [
        ["kilobytes", 3],
        ["megabytes", 6],
        ["gigabytes", 9],
        ["terabytes", 12],
      ] as const;
      const i = rng.int(1, 3);
      const j = rng.int(0, i - 1);
      const x = rng.int(2, 80);
      const value = x * 10 ** (units[i][1] - units[j][1]);
      return number(`How many ${units[j][0]} are there in ${x} ${units[i][0]}, using the powers of ten?`, value, {
        explanation: `${units[i][0]} are 10 to the ${units[i][1]} bytes and ${units[j][0]} are 10 to the ${units[j][1]}, so each is 10 to the ${units[i][1] - units[j][1]} of the smaller unit: ${x} × ${commas(10 ** (units[i][1] - units[j][1]))} = ${commas(value)}.`,
        hints: ["Write each unit as a power of ten.", "Subtract the powers to see how many of one fit in the other."],
        check: `${x} * 10 ** ${units[i][1]} // 10 ** ${units[j][1]}`,
      });
    },
  }),
  short({
    id: "num.scientific-notation.per-hour",
    seconds: 75,
    concept: "num.scientific-notation",
    slot: "est-product",
    make(rng) {
      const a = rng.int(1, 9);
      const k = rng.int(12, 16);
      const product = a * 36;
      const n = k + 2 + (product >= 100 ? 2 : 1);
      return number(
        `A GPU does about $${sci(a, k)}$ operations a second. An hour is $${sci("3.6", 3)}$ seconds. Written as $c \\times 10^{n}$, how many operations does it do in an hour? Give $n$.`,
        n,
        {
          explanation: `Multiply the fronts, ${a} × 3.6 = ${(a * 3.6).toFixed(1)}, and add the powers, ${k} + 3 = ${k + 3}. ${a * 3.6 >= 10 ? `${(a * 3.6).toFixed(1)} is 10 or more, so the power goes up by one more, to ${k + 4}.` : `${(a * 3.6).toFixed(1)} is between 1 and 10, so n is ${k + 3}.`}`,
          hints: ["Multiply the front numbers and add the powers.", "Is the front number still below 10?"],
          check: `${MATH}.floor(${MATH}.log10(${a} * 36)) + ${k} + 2`,
        },
      );
    },
  }),

  // Orders of magnitude and estimates.
  quick({
    id: "num.estimation.product",
    concept: "num.estimation",
    slot: "est-year",
    make(rng) {
      const a = noTie(rng, 11, 9999);
      const b = noTie(rng, 11, 999);
      return number(
        `Estimate ${commas(a)} × ${commas(b)} by rounding each number to 1 significant figure. What is your estimate?`,
        oneFigure(a) * oneFigure(b),
        {
          explanation: `${commas(a)} rounds to ${commas(oneFigure(a))} and ${commas(b)} to ${commas(oneFigure(b))}. Their product is ${commas(oneFigure(a) * oneFigure(b))}. The exact answer is ${commas(a * b)}.`,
          hints: [
            "Round each number to its first digit, with zeros after.",
            "Multiply the first digits, then count the zeros.",
          ],
          check: `round(${a}, ${1 - String(a).length}) * round(${b}, ${1 - String(b).length})`,
        },
      );
    },
  }),
  quick({
    id: "num.estimation.powers-of-two",
    concept: "num.estimation",
    slot: "est-prime",
    make(rng) {
      const j = rng.int(2, 30);
      return number(`Using $2^{10} \\approx 10^{3}$, write $2^{${10 * j}}$ as roughly $10^{n}$. What is $n$?`, 3 * j, {
        explanation: `2 to the ${10 * j} is (2 to the 10) to the ${j}, which is roughly (10 to the 3) to the ${j}, so 10 to the ${3 * j}.`,
        hints: [`${10 * j} is ${j} lots of 10.`, "Each 2 to the 10 is about 10 to the 3."],
        check: `${10 * j} // 10 * 3`,
      });
    },
  }),
  quick({
    id: "num.estimation.memory",
    concept: "num.estimation",
    slot: "est-gpu",
    make(rng) {
      const n = rng.pick([1, 2, 3, 7, 8, 13, 34, 70, 175]);
      const bytes = rng.pick([1, 2, 4]);
      return number(
        `A model has ${n} billion parameters, each stored in ${bytes} byte${bytes === 1 ? "" : "s"}. Roughly how many gigabytes do the parameters need?`,
        n * bytes,
        {
          explanation: `${n} billion is ${n} × 10 to the 9, and a gigabyte is 10 to the 9 bytes, so ${n} billion parameters at ${bytes} byte${bytes === 1 ? "" : "s"} each take ${n * bytes} GB.`,
          hints: [
            "A billion is 10 to the 9, and so is a giga.",
            "Multiply the number of billions by the bytes for each.",
          ],
          check: `${n} * 10 ** 9 * ${bytes} // 10 ** 9`,
        },
      );
    },
  }),
  quick({
    id: "num.estimation.quotient",
    concept: "num.estimation",
    slot: "est-year",
    make(rng) {
      let [top, bottom, shift] = [2, 2, 1];
      do {
        [top, bottom, shift] = [rng.int(1, 9), rng.int(2, 9), rng.int(1, 3)];
      } while ((top * 10 ** shift) % bottom !== 0);
      const k = rng.int(1, 2);
      const B = bottom * 10 ** k;
      const A = top * 10 ** (k + shift);
      const nudge = (x: number) => x + Math.round((rng.next() - 0.5) * 0.3 * 10 ** (String(x).length - 1));
      let a = nudge(A);
      let b = nudge(B);
      if (oneFigure(a) !== A) a = A + 1;
      if (oneFigure(b) !== B) b = B + 1;
      return number(`Estimate ${commas(a)} ÷ ${commas(b)} by rounding each number to 1 significant figure.`, A / B, {
        explanation: `${commas(a)} rounds to ${commas(A)} and ${commas(b)} to ${commas(B)}. ${commas(A)} ÷ ${commas(B)} = ${commas(A / B)}.`,
        hints: ["Round each number to its first digit, with zeros after.", "Cancel zeros before dividing."],
        check: `round(${a}, ${1 - String(a).length}) // round(${b}, ${1 - String(b).length})`,
      });
    },
  }),
  quick({
    id: "num.estimation.digits",
    concept: "num.estimation",
    slot: "est-prime",
    make(rng) {
      const j = rng.int(2, 30);
      return number(`Using $2^{10} \\approx 10^{3}$, about how many digits does $2^{${10 * j}}$ have?`, 3 * j + 1, {
        explanation: `2 to the ${10 * j} is about 10 to the ${3 * j}, and 10 to the ${3 * j} is a 1 followed by ${3 * j} zeros: ${3 * j + 1} digits.`,
        hints: ["Turn the power of 2 into a power of 10 first.", "How many digits does 10 to the 3 have?"],
        check: `len(str(2 ** ${10 * j}))`,
      });
    },
  }),
  short({
    id: "num.estimation.gpus",
    seconds: 75,
    concept: "num.estimation",
    slot: "est-gpu",
    make(rng) {
      const n = rng.pick([7, 8, 13, 34, 70, 175, 405]);
      const bytes = rng.pick([1, 2, 4]);
      const memory = rng.pick([24, 40, 48, 80]);
      const need = Math.ceil((n * bytes) / memory);
      return number(
        `A model has ${n} billion parameters, each in ${bytes} byte${bytes === 1 ? "" : "s"}, and each GPU holds ${memory} GB. Counting only the parameters, how many GPUs does it need at least?`,
        need,
        {
          explanation: `The parameters take ${n} × ${bytes} = ${n * bytes} GB. ${n * bytes} ÷ ${memory} is about ${((n * bytes) / memory).toFixed(2)}, and a part of a GPU still needs a whole one, so ${need}.`,
          hints: ["First find the gigabytes the parameters need.", "Divide by one GPU's memory, and round up."],
          check: `${MATH}.ceil(${n} * ${bytes} / ${memory})`,
        },
      );
    },
  }),
  short({
    id: "num.estimation.relative",
    seconds: 75,
    concept: "num.estimation",
    slot: "est-error",
    make(rng) {
      let a: number;
      let b: number;
      let pct: number;
      do {
        a = noTie(rng, 11, 999);
        b = noTie(rng, 11, 99);
        pct = (Math.abs(oneFigure(a) * oneFigure(b) - a * b) / (a * b)) * 100;
      } while (Math.abs(pct - Math.floor(pct) - 0.5) < 0.02);
      const estimate = oneFigure(a) * oneFigure(b);
      return number(
        `Estimate ${a} × ${b} by rounding each to 1 significant figure. What is the relative error of your estimate, in per cent, to the nearest whole number?`,
        Math.round(pct),
        {
          explanation: `The estimate is ${oneFigure(a)} × ${oneFigure(b)} = ${estimate}, and the exact product is ${a * b}. The miss is ${Math.abs(estimate - a * b)}, and dividing by ${a * b} gives about ${pct.toFixed(1)} per cent.`,
          hints: [
            "Work out the estimate and the exact product.",
            "Relative error is the miss divided by the true value.",
          ],
          check: `round(abs(${estimate} - ${a * b}) / ${a * b} * 100)`,
        },
      );
    },
  }),
  short({
    id: "num.estimation.training-compute",
    seconds: 90,
    concept: "num.estimation",
    slot: "est-gpu",
    difficulty: 1,
    make(rng) {
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const n = rng.int(8, 11);
      const d = rng.int(11, 13);
      const front = 6 * a * b;
      const value = n + d + String(front).length - 1;
      return number(
        `Training a model takes about $6 N D$ operations, for $N$ parameters and $D$ tokens. With $N = ${sci(a, n)}$ and $D = ${sci(b, d)}$, the total is $c \\times 10^{p}$. What is $p$?`,
        value,
        {
          explanation: `Multiply the fronts, 6 × ${a} × ${b} = ${front}, and add the powers, ${n} + ${d} = ${n + d}. ${front} is ${String(front).length === 1 ? "already below 10" : `${String(front).length} digits, so it adds ${String(front).length - 1} to the power`}, giving ${value}.`,
          hints: [
            "Multiply the front numbers, including the 6, and add the powers.",
            "Rewrite the front number between 1 and 10, and adjust the power.",
          ],
          check: `${MATH}.floor(${MATH}.log10(${front})) + ${n} + ${d}`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
