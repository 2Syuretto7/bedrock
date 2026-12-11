import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Bitwise operations, each served as written. */
export const questions = [
  // Bitwise operations and the shifts.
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
    slot: "bt-shifts",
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
    id: "bt-words",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bt-ops",
    prompt: "What does this program print?",
    question: { kind: "output", code: "print(6 and 3, 6 & 3, 6 or 3, 6 | 3)\n" },
    key: { kind: "output", expected: "3 2 6 7" },
    wrong: ["2 2 7 7", "True 2 True 7", "3 3 6 6"],
    explanation:
      "The words work on whole values: 6 and 3 is 3, the last value it had to look at, and 6 or 3 is 6, the first true one. The symbols work bit by bit: 110 & 011 is 010, which is 2, and 110 | 011 is 111, which is 7.",
    hints: ["and and or hand back one of the values they were given.", "& and | combine the bits of 110 and 011."],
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
    id: "bt-not",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bt-ops",
    prompt: "What is `~12` in Python?",
    question: { kind: "number" },
    key: { kind: "number", value: -13 },
    wrong: ["243", "-12", "3"],
    explanation:
      "Python behaves as if its integers had endlessly many bits, the sign repeated to the left, so flipping every bit of 12 gives a negative number: ~x is always -x - 1, which is -13. In a single byte the flipped bits would read as 243 unsigned.",
    hints: ["Python's integers have no fixed width.", "~x is always -x - 1 in Python."],
    check: "~12",
  }),
  written({
    id: "bt-shift-negative",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bt-shifts",
    prompt: "What does this program print?",
    question: { kind: "output", code: "print(-7 >> 1, 7 >> 1, -1 >> 5, 5 >> 3)\n" },
    key: { kind: "output", expected: "-4 3 -1 0" },
    wrong: ["-3 3 -1 0", "-4 3 0 0", "-3 3 0 0"],
    explanation:
      "a >> k is a // 2 ** k, which rounds down, towards minus infinity: -7 // 2 is -4, 7 // 2 is 3, -1 // 32 is -1 and 5 // 8 is 0. Rounding towards zero, as C's / does, would give -3 and 0 instead of -4 and -1.",
    hints: ["a >> k is the same as a // 2 ** k.", "// rounds down, so a negative number stays negative."],
  }),
  written({
    id: "bt-precedence",
    concept: "sys.bitwise",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "bt-shifts",
    prompt: "What is `1 << 2 + 1`?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["5", "6", "3"],
    explanation:
      "+ binds more tightly than <<, so this is 1 << (2 + 1), which is 1 << 3, or 8. Reading it as (1 << 2) + 1 would give 5.",
    hints: ["Which runs first, + or <<?", "Shifts bind more loosely than arithmetic."],
    check: "1 << 2 + 1",
  }),
  written({
    id: "bt-xor-back",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bt-ops",
    prompt: "`a` is `0b1101`. `c = a ^ b` turns out to be `0b0110`. What is `b`, in decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "Exclusive or with a twice gives back what you started with, so b = a ^ c: 1101 ^ 0110 is 1011, which is 11. Check: 1101 ^ 1011 is 0110.",
    hints: ["x ^ a ^ a is x again.", "So b is a ^ c."],
    check: "0b1101 ^ 0b0110",
  }),
  written({
    id: "bt-bit-length",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bt-shifts",
    prompt: "Starting from `x = 5000`, how many times does `x >>= 1` run before `x` is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation:
      "Each shift drops one bit, so it runs once for each bit 5000 needs. 2 to the 12 is 4096 and 2 to the 13 is 8192, so 5000 needs 13 bits: (5000).bit_length() is 13.",
    hints: ["Each shift right drops the lowest bit.", "Between which two powers of two does 5000 lie?"],
    check: "(5000).bit_length()",
  }),
  written({
    id: "bt-write-multiply",
    concept: "sys.bitwise",
    mode: "reasoning",
    difficulty: 1,
    slot: "bt-shifts",
    prompt:
      "A processor without a multiply instruction multiplies by shifting and adding: for each bit of `b` that is 1, it adds `a` shifted left by that bit's place. Define `multiply(a, b)` for whole numbers `a` and `b`, 0 or more, that works this way, using `&`, `>>`, `<<` and `+` but never `*`. Then print `multiply(13, 11)`.",
    question: {
      kind: "code",
      fileName: "multiply.py",
      starterCode: `def multiply(a, b):
    total = 0
    return total
`,
      tests: `def test_small():
    expect_equal(multiply(0, 5), 0)
    expect_equal(multiply(5, 0), 0)
    expect_equal(multiply(1, 1), 1)
    expect_equal(multiply(6, 7), 42)


def test_powers_of_two():
    expect_equal(multiply(9, 8), 72)
    expect_equal(multiply(8, 9), 72)


def test_many():
    for a in range(0, 60, 7):
        for b in range(0, 60, 5):
            expect_equal(multiply(a, b), a * b)


def test_large():
    expect_equal(multiply(123456789, 987654321), 123456789 * 987654321)


def test_no_star():
    import inspect
    expect_equal("*" in inspect.getsource(multiply), False)


def test_program():
    expect_equal(output(), "143\\n")
`,
    },
    solution: `def multiply(a, b):
    total = 0
    while b:
        if b & 1:
            total += a
        a <<= 1
        b >>= 1
    return total


print(multiply(13, 11))
`,
    hints: [
      "Look at the lowest bit of b with b & 1, then shift b right to bring the next bit down.",
      "Each time b moves one place right, a must move one place left, since the next bit of b is worth twice as much.",
    ],
  }),

  // Masks, flags and fields.
  written({
    id: "bt-low-byte",
    concept: "sys.masks",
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
    concept: "sys.masks",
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
    id: "bt-set-clear",
    concept: "sys.masks",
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
    id: "bt-field",
    concept: "sys.masks",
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
    id: "bt-write-pack",
    concept: "sys.masks",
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
  written({
    id: "bt-lowest-bits",
    concept: "sys.masks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bt-flags",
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
    id: "bt-write-flags",
    concept: "sys.masks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bt-flags",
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
    id: "bt-flags-print",
    concept: "sys.masks",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bt-flags",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: "READ, WRITE, EXEC = 4, 2, 1\nmode = READ | WRITE\nprint(mode, mode & EXEC, bool(mode & WRITE), mode & ~WRITE)\n",
    },
    key: { kind: "output", expected: "6 0 True 4" },
    wrong: ["6 1 True 4", "7 0 True 4", "6 0 2 4"],
    explanation:
      "READ | WRITE is 100 | 010, which is 110, or 6. & EXEC keeps bit 0, which is 0. & WRITE keeps bit 1, which is set, so it is 2 and bool makes that True. & ~WRITE clears bit 1, leaving 100, which is 4.",
    hints: ["Write each flag as three bits: READ is 100, WRITE 010 and EXEC 001.", "& keeps, and & ~ clears."],
  }),
  written({
    id: "bt-power-two",
    concept: "sys.masks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "bt-flags",
    prompt: "For a whole number `x` of 1 or more, which test is `True` exactly when `x` is a power of two?",
    question: {
      kind: "choice",
      options: ["`x & (x - 1) == 0`", "`x & 1 == 0`", "`x | (x - 1) == 0`", "`x ^ (x - 1) == 1`"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "A power of two has a single 1 bit, and x & (x - 1) clears the lowest 1 bit, so it is 0 exactly when there was only one. x & 1 == 0 says only that x is even, which 6 is too. x | (x - 1) is never 0 for x of 1 or more, and x ^ (x - 1) is 1 only when x is odd.",
    hints: ["How many bits set to 1 does a power of two have?", "x & (x - 1) clears the lowest 1 bit."],
  }),
  written({
    id: "bt-isolate",
    concept: "sys.masks",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "bt-flags",
    prompt: "`x & -x` keeps only the lowest 1 bit of `x`. What is `176 & -176`?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "176 is 1011 0000 in binary, so its lowest 1 bit is bit 4, worth 16, and x & -x keeps that bit alone. Negating flips every bit and adds 1, which leaves bit 4 and the zeros below it as they were and flips every bit above it, so only bit 4 survives the &.",
    hints: ["Write 176 in binary.", "Which is the lowest bit that is 1, and what is it worth?"],
    check: "176 & -176",
  }),
  written({
    id: "bt-field-mask",
    concept: "sys.masks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bt-masks",
    prompt:
      "A field of 6 bits sits at bits 4 to 9 of an integer, counting from 0 at the right. What mask, in decimal, has 1s at exactly those bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1008 },
    explanation:
      "Six ones is (1 << 6) - 1, which is 63, or 11 1111. Shifting them up to start at bit 4 gives 11 1111 0000, which is 63 × 16 = 1008.",
    hints: ["First make six 1s at the bottom.", "Then shift them up to where the field starts."],
    check: "((1 << 6) - 1) << 4",
  }),
];
