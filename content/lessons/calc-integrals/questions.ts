import "server-only";
import { FRACTION as F, MATH, simpsonPython as simpson } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for The definite integral, each served as written. */
export const questions = [
  // Area as a limit of sums.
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
    slot: "in-sums",
    prompt: "What is $\\int_0^4 (3 - x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "4.5", "-4"],
    explanation:
      "The line is above the axis from 0 to 3, a triangle of area 3 × 3 / 2 = 4.5, and below it from 3 to 4, a triangle of area 1 × 1 / 2 = 0.5, which counts as negative: 4.5 − 0.5 = 4.",
    hints: ["Where does the line cross the axis?", "Area below the axis counts as negative."],
    check: simpson("lambda x: 3 - x", "0", "4", 8),
  }),
  written({
    id: "in-right",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "in-sums",
    prompt:
      "What is the right Riemann sum for $\\int_0^2 x^2 \\, dx$ with 2 rectangles of equal width, each as tall as the curve at its right edge?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "2.5", "3"],
    explanation:
      "Each rectangle is 1 wide, with right edges at 1 and 2, where x² is 1 and 4. The sum is (1 + 4) × 1 = 5, well above the integral, 8/3, as the curve rises.",
    hints: ["How wide is each rectangle, and where are the right edges?", "Add the heights and multiply by the width."],
    check: "sum((k + 1) ** 2 * 1 for k in range(2))",
  }),
  written({
    id: "in-triangle",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "in-sums",
    prompt: "What is $\\int_0^4 2x \\, dx$? Use the area under the line.",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["8", "32", "4"],
    explanation: "Under y = 2x from 0 to 4 is a triangle 4 wide and 8 tall: area 4 × 8 / 2 = 16.",
    hints: ["Sketch the line from 0 to 4.", "The region is a triangle: half base times height."],
    check: simpson("lambda x: 2 * x", "0", "4"),
  }),
  written({
    id: "in-semicircle",
    concept: "calc.integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "in-sums",
    prompt: "What is $\\int_{-2}^{2} \\sqrt{4 - x^2} \\, dx$? The curve is the upper half of a circle.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "2\\pi" },
    wrong: ["4\\pi", "\\pi", "8"],
    explanation: "y = √(4 − x²) is the top half of the circle of radius 2 about 0, so the area is half of π × 2² = 2π.",
    hints: ["What is the radius of the circle?", "Take half the area of the whole circle."],
    check: `(lambda G: G(2) - G(-2))(lambda x: x * ${MATH}.sqrt(4 - x * x) / 2 + 2 * ${MATH}.asin(x / 2))`,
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
    id: "in-right-minus-left",
    concept: "calc.integral",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "in-sums",
    prompt:
      "$f$ is increasing on $[0, 2]$, with $f(0) = 1$ and $f(2) = 9$. With 8 strips of equal width, how much larger is the right Riemann sum than the left one?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The two sums share every height except the first and the last: the right sum has f(2) where the left has f(0). So the difference is (9 − 1) × 0.25 = 2, whatever f does in between, and the integral lies between the two sums.",
    hints: ["Write both sums out: which heights do they share?", "Each strip is 0.25 wide."],
    check:
      "(lambda f, h: sum(f((k + 1) * h) * h for k in range(8)) - sum(f(k * h) * h for k in range(8)))(lambda x: 2 * x * x + 1, 0.25)",
  }),

  // Rules for integrals.
  written({
    id: "in-linearity",
    concept: "calc.integral-properties",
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
    concept: "calc.integral-properties",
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
    concept: "calc.integral-properties",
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
    id: "ip-odd",
    concept: "calc.integral-properties",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "in-rules",
    prompt: "What is $\\int_{-3}^{3} (x^5 - 2x^3 + x) \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["18", "-18", "6"],
    explanation:
      "Every term is an odd power, so f(−x) = −f(x): the area below the axis on one side matches the area above it on the other, and the integral is 0.",
    hints: ["Compare f(−x) with f(x).", "What does that say about the areas on either side of 0?"],
    check: simpson("lambda x: x ** 5 - 2 * x ** 3 + x", "-3", "3", 600),
  }),
  written({
    id: "ip-average",
    concept: "calc.integral-properties",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "in-rules",
    prompt: "$\\int_1^5 f(x) \\, dx = 12$. What is the average value of $f$ on $[1, 5]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["12", "2.4", "4"],
    explanation: "The average is the integral divided by the length of the interval, 5 − 1 = 4: 12/4 = 3.",
    hints: ["The average is the height of a rectangle with the same area.", "Divide by the width of the interval."],
    check: `${simpson("lambda x: 12 / 4", "1", "5")} / (5 - 1)`,
  }),
  written({
    id: "ip-mean-value",
    concept: "calc.integral-properties",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "in-rules",
    prompt:
      "$f$ is continuous on $[0, 4]$ and $\\int_0^4 f(x) \\, dx = 10$. The mean value theorem for integrals says $f(c)$ equals what number, for some $c$ in $[0, 4]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation:
      "f takes its average value somewhere: f(c) = (1/4) × 10 = 2.5. The rectangle 4 wide and 2.5 tall has the same area as the region.",
    hints: ["The theorem is about the average value.", "Divide the integral by the width."],
    check: "10 / (4 - 0)",
  }),
  written({
    id: "ip-exp-bound",
    concept: "calc.integral-properties",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "in-rules",
    prompt:
      "$\\int_0^1 e^{x^2} \\, dx$ has no formula in familiar functions. What upper bound for it does the greatest value of $e^{x^2}$ on $[0, 1]$ give?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "e" },
    explanation:
      "e^(x²) is increasing on [0, 1], so its greatest value there is e¹ = e, at x = 1, and the integral is at most e × (1 − 0) = e. Its least value, 1, gives the lower bound 1; the integral is about 1.4627.",
    hints: ["Where on [0, 1] is e^(x²) largest?", "Multiply the greatest value by the length of the interval."],
    check: `max(${MATH}.exp((k / 1000) ** 2) for k in range(0, 1001)) * (1 - 0)`,
  }),
  written({
    id: "ip-absolute",
    concept: "calc.integral-properties",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "in-rules",
    prompt: "What is $\\int_{-1}^{3} |x| \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Split at 0, where the corner is: from −1 to 0 the region is a triangle of area 1/2, and from 0 to 3 one of area 9/2. Joining the intervals, the integral is 1/2 + 9/2 = 5.",
    hints: ["Split the interval where |x| changes its formula.", "Each piece is a triangle."],
    check: simpson("lambda x: abs(x)", "-1", "3", 8),
  }),

  // Working integrals out numerically.
  written({
    id: "in-midpoint",
    concept: "calc.numerical-integration",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ni-rules",
    prompt: "What is the midpoint sum for $\\int_0^2 x^3 \\, dx$ with 2 rectangles of equal width?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    explanation:
      "The rectangles are 1 wide, with middles at 0.5 and 1.5, where x³ is 0.125 and 3.375. Their areas add to 3.5, already close to the integral, which is 4.",
    hints: ["Where are the middles of [0, 1] and [1, 2]?", "Each rectangle's area is its width times its height."],
    check: "(0.5 ** 3 + 1.5 ** 3) * 1",
  }),
  written({
    id: "ni-trapezium",
    concept: "calc.numerical-integration",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ni-rules",
    prompt: "What does the trapezium rule with 2 strips give for $\\int_0^2 x^2 \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "2.5", "4"],
    explanation:
      "With h = 1 and values 0, 1 and 4, T = 1 × (0/2 + 1 + 4/2) = 3. The integral is 8/3: the parabola is convex, so the chords lie above it and T is too large.",
    hints: ["Halve the end values and add the inner ones.", "Multiply by the width of a strip."],
    check: "(lambda f, h: h * (f(0) / 2 + f(1) + f(2) / 2))(lambda x: x * x, 1)",
  }),
  written({
    id: "ni-simpson",
    concept: "calc.numerical-integration",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ni-rules",
    prompt: "What does Simpson's rule with 2 strips give for $\\int_0^2 x^3 \\, dx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "3", "4.5"],
    explanation:
      "With h = 1 and values 0, 1 and 8, S = (1/3)(0 + 4 × 1 + 8) = 4, which is exactly the integral: Simpson's rule is exact for cubics.",
    hints: ["The weights are 1, 4, 1, times h/3.", "Put in the values at 0, 1 and 2."],
    check: "(lambda f, h: h / 3 * (f(0) + 4 * f(1) + f(2)))(lambda x: x ** 3, 1)",
  }),
  written({
    id: "ni-halve",
    concept: "calc.numerical-integration",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ni-rules",
    prompt:
      "The midpoint rule's error on a smooth function is about a constant times $h^2$. If the number of strips is doubled, the error is divided by about what?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "16"],
    explanation: "Doubling the strips halves h, and (h/2)² = h²/4: the error falls to about a quarter.",
    hints: ["What happens to h when the strips double?", "Square the factor."],
    check: `round((lambda e: e(10) / e(20))(lambda n: abs(sum(((k + 0.5) / n) ** 2 / n for k in range(n)) - 1 / 3)), 9)`,
  }),
  written({
    id: "ni-simpson-halve",
    concept: "calc.numerical-integration",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ni-rules",
    prompt:
      "Simpson's rule's error on a smooth function is about a constant times $h^4$. If $h$ is halved, the error is divided by about what?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["4", "8", "2"],
    explanation:
      "(h/2)⁴ = h⁴/16: the error falls to about a sixteenth, two more correct bits with each halving than the trapezium rule gains.",
    hints: ["Put h/2 in place of h in h⁴.", "2⁴ = ?"],
    check: `round(float((lambda e: e(10) / e(20))(lambda n: abs((lambda f, h: h / 3 * (f(0) + f(1) + sum((4 if k % 2 else 2) * f(k * h) for k in range(1, n))))(lambda x: x ** 4, ${F}(1, n)) - ${F}(1, 5)))), 9)`,
  }),
  written({
    id: "in-write-sums",
    concept: "calc.numerical-integration",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ni-rules",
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
    id: "ni-trapezium-exact",
    concept: "calc.numerical-integration",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "ni-rules",
    prompt:
      "The trapezium rule gives the exact integral of every polynomial up to which degree, whatever the number of strips?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "It replaces the curve by straight chords, so it is exact for straight lines, degree 1. For x² it is already out, by h²(b − a)/6, as the chords lie above the parabola.",
    hints: ["What shape does the rule draw between neighbouring points?", "Try x² on [0, 2] with 2 strips."],
    check:
      "max(d for d in range(0, 6) if all(abs((lambda f, h: h * (f(0) / 2 + f(1) + f(2) / 2))(lambda x: x ** e, 1) - 2 ** (e + 1) / (e + 1)) < 1e-12 for e in range(0, d + 1)))",
  }),
  written({
    id: "ni-strips",
    concept: "calc.numerical-integration",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ni-rules",
    prompt:
      "The trapezium rule on $[0, 1]$ with $n$ strips is out by at most $\\frac{M h^2}{12}$, where $h = \\frac{1}{n}$ and $|f''| \\le M$. For a function with $M = 2$, what is the smallest $n$ that makes that bound less than $10^{-6}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 409 },
    explanation: "2/(12n²) < 10⁻⁶ needs n² > 1 000 000/6 = 166 666.7, so n > 408.2 and n = 409.",
    hints: ["Write the bound as 1/(6n²).", "Solve for n², then take the square root and round up."],
    check: `next(n for n in range(1, 10000) if ${F}(2, 12 * n * n) < ${F}(1, 10 ** 6))`,
  }),
  written({
    id: "ni-combine",
    concept: "calc.numerical-integration",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ni-rules",
    prompt:
      "With the same strips, the trapezium rule gives an integral as 1.02 and the midpoint rule as 0.99. The trapezium error is about $-2$ times the midpoint error. What is the better estimate $\\frac{2M + T}{3}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "(2 × 0.99 + 1.02)/3 = 3.00/3 = 1.00. The midpoint rule is short by about e and the trapezium rule over by about 2e, so 3e = 0.03 and the integral is about 0.99 + 0.01 = 1.00: Simpson's rule.",
    hints: ["Put M = 0.99 and T = 1.02 into the formula.", "Check it: the gap 0.03 splits one part to two."],
    check: "(2 * 0.99 + 1.02) / 3",
  }),

  // Proofs.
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
  written({
    id: "ip-prove",
    concept: "calc.integral-properties",
    mode: "reasoning",
    difficulty: 1,
    slot: "in-prove",
    ...proof(
      "Let $f$ be continuous on $[a, b]$, with $a < b$. Prove that $f(c) = \\frac{1}{b - a} \\int_a^b f(x) \\, dx$ for some $c$ in $[a, b]$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes the least and greatest values m and M of f on [a, b], bounds the average between them, and finds c by the intermediate value theorem.",
            concepts: ["calc.integral-properties", "calc.ivt"],
          },
          {
            criterion: "justified",
            guide:
              "Says why m and M exist and are taken, by the extreme value theorem for a continuous f on a closed interval; why m(b − a) ≤ ∫ ≤ M(b − a), by the bounds from the extremes; and why every value between m and M is taken, by the intermediate value theorem on the interval between the points where they are.",
            concepts: ["calc.evt", "calc.ivt", "calc.integral-properties"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the average, which lies between m and M, is f(c) for some c in [a, b].",
          },
        ],
        solution: [
          "As $f$ is continuous on $[a, b]$, it takes a least value $m = f(p)$ and a greatest value $M = f(q)$ there, by the extreme value theorem.",
          "Since $m \\le f(x) \\le M$ on $[a, b]$, $m(b - a) \\le \\int_a^b f(x) \\, dx \\le M(b - a)$, so the average $A = \\frac{1}{b - a} \\int_a^b f(x) \\, dx$ has $m \\le A \\le M$.",
          "$f$ is continuous on the closed interval between $p$ and $q$, and takes the values $m$ and $M$ at its ends, so by the intermediate value theorem $f(c) = A$ for some $c$ between $p$ and $q$.",
          "That $c$ lies in $[a, b]$, so $f(c) = \\frac{1}{b - a} \\int_a^b f(x) \\, dx$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f is continuous on [a, b], so it has a least value m = f(p) and a greatest M = f(q) there.",
              "Then m(b − a) ≤ ∫ f ≤ M(b − a), so the average A lies between m and M.",
              "By the intermediate value theorem between p and q, f takes the value A at some c, which is in [a, b].",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the bounds unexplained",
            answer: [
              "The average A lies between the least value m and the greatest value M of f.",
              "By the intermediate value theorem, f takes every value between m and M, so f(c) = A for some c.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the mean value theorem for derivatives",
            answer: [
              "Let F be the area from a to x. By the mean value theorem, F(b) − F(a) = F′(c)(b − a).",
              "F′(c) = f(c), so f(c) is the average.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a picture",
            answer: [
              "The region under f has the same area as a rectangle on [a, b] of some height.",
              "The curve must cross the top of that rectangle somewhere, so f(c) is the average there.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Start from the least and greatest values of f on [a, b]: why do they exist?",
          "Bound the average between them, then use the intermediate value theorem.",
        ],
      },
    ),
  }),
];
