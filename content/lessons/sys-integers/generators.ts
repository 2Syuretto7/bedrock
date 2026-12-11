import "server-only";
import { mistakes } from "@/content/algebra";
import { number, program, quick, retry, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import { bitsOf, circleStep, pattern, signed, spaced } from "@/lib/viz/bits";

const minus = (x: number) => String(x).replace("-", "−");

const templates: Generator[] = [
  // Fixed-width integers.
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
    id: "sys.fixed-width.read",
    concept: "sys.fixed-width",
    slot: "fw-signed",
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
    id: "sys.fixed-width.flip",
    concept: "sys.fixed-width",
    slot: "fw-signed",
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
    slot: "fw-signed",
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
    id: "sys.fixed-width.extend",
    concept: "sys.fixed-width",
    slot: "fw-signed",
    seconds: 60,
    make(rng) {
      const from = rng.pick([4, 6] as const);
      const negative = rng.int(0, 3) > 0;
      const v = negative ? -rng.int(2, 2 ** (from - 1)) : rng.int(1, 2 ** (from - 1) - 1);
      const small = bitsOf(v, from);
      const wide = bitsOf(v, 8);
      return word(
        `The ${from}-bit two's complement pattern \`${small}\` is copied into a signed 8-bit integer, keeping its value. What are the eight bits?`,
        wide,
        {
          accept: [spaced(wide), `0b${wide}`],
          check: `f"{(${v}) & 0xFF:08b}"`,
          explanation: `In ${from} bits, ${small} is ${minus(v)}. Keeping the value means copying the sign bit, ${small[0]}, into each new place on the left: ${spaced(wide)}.${
            negative ? ` Padding with zeros instead would give ${pattern(v, from)}.` : ""
          }`,
          hints: [`What value does ${small} hold in ${from} bits?`, "Copy the top bit into every new place."],
        },
      );
    },
  }),
  slow({
    id: "sys.fixed-width.write",
    concept: "sys.fixed-width",
    slot: "fw-signed",
    make(rng) {
      const kind = rng.pick(["sign_extend", "as_signed_hex"] as const);
      if (kind === "sign_extend") {
        const u = rng.int(8, 15);
        const extended = pattern(signed(u, 4), 8);
        return program(
          `Define \`sign_extend(u, m, n)\` that takes an \`m\`-bit two's complement pattern \`u\`, from 0 to 2ᵐ − 1, and returns the \`n\`-bit pattern, \`n\` at least \`m\`, that holds the same value, using shifts and masks. Then print \`sign_extend(${u}, 4, 8)\`.`,
          {
            fileName: "extend.py",
            starterCode: "def sign_extend(u, m, n):\n    return u\n",
            tests: `def test_positive_unchanged():\n    expect_equal(sign_extend(0b0101, 4, 8), 0b0000_0101)\n    expect_equal(sign_extend(0, 4, 16), 0)\n\n\ndef test_negative():\n    expect_equal(sign_extend(0b1011, 4, 8), 0b1111_1011)\n    expect_equal(sign_extend(0b1000, 4, 8), 0b1111_1000)\n    expect_equal(sign_extend(0xFF, 8, 16), 0xFFFF)\n    expect_equal(sign_extend(0x80, 8, 32), 0xFFFFFF80)\n\n\ndef test_same_width():\n    expect_equal(sign_extend(0b1010, 4, 4), 0b1010)\n\n\ndef test_values_kept():\n    for m in [3, 4, 8]:\n        for u in range(2 ** m):\n            value = u - 2 ** m if u >= 2 ** (m - 1) else u\n            expect_equal(sign_extend(u, m, 16), value & 0xFFFF)\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${extended}\n`)})\n`,
          },
          `def sign_extend(u, m, n):\n    if u >> (m - 1) & 1:\n        u |= ((1 << n) - 1) & ~((1 << m) - 1)\n    return u\n\n\nprint(sign_extend(${u}, 4, 8))\n`,
          ["Is the top bit of the m-bit pattern set?", "If it is, set every bit from m up to n − 1 with a mask."],
        );
      }
      const x = -rng.int(2, 3000);
      const hex = pattern(x, 16).toString(16).padStart(4, "0");
      return program(
        `A debugger shows each signed 16-bit integer as four hex digits. Define \`as_hex16(x)\` that returns that text for an integer \`x\` from −32768 to 32767, such as \`"fffe"\` for −2 and \`"0005"\` for 5, by masking \`x\` to 16 bits first. Then print \`as_hex16(${x})\`.`,
        {
          fileName: "as_hex.py",
          starterCode: 'def as_hex16(x):\n    return ""\n',
          tests: `def test_positive():\n    expect_equal(as_hex16(0), "0000")\n    expect_equal(as_hex16(5), "0005")\n    expect_equal(as_hex16(32767), "7fff")\n\n\ndef test_negative():\n    expect_equal(as_hex16(-1), "ffff")\n    expect_equal(as_hex16(-2), "fffe")\n    expect_equal(as_hex16(-32768), "8000")\n    expect_equal(as_hex16(-256), "ff00")\n\n\ndef test_program():\n    expect_equal(output(), ${JSON.stringify(`${hex}\n`)})\n`,
        },
        `def as_hex16(x):\n    return f"{x & 0xFFFF:04x}"\n\n\nprint(as_hex16(${x}))\n`,
        [
          "& 0xFFFF gives the 16-bit pattern, read as unsigned.",
          "An f-string's :04x writes four hex digits, padded with zeros.",
        ],
      );
    },
  }),

  // Overflow.
  quick({
    id: "sys.overflow.wrap",
    concept: "sys.overflow",
    slot: "ov-wrap",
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
  short({
    id: "sys.overflow.sum",
    concept: "sys.overflow",
    slot: "ov-detect",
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
  quick({
    id: "sys.overflow.which",
    concept: "sys.overflow",
    slot: "ov-detect",
    seconds: 60,
    make(rng) {
      return retry(() => {
        const a = rng.int(1, 254);
        const b = rng.int(1, 254);
        const out = circleStep("+", a, b, 8);
        const right = out.unsignedOverflow
          ? out.signedOverflow
            ? "both"
            : "unsigned"
          : out.signedOverflow
            ? "signed"
            : "neither";
        if (rng.int(0, 3) > 0 && right === "neither") return null;
        const sa = signed(a, 8);
        const sb = signed(b, 8);
        const s = (x: number) => `(${x} - 256 if ${x} >= 128 else ${x})`;
        const item = word(
          `Two bytes, \`${spaced(bitsOf(a, 8))}\` and \`${spaced(bitsOf(b, 8))}\`, are added in 8 bits. Read as unsigned they are ${a} and ${b}; read as signed, ${minus(sa)} and ${minus(sb)}. Which readings overflow: neither, unsigned, signed or both?`,
          right,
          {
            check: `["neither", "unsigned", "signed", "both"][(${a} + ${b} > 255) + 2 * (not -128 <= ${s(a)} + ${s(b)} <= 127)]`,
            explanation: `Unsigned, ${a} + ${b} is ${a + b}, ${a + b > 255 ? "more than 255: a carry leaves the top bit" : "at most 255, so it fits"}. Signed, ${minus(sa)} + ${minus(sb)} is ${minus(sa + sb)}, ${
              out.signedOverflow
                ? "outside −128 to 127: two numbers of the same sign gave one of the other"
                : sa < 0 !== sb < 0
                  ? "and numbers of opposite signs never overflow"
                  : "within −128 to 127, so it fits"
            }. The bits are the same either way: ${spaced(bitsOf(out.bits, 8))}.`,
            hints: ["Work out each true sum.", "Unsigned holds 0 to 255; signed holds −128 to 127."],
          },
        );
        return { ...item, wrong: ["neither", "unsigned", "signed", "both"].filter((w) => w !== right) };
      });
    },
  }),
  slow({
    id: "sys.overflow.write",
    concept: "sys.overflow",
    slot: "ov-detect",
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
