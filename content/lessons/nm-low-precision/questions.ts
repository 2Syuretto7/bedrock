import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Low precision. */
export const questions = [
  // The formats.
  written({
    id: "fmt-trade",
    concept: "nm.formats",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lp-formats",
    prompt: "fp16 and bf16 both take 16 bits, but bf16 reaches far larger numbers. What does it give up for that?",
    question: {
      kind: "choice",
      options: ["Its sign bit", "Infinity and `NaN`", "Bits of fraction, so its numbers are further apart", "Speed"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "bf16 has 8 bits of exponent and only 7 of fraction, where fp16 has 5 and 10.",
    hints: ["The 16 bits are shared out. If one field grows, which one shrinks?"],
  }),
  written({
    id: "fmt-fits",
    concept: "nm.formats",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-formats",
    prompt: "An activation is 100,000. Which of these formats stores it as a finite number?",
    question: { kind: "choice", options: ["fp16", "bf16", "fp8 E5M2", "fp8 E4M3"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "bf16 has the range of fp32. The others stop at 65,504, 57,344 and 448.",
    hints: ["Which one has as many bits of exponent as fp32?"],
  }),
  written({
    id: "fmt-gap",
    concept: "nm.formats",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "lp-formats",
    prompt: "bf16 has 7 bits of fraction. How far apart are neighbouring bf16 numbers between 512 and 1024?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "8", "0.5"],
    explanation: "The gap is 2⁹ × 2⁻⁷ = 2² = 4. So bf16 cannot tell 601 from 600.",
    hints: ["512 is 2⁹.", "The last bit of fraction is worth 2⁻⁷ of that."],
    check: nmpy("next(g for g in range(1, 99) if b16(512 + g) == 512 + g)"),
  }),
  written({
    id: "fmt-memory",
    concept: "nm.formats",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lp-formats",
    prompt: "A model has 8 billion weights. How many gigabytes do they take in bf16? One gigabyte is a billion bytes.",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["8", "32", "128"],
    explanation: "Each weight takes 16 bits, which is 2 bytes: 8 × 2 = 16.",
    hints: ["How many bytes are 16 bits?"],
    check: nmpy("F(8 * 10 ** 9 * 16, 8 * 10 ** 9)"),
  }),
  written({
    id: "fmt-cut",
    concept: "nm.formats",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-formats",
    prompt: "Why is it so cheap to turn an fp32 number into bf16?",
    question: {
      kind: "choice",
      options: [
        "Both have the same number of significant bits",
        "The last 16 bits can be cut off, since sign and exponent are laid out alike",
        "bf16 stores only whole numbers",
        "The exponent has to be worked out again, which is one addition",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Both have 1 sign bit and 8 bits of exponent, so the first 16 bits of an fp32 number are a bf16 number. Rounding rather than cutting is only a little more work.",
    hints: ["Compare the fields of the two formats from the left."],
  }),
  written({
    id: "fmt-store",
    concept: "nm.formats",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "lp-formats",
    prompt: "bf16 has 7 bits of fraction. What does it store for the number 1,357?",
    question: { kind: "number" },
    key: { kind: "number", value: 1360 },
    explanation:
      "Between 1024 and 2048 the gap is 2¹⁰ × 2⁻⁷ = 8. The multiples of 8 near by are 1352 and 1360, and 1360 is nearer.",
    hints: ["Find the gap between neighbours just there.", "Which multiples of it are near 1,357?"],
    check: nmpy("b16(1357)"),
  }),
  written({
    id: "fmt-largest",
    concept: "nm.formats",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "lp-formats",
    prompt:
      "A format has 4 bits of exponent with bias 7 and 2 bits of fraction, and keeps the exponent of all 1s for infinity and `NaN`. What is its largest finite number?",
    question: { kind: "number" },
    key: { kind: "number", value: 224 },
    explanation:
      "The largest usable exponent field is 14, a power of 7. The largest significand is 1.11 in binary, which is 1.75. So it is 1.75 × 128 = 224.",
    hints: ["Which exponent field is the largest that is not kept back?", "Fill the fraction with 1s."],
    check: nmpy("max(v for v in (val(b, 4, 2) for b in range(64)) if math.isfinite(v))"),
  }),
  written({
    id: "fmt-coarser",
    concept: "nm.formats",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "lp-formats",
    prompt:
      "fp16 has 10 bits of fraction and bf16 has 7. How many fp16 numbers $x$ satisfy $1 \\le x < 2$ for each bf16 number that does?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "There are 2¹⁰ = 1024 against 2⁷ = 128, and 1024 / 128 = 8. Each bit of fraction doubles the count.",
    hints: ["How many fractions go with the exponent of 1 in each format?"],
    check: nmpy("F(2 ** 10, 2 ** 7)"),
  }),
  written({
    id: "fmt-code",
    concept: "nm.formats",
    mode: "reasoning",
    difficulty: 1,
    slot: "lp-formats",
    prompt:
      "Define `cast(x, exponent_bits, fraction_bits)`: the number that a format with these fields stores for the float `x`. Round to nearest with ties to even, which is what `round` does. Give `inf` or `-inf` when the result is beyond the largest finite number, $(2 - 2^{-f})\\,2^{\\text{bias}}$ for $f$ bits of fraction, and handle subnormal numbers too: below the smallest normal, $2^{1 - \\text{bias}}$, the spacing stays what it is there.",
    question: {
      kind: "code",
      fileName: "cast.py",
      starterCode: `import math


def cast(x, exponent_bits, fraction_bits):
    if x == 0:
        return x
    # math.frexp gives x as m * 2**e with m from a half up to 1.
    power = math.frexp(x)[1] - 1
    spacing = 2.0 ** (power - fraction_bits)
    return round(x / spacing) * spacing
`,
      tests: `import math


def test_fp16():
    expect_equal(cast(0.1, 5, 10), 0.0999755859375)
    expect_equal(cast(-2049.0, 5, 10), -2048.0, "A tie should go to the even neighbour")
    expect_equal(cast(0.0, 5, 10), 0.0)


def test_bf16():
    expect_equal(cast(1357.0, 8, 7), 1360.0)
    expect_equal(cast(1e30, 8, 7), 1.0002555517425873e30)


def test_overflow():
    expect_equal(cast(65504.0, 5, 10), 65504.0)
    expect_equal(cast(70000.0, 5, 10), math.inf)
    expect_equal(cast(-1e6, 5, 10), -math.inf)
    expect_equal(cast(230.0, 4, 2), 224.0)
    expect_equal(cast(250.0, 4, 2), math.inf)


def test_subnormals():
    expect_equal(cast(6e-8, 5, 10), 5.960464477539063e-08)
    expect_equal(cast(1e-5, 5, 10), 1.0013580322265625e-05, "Below the smallest normal the spacing is 2 to the -24")
    expect_equal(cast(1e-9, 5, 10), 0.0)


def test_rounding_up_to_the_next_power():
    expect_equal(cast(1.9999, 5, 10), 2.0)
    expect_equal(cast(65519.0, 5, 10), 65504.0)
`,
    },
    solution: `import math


def cast(x, exponent_bits, fraction_bits):
    if x == 0:
        return x
    bias = 2 ** (exponent_bits - 1) - 1
    # math.frexp gives x as m * 2**e with m from a half up to 1.
    power = max(math.frexp(x)[1] - 1, 1 - bias)
    spacing = 2.0 ** (power - fraction_bits)
    rounded = round(x / spacing) * spacing
    largest = (2 - 2.0**-fraction_bits) * 2.0**bias
    if abs(rounded) > largest:
        return math.copysign(math.inf, x)
    return rounded
`,
    hints: [
      "The spacing never goes below that of the smallest normal numbers, so put a floor of 1 − bias under the power.",
      "Round first, and only then compare the size with the largest finite number.",
    ],
  }),

  // Mixed precision.
  written({
    id: "mxp-absorbed",
    concept: "nm.mixed-precision",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-mixed",
    prompt:
      "An fp16 weight is 2. Just above 2 the next fp16 number is about 2.00195. The update is 0.0007. What is the new weight in fp16?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["2.0007", "2.00195", "1.9993"],
    explanation: "0.0007 is less than half the gap of 0.00195, so 2.0007 is rounded back to 2.",
    hints: ["Is 2.0007 nearer to 2 or to the next number?"],
    check: nmpy("f16(2.0007)"),
  }),
  written({
    id: "mxp-master",
    concept: "nm.mixed-precision",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lp-mixed",
    prompt: "In mixed-precision training, which of these is kept in fp32?",
    question: {
      kind: "choice",
      options: [
        "The copy of the weights that updates are added to",
        "The copy of the weights that the forward pass multiplies by",
        "The activations of the hidden layers",
        "The inputs to each matrix product",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Updates are tiny beside the weights, so they are collected in a wide format. The products are many and forgiving, so they run in 16 bits.",
    hints: ["Which one is a long running total of small numbers?"],
  }),
  written({
    id: "mxp-product",
    concept: "nm.mixed-precision",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lp-mixed",
    prompt:
      "Two bf16 numbers have 8 significant bits each. How many significant bits can their exact product need at most?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["8", "9", "64"],
    explanation: "The bits add: 8 + 8 = 16. fp32 has 24, so it holds the product exactly.",
    hints: ["How long can the product of two 8-bit whole numbers be?"],
    check: nmpy("(255 * 255).bit_length()"),
  }),
  written({
    id: "mxp-chance",
    concept: "nm.mixed-precision",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-mixed",
    prompt: "Stochastic rounding to whole numbers is applied to 7.3. With what probability does it give 8?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["0.7", "0.5", "0"],
    explanation: "It rounds up with probability (7.3 − 7) / 1 = 0.3, so that the mean is 7 × 0.7 + 8 × 0.3 = 7.3.",
    hints: ["How far is 7.3 on the way from 7 to 8?"],
    check: nmpy('F("7.3") - 7'),
  }),
  written({
    id: "mxp-plateau",
    concept: "nm.mixed-precision",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "lp-mixed",
    prompt:
      "A model trained wholly in fp16 stops improving as its learning rate decays. The same run with fp32 master weights goes on improving. What is the likeliest reason?",
    question: {
      kind: "choice",
      options: [
        "The updates have become smaller than half a gap in fp16",
        "The weights have overflowed",
        "The fp16 run has reached the global minimum",
        "The gradients are too large for fp16",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation: "Small updates to large weights are absorbed one after another. The master copy keeps their sum.",
    hints: ["What happens to an update that is tiny beside its weight?"],
  }),
  written({
    id: "mxp-drift",
    concept: "nm.mixed-precision",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "lp-mixed",
    prompt:
      "Near 8, neighbouring fp16 numbers are 0.0078 apart. An fp16 weight of 8 gets an update of 0.002 at each of 1,500 steps. How far is it at the end from where exact arithmetic would have put it?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Each update is under half a gap and is absorbed, so the weight stays at 8. It should have moved by 1500 × 0.002 = 3.",
    hints: ["Does a single update change the stored weight?", "Add up what was lost."],
    check: nmpy(
      '8 + 1500 * F("0.002") - F(__import__("functools").reduce(lambda w, _: f16(w + 0.002), range(1500), 8.0))',
    ),
  }),
  written({
    id: "mxp-average",
    concept: "nm.mixed-precision",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "lp-mixed",
    prompt:
      "A weight sits on a grid with spacing 0.01. An update of 0.0004 is added 5,000 times, each time with stochastic rounding to the grid. By how much does the weight move on average, in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Stochastic rounding is right on average at every step, so the mean change is 5000 × 0.0004 = 2. Each step moves a whole 0.01 with probability 0.04.",
    hints: ["What is the mean change in one step?", "Means add."],
    check: nmpy('5000 * (F("0.0004") / F("0.01")) * F("0.01")'),
  }),
  written({
    id: "mxp-bytes",
    concept: "nm.mixed-precision",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "lp-mixed",
    prompt:
      "For each weight, a training run stores an fp32 master copy, a bf16 copy, a bf16 gradient, and Adam's two running averages in fp32. How many bytes is that for each weight?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation: "4 + 2 + 2 + 4 + 4 = 16 bytes. The weights themselves are only a small part of what training needs.",
    hints: ["fp32 takes 4 bytes and bf16 takes 2."],
    check: nmpy("4 + 2 + 2 + 2 * 4"),
  }),
  written({
    id: "mxp-prove",
    concept: "nm.mixed-precision",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lp-prove",
    ...proof(
      "Let $a \\le x \\le a + g$ with $g > 0$. Stochastic rounding gives $R = a + g$ with probability $q = \\frac{x - a}{g}$, and $R = a$ otherwise. Prove that $\\mathbb E[R] = x$ and that $\\operatorname{Var}(R) = (x - a)(a + g - x) \\le \\frac{g^2}{4}$. Then let $R_1, \\dots, R_n$ be independent roundings of $n$ numbers with the same gap $g$, and $S$ the sum of their errors $R_i - x_i$. Show that $\\mathbb E[S] = 0$ and that the standard deviation of $S$ is at most $\\frac{g\\sqrt n}{2}$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Works out E[R] = a + gq = x from the two values and their probabilities.",
            concepts: ["prob.expectation", "nm.mixed-precision"],
          },
          {
            criterion: "justified",
            guide:
              "Gets Var(R) = g²q(1 − q) = (x − a)(a + g − x), and justifies q(1 − q) ≤ 1/4, for example from (q − ½)² ≥ 0.",
            concepts: ["prob.variance"],
          },
          {
            criterion: "conclusion",
            guide:
              "Uses linearity for E[S] = 0, and independence to add the variances to at most ng²/4, then takes the square root.",
            concepts: ["prob.variance", "prob.independence"],
          },
        ],
        solution: [
          "$\\mathbb E[R] = (a + g)q + a(1 - q) = a + gq = a + (x - a) = x$.",
          "$R - a$ is $g$ with probability $q$ and 0 otherwise, so $\\operatorname{Var}(R) = g^2q - (gq)^2 = g^2q(1 - q)$. As $gq = x - a$ and $g(1 - q) = a + g - x$, this is $(x - a)(a + g - x)$.",
          "Since $q(1 - q) = \\frac14 - (q - \\frac12)^2 \\le \\frac14$, the variance is at most $\\frac{g^2}{4}$.",
          "By linearity $\\mathbb E[S] = \\sum_i (\\mathbb E[R_i] - x_i) = 0$.",
          "The errors are independent, so their variances add: $\\operatorname{Var}(S) = \\sum_i \\operatorname{Var}(R_i) \\le \\frac{ng^2}{4}$. The standard deviation is the square root, at most $\\frac{g\\sqrt n}{2}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "E[R] = q(a+g) + (1−q)a = a + qg = a + (x−a) = x.",
              "Var(R) = E[(R−x)²] = q(a+g−x)² + (1−q)(x−a)². With x−a = gq and a+g−x = g(1−q) this is g²q(1−q)² + g²(1−q)q² = g²q(1−q) = (x−a)(a+g−x).",
              "q(1−q) has its largest value 1/4 at q = 1/2, so Var(R) ≤ g²/4.",
              "E[S] = Σ(E[Ri] − xi) = 0. By independence Var(S) = ΣVar(Ri) ≤ ng²/4, so sd(S) ≤ g√n/2.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with the maximum of q(1 − q) only stated",
            answer: [
              "R = a + gB where B is 1 with probability q and 0 otherwise. So E[R] = a + gq = x and Var(R) = g²q(1−q) = (x−a)(a+g−x).",
              "This is at most g²/4.",
              "The errors have mean 0 each, so E[S] = 0, and being independent their variances add to at most ng²/4. The square root of that is g√n/2.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "adds standard deviations",
            answer: [
              "E[R] = a + gq = x.",
              "Var(R) = g²q(1−q) ≤ g²/4 because q(1−q) ≤ 1/4, as (q − 1/2)² ≥ 0.",
              "So each error has standard deviation at most g/2.",
              "The standard deviation of S is the sum of the standard deviations, n·g/2, which is at most g√n/2.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 0 },
            failsAt: 4,
            failure: "unjustified-step",
          },
          {
            label: "takes up and down as equally likely",
            answer: [
              "R is a or a + g, each with probability 1/2.",
              "So E[R] = a + g/2, which is x on average.",
              "The variance is g²/4, and for n numbers it is ng²/4, so the standard deviation is g√n/2.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "R takes only two values. Write down each with its probability.",
          "The variance is g²q(1 − q). What is the largest that q(1 − q) can be?",
        ],
      },
    ),
  }),

  // Loss scaling.
  written({
    id: "lsc-why",
    concept: "nm.loss-scaling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lp-scaling",
    prompt: "What does loss scaling prevent?",
    question: {
      kind: "choice",
      options: [
        "Small gradients becoming 0 in fp16",
        "Weights becoming too large",
        "The loss becoming negative",
        "Matrix products being rounded",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation: "It lifts every gradient by the same factor, so that the small ones land inside fp16's range.",
    hints: ["What does multiplying the loss by a large number do to every gradient?"],
  }),
  written({
    id: "lsc-undo",
    concept: "nm.loss-scaling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-scaling",
    prompt: "The loss scale is 1,000, and a gradient comes out of the backward pass as 0.4. What is the true gradient?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0004 },
    wrong: ["400", "0.4", "0.004"],
    explanation: "Every gradient is 1,000 times too large, so divide: 0.4 / 1000 = 0.0004.",
    hints: ["Is the stored gradient too large or too small?"],
    check: nmpy('F("0.4") / 1000'),
  }),
  written({
    id: "lsc-infinity",
    concept: "nm.loss-scaling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-scaling",
    prompt: "With dynamic loss scaling, one gradient of a step comes out as infinity. What does the loop do?",
    question: {
      kind: "choice",
      options: [
        "It skips the step and halves the scale",
        "It sets that gradient to 0 and takes the step",
        "It sets that gradient to 65,504 and takes the step",
        "It doubles the scale and tries again",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "An infinity means the scale was too large. Losing one step in thousands costs nothing, and an infinity in the weights costs everything.",
    hints: ["Was the scale too large or too small?"],
  }),
  written({
    id: "lsc-needless",
    concept: "nm.loss-scaling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lp-scaling",
    prompt: "Why does training in bf16 need no loss scaling?",
    question: {
      kind: "choice",
      options: [
        "It has as many bits of exponent as fp32",
        "It has more significant bits than fp16",
        "It rounds stochastically",
        "Its gradients are kept in fp8",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Its smallest normal number is about 10⁻³⁸, so ordinary gradients never underflow. Its precision is lower than fp16's, not higher.",
    hints: ["Is underflow a matter of range or of precision?"],
  }),
  written({
    id: "lsc-twice",
    concept: "nm.loss-scaling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lp-scaling",
    prompt: "A dynamic loss scale stands at 65,536, and three steps in a row overflow. What is it after that?",
    question: { kind: "number" },
    key: { kind: "number", value: 8192 },
    wrong: ["32768", "16384", "524288"],
    explanation: "It is halved three times: 65,536 / 8 = 8,192.",
    hints: ["Each overflow halves it."],
    check: nmpy("65536 // 2 ** 3"),
  }),
  written({
    id: "lsc-smallest",
    concept: "nm.loss-scaling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "lp-scaling",
    prompt:
      "The smallest normal fp16 number is $2^{-14}$. A layer's gradients are about $2^{-30}$. What is the smallest $k$ for which a loss scale of $2^k$ makes them normal fp16 numbers, with all their digits?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation: "2ᵏ × 2⁻³⁰ must be at least 2⁻¹⁴, so k is at least 16.",
    hints: ["Multiplying by 2ᵏ adds k to the power."],
    check: nmpy("next(k for k in range(60) if F(2) ** (k - 30) >= F(1, 2 ** 14))"),
  }),
  written({
    id: "lsc-largest",
    concept: "nm.loss-scaling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lp-scaling",
    prompt:
      "The largest gradient in a model is 3, and fp16 overflows beyond 65,504. What is the largest $k$ for which a loss scale of $2^k$ overflows nothing?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation: "3 × 2¹⁴ = 49,152 fits, and 3 × 2¹⁵ = 98,304 does not.",
    hints: ["Divide 65,504 by 3.", "What is the largest power of 2 that is not more than that?"],
    check: nmpy("max(k for k in range(40) if 3 * 2 ** k <= 65504)"),
  }),
  written({
    id: "lsc-clip",
    concept: "nm.loss-scaling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lp-scaling",
    prompt:
      "Gradients are to be shortened so that their norm is at most 1. The loss scale is 512, and the norm of the scaled gradients is 2,048. By what factor should the true gradients be multiplied?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "The true norm is 2048 / 512 = 4, so the factor is 1/4. Clipping before unscaling would have used 1/2048, and shrunk every update almost to nothing.",
    hints: ["Unscale the norm first.", "What brings that norm down to 1?"],
    check: nmpy("1 / F(2048, 512)"),
  }),
  written({
    id: "lsc-code",
    concept: "nm.loss-scaling",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lp-scaling",
    prompt:
      "Define `run_scaler(sizes, scale, patience)`, which plays dynamic loss scaling over the steps of a run. `sizes` lists the size of the largest true gradient at each step. A step overflows when that size times the scale is more than 65504: it is skipped, and the scale is halved. After `patience` good steps in a row the scale is doubled, and the count starts again from 0. Give back a list with a pair for each step: the scale it used, and whether it was taken, `True` or `False`.",
    question: {
      kind: "code",
      fileName: "scaler.py",
      starterCode: `def run_scaler(sizes, scale, patience):
    log = []
    for size in sizes:
        log.append((scale, True))
    return log
`,
      tests: `def test_nothing_overflows():
    expect_equal(run_scaler([1.0, 2.0], 1024.0, 5), [(1024.0, True), (1024.0, True)])
    expect_equal(run_scaler([], 1024.0, 5), [])


def test_an_overflow_halves_the_scale():
    expect_equal(run_scaler([1.5, 1.5], 65536.0, 100), [(65536.0, False), (32768.0, True)])


def test_overflows_in_a_row():
    expect_equal(
        run_scaler([10.0, 10.0, 10.0, 10.0], 32768.0, 100),
        [(32768.0, False), (16384.0, False), (8192.0, False), (4096.0, True)],
    )


def test_patience_doubles_it():
    expect_equal(
        run_scaler([0.5] * 5, 256.0, 2),
        [(256.0, True), (256.0, True), (512.0, True), (512.0, True), (1024.0, True)],
    )


def test_an_overflow_starts_the_count_again():
    expect_equal(
        run_scaler([1.0, 100.0, 1.0, 1.0, 1.0], 1024.0, 2),
        [(1024.0, True), (1024.0, False), (512.0, True), (512.0, True), (1024.0, True)],
    )


def test_exactly_at_the_limit():
    expect_equal(run_scaler([65504.0], 1.0, 3), [(1.0, True)])
`,
    },
    solution: `def run_scaler(sizes, scale, patience):
    log = []
    good = 0
    for size in sizes:
        taken = size * scale <= 65504
        log.append((scale, taken))
        if taken:
            good += 1
            if good == patience:
                scale *= 2
                good = 0
        else:
            scale /= 2
            good = 0
    return log
`,
    hints: [
      "Keep a count of good steps in a row beside the scale.",
      "Record the scale before you change it. Both an overflow and a doubling set the count back to 0.",
    ],
  }),
];
