import "server-only";
import {
  areaSlopePython as areaSlope,
  bendPython,
  FRACTION as F,
  integralPython as integral,
  MATH,
  simpsonPython as simpson,
} from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python for the area under f from lo to hi by one Simpson panel, in exact fractions: exact for a cubic. */
const panel = (f: string, lo: string, hi: string) =>
  `(lambda f, a, b: (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b)))(${f}, ${lo}, ${hi})`;

/** The questions written for The fundamental theorem of calculus, each served as written. */
export const questions = [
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
    check: simpson("lambda x: x * x", 1, 3),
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
    check: areaSlope("lambda t: t ** 3 + 1", "0", "x", 2),
  }),
  written({
    id: "ftc-two-values",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ftc-theorem",
    prompt:
      "$F'(x) = f(x)$ for every $x$, with $F(1) = 4$ and $F(5) = 10$, and $f$ is continuous. What is $\\int_1^5 f(x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["14", "-6", "4"],
    explanation:
      "By the second part of the theorem, the integral is F(5) − F(1) = 10 − 4 = 6. Nothing about f itself is needed.",
    hints: ["F is an antiderivative of f.", "Subtract the value at the lower end from the value at the upper end."],
    check: "10 - 4",
  }),
  written({
    id: "ftc-bracket",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ftc-theorem",
    prompt: "What is $\\left[x^3 - x\\right]_{-1}^{2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["4", "-6", "8"],
    explanation:
      "The bracket means the value at the top end minus the value at the bottom one: (8 − 2) − (−1 + 1) = 6 − 0 = 6. It is ∫ from −1 to 2 of 3x² − 1.",
    hints: ["Work out x³ − x at 2, then at −1.", "Top minus bottom."],
    check: simpson("lambda x: 3 * x * x - 1", -1, 2),
  }),
  written({
    id: "ftc-lower-end",
    concept: "calc.ftc",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ftc-theorem",
    prompt: "$F(x) = \\int_x^3 t^2 \\, dt$. What is $F'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-9", "3"],
    explanation:
      "Swapping the ends, F(x) = −∫ from 3 to x of t², so F′(x) = −x² and F′(1) = −1. With x at the lower end, the area shrinks as x moves right.",
    hints: ["Swap the ends so that x is at the top.", "Swapping the ends changes the sign."],
    check: areaSlope("lambda t: t * t", "x", `${F}(3)`, 1),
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
    check: `2 * x * ${MATH}.sin(x ** 2)`,
  }),
  written({
    id: "ftc-turning",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ftc-theorem",
    prompt: "$A(x) = \\int_0^x (t - 2) \\, dt$. At what $x$ does $A$ take its least value?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "A′(x) = x − 2, by the theorem, which is negative before 2 and positive after: A falls while the curve is below the axis and rises once it is above. So A is least at x = 2, where A(2) = −2.",
    hints: ["What is A′(x)?", "Where does A′ change from negative to positive?"],
    check: `float(min((${F}(k, 100) for k in range(-1000, 1001)), key=lambda x: ${panel("lambda t: t - 2", "0", "x")}))`,
  }),
  written({
    id: "ftc-both-ends",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ftc-theorem",
    prompt: "$H(x) = \\int_x^{2x} \\frac{1}{t} \\, dt$ for $x > 0$. What is $H'(x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Split at 1: H(x) = A(2x) − A(x) with A′(t) = 1/t. So H′(x) = (1/(2x)) × 2 − 1/x = 0. H is constant: it is ln 2 for every x, as the region from x to 2x under 1/t keeps its area when stretched.",
    hints: ["Write H as an area to 2x minus an area to x.", "Use the chain rule on the first."],
    check: `(lambda H, x, h: (H(x + h) - H(x - h)) / (2 * h))(lambda x: ${integral("lambda t: 1 / t", "x", "2 * x", 2000)}, 1.7, 1e-4)`,
  }),
  written({
    id: "ftc-second",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ftc-theorem",
    prompt: "$A(x) = \\int_1^x (t^3 - 4t) \\, dt$. What is $A''(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "A′(x) = x³ − 4x by the theorem, so A″(x) = 3x² − 4 and A″(2) = 12 − 4 = 8. A is convex there, though A′(2) = 0: A has a local minimum at 2.",
    hints: ["The theorem gives A′; differentiate once more.", "Put 2 into the derivative of t³ − 4t."],
    check: `float(${bendPython(`lambda x: ${panel("lambda t: t ** 3 - 4 * t", "1", "x")}`, `${F}(2)`)})`,
  }),

  // Antiderivatives.
  written({
    id: "ftc-antiderivative",
    concept: "calc.antiderivatives",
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
    check: `float(${panel("lambda t: 6 * t * t + 4 * t", "0", `${F}(x)`)})`,
  }),
  written({
    id: "ftc-ln",
    concept: "calc.antiderivatives",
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
    check: integral("lambda x: 1 / x", 1, `${MATH}.e ** 2`),
  }),
  written({
    id: "ftc-cos",
    concept: "calc.antiderivatives",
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
    check: integral(`${MATH}.cos`, 0, `${MATH}.pi / 2`),
  }),
  written({
    id: "ad-exp",
    concept: "calc.antiderivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ftc-table",
    prompt: "What is $\\int_0^{\\ln 3} e^x \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "1.0986"],
    explanation: "eˣ is its own antiderivative, so the integral is e^(ln 3) − e⁰ = 3 − 1 = 2.",
    hints: ["Which function has derivative eˣ?", "What is e to the power ln 3?"],
    check: integral(`${MATH}.exp`, 0, `${MATH}.log(3)`),
  }),
  written({
    id: "ad-sin",
    concept: "calc.antiderivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ftc-table",
    prompt: "What is $\\int_0^{\\pi} \\sin x \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "-2", "1"],
    explanation:
      "−cos x has derivative sin x, so the integral is −cos π − (−cos 0) = 1 + 1 = 2: the area of one arch of the sine curve.",
    hints: ["Which function has derivative sin x? Mind the sign.", "cos π = −1 and cos 0 = 1."],
    check: integral(`${MATH}.sin`, 0, `${MATH}.pi`),
  }),
  written({
    id: "ad-root",
    concept: "calc.antiderivatives",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ftc-table",
    prompt: "What is $\\int_1^4 \\sqrt{x} \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{14}{3}" },
    wrong: ["\\frac{16}{3}", "7", "\\frac{21}{2}"],
    explanation:
      "√x = x^(1/2) has antiderivative (2/3)x^(3/2). At 4 that is (2/3) × 8 = 16/3, and at 1 it is 2/3, so the integral is 14/3.",
    hints: ["Write √x as a power of x.", "Raise the power by one and divide by the new power, 3/2."],
    check: integral(`${MATH}.sqrt`, 1, 4),
  }),
  written({
    id: "ad-constant",
    concept: "calc.antiderivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ftc-table",
    prompt: "$F'(x) = 3x^2$ and $F(1) = 5$. What is $F(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["8", "13", "17"],
    explanation:
      "F(x) = x³ + C, and F(1) = 1 + C = 5 makes C = 4, so F(2) = 8 + 4 = 12. Or: F(2) = F(1) + the integral of 3x² from 1 to 2 = 5 + 7.",
    hints: ["Every antiderivative of 3x² is x³ + C.", "Use F(1) = 5 to find C."],
    check: `5 + ${simpson("lambda x: 3 * x * x", 1, 2)}`,
  }),
  written({
    id: "ftc-rate",
    concept: "calc.antiderivatives",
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
    check: simpson("lambda t: 3 * t * t", 1, 4),
  }),
  written({
    id: "ftc-distance",
    concept: "calc.antiderivatives",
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
    check: simpson("lambda t: abs(t - 2)", 0, 4, 4),
  }),
  written({
    id: "ftc-loss",
    concept: "calc.antiderivatives",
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
    check: `round(${integral(`lambda t: 4 * ${MATH}.exp(-2 * t)`, 0, 1)}, 3)`,
  }),
  written({
    id: "ad-velocity",
    concept: "calc.antiderivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ftc-change",
    prompt:
      "A ball is thrown upwards from 5 metres above the ground, with velocity $v(t) = 20 - 10t$ metres a second after $t$ seconds. How high is it after 3 seconds?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "Its height changes by the integral of v: 20 × 3 − 5 × 3² = 60 − 45 = 15 metres, from 20t − 5t². Starting at 5 metres, it is at 5 + 15 = 20 metres, on its way down.",
    hints: [
      "Where it ends up is where it started plus the integral of the velocity.",
      "20t − 5t² has derivative 20 − 10t.",
    ],
    check: `5 + ${simpson("lambda t: 20 - 10 * t", 0, 3)}`,
  }),
  written({
    id: "ftc-write-poly",
    concept: "calc.antiderivatives",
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

  // Proofs.
  written({
    id: "ftc-prove",
    concept: "calc.ftc",
    mode: "reasoning",
    difficulty: 1,
    slot: "ftc-prove",
    ...proof(
      "Let $f$ be continuous on an interval $I$, and let $u$ and $v$ be differentiable functions whose values lie in $I$. Prove that $G(x) = \\int_{u(x)}^{v(x)} f(t) \\, dt$ has $G'(x) = f(v(x)) \\, v'(x) - f(u(x)) \\, u'(x)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Fixes a point c in I and uses joining intervals to write G(x) = A(v(x)) − A(u(x)), where A(y) is the integral of f from c to y.",
            concepts: ["calc.integral-properties", "calc.ftc"],
          },
          {
            criterion: "justified",
            guide:
              "Says why A is differentiable with A′ = f (the first part of the fundamental theorem, as f is continuous on I), and applies the chain rule to A(v(x)) and A(u(x)), as u and v are differentiable.",
            concepts: ["calc.ftc", "calc.chain-rule"],
          },
          {
            criterion: "conclusion",
            guide: "Subtracts the two derivatives to reach G′(x) = f(v(x)) v′(x) − f(u(x)) u′(x).",
          },
        ],
        solution: [
          "Fix a point $c$ in $I$ and let $A(y) = \\int_c^y f(t) \\, dt$ for $y$ in $I$.",
          "By joining intervals, $\\int_{u(x)}^{v(x)} f(t) \\, dt = \\int_c^{v(x)} f(t) \\, dt - \\int_c^{u(x)} f(t) \\, dt$, in whatever order the three points lie, as an integral taken backwards changes sign. So $G(x) = A(v(x)) - A(u(x))$.",
          "As $f$ is continuous on $I$, the first part of the fundamental theorem gives $A'(y) = f(y)$ for every $y$ in $I$.",
          "As $v$ is differentiable, the chain rule gives $\\frac{d}{dx} A(v(x)) = A'(v(x)) \\, v'(x) = f(v(x)) \\, v'(x)$, and in the same way $\\frac{d}{dx} A(u(x)) = f(u(x)) \\, u'(x)$.",
          "Subtracting, $G'(x) = f(v(x)) \\, v'(x) - f(u(x)) \\, u'(x)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Fix c in I and let A(y) = ∫ from c to y of f(t) dt.",
              "Joining intervals, G(x) = A(v(x)) − A(u(x)).",
              "f is continuous on I, so by the fundamental theorem A′(y) = f(y).",
              "By the chain rule, the derivative of A(v(x)) is f(v(x))v′(x), and that of A(u(x)) is f(u(x))u′(x).",
              "So G′(x) = f(v(x))v′(x) − f(u(x))u′(x).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "an antiderivative assumed",
            answer: [
              "Let F be an antiderivative of f, so F′ = f.",
              "Then G(x) = F(v(x)) − F(u(x)).",
              "By the chain rule, G′(x) = F′(v(x))v′(x) − F′(u(x))u′(x) = f(v(x))v′(x) − f(u(x))u′(x).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "chain rule left out",
            answer: [
              "Let A(y) = ∫ from c to y of f(t) dt, for a fixed c in I.",
              "Then G(x) = A(v(x)) − A(u(x)).",
              "By the fundamental theorem A′ = f, so G′(x) = f(v(x)) − f(u(x)).",
              "So G′(x) = f(v(x))v′(x) − f(u(x))u′(x).",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "the ends swapped",
            answer: [
              "Let A(y) = ∫ from c to y of f(t) dt, for a fixed c in I.",
              "Then G(x) = A(u(x)) − A(v(x)).",
              "By the fundamental theorem and the chain rule, G′(x) = f(u(x))u′(x) − f(v(x))v′(x).",
              "So G′(x) = f(v(x))v′(x) − f(u(x))u′(x).",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Bring in a fixed point c, so that each end gets an area function of its own.",
          "Each piece is an area function taken at a function of x: which rule differentiates that?",
        ],
      },
    ),
  }),
];
