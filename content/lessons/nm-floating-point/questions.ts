import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Floating point. */
export const questions = [
  // The three fields.
  written({
    id: "ieee-two",
    concept: "nm.ieee754",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fp-fields",
    prompt: "An fp64 number has sign 0, exponent field 1024 and a fraction of all 0s. The bias is 1023. What is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "0", "1024"],
    explanation: "The significand is 1.0 and the power is 1024 − 1023 = 1, so the value is 1 × 2 = 2.",
    hints: ["Take the bias away from the exponent field.", "A 1 stands in front of the fraction."],
    check: nmpy("val(1024 << 52, 11, 52)"),
  }),
  written({
    id: "ieee-twelve",
    concept: "nm.ieee754",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-fields",
    prompt: "What does the exponent field of the fp64 number 12 hold? The bias is 1023.",
    question: { kind: "number" },
    key: { kind: "number", value: 1026 },
    wrong: ["3", "1020", "1027"],
    explanation: "12 = 1.5 × 2³, so the power is 3 and the field holds 3 + 1023 = 1026.",
    hints: ["Write 12 as a number from 1 to 2, times a power of 2.", "The field holds the power plus the bias."],
    check: nmpy("fields(12.0)[1]"),
  }),
  written({
    id: "ieee-three-quarters",
    concept: "nm.ieee754",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-fields",
    prompt: "How does the fraction field of 0.75 begin?",
    question: { kind: "choice", options: ["11000…", "10000…", "01100…", "01000…"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "0.75 is 0.11 in binary, which is 1.1 × 2⁻¹. The leading 1 is not stored, so the field starts with the single 1 after the point.",
    hints: ["Write 0.75 in binary, then move the point.", "Which 1 is left out?"],
  }),
  written({
    id: "ieee-hidden",
    concept: "nm.ieee754",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fp-fields",
    prompt: "fp32 stores 23 bits of fraction. How many significant bits has a normal fp32 number?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["23", "32", "31"],
    explanation: "The leading 1 is always there and is not stored, so there are 23 + 1 = 24.",
    hints: ["Which bit of the significand is never stored?"],
    check: nmpy("next(p for p in range(1, 60) if f32(2 ** p + 1) != 2 ** p + 1)"),
  }),
  written({
    id: "ieee-whole",
    concept: "nm.ieee754",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "fp-fields",
    prompt: "Which is the first positive whole number that fp64, with its 53 significant bits, cannot store?",
    question: { kind: "choice", options: ["$2^{52} + 1$", "$2^{53}$", "$2^{53} + 1$", "$2^{64}$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Every whole number up to 2⁵³ fits in 53 bits, and 2⁵³ itself is a power of 2. The next one needs 54 significant bits.",
    hints: ["How many significant bits does each one need?", "A power of 2 needs only one."],
  }),
  written({
    id: "ieee-read",
    concept: "nm.ieee754",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "fp-fields",
    prompt:
      "fp16 has 1 sign bit, 5 bits of exponent with bias 15, and 10 bits of fraction. What number is stored as `1 10001 0110000000`?",
    question: { kind: "number" },
    key: { kind: "number", value: -5.5 },
    explanation: "10001 is 17, so the power is 2. The significand is 1.011, which is 1.375. −1.375 × 4 = −5.5.",
    hints: ["Read the exponent field as a whole number first.", "1.011 in binary is 1 + ¼ + ⅛."],
    check: nmpy("val(0b1100010110000000, 5, 10)"),
  }),
  written({
    id: "ieee-next",
    concept: "nm.ieee754",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "fp-fields",
    prompt:
      "The 64 bits of the float 8.0 are read as a whole number, 1 is added, and the bits are read as a float again. The new float is $8 + 2^{-k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    explanation:
      "Adding 1 changes the last bit of the fraction, which is worth 2⁻⁵² of the power. The power is 2³, so it adds 2³ × 2⁻⁵² = 2⁻⁴⁹.",
    hints: ["Which bit changes?", "The last of 52 fraction bits is worth 2⁻⁵², times the power of 2 in front."],
    check: nmpy('-expo(F(struct.unpack("<d", struct.pack("<Q", bits64(8.0) + 1))[0]) - 8)'),
  }),
  written({
    id: "ieee-count",
    concept: "nm.ieee754",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fp-fields",
    prompt: "fp16 has 10 bits of fraction. How many fp16 numbers $x$ have $1 \\le x < 8$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3072 },
    explanation:
      "Each stretch from one power of 2 to the next has one exponent and 2¹⁰ = 1024 fractions. From 1 to 8 there are three stretches: 3 × 1024.",
    hints: ["How many have the same exponent as 1?", "How many powers of 2 are passed on the way to 8?"],
    check: nmpy("sum(1 for b in range(31 << 10) if 1 <= val(b, 5, 10) < 8)"),
  }),
  written({
    id: "ieee-code",
    concept: "nm.ieee754",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fp-fields",
    prompt:
      'Define `fp16_bits(x)`: the fields of `x` in fp16 as text, such as `"0 01111 0000000000"` for 1.0: the sign, 5 bits of exponent with bias 15 and 10 bits of fraction, with a space between. You may take it that `x` is a normal number that fp16 stores exactly. Work the power out yourself rather than using `struct`.',
    question: {
      kind: "code",
      fileName: "fields.py",
      starterCode: `def fp16_bits(x):
    return "0 00000 0000000000"
`,
      tests: `def test_one():
    expect_equal(fp16_bits(1.0), "0 01111 0000000000")


def test_a_negative_number():
    expect_equal(fp16_bits(-6.5), "1 10001 1010000000")


def test_numbers_below_one():
    expect_equal(fp16_bits(0.75), "0 01110 1000000000")
    expect_equal(fp16_bits(0.333251953125), "0 01101 0101010101")


def test_the_largest():
    expect_equal(fp16_bits(65504.0), "0 11110 1111111111")


def test_the_smallest_normal():
    expect_equal(fp16_bits(2.0 ** -14), "0 00001 0000000000")
    expect_equal(fp16_bits(-(2.0 ** -14)), "1 00001 0000000000")
`,
    },
    solution: `def fp16_bits(x):
    sign = "1" if x < 0 else "0"
    size = abs(x)
    power = 0
    while size >= 2:
        size /= 2
        power += 1
    while size < 1:
        size *= 2
        power -= 1
    fraction = int((size - 1) * 1024)
    return f"{sign} {power + 15:05b} {fraction:010b}"
`,
    hints: [
      "Halve or double the size until it lies from 1 up to 2, counting the powers of 2.",
      "The fraction field is the part after the 1, times 2 to the 10.",
    ],
  }),

  // The special values.
  written({
    id: "spec-zero-over-zero",
    concept: "nm.special-values",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "fp-special",
    prompt: "On floating-point hardware, what is $\\frac{0}{0}$?",
    question: { kind: "choice", options: ["0", "1", "Infinity", "NaN"] },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "It has no answer: any number times 0 is 0. So the result is `NaN`, not a number.",
    hints: ["Is there one number that must be the answer?"],
  }),
  written({
    id: "spec-equal",
    concept: "nm.special-values",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fp-special",
    prompt: "What does this program print?",
    question: { kind: "output", code: 'x = float("nan")\ny = float("inf")\nprint(x == x, y == y)' },
    key: { kind: "output", expected: "False True" },
    wrong: ["True True", "False False", "True False"],
    explanation: "A `NaN` is not equal to anything, itself included. Infinity is equal to itself.",
    hints: ["What is special about comparing a `NaN`?"],
  }),
  written({
    id: "spec-overflow",
    concept: "nm.special-values",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-special",
    prompt: "The largest finite fp16 number is 65,504. What does the hardware give for $60000 + 60000$ in fp16?",
    question: { kind: "choice", options: ["65,504", "54,464, as it wraps round", "Infinity", "NaN"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The sum is far beyond the range, so it is stored as infinity. Whole numbers of a fixed width wrap round; floats do not.",
    hints: [
      "Floats do not wrap round as integers do.",
      "Is there an answer that is just too large, or no answer at all?",
    ],
  }),
  written({
    id: "spec-smallest",
    concept: "nm.special-values",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "fp-special",
    prompt:
      "The smallest normal fp16 number is $2^{-14}$, and there are 10 bits of fraction. The smallest subnormal is $2^{-k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["14", "15", "10"],
    explanation: "It has only the last fraction bit set, which is worth 2⁻¹⁰ of the power 2⁻¹⁴: 2⁻²⁴.",
    hints: ["Which one bit of the fraction is set?", "A subnormal keeps the smallest normal power."],
    check: nmpy("-expo(val(1, 5, 10))"),
  }),
  written({
    id: "spec-softmax",
    concept: "nm.special-values",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-special",
    prompt:
      "One of 50 scores is `NaN`. Each score's exponential is divided by the sum of all the exponentials. How many of the 50 results are `NaN`?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    wrong: ["1", "49", "0"],
    explanation: "The sum has a `NaN` in it, so it is `NaN`, and every result is divided by it.",
    hints: ["What is the sum?", "Which results use the sum?"],
    check: nmpy(
      "(lambda xs: sum(1 for x in xs if math.isnan(math.exp(x) / sum(math.exp(v) for v in xs))))([math.nan] + [0.5] * 49)",
    ),
  }),
  written({
    id: "spec-nans",
    concept: "nm.special-values",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "fp-special",
    prompt:
      "An eight-bit float has 1 sign bit, 4 bits of exponent and 3 bits of fraction, and follows the rules of the lesson. How many of its 256 patterns are `NaN`?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation: "The exponent is all 1s, the fraction is any of the 7 that are not 0, and the sign is either: 2 × 7.",
    hints: ["Fix the exponent field. What may the fraction be?", "Do not forget the sign."],
    check: nmpy("sum(1 for b in range(256) if math.isnan(val(b, 4, 3)))"),
  }),
  written({
    id: "spec-halved",
    concept: "nm.special-values",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "fp-special",
    prompt:
      "The smallest fp16 subnormal is $\\eta = 2^{-24}$. The number $3\\eta$ is halved and stored in fp16. The result is $m\\eta$. What is $m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The exact half is 1.5η, and near 0 the floats are whole multiples of η. It is as near to η as to 2η, and the tie goes to the one whose last bit is 0: 2η.",
    hints: ["Which floats lie on either side of 1.5η?", "How is a tie settled?"],
    check: nmpy("keep(F(3, 2 ** 25), 5, 10) * 2 ** 24"),
  }),
  written({
    id: "spec-order",
    concept: "nm.special-values",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "fp-special",
    prompt:
      "The smallest positive fp64 number is about $5 \\times 10^{-324}$. Let $a = b = 10^{-200}$ and $c = 10^{300}$. A program works out $(ab)c$. What does it get?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "ab = 10⁻⁴⁰⁰ is far below the smallest float, so it is stored as 0, and 0 × c = 0. Working out a(bc) instead gives 10⁻¹⁰⁰, which is right.",
    hints: ["What is ab, and can fp64 hold it?", "Once a result is stored, what was lost does not come back."],
    check: nmpy("(1e-200 * 1e-200) * 1e300"),
  }),
  written({
    id: "spec-code",
    concept: "nm.special-values",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fp-special",
    prompt:
      'Define `kind(bits)`: what sort of fp16 value the 16 bits of the whole number `bits` stand for, as one of `"zero"`, `"subnormal"`, `"normal"`, `"infinity"` and `"nan"`. From the top there is 1 sign bit, then 5 of exponent and 10 of fraction.',
    question: {
      kind: "code",
      fileName: "kind.py",
      starterCode: `def kind(bits):
    return "normal"
`,
      tests: `def test_zeros():
    expect_equal(kind(0b0_00000_0000000000), "zero")
    expect_equal(kind(0b1_00000_0000000000), "zero")


def test_subnormals():
    expect_equal(kind(0b0_00000_0000000001), "subnormal")
    expect_equal(kind(0b1_00000_1111111111), "subnormal")


def test_normals():
    expect_equal(kind(0b0_00001_0000000000), "normal")
    expect_equal(kind(0b0_01111_0000000000), "normal")
    expect_equal(kind(0b1_11110_1111111111), "normal")


def test_infinities():
    expect_equal(kind(0b0_11111_0000000000), "infinity")
    expect_equal(kind(0b1_11111_0000000000), "infinity")


def test_nans():
    expect_equal(kind(0b0_11111_0000000001), "nan")
    expect_equal(kind(0b1_11111_1000000000), "nan")
`,
    },
    solution: `def kind(bits):
    exponent = (bits >> 10) & 0b11111
    fraction = bits & 0b1111111111
    if exponent == 0b11111:
        return "infinity" if fraction == 0 else "nan"
    if exponent == 0:
        return "zero" if fraction == 0 else "subnormal"
    return "normal"
`,
    hints: [
      "Shift right by 10, then keep 5 bits with a mask, to read the exponent.",
      "The sign bit makes no difference to the kind.",
    ],
  }),

  // Rounding.
  written({
    id: "ulp-epsilon",
    concept: "nm.rounding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fp-rounding",
    prompt: "fp32 has 24 significant bits. Its machine epsilon, the gap just above 1, is $2^{-k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 23 },
    wrong: ["24", "22", "31"],
    explanation: "ε = 2^(1 − p) with p = 24, so it is 2⁻²³. Half of it, 2⁻²⁴, is the unit roundoff.",
    hints: ["The last fraction bit of 1 is worth how much?"],
    check: nmpy("next(k for k in range(1, 60) if f32(1 + 2.0 ** -(k + 1)) == 1)"),
  }),
  written({
    id: "ulp-tie",
    concept: "nm.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-rounding",
    prompt: "What does fp64 store for $1 + 2^{-53}$?",
    question: {
      kind: "choice",
      options: ["$1$", "$1 + 2^{-53}$", "$1 + 2^{-52}$", "Either neighbour, at random"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "It lies exactly halfway between 1 and 1 + 2⁻⁵². A tie goes to the float whose last bit is 0, which is 1.",
    hints: ["Which two floats is it between?", "How is a tie settled?"],
  }),
  written({
    id: "ulp-far",
    concept: "nm.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fp-rounding",
    prompt:
      "Just above 1, neighbouring fp64 numbers are $2^{-52}$ apart. Just above 1024 they are $2^{-k}$ apart. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 42 },
    wrong: ["52", "62", "10"],
    explanation: "1024 = 2¹⁰, and the gap grows in proportion: 2¹⁰ × 2⁻⁵² = 2⁻⁴².",
    hints: ["Does the gap grow or shrink with the number?", "1024 is which power of 2?"],
    check: nmpy("-math.log2(math.ulp(1024.0))"),
  }),
  written({
    id: "ulp-bound",
    concept: "nm.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fp-rounding",
    prompt: "The number $x = 10^{30}$ is stored in fp64. What is the most the stored number can differ from $x$ by?",
    question: {
      kind: "choice",
      options: [
        "$2^{-53}$",
        "$2^{-53} \\times 10^{30}$",
        "Nothing, since $x$ is a whole number",
        "$2^{-1074}$, the smallest gap there is",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Rounding makes a relative error of at most u = 2⁻⁵³, so the error itself may be 2⁻⁵³ times the size of x, about 10¹⁴.",
    hints: ["Is the bound on the error itself, or on the error relative to x?"],
  }),
  written({
    id: "ulp-product",
    concept: "nm.rounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fp-rounding",
    prompt:
      "A program multiplies 401 floats together, one after another, with no overflow. At most about how many units of roundoff $u$ is the relative error of the product?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    wrong: ["1", "20", "800"],
    explanation:
      "There are 400 multiplications, and each puts in a factor 1 + δ with |δ| at most u. Together: about 400u.",
    hints: ["How many times is a result rounded?", "Small relative errors add when factors are multiplied."],
    check: nmpy("round(((1 + F(1, 2 ** 53)) ** 400 - 1) * 2 ** 53)"),
  }),
  written({
    id: "ulp-three-digits",
    concept: "nm.rounding",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "fp-rounding",
    prompt:
      "A toy machine keeps 3 significant decimal digits, and a tie goes to the even last digit. What does it get for $1.25 + 0.045$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.3 },
    explanation:
      "The exact sum is 1.295, halfway between 1.29 and 1.30. The tie goes to the even last digit, 0, so it is 1.30.",
    hints: ["Work out the exact sum first.", "Which two 3-digit numbers is it between?"],
    check: nmpy('dig(F("1.25") + F("0.045"), 3)'),
  }),
  written({
    id: "ulp-regroup",
    concept: "nm.rounding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "fp-rounding",
    prompt:
      "A toy machine rounds every result to 3 significant decimal digits. Let $a = 500$, $b = -499$ and $c = 0.4$. How much larger is the computed $(a + b) + c$ than the computed $a + (b + c)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "(500 − 499) + 0.4 = 1.4, exactly. But −499 + 0.4 = −498.6 rounds to −499, and 500 − 499 = 1. They differ by 0.4, the whole of c.",
    hints: ["In which order does c meet a large number first?", "Round −498.6 to 3 digits."],
    check: nmpy('(lambda r, c: r(r(500 - 499) + c) - r(500 + r(-499 + c)))(lambda v: dig(v, 3), F("0.4"))'),
  }),
  written({
    id: "ulp-million",
    concept: "nm.rounding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fp-rounding",
    prompt:
      "A sensor's clock counts seconds in fp32, which has 23 fraction bits. After $2^{21}$ seconds, about 24 days, how far apart in seconds are neighbouring readings?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "The gap just above 2²¹ is 2²¹ × 2⁻²³ = 2⁻² = 0.25. The clock can no longer tell tenths of a second.",
    hints: ["The gap above a power of 2 is that power times 2⁻²³."],
    check: nmpy("next(g for g in [F(1, 2 ** k) for k in range(30, -1, -1)] if f32(2 ** 21 + g) == 2 ** 21 + g)"),
  }),
  written({
    id: "ulp-prove",
    concept: "nm.rounding",
    mode: "reasoning",
    difficulty: 1,
    slot: "fp-prove",
    ...proof(
      "Let $a, b, c > 0$ be floats, and suppose nothing overflows or underflows. Write $u$ for the unit roundoff. Prove that the computed value of $(ab)c$ is $abc(1 + \\theta)$ with $|\\theta| \\le 2u + u^2$. Then show that the computed values of $(ab)c$ and $a(bc)$ differ by at most $(4u + 2u^2)\\,abc$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Applies fl(x ∘ y) = (x ∘ y)(1 + δ) once for each multiplication, with a δ of its own for each, and multiplies the factors.",
            concepts: ["nm.rounding"],
          },
          {
            criterion: "justified",
            guide:
              "Expands (1 + δ₁)(1 + δ₂) − 1 = δ₁ + δ₂ + δ₁δ₂ and bounds it by 2u + u² with the triangle inequality, using |δᵢ| ≤ u.",
            concepts: ["nm.rounding"],
          },
          {
            criterion: "conclusion",
            guide:
              "Says the same bound holds for a(bc), whose own θ′ may differ, and gets |θ − θ′| abc ≤ (4u + 2u²) abc from the triangle inequality.",
            concepts: ["nm.rounding"],
          },
        ],
        solution: [
          "The first product is computed as $\\operatorname{fl}(ab) = ab(1 + \\delta_1)$ with $|\\delta_1| \\le u$.",
          "It is then multiplied by $c$ and rounded again: $\\operatorname{fl}(\\operatorname{fl}(ab)\\,c) = ab(1 + \\delta_1)c(1 + \\delta_2)$ with $|\\delta_2| \\le u$.",
          "So $1 + \\theta = (1 + \\delta_1)(1 + \\delta_2)$, which gives $\\theta = \\delta_1 + \\delta_2 + \\delta_1\\delta_2$ and $|\\theta| \\le |\\delta_1| + |\\delta_2| + |\\delta_1||\\delta_2| \\le 2u + u^2$.",
          "The same argument with $bc$ worked out first gives $abc(1 + \\theta')$ for the other order, where $\\theta'$ comes from two other roundings and also has $|\\theta'| \\le 2u + u^2$.",
          "The two computed values differ by $abc\\,|\\theta - \\theta'| \\le abc(|\\theta| + |\\theta'|) \\le (4u + 2u^2)\\,abc$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "fl(ab) = ab(1 + d1) with |d1| ≤ u, and then fl(fl(ab)·c) = abc(1 + d1)(1 + d2) with |d2| ≤ u.",
              "θ = d1 + d2 + d1 d2, so |θ| ≤ 2u + u².",
              "For a(bc), in the same way, the result is abc(1 + θ') with θ' = d3 + d4 + d3 d4 and |θ'| ≤ 2u + u².",
              "The difference is abc|θ − θ'| ≤ abc(|θ| + |θ'|) ≤ (4u + 2u²)abc.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "brief, with every bound given",
            answer: [
              "Each multiplication multiplies the true result by 1 + δ with |δ| ≤ u.",
              "Two of them give abc(1 + δ1)(1 + δ2), so |θ| ≤ 2u + u², since |δ1 + δ2 + δ1δ2| ≤ 2u + u².",
              "The other order has a θ' with the same bound, so by the triangle inequality they differ by at most 2(2u + u²)abc.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "takes the two errors to be the same",
            answer: [
              "fl(ab) = ab(1 + δ), and fl(fl(ab)c) = abc(1 + δ)² where |δ| ≤ u.",
              "So θ = 2δ + δ² and |θ| ≤ 2u + u².",
              "The other order also gives abc(1 + δ)², so the two computed values are equal.",
              "In particular they differ by at most (4u + 2u²)abc.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "adds up absolute errors of size u",
            answer: [
              "Each operation is wrong by at most u.",
              "There are two operations, so (ab)c is wrong by at most 2u.",
              "The other order is also wrong by at most 2u, so they differ by at most 4u.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Give each rounding a δ of its own. How many roundings are there?",
          "Multiply out (1 + δ₁)(1 + δ₂), then use the triangle inequality.",
        ],
      },
    ),
  }),
];
