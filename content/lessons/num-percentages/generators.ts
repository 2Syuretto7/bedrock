import "server-only";
import { counted, expression, number, output, quick, short } from "@/content/make";
import { commas, gcd, plainFraction, signed, texFraction } from "@/content/shared";
import { generated, type Generator, type QuickItem } from "@/engine/learn/items";

/** Questions on Percentages, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.percentages.of-and-as",
    concept: "num.percentages",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-of",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        const percent = rng.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]);
        const amount = 20 * rng.int(2, 40);
        const value = (percent * amount) / 100;
        return {
          prompt: `What is ${percent}% of ${commas(amount)}?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `${percent}% is ${percent}/100, so ${percent}% of ${commas(amount)} is ${commas(amount)} × ${percent} ÷ 100 = ${value}.`,
          hints: ["Per cent means out of a hundred.", "Find 1% or 10% first, then scale up."],
          check: `${amount} * ${percent} / 100`,
        };
      }
      const whole = rng.pick([20, 25, 40, 50, 80, 200, 250, 400]);
      // Percentages that make a whole number of the whole.
      const value = rng.pick(
        [5, 10, 15, 20, 30, 35, 40, 45, 55, 60, 65, 70, 80, 85, 90, 95].filter((p) => (whole * p) % 100 === 0),
      );
      const n = (whole * value) / 100;
      return {
        prompt: `${n} out of ${whole} is what percentage?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `As a fraction, ${n} out of ${whole} is ${n}/${whole}. Multiplying by 100 gives ${value}%.`,
        hints: ["Write it as a fraction first.", "Multiply by 100 to turn the fraction into a percentage."],
        check: `${n} / ${whole} * 100`,
      };
    },
  },
  {
    id: "num.percentage-change.multiplier",
    concept: "num.percentage-change",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-reverse",
    version: "1",
    make(rng) {
      const percent = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
      const up = rng.next() < 0.5;
      const multiplier = (100 + (up ? percent : -percent)) / 100;
      const original = 20 * rng.int(5, 100);
      const after = (original * (100 + (up ? percent : -percent))) / 100;
      if (rng.next() < 0.5) {
        return {
          prompt: `A price of ₹${commas(original)} ${up ? "rises" : "falls"} by ${percent}%. What is the new price, in rupees?`,
          question: { kind: "number" },
          key: { kind: "number", value: after },
          explanation: `${up ? "A rise" : "A fall"} of ${percent}% multiplies the price by ${multiplier}: ₹${commas(original)} × ${multiplier} = ₹${commas(after)}.`,
          hints: [
            `What single number do you multiply by for a ${percent}% ${up ? "rise" : "fall"}?`,
            `It is 1 ${up ? "+" : "−"} ${percent / 100}.`,
          ],
          check: `${original} * (100 ${up ? "+" : "-"} ${percent}) / 100`,
        };
      }
      return {
        prompt: `After a ${percent}% ${up ? "rise" : "discount"}, a price is ₹${commas(after)}. What was the price before, in rupees?`,
        question: { kind: "number" },
        key: { kind: "number", value: original },
        explanation: `The change multiplied the old price by ${multiplier}, so undo it by dividing: ₹${commas(after)} ÷ ${multiplier} = ₹${commas(original)}. ${up ? "Taking" : "Adding"} ${percent}% of the new price would not undo it, because the percentage was of the old price.`,
        hints: [`The old price was multiplied by ${multiplier}.`, `Divide by ${multiplier} to undo it.`],
        check: `${after} * 100 / (100 ${up ? "+" : "-"} ${percent})`,
      };
    },
  },
  {
    id: "num.compound.growth",
    concept: "num.compound",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-python",
    version: "1",
    make(rng) {
      const percent = rng.pick([5, 10, 20, 50]);
      const years = rng.int(2, 4);
      const start = rng.pick([1000, 2000, 5000, 10_000, 8000]);
      const grow = rng.next() < 0.7;
      const factor = (100 + (grow ? percent : -percent)) / 100;
      const exact = start * factor ** years;
      return {
        prompt: `₹${commas(start)} ${grow ? "grows" : "shrinks"} by ${percent}% every year. What is it worth after ${years} years, to the nearest rupee?`,
        question: { kind: "number" },
        key: { kind: "number", value: exact, tolerance: 0.5 },
        explanation: `Each year multiplies the amount by ${factor}, so after ${years} years it is ₹${commas(start)} × ${factor}^${years}, about ₹${commas(Math.round(exact))}. Adding ${percent}% of the starting amount each year would be wrong: each year's ${percent}% is of the amount at that time.`,
        hints: [
          `Each year multiplies the amount by ${factor}.`,
          `Multiply by ${factor} once for each of the ${years} years, which is multiplying by ${factor}^${years}.`,
        ],
        check: `${start} * ${factor} ** ${years}`,
      };
    },
  },
];

const FRACTION = '__import__("fractions").Fraction';
/** A number key that accepts an answer rounded as the prompt asks. */
const within = (item: QuickItem, value: number, tolerance: number): QuickItem => ({
  ...item,
  key: { kind: "number", value, tolerance },
});
/** True when x sits exactly halfway at `places` decimal places, where Python and JavaScript round differently. */
const tie = (x: number, places: number) => {
  const scaled = Math.abs(x) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6;
};
const SPENDERS = [
  { who: "A team", its: "its", what: "budget", first: "salaries", second: "compute" },
  { who: "A family", its: "its", what: "income", first: "rent", second: "food" },
  { who: "A lab", its: "its", what: "compute budget", first: "training", second: "evaluation" },
  { who: "A student", its: "their", what: "allowance", first: "books", second: "travel" },
  { who: "A school", its: "its", what: "grant", first: "teachers", second: "buildings" },
] as const;
const CHANGING = [
  { what: "An app's daily users go", before: "", after: "" },
  { what: "A price goes", before: "₹", after: "" },
  { what: "A model's response time goes", before: "", after: " ms" },
  { what: "A dataset goes", before: "", after: " examples" },
] as const;
const RATES = [
  "A model's accuracy",
  "The share of visits from phones",
  "A town's literacy rate",
  "A loan's interest rate",
];
const GROWING = [
  "the compute used to train the largest models",
  "an app's user count",
  "a city's population",
  "a company's sales",
];

