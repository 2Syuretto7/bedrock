import "server-only";
import { counted, expression, number, quick, short } from "@/content/make";
import { commas, gcd, texFraction, texNumber } from "@/content/shared";
import type { Rng } from "@/engine/review/random";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const THINGS = [
  ["notebooks", "notebook"],
  ["pens", "pen"],
  ["mangoes", "mango"],
  ["tickets", "ticket"],
  ["GPU hours", "GPU hour"],
] as const;

/** Questions on Ratios, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.ratios.simplest",
    concept: "num.ratios",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ra-scale",
    version: "1",
    make(rng) {
      let p = rng.int(1, 9);
      let q = rng.int(2, 9);
      while (gcd(p, q) !== 1 || p === q) [p, q] = [rng.int(1, 9), rng.int(2, 9)];
      const k = rng.int(2, 12);
      const [a, b] = [p * k, q * k];
      const g = gcd(k, rng.int(2, k));
      const half = g > 1 && g < k ? `${a / g} : ${b / g}` : `${a * 2} : ${b * 2}`;
      const { options, correct } = shuffled(rng, `${p} : ${q}`, [`${q} : ${p}`, half, `${p + 1} : ${q + 1}`]);
      return {
        prompt: `Which is the ratio $${a} : ${b}$ in its simplest form?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `Divide both parts by their gcd, ${k}: ${a} : ${b} = ${p} : ${q}. The order matters, so ${q} : ${p} is a different ratio.`,
        hints: [`Find the gcd of ${a} and ${b}.`, "Keep the parts in the same order."],
      };
    },
  },
  {
    id: "num.sharing.parts",
    concept: "num.sharing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ra-share",
    version: "1",
    make(rng) {
      let p = rng.int(1, 7);
      let q = rng.int(2, 9);
      while (gcd(p, q) !== 1 || p === q) [p, q] = [rng.int(1, 7), rng.int(2, 9)];
      const unit = rng.pick([5, 10, 20, 25, 50, 100]) * rng.int(1, 9);
      const total = (p + q) * unit;
      const larger = rng.next() < 0.5;
      const value = (larger ? Math.max(p, q) : Math.min(p, q)) * unit;
      return {
        prompt: `Share ₹${commas(total)} in the ratio $${p} : ${q}$. How many rupees is the ${larger ? "larger" : "smaller"} share?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `There are ${p} + ${q} = ${p + q} equal parts, each worth ₹${commas(total)} ÷ ${p + q} = ₹${commas(unit)}. The ${larger ? "larger" : "smaller"} share is ${counted(larger ? Math.max(p, q) : Math.min(p, q), "part")}: ₹${commas(value)}.`,
        hints: ["Add the parts of the ratio to find how many equal parts there are.", "Find one part, then multiply."],
        check: `${total} * ${larger ? Math.max(p, q) : Math.min(p, q)} // ${p + q}`,
      };
    },
  },
  {
    id: "num.proportion.unit-rate-scale",
    concept: "num.proportion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ra-inverse",
    version: "1",
    make(rng) {
      if (rng.next() < 0.6) {
        const [plural] = rng.pick(THINGS);
        const each = rng.int(3, 60) * 5;
        const n = rng.int(2, 9);
        let m = rng.int(2, 15);
        if (m === n) m += 1;
        return {
          prompt: `${n} ${plural} cost ₹${commas(n * each)}. At the same price each, how many rupees do ${m} cost?`,
          question: { kind: "number" },
          key: { kind: "number", value: m * each },
          explanation: `The cost is in direct proportion to the number bought. One costs ₹${commas(n * each)} ÷ ${n} = ₹${commas(each)}, so ${m} cost ${m} × ₹${commas(each)} = ₹${commas(m * each)}.`,
          hints: ["Find the cost of one first: the unit rate.", "Then multiply by how many you want."],
          check: `${n * each} // ${n} * ${m}`,
        };
      }
      const scale = rng.pick([10_000, 25_000, 50_000, 100_000]);
      const cm = rng.int(2, 24) / 2;
      const km = (cm * scale) / 100_000;
      return {
        prompt: `A map has scale $1 : ${texNumber(scale)}$. Two towns are ${cm} cm apart on the map. How many kilometres apart are they?`,
        question: { kind: "number" },
        key: { kind: "number", value: km },
        explanation: `Every centimetre on the map is ${commas(scale)} cm on the ground, so ${cm} cm is ${commas(cm * scale)} cm. There are 100,000 cm in a kilometre, so that is ${km} km.`,
        hints: [
          "Multiply the map distance by the scale to get the real distance in centimetres.",
          "100 cm make a metre and 1000 m a kilometre.",
        ],
        check: `${cm} * ${scale} / 100000`,
      };
    },
  },
];

const M = '__import__("math")';
const FRACTION = '__import__("fractions").Fraction';
/** Two different whole numbers with no common factor, p < q unless either order is allowed. */
function coprimePair(rng: Rng, lo: number, hi: number): [number, number] {
  for (;;) {
    const [p, q] = [rng.int(lo, hi), rng.int(lo, hi)];
    if (p !== q && gcd(p, q) === 1) return [p, q];
  }
}
const SPLITS = [
  [8, 1, 1],
  [7, 2, 1],
  [6, 2, 2],
  [18, 1, 1],
  [3, 1, 1],
  [14, 3, 3],
] as const;
const MIXES = [
  { what: "concrete", parts: ["cement", "sand", "gravel"], ratio: [1, 2, 4], unit: "kg" },
  { what: "a paint", parts: ["red", "white", "black"], ratio: [3, 5, 1], unit: "litres" },
  { what: "a spice mix", parts: ["cumin", "coriander", "chilli"], ratio: [2, 3, 1], unit: "grams" },
  { what: "a fertiliser", parts: ["nitrogen", "phosphorus", "potassium"], ratio: [4, 2, 3], unit: "kg" },
] as const;

