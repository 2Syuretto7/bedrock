import "server-only";
import { mistakes } from "@/content/algebra";
import { GAP, gapOf, number, program, quick, retry, short, slow, type Fill } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { bitsOf, popcount, spaced } from "@/lib/viz/bits";

const lines = (xs: string[]) => xs.join("\n") + "\n";
const listOf = (xs: number[]) => `[${xs.join(", ")}]`;
const minus = (x: number) => String(x).replace("-", "−");

type BitOp = "&" | "|" | "^";
const OPS: Record<BitOp, { name: string; rule: string; f: (a: number, b: number) => number }> = {
  "&": { name: "and", rule: "1 only where both bits are 1", f: (a, b) => a & b },
  "|": { name: "or", rule: "1 where either bit is 1", f: (a, b) => a | b },
  "^": { name: "exclusive or", rule: "1 where exactly one bit is 1", f: (a, b) => a ^ b },
};

/** What a loop over the 8 bits of `flags` collects with this condition in its if, worked out as Python would. */
function collected(flags: number, test: (k: number) => boolean): string {
  return listOf([0, 1, 2, 3, 4, 5, 6, 7].filter(test));
}

const templates: Generator[] = [
  // Bitwise operations and the shifts.
  quick({
    id: "sys.bitwise.op",
    concept: "sys.bitwise",
    slot: "bt-ops",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const a = rng.int(5, 63);
        const b = rng.int(5, 63);
        const op = rng.pick(["&", "|", "^"] as const);
        const value = OPS[op].f(a, b);
        const others = (["&", "|", "^"] as const).filter((o) => o !== op).map((o) => OPS[o].f(a, b));
        const wrong = mistakes(String(value), [...others, a + b, Math.abs(a - b)].map(String));
        if (a === b || wrong.length < 3 || value === 0) return null;
        const item = number(`What is \`${a} ${op} ${b}\`?`, value, {
          check: `${a} ${op} ${b}`,
          explanation: `${a} is ${a.toString(2)} and ${b} is ${b.toString(2)} in binary. ${op} (${OPS[op].name}) gives ${OPS[op].rule}: ${value.toString(2)}, which is ${value}.`,
          hints: [
            "Write both numbers in binary, lined up on the right.",
            `${op} works on each column of bits on its own.`,
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.bitwise.shift",
    concept: "sys.bitwise",
    slot: "bt-shifts",
    seconds: 45,
    make(rng) {
      return retry(() => {
        const left = rng.int(0, 1) === 0;
        const k = rng.int(2, 5);
        const x = left ? rng.int(3, 15) : rng.int(40, 250);
        const value = left ? x * 2 ** k : Math.floor(x / 2 ** k);
        const wrong = mistakes(
          String(value),
          (left
            ? [x * k, x + k, x ** k, x * 2 ** (k - 1)]
            : [Math.floor(x / k), x - k, Math.floor(x / 2 ** (k - 1))]
          ).map(String),
        );
        if (wrong.length < 3) return null;
        const op = left ? "<<" : ">>";
        const item = number(`What is \`${x} ${op} ${k}\`?`, value, {
          check: `${x} ${op} ${k}`,
          explanation: left
            ? `Each place to the left doubles the number, so a shift by ${k} multiplies by 2 to the ${k}, which is ${2 ** k}: ${x} × ${2 ** k} = ${value}.`
            : `A shift right by ${k} drops the lowest ${k} bits, which divides by ${2 ** k} and rounds down: ${x} // ${2 ** k} = ${value}.`,
          hints: [
            left
              ? "Each place to the left doubles the number."
              : "Each place to the right halves the number, rounding down.",
            `How many doublings or halvings is a shift by ${k}?`,
          ],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.bitwise.not",
    concept: "sys.bitwise",
    slot: "bt-ops",
    seconds: 40,
    make(rng) {
      const x = rng.int(3, 120);
      const value = -x - 1;
      const item = number(`What is \`~${x}\` in Python?`, value, {
        check: `~${x}`,
        explanation: `Python behaves as if an integer had endlessly many bits, its sign bit copied forever to the left, so flipping every bit of ${x} gives a negative number. ~x is always -x - 1, which is ${minus(value)}. In one byte the flipped bits would read as ${255 - x} unsigned, but Python has no fixed width.`,
        hints: ["Python's integers have no fixed width.", "~x is always -x - 1 in Python."],
      });
      return { ...item, wrong: mistakes(String(value), [-x, 255 - x, 1 - x].map(String)) };
    },
  }),
  short({
    id: "sys.bitwise.combine",
    concept: "sys.bitwise",
    slot: "bt-ops",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const a = rng.int(9, 63);
        const b = rng.int(9, 63);
        const c = rng.int(9, 63);
        const shapes: [string, number][] = [
          [`(${a} & ${b}) | ${c}`, (a & b) | c],
          [`(${a} | ${b}) & ${c}`, (a | b) & c],
          [`${a} ^ ${b} ^ ${c}`, a ^ b ^ c],
          [`(${a} ^ ${b}) & ${c}`, (a ^ b) & c],
          [`${a} & ~${b}`, a & ~b],
        ];
        const [expr, value] = rng.pick(shapes);
        if (value === 0 || new Set([a, b, c]).size < 3) return null;
        const bin = (x: number) => x.toString(2).padStart(6, "0");
        return number(`What is \`${expr}\`?`, value, {
          check: expr,
          explanation: `Line the numbers up in six bits: ${a} is ${bin(a)}, ${b} is ${bin(b)} and ${c} is ${bin(c)}. Work column by column, the brackets first: the result is ${bin(value)}, which is ${value}.`,
          hints: ["Write each number in binary, lined up on the right.", "Each column is worked out on its own."],
        });
      });
    },
  }),
  slow({
    id: "sys.bitwise.write",
    concept: "sys.bitwise",
    slot: "bt-shifts",
    make(rng) {
      const kind = rng.pick(["parity", "bit_length"] as const);
      const x = rng.int(20, 250);
      if (kind === "parity") {
        const odd = popcount(x) % 2;
        return program(
          `A parity bit makes the number of bits set to 1 even, so a single flipped bit can be noticed. Define \`parity(x)\` that returns 1 when the whole number \`x\` has an odd number of bits set to 1 and 0 when it has an even number, by combining its bits with \`^\`, not by counting characters of \`bin(x)\`. Then print \`parity(${x})\`.`,
          {
            fileName: "parity.py",
            starterCode: "def parity(x):\n    return 0\n",
            tests: `def test_examples():\n    expect_equal(parity(0), 0)\n    expect_equal(parity(1), 1)\n    expect_equal(parity(3), 0)\n    expect_equal(parity(7), 1)\n    expect_equal(parity(0b1011_0001), 0)\n\n\ndef test_flip_changes_it():\n    for x in [0, 5, 200, 12345]:\n        for k in range(16):\n            expect_equal(parity(x ^ (1 << k)), 1 - parity(x))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${odd}\n`)})\n`,
          },
          `def parity(x):\n    p = 0\n    while x:\n        p ^= x & 1\n        x >>= 1\n    return p\n\n\nprint(parity(${x}))\n`,
          [
            "x & 1 is the lowest bit; x >> 1 moves the next one down.",
            "^ of all the bits is 1 when an odd number of them are 1.",
          ],
        );
      }
      const y = rng.int(1000, 60000);
      return program(
        `Define \`bits_needed(x)\` that returns how many bits the whole number \`x\` needs, 0 for 0, by shifting it right until nothing is left, without \`bin\`, strings or \`int.bit_length\`. Then print \`bits_needed(${x})\` and \`bits_needed(${y})\` on one line.`,
        {
          fileName: "bits_needed.py",
          starterCode: "def bits_needed(x):\n    return 0\n",
          tests: `def test_small():\n    expect_equal(bits_needed(0), 0)\n    expect_equal(bits_needed(1), 1)\n    expect_equal(bits_needed(2), 2)\n    expect_equal(bits_needed(3), 2)\n    expect_equal(bits_needed(255), 8)\n    expect_equal(bits_needed(256), 9)\n\n\ndef test_many():\n    for x in range(0, 5000, 37):\n        expect_equal(bits_needed(x), x.bit_length())\n\n\ndef test_large():\n    expect_equal(bits_needed(2 ** 100), 101)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${x.toString(2).length} ${y.toString(2).length}\n`)})\n`,
        },
        `def bits_needed(x):\n    count = 0\n    while x:\n        x >>= 1\n        count += 1\n    return count\n\n\nprint(bits_needed(${x}), bits_needed(${y}))\n`,
        ["Each shift right drops one bit.", "Count the shifts until the number is 0."],
      );
    },
  }),

  // Masks, flags and fields.
  quick({
    id: "sys.masks.mask",
    concept: "sys.masks",
    slot: "bt-masks",
    seconds: 55,
    make(rng) {
      return retry(() => {
        const x = rng.int(20, 235);
        const k = rng.int(0, 6);
        const set = Math.floor(x / 2 ** k) % 2 === 1;
        const kind = rng.pick(set ? (["clear", "flip"] as const) : (["set", "flip"] as const));
        const expr = { set: `x | (1 << ${k})`, clear: `x & ~(1 << ${k})`, flip: `x ^ (1 << ${k})` }[kind];
        const value = { set: x | (1 << k), clear: x & ~(1 << k), flip: x ^ (1 << k) }[kind];
        const wrong = mistakes(String(value), [x, x | k, x & (1 << k), x ^ (1 << (k + 1)), x & ~k].map(String));
        if (wrong.length < 3) return null;
        const item = number(`\`x\` is ${x}, which is \`${bitsOf(x, 8)}\` in binary. What is \`${expr}\`?`, value, {
          check: `(lambda x: ${expr})(${x})`,
          explanation: `1 << ${k} is the mask with only bit ${k} set. Bit ${k} of ${x} is ${set ? 1 : 0}, and ${
            { set: "| sets it", clear: "& ~ clears it", flip: "^ flips it" }[kind]
          }, leaving the other bits alone: ${bitsOf(value, 8)}, which is ${value}.`,
          hints: [`Which bit does the mask 1 << ${k} pick out?`, "Bits are counted from 0 at the right."],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.masks.gap-test",
    concept: "sys.masks",
    slot: "bt-flags",
    seconds: 75,
    make(rng) {
      return retry(() => {
        let flags = 0;
        while (popcount(flags) < 3 || popcount(flags) > 5) flags = rng.int(1, 255);
        const bit = (k: number) => Math.floor(flags / 2 ** k) % 2 === 1;
        const right: Fill = { fill: "(flags >> k) & 1", prints: collected(flags, bit) };
        const others: Fill[] = [
          { fill: "flags & k", prints: collected(flags, (k) => (flags & k) !== 0) },
          { fill: "flags >> k", prints: collected(flags, (k) => flags >> k !== 0) },
          { fill: "(flags << k) & 1", prints: collected(flags, (k) => ((flags << k) & 1) !== 0) },
          { fill: "flags | (1 << k)", prints: collected(flags, () => true) },
          { fill: "(flags >> k) & 3", prints: collected(flags, (k) => ((flags >> k) & 3) !== 0) },
        ];
        return gapOf(
          rng,
          lines([
            `flags = 0b${bitsOf(flags, 8)}`,
            "on = []",
            "for k in range(8):",
            `    if ${GAP}:`,
            "        on.append(k)",
            "print(on)",
          ]),
          right,
          others,
          {
            explanation: `The loop should keep each k whose bit is set. (flags >> k) & 1 moves bit k down to the bottom and clears the rest, giving 1 when it is set. The bits of ${bitsOf(flags, 8)} that are set, counting from 0 at the right, are ${right.prints}.`,
            hints: [
              "Which positions, counting from 0 at the right, hold a 1?",
              "Try each option with k = 0 and k = 1.",
            ],
          },
        );
      });
    },
  }),
  short({
    id: "sys.masks.lowest",
    concept: "sys.masks",
    slot: "bt-flags",
    seconds: 60,
    make(rng) {
      const x = rng.int(40, 250);
      return number(
        `\`x & (x - 1)\` is \`x\` with its lowest 1 bit cleared. Starting from \`x = ${x}\`, how many times can \`x = x & (x - 1)\` run before \`x\` is 0?`,
        popcount(x),
        {
          check: `bin(${x}).count("1")`,
          explanation: `Each run clears one bit that is set, so it runs once for each set bit of ${x}. In binary ${x} is ${spaced(bitsOf(x, 8))}, which has ${popcount(x)} of them.`,
          hints: [`Write ${x} in binary.`, "Each run clears exactly one bit that is set."],
        },
      );
    },
  }),
  quick({
    id: "sys.masks.field",
    concept: "sys.masks",
    slot: "bt-masks",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const x = rng.int(0x1000, 0xffff);
        const w = rng.int(3, 6);
        const k = rng.int(2, 16 - w);
        const mask = 2 ** w - 1;
        const value = Math.floor(x / 2 ** k) & mask;
        const wrong = mistakes(
          String(value),
          [
            x & mask,
            Math.floor(x / 2 ** k) & (2 * mask + 1),
            Math.floor(x / 2 ** k),
            Math.floor(x / 2 ** (k + 1)) & mask,
          ].map(String),
        );
        if (wrong.length < 3 || value === 0) return null;
        const hex = `0x${x.toString(16).toUpperCase()}`;
        const item = number(
          `\`x\` is \`${hex}\`, which is \`${spaced(bitsOf(x, 16))}\` in binary. What is \`(x >> ${k}) & 0x${mask.toString(16).toUpperCase()}\`?`,
          value,
          {
            check: `(${hex} >> ${k}) & ${mask}`,
            explanation: `Shifting right by ${k} drops the lowest ${k} bits, bringing bits ${k} to ${k + w - 1} down to the bottom, and & 0x${mask.toString(16).toUpperCase()} keeps the lowest ${w} of them: ${bitsOf(value, w)}, which is ${value}.`,
            hints: [`Which bits of x end up at the bottom after the shift by ${k}?`, `The mask keeps ${w} bits.`],
          },
        );
        return { ...item, wrong };
      });
    },
  }),
  slow({
    id: "sys.masks.write",
    concept: "sys.masks",
    slot: "bt-flags",
    make(rng) {
      const kind = rng.pick(["positions", "reverse"] as const);
      const x = rng.int(20, 250);
      if (kind === "positions") {
        const set = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => Math.floor(x / 2 ** k) % 2 === 1);
        return program(
          `Define \`set_bits(x)\` that returns the list of positions of the bits that are 1 in the whole number \`x\`, from the lowest, counting from 0 at the right, using shifts and masks rather than \`bin\` or strings. Then print \`set_bits(${x})\`.`,
          {
            fileName: "set_bits.py",
            starterCode: "def set_bits(x):\n    return []\n",
            tests: `def test_examples():\n    expect_equal(set_bits(0), [])\n    expect_equal(set_bits(1), [0])\n    expect_equal(set_bits(0b1010), [1, 3])\n    expect_equal(set_bits(255), [0, 1, 2, 3, 4, 5, 6, 7])\n\n\ndef test_large():\n    expect_equal(set_bits(2 ** 70 + 2), [1, 70])\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${listOf(set)}\n`)})\n`,
          },
          `def set_bits(x):\n    found = []\n    k = 0\n    while x:\n        if x & 1:\n            found.append(k)\n        x >>= 1\n        k += 1\n    return found\n\n\nprint(set_bits(${x}))\n`,
          [
            "Look at the lowest bit with x & 1, then shift x right by one.",
            "Keep a count of how far you have shifted.",
          ],
        );
      }
      const reversed = parseInt([...bitsOf(x, 8)].reverse().join(""), 2);
      return program(
        `Define \`reverse_byte(x)\` that returns the byte \`x\`, from 0 to 255, with the order of its eight bits reversed, so that bit 0 becomes bit 7 and bit 7 becomes bit 0, using shifts and masks. Then print \`reverse_byte(${x})\`.`,
        {
          fileName: "reverse.py",
          starterCode: "def reverse_byte(x):\n    return x\n",
          tests: `def test_examples():\n    expect_equal(reverse_byte(0), 0)\n    expect_equal(reverse_byte(1), 128)\n    expect_equal(reverse_byte(128), 1)\n    expect_equal(reverse_byte(0b1100_0000), 0b0000_0011)\n    expect_equal(reverse_byte(0b1010_0110), 0b0110_0101)\n\n\ndef test_twice():\n    for x in range(256):\n        expect_equal(reverse_byte(reverse_byte(x)), x)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${reversed}\n`)})\n`,
        },
        `def reverse_byte(x):\n    out = 0\n    for k in range(8):\n        out = (out << 1) | ((x >> k) & 1)\n    return out\n\n\nprint(reverse_byte(${x}))\n`,
        [
          "Take the bits of x from the lowest up.",
          "Each one goes in at the bottom of the answer, after shifting the answer left.",
        ],
      );
    },
  }),
];

export const generators = generated(templates);
