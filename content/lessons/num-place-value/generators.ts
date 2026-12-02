import "server-only";
import { commas, texNumber } from "@/content/shared";
import { shuffled } from "@/engine/review/types";
import { generated, type Generator } from "@/engine/learn/items";

const PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];

/** Questions on Place value and binary, each made afresh from a seed. */
const templates: Generator[] = [
  {
    id: "num.place-value.digit",
    concept: "num.place-value",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-leading-zero",
    version: "1",
    make(rng) {
      const size = rng.int(5, 7);
      const digits = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, size);
      const n = Number(digits.join(""));
      // A digit away from the ones, so its worth is not just itself.
      const place = rng.int(1, size - 1);
      const digit = digits[size - 1 - place];
      const worth = digit * 10 ** place;
      if (rng.next() < 0.5) {
        return {
          prompt: `In $${texNumber(n)}$, how much is the digit ${digit} worth?`,
          question: { kind: "number" },
          key: { kind: "number", value: worth },
          explanation: `The ${digit} is in the ${PLACES[place]} place, so it is worth ${digit} × ${commas(10 ** place)} = ${commas(worth)}.`,
          hints: ["Count the places from the right: ones, tens, hundreds and so on.", `Which place is the ${digit} in?`],
          check: `${digit} * 10 ** ${place}`,
        };
      }
      const [p, q] = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 2).sort((x, y) => y - x);
      const [a, b, c] = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
      const value = a * 10 ** p + b * 10 ** q + c;
      return {
        prompt: `What number is $${a} \\times 10^{${p}} + ${b} \\times 10^{${q}} + ${c}$?`,
        question: { kind: "number" },
        key: { kind: "number", value },
        explanation: `${a} × 10^${p} is ${commas(a * 10 ** p)} and ${b} × 10^${q} is ${commas(b * 10 ** q)}. Each digit sits in its own place, with zeros in the places nothing fills: ${commas(value)}.`,
        hints: ["10 to the power p is 1 followed by p zeros.", "Write each part out, then add."],
        check: `${a} * 10 ** ${p} + ${b} * 10 ** ${q} + ${c}`,
      };
    },
  },
  {
    id: "num.binary.convert",
    concept: "num.binary",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-literals",
    version: "1",
    make(rng) {
      const n = rng.int(9, 250);
      const bits = n.toString(2);
      if (rng.next() < 0.5) {
        return {
          prompt: `What is the binary number ${bits} in decimal?`,
          question: { kind: "number" },
          key: { kind: "number", value: n },
          explanation: `Reading from the right, the places are worth 1, 2, 4, 8 and so on. Adding the places that hold a 1 gives ${n}.`,
          hints: ["The places from the right are worth 1, 2, 4, 8, 16, 32, 64 and 128.", "Add up the places that hold a 1."],
          check: `int("${bits}", 2)`,
        };
      }
      return {
        prompt: `Write ${n} in binary. Type just the binary digits.`,
        question: { kind: "number" },
        key: { kind: "number", value: Number(bits) },
        explanation: `Take away the largest power of 2 that fits, then the next, and so on: each power used is a 1 and each skipped is a 0. ${n} in binary is ${bits}.`,
        hints: ["What is the largest power of 2 that is no more than the number?", "Take it away and repeat with what is left, writing 1 for each power used and 0 for each skipped."],
        check: `int(bin(${n})[2:])`,
      };
    },
  },
  {
    id: "num.bit-patterns.count",
    concept: "num.bit-patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-byte-max",
    version: "1",
    make(rng) {
      if (rng.next() < 0.6) {
        const [base, word, n] = rng.pick([
          [2, "binary digits", rng.int(3, 12)],
          [10, "decimal digits", rng.int(2, 6)],
          [16, "hexadecimal digits", rng.int(2, 4)],
          [3, "digits in base 3", rng.int(2, 6)],
        ] as const);
        const value = base ** n;
        return {
          prompt: `How many different patterns can ${n} ${word} make?`,
          question: { kind: "number" },
          key: { kind: "number", value },
          explanation: `Each of the ${n} places can hold any of ${base} digits, independently of the others, so there are ${base} multiplied by itself ${n} times: ${base}^${n} = ${commas(value)}.`,
          hints: ["How many choices does each place have?", "Multiply the choices for every place together."],
          check: `${base} ** ${n}`,
        };
      }
      let items = rng.int(20, 1000);
      if ((items & (items - 1)) === 0) items += 1;
      const bits = Math.ceil(Math.log2(items));
      return {
        prompt: `Every one of ${commas(items)} items needs its own pattern of bits. What is the smallest number of bits that is enough?`,
        question: { kind: "number" },
        key: { kind: "number", value: bits },
        explanation: `${bits - 1} bits make 2^${bits - 1} = ${commas(2 ** (bits - 1))} patterns, too few; ${bits} bits make 2^${bits} = ${commas(2 ** bits)}, enough for ${commas(items)}.`,
        hints: ["n bits make 2 to the n patterns.", "Find the first power of 2 that reaches the number of items."],
        check: `(${items} - 1).bit_length()`,
      };
    },
  },
  {
    id: "num.hex.convert",
    concept: "num.hex",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pv-literals",
    version: "1",
    make(rng) {
      if (rng.next() < 0.5) {
        let n = rng.int(26, 255);
        if (!/[a-f]/.test(n.toString(16))) n = 16 * rng.int(1, 9) + rng.int(10, 15);
        const hex = n.toString(16).toUpperCase();
        return {
          prompt: `What is the hexadecimal number ${hex} in decimal?`,
          question: { kind: "number" },
          key: { kind: "number", value: n },
          explanation: `The left digit counts sixteens and the right digit ones, with A to F standing for 10 to 15: ${hex[0]} × 16 + ${hex[1]} = ${n}.`,
          hints: ["A is 10, B is 11, and so on up to F, which is 15.", "The left digit counts sixteens."],
          check: `int("${hex}", 16)`,
        };
      }
      const n = rng.int(17, 255);
      const bits = n.toString(2).padStart(8, "0");
      const hex = n.toString(16).toUpperCase().padStart(2, "0");
      const asHex = (m: number) => m.toString(16).toUpperCase().padStart(2, "0");
      // Likely slips: the digits swapped, the groups read as decimal, a bit misread.
      const slips = [
        hex[1] + hex[0],
        String(Number.parseInt(bits.slice(0, 4), 2)) + String(Number.parseInt(bits.slice(4), 2)),
        asHex(n ^ 0x10),
        asHex(n ^ 0x01),
        asHex(n ^ 0x20),
      ];
      const wrong: string[] = [];
      for (const slip of slips) if (slip !== hex && !wrong.includes(slip) && wrong.length < 3) wrong.push(slip);
      const { options, correct } = shuffled(rng, hex, wrong);
      return {
        prompt: `Which hexadecimal number is the byte ${bits.slice(0, 4)} ${bits.slice(4)}?`,
        question: { kind: "choice", options },
        key: { kind: "choice", correct, options: options.length },
        explanation: `Each group of four bits is one hexadecimal digit: ${bits.slice(0, 4)} is ${hex[0]} and ${bits.slice(4)} is ${hex[1]}, so the byte is ${hex}.`,
        hints: ["Four bits make one hexadecimal digit.", "Convert the left four bits, then the right four."],
      };
    },
  },
];

export const generators = generated(templates);
