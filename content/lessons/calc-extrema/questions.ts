import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Maxima, minima and gradient descent, each served as written. */
export const questions = [
  // Maxima and minima.
  written({
    id: "ex-critical",
    concept: "calc.extrema",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-critical",
    prompt: "At what $x$ is the derivative of $f(x) = x^2 - 10x + 4$ equal to 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "-5", "4"],
    explanation: "f′(x) = 2x − 10, which is 0 when x = 5. That is the parabola's lowest point.",
    hints: ["Differentiate term by term.", "Set 2x − 10 equal to 0."],
    check: "10 / 2",
  }),
  written({
    id: "ex-value",
    concept: "calc.extrema",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ex-critical",
    prompt: "What is the least value of $f(x) = x^2 - 4x + 7$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "7", "-3"],
    explanation:
      "f′(x) = 2x − 4 is 0 at x = 2, and as the parabola opens upwards that is its lowest point. The least value is f(2) = 4 − 8 + 7 = 3; 2 is where it happens, not the value.",
    hints: ["Find where f′(x) = 0 first.", "Then put that x back into f."],
    check: "(lambda x: x * x - 4 * x + 7)(2)",
  }),
  written({
    id: "ex-second",
    concept: "calc.extrema",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ex-test",
    prompt:
      "$f(x) = x^3 - 6x^2 + 5$ has $f'(4) = 0$. Is $x = 4$ a local maximum or a local minimum of $f$, or neither?",
    question: { kind: "word" },
    key: { kind: "word", expected: "minimum", accept: ["local minimum", "a local minimum", "min", "local min"] },
    wrong: ["maximum", "neither", "inflection"],
    explanation:
      "f′′(x) = 6x − 12, so f′′(4) = 12, which is positive: the curve bends upwards at 4, and a point where the slope is 0 on a curve bending upwards is a local minimum.",
    hints: ["Work out the second derivative.", "What does its sign at 4 say about how the curve bends?"],
  }),
  written({
    id: "ex-cubic-zero",
    concept: "calc.extrema",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ex-critical",
    prompt: "$f(x) = x^3$ has $f'(0) = 0$. Is $x = 0$ a local maximum or a local minimum of $f$, or neither?",
    question: { kind: "word" },
    key: { kind: "word", expected: "neither", accept: ["neither of them", "neither one"] },
    wrong: ["minimum", "maximum", "both"],
    explanation:
      "x³ is negative just left of 0 and positive just right of it, so 0 is neither the largest nor the smallest value nearby. Its slope is 0 there, but the curve keeps rising through it.",
    hints: ["Compare f a little left of 0 with f a little right of it.", "A zero slope is not enough."],
  }),
  written({
    id: "ex-interval",
    concept: "calc.extrema",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ex-interval",
    prompt: "What is the greatest value of $f(x) = x^3 - 12x$ on the interval $[-3, 3]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["9", "-2", "27"],
    explanation:
      "f′(x) = 3x² − 12 is 0 at x = −2 and x = 2, both inside. The candidates are f(−3) = 9, f(−2) = 16, f(2) = −16 and f(3) = −9, so the greatest is 16, at x = −2.",
    hints: ["Find the critical points inside the interval.", "Compare f at those points and at the two ends."],
    check: "max((lambda x: x ** 3 - 12 * x)(x) for x in [-3, -2, 2, 3])",
  }),
  written({
    id: "ex-fence",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ex-optimise",
    prompt:
      "A farmer has 60 m of fence for a rectangular pen against a long wall, which makes the fourth side, so the fence covers only three sides. What is the largest area, in square metres, the pen can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 450 },
    explanation:
      "With the two sides off the wall x metres long, the side along it is 60 − 2x and the area is A(x) = x(60 − 2x) = 60x − 2x². A′(x) = 60 − 4x is 0 at x = 15, and A′′ = −4 < 0, so that is the maximum: 15 × 30 = 450.",
    hints: [
      "Call the two sides that meet the wall x. How long is the third side?",
      "Write the area as a function of x and set its derivative to 0.",
    ],
    check: "(lambda x: x * (60 - 2 * x))(15)",
  }),
  written({
    id: "ex-least-squares",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-optimise",
    prompt: "Which number $c$ makes $(c - 2)^2 + (c - 3)^2 + (c - 7)^2$ as small as possible?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The derivative is 2(c − 2) + 2(c − 3) + 2(c − 7) = 6c − 24, which is 0 at c = 4, and the second derivative, 6, is positive. The answer is the mean of 2, 3 and 7: the mean is the number closest to a list in squared distance.",
    hints: ["Differentiate each square by the chain rule.", "Set the sum of the derivatives to 0."],
    check: "(2 + 3 + 7) / 3",
  }),
  written({
    id: "ex-distance",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ex-optimise",
    prompt:
      "What is the least value of the squared distance from the point $(5, 0)$ to a point $(x, 2x)$ on the line $y = 2x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "The squared distance is D(x) = (x − 5)² + (2x)² = 5x² − 10x + 25. D′(x) = 10x − 10 is 0 at x = 1, a minimum as D opens upwards. The nearest point is (1, 2), and D(1) = 16 + 4 = 20.",
    hints: [
      "Write the squared distance with Pythagoras, as a function of x.",
      "Minimising the squared distance minimises the distance too.",
    ],
    check: "(lambda x: (x - 5) ** 2 + (2 * x) ** 2)(1)",
  }),
  written({
    id: "ex-count",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ex-test",
    prompt: "How many local maxima and minima, in all, does $f(x) = x^4 - 4x^3$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "f′(x) = 4x³ − 12x² = 4x²(x − 3), which is 0 at x = 0 and x = 3. Near 0 the factor 4x² is positive and x − 3 negative on both sides, so f′ does not change sign there: no extremum. At 3, f′ goes from negative to positive, a minimum. So one.",
    hints: ["Factorise f′(x) and find where it is 0.", "At each, does f′ change sign?"],
    check:
      "sum(1 for c in [0, 3] if (4 * (c - 0.01) ** 3 - 12 * (c - 0.01) ** 2) * (4 * (c + 0.01) ** 3 - 12 * (c + 0.01) ** 2) < 0)",
  }),
  written({
    id: "ex-write-turning",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-test",
    prompt:
      "Define `turning_points(a, b, c, d)` for the cubic $f(x) = ax^3 + bx^2 + cx + d$ with $a \\ne 0$. It returns a list of its local maxima and minima, in order of $x$, each a tuple of $x$ as a float and `\"max\"` or `\"min\"`. Find them where $f'(x) = 3ax^2 + 2bx + c$ is 0, and tell them apart by the sign of $f''(x)$; when $f'$ has fewer than two roots, the cubic has none. Then print `turning_points(2, -3, -12, 5)`.",
    question: {
      kind: "code",
      fileName: "turning.py",
      starterCode: `def turning_points(a, b, c, d):
    return []
`,
      tests: `def same(got, want):
    expect_equal([kind for _, kind in got], [kind for _, kind in want])
    for (x, _), (y, _) in zip(got, want):
        expect_close(x, y)


def test_examples():
    same(turning_points(1, 0, -12, 0), [(-2.0, "max"), (2.0, "min")])
    same(turning_points(1, -3, 0, 0), [(0.0, "max"), (2.0, "min")])


def test_upside_down():
    same(turning_points(-1, 0, 3, 0), [(-1.0, "min"), (1.0, "max")])


def test_none():
    expect_equal(turning_points(1, 0, 0, 0), [])
    expect_equal(turning_points(1, 0, 3, 0), [])


def test_not_whole():
    same(turning_points(3, 0, -1, 7), [(-1 / 3, "max"), (1 / 3, "min")])


def test_program():
    expect_equal(output(), "[(-1.0, 'max'), (2.0, 'min')]\\n")
`,
    },
    solution: `import math


def turning_points(a, b, c, d):
    disc = (2 * b) ** 2 - 4 * (3 * a) * c
    if disc <= 0:
        return []
    root = math.sqrt(disc)
    xs = sorted([(-2 * b - root) / (6 * a), (-2 * b + root) / (6 * a)])
    return [(x, "min" if 6 * a * x + 2 * b > 0 else "max") for x in xs]


print(turning_points(2, -3, -12, 5))
`,
    hints: [
      "f′ is a quadratic: use the quadratic formula, and look at its discriminant first.",
      "f′′(x) = 6ax + 2b: positive at a minimum, negative at a maximum.",
    ],
  }),

  // Gradient descent.
  written({
    id: "gd-step-one",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "gd-step",
    prompt: "Gradient descent on $f(x) = x^2$ starts at $x_0 = 5$ with learning rate $\\eta = 0.1$. What is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["4.9", "6", "0"],
    explanation:
      "f′(5) = 10, so x₁ = 5 − 0.1 × 10 = 4. The step is the learning rate times the slope, not the rate alone.",
    hints: ["Work out the slope at 5.", "x₁ = x₀ − η f′(x₀)."],
    check: "5 - 0.1 * 2 * 5",
  }),
  written({
    id: "gd-direction",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gd-step",
    prompt:
      "At $x = 2$ a function has slope $f'(2) = -3$. Where does one step of gradient descent with $\\eta = 0.5$ take $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    wrong: ["0.5", "-1", "5"],
    explanation:
      "x − η f′(x) = 2 − 0.5 × (−3) = 3.5. The slope is negative, so the function falls to the right, and the step goes right.",
    hints: ["Mind the two minus signs.", "Which way is downhill when the slope is negative?"],
    check: "2 - 0.5 * (-3)",
  }),
  written({
    id: "gd-factor",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gd-rate",
    prompt:
      "On $f(x) = 2x^2$, each step of gradient descent with $\\eta = 0.1$ multiplies $x$ by the same number. What is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["0.8", "0.4", "1.4"],
    explanation: "f′(x) = 4x, so a step gives x − 0.1 × 4x = (1 − 0.4)x = 0.6x.",
    hints: ["Write f′(x) first.", "x − η f′(x) = (1 − η × something)x."],
    check: "1 - 2 * 2 * 0.1",
  }),
  written({
    id: "gd-largest",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "gd-rate",
    prompt:
      "Gradient descent on $f(x) = 5x^2$ closes in on the minimum from every start exactly when $0 < \\eta < c$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.1", "0.4", "5"],
    explanation:
      "Each step multiplies x by 1 − 10η, which must lie strictly between −1 and 1. That needs 0 < 10η < 2, so η < 0.2, which is 1/a for a = 5. At 0.1 the first step lands on the minimum; past 0.2 the steps grow.",
    hints: ["What does one step multiply x by?", "That number must be between −1 and 1."],
    check: "1 / 5",
  }),
  written({
    id: "gd-one-step",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "gd-rate",
    prompt:
      "Which learning rate $\\eta$ takes gradient descent on $f(x) = 4x^2$ to the minimum in one step, from any start?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.125 },
    wrong: ["0.25", "0.5", "8"],
    explanation: "A step multiplies x by 1 − 8η, and landing on 0 at once needs that to be 0: η = 1/8 = 0.125.",
    hints: ["What does one step multiply x by?", "Make that number 0."],
    check: "1 / (2 * 4)",
  }),
  written({
    id: "gd-oscillate",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gd-rate",
    prompt: "This program takes gradient descent's steps on $f(x) = x^2$. What does it print?",
    question: {
      kind: "output",
      code: `x = 1.0
for _ in range(3):
    x = x - 0.75 * 2 * x
print(x)
`,
    },
    key: { kind: "output", expected: "-0.125" },
    explanation:
      "Each step multiplies x by 1 − 1.5 = −0.5, so x goes 1, −0.5, 0.25, −0.125: it jumps from side to side of the minimum, closing in all the same.",
    hints: ["What does each step multiply x by?", "A negative factor flips the sign each step."],
  }),
  written({
    id: "gd-steps-needed",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gd-rate",
    prompt:
      "Gradient descent on $f(x) = x^2$ with $\\eta = 0.25$ starts at $x_0 = 1$. After how many steps is $|x|$ first below $0.001$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "Each step multiplies x by 1 − 2 × 0.25 = 0.5, so after n steps x = 0.5ⁿ. 0.5⁹ ≈ 0.00195 is still too big and 0.5¹⁰ ≈ 0.000977 is below 0.001: 10 steps.",
    hints: ["Find the factor each step multiplies x by.", "Find the first power of it below 0.001."],
    check: "next(n for n in range(100) if 0.5 ** n < 0.001)",
  }),
  written({
    id: "gd-mse",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gd-step",
    prompt:
      "A model predicts $y = wx$. On one example, $x = 2$ and $y = 6$, its loss is $L(w) = (2w - 6)^2$. One step of gradient descent with $\\eta = 0.05$ starts from $w_0 = 0$. What is $w_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    explanation:
      "By the chain rule L′(w) = 2(2w − 6) × 2 = 8w − 24, so L′(0) = −24 and w₁ = 0 − 0.05 × (−24) = 1.2: a step towards w = 3, which fits the example exactly.",
    hints: ["Differentiate the square with the chain rule.", "w₁ = w₀ − η L′(w₀)."],
    check: "0 - 0.05 * (4 * (2 * 0 - 6))",
  }),
  written({
    id: "gd-stuck",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "gd-local",
    prompt:
      "Gradient descent with $\\eta = 0.1$ on $f(x) = x^3 - 3x$ starts at $x_0 = -1$. Where is $x$ after 50 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "f′(−1) = 3 − 3 = 0, so every step is x − 0.1 × 0 = x and it never moves. Yet −1 is a local maximum: gradient descent stops wherever the slope is 0, uphill or down.",
    hints: ["Work out the slope at the start.", "What does a step do when the slope is 0?"],
    check: "-1.0 - 0.1 * (3 * (-1.0) ** 2 - 3)",
  }),
  written({
    id: "gd-write-descend",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 1,
    slot: "gd-step",
    prompt:
      "Define `descend(df, x, rate, tol)` that takes gradient descent's steps `x - rate * df(x)` from `x` until the slope `df(x)` is less than `tol` in size, and returns a tuple of the last `x` and the number of steps taken. If 10,000 steps have not got there, raise `ValueError`. Then, for $f(x) = (x - 3)^2$, whose slope is $2(x - 3)$, run it from 0.0 with rate 0.1 and `tol` 1e-6, and print the `x` it returns rounded to 4 places, then the number of steps, on one line.",
    question: {
      kind: "code",
      fileName: "descend.py",
      starterCode: `def descend(df, x, rate, tol):
    return (x, 0)
`,
      tests: `def test_parabola():
    x, steps = descend(lambda x: 2 * (x - 3), 0.0, 0.1, 1e-6)
    expect_close(x, 3, 1e-6)
    expect_equal(steps, 70)


def test_already_there():
    expect_equal(descend(lambda x: 2 * x, 0.0, 0.1, 1e-6), (0.0, 0))


def test_one_step():
    expect_equal(descend(lambda x: 2 * x, 1.0, 0.5, 1e-12), (0.0, 1))


def test_two_valleys():
    x, steps = descend(lambda x: 4 * x ** 3 - 4 * x, -0.5, 0.1, 1e-9)
    expect_close(x, -1, 1e-6)


def test_runs_away():
    with expect_raises(ValueError):
        descend(lambda x: 2 * x, 1.0, 1.01, 1e-6)


def test_program():
    expect_equal(output(), "3.0 70\\n")
`,
    },
    solution: `def descend(df, x, rate, tol):
    taken = 0
    while abs(df(x)) >= tol:
        if taken == 10_000:
            raise ValueError("gradient descent did not settle")
        x = x - rate * df(x)
        taken += 1
    return (x, taken)


x, taken = descend(lambda x: 2 * (x - 3), 0.0, 0.1, 1e-6)
print(round(x, 4), taken)
`,
    hints: [
      "Loop while the slope is still too big, counting the steps.",
      "Check the count before each step, so a run that never settles stops.",
    ],
  }),
  written({
    id: "gd-prove",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 1,
    slot: "gd-prove",
    ...proof(
      "Let $a > 0$ and $\\eta > 0$. Gradient descent on $f(x) = ax^2$ takes $x_{n+1} = x_n - \\eta f'(x_n)$ from a start $x_0 \\ne 0$. Prove that $x_n \\to 0$ if and only if $\\eta < 1/a$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Turns the step into x_{n+1} = (1 − 2aη) x_n, shows x_n = (1 − 2aη)ⁿ x_0, and reduces the question to when |1 − 2aη|ⁿ tends to 0.",
            concepts: ["seq.geometric", "calc.gradient-descent"],
          },
          {
            criterion: "justified",
            guide:
              "Each step is right: f′(x) = 2ax; the closed form, by induction or by repeating the step; |r|ⁿ → 0 exactly when |r| < 1; and r = 1 − 2aη < 1 always as aη > 0, so |r| < 1 exactly when η < 1/a.",
            concepts: ["seq.limits", "calc.gradient-descent"],
          },
          {
            criterion: "cases",
            guide:
              "Proves both directions: η < 1/a gives x_n → 0, and η ≥ 1/a, where r ≤ −1, gives |x_n| ≥ |x_0| > 0 for every n, using x_0 ≠ 0.",
            concepts: ["alg.inequalities"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that x_n → 0 if and only if η < 1/a.",
          },
        ],
        solution: [
          "Since $f'(x) = 2ax$, each step gives $x_{n+1} = x_n - 2a\\eta x_n = r x_n$ with $r = 1 - 2a\\eta$.",
          "By induction $x_n = r^n x_0$: it holds for $n = 0$, and if $x_n = r^n x_0$ then $x_{n+1} = r \\cdot r^n x_0 = r^{n+1} x_0$.",
          "So $|x_n| = |r|^n |x_0|$ with $|x_0| > 0$, and $x_n \\to 0$ exactly when $|r|^n \\to 0$, which is exactly when $|r| < 1$.",
          "As $a > 0$ and $\\eta > 0$, $r < 1$ always, so $|r| < 1$ exactly when $r > -1$, that is $2a\\eta < 2$, or $\\eta < 1/a$.",
          "In particular, if $\\eta \\ge 1/a$ then $r \\le -1$, so $|x_n| \\ge |x_0| > 0$ for every $n$ and $x_n$ does not tend to 0.",
          "Hence $x_n \\to 0$ if and only if $\\eta < 1/a$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f′(x) = 2ax, so x_{n+1} = x_n − 2aηx_n = (1 − 2aη)x_n. Write r = 1 − 2aη.",
              "Then x_n = rⁿx_0, by induction: true at n = 0, and each step multiplies by r.",
              "|x_n| = |r|ⁿ|x_0| with x_0 ≠ 0, so x_n → 0 exactly when |r| < 1.",
              "Since a, η > 0, r < 1, so |r| < 1 iff r > −1 iff 2aη < 2 iff η < 1/a.",
              "If η ≥ 1/a then r ≤ −1 and |x_n| ≥ |x_0| > 0 for all n, so x_n does not tend to 0. Hence x_n → 0 iff η < 1/a.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "brief but whole",
            answer: [
              "Each step multiplies x by 1 − 2aη, since f′(x) = 2ax. So x_n = (1 − 2aη)ⁿ x_0.",
              "As x_0 ≠ 0, this geometric sequence goes to 0 exactly when its ratio is strictly between −1 and 1.",
              "1 − 2aη < 1 always, and 1 − 2aη > −1 exactly when η < 1/a. So x_n → 0 if and only if η < 1/a.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "x_{n+1} = (1 − 2aη)x_n, so x_n = (1 − 2aη)ⁿx_0.",
              "If η < 1/a then 0 < 2aη < 2, so −1 < 1 − 2aη < 1, and (1 − 2aη)ⁿ → 0.",
              "So x_n → 0 if and only if η < 1/a.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "forgets negative ratios",
            answer: [
              "x_{n+1} = x_n − η · 2ax_n = (1 − 2aη)x_n.",
              "For x_n to shrink the factor must be between 0 and 1, so 0 < 1 − 2aη < 1, which gives η < 1/(2a).",
              "So x_n → 0 if and only if η < 1/(2a).",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Work out what one step does to x on this f.",
          "x_n is then a geometric sequence. When does one tend to 0?",
        ],
      },
    ),
  }),
];
