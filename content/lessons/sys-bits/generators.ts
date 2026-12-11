import "server-only";
import { mistakes } from "@/content/algebra";
import { GAP, gapOf, number, program, quick, retry, short, slow, word, type Fill } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";
import { bitsOf, pattern, popcount, signed, spaced } from "@/lib/viz/bits";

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
  // Bitwise operations.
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
    slot: "bt-ops",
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
    id: "sys.bitwise.mask",
    concept: "sys.bitwise",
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
    id: "sys.bitwise.gap-test",
    concept: "sys.bitwise",
    slot: "bt-masks",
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
    id: "sys.bitwise.lowest",
    concept: "sys.bitwise",
    slot: "bt-masks",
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
  slow({
    id: "sys.bitwise.write",
    concept: "sys.bitwise",
    slot: "bt-masks",
    make(rng) {
      const kind = rng.pick(["positions", "parity", "reverse"] as const);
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

  // Fixed-width integers.
  quick({
    id: "sys.fixed-width.wrap",
    concept: "sys.fixed-width",
    slot: "fw-range",
    seconds: 50,
    make(rng) {
      return retry(() => {
        const n = rng.pick([8, 16] as const);
        const top = 2 ** n;
        const times = rng.int(0, 2) === 0;
        const a = times ? rng.int(n === 8 ? 20 : 300, n === 8 ? 90 : 2000) : rng.int(top / 2, top - 1);
        const b = times ? rng.int(3, n === 8 ? 12 : 200) : rng.int(top / 4, top - 1);
        const exact = times ? a * b : a + b;
        const value = exact % top;
        if (exact < top) return null;
        const op = times ? "*" : "+";
        const wrong = mistakes(String(value), [exact, top - 1, exact - top + 1, value + top / 2].map(String));
        const item = number(`In an unsigned ${n}-bit integer, what is \`${a} ${op} ${b}\`?`, value, {
          check: `(${a} ${op} ${b}) % 2 ** ${n}`,
          explanation: `The true answer, ${exact}, is more than ${top - 1}, the most ${n} bits hold. The bits beyond the ${n}th are lost, which leaves it modulo ${top}: ${exact} − ${exact - value} = ${value}.`,
          hints: [`What is the largest number ${n} bits hold?`, `Work out the true answer modulo ${top}.`],
        });
        return { ...item, wrong };
      });
    },
  }),
  quick({
    id: "sys.fixed-width.read",
    concept: "sys.fixed-width",
    slot: "fw-range",
    seconds: 50,
    make(rng) {
      const u = rng.int(129, 254);
      const value = signed(u, 8);
      const item = number(`In 8-bit two's complement, what number is \`${spaced(bitsOf(u, 8))}\`?`, value, {
        check: `${u} - 256`,
        explanation: `The top bit is worth −128 and the others add to ${u - 128}, so it is −128 + ${u - 128} = ${minus(value)}. Read as unsigned it would be ${u}, which is 256 more.`,
        hints: ["The top bit is worth −128.", "Add the worths of the other bits that are set."],
      });
      return { ...item, wrong: mistakes(String(value), [u, -(u - 128), u - 255, value + 1].map(String)) };
    },
  }),
  quick({
    id: "sys.fixed-width.range",
    concept: "sys.fixed-width",
    slot: "fw-range",
    seconds: 45,
    make(rng) {
      const n = rng.pick([4, 5, 6, 7, 8, 10, 12, 16, 20, 24] as const);
      const kind = rng.pick(["unsigned max", "signed max", "signed min"] as const);
      const value = { "unsigned max": 2 ** n - 1, "signed max": 2 ** (n - 1) - 1, "signed min": -(2 ** (n - 1)) }[kind];
      const prompt = {
        "unsigned max": `What is the largest value an unsigned ${n}-bit integer can hold?`,
        "signed max": `What is the largest value a signed ${n}-bit integer can hold?`,
        "signed min": `What is the least value a signed ${n}-bit integer can hold?`,
      }[kind];
      const wrong = {
        "unsigned max": [2 ** n, 2 ** (n - 1) - 1, 2 ** (n - 1)],
        "signed max": [2 ** (n - 1), 2 ** n - 1, 2 ** (n - 2) - 1],
        "signed min": [-(2 ** (n - 1)) + 1, -(2 ** n), -(2 ** n) + 1],
      }[kind];
      const item = number(prompt, value, {
        check: { "unsigned max": `2 ** ${n} - 1`, "signed max": `2 ** ${n - 1} - 1`, "signed min": `-(2 ** ${n - 1})` }[
          kind
        ],
        explanation: {
          "unsigned max": `${n} bits make 2 to the ${n} patterns, and counting from 0 the last of them is 2 to the ${n}, minus 1: ${value}.`,
          "signed max": `The top bit is the sign, worth −2 to the ${n - 1}, so the largest value has it clear and every other bit set: 2 to the ${n - 1}, minus 1, which is ${value}.`,
          "signed min": `The top bit is worth −2 to the ${n - 1}, and the least value has only that bit set: ${minus(value)}, one further from 0 than the largest value.`,
        }[kind],
        hints: [
          `How many patterns do ${n} bits make?`,
          kind === "unsigned max" ? "Counting starts at 0." : "The top bit is worth a negative amount.",
        ],
      });
      return { ...item, wrong: mistakes(String(value), wrong.map(String)) };
    },
  }),
  quick({
    id: "sys.fixed-width.flip",
    concept: "sys.fixed-width",
    slot: "fw-wrap",
    seconds: 50,
    make(rng) {
      const v = rng.int(3, 120);
      const value = -v;
      const pat = spaced(bitsOf(v, 8));
      const flipped = spaced(bitsOf(~v, 8));
      const item = number(
        `In a signed byte, \`x\` holds the bits \`${pat}\`. Every bit of \`x\` is flipped, and then 1 is added. What number do the new bits hold?`,
        value,
        {
          check: `-${v}`,
          explanation: `${pat} is ${v}. Flipping every bit and adding 1 negates a number in two's complement: flipped it is ${flipped}, and 1 more is ${spaced(bitsOf(-v, 8))}, which is ${minus(value)}.`,
          hints: ["What number is x?", "Flip, then add 1, is how two's complement negates."],
        },
      );
      return { ...item, wrong: mistakes(String(value), [255 - v, 256 - v, -v - 1, v - 1].map(String)) };
    },
  }),
  short({
    id: "sys.fixed-width.pattern",
    concept: "sys.fixed-width",
    slot: "fw-range",
    seconds: 75,
    make(rng) {
      const v = -rng.int(2, 127);
      const bits = bitsOf(v, 8);
      return word(`What are the eight bits that hold ${minus(v)} in a signed byte?`, bits, {
        accept: [spaced(bits), `0b${bits}`],
        check: `f"{${v} & 0xFF:08b}"`,
        explanation: `${-v} is ${spaced(bitsOf(-v, 8))}. Flipping every bit gives ${spaced(bitsOf(~-v, 8))}, and adding 1 gives ${spaced(bits)}. Check: the top bit is worth −128 and the rest add to ${pattern(v, 8) - 128}, which makes ${minus(v)}.`,
        hints: [`Write ${-v} in eight bits.`, "Flip every bit, then add 1."],
      });
    },
  }),
  short({
    id: "sys.fixed-width.sum",
    concept: "sys.fixed-width",
    slot: "fw-wrap",
    seconds: 75,
    make(rng) {
      return retry(() => {
        const same = rng.int(0, 2) > 0;
        const sign = rng.pick([1, -1]);
        const a = same ? sign * rng.int(50, 127) : rng.int(50, 127);
        const b = same ? sign * rng.int(50, 127) : -rng.int(50, 128);
        const exact = a + b;
        const value = signed(exact, 8);
        if (same && value === exact) return null;
        return number(`In a signed 8-bit integer, what does \`${a} + ${b < 0 ? `(${b})` : b}\` give?`, value, {
          check: `(lambda u: u - 256 if u >= 128 else u)((${a} + ${b}) % 256)`,
          explanation:
            value === exact
              ? `The numbers have opposite signs, so the true sum, ${minus(exact)}, lies between them and fits: no overflow.`
              : `The true sum, ${minus(exact)}, is outside −128 to 127, so it overflows. The hardware keeps it modulo 256, and those bits read as ${minus(value)}: ${exact > 0 ? "256 less" : "256 more"} than the true sum.`,
          hints: [
            "Work out the true sum first. Does it fit in −128 to 127?",
            "If not, add or take away 256 until it does.",
          ],
        });
      });
    },
  }),
  slow({
    id: "sys.fixed-width.write",
    concept: "sys.fixed-width",
    slot: "fw-wrap",
    make(rng) {
      const kind = rng.pick(["wrapping", "saturating", "overflows"] as const);
      const n = rng.pick([8, 16] as const);
      const half = 2 ** (n - 1);
      const a = rng.int(half / 2, half - 1);
      const b = rng.int(half / 2, half - 1);
      const exact = a + b;
      if (kind === "wrapping") {
        return program(
          `Define \`add(a, b, n)\` that adds two signed \`n\`-bit integers as \`n\`-bit hardware does: the answer modulo 2ⁿ, read as two's complement. Then print \`add(${a}, ${b}, ${n})\`.`,
          {
            fileName: "wrapping.py",
            starterCode: "def add(a, b, n):\n    return a + b\n",
            tests: `def test_fits():\n    expect_equal(add(3, 4, 8), 7)\n    expect_equal(add(-3, -4, 8), -7)\n    expect_equal(add(-128, 127, 8), -1)\n\n\ndef test_wraps():\n    expect_equal(add(127, 1, 8), -128)\n    expect_equal(add(-128, -1, 8), 127)\n    expect_equal(add(100, 100, 8), -56)\n    expect_equal(add(32767, 2, 16), -32767)\n    expect_equal(add(2 ** 63 - 1, 1, 64), -(2 ** 63))\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${signed(exact, n)}\n`)})\n`,
          },
          `def add(a, b, n):\n    u = (a + b) % (1 << n)\n    if u >= 1 << (n - 1):\n        u -= 1 << n\n    return u\n\n\nprint(add(${a}, ${b}, ${n}))\n`,
          [
            "Python's % with a positive divisor gives a pattern from 0 to 2 to the n, minus 1.",
            "A pattern with its top bit set reads as 2 to the n less.",
          ],
        );
      }
      if (kind === "saturating") {
        return program(
          `Some hardware, for sound and for images, does not wrap round: a sum too large becomes the largest value, and one too small the least. Define \`add_saturating(a, b, n)\` for signed \`n\`-bit integers that does this. Then print \`add_saturating(${a}, ${b}, ${n})\` and \`add_saturating(${-a}, ${-b}, ${n})\` on one line.`,
          {
            fileName: "saturating.py",
            starterCode: "def add_saturating(a, b, n):\n    return a + b\n",
            tests: `def test_fits():\n    expect_equal(add_saturating(3, 4, 8), 7)\n    expect_equal(add_saturating(-100, 100, 8), 0)\n\n\ndef test_clamps():\n    expect_equal(add_saturating(127, 1, 8), 127)\n    expect_equal(add_saturating(-128, -1, 8), -128)\n    expect_equal(add_saturating(100, 100, 8), 127)\n    expect_equal(add_saturating(-30000, -30000, 16), -32768)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${Math.min(exact, half - 1)} ${Math.max(-exact, -half)}\n`)})\n`,
          },
          `def add_saturating(a, b, n):\n    low, high = -(1 << (n - 1)), (1 << (n - 1)) - 1\n    return max(low, min(high, a + b))\n\n\nprint(add_saturating(${a}, ${b}, ${n}), add_saturating(${-a}, ${-b}, ${n}))\n`,
          [
            "Work out the least and greatest values n bits hold.",
            "Then clamp the true sum between them with min and max.",
          ],
        );
      }
      return program(
        `Define \`overflows(a, b, n)\` that returns whether adding the signed \`n\`-bit integers \`a\` and \`b\` overflows, using only what \`n\`-bit hardware would see: the sum's bits. The sum overflows exactly when \`a\` and \`b\` have the same sign and the wrapped sum has the other. Then print \`overflows(${a}, ${b}, ${n})\` and \`overflows(${a}, ${-b}, ${n})\` on one line.`,
        {
          fileName: "overflow.py",
          starterCode: "def overflows(a, b, n):\n    return False\n",
          tests: `def test_no_overflow():\n    expect_equal(overflows(3, 4, 8), False)\n    expect_equal(overflows(-128, 127, 8), False)\n    expect_equal(overflows(-64, -64, 8), False)\n\n\ndef test_overflow():\n    expect_equal(overflows(127, 1, 8), True)\n    expect_equal(overflows(-128, -1, 8), True)\n    expect_equal(overflows(100, 100, 8), True)\n    expect_equal(overflows(-20000, -20000, 16), True)\n\n\ndef test_every_byte_pair():\n    for a in range(-128, 128, 7):\n        for b in range(-128, 128, 5):\n            expect_equal(overflows(a, b, 8), not -128 <= a + b <= 127)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${exact >= half ? "True" : "False"} False\n`)})\n`,
        },
        `def overflows(a, b, n):\n    u = (a + b) % (1 << n)\n    s = u - (1 << n) if u >= 1 << (n - 1) else u\n    return (a < 0) == (b < 0) and (s < 0) != (a < 0)\n\n\nprint(overflows(${a}, ${b}, ${n}), overflows(${a}, ${-b}, ${n}))\n`,
        ["First work out the wrapped sum, as the hardware would.", "Compare its sign with the signs of a and b."],
      );
    },
  }),
];

export const generators = generated(templates);
