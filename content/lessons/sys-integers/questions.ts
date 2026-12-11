import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Fixed-width integers, each served as written. */
export const questions = [
  // Fixed-width integers: unsigned, two's complement, widening and narrowing.
  written({
    id: "fw-signed-16",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fw-signed",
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
    id: "fw-read",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fw-signed",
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
    slot: "fw-signed",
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
    slot: "fw-signed",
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
    id: "fw-widen",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fw-signed",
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
    id: "fw-write-convert",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fw-signed",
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
    id: "fw-count-values",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fw-range",
    prompt: "How many different values can a 12-bit unsigned integer hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 4096 },
    wrong: ["4095", "2048", "144"],
    explanation:
      "Each of the 12 bits is 0 or 1 on its own, so there are 2 to the 12 patterns, 4096, read as 0 to 4095. 4095 is the largest value, not the count.",
    hints: ["Each bit doubles the number of patterns.", "Counting starts at 0."],
    check: "2 ** 12",
  }),
  written({
    id: "fw-bits-needed",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fw-range",
    prompt: "What is the fewest bits an unsigned integer needs to hold every whole number from 0 to 1,000,000?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "n bits hold 0 to 2 to the n, minus 1. 2 to the 19 is 524,288, too few, and 2 to the 20 is 1,048,576, enough: 20 bits.",
    hints: ["n bits reach 2 to the n, minus 1.", "Find the first power of two above 1,000,000."],
    check: "(1000000).bit_length()",
  }),
  written({
    id: "fw-narrow",
    concept: "sys.fixed-width",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "fw-signed",
    prompt:
      "A signed 16-bit integer holds 500. It is copied into a signed 8-bit integer, which keeps only its lowest 8 bits. What does the byte hold?",
    question: { kind: "number" },
    key: { kind: "number", value: -12 },
    wrong: ["244", "500", "127"],
    explanation:
      "500 is 0x01F4, so its lowest byte is 0xF4, which is 1111 0100. Its top bit is set, so as a signed byte it is −128 + 116 = −12. Read as unsigned it would be 244.",
    hints: ["Write 500 in hex.", "Read the lowest byte's top bit as −128."],
    check: "(lambda u: u - 256 if u >= 128 else u)(500 & 0xFF)",
  }),
  written({
    id: "fw-hex-signed",
    concept: "sys.fixed-width",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fw-signed",
    prompt: "What number does the 32-bit pattern `0xFFFFFFF0` hold, read as two's complement?",
    question: { kind: "number" },
    key: { kind: "number", value: -16 },
    explanation:
      "Its top bit is set, so it is negative, and its signed reading is its unsigned one less 2 to the 32. 0xFFFFFFFF would be −1, and 0xFFFFFFF0 is 15 less: −16.",
    hints: ["What is 0xFFFFFFFF in two's complement?", "How far below it is 0xFFFFFFF0?"],
    check: "0xFFFFFFF0 - 2 ** 32",
  }),

  // Overflow.
  written({
    id: "fw-wrap-byte",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ov-wrap",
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
    id: "fw-multiply",
    concept: "sys.overflow",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ov-wrap",
    prompt: "In a signed 8-bit integer, what does `100 * 3` give?",
    question: { kind: "number" },
    key: { kind: "number", value: 44 },
    explanation:
      "The true product is 300. Modulo 256 that is 44, whose top bit is 0, so it reads as 44 even as a signed number. The answer is wrong, but positive: an overflow need not change the sign.",
    hints: ["Work out 300 modulo 256.", "Then read those eight bits as a signed number."],
    check: "(lambda u: u - 256 if u >= 128 else u)((100 * 3) % 256)",
  }),
  written({
    id: "fw-days",
    concept: "sys.overflow",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ov-detect",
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
    id: "fw-prove",
    concept: "sys.overflow",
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
            concepts: ["sys.overflow"],
          },
          {
            criterion: "cases",
            guide:
              "Covers every pair with x < 0 ≤ y, y = 0 included, by an argument from the inequalities, not by trying a few numbers.",
            concepts: ["sys.overflow"],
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
  written({
    id: "ov-add8",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ov-wrap",
    prompt: "`add8` adds two signed bytes as 8-bit hardware does. What does this program print?",
    question: {
      kind: "output",
      code: `def add8(a, b):
    s = (a + b) & 0xFF
    return s - 256 if s >= 128 else s


print(add8(100, 50), add8(-100, -50), add8(100, -50))
`,
    },
    key: { kind: "output", expected: "-106 106 50" },
    wrong: ["150 -150 50", "-106 -106 50", "106 -106 50"],
    explanation:
      "100 + 50 is 150, past 127, so it wraps to 150 − 256 = −106. −100 + −50 is −150, below −128, and & 0xFF gives 106, whose top bit is clear, so it stays 106. 100 + −50 is 50, which fits: numbers of opposite signs never overflow.",
    hints: ["Work out each true sum first.", "Does it fit in −128 to 127? If not, add or take away 256."],
  }),
  written({
    id: "ov-unsigned-sub",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ov-wrap",
    prompt: "In an unsigned 8-bit integer, what is `5 - 10`?",
    question: { kind: "number" },
    key: { kind: "number", value: 251 },
    wrong: ["-5", "5", "250"],
    explanation:
      "The true answer, −5, is below 0, the least an unsigned byte holds, so it wraps round to −5 + 256 = 251. On the circle of a byte, stepping back from 0 lands on 255.",
    hints: ["Can an unsigned byte hold −5?", "Add 256 to bring it into 0 to 255."],
    check: "(5 - 10) % 256",
  }),
  written({
    id: "ov-c-unsigned",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ov-wrap",
    prompt: "In C an `unsigned int` is 32 bits and wraps round. What does this C program print?",
    question: {
      kind: "output",
      lang: "c",
      code: `#include <stdio.h>

int main(void) {
    unsigned int big = 4000000000u;
    unsigned int sum = big + 500000000u;
    printf("%u %d\\n", sum, sum < big);
    return 0;
}
`,
    },
    key: { kind: "output", expected: "205032704 1" },
    wrong: ["4500000000 0", "205032704 0", "4294967295 1"],
    explanation:
      "The true sum, 4,500,000,000, is more than 2 to the 32, minus 1, so it wraps to 4,500,000,000 − 4,294,967,296 = 205,032,704. That is less than big, which is how an unsigned overflow shows itself: the sum came out smaller than a number added, so sum < big is 1.",
    hints: ["How large can a 32-bit unsigned number be?", "After wrapping, compare the sum with big."],
  }),
  written({
    id: "ov-check-first",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ov-detect",
    prompt:
      "`a` and `b` are unsigned 32-bit integers, and `MAX` is the largest, 2³² − 1. Worked out in 32 bits itself, which test says whether `a + b` would overflow?",
    question: {
      kind: "choice",
      options: ["`a > MAX - b`", "`a + b > MAX`", "`a + b < 0`", "`a > MAX + b`"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "MAX - b is always between 0 and MAX, so it never wraps, and a + b fits exactly when a is at most MAX - b. a + b > MAX is never true in 32 bits, since the sum has already wrapped; an unsigned sum is never below 0; and MAX + b itself wraps.",
    hints: ["The test must not overflow itself.", "Move b to the other side of a + b ≤ MAX."],
  }),
  written({
    id: "ov-negate-min",
    concept: "sys.overflow",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ov-detect",
    prompt: "In a signed 8-bit integer, what does negating −128 give?",
    question: { kind: "number" },
    key: { kind: "number", value: -128 },
    wrong: ["128", "127", "0"],
    explanation:
      "The true answer, 128, is one more than 127, the most a signed byte holds, so it overflows. Flipping 1000 0000 gives 0111 1111, and adding 1 gives 1000 0000 again: −128.",
    hints: ["Can a signed byte hold 128?", "Flip 1000 0000 and add 1."],
    check: "(lambda u: u - 256 if u >= 128 else u)((-(-128)) & 0xFF)",
  }),
  written({
    id: "ov-year",
    concept: "sys.overflow",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ov-detect",
    prompt:
      "Unix machines long counted time as the seconds since the start of 1970 in a signed 32-bit integer. A year is about 31,557,000 seconds. In which year does that count overflow?",
    question: { kind: "number" },
    key: { kind: "number", value: 2038 },
    explanation:
      "The count overflows past 2 to the 31, minus 1, which is 2,147,483,647 seconds. Divided by about 31,557,000 seconds a year, that is a little over 68 years, so the count runs out in 1970 + 68 = 2038, in January.",
    hints: ["What is the largest signed 32-bit value?", "How many years of seconds is that?"],
    check: "1970 + int(2 ** 31 / 31557000)",
  }),
  written({
    id: "ov-write-checked",
    concept: "sys.overflow",
    mode: "reasoning",
    difficulty: 1,
    slot: "ov-detect",
    prompt:
      "Define `checked_add(a, b, n)` for signed `n`-bit integers `a` and `b`. It returns `a + b` when the sum fits in `n` bits, and otherwise raises `OverflowError`. Decide before adding, as C code must, by comparing `a` with the largest or least value less `b`, never by working out `a + b` first. Then print `checked_add(100, 27, 8)`, and print `overflow` when `checked_add(100, 28, 8)` raises.",
    question: {
      kind: "code",
      fileName: "checked.py",
      starterCode: `def checked_add(a, b, n):
    return a + b
`,
      tests: `def test_fits():
    expect_equal(checked_add(3, 4, 8), 7)
    expect_equal(checked_add(-128, 127, 8), -1)
    expect_equal(checked_add(127, 0, 8), 127)
    expect_equal(checked_add(-100, -28, 8), -128)
    expect_equal(checked_add(2 ** 31 - 2, 1, 32), 2 ** 31 - 1)


def test_overflows():
    for a, b in [(127, 1), (100, 28), (-128, -1), (-100, -29)]:
        try:
            checked_add(a, b, 8)
        except OverflowError:
            pass
        else:
            expect_equal(f"{a} + {b} raised", "it did not")


def test_every_pair():
    for a in range(-128, 128, 3):
        for b in range(-128, 128, 7):
            try:
                expect_equal(checked_add(a, b, 8), a + b)
            except OverflowError:
                expect_equal(-128 <= a + b <= 127, False)


def test_program():
    expect_equal(output(), "127\\noverflow\\n")
`,
    },
    solution: `def checked_add(a, b, n):
    most = (1 << (n - 1)) - 1
    least = -(1 << (n - 1))
    if b > 0 and a > most - b:
        raise OverflowError(f"{a} + {b} is too large for {n} bits")
    if b < 0 and a < least - b:
        raise OverflowError(f"{a} + {b} is too small for {n} bits")
    return a + b


print(checked_add(100, 27, 8))
try:
    checked_add(100, 28, 8)
except OverflowError:
    print("overflow")
`,
    hints: [
      "Work out the largest and least values n bits hold.",
      "A positive b can push the sum too high; a negative one too low. Test each against a.",
    ],
  }),
];
