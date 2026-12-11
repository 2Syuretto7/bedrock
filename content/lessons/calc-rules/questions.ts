import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";
const FRACTION = "__import__('fractions').Fraction";

/** Python for f'(x) by a five-point difference, accurate to about 1e-12 for the smooth functions here. */
const slope = (f: string, x: string) =>
  `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(${f}, ${x}, 1e-3)`;

/** The questions written for Rules for derivatives, each served as written. */
export const questions = [
  // Powers, sums and multiples.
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
    id: "dr-sum-at",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dr-power",
    prompt: "$f(x) = 3x^4 - \\dfrac{2}{x}$. What is $f'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    wrong: ["10", "12", "-14"],
    explanation: "f(x) = 3x⁴ − 2x⁻¹, so f′(x) = 12x³ + 2x⁻², which is 12 + 2 = 14 at 1.",
    hints: ["Write 2/x as 2x⁻¹.", "The power rule turns x⁻¹ into −x⁻²: mind the two minus signs."],
    check: `float((lambda f, h: (f(1 - 2 * h) - 8 * f(1 - h) + 8 * f(1 + h) - f(1 + 2 * h)) / (12 * h))(lambda x: 3 * x ** 4 - 2 / x, ${FRACTION}(1, 10 ** 6)))`,
  }),
  written({
    id: "dr-constant-multiple",
    concept: "calc.derivative-rules",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dr-power",
    prompt: "$f'(3) = 5$. What is the derivative of $4f(x) - 7x + 2$ at $x = 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["20", "15", "-2"],
    explanation: "By the sum and constant multiple rules the derivative is 4f′(x) − 7, which is 4 × 5 − 7 = 13 at 3.",
    hints: ["Differentiate term by term.", "The constant 2 contributes nothing."],
    check: "4 * 5 - 7",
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
    id: "dr-tangent-power",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "dr-power",
    prompt: "The tangent to $y = x^3 - 4x$ at $x = 2$ crosses the $y$-axis. At which $y$?",
    question: { kind: "number" },
    key: { kind: "number", value: -16 },
    explanation:
      "f(2) = 8 − 8 = 0 and f′(x) = 3x² − 4, so the slope is 8. The tangent is y = 8(x − 2), which crosses the y-axis at y = −16.",
    hints: ["Find the point and the slope at x = 2.", "Put x = 0 into the tangent's equation."],
    check: `(lambda f: f(2) - 2 * ${slope("f", "2")})(lambda x: x ** 3 - 4 * x)`,
  }),
  written({
    id: "dr-power-exponent",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-power",
    prompt: "$f(x) = x^n$ for a whole number $n$, and $f'(2) = 80$. What is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "f′(2) = n · 2ⁿ⁻¹. Trying n: 4 · 8 = 32, 5 · 16 = 80. So n = 5.",
    hints: ["Write f′(2) with the power rule.", "Try small values of n: n · 2ⁿ⁻¹ grows fast."],
    check: "next(n for n in range(1, 20) if n * 2 ** (n - 1) == 80)",
  }),
  written({
    id: "dr-root-power",
    concept: "calc.derivative-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-power",
    prompt: "$f(x) = x\\sqrt{x}$ for $x > 0$. What is $f'(4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "x√x = x^(3/2), so f′(x) = (3/2) x^(1/2), which is 1.5 × 2 = 3 at 4.",
    hints: ["Write x√x as one power of x.", "The power rule holds for x^(3/2) when x > 0."],
    check: slope(`lambda x: x * ${MATH}.sqrt(x)`, "4"),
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

  // Products and quotients.
  written({
    id: "dr-not-product",
    concept: "calc.product-quotient",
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
    id: "dq-product-values",
    concept: "calc.product-quotient",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dr-product",
    prompt: "$f(1) = 2$, $f'(1) = 3$, $g(1) = -1$ and $g'(1) = 4$. What is $(fg)'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["12", "-11", "11"],
    explanation: "(fg)′ = f′g + fg′ = 3 × (−1) + 2 × 4 = 5. Multiplying the derivatives, 3 × 4 = 12, is the usual slip.",
    hints: ["Use f′g + fg′.", "Put in the four values."],
    check: `float((lambda F, h: (F(1 + h) - F(1 - h)) / (2 * h))(lambda x: (2 + 3 * (x - 1)) * (-1 + 4 * (x - 1)), ${FRACTION}(1, 10)))`,
  }),
  written({
    id: "dq-reciprocal",
    concept: "calc.product-quotient",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dr-product",
    prompt: "$g(2) = 4$ and $g'(2) = 3$. What is the derivative of $\\dfrac{1}{g(x)}$ at $x = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.1875 },
    wrong: ["0.1875", "-0.75", "0.25"],
    explanation: "By the quotient rule with 1 on top, (1/g)′ = (0 · g − 1 · g′) / g² = −g′ / g² = −3/16 = −0.1875.",
    hints: ["The top, 1, has derivative 0.", "Divide −g′ by g²."],
    check: slope("lambda x: 1 / (4 + 3 * (x - 2))", "2"),
  }),
  written({
    id: "dq-quotient-values",
    concept: "calc.product-quotient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-product",
    prompt: "$f(1) = 2$, $f'(1) = 3$, $g(1) = -1$ and $g'(1) = 4$. What is $\\left(\\dfrac{f}{g}\\right)'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -11 },
    explanation: "(f/g)′ = (f′g − fg′) / g² = (3 × (−1) − 2 × 4) / (−1)² = −11.",
    hints: ["Use (f′g − fg′) / g², with f′g first.", "g² is 1 here."],
    check: `float((lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(lambda x: (2 + 3 * (x - 1)) / (-1 + 4 * (x - 1)), 1, ${FRACTION}(1, 10 ** 6)))`,
  }),
  written({
    id: "dq-three-product",
    concept: "calc.product-quotient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-product",
    prompt: "$f(x) = x(x + 1)(x + 2)$. What is $f'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "Applying the product rule twice gives one term for each factor differentiated: (x + 1)(x + 2) + x(x + 2) + x(x + 1), which is 6 + 3 + 2 = 11 at 1. Expanding first, x³ + 3x² + 2x, gives 3 + 6 + 2 = 11 too.",
    hints: ["Treat x(x + 1) as one factor and use the product rule.", "Or expand and use the power rule."],
    check: `float((lambda f, h: (f(1 - 2 * h) - 8 * f(1 - h) + 8 * f(1 + h) - f(1 + 2 * h)) / (12 * h))(lambda x: x * (x + 1) * (x + 2), ${FRACTION}(1, 10)))`,
  }),
  written({
    id: "dr-product-exp",
    concept: "calc.product-quotient",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-table",
    prompt: "Differentiate $x^2 e^x$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2xe^{x}+x^2e^{x}" },
    explanation: "By the product rule with f = x² and g = eˣ: f′g + fg′ = 2x eˣ + x² eˣ, which is also (x² + 2x)eˣ.",
    hints: ["Which two functions are multiplied?", "eˣ is its own derivative."],
    check: `2 * x * ${MATH}.exp(x) + x ** 2 * ${MATH}.exp(x)`,
  }),
  written({
    id: "dr-quotient-sine",
    concept: "calc.product-quotient",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dr-table",
    prompt: "Differentiate $\\frac{\\sin x}{x}$, for $x \\ne 0$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{x\\cos x-\\sin x}{x^2}" },
    explanation:
      "By the quotient rule with f = sin x and g = x: (f′g − fg′) / g² = (cos x · x − sin x · 1) / x² = (x cos x − sin x) / x².",
    hints: ["Use (f′g − fg′) / g².", "The derivative of x is 1."],
    check: `(x * ${MATH}.cos(x) - ${MATH}.sin(x)) / x ** 2`,
  }),
  written({
    id: "dq-prove",
    concept: "calc.product-quotient",
    mode: "reasoning",
    difficulty: 1,
    slot: "dr-prove",
    ...proof(
      "$f$, $g$ and $h$ each have a derivative at $x$. Prove that $(fgh)' = f'gh + fg'h + fgh'$ there.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Groups the product as two factors, such as (fg) · h, so that the product rule for two functions applies, then applies it again to fg.",
            concepts: ["calc.product-quotient"],
          },
          {
            criterion: "justified",
            guide:
              "Applies the product rule correctly both times: (fg · h)′ = (fg)′ h + (fg) h′, with (fg)′ = f′g + fg′, and says why it may: fg has a derivative because f and g do, by the product rule itself.",
            concepts: ["calc.product-quotient"],
          },
          {
            criterion: "conclusion",
            guide: "Expands to f′gh + fg′h + fgh′, the three terms, each with one factor differentiated.",
          },
        ],
        solution: [
          "Write $fgh = (fg) \\cdot h$.",
          "By the product rule, $fg$ has a derivative at $x$, namely $(fg)' = f'g + fg'$, since $f$ and $g$ do.",
          "So the product rule applies to the two factors $fg$ and $h$: $(fgh)' = (fg)' h + (fg) h'$.",
          "Substituting, $(fgh)' = (f'g + fg')h + fgh' = f'gh + fg'h + fgh'$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "fgh = (fg)h, and fg has a derivative, f′g + fg′, by the product rule.",
              "So (fgh)′ = (fg)′h + fgh′ = (f′g + fg′)h + fgh′ = f′gh + fg′h + fgh′.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the product of the derivatives",
            answer: ["(fgh)′ = f′g′h′, since each factor is differentiated."].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the inner rule skipped",
            answer: [
              "Write fgh = (fg)h. By the product rule, (fgh)′ = (fg)′h + fgh′.",
              "So (fgh)′ = f′gh + fgh′.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "right, the reason unsaid",
            answer: [
              "(fgh)′ = ((fg)h)′ = (fg)′h + (fg)h′.",
              "(fg)′ = f′g + fg′, so (fgh)′ = f′gh + fg′h + fgh′.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "The product rule is for two factors: group three as two.",
          "Apply it to (fg) · h, then to fg.",
        ],
      },
    ),
  }),

  // Four functions to know.
  written({
    id: "dr-sine-cosine",
    concept: "calc.elementary-derivatives",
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
    id: "de-exp-tangent",
    concept: "calc.elementary-derivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dr-table",
    prompt: "The tangent to $y = e^x$ at $x = 0$ crosses the $x$-axis. At which $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "0", "-2.718"],
    explanation: "At 0 the curve is at height 1 with slope e⁰ = 1, so the tangent is y = 1 + x, which is 0 at x = −1.",
    hints: ["eˣ is its own derivative: what is the slope at 0?", "Write the tangent through (0, 1)."],
    check: `(lambda m: 0 - ${MATH}.exp(0) / m)(${slope(`${MATH}.exp`, "0")})`,
  }),
  written({
    id: "de-ln-slope",
    concept: "calc.elementary-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dr-table",
    prompt: "At which $x$ does the graph of $y = \\ln x$ have slope $0.25$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0.25", "1.284", "2"],
    explanation: "The slope of ln x is 1/x, which is 0.25 at x = 4.",
    hints: ["What is the derivative of ln x?", "Solve 1/x = 0.25."],
    check: `next(k / 4 for k in range(1, 100) if abs((${MATH}.log(k / 4 + 1e-6) - ${MATH}.log(k / 4 - 1e-6)) / 2e-6 - 0.25) < 1e-6)`,
  }),
  written({
    id: "de-cos-at",
    concept: "calc.elementary-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dr-table",
    prompt: "What is the slope of $y = \\cos x$ at $x = \\dfrac{\\pi}{2}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "0", "-0.5"],
    explanation: "The derivative of cos x is −sin x, and sin(π/2) = 1, so the slope is −1.",
    hints: ["The derivative of cos is −sin.", "What is sin(π/2)?"],
    check: slope(`${MATH}.cos`, `${MATH}.pi / 2`),
  }),
  written({
    id: "de-log-power",
    concept: "calc.elementary-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dr-table",
    prompt: "$f(x) = 4\\ln x - x^2$. What is $f'(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "-4", "0"],
    explanation: "f′(x) = 4/x − 2x, which is 2 − 4 = −2 at 2.",
    hints: ["The derivative of ln x is 1/x.", "Put x = 2 into 4/x − 2x."],
    check: slope(`lambda x: 4 * ${MATH}.log(x) - x * x`, "2"),
  }),
  written({
    id: "de-many-derivatives",
    concept: "calc.elementary-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-table",
    prompt: "What is the 103rd derivative of $\\sin x$, at $x = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "The derivatives of sin x run sin, cos, −sin, −cos, then repeat every four. 103 = 4 × 25 + 3, so the 103rd is the third, −cos x, which is −1 at 0.",
    hints: ["Differentiate sin x four times: what comes back?", "Divide 103 by 4 and keep the remainder."],
    check: `[${MATH}.sin, ${MATH}.cos, lambda x: -${MATH}.sin(x), lambda x: -${MATH}.cos(x)][103 % 4](0)`,
  }),
  written({
    id: "de-tangent-ln",
    concept: "calc.elementary-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-table",
    prompt: "The tangent to $y = \\ln x$ at $x = e$ crosses the $y$-axis. At which $y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "At e the curve is at height ln e = 1 with slope 1/e, so the tangent is y = 1 + (x − e)/e = x/e. It passes through the origin: y = 0.",
    hints: ["Find the height and the slope at e.", "Put x = 0 into the tangent."],
    check: `(lambda e: ${MATH}.log(e) - e * ${slope(`${MATH}.log`, "e")})(${MATH}.e)`,
  }),
  written({
    id: "de-flat-sine",
    concept: "calc.elementary-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dr-table",
    prompt: "At how many $x$ in $[0, 10]$ is the tangent to $y = \\sin x$ horizontal?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The slope is cos x, which is 0 at π/2, 3π/2 and 5π/2, about 1.57, 4.71 and 7.85; the next, 7π/2, is about 11.0, past 10. So three.",
    hints: ["Where is cos x equal to 0?", "Its zeros are π/2 plus whole multiples of π."],
    check: `len([k for k in range(10) if (2 * k + 1) * ${MATH}.pi / 2 <= 10])`,
  }),
  written({
    id: "de-prove",
    concept: "calc.elementary-derivatives",
    mode: "reasoning",
    difficulty: 1,
    slot: "dr-prove",
    ...proof(
      "Prove from the definition that $\\dfrac{d}{dx}\\cos x = -\\sin x$. You may use $\\cos(x + h) = \\cos x \\cos h - \\sin x \\sin h$, $\\dfrac{\\sin h}{h} \\to 1$ and $\\dfrac{\\cos h - 1}{h} \\to 0$ as $h \\to 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the difference quotient of cos at x and uses the addition formula to split it into a part with (cos h − 1)/h and a part with sin h / h.",
            concepts: ["calc.derivative", "geo.unit-circle"],
          },
          {
            criterion: "justified",
            guide:
              "Gets the algebra right: (cos(x + h) − cos x)/h = cos x · (cos h − 1)/h − sin x · (sin h)/h, with x held fixed so cos x and sin x are constants as h → 0.",
            concepts: ["calc.elementary-derivatives", "calc.limits"],
          },
          {
            criterion: "conclusion",
            guide: "Takes the limit with the sum and product laws: cos x · 0 − sin x · 1 = −sin x.",
          },
        ],
        solution: [
          "For $h \\ne 0$, $\\frac{\\cos(x + h) - \\cos x}{h} = \\frac{\\cos x \\cos h - \\sin x \\sin h - \\cos x}{h} = \\cos x \\cdot \\frac{\\cos h - 1}{h} - \\sin x \\cdot \\frac{\\sin h}{h}$.",
          "With $x$ fixed, $\\cos x$ and $\\sin x$ are constants.",
          "As $h \\to 0$, $\\frac{\\cos h - 1}{h} \\to 0$ and $\\frac{\\sin h}{h} \\to 1$, so by the limit laws the quotient tends to $\\cos x \\cdot 0 - \\sin x \\cdot 1 = -\\sin x$.",
          "So $\\frac{d}{dx} \\cos x = -\\sin x$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "(cos(x + h) − cos x)/h = (cos x cos h − sin x sin h − cos x)/h = cos x (cos h − 1)/h − sin x (sin h)/h.",
              "As h → 0 this tends to cos x · 0 − sin x · 1 = −sin x, by the limit laws, since cos x and sin x do not depend on h.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a sign lost",
            answer: [
              "(cos(x + h) − cos x)/h = cos x (cos h − 1)/h + sin x (sin h)/h.",
              "This tends to cos x · 0 + sin x · 1 = sin x.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "from the answer",
            answer: [
              "cos x = sin(π/2 − x), and the derivative of sin is cos, so the derivative of cos x is cos(π/2 − x) = sin x, with a minus sign from the −x.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "right, the limit laws unsaid",
            answer: [
              "Using the addition formula the quotient is cos x (cos h − 1)/h − sin x (sin h)/h.",
              "So the derivative is −sin x.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 1 },
            failsAt: null,
          },
        ],
        hints: [
          "Write the difference quotient and expand cos(x + h).",
          "Gather the terms with cos x and the term with sin x.",
        ],
      },
    ),
  }),
];
