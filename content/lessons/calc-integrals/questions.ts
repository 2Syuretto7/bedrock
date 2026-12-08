import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const M = "__import__('math')";

/** The questions written for Integrals, each served as written. */
export const questions = [
  // The definite integral.
  written({
    id: "in-left",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "in-sums",
    prompt:
      "What is the left Riemann sum for $\\int_1^3 x^2 \\, dx$ with 4 rectangles of equal width, each as tall as the curve at its left edge?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.75 },
    wrong: ["10.75", "13.5", "8.625"],
    explanation:
      "Each rectangle is 0.5 wide, with left edges at 1, 1.5, 2 and 2.5. The heights are 1, 2.25, 4 and 6.25, which add to 13.5, and times the width that is 6.75. The curve rises, so this falls short of the integral.",
    hints: [
      "How wide is each rectangle, and where are their left edges?",
      "Add the heights, then multiply by the width.",
    ],
    check: "sum((1 + k * 0.5) ** 2 * 0.5 for k in range(4))",
  }),
  written({
    id: "in-signed",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "in-rules",
    prompt: "What is $\\int_0^4 (3 - x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "4.5", "-4"],
    explanation:
      "The line is above the axis from 0 to 3, a triangle of area 3 × 3 / 2 = 4.5, and below it from 3 to 4, a triangle of area 1 × 1 / 2 = 0.5, which counts as negative: 4.5 − 0.5 = 4.",
    hints: ["Where does the line cross the axis?", "Area below the axis counts as negative."],
    check: "4.5 - 0.5",
  }),
  written({
    id: "in-linearity",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "in-rules",
    prompt: "$\\int_0^1 f(x) \\, dx = 3$ and $\\int_0^1 g(x) \\, dx = -2$. What is $\\int_0^1 (2f(x) - 5g(x)) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["-4", "4", "1"],
    explanation:
      "Integrals split over sums and let constants out: 2 × 3 − 5 × (−2) = 6 + 10 = 16. Mind the two minus signs.",
    hints: ["The integral of a sum is the sum of the integrals.", "Constants come outside."],
    check: "2 * 3 - 5 * (-2)",
  }),
  written({
    id: "in-additivity",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "in-rules",
    prompt: "$\\int_0^5 f(x) \\, dx = 7$ and $\\int_0^2 f(x) \\, dx = 3$. What is $\\int_2^5 f(x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["10", "-4", "3"],
    explanation: "The area from 0 to 5 is the area from 0 to 2 and then from 2 to 5, so the second part is 7 − 3 = 4.",
    hints: ["Split [0, 5] at 2.", "The two parts add up to the whole."],
    check: "7 - 3",
  }),
  written({
    id: "in-bounds",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "in-rules",
    prompt:
      "On $[1, 3]$, $2 \\le f(x) \\le 5$ for every $x$. What is the largest value $\\int_1^3 f(x) \\, dx$ could have?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "15", "6"],
    explanation:
      "The region lies under the line y = 5 across an interval 2 wide, so its area is at most 5 × 2 = 10, reached when f is 5 everywhere. In the same way it is at least 2 × 2 = 4.",
    hints: ["How wide is the interval?", "What if f were as large as it may be everywhere?"],
    check: "5 * (3 - 1)",
  }),
  written({
    id: "in-midpoint",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "in-sums",
    prompt: "What is the midpoint sum for $\\int_0^2 x^3 \\, dx$ with 2 rectangles of equal width?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    explanation:
      "The rectangles are 1 wide, with middles at 0.5 and 1.5, where x³ is 0.125 and 3.375. Their areas add to 3.5, already close to the integral, which is 4.",
    hints: ["Where are the middles of [0, 1] and [1, 2]?", "Each rectangle's area is its width times its height."],
    check: "(0.5 ** 3 + 1.5 ** 3) * 1",
  }),
  written({
    id: "in-error",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "in-sums",
    prompt:
      "The left sum for $\\int_0^1 x \\, dx$ with $n$ rectangles is $\\frac{n - 1}{2n}$. What is the smallest $n$ that makes it differ from the integral by less than $0.001$?",
    question: { kind: "number" },
    key: { kind: "number", value: 501 },
    explanation:
      "The integral is 1/2, the area of a triangle, and 1/2 − (n − 1)/(2n) = 1/(2n). That is less than 0.001 once 2n > 1000, so n = 501; at 500 it is exactly 0.001. The error shrinks only in proportion to 1/n.",
    hints: ["What is the integral itself?", "Simplify the difference between the two."],
    check: `next(n for n in range(1, 10000) if ${F}(1, 2) - ${F}(n - 1, 2 * n) < ${F}(1, 1000))`,
  }),
  written({
    id: "in-sigma",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "in-sums",
    prompt:
      "Using $\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$, what is the right Riemann sum for $\\int_0^1 x^2 \\, dx$ with 10 rectangles?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.385 },
    explanation:
      "The rectangles are 1/10 wide with right edges at k/10, so the sum is the total of (k/10)² × 1/10, which is (1² + ⋯ + 10²)/1000 = 385/1000 = 0.385, a little above the integral, 1/3.",
    hints: ["Write each rectangle's area in terms of k.", "Take 1/1000 outside the sum."],
    check: "sum((k / 10) ** 2 / 10 for k in range(1, 11))",
  }),
  written({
    id: "in-write-sums",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "in-sums",
    prompt:
      'Define `riemann(f, a, b, n, rule)` that returns the sum of `n` rectangles of equal width for $\\int_a^b f(x) \\, dx$, each as tall as `f` at its left edge, its right edge or its middle, as `rule` is `"left"`, `"right"` or `"midpoint"`, and raises `ValueError` for any other rule. Then print `round(riemann(lambda x: x ** 3, 0, 2, 4, "midpoint"), 6)`.',
    question: {
      kind: "code",
      fileName: "riemann.py",
      starterCode: `def riemann(f, a, b, n, rule):
    return 0.0
`,
      tests: `import math


def test_three_rules():
    expect_close(riemann(lambda x: x * x, 1, 3, 4, "left"), 6.75)
    expect_close(riemann(lambda x: x * x, 1, 3, 4, "right"), 10.75)
    expect_close(riemann(lambda x: x * x, 1, 3, 4, "midpoint"), 8.625)


def test_closes_in():
    expect_close(riemann(math.sin, 0, math.pi, 1000, "midpoint"), 2, 1e-5)
    expect_close(riemann(lambda x: 1 / x, 1, math.e, 1000, "midpoint"), 1, 1e-6)


def test_below_the_axis():
    expect_close(riemann(lambda x: x - 2, 0, 1, 2, "left"), -1.75)


def test_other_rules():
    with expect_raises(ValueError):
        riemann(lambda x: x, 0, 1, 2, "trapezoid")


def test_program():
    expect_equal(output(), "3.875\\n")
`,
    },
    solution: `def riemann(f, a, b, n, rule):
    shifts = {"left": 0, "right": 1, "midpoint": 0.5}
    if rule not in shifts:
        raise ValueError(f"no rule called {rule}")
    width = (b - a) / n
    return sum(f(a + (k + shifts[rule]) * width) for k in range(n)) * width


print(round(riemann(lambda x: x ** 3, 0, 2, 4, "midpoint"), 6))
`,
    hints: [
      "Each rectangle is (b - a) / n wide; rectangle k starts at a + k × width.",
      "The three rules differ only in how far along each rectangle the height is taken.",
    ],
  }),
  written({
    id: "in-prove",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-prove",
    ...proof(
      "The right Riemann sum for $\\int_0^1 x^2 \\, dx$ with $n$ rectangles of equal width is $S_n = \\sum_{k=1}^{n} \\left(\\frac{k}{n}\\right)^2 \\frac{1}{n}$. Using $\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$, prove that $S_n \\to \\frac{1}{3}$ as $n \\to \\infty$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes the factor 1/n³ out of the sum, uses the formula for the sum of squares, and rewrites S_n as 1/3 plus terms that tend to 0.",
            concepts: ["seq.sum-rules", "calc.integral"],
          },
          {
            criterion: "justified",
            guide:
              "Each step is right: (k/n)² × 1/n = k²/n³; n(n + 1)(2n + 1) = 2n³ + 3n² + n; dividing by 6n³ gives 1/3 + 1/(2n) + 1/(6n²); and 1/(2n) and 1/(6n²) tend to 0 as n grows.",
            concepts: ["seq.limits", "calc.limits"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that S_n tends to 1/3.",
          },
        ],
        solution: [
          "Each term has the factor $\\frac{1}{n^3}$, so $S_n = \\frac{1}{n^3} \\sum_{k=1}^{n} k^2$.",
          "By the formula, $S_n = \\frac{n(n+1)(2n+1)}{6n^3}$.",
          "Expanding, $n(n+1)(2n+1) = 2n^3 + 3n^2 + n$, so $S_n = \\frac{1}{3} + \\frac{1}{2n} + \\frac{1}{6n^2}$.",
          "As $n \\to \\infty$, $\\frac{1}{2n} \\to 0$ and $\\frac{1}{6n^2} \\to 0$, so $S_n \\to \\frac{1}{3}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "S_n = Σ k²/n³ = (1/n³) Σ k² = n(n+1)(2n+1)/(6n³).",
              "The top is 2n³ + 3n² + n, so S_n = 1/3 + 1/(2n) + 1/(6n²).",
              "Both 1/(2n) and 1/(6n²) tend to 0, so S_n → 1/3.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "limit argued loosely",
            answer: [
              "S_n = (1/n³) · n(n+1)(2n+1)/6 = (n+1)(2n+1)/(6n²).",
              "For large n, (n+1)(2n+1) is about 2n², so S_n is about 2n²/(6n²) = 1/3.",
              "So S_n → 1/3.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "wrong power of n",
            answer: [
              "S_n = (1/n) Σ (k/n)² = (1/n²) · n(n+1)(2n+1)/6 = (n+1)(2n+1)/(6n).",
              "As n grows this tends to 1/3.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "a few values",
            answer: [
              "S_10 = 0.385, S_100 = 0.33835 and S_1000 = 0.3338335.",
              "These get closer and closer to 1/3, so S_n → 1/3.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: ["Write each term as k² over a power of n.", "Divide out the top and look at each piece as n grows."],
      },
    ),
  }),

  // The fundamental theorem.
  written({
    id: "ftc-power",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ftc-theorem",
    prompt: "What is $\\int_1^3 x^2 \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{26}{3}" },
    wrong: ["26", "9", "\\frac{28}{3}"],
    explanation:
      "x³/3 has derivative x², so the integral is 3³/3 − 1³/3 = 27/3 − 1/3 = 26/3, about 8.67. Leaving out the division by 3 gives 26.",
    hints: ["Find a function whose derivative is x².", "Take its value at 3 minus its value at 1."],
    check: `${F}(26, 3)`,
  }),
  written({
    id: "ftc-antiderivative",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 55,
    slot: "ftc-table",
    prompt: "Find the function $F$ with $F'(x) = 6x^2 + 4x$ and $F(0) = 0$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2x^3+2x^2" },
    wrong: ["12x+4", "6x^3+4x^2", "3x^3+2x^2"],
    explanation:
      "Raise each power by one and divide by the new power: 6x² comes from 2x³, and 4x from 2x². Any constant could be added, but F(0) = 0 makes it 0.",
    hints: ["Which function has derivative x²? And x?", "Check by differentiating your answer."],
    check: "2 * x ** 3 + 2 * x ** 2",
  }),
  written({
    id: "ftc-ln",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ftc-table",
    prompt: "What is $\\int_1^{e^2} \\frac{1}{x} \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "6.389", "0.5"],
    explanation: "ln x has derivative 1/x, so the integral is ln(e²) − ln 1 = 2 − 0 = 2.",
    hints: ["Which function has derivative 1/x?", "What is ln of e²?"],
    check: `${M}.log(${M}.e ** 2) - ${M}.log(1)`,
  }),
  written({
    id: "ftc-cos",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ftc-table",
    prompt: "What is $\\int_0^{\\pi/2} \\cos x \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "-1", "2"],
    explanation: "sin x has derivative cos x, so the integral is sin(π/2) − sin 0 = 1 − 0 = 1.",
    hints: ["Which function has derivative cos x?", "Is it sin x or −sin x?"],
    check: `${M}.sin(${M}.pi / 2) - ${M}.sin(0)`,
  }),
  written({
    id: "ftc-accumulate",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ftc-theorem",
    prompt: "$F(x) = \\int_0^x (t^3 + 1) \\, dt$. What is $F'(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["6", "12", "8"],
    explanation:
      "By the fundamental theorem, the area so far grows at the rate of the curve's height: F′(x) = x³ + 1, so F′(2) = 9. No integral needs working out; F(2) itself is 6.",
    hints: ["What is the derivative of the area so far?", "Put 2 into the function inside the integral."],
    check: "2 ** 3 + 1",
  }),
  written({
    id: "ftc-rate",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ftc-change",
    prompt:
      "Water flows into a tank at $3t^2$ litres a minute, $t$ minutes after a tap is opened. How many litres flow in between $t = 1$ and $t = 4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 63 },
    explanation:
      "The total is the integral of the rate, and t³ has derivative 3t², so it is 4³ − 1³ = 64 − 1 = 63 litres.",
    hints: ["The total change is the integral of the rate.", "Which function has derivative 3t²?"],
    check: "4 ** 3 - 1 ** 3",
  }),
  written({
    id: "ftc-chain",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ftc-theorem",
    prompt: "$G(x) = \\int_0^{x^2} \\sin t \\, dt$. What is $G'(x)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2x\\sin(x^2)" },
    explanation:
      "G is A(x²), where A(u), the integral from 0 to u, has A′(u) = sin u. By the chain rule G′(x) = A′(x²) × 2x = 2x sin(x²).",
    hints: ["Write G as the area function taken at x².", "Use the chain rule."],
    check: `2 * x * ${M}.sin(x ** 2)`,
  }),
  written({
    id: "ftc-distance",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ftc-change",
    prompt:
      "A trolley's velocity is $v(t) = t - 2$ metres a second for $0 \\le t \\le 4$. How many metres does it travel in all, counting both directions?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "It moves backwards until t = 2, covering the area of a triangle 2 by 2, that is 2 metres, and then forwards 2 metres. Its displacement, the integral of v, is 0, but the distance is the integral of |v|: 4.",
    hints: ["When is the velocity negative?", "Distance adds up |v|, not v."],
    check: "2 + 2",
  }),
  written({
    id: "ftc-loss",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ftc-change",
    prompt:
      "During training, a model's loss falls at the rate of $4e^{-2t}$ per hour, $t$ hours in. By how much does the loss fall in the first hour, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.729, tolerance: 0.0005 },
    explanation:
      "The fall is the integral of the rate from 0 to 1. −2e^(−2t) has derivative 4e^(−2t), so it is −2e^(−2) − (−2) = 2(1 − e^(−2)) ≈ 1.729.",
    hints: ["The total fall is the integral of the rate.", "Differentiate e^(−2t) to guess its antiderivative."],
    check: `round(2 * (1 - ${M}.exp(-2)), 3)`,
  }),
  written({
    id: "ftc-write-poly",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    slot: "ftc-table",
    prompt:
      "A polynomial is a list of its coefficients, from the highest power down, so `[3, 0, 1]` is $3x^2 + 1$. Define `antiderivative(coeffs)` that returns the coefficients of its antiderivative with constant term 0, as `Fraction`s, and `definite(coeffs, a, b)` that returns $\\int_a^b$ of the polynomial exactly, as a `Fraction`, by the fundamental theorem. Then print `definite([1, 0, 0, 1], 0, 1)`.",
    question: {
      kind: "code",
      fileName: "antiderivative.py",
      starterCode: `from fractions import Fraction


def antiderivative(coeffs):
    return [Fraction(0)]


def definite(coeffs, a, b):
    return Fraction(0)
`,
      tests: `from fractions import Fraction


def test_antiderivative():
    expect_equal(antiderivative([3, 0, 1]), [1, 0, 1, 0])
    expect_equal(antiderivative([1, 1]), [Fraction(1, 2), 1, 0])
    expect_equal(antiderivative([5]), [5, 0])


def test_definite():
    expect_equal(definite([1, 0, 0], 1, 3), Fraction(26, 3))
    expect_equal(definite([3, -2, 1], -1, 2), 9)
    expect_equal(definite([1, 0], 2, 2), 0)
    expect_equal(definite([1, 0], 3, 1), -4)


def test_exact():
    third = definite([1, 0, 0], 0, 1)
    expect_equal(isinstance(third, Fraction), True, f"{third!r} is not a Fraction")
    expect_equal(third, Fraction(1, 3))


def test_program():
    expect_equal(output(), "5/4\\n")
`,
    },
    solution: `from fractions import Fraction


def antiderivative(coeffs):
    top = len(coeffs) - 1
    return [Fraction(c, top - i + 1) for i, c in enumerate(coeffs)] + [Fraction(0)]


def definite(coeffs, a, b):
    big = antiderivative(coeffs)

    def at(x):
        total = Fraction(0)
        for c in big:
            total = total * x + c
        return total

    return at(b) - at(a)


print(definite([1, 0, 0, 1], 0, 1))
`,
    hints: [
      "The term c·xᵏ has antiderivative c·xᵏ⁺¹ / (k + 1).",
      "Evaluate the antiderivative at b and at a, and subtract.",
    ],
  }),
];
