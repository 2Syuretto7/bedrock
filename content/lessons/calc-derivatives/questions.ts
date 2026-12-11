import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const FRACTION = "__import__('fractions').Fraction";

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
    id: "dv-secant-sum",
    concept: "calc.derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dv-secant",
    prompt: "What is the slope of the secant of $f(x) = x^2 + 3x$ through $x = 1$ and $x = 1.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.01 },
    wrong: ["5", "2.01", "0.0501"],
    explanation:
      "f(1.01) = 1.0201 + 3.03 = 4.0501 and f(1) = 4, so the slope is 0.0501 ÷ 0.01 = 5.01. The derivative at 1 is 5, and the secant overshoots it by h.",
    hints: ["Work out f at both points.", "Divide the rise by the run, 0.01."],
    check: "((1.01 ** 2 + 3 * 1.01) - (1 ** 2 + 3 * 1)) / 0.01",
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
    id: "dv-tangent-meets",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "dv-tangent",
    prompt: "The tangent to $y = x^2$ at $x = 4$ crosses the $x$-axis. At which $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The slope at 4 is 2 × 4 = 8, from the quotient 8 + h, and the tangent passes through (4, 16): y = 16 + 8(x − 4) = 8x − 16. It is 0 at x = 2.",
    hints: ["Find the slope at 4 from the definition.", "Write the tangent through (4, 16) and set y = 0."],
    check: "(lambda m, y0: 4 - y0 / m)(((4 + 1e-3) ** 2 - (4 - 1e-3) ** 2) / 2e-3, 16)",
  }),
  written({
    id: "dv-reciprocal",
    concept: "calc.derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-tangent",
    prompt: "Use the definition of the derivative to find $f'(2)$ for $f(x) = \\dfrac{1}{x}$.",
    question: { kind: "number" },
    key: { kind: "number", value: -0.25 },
    explanation:
      "1/(2 + h) − 1/2 = (2 − (2 + h)) / (2(2 + h)) = −h / (2(2 + h)), so the quotient is −1 / (2(2 + h)), which tends to −1/4 = −0.25.",
    hints: ["Put the two fractions over one denominator.", "Cancel h, then let it tend to 0."],
    check: `float((lambda h: (1 / (2 + h) - ${FRACTION}(1, 2)) / h)(${FRACTION}(1, 10 ** 15)))`,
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

  // Where a derivative fails.
  written({
    id: "dv-corner",
    concept: "calc.differentiability",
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
    id: "dv-vertical",
    concept: "calc.differentiability",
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
    id: "df-count-points",
    concept: "calc.differentiability",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dv-where",
    prompt: "At how many points does $f(x) = |x^2 - 9| + |x|$ have no derivative?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "4"],
    explanation:
      "x² − 9 crosses 0 at −3 and 3, and the absolute value folds it up there, making a corner at each; |x| adds a third corner at 0. Adding a function with a derivative never smooths a corner away, so there are three.",
    hints: ["Where does x² − 9 change sign?", "Each absolute value folds a crossing into a corner."],
    check:
      "(lambda f: sum(1 for a in range(-5, 6) if abs((f(a + 1e-6) - f(a)) / 1e-6 - (f(a) - f(a - 1e-6)) / 1e-6) > 1e-3))(lambda x: abs(x * x - 9) + abs(x))",
  }),
  written({
    id: "df-x-abs-x",
    concept: "calc.differentiability",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dv-where",
    prompt: "$f(x) = x|x|$. What is $f'(0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "-1", "2"],
    explanation:
      "The quotient at 0 is h|h| ÷ h = |h|, which tends to 0 from both sides. So f′(0) = 0: multiplying the corner of |x| by x smooths it out.",
    hints: ["Write the difference quotient at 0.", "Cancel h, which is not 0."],
    check: "(lambda h: (h * abs(h) - 0) / h)(1e-12)",
  }),
  written({
    id: "df-jump-quotient",
    concept: "calc.differentiability",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dv-where",
    prompt:
      "$f(x) = 0$ for $x < 0$ and $f(x) = 1$ for $x \\ge 0$. What is the difference quotient $\\dfrac{f(0 + h) - f(0)}{h}$ at $h = -0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["-100", "0", "0.01"],
    explanation:
      "f(−0.01) = 0 and f(0) = 1, so the quotient is (0 − 1) ÷ (−0.01) = 100. From the left the quotient is −1/h, which grows without bound: f jumps at 0, so it cannot have a derivative there.",
    hints: ["Which piece gives f(−0.01)?", "Mind the two minus signs."],
    check: "(lambda f, h: (f(h) - f(0)) / h)(lambda x: 0 if x < 0 else 1, -0.01)",
  }),
  written({
    id: "df-abs-power",
    concept: "calc.differentiability",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dv-where",
    prompt: "What is the smallest whole number $n \\ge 1$ for which $|x|^n$ has a derivative at 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "For n = 1 the quotient is |h| ÷ h, ±1, with no limit. For n = 2, |x|² = x², whose quotient at 0 is h, which tends to 0. So 2.",
    hints: ["Try n = 1: is there a corner?", "|x|² is x²."],
    check: "next(n for n in range(1, 5) if abs(abs(1e-9) ** n / 1e-9 - abs(-1e-9) ** n / -1e-9) < 1e-6)",
  }),
  written({
    id: "df-piecewise-k",
    concept: "calc.differentiability",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-where",
    prompt:
      "$f(x) = x^2$ for $x \\le 3$ and $f(x) = mx + c$ for $x > 3$. For one pair $m$, $c$ the function has a derivative at 3. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -9 },
    explanation:
      "A derivative needs continuity, so 3m + c = 9, and the right derivative m must equal the left one, 2 × 3 = 6. Then c = 9 − 18 = −9: the line is the tangent y = 6x − 9.",
    hints: ["The pieces must meet at 3.", "Their slopes at 3 must agree too."],
    check: "(lambda m: 9 - 3 * m)(((3 + 1e-4) ** 2 - (3 - 1e-4) ** 2) / 2e-4)",
  }),
  written({
    id: "df-one-sided",
    concept: "calc.differentiability",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-where",
    prompt:
      "$f(x) = 3x + 1$ for $x < 2$ and $f(x) = x^2 + 3$ for $x \\ge 2$. What is the right derivative at 2 minus the left derivative at 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The pieces meet: 3 × 2 + 1 = 7 and 4 + 3 = 7, so f is continuous. From the right the quotient is ((2 + h)² + 3 − 7) ÷ h = 4 + h, tending to 4; from the left it is 3. The difference is 1, so there is a corner and no derivative.",
    hints: ["Check first that the pieces meet at 2.", "Work out the quotient from each side."],
    check: `float((lambda f, h: (f(2 + h) - f(2)) / h - (f(2) - f(2 - h)) / h)(lambda x: 3 * x + 1 if x < 2 else x * x + 3, ${FRACTION}(1, 10 ** 15)))`,
  }),
  written({
    id: "df-x-sin",
    concept: "calc.differentiability",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dv-where",
    prompt:
      "$f(x) = x^2 \\sin(1/x)$ for $x \\ne 0$, and $f(0) = 0$. Does $f$ have a derivative at 0? Give $f'(0)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "The quotient at 0 is h² sin(1/h) ÷ h = h sin(1/h), which lies between −|h| and |h|. By the squeeze theorem it tends to 0, so f′(0) = 0, although sin(1/h) itself swings for ever.",
    hints: ["Write the difference quotient at 0 and cancel an h.", "Squeeze it between −|h| and |h|."],
    check: "(lambda h: h * h * __import__('math').sin(1 / h) / h)(1e-12)",
  }),
  written({
    id: "df-prove",
    concept: "calc.differentiability",
    mode: "reasoning",
    difficulty: 1,
    slot: "dv-prove",
    ...proof(
      "$f(x) = x^2$ for $x \\le 1$, and $f(x) = 2x - 1$ for $x > 1$. Prove from the definition that $f$ has a derivative at 1, and that $f'(1) = 2$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Splits h < 0, where f(1 + h) comes from x², and h > 0, where it comes from 2x − 1. A proof that works one side only, or uses the slopes of the two pieces without the quotient, scores 0.",
            concepts: ["calc.differentiability"],
          },
          {
            criterion: "justified",
            guide:
              "Works each quotient out, using f(1) = 1: ((1 + h)² − 1) / h = 2 + h for h < 0, and (2(1 + h) − 1 − 1) / h = 2 for h > 0, cancelling h only because h ≠ 0.",
            concepts: ["calc.derivative", "alg.expand"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the definition of the derivative as the limit of the difference quotient, and that a limit exists when the two one-sided limits exist and agree.",
            concepts: ["calc.derivative", "calc.limits"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that both one-sided limits are 2, so f has a derivative at 1 and f′(1) = 2.",
          },
        ],
        solution: [
          "$f(1) = 1^2 = 1$, from the first piece.",
          "For $h < 0$, $f(1 + h) = (1 + h)^2$, so $\\frac{f(1 + h) - f(1)}{h} = \\frac{2h + h^2}{h} = 2 + h$, which tends to 2 as $h \\to 0$ from below.",
          "For $h > 0$, $f(1 + h) = 2(1 + h) - 1 = 1 + 2h$, so the quotient is $\\frac{2h}{h} = 2$ for every such $h$, which tends to 2.",
          "Both one-sided limits of the difference quotient are 2, so its limit as $h \\to 0$ exists and is 2: $f'(1) = 2$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f(1) = 1.",
              "If h < 0 the quotient is ((1 + h)² − 1) / h = 2 + h, which tends to 2.",
              "If h > 0 the quotient is (2 + 2h − 1 − 1) / h = 2.",
              "The one-sided limits are both 2, so the limit exists and f′(1) = 2.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "slopes of the pieces",
            answer: [
              "The derivative of x² is 2x, which is 2 at 1, and the derivative of 2x − 1 is 2.",
              "They agree, so f′(1) = 2.",
            ].join("\n"),
            scores: { cases: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "one side only",
            answer: [
              "f(1) = 1.",
              "For h < 0, ((1 + h)² − 1) / h = 2 + h, which tends to 2.",
              "So f′(1) = 2.",
            ].join("\n"),
            scores: { cases: 0, justified: 1, definitions: 1, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "brief, the limit unsaid",
            answer: [
              "Left of 1 the quotient is ((1 + h)² − 1) / h = 2 + h; right of 1 it is (2(1 + h) − 1 − 1) / h = 2.",
              "Both go to 2, so f′(1) = 2.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, definitions: 1, conclusion: 1 },
            failsAt: null,
          },
        ],
        hints: [
          "Which piece gives f(1 + h) when h is negative, and which when it is positive?",
          "Work the quotient out on each side, then compare the two limits.",
        ],
      },
    ),
  }),

  // The derivative as a function, and higher derivatives.
  written({
    id: "hd-cubic-second",
    concept: "calc.higher-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "hd-higher",
    prompt: "$f(x) = 2x^3 - 5x^2 + x$. What is $f''(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["-3", "12", "-2"],
    explanation: "f′(x) = 6x² − 10x + 1, and f″(x) = 12x − 10, which is 2 at 1.",
    hints: ["Differentiate once, then again.", "A cubic's second derivative is a line."],
    check: `float((lambda f, x, h: (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2)(lambda x: 2 * x ** 3 - 5 * x ** 2 + x, 1, ${FRACTION}(1, 1000)))`,
  }),
  written({
    id: "hd-acceleration",
    concept: "calc.higher-derivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hd-higher",
    prompt: "A particle is at $s(t) = t^3 - 6t^2 + 9t$ metres after $t$ seconds. At what time is its acceleration 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "v(t) = 3t² − 12t + 9 and a(t) = 6t − 12, which is 0 at t = 2. The velocity is 0 at t = 1 and t = 3, the usual slip.",
    hints: ["Acceleration is the second derivative of position.", "Set 6t − 12 to 0."],
    check: `next(k / 100 for k in range(1000) if (lambda s, t, h: (s(t + h) - 2 * s(t) + s(t - h)) / h ** 2)(lambda t: t ** 3 - 6 * t ** 2 + 9 * t, ${FRACTION}(k, 100), ${FRACTION}(1, 100)) == 0)`,
  }),
  written({
    id: "hd-third",
    concept: "calc.higher-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hd-higher",
    prompt: "$f(x) = 4x^3 + x^2 - 7$. What is $f'''(5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["12", "120", "0"],
    explanation: "f′ = 12x² + 2x, f″ = 24x + 2 and f‴ = 24, the same at every x, so 24 at 5.",
    hints: ["Differentiate three times.", "The third derivative of a cubic is a constant."],
    check: `float((lambda f, x, h: (f(x + 2 * h) - 2 * f(x + h) + 2 * f(x - h) - f(x - 2 * h)) / (2 * h ** 3))(lambda x: 4 * x ** 3 + x ** 2 - 7, 5, ${FRACTION}(1, 10)))`,
  }),
  written({
    id: "hd-at-rest",
    concept: "calc.higher-derivatives",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "hd-higher",
    prompt: "A ball is $s(t) = 3t^2 - 12t + 1$ metres along a track after $t$ seconds. At what time is it at rest?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "0", "1"],
    explanation: "Its velocity is s′(t) = 6t − 12, which is 0 at t = 2: there the ball stops and turns back.",
    hints: ["At rest means velocity 0.", "Velocity is the derivative of position."],
    check: "next(k / 100 for k in range(1000) if abs((lambda s, t: (s(t + 1e-6) - s(t - 1e-6)) / 2e-6)(lambda t: 3 * t * t - 12 * t + 1, k / 100)) < 1e-6)",
  }),
  written({
    id: "hd-fourth",
    concept: "calc.higher-derivatives",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "hd-higher",
    prompt: "$f(x) = 5x^3 - 2x^2 + 9x$. What is the fourth derivative of $f$ at $x = 10$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["30", "120", "5"],
    explanation: "f‴ = 30, a constant, and the derivative of a constant is 0, so every derivative after the third is 0.",
    hints: ["Each derivative lowers the degree by one.", "What is the slope of a constant?"],
    check: `float((lambda f, x, h: (f(x + 2 * h) - 4 * f(x + h) + 6 * f(x) - 4 * f(x - h) + f(x - 2 * h)) / h ** 4)(lambda x: 5 * x ** 3 - 2 * x ** 2 + 9 * x, 10, ${FRACTION}(1, 10)))`,
  }),
  written({
    id: "hd-second-difference",
    concept: "calc.higher-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hd-higher",
    prompt:
      "For $f(x) = x^3$, what is $\\dfrac{f(1 + h) - 2f(1) + f(1 - h)}{h^2}$ at $h = 0.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "f(1.1) = 1.331 and f(0.9) = 0.729, so the top is 1.331 − 2 + 0.729 = 0.06, and 0.06 ÷ 0.01 = 6. For a cubic the h² terms cancel exactly, so this is f″(1) = 6 for every h.",
    hints: ["Work out f(1.1) and f(0.9).", "Divide the top by 0.01."],
    check: `float((lambda f, h: (f(1 + h) - 2 * f(1) + f(1 - h)) / h ** 2)(lambda x: x ** 3, ${FRACTION}(1, 10)))`,
  }),
  written({
    id: "hd-change-in-acceleration",
    concept: "calc.higher-derivatives",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "hd-higher",
    prompt:
      "A particle is at $s(t) = 2t^3 - 3t^2 + 4$ after $t$ seconds. By how much does its acceleration grow from $t = 0$ to $t = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    explanation: "v(t) = 6t² − 6t and a(t) = 12t − 6, so a(2) − a(0) = 18 − (−6) = 24.",
    hints: ["Find the acceleration as a function of t.", "Subtract its two values."],
    check: `float((lambda a: a(2) - a(0))(lambda t: (lambda s, h: (s(t + h) - 2 * s(t) + s(t - h)) / h ** 2)(lambda t: 2 * t ** 3 - 3 * t ** 2 + 4, ${FRACTION}(1, 10))))`,
  }),
  written({
    id: "hd-fastest",
    concept: "calc.higher-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hd-higher",
    prompt:
      "A car is $s(t) = 6t^2 - t^3$ kilometres from home after $t$ hours, for $0 \\le t \\le 4$. At what time is its velocity greatest?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "v(t) = 12t − 3t² = 12 − 3(t − 2)², a parabola opening down with its vertex at t = 2, where the velocity is 12 km/h. There the acceleration, 12 − 6t, is 0.",
    hints: ["Find the velocity as a function of t.", "Complete the square to find its vertex."],
    check: "max(range(0, 401), key=lambda k: 12 * (k / 100) - 3 * (k / 100) ** 2) / 100",
  }),
  written({
    id: "hd-match",
    concept: "calc.higher-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hd-higher",
    prompt: "$f$ is a quadratic with $f(0) = 1$, $f'(0) = 3$ and $f''(0) = 4$. What is $f(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Write f(x) = ax² + bx + c. Then f(0) = c = 1, f′(x) = 2ax + b gives b = 3, and f″ = 2a gives a = 2. So f(x) = 2x² + 3x + 1 and f(1) = 6.",
    hints: ["Write f(x) = ax² + bx + c and differentiate twice.", "f″ is 2a, not a."],
    check: "(lambda a, b, c: a + b + c)(4 / 2, 3, 1)",
  }),
  written({
    id: "hd-write-second",
    concept: "calc.higher-derivatives",
    mode: "reasoning",
    difficulty: 1,
    slot: "hd-higher",
    prompt:
      "Define `second(f, x, h)` that returns the second difference `(f(x + h) - 2 * f(x) + f(x - h)) / h ** 2`, which estimates $f''(x)$. Then define `best_h(f, x, exact)` that tries `h = 10 ** -k` for `k` from 1 to 7 and returns the `h` whose estimate is nearest `exact`. Then print `best_h(lambda t: t ** 4, 1, 12)`.",
    question: {
      kind: "code",
      fileName: "second.py",
      starterCode: `def second(f, x, h):
    return 0


def best_h(f, x, exact):
    return 1
`,
      tests: `def test_second_of_a_cubic():
    expect_equal(abs(second(lambda t: t ** 3, 2, 0.5) - 12) < 1e-9, True)


def test_second_of_a_square():
    expect_equal(abs(second(lambda t: t * t, -3, 0.25) - 2) < 1e-9, True)


def test_best_h():
    expect_equal(best_h(lambda t: t ** 4, 1, 12), 0.0001)


def test_program():
    expect_equal(output(), "0.0001\\n")
`,
    },
    solution: `def second(f, x, h):
    return (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2


def best_h(f, x, exact):
    hs = [10 ** -k for k in range(1, 8)]
    return min(hs, key=lambda h: abs(second(f, x, h) - exact))


print(best_h(lambda t: t ** 4, 1, 12))
`,
    hints: [
      "For x⁴ the error of the second difference is 2h² at first, so it shrinks as h does.",
      "Past a point, rounding in f's last digits, divided by h², takes over: try every h and keep the best.",
    ],
  }),
];
