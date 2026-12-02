import "server-only";
import { commas, gcd, texNumber } from "@/content/shared";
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
        explanation: `There are ${p} + ${q} = ${p + q} equal parts, each worth ₹${commas(total)} ÷ ${p + q} = ₹${commas(unit)}. The ${larger ? "larger" : "smaller"} share is ${larger ? Math.max(p, q) : Math.min(p, q)} parts: ₹${commas(value)}.`,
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
        hints: ["Multiply the map distance by the scale to get the real distance in centimetres.", "100 cm make a metre and 1000 m a kilometre."],
        check: `${cm} * ${scale} / 100000`,
      };
    },
  },
];

export const generators = generated(templates);
