import "server-only";
import { FRACTION as F, MATH, slopePython as slope } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Linear approximation and Newton's method, each served as written. */
export const questions = [
  // The tangent as an estimate.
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
    check: `${MATH}.sqrt(9) + ${slope(`${MATH}.sqrt`, "9")} * 0.3`,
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
    check: `float(1 + ${slope("lambda h: (1 + h) ** 10", `${F}(0)`, `${F}(1, 10 ** 4)`)} * ${F}(2, 100))`,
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
    id: "la-tangent-intercept",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "la-estimate",
    prompt: "The tangent to $f(x) = \\ln x$ at $x = 1$ is $y = mx + c$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "0", "-2"],
    explanation: "ln 1 = 0 and the slope 1/x is 1 at 1, so the tangent is y = 0 + 1 × (x − 1) = x − 1, and c = −1.",
    hints: ["Find ln 1 and the slope of ln x at 1.", "Write y = f(1) + f′(1)(x − 1) and expand."],
    check: `(lambda f: f(1) - ${slope("f", "1")} * 1)(${MATH}.log)`,
  }),
  written({
    id: "la-reciprocal",
    concept: "calc.linear-approximation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "la-estimate",
    prompt: "Use the tangent to $\\dfrac{1}{x}$ at $x = 1$ to estimate $\\dfrac{1}{1.04}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.96 },
    wrong: ["1.04", "0.98", "0.9"],
    explanation:
      "1/x is 1 at 1 and its slope −1/x² is −1 there, so 1/1.04 ≈ 1 − 0.04 = 0.96. The true value is 0.9615…: 1/x is convex, so the tangent falls short.",
    hints: ["What are the value and the slope of 1/x at 1?", "Add the slope times the step 0.04."],
    check: `1 + ${slope("lambda x: 1 / x", "1")} * 0.04`,
  }),
  written({
    id: "la-cube-volume",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "la-estimate",
    prompt:
      "A cube's side is measured as 10 cm, give or take 0.05 cm. Using the derivative of the volume, about how far out can the volume be, in cm³?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "V(s) = s³ has V′(10) = 3 × 10² = 300, so a change of 0.05 in the side changes the volume by about 300 × 0.05 = 15 cm³.",
    hints: [
      "Differentiate the volume with respect to the side.",
      "Multiply the derivative at 10 by the possible error in the side.",
    ],
    check: `${slope("lambda s: s ** 3", "10")} * 0.05`,
  }),
  written({
    id: "la-sphere",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "la-estimate",
    prompt:
      "A sphere's radius grows by 1 per cent. Using linear approximation, by about what percentage does its volume grow?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "V = (4/3)πr³, so dV ≈ 4πr² dr, and dV/V ≈ 3 dr/r. A 1 per cent change in r gives about a 3 per cent change in V: a power multiplies percentage changes by its exponent.",
    hints: ["Divide the change in V by V itself.", "The constant 4π/3 cancels."],
    check: `${slope("lambda r: r ** 3", "1")} * 0.01 * 100`,
  }),
  written({
    id: "la-second-order",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "la-estimate",
    prompt:
      "The tangent to $\\sqrt{x}$ at 25 estimates $\\sqrt{26} \\approx 5.1$. The error is close to $\\frac{1}{2} f''(25) h^2$. With $f''(25) = -\\frac{1}{500}$ and $h = 1$, what does that predict for the true value minus the estimate?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.001 },
    explanation:
      "½ × (−1/500) × 1² = −0.001. The true √26 is 5.09902, which is 5.1 − 0.00098: the prediction is close, and its sign says the tangent is too large, as it is for a concave function.",
    hints: ["Put f′′(25) and h into ½ f′′ h².", "A negative error means the estimate is too large."],
    check: `0.5 * (lambda f, x, h: (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2)(${MATH}.sqrt, 25, 1e-2) * 1 ** 2`,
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
    id: "la-write-best",
    concept: "calc.linear-approximation",
    mode: "reasoning",
    difficulty: 1,
    slot: "la-float",
    prompt:
      "Define `best_step(f, df, a)`, which tries $h = 10^{-k}$ for each whole number $k$ from 1 to 15 in the forward difference $\\frac{f(a + h) - f(a)}{h}$, and returns the $k$ whose estimate is closest to the true derivative `df(a)`; on a tie, the smallest such $k$. Then print `best_step(math.sin, math.cos, 1)`.",
    question: {
      kind: "code",
      fileName: "best_step.py",
      starterCode: `import math


def best_step(f, df, a):
    return 1
`,
      tests: `import math


def test_examples():
    expect_equal(best_step(math.sin, math.cos, 1), 8)
    expect_equal(best_step(math.exp, math.exp, 0), 8)
    expect_equal(best_step(lambda x: x ** 3, lambda x: 3 * x * x, 1), 8)


def test_not_always_eight():
    expect_equal(best_step(math.log, lambda x: 1 / x, 5), 7)


def test_whole_number():
    expect_equal(type(best_step(math.sin, math.cos, 1)), int)


def test_program():
    expect_equal(output(), "8\\n")
`,
    },
    solution: `import math


def best_step(f, df, a):
    exact = df(a)
    best, best_error = 1, None
    for k in range(1, 16):
        h = 10 ** -k
        error = abs((f(a + h) - f(a)) / h - exact)
        if best_error is None or error < best_error:
            best, best_error = k, error
    return best


print(best_step(math.sin, math.cos, 1))
`,
    hints: [
      "Loop k from 1 to 15, working out h = 10 ** -k and the estimate's distance from df(a).",
      "Keep the k with the smallest distance so far; a strict < keeps the first on a tie.",
    ],
  }),

  // Newton's method.
  written({
    id: "la-newton-step",
    concept: "calc.newton",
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
    check: `(lambda f: 2 - f(2) / ${slope("f", "2")})(lambda x: x * x - 5)`,
  }),
  written({
    id: "la-digits",
    concept: "calc.newton",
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
    check: `round(-${MATH}.log10((1e-3) ** 4))`,
  }),
  written({
    id: "nw-average",
    concept: "calc.newton",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "la-newton",
    prompt: "Newton's method for $f(x) = x^2 - 20$ starts at $x_0 = 4$. What is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.5 },
    wrong: ["5", "4.25", "9"],
    explanation: "Newton's step for x² − a averages x and a/x: (4 + 20/4)/2 = (4 + 5)/2 = 4.5. √20 is 4.472.",
    hints: ["Work out f(4) and f′(4), or average 4 with 20/4.", "x₁ = x₀ − f(x₀)/f′(x₀)."],
    check: `(lambda f: 4 - f(4) / ${slope("f", "4")})(lambda x: x * x - 20)`,
  }),
  written({
    id: "nw-line",
    concept: "calc.newton",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "la-newton",
    prompt:
      "Newton's method is used on $f(x) = 3x - 7$, from any start. After how many steps is the guess exactly the root?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "3"],
    explanation:
      "The tangent to a straight line is the line itself, so the first step lands where it meets the axis, at 7/3, wherever it starts.",
    hints: ["What is the tangent to a straight line?", "Where does that tangent meet the axis?"],
    check: `next(n for n in range(1, 10) if abs(3 * __import__('functools').reduce(lambda x, _: x - (3 * x - 7) / 3, range(n), ${F}(5)) - 7) == 0)`,
  }),
  written({
    id: "nw-exact-step",
    concept: "calc.newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "la-newton",
    prompt: "Newton's method for $f(x) = x^2 - 10$ starts at $x_0 = 3$. What is $x_1$, as an exact fraction?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{19}{6}" },
    wrong: ["\\frac{17}{6}", "\\frac{10}{3}", "\\frac{19}{3}"],
    explanation: "f(3) = −1 and f′(3) = 6, so x₁ = 3 − (−1)/6 = 3 + 1/6 = 19/6.",
    hints: ["Work out f(3) and f′(3).", "Subtracting a negative adds."],
    check: `(lambda f, x: x - f(x) / ${slope("f", "x", `${F}(1, 1000)`)})(lambda x: x * x - 10, ${F}(3))`,
  }),
  written({
    id: "la-two-steps",
    concept: "calc.newton",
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
    check: `__import__('functools').reduce(lambda x, _: x - (x * x - 2) / (2 * x), range(2), ${F}(1))`,
  }),
  written({
    id: "la-cycle",
    concept: "calc.newton",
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
    id: "nw-reciprocal",
    concept: "calc.newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "la-newton",
    prompt:
      "Newton's method for $f(x) = \\frac{1}{x} - 7$ finds $\\frac{1}{7}$ without dividing: its step simplifies to $x_{n+1} = x_n(2 - 7x_n)$. From $x_0 = 0.1$, what is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.13 },
    explanation:
      "f′(x) = −1/x², so x − f(x)/f′(x) = x + x²(1/x − 7) = 2x − 7x² = x(2 − 7x). From 0.1: 0.1 × (2 − 0.7) = 0.13, closer to 1/7 = 0.142857….",
    hints: ["Put 0.1 into the simplified step.", "2 − 7 × 0.1 first."],
    check: `float((lambda f, x: x - f(x) / ${slope("f", "x", `${F}(1, 10 ** 6)`)})(lambda x: 1 / x - 7, ${F}(1, 10)))`,
  }),
  written({
    id: "nw-double-root",
    concept: "calc.newton",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "la-newton",
    prompt: "Newton's method for $f(x) = x^2$, whose root 0 is a double root, starts at $x_0 = 1$. What is $x_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0009765625 },
    explanation:
      "The step is x − x²/(2x) = x/2, so each step only halves the error: x₁₀ = 1/2¹⁰ = 1/1024 = 0.0009765625. At a double root f′ is 0 too, and the squaring of the error is lost.",
    hints: ["Simplify one step of Newton's method for x².", "What does each step do to x?"],
    check: "__import__('functools').reduce(lambda x, _: x - x * x / (2 * x), range(10), 1.0)",
  }),
  written({
    id: "la-write-newton",
    concept: "calc.newton",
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

  // Proof.
  written({
    id: "nw-prove",
    concept: "calc.newton",
    mode: "reasoning",
    difficulty: 1,
    slot: "la-prove",
    ...proof(
      "Let $a > 0$, and take Newton's steps for $f(x) = x^2 - a$ from any $x_0 > 0$. Prove that $x_n \\ge \\sqrt{a}$ for every $n \\ge 1$, and that $x_{n+1} \\le x_n$ for every $n \\ge 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Writes the step as x_{n+1} = (x_n² + a)/(2x_n), and studies x_{n+1} − √a and x_{n+1} − x_n.",
            concepts: ["calc.newton"],
          },
          {
            criterion: "justified",
            guide:
              "Shows x_{n+1} − √a = (x_n − √a)²/(2x_n) ≥ 0, with the reason the denominator is positive: every x_n > 0, by induction from x₀ > 0.",
            concepts: ["calc.newton", "dm.induction"],
          },
          {
            criterion: "cases",
            guide:
              "Handles a start below √a: the bound holds from x₁ on, whatever x₀ is, and the decrease is shown only for n ≥ 1, where x_n² ≥ a makes x_{n+1} − x_n = (a − x_n²)/(2x_n) ≤ 0. Claiming x₁ ≤ x₀ for every start scores 0.",
            concepts: ["calc.newton"],
          },
          {
            criterion: "conclusion",
            guide: "States both results: x_n ≥ √a and x_{n+1} ≤ x_n for every n ≥ 1.",
          },
        ],
        solution: [
          "Newton's step is $x_{n+1} = x_n - \\frac{x_n^2 - a}{2x_n} = \\frac{x_n^2 + a}{2x_n}$.",
          "Every $x_n$ is positive: $x_0 > 0$, and if $x_n > 0$ then $x_{n+1} = \\frac{x_n^2 + a}{2x_n} > 0$.",
          "For every $n \\ge 0$, $x_{n+1} - \\sqrt{a} = \\frac{x_n^2 - 2\\sqrt{a}\\,x_n + a}{2x_n} = \\frac{(x_n - \\sqrt{a})^2}{2x_n} \\ge 0$, so $x_n \\ge \\sqrt{a}$ for every $n \\ge 1$.",
          "For $n \\ge 1$, $x_n^2 \\ge a$, so $x_{n+1} - x_n = \\frac{a - x_n^2}{2x_n} \\le 0$.",
          "So $x_n \\ge \\sqrt{a}$ and $x_{n+1} \\le x_n$ for every $n \\ge 1$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "The step is x_{n+1} = (x_n² + a)/(2x_n).",
              "x₀ > 0, and a positive x_n gives a positive x_{n+1}, so all x_n > 0.",
              "x_{n+1} − √a = (x_n − √a)²/(2x_n) ≥ 0, so x_n ≥ √a from n = 1 on.",
              "Then for n ≥ 1, x_{n+1} − x_n = (a − x_n²)/(2x_n) ≤ 0 since x_n² ≥ a.",
              "So the guesses from x₁ on are at least √a and never increase.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "positivity taken for granted",
            answer: [
              "x_{n+1} = (x_n² + a)/(2x_n), so x_{n+1} − √a = (x_n − √a)²/(2x_n), which is ≥ 0.",
              "So x_n ≥ √a for n ≥ 1, and then x_{n+1} − x_n = (a − x_n²)/(2x_n) ≤ 0.",
              "So x_n ≥ √a and the steps decrease from n = 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "every start",
            answer: [
              "x_{n+1} − x_n = (a − x_n²)/(2x_n), and x_n ≥ √a, so this is ≤ 0 for every n ≥ 0.",
              "And x_{n+1} − √a = (x_n − √a)²/(2x_n) ≥ 0.",
              "So the guesses decrease to √a from the start.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "missing-case",
          },
          {
            label: "a worked example",
            answer: [
              "With a = 2 and x₀ = 1: x₁ = 1.5, x₂ = 1.4167, x₃ = 1.41422, all above √2 = 1.41421 and falling.",
              "So it holds in general.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Simplify the step to one fraction, then subtract √a: what do you see on top?",
          "Why is every x_n positive? And why might x₁ be larger than x₀?",
        ],
      },
    ),
  }),
];
