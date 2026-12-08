import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MATH = "__import__('math')";

/** The questions written for The chain rule and approximation, each served as written. */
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

  // Linear approximation and Newton's method.
  written({
    id: "la-root",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "la-estimate",
    prompt: "Use the tangent to $\\sqrt{x}$ at 9 to estimate $\\sqrt{9.3}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 3.05 },
    wrong: ["3.1", "3.3", "3.15"],
    explanation:
      "√9 = 3, and the derivative 1/(2√x) is 1/6 at 9, so √9.3 ≈ 3 + 0.3/6 = 3.05. The true value is 3.0496.",
    hints: ["What are √9 and the slope of √x at 9?", "Add the slope times the step 0.3."],
    check: "3 + 0.3 / 6",
  }),
  written({
    id: "la-newton-step",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "la-newton",
    prompt: "Newton's method for $f(x) = x^2 - 5$ starts at $x_0 = 2$. What is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.25 },
    wrong: ["1.75", "3", "2.5"],
    explanation: "f(2) = −1 and f′(2) = 4, so x₁ = 2 − (−1)/4 = 2.25. √5 is 2.236.",
    hints: ["Work out f(2) and f′(2).", "x₁ = x₀ − f(x₀)/f′(x₀): watch the signs."],
    check: "2 - (2 * 2 - 5) / (2 * 2)",
  }),
  written({
    id: "la-percent",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "la-estimate",
    prompt: "Use the tangent to $(1 + h)^{10}$ at $h = 0$ to estimate $1.02^{10}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    wrong: ["1.02", "1.22", "1.1"],
    explanation:
      "At h = 0 the value is 1 and the derivative 10(1 + h)⁹ is 10, so (1 + h)¹⁰ ≈ 1 + 10h = 1.2. The true value is 1.219: the estimate ignores compounding.",
    hints: ["What are the value and the slope at h = 0?", "Multiply the slope by h = 0.02."],
    check: "1 + 10 * 0.02",
  }),
  written({
    id: "la-error",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "la-estimate",
    prompt:
      "The tangent to $x^2$ at 3 estimates $(3 + h)^2 \\approx 9 + 6h$. By how much does the estimate fall short when $h = 0.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.01 },
    wrong: ["0.1", "0.6", "0.001"],
    explanation:
      "(3 + h)² = 9 + 6h + h² exactly, so the estimate falls short by h² = 0.01: halve h and the error is a quarter.",
    hints: ["Expand (3 + h)² exactly.", "Which term does the tangent leave out?"],
    check: "round((3.1) ** 2 - (9 + 6 * 0.1), 12)",
  }),
  written({
    id: "la-digits",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "la-newton",
    prompt:
      "Newton's method is closing in on a root, and each step squares the error. A guess has 3 correct digits. About how many does the guess two steps later have?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["5", "6", "9"],
    explanation:
      "Each step roughly squares the error, doubling the number of correct digits: 3, then about 6, then about 12.",
    hints: ["What does a step do to the error?", "Squaring 10⁻³ gives 10⁻⁶."],
    check: "3 * 2 ** 2",
  }),
  written({
    id: "la-two-steps",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "la-newton",
    prompt: "Newton's method for $x^2 - 2$ starts at $x_0 = 1$. What is $x_2$, as an exact fraction?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{17}{12}" },
    explanation:
      "x₁ = 1 − (1 − 2)/2 = 3/2. Then f(3/2) = 1/4 and f′(3/2) = 3, so x₂ = 3/2 − 1/12 = 17/12 = 1.41666…, already within 0.003 of √2.",
    hints: ["Work out x₁ first.", "x₂ = x₁ − (x₁² − 2)/(2x₁)."],
    check: "__import__('fractions').Fraction(17, 12)",
  }),
  written({
    id: "la-best-step",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "la-float",
    prompt:
      "A forward difference estimates $f'(a)$ with a tangent error of about $\\frac{h}{2} |f''(a)|$ and a rounding error of about $2.2 \\times 10^{-16} \\, |f(a)| / h$. For $f = \\sin$ at $a = 1$, where $|f''(1)|$ and $|f(1)|$ are both about 0.84, which $h = 10^{-k}$ with $k$ a whole number makes the total smallest? Give $k$.",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "The total is about 0.84(h/2 + 2.2 × 10⁻¹⁶ / h), least where h/2 = 2.2 × 10⁻¹⁶/h, at h = √(4.4 × 10⁻¹⁶) ≈ 2 × 10⁻⁸. Of the powers of ten, 10⁻⁸ gives a total of about 2.3 × 10⁻⁸, against 4.4 × 10⁻⁸ for 10⁻⁷ and 1.9 × 10⁻⁷ for 10⁻⁹.",
    hints: ["One error grows with h and the other shrinks.", "Try k = 7, 8 and 9."],
    check: "min(range(1, 16), key=lambda k: 0.84 * (10 ** -k / 2 + 2.2e-16 / 10 ** -k))",
  }),
  written({
    id: "la-cycle",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "la-newton",
    prompt: "Newton's method for $f(x) = x^3 - 2x + 2$ starts at $x_0 = 0$. What is $x_{100}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "f(0) = 2 and f′(0) = −2, so x₁ = 0 − 2/(−2) = 1. Then f(1) = 1 and f′(1) = 1, so x₂ = 1 − 1 = 0, back at the start. The guesses cycle 0, 1, 0, 1, …, so every even step is 0.",
    hints: ["Work out x₁ and x₂.", "What happens once a guess comes back?"],
    check:
      "(lambda xs: [xs.append(xs[-1] - (xs[-1] ** 3 - 2 * xs[-1] + 2) / (3 * xs[-1] ** 2 - 2)) for _ in range(100)] and xs[100])([0.0])",
  }),
  written({
    id: "la-write-newton",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 1,
    slot: "la-newton",
    prompt:
      "Define `newton(f, df, x0)` that takes Newton's steps from `x0`, using the function `f` and its derivative `df`, until two guesses in a row differ by less than `1e-12`, and returns the last guess. If that has not happened after 50 steps, it stops and returns the guess it has. Then print the root of $x^2 - 2$ found from 1, rounded to 10 decimal places.",
    question: {
      kind: "code",
      fileName: "newton.py",
      starterCode: `def newton(f, df, x0):
    return x0
`,
      tests: `import math


def test_roots():
    expect_close(newton(lambda x: x ** 3 - 10, lambda x: 3 * x * x, 2), 10 ** (1 / 3), 1e-12)
    expect_close(newton(lambda x: math.cos(x) - x, lambda x: -math.sin(x) - 1, 1), 0.7390851332151607, 1e-12)
    expect_close(newton(lambda x: x - 5, lambda x: 1, 0), 5, 1e-12)


def test_gives_up_on_a_cycle():
    x = newton(lambda x: x ** 3 - 2 * x + 2, lambda x: 3 * x * x - 2, 0)
    expect_equal(x in (0, 1), True, f"returned {x}")


def test_program():
    expect_equal(output(), "1.4142135624\\n")
`,
    },
    solution: `def newton(f, df, x0):
    guess = x0
    for _ in range(50):
        better = guess - f(guess) / df(guess)
        if abs(better - guess) < 1e-12:
            return better
        guess = better
    return guess


print(round(newton(lambda x: x * x - 2, lambda x: 2 * x, 1), 10))
`,
    hints: [
      "Each step replaces the guess by guess − f(guess) / df(guess).",
      "Use a for loop of 50 steps, and return early when the change is tiny.",
    ],
  }),
];