const more: Generator[] = [
  // Ratios.
  quick({
    id: "num.ratios.simplify-part",
    concept: "num.ratios",
    slot: "ra-simplify",
    difficulty: -0.5,
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 12);
      const k = rng.int(2, 15);
      const [a, b] = [p * k, q * k];
      return number(`In its simplest form, $${a} : ${b}$ is $${p} : \\square$. What goes in the box?`, q, {
        explanation: `The gcd of ${a} and ${b} is ${k}. Dividing both parts by it gives ${p} : ${q}.`,
        hints: [`What was ${a} divided by to give ${p}?`, "Divide the other part by the same number."],
        check: `${b} // ${M}.gcd(${a}, ${b})`,
      });
    },
  }),
  quick({
    id: "num.ratios.three-parts",
    concept: "num.ratios",
    slot: "ra-simplify",
    make(rng) {
      let parts = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      while (gcd(gcd(parts[0], parts[1]), parts[2]) !== 1) parts = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const k = rng.int(2, 12);
      const scaled = parts.map((x) => x * k);
      return number(`Write $${scaled.join(" : ")}$ in its simplest form. What is its last part?`, parts[2], {
        explanation: `The largest number dividing all three parts is ${k}. Dividing each by ${k} gives ${parts.join(" : ")}.`,
        hints: ["Find the largest number that divides every part.", "Divide each part by it, keeping the order."],
        check: `${scaled[2]} // ${M}.gcd(${M}.gcd(${scaled[0]}, ${scaled[1]}), ${scaled[2]})`,
      });
    },
  }),
  quick({
    id: "num.ratios.part-of-whole",
    concept: "num.ratios",
    slot: "ra-part-whole",
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 9);
      const [one, other] = rng.pick([
        ["cats", "dogs"],
        ["boys", "girls"],
        ["red beads", "blue beads"],
        ["images", "captions"],
      ]);
      return expression(
        `${one[0].toUpperCase() + one.slice(1)} and ${other} are in the ratio $${p} : ${q}$. What fraction of them are ${one}?`,
        texFraction(p, p + q),
        {
          form: "fraction",
          explanation: `For every ${p} ${one} there are ${q} ${other}, so ${p} out of every ${p + q} are ${one}: ${p}/${p + q}.`,
          hints: ["A ratio compares part with part, not part with whole.", "Add the parts to find the whole."],
          check: `${FRACTION}(${p}, ${p + q})`,
        },
      );
    },
  }),
  short({
    id: "num.ratios.decimal-parts",
    seconds: 75,
    concept: "num.ratios",
    slot: "ra-simplify",
    make(rng) {
      const m = rng.pick([1, 5]);
      const [x, y] = coprimePair(rng, 1, 30).map((v) => v * m);
      const g = gcd(x, y);
      const [a, b] = [x / 10, y / 10];
      return number(
        `Write $${a} : ${b}$ as a ratio of whole numbers in its simplest form. What is its second part?`,
        y / g,
        {
          explanation: `Multiply both parts by 10 to clear the decimals: ${x} : ${y}. Their gcd is ${g}, so the simplest form is ${x / g} : ${y / g}.`,
          hints: ["Multiply both parts by 10.", "Then divide both by their gcd."],
          check: `${y} // ${M}.gcd(${x}, ${y})`,
        },
      );
    },
  }),
  short({
    id: "num.ratios.map-length",
    seconds: 75,
    concept: "num.ratios",
    slot: "ra-scale",
    make(rng) {
      const scale = rng.pick([10_000, 20_000, 25_000, 50_000, 100_000]);
      const cm = rng.int(1, 30) / 2;
      const km = (cm * scale) / 100_000;
      return number(
        `A map has scale $1 : ${texNumber(scale)}$. Two towns are ${km} km apart. How many centimetres apart are they on the map?`,
        cm,
        {
          explanation: `${km} km is ${commas(km * 100_000)} cm. Every ${commas(scale)} cm on the ground is 1 cm on the map, so divide: ${commas(km * 100_000)} ÷ ${commas(scale)} = ${cm} cm.`,
          hints: ["Turn the kilometres into centimetres: 100,000 cm make a kilometre.", "Then divide by the scale."],
          check: `${km} * 100000 / ${scale}`,
        },
      );
    },
  }),
  short({
    id: "num.ratios.add-to-change",
    seconds: 75,
    concept: "num.ratios",
    slot: "ra-part-whole",
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 7);
      const u = rng.int(2, 9);
      const t = rng.int(1, 4);
      const g = gcd(p + t, q);
      const [r, s] = [(p + t) / g, q / g];
      return number(
        `A bag holds red and blue beads in the ratio $${p} : ${q}$, ${(p + q) * u} beads in all. How many red beads must be added to make the ratio $${r} : ${s}$?`,
        t * u,
        {
          explanation: `There are ${p + q} parts of ${u} beads: ${p * u} red and ${q * u} blue. The blue stay at ${q * u}, and ${r} : ${s} = ${p + t} : ${q}, so red must become ${p + t} parts, ${(p + t) * u}. That means adding ${t * u}.`,
          hints: [
            "Work out how many red and blue there are now.",
            "The blue do not change. How many red go with them in the new ratio?",
          ],
          check: `${q * u} * ${r} // ${s} - ${p * u}`,
        },
      );
    },
  }),
  short({
    id: "num.ratios.model",
    seconds: 75,
    concept: "num.ratios",
    slot: "ra-scale",
    make(rng) {
      const [what, real] = rng.pick([
        ["car", [380, 520]],
        ["bus", [1000, 1300]],
        ["aeroplane", [3000, 7000]],
        ["ship", [8000, 20000]],
      ] as const);
      const k = rng.pick([10, 20, 25, 50, 100]);
      const cm = rng.int(Math.ceil(real[0] / k), Math.floor(real[1] / k));
      return number(
        `A model ${what} is built to a scale of $1 : ${k}$. The model is ${cm} cm long. How many metres long is the real ${what}?`,
        (cm * k) / 100,
        {
          explanation: `Every length on the real ${what} is ${k} times the model's: ${cm} × ${k} = ${commas(cm * k)} cm, which is ${(cm * k) / 100} m.`,
          hints: ["Multiply the model's length by the scale.", "100 cm make a metre."],
          check: `${cm} * ${k} / 100`,
        },
      );
    },
  }),

  // Sharing in a ratio.
  quick({
    id: "num.sharing.three-way",
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const parts = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
      const unit = rng.pick([10, 20, 25, 50, 100]) * rng.int(1, 9);
      const total = parts.reduce((x, y) => x + y) * unit;
      const most = Math.max(...parts);
      return number(
        `Share ₹${commas(total)} in the ratio $${parts.join(" : ")}$. How many rupees is the largest share?`,
        most * unit,
        {
          explanation: `There are ${parts.join(" + ")} = ${total / unit} parts, each ₹${commas(total)} ÷ ${total / unit} = ₹${commas(unit)}. The largest share is ${most} parts: ₹${commas(most * unit)}.`,
          hints: ["Add the parts to count them.", "Find one part, then multiply."],
          check: `${total} // ${total / unit} * ${most}`,
        },
      );
    },
  }),
  quick({
    id: "num.sharing.dataset",
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const split = rng.pick(SPLITS);
      const sum = split[0] + split[1] + split[2];
      const n = sum * rng.int(10, 500) * 10;
      const which = rng.int(0, 2);
      const name = ["training", "validation", "test"][which];
      return number(
        `A dataset of ${commas(n)} examples is split into training, validation and test sets in the ratio $${split.join(" : ")}$. How many examples are in the ${name} set?`,
        (n / sum) * split[which],
        {
          explanation: `There are ${sum} parts of ${commas(n / sum)} examples. The ${name} set has ${split[which]} part${split[which] === 1 ? "" : "s"}: ${commas((n / sum) * split[which])}.`,
          hints: ["How many parts are there in all?", "Find one part, then take as many as the set needs."],
          check: `${n} // ${sum} * ${split[which]}`,
        },
      );
    },
  }),
  quick({
    id: "num.sharing.difference",
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 9);
      const unit = rng.pick([5, 10, 20, 50]) * rng.int(1, 9);
      const total = (p + q) * unit;
      return number(
        `₹${commas(total)} is shared in the ratio $${p} : ${q}$. How many more rupees is the larger share than the smaller?`,
        Math.abs(q - p) * unit,
        {
          explanation: `One part is ₹${commas(total)} ÷ ${p + q} = ₹${commas(unit)}. The shares differ by ${Math.abs(q - p)} part${Math.abs(q - p) === 1 ? "" : "s"}: ₹${commas(Math.abs(q - p) * unit)}.`,
          hints: ["Find what one part is worth.", "How many parts apart are the two shares?"],
          check: `abs(${q} - ${p}) * ${total} // ${p + q}`,
        },
      );
    },
  }),
  quick({
    id: "num.sharing.one-part",
    concept: "num.sharing",
    slot: "ra-share",
    difficulty: -0.5,
    make(rng) {
      const parts = Array.from({ length: rng.int(2, 3) }, () => rng.int(1, 9));
      const sum = parts.reduce((x, y) => x + y);
      const unit = rng.int(3, 250);
      return number(
        `₹${commas(sum * unit)} is shared in the ratio $${parts.join(" : ")}$. How many rupees is one part worth?`,
        unit,
        {
          explanation: `There are ${parts.join(" + ")} = ${sum} parts, so one part is ₹${commas(sum * unit)} ÷ ${sum} = ₹${commas(unit)}.`,
          hints: ["Add the numbers in the ratio.", "Divide the amount by that many parts."],
          check: `${sum * unit} // ${sum}`,
        },
      );
    },
  }),
  quick({
    id: "num.sharing.mix",
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const mix = rng.pick(MIXES);
      const sum = mix.ratio[0] + mix.ratio[1] + mix.ratio[2];
      const amount = sum * rng.int(2, 40);
      const which = rng.int(0, 2);
      return number(
        `${mix.what[0].toUpperCase() + mix.what.slice(1)} is made of ${mix.parts.join(", ")} in the ratio $${mix.ratio.join(" : ")}$. How many ${mix.unit} of ${mix.parts[which]} are in ${amount} ${mix.unit} of it?`,
        (amount / sum) * mix.ratio[which],
        {
          explanation: `There are ${sum} parts, each ${amount} ÷ ${sum} = ${amount / sum} ${mix.unit}. ${mix.parts[which][0].toUpperCase() + mix.parts[which].slice(1)} is ${mix.ratio[which]} part${mix.ratio[which] === 1 ? "" : "s"}: ${(amount / sum) * mix.ratio[which]} ${mix.unit}.`,
          hints: ["Add the parts of the ratio.", "Find one part, then multiply."],
          check: `${amount} // ${sum} * ${mix.ratio[which]}`,
        },
      );
    },
  }),
  short({
    id: "num.sharing.from-part",
    seconds: 75,
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 9);
      const unit = rng.int(4, 120);
      const smaller = Math.min(p, q);
      return number(
        `Money is shared in the ratio $${p} : ${q}$. The smaller share is ₹${commas(smaller * unit)}. How many rupees were shared in all?`,
        (p + q) * unit,
        {
          explanation: `The smaller share is ${smaller} part${smaller === 1 ? "" : "s"}, so one part is ₹${commas(smaller * unit)} ÷ ${smaller} = ₹${commas(unit)}. In all there are ${p + q} parts: ₹${commas((p + q) * unit)}.`,
          hints: ["How many parts is the smaller share?", "Find one part, then count all the parts."],
          check: `${smaller * unit} // ${smaller} * ${p + q}`,
        },
      );
    },
  }),
  short({
    id: "num.sharing.from-difference",
    seconds: 75,
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const [p, q] = coprimePair(rng, 1, 9);
      const unit = rng.int(4, 120);
      const gap = Math.abs(q - p);
      return number(
        `Two people share money in the ratio $${p} : ${q}$. One gets ₹${commas(gap * unit)} more than the other. How many rupees did they share?`,
        (p + q) * unit,
        {
          explanation: `The shares differ by ${gap} part${gap === 1 ? "" : "s"}, worth ₹${commas(gap * unit)}, so one part is ₹${commas(unit)}. There are ${p + q} parts in all: ₹${commas((p + q) * unit)}.`,
          hints: ["How many parts is the difference?", "Find one part, then count all the parts."],
          check: `${gap * unit} // ${gap} * ${p + q}`,
        },
      );
    },
  }),
  short({
    id: "num.sharing.middle-share",
    seconds: 75,
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const parts = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
      const unit = rng.int(3, 90);
      const sum = parts[0] + parts[1] + parts[2];
      return number(
        `Three friends share some sweets in the ratio $${parts.join(" : ")}$. The second friend gets ${parts[1] * unit}. How many sweets were there?`,
        sum * unit,
        {
          explanation: `The second share is ${parts[1]} part${parts[1] === 1 ? "" : "s"}, so one part is ${parts[1] * unit} ÷ ${parts[1]} = ${unit}. There are ${sum} parts in all: ${sum * unit} sweets.`,
          hints: ["How many parts does the second friend get?", "Find one part, then count all the parts."],
          check: `${parts[1] * unit} // ${parts[1]} * ${sum}`,
        },
      );
    },
  }),
  short({
    id: "num.sharing.fraction",
    seconds: 105,
    concept: "num.sharing",
    slot: "ra-share",
    make(rng) {
      const parts = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const which = rng.int(0, 2);
      const sum = parts[0] + parts[1] + parts[2];
      const name = ["first", "second", "third"][which];
      return expression(
        `An amount is shared in the ratio $${parts.join(" : ")}$. What fraction of the whole does the ${name} share make up? Give it in its simplest form.`,
        texFraction(parts[which], sum),
        {
          form: "fraction",
          explanation: `There are ${sum} parts in all, and the ${name} share is ${parts[which]} of them: ${parts[which]}/${sum}${gcd(parts[which], sum) > 1 ? `, which simplifies to ${parts[which] / gcd(parts[which], sum)}/${sum / gcd(parts[which], sum)}` : ""}.`,
          hints: ["How many parts are there in the whole?", "The share is its parts over all the parts."],
          check: `${FRACTION}(${parts[which]}, ${sum})`,
        },
      );
    },
  }),

  // Proportion.
  quick({
    id: "num.proportion.unit-rate",
    concept: "num.proportion",
    slot: "ra-rate",
    difficulty: -0.5,
    make(rng) {
      const [plural, single] = rng.pick(THINGS);
      const each = rng.int(3, 120) * 5;
      const n = rng.int(2, 12);
      return number(`${n} ${plural} cost ₹${commas(n * each)}. How many rupees does one ${single} cost?`, each, {
        explanation: `One costs ₹${commas(n * each)} ÷ ${n} = ₹${commas(each)}: that is the unit rate.`,
        hints: ["Divide the cost by how many there are.", "That gives the cost of one."],
        check: `${n * each} // ${n}`,
      });
    },
  }),
  quick({
    id: "num.proportion.tokens",
    concept: "num.proportion",
    slot: "ra-rate",
    make(rng) {
      const rate = rng.pick([20, 25, 40, 50, 80, 100, 125, 200]);
      const seconds = rng.int(3, 90);
      return number(
        `A model writes ${rate} tokens per second. How many seconds does it take to write ${commas(rate * seconds)} tokens?`,
        seconds,
        {
          explanation: `Time is tokens ÷ tokens per second: ${commas(rate * seconds)} ÷ ${rate} = ${seconds} seconds.`,
          hints: ["How many tokens are written each second?", "Divide the total by that rate."],
          check: `${rate * seconds} // ${rate}`,
        },
      );
    },
  }),
  quick({
    id: "num.proportion.constant",
    concept: "num.proportion",
    slot: "ra-rate",
    make(rng) {
      const k = rng.int(2, 25);
      const x = rng.int(2, 40);
      return number(
        `y is directly proportional to x, and y = ${k * x} when x = ${x}. What is the constant of proportionality k?`,
        k,
        {
          explanation: `y = kx, so k = y ÷ x = ${k * x} ÷ ${x} = ${k}.`,
          hints: ["Direct proportion means y = kx.", "Divide y by x."],
          check: `${k * x} // ${x}`,
        },
      );
    },
  }),
  quick({
    id: "num.proportion.find-y",
    concept: "num.proportion",
    slot: "ra-rate",
    make(rng) {
      const k = rng.int(2, 15);
      const [x1, x2] = [rng.int(2, 20), rng.int(2, 40)];
      return number(
        `y is directly proportional to x, and y = ${k * x1} when x = ${x1}. What is y when x = ${x2}?`,
        k * x2,
        {
          explanation: `k = ${k * x1} ÷ ${x1} = ${k}, so when x = ${x2}, y = ${k} × ${x2} = ${k * x2}.`,
          hints: ["Find k first: y ÷ x.", "Then multiply the new x by k."],
          check: `${k * x1} // ${x1} * ${x2}`,
        },
      );
    },
  }),
  quick({
    id: "num.proportion.workers",
    concept: "num.proportion",
    slot: "ra-inverse",
    make(rng) {
      const total = rng.pick([24, 36, 48, 60, 72, 84, 96, 120]);
      const divisors = Array.from({ length: total }, (_, i) => i + 1).filter(
        (d) => total % d === 0 && d > 1 && d < total,
      );
      const [a, b] = rng.shuffle(divisors).slice(0, 2);
      return number(
        `${a} workers take ${total / a} days to build a wall. How many days would ${b} workers take, at the same rate?`,
        total / b,
        {
          explanation: `The wall is ${a} × ${total / a} = ${total} worker-days of work. ${b} workers share it: ${total} ÷ ${b} = ${total / b} days. More workers, fewer days: inverse proportion.`,
          hints: ["How many worker-days does the wall take?", "Share them among the new number of workers."],
          check: `${a} * ${total / a} // ${b}`,
        },
      );
    },
  }),
  short({
    id: "num.proportion.cheaper",
    seconds: 75,
    concept: "num.proportion",
    slot: "ra-rate",
    make(rng) {
      const [ra, rb] = [rng.int(10, 60), rng.int(10, 60)];
      const [ga, gb] = [rng.pick([200, 400, 500]), rng.pick([600, 800, 1000])];
      const [pa, pb] = [(ra * ga) / 100, (rb * gb) / 100];
      const best = Math.min(ra, rb);
      return number(
        `Pack A is ${ga} g for ₹${pa}. Pack B is ${gb} g for ₹${pb}. How many rupees per 100 g is the cheaper pack?`,
        best,
        {
          explanation: `Per 100 g, pack A costs ₹${pa} ÷ ${ga / 100} = ₹${ra} and pack B costs ₹${pb} ÷ ${gb / 100} = ₹${rb}. The cheaper is ₹${best} per 100 g.`,
          hints: ["Find each pack's price for the same amount, such as 100 g.", "Compare the two unit prices."],
          check: `min(${pa} / ${ga} * 100, ${pb} / ${gb} * 100)`,
        },
      );
    },
  }),
  short({
    id: "num.proportion.speed",
    // 2: "1 hour", never "1 hours".
    version: "2",
    seconds: 75,
    concept: "num.proportion",
    slot: "ra-inverse",
    make(rng) {
      const distance = rng.pick([60, 120, 180, 240, 300, 360]);
      const speeds = [20, 30, 40, 45, 60, 72, 90, 120].filter((v) => distance % v === 0);
      const [v, w] = rng.shuffle(speeds).slice(0, 2);
      return number(
        `A journey takes ${counted(distance / v, "hour")} at ${v} km per hour. How many hours does it take at ${w} km per hour?`,
        distance / w,
        {
          explanation: `The distance is ${v} × ${distance / v} = ${distance} km whatever the speed, so speed times time stays the same. At ${w} km per hour it takes ${distance} ÷ ${w} = ${counted(distance / w, "hour")}.`,
          hints: ["Work out the distance first.", "Faster means less time: divide the distance by the new speed."],
          check: `${v} * ${distance / v} / ${w}`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
