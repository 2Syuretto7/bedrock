import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Bits and integers, each served as written. */
export const questions = [
  // Bitwise operations.
  written({
    id: "bt-and",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bt-ops",
    prompt: "What is `13 & 7`?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["15", "10", "20"],
    explanation:
      "13 is 1101 and 7 is 0111. & keeps a 1 only where both have one: 0101, which is 5. Where either has one gives 15, which is 13 | 7, and where exactly one has one gives 10, which is 13 ^ 7.",
    hints: ["Write both numbers in binary, one above the other.", "& gives 1 only where both bits are 1."],
    check: "13 & 7",
  }),
  written({
    id: "bt-shift",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "bt-ops",
    prompt: "What is `3 << 4`?",
    question: { kind: "number" },
    key: { kind: "number", value: 48 },
    wrong: ["12", "81", "7"],
    explanation:
      "Shifting left by 4 places multiplies by 2 to the 4, which is 16: 3 × 16 = 48. In binary, 11 becomes 110000.",
    hints: ["Each place to the left doubles the number.", "How many doublings is a shift by 4?"],
    check: "3 << 4",
  }),
  written({
    id: "bt-low-byte",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bt-masks",
    prompt: "What is `0x1234 & 0xFF`, written in decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 52 },
    wrong: ["18", "4660", "255"],
    explanation:
      "0xFF has a 1 in each of the lowest eight bits, so the & keeps the lowest byte of 0x1234, which is the last two hex digits, 0x34. That is 3 × 16 + 4 = 52.",
    hints: ["Each hex digit is four bits, so 0xFF covers the last two hex digits.", "Then turn 0x34 into decimal."],
    check: "0x1234 & 0xFF",
  }),
  written({
    id: "bt-test-bit",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bt-masks",
    prompt: "Which expression is 1 when bit 3 of `x` is set, and 0 when it is not, counting bits from 0 at the right?",
    question: {
      kind: "choice",
      options: ["`(x >> 3) & 1`", "`x & 3`", "`(x << 3) & 1`", "`x >> 3`"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Shifting right by 3 brings bit 3 down to place 0, and & 1 clears every other bit. x & 3 keeps bits 0 and 1, since 3 is 11 in binary. Shifting left moves bits away from place 0, and x >> 3 keeps every bit from 3 up, not only bit 3.",
    hints: ["First move bit 3 down to the bottom place.", "Then clear everything but the bottom bit."],
  }),
  written({
    id: "bt-words",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bt-masks",
    prompt: "What does this program print?",
    question: { kind: "output", code: "print(6 and 3, 6 & 3, 6 or 3, 6 | 3)\n" },
    key: { kind: "output", expected: "3 2 6 7" },
    wrong: ["2 2 7 7", "True 2 True 7", "3 3 6 6"],
    explanation:
      "The words work on whole values: 6 and 3 is 3, the last value it had to look at, and 6 or 3 is 6, the first true one. The symbols work bit by bit: 110 & 011 is 010, which is 2, and 110 | 011 is 111, which is 7.",
    hints: ["and and or hand back one of the values they were given.", "& and | combine the bits of 110 and 011."],
  }),
  written({
    id: "bt-set-clear",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "bt-masks",
    prompt: "What is `0b1011_0110 & ~0b0011_0000 | 0b0000_0001`, written in binary with eight digits?",
    question: { kind: "word" },
    key: { kind: "word", expected: "10000111", accept: ["1000 0111", "0b10000111"] },
    wrong: ["10110111", "10000110", "00000111"],
    explanation:
      "~ binds tightest, then &, then |. & ~0b0011_0000 clears bits 4 and 5, giving 1000 0110, and | 0b0000_0001 sets bit 0, giving 1000 0111.",
    hints: ["& ~mask clears the bits of the mask; | mask sets them.", "Which runs first, & or |?"],
    check: 'f"{0b1011_0110 & ~0b0011_0000 | 0b0000_0001:08b}"',
  }),
  written({
    id: "bt-lowest-bits",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bt-masks",
    prompt:
      "`x & (x - 1)` is `x` with its lowest 1 bit cleared. Starting from `x = 200`, how many times can `x = x & (x - 1)` run before `x` is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Each run clears one bit that is set, so it runs once for each set bit of 200. In binary 200 is 1100 1000, which has three: 200 becomes 192, then 128, then 0.",
    hints: ["Write 200 in binary.", "Each run clears exactly one bit that is set."],
    check: "bin(200).count('1')",
  }),
  written({
    id: "bt-field",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bt-masks",
    prompt:
      "A colour packs 5 bits of red, then 6 of green, then 5 of blue into 16 bits, red at the top. For the colour `0x7E0F`, what is the green field, `(c >> 5) & 0x3F`, in decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 48 },
    explanation:
      "0x7E0F is 0111 1110 0000 1111. Shifting right by 5 drops the 5 blue bits, 01111, leaving 0111 1110 000, and & 0x3F keeps the lowest six of those, 110000, which is 48.",
    hints: ["Write the colour out in binary, four bits to each hex digit.", "Green is bits 5 to 10."],
    check: "(0x7E0F >> 5) & 0x3F",
  }),
  written({
    id: "bt-xor-swap",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bt-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = 12
b = 10
a = a ^ b
b = a ^ b
a = a ^ b
print(a, b, a ^ b)
`,
    },
    key: { kind: "output", expected: "10 12 6" },
    explanation:
      "After the first line a holds 12 ^ 10. Then b = 12 ^ 10 ^ 10, which is 12, since x ^ y ^ y is x. Then a = 12 ^ 10 ^ 12, which is 10. The two have swapped, and 10 ^ 12 is 0110, which is 6.",
    hints: ["x ^ y ^ y is x again, whatever y is.", "Write what a and b hold after each line, as xors of 12 and 10."],
  }),
  written({
    id: "bt-write-flags",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bt-masks",
    prompt:
      "A program keeps eight yes-or-no settings as the bits of one integer, bit 0 to bit 7. Define `set_bit(flags, k)`, `clear_bit(flags, k)`, `flip_bit(flags, k)` and `has_bit(flags, k)`, the first three returning the new integer and the last `True` or `False`, using `&`, `|`, `^`, `~` and `<<`. Then print `set_bit(0b1000, 1)`, `clear_bit(0b1111, 0)` and `has_bit(0b0100, 2)` on one line.",
    question: {
      kind: "code",
      fileName: "flags.py",
      starterCode: `def set_bit(flags, k):
    return flags


def clear_bit(flags, k):
    return flags


def flip_bit(flags, k):
    return flags


def has_bit(flags, k):
    return False
`,
      tests: `def test_set():
    expect_equal(set_bit(0, 0), 1)
    expect_equal(set_bit(0b1000, 1), 0b1010)
    expect_equal(set_bit(0b1010, 1), 0b1010)
    expect_equal(set_bit(0, 7), 128)


def test_clear():
    expect_equal(clear_bit(0b1111, 0), 0b1110)
    expect_equal(clear_bit(0b1111, 3), 0b0111)
    expect_equal(clear_bit(0b0100, 1), 0b0100)
    expect_equal(clear_bit(255, 7), 127)


def test_flip():
    expect_equal(flip_bit(0b0101, 0), 0b0100)
    expect_equal(flip_bit(0b0101, 1), 0b0111)
    expect_equal(flip_bit(flip_bit(77, 5), 5), 77)


def test_has():
    expect_equal(has_bit(0b0100, 2), True)
    expect_equal(has_bit(0b0100, 1), False)
    expect_equal([k for k in range(8) if has_bit(0b10010110, k)], [1, 2, 4, 7])


def test_program():
    expect_equal(output(), "10 14 True\\n")
`,
    },
    solution: `def set_bit(flags, k):
    return flags | (1 << k)


def clear_bit(flags, k):
    return flags & ~(1 << k)


def flip_bit(flags, k):
    return flags ^ (1 << k)


def has_bit(flags, k):
    return (flags >> k) & 1 == 1


print(set_bit(0b1000, 1), clear_bit(0b1111, 0), has_bit(0b0100, 2))
`,
    hints: [
      "Each one works with the mask 1 << k, which has only bit k set.",
      "| sets, & ~ clears and ^ flips; for has_bit, shift bit k down and look at it.",
    ],
  }),
  written({
    id: "bt-write-pack",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 1,
    slot: "bt-masks",
    prompt:
      "A colour in 16 bits holds 5 bits of red at the top, then 6 bits of green, then 5 bits of blue at the bottom. Define `pack(r, g, b)` that returns the 16-bit number, and `unpack(c)` that returns the tuple `(r, g, b)`. Then print `hex(pack(31, 0, 31))` and `unpack(0x07E0)` on one line.",
    question: {
      kind: "code",
      fileName: "colour.py",
      starterCode: `def pack(r, g, b):
    return r + g + b


def unpack(c):
    return (0, 0, 0)
`,
      tests: `def test_pack():
    expect_equal(pack(0, 0, 0), 0)
    expect_equal(pack(31, 63, 31), 0xFFFF)
    expect_equal(pack(31, 0, 0), 0xF800)
    expect_equal(pack(0, 63, 0), 0x07E0)
    expect_equal(pack(0, 0, 31), 0x001F)
    expect_equal(pack(31, 32, 16), 0xFC10)


def test_unpack():
    expect_equal(unpack(0xFC10), (31, 32, 16))
    expect_equal(unpack(0xFFFF), (31, 63, 31))
    expect_equal(unpack(0x0001), (0, 0, 1))


def test_round_trip():
    for c in [0, 1, 0x1234, 0xABCD, 0x8000, 0xFFFF]:
        expect_equal(pack(*unpack(c)), c)


def test_program():
    expect_equal(output(), "0xf81f (0, 63, 0)\\n")
`,
    },
    solution: `def pack(r, g, b):
    return (r << 11) | (g << 5) | b


def unpack(c):
    return (c >> 11) & 0x1F, (c >> 5) & 0x3F, c & 0x1F


print(hex(pack(31, 0, 31)), unpack(0x07E0))
`,
    hints: [
      "Shift each field up to where it starts: red starts at bit 11 and green at bit 5.",
      "To unpack, shift each field down to the bottom, then mask off what lies above it.",
    ],
  }),

  // Fixed-width integers.
  written({
    id: "fw-signed-16",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fw-range",
    prompt: "What is the least value a signed 16-bit integer can hold?",
    question: { kind: "number" },
    key: { kind: "number", value: -32768 },
    wrong: ["-32767", "-65536", "-65535"],
    explanation:
      "In two's complement the top bit of 16 is worth −2 to the 15, which is −32768, and the least value has only that bit set. There is one more negative value than positive: the most is 32767.",
    hints: ["The least value has only the top bit set.", "What is the top bit of 16 worth?"],
    check: "-(2 ** 15)",
  }),
  written({
    id: "fw-wrap-byte",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fw-range",
    prompt: "In an unsigned 8-bit integer, what is `200 + 100`?",
    question: { kind: "number" },
    key: { kind: "number", value: 44 },
    wrong: ["300", "255", "100"],
    explanation:
      "The true sum, 300, needs nine bits. The ninth bit, worth 256, is lost, leaving 300 − 256 = 44: the sum modulo 256.",
    hints: ["What is the largest number 8 bits hold?", "What is left once the bit worth 256 is dropped?"],
    check: "(200 + 100) % 256",
  }),
  written({
    id: "fw-read",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fw-range",
    prompt: "In 8-bit two's complement, what number is `1111 0110`?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    wrong: ["246", "-118", "-9"],
    explanation:
      "The top bit is worth −128 and the rest add to 64 + 32 + 16 + 4 + 2 = 118, so it is −128 + 118 = −10. Read as unsigned it would be 246, which is 256 more.",
    hints: ["The top bit is worth −128.", "Add the worths of the other bits that are set."],
    check: "0b11110110 - 256",
  }),
  written({
    id: "fw-negate",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fw-range",
    prompt: "What is −20 as an 8-bit two's complement pattern?",
    question: { kind: "word" },
    key: { kind: "word", expected: "11101100", accept: ["1110 1100", "0b11101100"] },
    wrong: ["00010100", "11101011", "10010100"],
    explanation:
      "20 is 0001 0100. Flipping every bit gives 1110 1011, and adding 1 gives 1110 1100. Check: −128 + 64 + 32 + 8 + 4 = −20.",
    hints: ["Write 20 in eight bits.", "Flip every bit, then add 1."],
    check: 'f"{-20 & 0xFF:08b}"',
  }),
  written({
    id: "fw-mask-python",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fw-wrap",
    prompt: "What does this program print?",
    question: { kind: "output", code: "print((250 + 10) & 0xFF, -1 & 0xFF, ~5, -7 >> 1)\n" },
    key: { kind: "output", expected: "4 255 -6 -4" },
    wrong: ["4 255 250 -3", "260 -1 -6 -4", "4 -1 250 -3"],
    explanation:
      "& 0xFF keeps the lowest byte: 260 becomes 4, and −1, all ones, becomes 255. Python's ~5 is −5 − 1 = −6, as if it had endless bits, and −7 >> 1 is −4, rounded down.",
    hints: [
      "& 0xFF gives the byte that holds a number, read as unsigned.",
      "Python's ~x is −x − 1, and >> rounds down.",
    ],
  }),
  written({
    id: "fw-days",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "fw-wrap",
    prompt:
      "A program counts the milliseconds since it started in a signed 32-bit integer, starting at 0. To the nearest whole day, how long does it run before the count overflows?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "The largest signed 32-bit value is 2 to the 31 minus 1, so the count overflows at 2147483648 milliseconds. That is about 2147484 seconds, which divided by 86400 seconds a day is about 24.86 days: 25 to the nearest day.",
    hints: ["Where does a signed 32-bit integer overflow?", "Turn that many milliseconds into days."],
    check: "round(2 ** 31 / 1000 / 86400)",
  }),
  written({
    id: "fw-widen",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fw-range",
    prompt:
      "The 4-bit two's complement pattern `1011` is copied into an 8-bit signed integer, keeping its value. What are the eight bits?",
    question: { kind: "word" },
    key: { kind: "word", expected: "11111011", accept: ["1111 1011", "0b11111011"] },
    explanation:
      "In 4 bits, 1011 is −8 + 2 + 1 = −5. In 8 bits −5 is 1111 1011: the sign bit is copied into every new place on the left. Padding with zeros, 0000 1011, would make it 11.",
    hints: ["What value does 1011 hold in 4 bits?", "Write that value in 8 bits."],
    check: 'f"{(0b1011 - 16) & 0xFF:08b}"',
  }),
  written({
    id: "fw-multiply",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "fw-wrap",
    prompt: "In a signed 8-bit integer, what does `100 * 3` give?",
    question: { kind: "number" },
    key: { kind: "number", value: 44 },
    explanation:
      "The true product is 300. Modulo 256 that is 44, whose top bit is 0, so it reads as 44 even as a signed number. The answer is wrong, but positive: an overflow need not change the sign.",
    hints: ["Work out 300 modulo 256.", "Then read those eight bits as a signed number."],
    check: "(lambda u: u - 256 if u >= 128 else u)((100 * 3) % 256)",
  }),
  written({
    id: "fw-write-convert",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fw-wrap",
    prompt:
      "Define `to_unsigned(x, n)`, which returns the `n`-bit pattern that holds the integer `x`, read as unsigned, and `to_signed(u, n)`, which reads an `n`-bit pattern `u` from 0 to 2ⁿ − 1 as two's complement. Then print `to_unsigned(-1, 8)`, `to_signed(200, 8)` and `to_signed(to_unsigned(-12345, 16), 16)` on one line.",
    question: {
      kind: "code",
      fileName: "widths.py",
      starterCode: `def to_unsigned(x, n):
    return x


def to_signed(u, n):
    return u
`,
      tests: `def test_to_unsigned():
    expect_equal(to_unsigned(5, 8), 5)
    expect_equal(to_unsigned(-1, 8), 255)
    expect_equal(to_unsigned(-128, 8), 128)
    expect_equal(to_unsigned(256, 8), 0)
    expect_equal(to_unsigned(-1, 32), 4294967295)


def test_to_signed():
    expect_equal(to_signed(127, 8), 127)
    expect_equal(to_signed(128, 8), -128)
    expect_equal(to_signed(255, 8), -1)
    expect_equal(to_signed(0, 8), 0)
    expect_equal(to_signed(0x8000, 16), -32768)


def test_round_trip():
    for n in [4, 8, 16, 64]:
        for x in [0, 1, -1, 2 ** (n - 1) - 1, -(2 ** (n - 1))]:
            expect_equal(to_signed(to_unsigned(x, n), n), x)


def test_program():
    expect_equal(output(), "255 -56 -12345\\n")
`,
    },
    solution: `def to_unsigned(x, n):
    return x & ((1 << n) - 1)


def to_signed(u, n):
    if u >= 1 << (n - 1):
        return u - (1 << n)
    return u


print(to_unsigned(-1, 8), to_signed(200, 8), to_signed(to_unsigned(-12345, 16), 16))
`,
    hints: [
      "Masking with 2 to the n, minus 1, keeps the lowest n bits.",
      "A pattern whose top bit is set reads as 2 to the n less than its unsigned value.",
    ],
  }),
  written({
    id: "fw-prove",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 1,
    slot: "fw-prove",
    ...proof(
      "Signed $n$-bit integers hold the whole numbers from $-2^{n-1}$ to $2^{n-1} - 1$. Prove that if $x$ and $y$ are both in that range and have opposite signs, $x < 0 \\le y$, then $x + y$ is in the range too, so adding two numbers of opposite signs never overflows. Then give two signed 8-bit numbers of the same sign whose sum does overflow.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Shows both bounds from the inequalities given: x + y < y ≤ 2ⁿ⁻¹ − 1, since x < 0, and x + y ≥ x ≥ −2ⁿ⁻¹, since y ≥ 0. Score 1 when only one bound is shown.",
            concepts: ["sys.fixed-width"],
          },
          {
            criterion: "cases",
            guide:
              "Covers every pair with x < 0 ≤ y, y = 0 included, by an argument from the inequalities, not by trying a few numbers.",
            concepts: ["sys.fixed-width"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that x + y lies in the range, so no overflow occurs, and gives a correct example of an overflow with two 8-bit numbers of the same sign, such as 100 + 100 = 200 > 127, or −100 + −100 = −200 < −128.",
          },
        ],
        solution: [
          "Let $-2^{n-1} \\le x < 0 \\le y \\le 2^{n-1} - 1$.",
          "Upper bound: since $x < 0$, $x + y < y \\le 2^{n-1} - 1$.",
          "Lower bound: since $y \\ge 0$, $x + y \\ge x \\ge -2^{n-1}$.",
          "So $-2^{n-1} \\le x + y \\le 2^{n-1} - 1$: the sum is in the range, and adding numbers of opposite signs never overflows.",
          "With the same sign it can: in 8 bits, $100 + 100 = 200 > 127$, so the sum of two signed bytes, each in range, overflows. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take −2ⁿ⁻¹ ≤ x < 0 ≤ y ≤ 2ⁿ⁻¹ − 1.",
              "As x is negative, x + y < y, and y is at most 2ⁿ⁻¹ − 1.",
              "As y is not negative, x + y ≥ x, and x is at least −2ⁿ⁻¹.",
              "So x + y is between −2ⁿ⁻¹ and 2ⁿ⁻¹ − 1 and cannot overflow.",
              "Example: 120 + 10 = 130, more than 127, so two positive bytes overflow.",
            ].join("\n"),
            scores: { justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one bound only",
            answer: [
              "x is negative, so x + y is less than y, which is at most 2ⁿ⁻¹ − 1.",
              "So the sum is never too big, and there is no overflow.",
              "Example of overflow: 100 + 100 = 200 in a signed byte, more than 127.",
            ].join("\n"),
            scores: { justified: 1, cases: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "checked by examples",
            answer: [
              "In 8 bits: −128 + 127 = −1, −1 + 0 = −1, −50 + 100 = 50 and −100 + 1 = −99 are all in range.",
              "So adding opposite signs never overflows.",
              "But 100 + 100 overflows.",
            ].join("\n"),
            scores: { justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a wrong example",
            answer: [
              "Since x < 0 ≤ y, we have x ≤ x + y < y.",
              "So −2ⁿ⁻¹ ≤ x ≤ x + y < y ≤ 2ⁿ⁻¹ − 1, and the sum is in range.",
              "Example of overflow with the same sign: −1 + −1 = −2 in 8 bits.",
            ].join("\n"),
            scores: { justified: 2, cases: 2, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Since x is negative, how does x + y compare with y?",
          "Since y is not negative, how does x + y compare with x?",
        ],
      },
    ),
  }),
];
