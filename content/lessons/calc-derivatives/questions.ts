import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for The derivative, each served as written. */
export const questions = [
  // The derivative.
  written({
    id: "dv-secant",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "dv-secant",
    prompt: "What is the slope of the secant of $f(x) = x^3$ through $x = 1$ and $x = 1.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.31 },
    wrong: ["3", "0.331", "3.3"],
    explanation:
      "f(1.1) = 1.331 and f(1) = 1, so the slope is the rise 0.331 over the run 0.1: 3.31. The derivative at 1 is 3, and this secant is a little steeper.",
    hints: ["Work out f(1.1) and f(1).", "Divide the change in f by the change in x."],
    check: "(1.1 ** 3 - 1) / 0.1",
  }),
  written({
    id: "dv-quotient",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "dv-secant",
    prompt: "For $f(x) = x^2$ and $h \\ne 0$, write $\\frac{f(5 + h) - f(5)}{h}$ as simply as you can.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "10+h" },
    wrong: ["10", "10+h^2", "25+10h"],
    explanation:
      "(5 + h)² − 25 = 10h + h², and dividing by h, which is not 0, leaves 10 + h. Its limit as h → 0 is f′(5) = 10.",
    hints: ["Expand (5 + h)².", "Every term left has a factor h to cancel."],
    check: "10 + h",
  }),
  written({
    id: "dv-tangent-line",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "dv-tangent",
    prompt:
      "The tangent to $y = x^2 - 4x$ at $x = 1$ is $y = mx + c$. Its slope is $m = -2$, the derivative at 1. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-3", "-5"],
    explanation:
      "The tangent passes through (1, f(1)) = (1, −3) with slope −2, so y = −3 − 2(x − 1) = −2x − 1, and c = −1.",
    hints: ["The tangent goes through the point of the curve at x = 1.", "Use y = f(a) + f′(a)(x − a)."],
    check: "(lambda a: (a * a - 4 * a) - (2 * a - 4) * a)(1)",
  }),
  written({
    id: "dv-corner",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dv-where",
    prompt:
      "For $f(x) = |x - 2|$, what does $\\frac{f(2 + h) - f(2)}{h}$ close in on as $h \\to 0$ from below, through negative $h$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "0", "-2"],
    explanation:
      "f(2 + h) − f(2) = |h|, and for h < 0, |h| = −h, so the quotient is −h / h = −1 for every negative h. From above it is 1, so f has no derivative at 2.",
    hints: ["What is f(2)?", "For negative h, what is |h|?"],
    check: "(abs(2 + (-0.25) - 2) - abs(2 - 2)) / (-0.25)",
  }),
  written({
    id: "dv-flat",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dv-tangent",
    prompt: "A curve $y = f(x)$ has $\\frac{dy}{dx} = 4x - 1$. At which $x$ is its tangent horizontal?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["4", "-0.25", "1"],
    explanation:
      "A horizontal tangent has slope 0, and dy/dx is the tangent's slope, so 4x − 1 = 0 and x = 1/4 = 0.25.",
    hints: ["What slope does a horizontal line have?", "Set dy/dx to that slope."],
    check: "1 / 4",
  }),
  written({
    id: "dv-vertical",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dv-where",
    prompt:
      "For the cube root, $f(x) = x^{1/3}$, the difference quotient at 0 is $\\frac{h^{1/3}}{h}$. What is it at $h = 0.001$?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    explanation:
      "0.001 = 10⁻³, so its cube root is 10⁻¹ = 0.1, and 0.1 / 0.001 = 100. At h = 10⁻⁶ it is 10,000: the secants turn towards vertical and the quotient has no limit, so the cube root has no derivative at 0.",
    hints: ["Write 0.001 as a power of 10.", "Its cube root is a power of 10 too."],
    check: "(0.001 ** (1 / 3)) / 0.001",
  }),
  written({
    id: "dv-from-definition",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-tangent",
    prompt: "Use the definition of the derivative to find $f'(-2)$ for $f(x) = 3x^2 + 2$.",
    question: { kind: "number" },
    key: { kind: "number", value: -12 },
    explanation:
      "f(−2 + h) = 3(4 − 4h + h²) + 2 = 14 − 12h + 3h², and f(−2) = 14, so the quotient is (−12h + 3h²) / h = −12 + 3h, which closes in on −12.",
    hints: ["Expand f(−2 + h).", "Take f(−2) away, divide by h, then let h close in on 0."],
    check: "float((lambda h: (3 * (-2 + h) ** 2 + 2 - 14) / h)(__import__('fractions').Fraction(1, 10 ** 12)))",
  }),
  written({
    id: "dv-close-enough",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dv-secant",
    prompt:
      "For $f(x) = x^2$ at $a = 7$, the secant slope with width $h$ is $14 + h$. What is the largest $h > 0$ for which the secant slope is within $0.001$ of $f'(7)$, counting exactly $0.001$ away as within?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.001 },
    explanation:
      "f′(7) = 14, and the secant slope 14 + h is h away from it. It is within 0.001 when h ≤ 0.001, so the largest such h is 0.001. Here the gap shrinks just as fast as h does.",
    hints: ["What is f′(7)?", "How far is 14 + h from it?"],
    check: "0.001",
  }),
  written({
    id: "dv-write-slope",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 1,
    slot: "dv-tangent",
    prompt:
      "Define `slope_at(f, a)` that estimates $f'(a)$ with a secant through points either side of `a`, `(f(a + h) - f(a - h)) / (2 * h)` with `h = 1e-5`, which is more accurate than a secant from `a` itself. Then define `tangent_at(f, a)` that returns the slope `m` and the intercept `c` of the tangent at `a`, as a tuple `(m, c)`, so that the tangent is $y = mx + c$. Then print `m` and `c` for the tangent to `lambda x: x * x` at 3, each rounded to 4 decimal places.",
    question: {
      kind: "code",
      fileName: "tangent.py",
      starterCode: `def slope_at(f, a):
    return 0


def tangent_at(f, a):
    return (0, 0)
`,
      tests: `import math


def test_slopes():
    expect_close(slope_at(lambda x: x ** 3, 2), 12, 1e-6)
    expect_close(slope_at(math.sin, 0), 1, 1e-6)
    expect_close(slope_at(math.exp, 1), math.e, 1e-6)


def test_tangent():
    m, c = tangent_at(lambda x: x ** 3, 1)
    expect_close(m, 3, 1e-6)
    expect_close(c, -2, 1e-6)


def test_program():
    expect_equal(output(), "6.0 -9.0\\n")
`,
    },
    solution: `def slope_at(f, a):
    h = 1e-5
    return (f(a + h) - f(a - h)) / (2 * h)


def tangent_at(f, a):
    m = slope_at(f, a)
    return (m, f(a) - m * a)


m, c = tangent_at(lambda x: x * x, 3)
print(round(m, 4), round(c, 4))
`,
    hints: [
      "The tangent goes through (a, f(a)) with slope m.",
      "Put x = a and y = f(a) into y = mx + c and solve for c.",
    ],
  }),

  // Rules for derivatives.
  written({
    id: "dr-polynomial",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "dr-power",
    prompt: "Differentiate $4x^3 - 5x^2 + 7x - 2$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "12x^2-10x+7" },
    wrong: ["12x^3-10x^2+7x", "12x^2-10x", "4x^2-5x+7"],
    explanation:
      "Term by term with the power rule: 4 · 3x² = 12x², −5 · 2x = −10x, 7x gives 7, and the constant −2 gives 0.",
    hints: ["Each xⁿ becomes n xⁿ⁻¹.", "What is the slope of a constant?"],
    check: "12 * x ** 2 - 10 * x + 7",
  }),
  written({
    id: "dr-negative-power",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dr-power",
    prompt: "Differentiate $x^{-3}$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-3x^{-4}" },
    wrong: ["-3x^{-2}", "3x^{-4}", "-2x^{-4}"],
    explanation: "The power rule holds for negative powers too: bring down −3 and lower the power by one, to −4.",
    hints: ["Bring the power down in front.", "One less than −3 is −4, not −2."],
    check: "-3 * x ** -4",
  }),
  written({
    id: "dr-root",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dr-power",
    prompt: "For $f(x) = \\sqrt{x}$, what is $f'(9)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    wrong: ["\\frac{1}{3}", "\\frac{3}{2}", "\\frac{1}{18}"],
    explanation: "√x = x^(1/2), so f′(x) = ½ x^(−1/2) = 1/(2√x). At 9 that is 1/(2 · 3) = 1/6.",
    hints: ["Write √x as a power of x.", "x^(−1/2) is 1 over √x."],
    check: "__import__('fractions').Fraction(1, 6)",
  }),
  written({
    id: "dr-not-product",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dr-product",
    prompt: "$f(x) = (x^2 + 1)(x^3 - 2)$. What is $f'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["6", "-2", "8"],
    explanation:
      "By the product rule, f′ = 2x(x³ − 2) + (x² + 1) · 3x². At 1 that is 2 · (−1) + 2 · 3 = 4. Multiplying the two derivatives, 2x · 3x² = 6 at 1, is the usual slip.",
    hints: ["Use f′g + fg′.", "Work out each of f, g, f′ and g′ at 1 first."],
    check: "(lambda x: 2 * x * (x ** 3 - 2) + (x ** 2 + 1) * 3 * x ** 2)(1)",
  }),
  written({
    id: "dr-sine-cosine",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dr-table",
    prompt: "$f(x) = 3\\sin x + 2\\cos x$. What is $f'(0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "5", "-2"],
    explanation: "f′(x) = 3cos x − 2sin x, and at 0, cos 0 = 1 and sin 0 = 0, so f′(0) = 3.",
    hints: ["The derivative of sin is cos, and of cos is −sin.", "What are cos 0 and sin 0?"],
    check: `3 * ${MATH}.cos(0) - 2 * ${MATH}.sin(0)`,
  }),
  written({
    id: "dr-product-exp",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-product",
    prompt: "Differentiate $x^2 e^x$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2xe^{x}+x^2e^{x}" },
    explanation: "By the product rule with f = x² and g = eˣ: f′g + fg′ = 2x eˣ + x² eˣ, which is also (x² + 2x)eˣ.",
    hints: ["Which two functions are multiplied?", "eˣ is its own derivative."],
    check: `2 * x * ${MATH}.exp(x) + x ** 2 * ${MATH}.exp(x)`,
  }),
  written({
    id: "dr-quotient-sine",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dr-product",
    prompt: "Differentiate $\\frac{\\sin x}{x}$, for $x \\ne 0$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{x\\cos x-\\sin x}{x^2}" },
    explanation:
      "By the quotient rule with f = sin x and g = x: (f′g − fg′) / g² = (cos x · x − sin x · 1) / x² = (x cos x − sin x) / x².",
    hints: ["Use (f′g − fg′) / g².", "The derivative of x is 1."],
    check: `(x * ${MATH}.cos(x) - ${MATH}.sin(x)) / x ** 2`,
  }),
  written({
    id: "dr-highest",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dr-power",
    prompt:
      "A stone is thrown upwards, and its height after $t$ seconds is $h(t) = 2 + 15t - 5t^2$ metres. Its velocity is $h'(t)$. How high is it, in metres, at the moment its velocity is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 13.25 },
    explanation:
      "h′(t) = 15 − 10t, which is 0 at t = 1.5 seconds, the top of its flight. Then h(1.5) = 2 + 22.5 − 11.25 = 13.25 metres.",
    hints: ["Differentiate h and set it to 0.", "Put that t back into h, not into h′."],
    check: "(lambda t: 2 + 15 * t - 5 * t * t)(15 / 10)",
  }),
  written({
    id: "dr-write-polynomial",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dr-power",
    prompt:
      "Write a polynomial as the list of its coefficients from the constant term up, so `[7, -5, 0, 4]` is $7 - 5x + 4x^3$. Define `derivative(coeffs)` that returns the list for the polynomial's derivative, and `[0]` for a constant. Then print `derivative([7, -5, 0, 4])`.",
    question: {
      kind: "code",
      fileName: "derivative.py",
      starterCode: `def derivative(coeffs):
    return coeffs
`,
      tests: `def test_examples():
    expect_equal(derivative([3]), [0])
    expect_equal(derivative([0, 1]), [1])
    expect_equal(derivative([1, 2, 3]), [2, 6])
    expect_equal(derivative([0, 0, 0, 0, 1]), [0, 0, 0, 4])


def test_twice():
    expect_equal(derivative(derivative([5, 4, 3, 2, 1])), [6, 12, 12])


def test_program():
    expect_equal(output(), "[-5, 0, 12]\\n")
`,
    },
    solution: `def derivative(coeffs):
    if len(coeffs) <= 1:
        return [0]
    return [k * coeffs[k] for k in range(1, len(coeffs))]


print(derivative([7, -5, 0, 4]))
`,
    hints: [
      "The coefficient at position k goes with xᵏ. What does k xᵏ⁻¹ become, and at which position?",
      "The constant term drops out.",
    ],
  }),
  written({
    id: "dr-prove",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 1,
    slot: "dr-prove",
    ...proof(
      "Prove by induction that $\\frac{d}{dx} x^n = n x^{n-1}$ for every whole number $n \\ge 1$, using the product rule and the definition of the derivative for $n = 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Sets the proof up as induction on n: a statement P(n), a base case n = 1, and a step from P(n) to P(n + 1) for every n ≥ 1, with a closing appeal to induction.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "definitions",
            guide:
              "Works the base case out from the definition: the difference quotient of x is ((x + h) − x) / h = 1 for h ≠ 0, so the derivative of x is 1 = 1 · x⁰.",
            concepts: ["calc.derivative"],
          },
          {
            criterion: "justified",
            guide:
              "In the step, writes x^(n+1) as x · xⁿ and applies the product rule correctly, (x)′ · xⁿ + x · (xⁿ)′, using the hypothesis only for (xⁿ)′, then simplifies xⁿ + n xⁿ to (n + 1) xⁿ.",
            concepts: ["calc.derivative-rules"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the rule holds for every whole n ≥ 1.",
          },
        ],
        solution: [
          "Let $P(n)$ be the statement $\\frac{d}{dx} x^n = n x^{n-1}$.",
          "Base case: for $h \\ne 0$, $\\frac{(x + h) - x}{h} = 1$, so $\\frac{d}{dx} x = 1 = 1 \\cdot x^0$, and $P(1)$ holds.",
          "Step: suppose $P(n)$ holds for some $n \\ge 1$, and write $x^{n+1} = x \\cdot x^n$.",
          "By the product rule, $\\frac{d}{dx}(x \\cdot x^n) = 1 \\cdot x^n + x \\cdot n x^{n-1}$, using $P(1)$ and $P(n)$.",
          "That is $x^n + n x^n = (n + 1) x^n$, which is $P(n + 1)$.",
          "By induction, $P(n)$ holds for every whole number $n \\ge 1$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "P(n): the derivative of xⁿ is n xⁿ⁻¹.",
              "n = 1: ((x + h) − x)/h = h/h = 1 for h ≠ 0, so the derivative of x is 1 = 1·x⁰.",
              "Assume P(n). Then x^(n+1) = x · xⁿ, and by the product rule its derivative is 1·xⁿ + x·(n xⁿ⁻¹).",
              "This is xⁿ + n xⁿ = (n + 1)xⁿ, so P(n + 1) holds.",
              "So by induction P(n) is true for all n ≥ 1.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "base case asserted",
            answer: [
              "Base case: the derivative of x is 1, which is 1·x⁰.",
              "Inductive step: assume (xⁿ)′ = n xⁿ⁻¹. Then (x^(n+1))′ = (x · xⁿ)′ = 1 · xⁿ + x · n xⁿ⁻¹ by the product rule.",
              "So (x^(n+1))′ = (n + 1)xⁿ.",
              "Hence the rule holds for every n ≥ 1 by induction.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "derivatives multiplied",
            answer: [
              "For n = 1, ((x + h) − x)/h = 1, so the derivative of x is 1.",
              "Assume the derivative of xⁿ is n xⁿ⁻¹.",
              "x^(n+1) = x · xⁿ, so its derivative is 1 · n xⁿ⁻¹ = n xⁿ⁻¹.",
              "So the rule holds for n + 1, and by induction for all n.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "assumes what it proves",
            answer: [
              "For n = 1 the derivative of x is 1 from the definition, since ((x + h) − x)/h = 1.",
              "Assume the rule for n. For n + 1, the power rule gives (x^(n+1))′ = (n + 1)xⁿ directly.",
              "So the rule holds for n + 1, and therefore for every n.",
            ].join("\n"),
            scores: { strategy: 1, definitions: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "a few cases",
            answer: [
              "(x²)′ = (x · x)′ = 1 · x + x · 1 = 2x.",
              "(x³)′ = (x · x²)′ = x² + x · 2x = 3x².",
              "The pattern continues, so (xⁿ)′ = n xⁿ⁻¹ for every n.",
            ].join("\n"),
            scores: { strategy: 0, definitions: 0, justified: 1, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write x^(n+1) as a product of two functions whose derivatives you know.",
          "For n = 1, work the difference quotient of x out from the definition.",
        ],
      },
    ),
  }),
];
