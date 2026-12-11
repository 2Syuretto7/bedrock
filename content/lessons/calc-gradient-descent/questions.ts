import "server-only";
import { bendPython as bend, FRACTION as F, slopePython as slope } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Python for x after n steps of gradient descent from x0 with rate eta, the slope worked out by a five-point difference. */
const descend = (f: string, x0: string, eta: string, n: number) =>
  `__import__('functools').reduce(lambda x, _: x - ${eta} * ${slope(f, "x")}, range(${n}), ${x0})`;

/** The questions written for Gradient descent, each served as written. */
export const questions = [
  // Walking downhill.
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
    check: descend("lambda x: x * x", "5", "0.1", 1),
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
    id: "gd-two-steps",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gd-step",
    prompt: "Gradient descent on $f(x) = x^2$ starts at $x_0 = 5$ with $\\eta = 0.1$. What is $x_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.2 },
    wrong: ["4", "3", "2.56"],
    explanation: "Each step is x − 0.1 × 2x = 0.8x, so x₁ = 4 and x₂ = 3.2.",
    hints: ["Take one step, then another from where it lands.", "f′(x) = 2x."],
    check: descend("lambda x: x * x", "5", "0.1", 2),
  }),
  written({
    id: "gd-which-way",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "gd-step",
    prompt:
      "At the current point the slope $f'(x)$ is positive. Does a step of gradient descent move $x$ to the left or to the right?",
    question: { kind: "word" },
    key: { kind: "word", expected: "left", accept: ["to the left", "leftwards", "left, to smaller x"] },
    wrong: ["right", "neither", "up"],
    explanation:
      "The step is x − η f′(x), and η f′(x) is positive, so x gets smaller: it moves left, the way the function falls.",
    hints: ["Look at the sign of η f′(x).", "A positive slope means f falls to the left."],
  }),
  written({
    id: "gd-predicted-fall",
    concept: "calc.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gd-step",
    prompt:
      "At $x$, $f'(x) = 4$. Linear approximation says one step of gradient descent with $\\eta = 0.05$ lowers $f$ by about $\\eta f'(x)^2$. How much is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["0.2", "0.4", "16"],
    explanation: "η f′(x)² = 0.05 × 4² = 0.05 × 16 = 0.8.",
    hints: ["Square the slope first.", "Then multiply by the rate."],
    check: `0.05 * ${slope("lambda x: 2 * x * x", "1")} ** 2`,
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
    check: descend("lambda w: (2 * w - 6) ** 2", "0.0", "0.05", 1),
  }),
  written({
    id: "gd-two-points",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "gd-step",
    prompt:
      "A model $y = wx$ is fitted to the points $(1, 3)$ and $(2, 5)$ by gradient descent on $L(w) = \\frac{1}{2}\\left((w - 3)^2 + (2w - 5)^2\\right)$, from $w_0 = 0$ with $\\eta = 0.1$. What is $w_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.3 },
    explanation:
      "L′(w) = (w − 3) + 2(2w − 5) = 5w − 13, by the chain rule on each square. So L′(0) = −13 and w₁ = 0 − 0.1 × (−13) = 1.3, on the way to the best w = 2.6.",
    hints: ["Differentiate each square by the chain rule; the half cancels the 2.", "w₁ = w₀ − η L′(w₀)."],
    check: descend("lambda w: ((w - 3) ** 2 + (2 * w - 5) ** 2) / 2", "0.0", "0.1", 1),
  }),
  written({
    id: "gd-actual-fall",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gd-step",
    prompt:
      "On $f(x) = x^2$ from $x = 3$ with $\\eta = 0.1$, linear approximation predicts a fall of $\\eta f'(3)^2 = 3.6$. By how much does $f$ actually fall in the step?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.24 },
    explanation:
      "The step goes to 3 − 0.1 × 6 = 2.4, and f falls from 9 to 5.76, by 3.24. The curve bends up, so the fall is less than the tangent promises, by (f′′/2)(ηf′)² = 0.36.",
    hints: ["Take the step first.", "Subtract f at the new point from f(3)."],
    check: `(lambda f: f(3) - f(${descend("f", "3", "0.1", 1)}))(lambda x: x * x)`,
  }),
  written({
    id: "gd-two-variables",
    concept: "calc.gradient-descent",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "gd-step",
    prompt:
      "Gradient descent works one variable at a time, too: on $f(x, y) = x^2 + 3y^2$, each step moves $x$ by $-\\eta \\cdot 2x$ and $y$ by $-\\eta \\cdot 6y$. From $(1, 1)$ with $\\eta = 0.1$, what is $y$ after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "y becomes 1 − 0.1 × 6 = 0.4, while x becomes 1 − 0.1 × 2 = 0.8. The steeper direction moves faster, and with a larger rate it is the first to overshoot.",
    hints: ["Treat x as fixed and take the step in y alone.", "The slope in y is 6y."],
    check: descend("lambda y: 1 + 3 * y * y", "1.0", "0.1", 1),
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

  // How long a step may be.
  written({
    id: "gd-factor",
    concept: "calc.gd-convergence",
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
    check: `${descend("lambda x: 2 * x * x", "1.0", "0.1", 1)} / 1.0`,
  }),
  written({
    id: "gd-largest",
    concept: "calc.gd-convergence",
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
    check: `(lambda shrinks: __import__('functools').reduce(lambda ab, _: ((ab[0] + ab[1]) / 2, ab[1]) if shrinks((ab[0] + ab[1]) / 2) else (ab[0], (ab[0] + ab[1]) / 2), range(60), (0.0, 1.0))[0])(lambda eta: abs(${descend("lambda x: 5 * x * x", "1.0", "eta", 1)}) < 1)`,
  }),
  written({
    id: "gd-one-step",
    concept: "calc.gd-convergence",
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
    check: `(lambda x1: -x1(0.0) / (x1(1.0) - x1(0.0)))(lambda eta: ${descend("lambda x: 4 * x * x", "1.0", "eta", 1)})`,
  }),
  written({
    id: "gd-curvature",
    concept: "calc.gd-convergence",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gd-rate",
    prompt:
      "$f(x) = x^4 - 2x^2$ has a minimum at $x = 1$. Near it, gradient descent closes in when $\\eta < \\frac{2}{f''(1)}$. What is that bound?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "1", "0.125"],
    explanation: "f′′(x) = 12x² − 4, so f′′(1) = 8 and the bound is 2/8 = 0.25.",
    hints: ["Differentiate twice and put in x = 1.", "Divide 2 by it."],
    check: `float(2 / ${bend("lambda x: x ** 4 - 2 * x ** 2", `${F}(1)`)})`,
  }),
  written({
    id: "gd-flat-minimum",
    concept: "calc.gd-convergence",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gd-local",
    prompt: "Gradient descent on $f(x) = x^4$ starts at $x_0 = 0.5$ with $\\eta = 0.1$. What is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.45 },
    wrong: ["0.4", "0.3", "0.4875"],
    explanation:
      "f′(x) = 4x³, which is 0.5 at 0.5, so x₁ = 0.5 − 0.1 × 0.5 = 0.45. Near 0 the slope 4x³ is tiny, so the steps shrink fast: a flat minimum is approached at a crawl.",
    hints: ["f′(x) = 4x³.", "x₁ = x₀ − η f′(x₀)."],
    check: descend("lambda x: x ** 4", "0.5", "0.1", 1),
  }),
  written({
    id: "gd-oscillate",
    concept: "calc.gd-convergence",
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
    concept: "calc.gd-convergence",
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
    id: "gd-stuck",
    concept: "calc.gd-convergence",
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
    id: "gd-crawl",
    concept: "calc.gd-convergence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gd-local",
    prompt: "Gradient descent on $f(x) = x^4$ starts at $x_0 = 1$ with $\\eta = 0.1$. What is $x_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5136 },
    explanation:
      "x₁ = 1 − 0.1 × 4 = 0.6. Then f′(0.6) = 4 × 0.216 = 0.864, so x₂ = 0.6 − 0.0864 = 0.5136. The first step covered 0.4, the second under 0.09: the steps shrink with the slope.",
    hints: ["Take the steps one at a time, with f′(x) = 4x³.", "0.6³ = 0.216."],
    check: descend("lambda x: x ** 4", "1.0", "0.1", 2),
  }),
  written({
    id: "gd-prove",
    concept: "calc.gd-convergence",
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
