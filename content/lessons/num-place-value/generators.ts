import "server-only";
import { counted, number, quick, short } from "@/content/make";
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
          hints: [
            "Count the places from the right: ones, tens, hundreds and so on.",
            `Which place is the ${digit} in?`,
          ],
          check: `${digit} * 10 ** ${place}`,
        };
      }
      const [p, q] = rng
        .shuffle([1, 2, 3, 4, 5])
        .slice(0, 2)
        .sort((x, y) => y - x);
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
          hints: [
            "The places from the right are worth 1, 2, 4, 8, 16, 32, 64 and 128.",
            "Add up the places that hold a 1.",
          ],
          check: `int("${bits}", 2)`,
        };
      }
      return {
        prompt: `Write ${n} in binary. Type just the binary digits.`,
        question: { kind: "number" },
        key: { kind: "number", value: Number(bits) },
        explanation: `Take away the largest power of 2 that fits, then the next, and so on: each power used is a 1 and each skipped is a 0. ${n} in binary is ${bits}.`,
        hints: [
          "What is the largest power of 2 that is no more than the number?",
          "Take it away and repeat with what is left, writing 1 for each power used and 0 for each skipped.",
        ],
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

const hexOf = (n: number) => n.toString(16).toUpperCase();
/** A base-b numeral for a whole number, as digits. */
const inBase = (n: number, b: number) => n.toString(b);
const pyBase = (n: number, b: number) =>
  `int("".join(str(${n} // ${b} ** i % ${b}) for i in range(len(str(${inBase(n, b)})) - 1, -1, -1)))`;

/** The questions added to make a bank of twelve or more for each idea, as in Axiom. */
const more: Generator[] = [
  // Place value and powers of ten.
  quick({
    id: "num.place-value.times-power",
    // 2: the maths shows its times sign and box, which a single backslash lost.
    version: "2",
    concept: "num.place-value",
    slot: "pv-digit",
    difficulty: -1,
    seconds: 30,
    make(rng) {
      const n = rng.int(12, 999);
      const k = rng.int(1, 4);
      return number(`What is $${n} \\times 10^{${k}}$?`, n * 10 ** k, {
        explanation: `Multiplying by 10 moves every digit one place to the left, so multiplying by 10 to the power ${k} moves each digit ${counted(k, "place")} and fills the empty places with zeros: ${commas(n * 10 ** k)}.`,
        hints: [
          "Each factor of ten moves every digit one place left.",
          "The empty places on the right fill with zeros.",
        ],
        check: `${n} * 10 ** ${k}`,
      });
    },
  }),
  quick({
    id: "num.place-value.whole-bundles",
    concept: "num.place-value",
    slot: "pv-digit",
    make(rng) {
      const n = rng.int(10_000, 999_999);
      const [size, word] = rng.pick([
        [10, "tens"],
        [100, "hundreds"],
        [1000, "thousands"],
      ] as const);
      return number(`How many whole ${word} are there in $${texNumber(n)}$?`, Math.floor(n / size), {
        explanation: `Every digit from the ${word} place leftwards counts bundles of ${size}, so the number of whole ${word} is the number you get by dropping the digits to the right of that place: ${commas(Math.floor(n / size))}.`,
        hints: [`Which digits are worth ${size} or more?`, "Cover up the digits to the right of that place."],
        check: `${n} // ${size}`,
      });
    },
  }),
  quick({
    id: "num.place-value.other-base",
    concept: "num.place-value",
    slot: "pv-leading-zero",
    make(rng) {
      const b = rng.pick([3, 4, 5, 6, 7]);
      const n = rng.int(b * b, b ** 3 - 1);
      const digits = inBase(n, b);
      return number(`What is $${digits}_{${b}}$, the number written ${digits} in base ${b}, in ordinary decimal?`, n, {
        explanation: `In base ${b} the places from the right are worth 1, ${b}, ${b * b} and so on. Multiplying each digit by its place and adding gives ${n}.`,
        hints: [`The places are powers of ${b}: 1, ${b}, ${b * b}.`, "Multiply each digit by its place, then add."],
        check: `int("${digits}", ${b})`,
      });
    },
  }),
  quick({
    id: "num.place-value.first-places",
    concept: "num.place-value",
    slot: "pv-leading-zero",
    make(rng) {
      const b = rng.int(3, 20);
      const k = rng.int(2, 3);
      const value = Array.from({ length: k + 1 }, (_, i) => b ** i).reduce((x, y) => x + y, 0);
      const sum = Array.from({ length: k + 1 }, (_, i) => `${b}^{${i}}`).join(" + ");
      return number(`In base ${b}, what are the first ${k + 1} places worth, added together: $${sum}$?`, value, {
        explanation: `Any base to the power 0 is 1, because each step right divides by the base and 1 is where the pattern lands. The places are ${Array.from({ length: k + 1 }, (_, i) => commas(b ** i)).join(", ")}, which add to ${commas(value)}.`,
        hints: ["What is any base to the power 0?", "Each place is the base times the place to its right."],
        check: `sum(${b} ** i for i in range(${k + 1}))`,
      });
    },
  }),
  short({
    id: "num.place-value.missing-digit",
    // 2: the maths shows its times sign and box, which a single backslash lost.
    version: "2",
    seconds: 75,
    concept: "num.place-value",
    slot: "pv-leading-zero",
    make(rng) {
      const [p, q] = rng
        .shuffle([1, 2, 3, 4, 5])
        .slice(0, 2)
        .sort((x, y) => y - x);
      const a = rng.int(1, 9);
      const d = rng.int(1, 9);
      const c = rng.int(1, 9);
      const n = a * 10 ** p + d * 10 ** q + c;
      return number(
        `$${texNumber(n)} = ${a} \\times 10^{${p}} + \\square \\times 10^{${q}} + ${c}$. What digit goes in the box?`,
        d,
        {
          explanation: `${commas(n)} has ${a} in the place worth ${commas(10 ** p)} and ${d} in the place worth ${commas(10 ** q)}. Every other place is zero except the ones, which hold ${c}.`,
          hints: [`Which place is worth ${commas(10 ** q)}?`, "Read the digit in that place."],
          check: `(${n} // 10 ** ${q}) % 10`,
        },
      );
    },
  }),
  short({
    id: "num.place-value.write-in-base",
    seconds: 75,
    concept: "num.place-value",
    slot: "pv-leading-zero",
    difficulty: 1,
    make(rng) {
      const b = rng.pick([3, 4, 5, 6]);
      const n = rng.int(b * b + 1, b ** 3 - 1);
      return number(`Write ${n} in base ${b}. Type just its digits.`, Number(inBase(n, b)), {
        explanation: `The places in base ${b} are worth 1, ${b} and ${b * b}. Take away as many ${b * b}s as fit, then as many ${b}s, and the ones are what is left: ${n} is ${inBase(n, b)} in base ${b}.`,
        hints: [`How many ${b * b}s fit into ${n}?`, `Then how many ${b}s fit into what is left?`],
        check: pyBase(n, b),
      });
    },
  }),
  short({
    id: "num.place-value.same-digit",
    seconds: 75,
    concept: "num.place-value",
    slot: "pv-digit",
    make(rng) {
      const d = rng.int(1, 9);
      const gap = rng.int(2, 4);
      const right = rng.int(0, 2);
      const digits = Array.from({ length: gap + right + 1 }, () => rng.int(0, 9).toString());
      digits[0] = String(d);
      digits[gap] = String(d);
      for (let i = 1; i < gap; i++) if (digits[i] === String(d)) digits[i] = String((d + 1) % 10);
      const n = Number(digits.join(""));
      return number(
        `In $${texNumber(n)}$, the digit ${d} appears twice. How many times more is the left ${d} worth than the right one?`,
        10 ** gap,
        {
          explanation: `The two ${d}s are ${gap} places apart, and each place to the left is worth ten times the one before, so the left one is worth 10 to the ${gap}, which is ${commas(10 ** gap)}, times as much.`,
          hints: ["How many places apart are the two digits?", "Each step left multiplies a place by ten."],
          check: `10 ** ${gap}`,
        },
      );
    },
  }),
  short({
    id: "num.place-value.base-sum",
    seconds: 75,
    concept: "num.place-value",
    slot: "pv-leading-zero",
    difficulty: 1,
    make(rng) {
      const b = rng.pick([3, 4, 5]);
      const x = rng.int(b, b ** 3 - 1);
      const y = rng.int(b, b ** 3 - 1);
      return number(
        `What is $${inBase(x, b)}_{${b}} + ${inBase(y, b)}_{${b}}$, written as an ordinary decimal number?`,
        x + y,
        {
          explanation: `Turn each into decimal using the places 1, ${b}, ${b * b}: they are ${x} and ${y}, which add to ${x + y}.`,
          hints: [`Convert each number from base ${b} first.`, "Then add them as ordinary numbers."],
          check: `int("${inBase(x, b)}", ${b}) + int("${inBase(y, b)}", ${b})`,
        },
      );
    },
  }),

  // Binary.
  quick({
    id: "num.binary.place-worth",
    concept: "num.binary",
    slot: "pv-binary-read",
    difficulty: -1,
    seconds: 30,
    make(rng) {
      const [i, k] = rng
        .shuffle(Array.from({ length: 14 }, (_, n) => n + 1))
        .slice(0, 2)
        .sort((x, y) => x - y);
      return number(
        `A binary number has a 1 in its ${i === 1 ? "first" : `${i}th`} and ${k}th places from the right, and 0s everywhere else. What is it worth?`,
        2 ** (i - 1) + 2 ** (k - 1),
        {
          explanation: `The places in binary are 1, 2, 4, 8 and so on, each double the last, so the nth place is 2 to the n − 1. Here that is ${commas(2 ** (i - 1))} + ${commas(2 ** (k - 1))} = ${commas(2 ** (i - 1) + 2 ** (k - 1))}.`,
          hints: ["The first place from the right is worth 1.", "Each place is double the one to its right."],
          check: `int("1" + "0" * (${k} - ${i} - 1) + "1" + "0" * (${i} - 1), 2)`,
        },
      );
    },
  }),
  quick({
    id: "num.binary.count-ones",
    concept: "num.binary",
    slot: "pv-binary-write",
    make(rng) {
      const n = rng.int(20, 250);
      return number(
        `How many 1s does ${n} have when it is written in binary?`,
        n
          .toString(2)
          .split("")
          .filter((c) => c === "1").length,
        {
          explanation: `${n} in binary is ${n.toString(2)}: take away the largest power of 2 that fits, again and again, and each power used is a 1.`,
          hints: ["Write the number in binary first.", "Each power of two you use in the sum is one 1."],
          check: `bin(${n}).count("1")`,
        },
      );
    },
  }),
  quick({
    id: "num.binary.last-bit",
    concept: "num.binary",
    slot: "pv-binary-write",
    seconds: 20,
    difficulty: -0.5,
    make(rng) {
      const n = rng.int(100, 9999);
      return number(`What is the last bit, on the right, of ${commas(n)} written in binary?`, n % 2, {
        explanation: `Every place in binary but the last is even, so the last bit is 1 exactly when the number is odd. ${commas(n)} is ${n % 2 ? "odd" : "even"}.`,
        hints: ["Which places in binary are even?", "Is the number odd or even?"],
        check: `int(bin(${n})[-1])`,
      });
    },
  }),
  quick({
    id: "num.binary.double",
    concept: "num.binary",
    slot: "pv-binary-read",
    make(rng) {
      const n = rng.int(5, 60);
      const bits = n.toString(2);
      return number(`$x = ${bits}_2$. Write $2x$ in binary.`, Number((2 * n).toString(2)), {
        explanation: `Doubling moves every bit one place to the left, just as multiplying by ten does in decimal, so a 0 appears on the right: ${(2 * n).toString(2)}.`,
        hints: ["What does multiplying by ten do to a decimal number?", "Doubling does the same in binary."],
        check: `int(bin(2 * int("${bits}", 2))[2:])`,
      });
    },
  }),
  short({
    id: "num.binary.add",
    seconds: 75,
    concept: "num.binary",
    slot: "pv-binary-read",
    make(rng) {
      const x = rng.int(5, 63);
      const y = rng.int(5, 63);
      return number(`What is $${x.toString(2)}_2 + ${y.toString(2)}_2$, as a decimal number?`, x + y, {
        explanation: `Read each in decimal from its places: ${x} and ${y}. Their sum is ${x + y}.`,
        hints: ["Convert each binary number to decimal.", "Then add as usual."],
        check: `int("${x.toString(2)}", 2) + int("${y.toString(2)}", 2)`,
      });
    },
  }),
  short({
    id: "num.binary.length",
    seconds: 75,
    concept: "num.binary",
    slot: "pv-binary-write",
    make(rng) {
      const n = rng.int(40, 5000);
      return number(`How many binary digits does ${commas(n)} need?`, n.toString(2).length, {
        explanation: `The largest power of 2 that fits into ${commas(n)} is ${commas(2 ** (n.toString(2).length - 1))}, which is 2 to the ${n.toString(2).length - 1}. That power is the first digit, and there are ${n.toString(2).length - 1} more places after it.`,
        hints: [
          "Find the largest power of 2 that is no more than the number.",
          "If that power is 2 to the k, how many places does the number fill?",
        ],
        check: `(${n}).bit_length()`,
      });
    },
  }),
  short({
    id: "num.binary.next",
    seconds: 75,
    concept: "num.binary",
    slot: "pv-binary-write",
    difficulty: 1,
    make(rng) {
      const ones = rng.int(2, 5);
      const front = rng.int(1, 7).toString(2);
      const bits = `${front}0${"1".repeat(ones)}`;
      const n = Number.parseInt(bits, 2);
      return number(`What number comes just after $${bits}_2$? Write it in binary.`, Number((n + 1).toString(2)), {
        explanation: `Adding 1 to a run of 1s at the end carries, just as 999 + 1 does in decimal: the 1s turn to 0s and the 0 before them turns to 1. So the answer is ${(n + 1).toString(2)}.`,
        hints: ["What happens when you add 1 to 999?", "In binary, 1 + 1 is 10: a 0 and a carry."],
        check: `int(bin(int("${bits}", 2) + 1)[2:])`,
      });
    },
  }),
  short({
    id: "num.binary.from-powers",
    seconds: 75,
    concept: "num.binary",
    slot: "pv-binary-write",
    make(rng) {
      const [a, b, c] = rng
        .shuffle([0, 1, 2, 3, 4, 5, 6, 7])
        .slice(0, 3)
        .sort((x, y) => y - x);
      const n = 2 ** a + 2 ** b + 2 ** c;
      return number(`$n = 2^{${a}} + 2^{${b}} + 2^{${c}}$. Write $n$ in binary.`, Number(n.toString(2)), {
        explanation: `Each power of 2 is one place in binary: 2 to the k is the place k steps from the right. So n has 1s in places ${a}, ${b} and ${c}, counting from 0 on the right, and 0s elsewhere: ${n.toString(2)}.`,
        hints: [
          "2 to the k is a 1 followed by k zeros in binary.",
          "Put a 1 in each of those places and 0 in the rest.",
        ],
        check: `int(bin(2 ** ${a} + 2 ** ${b} + 2 ** ${c})[2:])`,
      });
    },
  }),

  // n digits in base b make b to the n patterns.
  quick({
    id: "num.bit-patterns.largest",
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    seconds: 30,
    make(rng) {
      const n = rng.int(3, 40);
      return number(`What is the largest whole number ${n} bits can hold, counting from 0?`, 2 ** n - 1, {
        explanation: `${n} bits make 2 to the ${n} = ${commas(2 ** n)} patterns. Counting starts at 0, which uses up one of them, so the largest is ${commas(2 ** n - 1)}.`,
        hints: ["How many patterns do the bits make?", "Counting from 0 uses one pattern for 0."],
        check: `2 ** ${n} - 1`,
      });
    },
  }),
  quick({
    id: "num.bit-patterns.largest-in-base",
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    make(rng) {
      const b = rng.int(3, 16);
      const n = rng.int(2, 5);
      return number(
        `What is the largest number that ${n} digits in base ${b} can show, written in decimal?`,
        b ** n - 1,
        {
          explanation: `${n} digits in base ${b} make ${b} to the ${n} = ${commas(b ** n)} patterns, from 0 upwards, so the largest is one less: ${commas(b ** n - 1)}.`,
          hints: ["Count the patterns first.", "The patterns start at 0."],
          check: `${b} ** ${n} - 1`,
        },
      );
    },
  }),
  quick({
    id: "num.bit-patterns.one-more",
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    seconds: 30,
    make(rng) {
      const n = rng.int(4, 40);
      return number(
        `${n} bits make ${commas(2 ** n)} patterns. How many patterns do ${n + 1} bits make?`,
        2 ** (n + 1),
        {
          explanation:
            "Each pattern of the shorter row can be followed by a 0 or a 1, so one more bit doubles the count.",
          hints: ["What choices does the new bit add to each old pattern?", "One extra bit doubles the count."],
          check: `2 * 2 ** ${n}`,
        },
      );
    },
  }),
  quick({
    id: "num.bit-patterns.bytes",
    // 2: the box shows, which a single backslash lost; plainer words, and wrong options a learner would choose.
    version: "2",
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    make(rng) {
      const [unit, size] = rng.pick([
        ["bytes", 8],
        ["nibbles", 4],
        ["words", 16],
        ["words", 32],
      ] as const);
      const k = rng.int(2, 12);
      const item = number(
        `${k} ${unit} of ${size} bits each make $2^{\\square}$ patterns. What is the power?`,
        size * k,
        {
          explanation: `${k} lots of ${size} bits are ${size * k} bits, and ${size * k} bits make 2 to the ${size * k} patterns.`,
          hints: ["How many bits is that altogether?", "n bits make 2 to the n patterns."],
          check: `(2 ** (${size} * ${k})).bit_length() - 1`,
        },
      );
      // Adding instead of multiplying, counting one of them only, or one too many.
      return { ...item, wrong: [String(size + k), String(size), String(size * (k + 1))] };
    },
  }),
  quick({
    id: "num.bit-patterns.letters",
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    make(rng) {
      const [count, what] = rng.pick([
        [26, "the capital letters"],
        [10, "the digits 0 to 9"],
        [16, "the hexadecimal digits"],
        [4, "the DNA letters A, C, G and T"],
        [6, "the faces of a die"],
        [3, "the symbols +, 0 and -"],
        [2, "the two sides of a coin"],
      ] as const);
      const n = rng.int(2, 6);
      return number(
        `How many different codes of exactly ${n} characters can be made from ${what}, if characters may repeat?`,
        count ** n,
        {
          explanation: `Each of the ${n} places can be any of ${count} characters, independently, so there are ${count} multiplied by itself ${n} times: ${commas(count ** n)}.`,
          hints: ["How many choices does each place have?", "Multiply the choices together."],
          check: `${count} ** ${n}`,
        },
      );
    },
  }),
  short({
    id: "num.bit-patterns.decimal-digits",
    seconds: 75,
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    make(rng) {
      let items = rng.int(50, 50_000);
      if (/^10*$/.test(String(items))) items += 7;
      const digits = String(items - 1).length;
      return number(
        `Each of ${commas(items)} parcels needs its own code of decimal digits, all codes the same length, starting from 0. What is the shortest length that works?`,
        digits,
        {
          explanation: `${counted(digits - 1, "digit")} make ${commas(10 ** (digits - 1))} codes, too few; ${digits} digits make ${commas(10 ** digits)}, which is enough. Equivalently, the largest code needed, ${commas(items - 1)}, has ${digits} digits.`,
          hints: [
            "n decimal digits make 10 to the n codes.",
            "Find the first power of 10 that reaches the number of parcels.",
          ],
          check: `len(str(${items} - 1))`,
        },
      );
    },
  }),
  short({
    id: "num.bit-patterns.how-many-times",
    seconds: 75,
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    make(rng) {
      const b = rng.int(4, 12);
      const a = b + rng.int(2, 10);
      return number(`How many times as many patterns do ${a} bits make as ${b} bits?`, 2 ** (a - b), {
        explanation: `Each extra bit doubles the count, and ${a} bits have ${a - b} more than ${b}, so the count doubles ${a - b} times: 2 to the ${a - b}, which is ${commas(2 ** (a - b))}.`,
        hints: ["What does one extra bit do to the count?", "How many extra bits are there?"],
        check: `2 ** ${a} // 2 ** ${b}`,
      });
    },
  }),
  short({
    id: "num.bit-patterns.start-with-one",
    seconds: 75,
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    difficulty: 1,
    make(rng) {
      const n = rng.int(5, 16);
      const fixed = rng.int(1, 3);
      const start = Array.from({ length: fixed }, () => rng.pick(["0", "1"])).join("");
      return number(`How many patterns of ${n} bits start with ${start}?`, 2 ** (n - fixed), {
        explanation: `The first ${fixed === 1 ? "bit is" : `${fixed} bits are`} fixed, and the other ${n - fixed} bits can be anything: 2 to the ${n - fixed} = ${commas(2 ** (n - fixed))}.`,
        hints: ["How many bits are still free to choose?", "n free bits make 2 to the n patterns."],
        check: `sum(1 for p in range(2 ** ${n}) if format(p, "0${n}b").startswith("${start}"))`,
      });
    },
  }),
  short({
    id: "num.bit-patterns.enough-bits",
    seconds: 90,
    concept: "num.bit-patterns",
    slot: "pv-byte-max",
    difficulty: 1,
    make(rng) {
      const b = rng.pick([3, 4, 8, 16]);
      let items = rng.int(20, 5000);
      let len = 1;
      while (b ** len < items) len += 1;
      if (b ** (len - 1) === items) items += 1;
      len = 1;
      while (b ** len < items) len += 1;
      return number(
        `Each of ${commas(items)} items needs its own code of base-${b} digits, all codes the same length. What is the shortest length that is enough?`,
        len,
        {
          explanation: `n digits in base ${b} make ${b} to the n codes. ${counted(len - 1, "digit")} make ${commas(b ** (len - 1))}, too few; ${len} digits make ${commas(b ** len)}, which is enough.`,
          hints: [
            `How many codes do n digits in base ${b} make?`,
            `Find the first power of ${b} that reaches ${commas(items)}.`,
          ],
          check: `next(k for k in range(1, 40) if ${b} ** k >= ${items})`,
        },
      );
    },
  }),

  // Hexadecimal.
  quick({
    id: "num.hex.digit",
    concept: "num.hex",
    slot: "pv-hex",
    seconds: 20,
    difficulty: -1,
    make(rng) {
      const d = rng.int(10, 15);
      const x = rng.int(1, 9);
      return number(`What is the hexadecimal number ${x}${hexOf(d)} in decimal?`, 16 * x + d, {
        explanation: `${hexOf(d)} stands for ${d}. The left digit counts sixteens, so ${x}${hexOf(d)} is ${x} × 16 + ${d} = ${16 * x + d}.`,
        hints: ["A is 10, B 11, C 12, D 13, E 14 and F 15.", "The left digit counts sixteens."],
        check: `int("${x}${hexOf(d)}", 16)`,
      });
    },
  }),
  quick({
    id: "num.hex.four-bits",
    concept: "num.hex",
    slot: "pv-hex",
    seconds: 30,
    make(rng) {
      const n = rng.int(0x80, 0xff);
      const hex = hexOf(n);
      const bits = n.toString(2);
      return number(`Write the hex number ${hex} as eight bits.`, Number(bits), {
        explanation: `Each hex digit is exactly four bits, so translate one digit at a time: ${hex[0]} is ${bits.slice(0, 4)} and ${hex[1]} is ${bits.slice(4)}, giving ${bits}.`,
        hints: [
          "One hex digit is four bits: translate each digit on its own.",
          "The four places are worth 8, 4, 2 and 1.",
        ],
        check: `int(format(int("${hex}", 16), "08b"))`,
      });
    },
  }),
  quick({
    id: "num.hex.largest",
    concept: "num.hex",
    slot: "pv-hex",
    make(rng) {
      const lo = rng.int(0x10, 0xd0);
      const hi = lo + rng.int(10, 0xff - lo);
      return number(
        `How many whole numbers lie strictly between the hex numbers ${hexOf(lo)} and ${hexOf(hi)}?`,
        hi - lo - 1,
        {
          explanation: `${hexOf(lo)} is ${lo} and ${hexOf(hi)} is ${hi}. The numbers strictly between them run from ${lo + 1} to ${hi - 1}, which is ${hi - lo - 1} numbers.`,
          hints: ["Turn both into decimal first.", "Strictly between leaves out both ends."],
          check: `len(range(0x${hexOf(lo)} + 1, 0x${hexOf(hi)}))`,
        },
      );
    },
  }),
  quick({
    id: "num.hex.colour",
    concept: "num.hex",
    slot: "pv-literals",
    make(rng) {
      const rgb = [rng.int(0, 255), rng.int(0, 255), rng.int(0, 255)];
      const which = rng.int(0, 2);
      const code = rgb.map((v) => hexOf(v).padStart(2, "0")).join("");
      return number(
        `A colour is written #${code}: a byte each for red, green and blue. How much ${["red", "green", "blue"][which]} does it have, from 0 to 255?`,
        rgb[which],
        {
          explanation: `The ${["first", "middle", "last"][which]} pair of hex digits, ${code.slice(2 * which, 2 * which + 2)}, is the ${["red", "green", "blue"][which]} byte: sixteens on the left, ones on the right, which is ${rgb[which]}.`,
          hints: [
            "Each colour is two hex digits: red, then green, then blue.",
            "The left digit of a pair counts sixteens.",
          ],
          check: `int("${code.slice(2 * which, 2 * which + 2)}", 16)`,
        },
      );
    },
  }),
  short({
    id: "num.hex.sum",
    seconds: 75,
    concept: "num.hex",
    slot: "pv-literals",
    make(rng) {
      const x = rng.int(26, 200);
      const y = rng.int(26, 200);
      return number(`What is $\\texttt{0x${hexOf(x)}} + \\texttt{0x${hexOf(y)}}$, written in decimal?`, x + y, {
        explanation: `0x marks a hex number. ${hexOf(x)} in hex is ${x} and ${hexOf(y)} is ${y}, so the sum is ${x + y}.`,
        hints: ["Convert each hex number to decimal.", "The left digit counts sixteens."],
        check: `0x${hexOf(x)} + 0x${hexOf(y)}`,
      });
    },
  }),
  short({
    id: "num.hex.three-digits",
    seconds: 75,
    concept: "num.hex",
    slot: "pv-hex",
    difficulty: 1,
    make(rng) {
      const n = rng.int(0x100, 0xfff);
      return number(`What is the hexadecimal number ${hexOf(n)} in decimal?`, n, {
        explanation: `The places in hex are worth 1, 16 and 256. ${hexOf(n)} is ${Math.floor(n / 256)} × 256 + ${Math.floor(n / 16) % 16} × 16 + ${n % 16} = ${n}.`,
        hints: [
          "The third place from the right is worth 16 × 16 = 256.",
          "Turn any letters into their values, then multiply each digit by its place.",
        ],
        check: `int("${hexOf(n)}", 16)`,
      });
    },
  }),
  short({
    id: "num.hex.digits-to-bits",
    seconds: 75,
    concept: "num.hex",
    slot: "pv-hex",
    make(rng) {
      const what = rng.pick(["A hash", "A key", "An identifier", "A checksum", "A memory address"]);
      const k = rng.int(2, 80);
      return number(`${what} is written as ${k} hex digits. How many bits does it hold?`, 4 * k, {
        explanation: `16 is 2 to the 4, so each hex digit is exactly four bits. ${k} digits are ${4 * k} bits.`,
        hints: ["How many bits does one hex digit stand for?", "Multiply by the number of digits."],
        check: `len(format(int("${"F".repeat(k)}", 16), "b"))`,
      });
    },
  }),
  short({
    id: "num.hex.how-many-digits",
    seconds: 75,
    concept: "num.hex",
    slot: "pv-hex",
    make(rng) {
      const n = rng.int(300, 2_000_000);
      return number(`How many hexadecimal digits does ${commas(n)} need?`, hexOf(n).length, {
        explanation: `${commas(n)} lies between 16 to the ${hexOf(n).length - 1} and 16 to the ${hexOf(n).length}, so it needs ${hexOf(n).length} hex digits: it is ${hexOf(n)}.`,
        hints: [
          "The hex places are 1, 16, 256, 4096, 65536 and so on.",
          "Find the largest place that fits into the number.",
        ],
        check: `len(format(${n}, "x"))`,
      });
    },
  }),
  short({
    id: "num.hex.bits-to-decimal",
    // 2: a space, not a semicolon, between the two groups of four bits.
    version: "2",
    seconds: 75,
    concept: "num.hex",
    slot: "pv-hex",
    difficulty: 1,
    make(rng) {
      const n = rng.int(128, 255);
      const bits = n.toString(2);
      return number(
        `Read the byte $${bits.slice(0, 4)}\\;${bits.slice(4)}_2$ four bits at a time as two hex digits, then give its value in decimal.`,
        n,
        {
          explanation: `${bits.slice(0, 4)} is ${Number.parseInt(bits.slice(0, 4), 2)} and ${bits.slice(4)} is ${Number.parseInt(bits.slice(4), 2)}, so the byte is ${hexOf(n)} in hex, which is ${Number.parseInt(bits.slice(0, 4), 2)} × 16 + ${Number.parseInt(bits.slice(4), 2)} = ${n}.`,
          hints: ["Each group of four bits is one hex digit, from 0 to 15.", "The left digit counts sixteens."],
          check: `int("${bits}", 2)`,
        },
      );
    },
  }),
];

export const generators = generated([...templates, ...more]);
