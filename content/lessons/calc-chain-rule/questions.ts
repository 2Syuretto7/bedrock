import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** Python for f'(x) by a five-point difference, accurate to about 1e-12 for the smooth functions here. */
const slope = (f: string, x: string) =>
  `(lambda f, x, h: (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h))(${f}, ${x}, 1e-3)`;

/** The questions written for The chain rule, each served as written. */
export const questions = [
  // The chain rule.
  written({
    id: "cr-power",
    concept: "calc.chain-rule",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "cr-chain",
    prompt: "Differentiate $(2x + 1)^5$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "10(2x+1)^{4}" },
    wrong: ["5(2x+1)^{4}", "10(2x+1)^{5}", "(2x+1)^{4}"],
    explanation:
      "The outer function is a fifth power, with derivative 5u⁴ at u = 2x + 1, and the inner function 2x + 1 has derivative 2: 5(2x + 1)⁴ · 2 = 10(2x + 1)⁴.",
    hints: ["What is the inner function, and its derivative?", "Multiply the outer derivative by the inner one."],
    check: "10 * (2 * x + 1) ** 4",
  }),
  written({
    id: "cr-sine-square",
    concept: "calc.chain-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cr-chain",
    prompt: "Differentiate $\\cos(x^3)$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-3x^2\\sin(x^3)" },
    wrong: ["-\\sin(x^3)", "-3x^2\\sin(3x^2)", "3x^2\\sin(x^3)"],
    explanation:
      "The outer derivative is −sin, taken at the inner value x³, and the inner derivative is 3x²: −sin(x³) · 3x².",
    hints: ["The derivative of cos is −sin.", "Keep x³ inside the sine, and multiply by its derivative."],
    check: `-3 * x ** 2 * ${MATH}.sin(x ** 3)`,
  }),
  written({
    id: "cr-exp-value",
    concept: "calc.chain-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cr-chain",
    prompt: "$f(x) = e^{3x}$. What is $f'(0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "9", "0"],
    explanation: "By the chain rule f′(x) = 3e^(3x), and e⁰ = 1, so f′(0) = 3.",
    hints: ["The inner function is 3x.", "What is e to the power 0?"],
    check: `3 * ${MATH}.exp(0)`,
  }),
  written({
    id: "cr-leibniz",
    concept: "calc.chain-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cr-chain",
    prompt: "$y = u^3$ and $u = 2x - 1$. What is $\\frac{dy}{dx}$ at $x = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "2", "12"],
    explanation: "dy/du = 3u² and du/dx = 2. At x = 1, u = 1, so dy/dx = 3 · 1² · 2 = 6.",
    hints: ["Work out dy/du and du/dx.", "Find u at x = 1 first."],
    check: "(lambda u: 3 * u * u * 2)(2 * 1 - 1)",
  }),
  written({
    id: "cr-sigmoid",
    concept: "calc.chain-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cr-chain",
    prompt: "The sigmoid is $\\sigma(x) = \\frac{1}{1 + e^{-x}}$. What is $\\sigma'(0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "σ = (1 + e^(−x))^(−1), so σ′ = −(1 + e^(−x))^(−2) · (−e^(−x)) = e^(−x) / (1 + e^(−x))². At 0 that is 1 / 2² = 1/4. It equals σ(0)(1 − σ(0)) = ½ · ½.",
    hints: ["Write σ as a power −1 of the bracket.", "The inner function 1 + e^(−x) has derivative −e^(−x)."],
    check: `(lambda x: ${MATH}.exp(-x) / (1 + ${MATH}.exp(-x)) ** 2)(0)`,
  }),
  written({
    id: "cr-write-dual",
    concept: "calc.chain-rule",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "cr-chain",
    prompt:
      "Automatic differentiation carries every value along with its derivative. Represent a quantity that depends on $x$ as a pair `(u, du)`: its value and its derivative with respect to $x$. Then $x$ itself is `(x, 1.0)` and a constant `c` is `(c, 0.0)`. Define `add(p, q)` and `mul(p, q)`, using the sum and product rules, and `sin_(p)` and `exp_(p)`, using the chain rule, each taking and returning pairs. Then use them to work out the derivative of $\\sin(x) \\, e^{x^2}$ at $x = 0.5$, and print it rounded to 6 decimal places.",
    question: {
      kind: "code",
      fileName: "dual.py",
      starterCode: `import math


def add(p, q):
    return (0.0, 0.0)


def mul(p, q):
    return (0.0, 0.0)


def sin_(p):
    return (0.0, 0.0)


def exp_(p):
    return (0.0, 0.0)
`,
      tests: `import math


def test_sum_and_product():
    x = (2.0, 1.0)
    expect_equal(add(x, (3.0, 0.0)), (5.0, 1.0))
    expect_equal(mul(x, x), (4.0, 4.0))
    expect_equal(mul((3.0, 0.0), x), (6.0, 3.0))


def test_chains():
    x = (2.0, 1.0)
    s = sin_(x)
    expect_close(s[0], math.sin(2))
    expect_close(s[1], math.cos(2))
    e = exp_(mul((3.0, 0.0), x))
    expect_close(e[0], math.exp(6))
    expect_close(e[1], 3 * math.exp(6))
    v = sin_(exp_((1.0, 1.0)))
    expect_close(v[1], math.cos(math.e) * math.e)


def test_program():
    expect_equal(output(), "1.742433\\n")
`,
    },
    solution: `import math


def add(p, q):
    return (p[0] + q[0], p[1] + q[1])


def mul(p, q):
    return (p[0] * q[0], p[1] * q[0] + p[0] * q[1])


def sin_(p):
    return (math.sin(p[0]), math.cos(p[0]) * p[1])


def exp_(p):
    return (math.exp(p[0]), math.exp(p[0]) * p[1])


x = (0.5, 1.0)
value, slope = mul(sin_(x), exp_(mul(x, x)))
print(round(slope, 6))
`,
    hints: [
      "For a product, the new derivative is du · v + u · dv.",
      "For sin of a quantity u, the derivative is cos(u) times u's own derivative.",
    ],
  }),
  written({
    id: "cr-log-value",
    concept: "calc.chain-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cr-inverse",
    prompt: "$f(x) = \\ln(x^2 + 1)$. What is $f'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.5", "2", "0"],
    explanation:
      "f′(x) = 2x / (x² + 1): the derivative of ln u is 1/u, times the inner derivative 2x. At 1 that is 2/2 = 1.",
    hints: ["The derivative of ln u is 1/u.", "Multiply by the derivative of x² + 1."],
    check: "(lambda x: 2 * x / (x * x + 1))(1)",
  }),
  written({
    id: "cr-softplus",
    concept: "calc.chain-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cr-inverse",
    prompt:
      "The softplus function, a smooth version of $\\max(0, x)$ used in neural networks, is $\\ln(1 + e^x)$. Differentiate it.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{e^{x}}{1+e^{x}}" },
    explanation:
      "The outer function is ln u, with derivative 1/u at u = 1 + eˣ, and the inner one has derivative eˣ: eˣ / (1 + eˣ). It is the sigmoid function, so the sigmoid is softplus's slope.",
    hints: ["What is the inner function?", "The derivative of ln u is 1/u."],
    check: `${MATH}.exp(x) / (1 + ${MATH}.exp(x))`,
  }),
  written({
    id: "cr-two-to-the-x",
    concept: "calc.chain-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cr-inverse",
    prompt: "Differentiate $2^x$. Write it as a power of $e$ first.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2^{x}\\ln 2" },
    explanation:
      "2 = e^(ln 2), so 2ˣ = e^(x ln 2). By the chain rule its derivative is e^(x ln 2) · ln 2, which is 2ˣ ln 2, about 0.69 times 2ˣ. Not x · 2ˣ⁻¹: the power rule is for fixed powers.",
    hints: ["2 is e to the power ln 2.", "The inner function x ln 2 has derivative ln 2."],
    check: `2 ** x * ${MATH}.log(2)`,
  }),
  written({
    id: "cr-prove",
    concept: "calc.chain-rule",
    mode: "reasoning",
    difficulty: 1,
    slot: "cr-prove",
    ...proof(
      "Using the chain rule, the derivative of $e^x$ and $(\\ln x)' = \\frac{1}{x}$, prove that $\\frac{d}{dx} a^x = a^x \\ln a$ for every $a > 0$, and that $\\frac{d}{dx} x^r = r x^{r-1}$ for every $x > 0$ and every real number $r$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Rewrites both as powers of e, aˣ = e^(x ln a) and xʳ = e^(r ln x), and says why that is allowed: e^(ln y) = y for y > 0.",
            concepts: ["ex.natural-log"],
          },
          {
            criterion: "justified",
            guide:
              "Applies the chain rule correctly to each: the outer eᵘ is its own derivative, and the inner derivatives are ln a, a constant, and r · (1/x).",
            concepts: ["calc.chain-rule"],
          },
          {
            criterion: "conclusion",
            guide: "Turns each result back: e^(x ln a) ln a = aˣ ln a, and e^(r ln x) · r/x = xʳ · r/x = r x^(r−1).",
            concepts: ["ex.laws"],
          },
        ],
        solution: [
          "For $y > 0$, $e^{\\ln y} = y$. So $a^x = (e^{\\ln a})^x = e^{x \\ln a}$, and for $x > 0$, $x^r = e^{r \\ln x}$.",
          "For $a^x$: the inner function $x \\ln a$ has derivative $\\ln a$, a constant, and $e^u$ is its own derivative.",
          "By the chain rule, $\\frac{d}{dx} e^{x \\ln a} = e^{x \\ln a} \\cdot \\ln a = a^x \\ln a$.",
          "For $x^r$: the inner function $r \\ln x$ has derivative $\\frac{r}{x}$.",
          "By the chain rule, $\\frac{d}{dx} e^{r \\ln x} = e^{r \\ln x} \\cdot \\frac{r}{x} = x^r \\cdot \\frac{r}{x} = r x^{r-1}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Since e^(ln y) = y for y > 0, aˣ = e^(x ln a) and xʳ = e^(r ln x).",
              "d/dx e^(x ln a) = e^(x ln a) · ln a by the chain rule, as x ln a has derivative ln a. That is aˣ ln a.",
              "d/dx e^(r ln x) = e^(r ln x) · r/x, as (r ln x)′ = r/x. That is xʳ · r/x = r x^(r−1).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "rewriting not explained",
            answer: [
              "aˣ = e^(x ln a), so its derivative is e^(x ln a) · ln a = aˣ ln a.",
              "xʳ = e^(r ln x), so its derivative is e^(r ln x) · r · (1/x) = xʳ · r/x = r x^(r−1).",
            ].join("\n"),
            scores: { definitions: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "power rule on a variable power",
            answer: [
              "By the power rule, d/dx aˣ = x a^(x−1).",
              "And d/dx xʳ = r x^(r−1), also by the power rule.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "inner derivative dropped",
            answer: [
              "aˣ = e^(x ln a) since e^(ln a) = a, and xʳ = e^(r ln x) for x > 0.",
              "The derivative of e to any power is itself, so d/dx aˣ = e^(x ln a) = aˣ.",
              "Similarly d/dx xʳ = e^(r ln x) = xʳ, which times r/x gives r x^(r−1).",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write a as e^(ln a), and x as e^(ln x).",
          "Each is then e to the power of something: use the chain rule.",
        ],
      },
    ),
  }),

  // Implicit differentiation, and inverse functions.
  written({
    id: "im-circle",
    concept: "calc.implicit",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "im-implicit",
    prompt: "What is the slope of the circle $x^2 + y^2 = 25$ at the point $(3, 4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.75 },
    wrong: ["0.75", "-1.333", "1.333"],
    explanation: "2x + 2y y′ = 0, so y′ = −x/y, which is −3/4 = −0.75 at (3, 4).",
    hints: ["Differentiate both sides, with y a function of x.", "The derivative of y² is 2y y′."],
    check: slope(`lambda x: ${MATH}.sqrt(25 - x * x)`, "3"),
  }),
  written({
    id: "im-ellipse",
    concept: "calc.implicit",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "im-implicit",
    prompt: "What is the slope of the ellipse $x^2 + 4y^2 = 8$ at the point $(2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.5 },
    wrong: ["-2", "0.5", "-0.25"],
    explanation: "2x + 8y y′ = 0, so y′ = −x/(4y), which is −2/4 = −0.5 at (2, 1).",
    hints: ["Differentiate both sides with respect to x.", "The derivative of 4y² is 8y y′."],
    check: slope(`lambda x: ${MATH}.sqrt((8 - x * x) / 4)`, "2"),
  }),
  written({
    id: "im-inverse-slope",
    concept: "calc.implicit",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "im-inverse",
    prompt: "$f(x) = x^3 + x$ has an inverse $g$, and $f(1) = 2$. What is $g'(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["4", "0.083", "13"],
    explanation: "g′(2) = 1 / f′(1), and f′(x) = 3x² + 1 is 4 at 1, so g′(2) = 1/4 = 0.25.",
    hints: ["Which x has f(x) = 2?", "The inverse's slope is the reciprocal of f′ there."],
    check: `1 / ${slope("lambda x: x ** 3 + x", "1")}`,
  }),
  written({
    id: "im-arcsin",
    concept: "calc.implicit",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "im-inverse",
    prompt: "What is the derivative of $\\arcsin x$ at $x = 0.6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.25 },
    wrong: ["0.8", "1.5625", "0.6"],
    explanation: "The derivative is 1/√(1 − x²), which is 1/√0.64 = 1/0.8 = 1.25 at 0.6.",
    hints: ["The derivative of arcsin x is 1/√(1 − x²).", "1 − 0.36 = 0.64."],
    check: slope(`${MATH}.asin`, "0.6"),
  }),
  written({
    id: "im-arctan",
    concept: "calc.implicit",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "im-inverse",
    prompt: "What is the derivative of $\\arctan x$ at $x = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["1", "0.785", "2"],
    explanation: "The derivative is 1/(1 + x²), which is 1/2 = 0.5 at 1.",
    hints: ["The derivative of arctan x is 1/(1 + x²).", "Put x = 1 in."],
    check: slope(`${MATH}.atan`, "1"),
  }),
  written({
    id: "im-product-curve",
    concept: "calc.implicit",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "im-implicit",
    prompt: "The curve $xy + y^2 = 6$ passes through $(1, 2)$. What is $\\dfrac{dy}{dx}$ there?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.4 },
    explanation:
      "Differentiating, y + x y′ + 2y y′ = 0, so y′ = −y / (x + 2y), which is −2 / 5 = −0.4 at (1, 2).",
    hints: ["The product rule gives the derivative of xy.", "Gather the terms with y′ and solve."],
    check: slope("lambda x: (-x + (x * x + 24) ** 0.5) / 2", "1"),
  }),
  written({
    id: "im-horizontal",
    concept: "calc.implicit",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "im-implicit",
    prompt:
      "On the curve $x^2 - xy + y^2 = 3$, the tangent is horizontal at two points. What is the larger of their $x$-coordinates?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "2x − y − x y′ + 2y y′ = 0, so y′ = (y − 2x) / (2y − x). It is 0 where y = 2x; then x² − 2x² + 4x² = 3, so x² = 1 and x = ±1, at (1, 2) and (−1, −2). The larger x is 1.",
    hints: ["Find y′, and set its top to 0.", "Put the line you get back into the curve's equation."],
    check: "max(x for x in (-1, 1) if abs(x * x - x * (2 * x) + (2 * x) ** 2 - 3) < 1e-12)",
  }),
  written({
    id: "im-inverse-exp",
    concept: "calc.implicit",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "im-inverse",
    prompt: "$g$ is the inverse of $f(x) = e^x + x$. What is $g'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "f(0) = 1 + 0 = 1, so g(1) = 0. f′(x) = eˣ + 1 is 2 at 0, so g′(1) = 1/2 = 0.5.",
    hints: ["Which x has eˣ + x = 1? Try a simple one.", "Then take the reciprocal of f′ there."],
    check: `1 / ${slope(`lambda x: ${MATH}.exp(x) + x`, "0")}`,
  }),
  written({
    id: "im-log-diff",
    concept: "calc.implicit",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "im-inverse",
    prompt: "$y = x^{2x}$ for $x > 0$. What is $\\dfrac{dy}{dx}$ at $x = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "ln y = 2x ln x, so y′/y = 2 ln x + 2, and y′ = x^(2x)(2 ln x + 2). At 1, y = 1 and ln 1 = 0, so y′ = 2.",
    hints: ["Take logarithms of both sides first.", "Differentiate ln y implicitly: its derivative is y′/y."],
    check: slope("lambda x: x ** (2 * x)", "1"),
  }),
  written({
    id: "im-prove",
    concept: "calc.implicit",
    mode: "reasoning",
    difficulty: 1,
    slot: "cr-prove",
    ...proof(
      "Prove that $\\dfrac{d}{dx}\\arctan x = \\dfrac{1}{1 + x^2}$, given that $\\arctan$ has a derivative, that $\\dfrac{d}{dy}\\tan y = \\dfrac{1}{\\cos^2 y}$, and that $\\cos^2 y + \\sin^2 y = 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes y = arctan x as tan y = x, with −π/2 < y < π/2, and differentiates both sides with respect to x, by the chain rule on the left.",
            concepts: ["calc.implicit", "calc.chain-rule"],
          },
          {
            criterion: "justified",
            guide:
              "Gets y′ = cos² y, then turns cos² y into a function of x: dividing cos² y + sin² y = 1 by cos² y gives 1 + tan² y = 1/cos² y, so cos² y = 1/(1 + x²). Says cos y ≠ 0 on the range.",
            concepts: ["calc.implicit", "geo.unit-circle"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes d/dx arctan x = 1/(1 + x²) for every x.",
          },
        ],
        solution: [
          "Let $y = \\arctan x$, so $\\tan y = x$ with $-\\frac{\\pi}{2} < y < \\frac{\\pi}{2}$, where $\\cos y \\ne 0$.",
          "Differentiating both sides with respect to $x$, by the chain rule, $\\frac{1}{\\cos^2 y} \\cdot y' = 1$, so $y' = \\cos^2 y$.",
          "Dividing $\\cos^2 y + \\sin^2 y = 1$ by $\\cos^2 y$ gives $1 + \\tan^2 y = \\frac{1}{\\cos^2 y}$, so $\\cos^2 y = \\frac{1}{1 + \\tan^2 y} = \\frac{1}{1 + x^2}$.",
          "So $\\frac{d}{dx} \\arctan x = \\frac{1}{1 + x^2}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let y = arctan x, so tan y = x, with y between −π/2 and π/2, where cos y is not 0.",
              "Differentiating, y′ / cos² y = 1, so y′ = cos² y.",
              "1 + tan² y = 1 / cos² y, so cos² y = 1 / (1 + x²).",
              "So the derivative of arctan x is 1 / (1 + x²).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the inner derivative dropped",
            answer: [
              "tan y = x, so differentiating, 1 / cos² y = 1.",
              "So cos² y = 1, and the derivative is 1.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "left in terms of y",
            answer: [
              "Let y = arctan x, so tan y = x.",
              "Then y′ / cos² y = 1, so the derivative is cos²(arctan x) = 1 / (1 + x²).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "brief, the range unsaid",
            answer: [
              "tan y = x, so y′ sec² y = 1, and y′ = 1 / sec² y = 1 / (1 + tan² y) = 1 / (1 + x²).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Write y = arctan x as tan y = x and differentiate both sides.",
          "Turn cos² y into a function of tan y.",
        ],
      },
    ),
  }),
];
