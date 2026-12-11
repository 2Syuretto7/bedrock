import "server-only";
import { bendPython as bend, FRACTION as F, MATH, slopePython as slope } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python for the x where a cubic's second derivative, a straight line, is 0, from its values at 0 and 1. */
const bendRoot = (f: string) =>
  `(lambda f: (lambda b0, b1: float(-b0 / (b1 - b0)))(${bend("f", `${F}(0)`)}, ${bend("f", `${F}(1)`)}))(${f})`;

/** The questions written for Maxima and minima, each served as written. */
export const questions = [
  // Where the slope is zero.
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
    check: "min(range(-50, 51), key=lambda x: x * x - 10 * x + 4)",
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
    check: "min(x * x - 4 * x + 7 for x in [k / 100 for k in range(-1000, 1001)])",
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
    id: "ex-global",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-test",
    prompt: "What is the least value of $f(x) = x^4 - 8x^2 + 3$ over all real $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: -13 },
    explanation:
      "f′(x) = 4x³ − 16x = 4x(x − 2)(x + 2), which is 0 at 0 and ±2. f(0) = 3 and f(±2) = 16 − 32 + 3 = −13. As the x⁴ term makes f grow without bound either way, the least of these, −13, is the least value of all.",
    hints: [
      "Factorise f′(x) to find all three critical points.",
      "Which of their values is smallest, and can f go lower far out?",
    ],
    check: "min((lambda x: x ** 4 - 8 * x ** 2 + 3)(k / 100) for k in range(-1000, 1001))",
  }),
  written({
    id: "ex-corner",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ex-test",
    prompt: "What is the least value of $f(x) = |x - 1| + |x - 5| + |x - 6|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Away from 1, 5 and 6, f′ is the number of terms with x past their corner, less the number not yet past it: −3 left of 1, −1 from 1 to 5, 1 from 5 to 6 and 3 beyond. It changes from negative to positive at 5, a critical point where f has no derivative, so the least value is f(5) = 4 + 0 + 1 = 5.",
    hints: [
      "Work out the slope of f on each piece between the corners.",
      "Where does the slope change from negative to positive?",
    ],
    check: "min(abs(x - 1) + abs(x - 5) + abs(x - 6) for x in [k / 100 for k in range(-1000, 1001)])",
  }),
  written({
    id: "ex-hump",
    concept: "calc.extrema",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-test",
    prompt: "At what $x$ does $f(x) = x^2 e^{-x}$ have its local maximum?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "By the product rule f′(x) = 2xe^(−x) − x²e^(−x) = x(2 − x)e^(−x), which is 0 at 0 and 2. Since e^(−x) > 0, f′ has the sign of x(2 − x): negative, then positive from 0 to 2, then negative. So 0 is a local minimum and 2 the local maximum.",
    hints: [
      "Differentiate with the product rule, and take out the common factor.",
      "The exponential is never 0 or negative.",
    ],
    check: `max((k / 1000 for k in range(500, 5000)), key=lambda x: x * x * ${MATH}.exp(-x))`,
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
    check: "max((lambda x: x ** 3 - 12 * x)(k / 100) for k in range(-300, 301))",
  }),

  // The way a graph bends.
  written({
    id: "cv-inflection",
    concept: "calc.convexity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cv-convex",
    prompt: "At what $x$ does $f(x) = x^3 - 6x^2 + 4x - 1$ have a point of inflection?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "-2", "6"],
    explanation:
      "f′′(x) = 6x − 12, which changes sign at x = 2: the graph bends down to the left of it and up to the right.",
    hints: ["Differentiate twice.", "Where does f′′ change sign?"],
    check: bendRoot("lambda x: x ** 3 - 6 * x ** 2 + 4 * x - 1"),
  }),
  written({
    id: "cv-concave-down",
    concept: "calc.convexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cv-convex",
    prompt: "$f(x) = x^3 + 3x^2 - 5$ is concave down exactly for $x < a$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["-2", "0", "1"],
    explanation:
      "f′′(x) = 6x + 6, negative exactly for x < −1. The critical points, 0 and −2, are where f′ is 0, not f′′.",
    hints: ["Concave down means f′′ < 0.", "Differentiate twice, not once."],
    check: bendRoot("lambda x: x ** 3 + 3 * x ** 2 - 5"),
  }),
  written({
    id: "cv-count",
    concept: "calc.convexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cv-convex",
    prompt: "How many points of inflection does $f(x) = x^4 - 6x^2 + 1$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "f′′(x) = 12x² − 12 = 12(x − 1)(x + 1), which changes sign at −1 and at 1: two points of inflection. The three critical points, 0 and ±√3, are another matter.",
    hints: ["Find f′′ and where it is 0.", "Does it change sign at each?"],
    check: `(lambda f: sum(1 for k in range(-60, 60) if ${bend("f", `${F}(2 * k + 1, 20)`)} * ${bend("f", `${F}(2 * k + 3, 20)`)} < 0))(lambda x: x ** 4 - 6 * x ** 2 + 1)`,
  }),
  written({
    id: "cv-exp",
    concept: "calc.convexity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cv-convex",
    prompt: "Is $f(x) = e^{-x}$ convex, concave or neither on the whole real line?",
    question: { kind: "word" },
    key: { kind: "word", expected: "convex", accept: ["concave up", "convex everywhere", "convex on the whole line"] },
    wrong: ["concave", "neither", "linear"],
    explanation:
      "f′(x) = −e^(−x) and f′′(x) = e^(−x), which is positive everywhere: f is convex. It falls, but more and more slowly, so it bends upwards.",
    hints: ["Differentiate twice by the chain rule.", "What is the sign of an exponential?"],
  }),
  written({
    id: "cv-chord",
    concept: "calc.convexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cv-convex",
    prompt: "$f$ is convex on $[2, 6]$, with $f(2) = 1$ and $f(6) = 9$. What is the largest value $f(3)$ can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "9", "1"],
    explanation:
      "The graph lies on or below the chord from (2, 1) to (6, 9), whose slope is 2. At 3 the chord is at 1 + 2 × 1 = 3, and the straight line itself, which is convex, reaches it.",
    hints: ["Where does a convex graph lie compared with its chords?", "Work out the chord's height at 3."],
    check: `float((lambda t: (1 - t) * 1 + t * 9)(${F}(3 - 2, 6 - 2)))`,
  }),
  written({
    id: "cv-log-bound",
    concept: "calc.convexity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cv-convex",
    prompt:
      "$\\ln x$ is concave on $(0, \\infty)$, so its graph lies on or below each of its tangents. Taking $\\ln 4 = 1.386$, what upper bound for $\\ln 5$ does the tangent at $x = 4$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.636 },
    explanation:
      "The tangent at 4 is y = ln 4 + (x − 4)/4, since the slope of ln x is 1/x. At 5 it gives 1.386 + 0.25 = 1.636, and ln 5 = 1.609… lies below it.",
    hints: ["Write the tangent at 4: its slope is the derivative of ln x there.", "Put x = 5 into the tangent."],
    check: `1.386 + ${slope(`${MATH}.log`, "4")} * (5 - 4)`,
  }),
  written({
    id: "cv-find-p",
    concept: "calc.convexity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cv-convex",
    prompt: "$f(x) = x^3 + px^2 + 5x$ has a point of inflection at $x = 2$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    explanation: "f′′(x) = 6x + 2p, which is 0 at x = −p/3 and changes sign there. So −p/3 = 2 and p = −6.",
    hints: ["Find f′′(x) in terms of p.", "It must be 0 at x = 2."],
    check: `(lambda b: float(-b(0) / (b(1) - b(0))))(lambda p: ${bend("lambda x: x ** 3 + p * x ** 2 + 5 * x", `${F}(2)`)})`,
  }),
  written({
    id: "cv-convex-k",
    concept: "calc.convexity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "cv-convex",
    prompt: "$f(x) = x^4 + kx^3 + 6x^2$ is convex on the whole real line exactly when $-m \\le k \\le m$. What is $m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "f′′(x) = 12x² + 6kx + 12, a quadratic that is never negative exactly when its discriminant is at most 0: 36k² − 576 ≤ 0, so k² ≤ 16 and −4 ≤ k ≤ 4.",
    hints: [
      "Convex everywhere means f′′(x) ≥ 0 for every x.",
      "When is a quadratic never negative? Think of its discriminant.",
    ],
    check: `float(max(${F}(k, 4) for k in range(0, 40) if all(${bend(`lambda x: x ** 4 + ${F}(k, 4) * x ** 3 + 6 * x ** 2`, `${F}(j, 8)`)} >= 0 for j in range(-40, 41))))`,
  }),
  written({
    id: "cv-tangent-gap",
    concept: "calc.convexity",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "cv-convex",
    prompt: "$f(x) = x^2$ lies above its tangent at $x = 1$. How far above the tangent is the graph at $x = 4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "The tangent at 1 is y = 1 + 2(x − 1) = 2x − 1, which is 7 at x = 4, while f(4) = 16. The gap is 16 − 7 = 9, which is (4 − 1)².",
    hints: ["Write the tangent at 1.", "Subtract its height at 4 from f(4)."],
    check: `(lambda f: f(4) - f(1) - ${slope("f", "1")} * (4 - 1))(lambda x: x * x)`,
  }),

  // Optimisation.
  written({
    id: "op-perimeter",
    concept: "calc.optimisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "op-optimise",
    prompt: "A rectangle has area 36 cm². What is the least perimeter it can have, in cm?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["12", "36", "26"],
    explanation:
      "With one side x, the other is 36/x and the perimeter is P(x) = 2x + 72/x. P′(x) = 2 − 72/x² is 0 at x = 6, negative before and positive after: the 6 by 6 square, with perimeter 24.",
    hints: ["Write the other side in terms of x.", "Minimise the perimeter as a function of x."],
    check: "min(2 * (x + 36 / x) for x in [k / 100 for k in range(1, 5001)])",
  }),
  written({
    id: "op-reciprocal",
    concept: "calc.optimisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "op-optimise",
    prompt: "What is the least value of $x + \\dfrac{9}{x}$ for $x > 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "10", "9"],
    explanation:
      "The derivative 1 − 9/x² is 0 at x = 3, negative before and positive after, so the least value is 3 + 3 = 6.",
    hints: ["Differentiate: 9/x is 9x⁻¹.", "Put the critical point back into the function."],
    check: "min(x + 9 / x for x in [k / 100 for k in range(1, 2001)])",
  }),
  written({
    id: "op-price",
    concept: "calc.optimisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "op-optimise",
    prompt:
      "A stall sells $100 - 2p$ cups of tea a day when a cup costs $p$ rupees. What price, in rupees, brings in the most money?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["50", "1250", "100"],
    explanation:
      "The takings are R(p) = p(100 − 2p) = 100p − 2p². R′(p) = 100 − 4p is 0 at p = 25, and R′′ = −4 < 0, so 25 rupees, which brings in 1250.",
    hints: ["Takings are price times the number sold.", "Set the derivative of the takings to 0."],
    check: "max(range(0, 51), key=lambda p: p * (100 - 2 * p))",
  }),
  written({
    id: "op-wire",
    concept: "calc.optimisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "op-optimise",
    prompt: "A 20 cm wire is bent into a rectangle. What is the largest area it can enclose, in cm²?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["100", "20", "24"],
    explanation:
      "Two sides x and 10 − x use the 20 cm, enclosing A(x) = x(10 − x). A′(x) = 10 − 2x is 0 at x = 5, a maximum as A′′ = −2: the 5 by 5 square, area 25.",
    hints: ["Two neighbouring sides add up to half the wire.", "Maximise the area as a function of one side."],
    check: "max(x * (10 - x) for x in [k / 100 for k in range(0, 1001)])",
  }),
  written({
    id: "op-fit-slope",
    concept: "calc.optimisation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "op-optimise",
    prompt:
      "Fit $y = ax$ to the points $(1, 2)$ and $(2, 5)$ by least squares. Which $a$ makes $(2 - a)^2 + (5 - 2a)^2$ as small as possible?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.4 },
    wrong: ["2.5", "2", "3"],
    explanation:
      "The derivative is −2(2 − a) − 4(5 − 2a) = 10a − 24, which is 0 at a = 2.4, and the second derivative, 10, is positive. Neither point's own slope, 2 or 2.5, is best for both.",
    hints: [
      "Differentiate each square by the chain rule, minding the inner factor.",
      "Set the sum to 0 and solve for a.",
    ],
    check: "min((k / 1000 for k in range(0, 5001)), key=lambda a: (2 - a) ** 2 + (5 - 2 * a) ** 2)",
  }),
  written({
    id: "ex-fence",
    concept: "calc.optimisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "op-optimise",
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
    check: "max(x * (60 - 2 * x) for x in [k / 100 for k in range(0, 3001)])",
  }),
  written({
    id: "ex-least-squares",
    concept: "calc.optimisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "op-optimise",
    prompt: "Which number $c$ makes $(c - 2)^2 + (c - 3)^2 + (c - 7)^2$ as small as possible?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The derivative is 2(c − 2) + 2(c − 3) + 2(c − 7) = 6c − 24, which is 0 at c = 4, and the second derivative, 6, is positive. The answer is the mean of 2, 3 and 7: the mean is the number closest to a list in squared distance.",
    hints: ["Differentiate each square by the chain rule.", "Set the sum of the derivatives to 0."],
    check: "min((k / 100 for k in range(0, 1001)), key=lambda c: (c - 2) ** 2 + (c - 3) ** 2 + (c - 7) ** 2)",
  }),
  written({
    id: "ex-distance",
    concept: "calc.optimisation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "op-optimise",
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
    check: "min((x - 5) ** 2 + (2 * x) ** 2 for x in [k / 1000 for k in range(-5000, 5001)])",
  }),
  written({
    id: "op-box",
    concept: "calc.optimisation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "op-optimise",
    prompt:
      "Squares of side $x$ cm are cut from the corners of a square of card 12 cm across, and the sides are folded up into an open box. What is the largest volume the box can have, in cm³?",
    question: { kind: "number" },
    key: { kind: "number", value: 128 },
    explanation:
      "The base is 12 − 2x across and the box x high, so V(x) = x(12 − 2x)² for 0 ≤ x ≤ 6. V′(x) = (12 − 2x)² − 4x(12 − 2x) = (12 − 2x)(12 − 6x), which is 0 at x = 2 inside the range. V is 0 at both ends, so the greatest value is V(2) = 2 × 8² = 128.",
    hints: [
      "Write the volume as a function of x, and say which x make sense.",
      "Differentiate with the product and chain rules, and factorise.",
    ],
    check: "max(x * (12 - 2 * x) ** 2 for x in [k / 100 for k in range(0, 601)])",
  }),

  // Proofs.
  written({
    id: "cv-prove",
    concept: "calc.convexity",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-prove",
    ...proof(
      "Suppose $f''(x) > 0$ for every real $x$. Prove that $f$ has at most one point where $f'$ is 0, and that if $f'(c) = 0$, then $f(c)$ is the least value of $f$ on the whole real line.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Applies the theorem on rising and falling to f′ itself: its derivative f′′ is positive, so f′ is strictly increasing on the whole line.",
            concepts: ["calc.monotonic", "calc.higher-derivatives"],
          },
          {
            criterion: "justified",
            guide:
              "Shows f′ is 0 at most once: if f′(c) = f′(d) = 0 with c < d, strict increase gives f′(c) < f′(d), which is impossible.",
            concepts: ["calc.monotonic"],
          },
          {
            criterion: "cases",
            guide:
              "For the least value, treats both sides of c: f′ < 0 for x < c, so f decreases on (−∞, c], and f′ > 0 for x > c, so f increases on [c, ∞). The second derivative test alone shows only a local minimum and scores 0.",
            concepts: ["calc.extrema", "calc.convexity"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes f(x) ≥ f(c) for every real x: a global minimum, not only a local one.",
          },
        ],
        solution: [
          "Since $(f')' = f'' > 0$ everywhere, $f'$ is strictly increasing on the real line.",
          "If $f'(c) = f'(d) = 0$ with $c < d$, then $f'(c) < f'(d)$, which is impossible; so $f'$ is 0 at most once.",
          "Suppose $f'(c) = 0$. For $x < c$, $f'(x) < f'(c) = 0$, so $f$ is decreasing on $(-\\infty, c]$ and $f(x) \\ge f(c)$ there.",
          "For $x > c$, $f'(x) > 0$, so $f$ is increasing on $[c, \\infty)$ and $f(x) \\ge f(c)$ there too.",
          "So $f(x) \\ge f(c)$ for every real $x$: $f(c)$ is the least value of $f$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f′′ > 0, so f′ is strictly increasing.",
              "So f′ can be 0 at most once: two zeros c < d would need f′(c) < f′(d).",
              "If f′(c) = 0, then f′ < 0 to the left of c and f′ > 0 to the right.",
              "So f decreases up to c and increases after it, and f(x) ≥ f(c) for all x.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "second derivative test only",
            answer: [
              "f′′ > 0 so f′ is increasing, and f′ = 0 at most once.",
              "At c, f′(c) = 0 and f′′(c) > 0, so c is a minimum by the second derivative test.",
              "So f(c) is the least value of f.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "one side only",
            answer: [
              "As f′′ > 0, f′ is increasing, so it can only cross 0 once.",
              "For x > c, f′(x) > f′(c) = 0, so f increases from c and f(x) ≥ f(c).",
              "So f(c) is the least value.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "by the tangent",
            answer: [
              "f′′ > 0 makes f′ strictly increasing, so two different zeros of f′ are impossible.",
              "With f′′ ≥ 0 the graph lies above every tangent, so f(x) ≥ f(c) + f′(c)(x − c) = f(c) for all x.",
              "So f(c) is the least value of f.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "What does f′′ > 0 say about f′, by the theorem on rising and falling?",
          "For the least value, look at the sign of f′ on each side of c.",
        ],
      },
    ),
  }),
  written({
    id: "op-prove",
    concept: "calc.optimisation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-prove",
    ...proof("Prove that of all rectangles with perimeter $P$, the square has the largest area.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Names one side x, writes the other as P/2 − x and the area as one function, A(x) = x(P/2 − x), saying which x are allowed: 0 < x < P/2, or 0 ≤ x ≤ P/2 counting flat rectangles.",
          concepts: ["calc.optimisation"],
        },
        {
          criterion: "justified",
          guide:
            "Shows x = P/4 gives the greatest area of all, not just a critical point: A′(x) = P/2 − 2x is positive before P/4 and negative after, or A′′ = −2 < 0 with one critical point, or A(x) = P²/16 − (x − P/4)² ≤ P²/16. Finding A′ = 0 and stopping scores 0.",
          concepts: ["calc.extrema", "calc.convexity"],
        },
        {
          criterion: "conclusion",
          guide:
            "Concludes that the other side is then P/2 − P/4 = P/4 as well, so the best rectangle is the square, with area P²/16.",
        },
      ],
      solution: [
        "Let one side be $x$; the other is $\\frac{P}{2} - x$, with $0 < x < \\frac{P}{2}$.",
        "The area is $A(x) = x\\left(\\frac{P}{2} - x\\right) = \\frac{P}{2}x - x^2$, so $A'(x) = \\frac{P}{2} - 2x$.",
        "$A'(x) > 0$ for $x < \\frac{P}{4}$ and $A'(x) < 0$ for $x > \\frac{P}{4}$, so $A$ rises to $\\frac{P}{4}$ and falls after it: $A(x) \\le A\\left(\\frac{P}{4}\\right)$ for every allowed $x$.",
        "At $x = \\frac{P}{4}$ the other side is $\\frac{P}{2} - \\frac{P}{4} = \\frac{P}{4}$: the rectangle is a square, with area $\\frac{P^2}{16}$.",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Sides x and P/2 − x, for 0 < x < P/2, give area A(x) = x(P/2 − x).",
            "A′(x) = P/2 − 2x, positive for x < P/4 and negative after, so the greatest area is at x = P/4.",
            "Then both sides are P/4: a square.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "critical point only",
          answer: [
            "A(x) = x(P/2 − x), so A′(x) = P/2 − 2x.",
            "A′(x) = 0 at x = P/4, so that is the maximum.",
            "The other side is P/4, so it is a square.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "unjustified-step",
        },
        {
          label: "examples",
          answer: [
            "With P = 20, a 5 by 5 square has area 25, a 4 by 6 rectangle 24 and a 3 by 7 rectangle 21.",
            "The square is always largest.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "completing the square",
          answer: [
            "One side x, the other P/2 − x, so the area is x(P/2 − x) = P²/16 − (x − P/4)².",
            "A square is never negative, so the area is at most P²/16, with equality only at x = P/4.",
            "Then the other side is P/4 too, so the square is best.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
      ],
      hints: [
        "Call one side x. What is the other, and what is the area?",
        "Show the critical point gives the greatest area of all, not only that the slope is 0 there.",
      ],
    }),
  }),
];