const more: Generator[] = [
  // Percentages.
  quick({
    id: "num.percentages.to-fraction",
    concept: "num.percentages",
    slot: "pc-to-fraction",
    difficulty: -0.5,
    make(rng) {
      const tenths = rng.next() < 0.25;
      let p = tenths ? (2 * rng.int(0, 19) + 1) * 2.5 : rng.int(1, 160);
      while (p % 100 === 0) p = rng.int(1, 160);
      const [top, bottom] = tenths ? [p * 10, 1000] : [p, 100];
      const g = gcd(top, bottom);
      const start = tenths
        ? `${p}% is ${p}/100, and multiplying top and bottom by 10 clears the decimal: ${top}/1000.`
        : `${p}% means ${p} out of 100: ${p}/100.`;
      return expression(`Write ${p}% as a fraction in its simplest form.`, texFraction(top, bottom), {
        form: "fraction",
        explanation: `${start} ${g === 1 ? "That is already in its simplest form." : `Dividing top and bottom by their gcd, ${g}, gives ${plainFraction(top, bottom)}.`}`,
        hints: [
          "Per cent means out of a hundred.",
          "Divide the top and bottom by the largest number that divides both.",
        ],
        check: `${FRACTION}(${top}, ${bottom})`,
      });
    },
  }),
  quick({
    id: "num.percentages.from-fraction",
    concept: "num.percentages",
    slot: "pc-to-fraction",
    make(rng) {
      const bottom = rng.pick([2, 4, 5, 8, 10, 16, 20, 25, 40, 50, 80]);
      let top = rng.int(1, 2 * bottom - 1);
      while (top === bottom || gcd(top, bottom) !== 1) top = rng.int(1, 2 * bottom - 1);
      const value = (100 * top) / bottom;
      const how =
        100 % bottom === 0
          ? `Scaling top and bottom by ${100 / bottom} gives ${top * (100 / bottom)}/100, which is ${value}%.`
          : `${top} ÷ ${bottom} = ${top / bottom}, and multiplying by 100 gives ${value}%.`;
      return number(`Write $\\tfrac{${top}}{${bottom}}$ as a percentage.`, value, {
        explanation: how,
        hints: ["A percentage is a fraction out of 100.", "Multiply the fraction by 100."],
        check: `100 * ${top} / ${bottom}`,
      });
    },
  }),
  quick({
    id: "num.percentages.build-up",
    concept: "num.percentages",
    slot: "pc-of",
    make(rng) {
      const base = rng.pick([10, 10, 1]);
      const known = rng.int(3, 99);
      const p = rng.pick(
        base === 10 ? [5, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 90, 110, 150, 200] : [3, 7, 12, 15, 25, 30, 45, 60],
      );
      const lots = p / base;
      const value = (known * p) / base;
      return number(`${base}% of a number is ${known}. What is ${p}% of the same number?`, value, {
        explanation: `${p}% is ${lots} lots of ${base}%, so it is ${lots} × ${known} = ${value}.`,
        hints: [`Every percentage is some number of lots of ${base}%.`, `How many lots of ${base}% make ${p}%?`],
        check: `${known} * ${p} / ${base}`,
      });
    },
  }),
  short({
    id: "num.percentages.what-is-left",
    seconds: 75,
    concept: "num.percentages",
    slot: "pc-to-fraction",
    make(rng) {
      const s = rng.pick(SPENDERS);
      const bottom = rng.pick([4, 5, 8, 10, 20, 25, 40]);
      let top = rng.int(1, bottom - 1);
      let c = 5 * rng.int(1, 15);
      while (gcd(top, bottom) !== 1 || (100 * top) / bottom + c >= 100) {
        top = rng.int(1, bottom - 1);
        c = 5 * rng.int(1, 15);
      }
      const first = (100 * top) / bottom;
      const value = 100 - (100 * top) / bottom - c;
      return number(
        `${s.who} spends $\\tfrac{${top}}{${bottom}}$ of ${s.its} ${s.what} on ${s.first} and ${c}% on ${s.second}. What percentage of the ${s.what} is left?`,
        value,
        {
          explanation: `${top}/${bottom} is ${first}%, so ${first}% + ${c}% = ${first + c}% is spent and 100% − ${first + c}% = ${value}% is left.`,
          hints: ["Turn the fraction into a percentage first.", "The whole is 100%."],
          check: `100 - 100 * ${top} / ${bottom} - ${c}`,
        },
      );
    },
  }),
  short({
    id: "num.percentages.of-a-percentage",
    seconds: 75,
    concept: "num.percentages",
    slot: "pc-of",
    make(rng) {
      const [p, q] = [5 * rng.int(2, 19), 5 * rng.int(2, 19)];
      const value = (p * q) / 100;
      const [whole, part, sub] = rng.pick([
        ["test set", "questions are about maths", "of the maths questions are hard"],
        ["school", "students come by bus", "of those students live more than 10 km away"],
        ["dataset", "examples are in Hindi", "of the Hindi examples are labelled by hand"],
        ["company", "staff work in engineering", "of the engineers work on the website"],
      ]);
      return number(
        `In a ${whole}, ${p}% of the ${part.split(" ")[0]} ${part.split(" ").slice(1).join(" ")}, and ${q}% ${sub}. What percentage of the whole ${whole} is that last group?`,
        value,
        {
          explanation: `The last group is ${q}% of ${p}% of the whole: ${q}/100 × ${p}% = ${value}%. The two percentages are of different wholes, so they cannot be added or subtracted.`,
          hints: ["The second percentage is of the first group, not of the whole.", `Work out ${q}% of ${p}.`],
          check: `${p} * ${q} / 100`,
        },
      );
    },
  }),
  short({
    id: "num.percentages.find-whole",
    seconds: 75,
    concept: "num.percentages",
    slot: "pc-of",
    make(rng) {
      const p = rng.pick([4, 5, 8, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]);
      const whole = (100 / gcd(p, 100)) * rng.int(2, 40);
      const part = (whole * p) / 100;
      const [prompt, unit] = rng.pick([
        [`In a survey, ${commas(part)} people, ${p}% of everyone asked, said yes. How many people were asked?`, ""],
        [`A team has spent ₹${commas(part)}, which is ${p}% of its budget. What is the whole budget, in rupees?`, "₹"],
        [
          `A model answered ${commas(part)} questions wrongly, ${p}% of a test. How many questions are in the test?`,
          "",
        ],
        [`A download is ${p}% done after ${commas(part)} MB. How many MB is the whole file?`, ""],
      ]);
      return number(prompt, whole, {
        explanation: `${p}% is ${unit}${commas(part)}, so 1% is ${unit}${commas(part)} ÷ ${p} and 100% is ${unit}${commas(part)} ÷ ${p} × 100 = ${unit}${commas(whole)}.`,
        hints: ["You know a percentage of the whole, not the whole.", `If ${p}% is ${commas(part)}, what is 1%?`],
        check: `${part} * 100 / ${p}`,
      });
    },
  }),
  short({
    id: "num.percentages.swap",
    seconds: 75,
    concept: "num.percentages",
    slot: "pc-of",
    make(rng) {
      const easy = rng.pick([4, 5, 10, 20, 25, 50, 75]);
      let p = rng.int(6, 98);
      while (p % 5 === 0 || p === easy) p = rng.int(6, 98);
      const value = (p * easy) / 100;
      return number(`What is ${p}% of ${easy}? There is a quick way.`, value, {
        explanation: `${p}% of ${easy} is ${p} × ${easy} ÷ 100, which is also ${easy}% of ${p}. ${easy}% of ${p} is easy: ${value}.`,
        hints: ["x% of y and y% of x are both x × y ÷ 100.", `What is ${easy}% of ${p}?`],
        check: `${p} * ${easy} / 100`,
      });
    },
  }),

  // Percentage change.
  quick({
    id: "num.percentage-change.from-values",
    concept: "num.percentage-change",
    slot: "pc-change",
    make(rng) {
      const up = rng.next() < 0.5;
      const p = rng.pick(
        up ? [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 120, 150] : [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80],
      );
      const old = 20 * rng.int(2, 60);
      const now = (old * (100 + (up ? p : -p))) / 100;
      const c = rng.pick(CHANGING);
      const show = (n: number) => `${c.before}${commas(n)}${c.after}`;
      const change = Math.abs(now - old);
      return number(
        `${c.what} from ${show(old)} to ${show(now)}. What is the percentage ${up ? "increase" : "decrease"}?`,
        p,
        {
          explanation: `The change is ${show(change)}. As a percentage of the starting value, that is ${commas(change)} ÷ ${commas(old)} × 100 = ${p}%.`,
          hints: ["Find the change first.", "Divide the change by the starting value, not the new one."],
          check: `100 * abs(${now} - ${old}) / ${old}`,
        },
      );
    },
  }),
  quick({
    id: "num.percentage-change.multiplier-for",
    concept: "num.percentage-change",
    slot: "pc-multiplier",
    difficulty: -0.5,
    make(rng) {
      const up = rng.next() < 0.5;
      const p =
        up && rng.next() < 0.2
          ? rng.pick([120, 150, 200, 250, 300])
          : rng.next() < 0.3
            ? rng.pick([0.5, 1.5, 2.5, 7.5, 12.5, 17.5, 22.5])
            : rng.int(1, 95);
      const value = (100 + (up ? p : -p)) / 100;
      return number(
        `What single number do you multiply by to ${up ? "increase" : "decrease"} an amount by ${p}%?`,
        value,
        {
          explanation: `The new amount is 100% ${up ? "+" : "−"} ${p}% = ${100 + (up ? p : -p)}% of the old one, and ${100 + (up ? p : -p)}% is ${value}.`,
          hints: ["Write the new amount as a percentage of the old one.", "Then turn that percentage into a decimal."],
          check: `(100 ${up ? "+" : "-"} ${p}) / 100`,
        },
      );
    },
  }),
  quick({
    id: "num.percentage-change.multiplier-means",
    concept: "num.percentage-change",
    slot: "pc-multiplier",
    make(rng) {
      let hundredths = rng.int(1, 300);
      while (hundredths === 100) hundredths = rng.int(1, 300);
      const m = hundredths / 100;
      const value = hundredths - 100;
      return number(
        `Multiplying an amount by ${m} changes it by what percentage? Give a decrease as a negative number.`,
        value,
        {
          explanation: `Multiplying by ${m} leaves ${hundredths}% of the amount, which is ${Math.abs(value)}% ${value > 0 ? "more" : "less"} than the 100% it started at, so the change is ${signed(value)}%.`,
          hints: ["Write the multiplier as a percentage of the amount.", "Compare it with 100%."],
          check: `${m} * 100 - 100`,
        },
      );
    },
  }),
  quick({
    id: "num.percentage-change.points",
    concept: "num.percentage-change",
    slot: "pc-points",
    make(rng) {
      let [a, r, up] = [0, 0, true];
      let d = 0.5;
      while (!Number.isInteger(d) || a + (up ? d : -d) >= 100 || a + (up ? d : -d) <= 0) {
        a = rng.int(5, 90);
        r = rng.pick([10, 20, 25, 30, 40, 50, 75, 100]);
        up = rng.next() < 0.5;
        d = (a * r) / 100;
      }
      const b = a + (up ? d : -d);
      const what = rng.pick(RATES);
      const points = rng.next() < 0.5;
      const verb = up ? "rise" : "fall";
      return number(
        `${what} ${up ? "rises" : "falls"} from ${a}% to ${b}%. ${points ? `By how many percentage points did it ${verb}?` : `By what percentage did it ${verb}?`}`,
        points ? d : r,
        {
          explanation: points
            ? `Percentage points are the plain gap between two percentages: ${Math.max(a, b)} − ${Math.min(a, b)} = ${d}. Measured against the old rate, the change would be ${r}%, a different number.`
            : `The gap is ${d} percentage points, and as a share of the old rate that is ${d} ÷ ${a} × 100 = ${r}%. A change in a percentage is still measured against where it started.`,
          hints: points
            ? ["Percentage points measure the plain gap between two percentages.", "Subtract one from the other."]
            : ["Find the gap in percentage points first.", "Then divide it by the starting percentage."],
          check: points ? `abs(${b} - ${a})` : `100 * abs(${b} - ${a}) / ${a}`,
        },
      );
    },
  }),
  short({
    id: "num.percentage-change.reverse-saving",
    seconds: 75,
    concept: "num.percentage-change",
    slot: "pc-reverse",
    make(rng) {
      if (rng.next() < 0.5) {
        const p = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
        const original = 20 * rng.int(5, 200);
        const paid = (original * (100 - p)) / 100;
        return number(
          `After a ${p}% discount you pay ₹${commas(paid)}. How many rupees did the discount save you?`,
          original - paid,
          {
            explanation: `₹${commas(paid)} is ${100 - p}% of the old price, so the old price was ₹${commas(paid)} ÷ ${(100 - p) / 100} = ₹${commas(original)}, and you saved ₹${commas(original - paid)}. Taking ${p}% of ₹${commas(paid)} would be wrong, because the discount was ${p}% of the old price.`,
            hints: [
              "The price you pay is what percentage of the old price?",
              "Find the old price first, then subtract.",
            ],
            check: `${paid} * 100 / (100 - ${p}) - ${paid}`,
          },
        );
      }
      const g = rng.pick([5, 12, 18, 28]);
      const base = 100 * rng.int(1, 150);
      const total = (base * (100 + g)) / 100;
      return number(
        `A bill of ₹${commas(total)} includes ${g}% GST on the price. How many rupees of the bill are GST?`,
        total - base,
        {
          explanation: `The bill is ${100 + g}% of the price before GST, so that price was ₹${commas(total)} ÷ ${(100 + g) / 100} = ₹${commas(base)}, and the GST is ₹${commas(total - base)}. Taking ${g}% of the bill would be wrong, because GST is ${g}% of the price before it.`,
          hints: [
            "The bill is what percentage of the price before GST?",
            "Find the price before GST first, then subtract.",
          ],
          check: `${total} - ${total} * 100 / (100 + ${g})`,
        },
      );
    },
  }),
  short({
    id: "num.percentage-change.successive",
    seconds: 75,
    concept: "num.percentage-change",
    slot: "pc-multiplier",
    make(rng) {
      const [p, q] = [5 * rng.int(1, 10), 5 * rng.int(1, 10)];
      const [sp, sq] = [rng.next() < 0.5 ? p : -p, rng.next() < 0.5 ? q : -q];
      const overall = ((100 + sp) * (100 + sq)) / 100 - 100;
      const thing = rng.pick(["A price", "A share price", "The number of users", "A town's population"]);
      const move = (n: number) => (n > 0 ? "rises" : "falls");
      return number(
        `${thing} ${move(sp)} by ${p}% and then ${move(sq)} by ${q}%. What is the overall percentage change? Give a fall as a negative number.`,
        overall,
        {
          explanation: `The changes multiply by ${(100 + sp) / 100} and then ${(100 + sq) / 100}, which together multiply by ${((100 + sp) * (100 + sq)) / 10000}: a change of ${signed(overall)}%. Adding the two percentages would give ${signed(sp + sq)}%, but the second change is a percentage of the new amount.`,
          hints: [
            "Turn each change into a multiplier.",
            "Multiply the two multipliers, then turn the result back into a percentage change.",
          ],
          check: `(100 ${sp > 0 ? "+" : "-"} ${p}) * (100 ${sq > 0 ? "+" : "-"} ${q}) / 100 - 100`,
        },
      );
    },
  }),
  short({
    id: "num.percentage-change.back-to-start",
    seconds: 75,
    concept: "num.percentage-change",
    slot: "pc-reverse",
    make(rng) {
      let [p, fell, value] = [0, true, 0];
      do {
        p = rng.pick([4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
        fell = rng.next() < 0.5;
        value = fell ? (100 * p) / (100 - p) : (100 * p) / (100 + p);
      } while (tie(value, 1));
      const thing = rng.pick(["A share price", "A shop's monthly income", "The number of visitors"]);
      const level = fell ? 100 - p : 100 + p;
      return within(
        number(
          `${thing} ${fell ? "falls" : "rises"} by ${p}%. By what percentage must it now ${fell ? "rise" : "fall"} to get back to where it started? Give your answer to 1 decimal place.`,
          value,
          {
            explanation: `After the change it is ${level}% of the start. Getting back means making up ${p}% of the start, and as a share of the new amount that is ${p} ÷ ${level} × 100, about ${value.toFixed(1)}%. A ${p}% ${fell ? "rise" : "fall"} is the wrong size, because it would be ${p}% of the ${fell ? "smaller" : "larger"} amount.`,
            hints: [`After the change, it is ${level}% of what it was.`, `The way back is ${p} parts out of ${level}.`],
            check: `100 * ${p} / (100 ${fell ? "-" : "+"} ${p})`,
          },
        ),
        value,
        0.05,
      );
    },
  }),

  // Compound change.
  quick({
    id: "num.compound.second-year",
    concept: "num.compound",
    slot: "pc-compound",
    seconds: 60,
    make(rng) {
      const x = rng.pick([1000, 2000, 4000, 5000, 8000, 10_000, 20_000, 25_000, 50_000]);
      const p = rng.pick([2, 4, 5, 6, 8, 10, 12, 15, 20]);
      const after = (x * (100 + p)) / 100;
      const value = (x * (100 + p) * p) / 10_000;
      return number(
        `₹${commas(x)} is put in a deposit paying ${p}% a year, compounded each year. How many rupees of interest does it earn in the second year?`,
        value,
        {
          explanation: `After the first year the deposit is ₹${commas(x)} × ${(100 + p) / 100} = ₹${commas(after)}. The second year's interest is ${p}% of that, ₹${commas(value)}: more than the first year's ₹${commas((x * p) / 100)}, because the first year's interest earns interest too.`,
          hints: [
            "Work out what the deposit is worth after one year.",
            "The second year's interest is a percentage of that amount.",
          ],
          check: `${x} * (100 + ${p}) / 100 * ${p} / 100`,
        },
      );
    },
  }),
  quick({
    id: "num.compound.times-k",
    concept: "num.compound",
    slot: "pc-compound",
    make(rng) {
      const k = rng.pick([1.05, 1.1, 1.2, 1.25, 1.5, 1.6, 1.75, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12, 20]);
      const p = Math.round((k - 1) * 10_000) / 100;
      const thing = rng.pick(GROWING);
      if (rng.next() < 0.5) {
        return number(`Each year, ${thing} is multiplied by ${k}. What percentage increase per year is that?`, p, {
          explanation: `Multiplying by ${k} is multiplying by 1 + ${p / 100}: the old amount plus ${p / 100} of it again. That is a ${p}% increase each year.`,
          hints: [
            "Multiplying by k is keeping the old amount and adding k − 1 lots of it.",
            "Turn the part after the 1 into a percentage.",
          ],
          check: `(${k} - 1) * 100`,
        });
      }
      return number(`Each year, ${thing} grows by ${p}%. What number is it multiplied by each year?`, k, {
        explanation: `A ${p}% increase keeps the old amount, 1, and adds ${p / 100} of it: 1 + ${p / 100} = ${k}.`,
        hints: ["The new amount is the old one plus the increase.", `Write ${p}% as a decimal and add it to 1.`],
        check: `1 + ${p} / 100`,
      });
    },
  }),
  quick({
    id: "num.compound.rate-from-years",
    concept: "num.compound",
    slot: "pc-compound",
    make(rng) {
      let [x, p, grow, z] = [0, 0, true, 0.5];
      while (!Number.isInteger(z)) {
        x = 100 * rng.int(5, 200);
        p = rng.pick([2, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50]);
        grow = rng.next() < 0.6;
        const f = 100 + (grow ? p : -p);
        z = (x * f * f) / 10_000;
      }
      const f = 100 + (grow ? p : -p);
      const y = (x * f) / 100;
      const [what, unit] = rng.pick([
        ["A savings balance is", "₹"],
        ["A town's population is", ""],
        ["A website's monthly visits are", ""],
      ]);
      const show = (n: number) => `${unit}${commas(n)}`;
      return number(
        `${what} ${show(x)}, then ${show(y)} a year later, then ${show(z)} the year after. By what percentage does it ${grow ? "grow" : "shrink"} each year?`,
        p,
        {
          explanation: `From ${show(x)} to ${show(y)} is a change of ${show(Math.abs(y - x))}, which is ${p}% of ${show(x)}. The next year agrees: ${show(y)} × ${f / 100} = ${show(z)}.`,
          hints: ["Compare the first two values.", "Divide the change by the first value."],
          check: `100 * abs(${y} - ${x}) / ${x}`,
        },
      );
    },
  }),
  quick({
    id: "num.compound.percent-format",
    concept: "num.compound",
    slot: "pc-python",
    seconds: 60,
    make(rng) {
      const [first, second] = rng.pick([
        ["old", "new"],
        ["before", "after"],
        ["last_year", "this_year"],
        ["start", "end"],
      ]);
      let [a, b, places, v] = [0, 0, 1, 0];
      do {
        a = rng.pick([8, 16, 20, 40, 50, 60, 80, 120, 150, 200, 250, 400, 600, 800]);
        b = a + rng.int(-a + 1, 2 * a);
        places = rng.pick([0, 1, 1, 2]);
        v = (b / a - 1) * 100;
      } while (Math.abs(v) < 1 || tie(v, places));
      const shown = `${v.toFixed(places)}%`;
      return output(`${first} = ${a}\n${second} = ${b}\nprint(f"{${second} / ${first} - 1:.${places}%}")\n`, shown, {
        explanation: `${second} / ${first} − 1 is the change as a fraction of the old value. The format .${places}% multiplies it by 100, rounds to ${places} decimal place${places === 1 ? "" : "s"} and adds a per cent sign: ${shown}.`,
        hints: [
          `${second} / ${first} − 1 is the fractional change.`,
          `The format .${places}% multiplies by 100 and keeps ${places} decimal place${places === 1 ? "" : "s"}.`,
        ],
      });
    },
  }),
  short({
    id: "num.compound.versus-simple",
    seconds: 75,
    concept: "num.compound",
    slot: "pc-compound",
    make(rng) {
      let [x, p, n, value] = [0, 0, 0, 0];
      do {
        x = rng.pick([1000, 2000, 5000, 10_000, 20_000, 50_000, 100_000]);
        p = rng.int(3, 15);
        n = rng.int(2, 10);
        value = x * ((100 + p) / 100) ** n - x * (1 + (n * p) / 100);
      } while (tie(value, 0));
      const compound = x * ((100 + p) / 100) ** n;
      const simple = x * (1 + (n * p) / 100);
      return within(
        number(
          `₹${commas(x)} is invested at ${p}% a year for ${n} years. How many more rupees does compound interest give than simple interest, to the nearest rupee?`,
          value,
          {
            explanation: `Compound interest multiplies by ${(100 + p) / 100} each year, giving ₹${commas(x)} × ${(100 + p) / 100}^${n}, about ₹${commas(Math.round(compound * 100) / 100)}. Simple interest adds ${p}% of ₹${commas(x)}, ₹${commas((x * p) / 100)}, each year, giving ₹${commas(simple)}. The difference is about ₹${commas(Math.round(value))}.`,
            hints: [
              "Simple interest adds the same amount every year: a percentage of the starting sum.",
              "Compound interest multiplies by the same number every year.",
            ],
            check: `${x} * ((100 + ${p}) / 100) ** ${n} - ${x} * (1 + ${n} * ${p} / 100)`,
          },
        ),
        value,
        0.5,
      );
    },
  }),
  short({
    id: "num.compound.years-to-pass",
    seconds: 75,
    concept: "num.compound",
    slot: "pc-compound",
    make(rng) {
      let [x, p, grow, target, n] = [0, 0, true, 0, 0];
      do {
        x = 1000 * rng.int(1, 50);
        p = rng.int(3, 30);
        grow = rng.next() < 0.6;
        target = Math.round(x * (grow ? rng.pick([1.5, 2, 3, 5, 10]) : rng.pick([0.75, 0.5, 0.25, 0.1])));
        const f = (100 + (grow ? p : -p)) / 100;
        n = 1;
        while (grow ? !(x * f ** n > target) : !(x * f ** n < target)) n += 1;
      } while (n < 2 || n > 30);
      const f = (100 + (grow ? p : -p)) / 100;
      const worth = (years: number) => commas(Math.round(x * f ** years));
      const prompt = grow
        ? `₹${commas(x)} grows by ${p}% a year, compounded each year. After how many whole years is it first worth more than ₹${commas(target)}?`
        : `A machine worth ₹${commas(x)} loses ${p}% of its value each year. After how many whole years is it first worth less than ₹${commas(target)}?`;
      return number(prompt, n, {
        explanation: `Each year multiplies the value by ${f}. After ${counted(n - 1, "year")} it is about ₹${worth(n - 1)}, and after ${counted(n, "year")} about ₹${worth(n)}, the first time it is ${grow ? "above" : "below"} ₹${commas(target)}.`,
        hints: [
          "Each year multiplies the value by the same number.",
          "Keep multiplying, or try powers of that number, until it passes the target.",
        ],
        check: `next(n for n in range(1, 200) if ${x} * ((100 ${grow ? "+" : "-"} ${p}) / 100) ** n ${grow ? ">" : "<"} ${target})`,
      });
    },
  }),
  short({
    id: "num.compound.python-round",
    seconds: 105,
    concept: "num.compound",
    slot: "pc-python",
    make(rng) {
      let [start, p, n, balance, growth] = [0, 0, 0, 0, 0];
      let f = "";
      do {
        start = rng.pick([1000, 2500, 5000, 10_000, 12_000, 50_000, 75_000]);
        p = rng.pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]);
        n = rng.int(2, 6);
        f = String((100 + p) / 100);
        balance = start * Number(f) ** n;
        growth = (Number(f) ** n - 1) * 100;
      } while (tie(balance, 2) || tie(growth, 1));
      const rounded = Number(balance.toFixed(2));
      const first = Number.isInteger(rounded) ? `${rounded}.0` : String(rounded);
      const second = `${growth.toFixed(1)}%`;
      return output(
        `balance = ${start} * ${f} ** ${n}\nprint(round(balance, 2))\nprint(f"{${f} ** ${n} - 1:.1%}")\n`,
        `${first}\n${second}`,
        {
          explanation: `${f} ** ${n} is the multiplier for ${n} years of ${p}% growth, so balance is what ${start} grows to, and round keeps 2 decimal places: ${first}. Then ${f} ** ${n} − 1 is the total growth as a fraction, and .1% shows it as a percentage to 1 place: ${second}.`,
          hints: [
            `${f} ** ${n} multiplies by ${f} once for each of the ${n} years.`,
            "The format .1% multiplies by 100 and keeps 1 decimal place.",
          ],
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
