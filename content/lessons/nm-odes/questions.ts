import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Differential equations. */
export const questions = [
  // Euler's method.
  written({
    id: "eul-step",
    concept: "nm.euler-method",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-euler",
    prompt: "$y' = 2t - y$ and $y(1) = 3$. What does one Euler step of $h = 0.1$ give for $y(1.1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.9 },
    wrong: ["3.1", "2", "2.92"],
    explanation: "The slope at the start is 2 × 1 − 3 = −1, so y goes to 3 + 0.1 × (−1) = 2.9.",
    hints: ["Work out the slope at (1, 3).", "Go along it for a time of 0.1."],
    check: nmpy('euler(lambda t, y: 2 * t - y, 1, 3, F("0.1"))'),
  }),
  written({
    id: "eul-local",
    concept: "nm.euler-method",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-euler",
    prompt: "Which is the first term of the Taylor series that one Euler step leaves out?",
    question: {
      kind: "choice",
      options: ["$h\\,y'$", "$\\frac{h}{2}\\,y'$", "$\\frac{h^2}{2}\\,y''$", "$\\frac{h^3}{6}\\,y'''$"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "y(t + h) = y + hy′ + h²/2 · y″ + …, and Euler keeps the first two terms.",
    hints: ["Write out the Taylor series of y(t + h) and see which terms are y + h f."],
  }),
  written({
    id: "eul-quarter",
    concept: "nm.euler-method",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "od-euler",
    prompt: "Euler's method ends with an error of 0.08. About what is the error with steps a quarter as long?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.005", "0.04", "0.32"],
    explanation:
      "The error at the end is proportional to h: 0.08 / 4 = 0.02. Only the error of one single step goes with h².",
    hints: ["The error at the end goes with which power of h?"],
    check: nmpy('F("0.08") / 4'),
  }),
  written({
    id: "eul-flow",
    concept: "nm.euler-method",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "od-euler",
    prompt: "Gradient descent on a loss $L$ is Euler's method on which equation?",
    question: {
      kind: "choice",
      options: [
        "$\\mathbf x' = -L(\\mathbf x)$",
        "$\\mathbf x' = -\\nabla L(\\mathbf x)$",
        "$\\mathbf x'' = \\nabla L(\\mathbf x)$",
        "$\\nabla L(\\mathbf x) = \\mathbf 0$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "A step of x − h∇L(x) goes for a time h along the slope −∇L(x). The last one is what holds where it stops.",
    hints: ["Write the step as x plus h times something."],
  }),
  written({
    id: "eul-below",
    concept: "nm.euler-method",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "od-euler",
    prompt: "The exact solution curves upwards everywhere, $y'' > 0$. Where does the first Euler step land?",
    question: {
      kind: "choice",
      options: [
        "Below the solution",
        "Above the solution",
        "On the solution, if $h$ is small enough",
        "It depends on the sign of $y'$",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation: "The step goes along the tangent, and a curve that bends upwards lies above its tangents.",
    hints: ["The step goes along a tangent. On which side of its tangents does such a curve lie?"],
  }),
  written({
    id: "eul-two",
    concept: "nm.euler-method",
    mode: "reasoning",
    difficulty: 0,
    seconds: 85,
    slot: "od-euler",
    prompt: "$y' = t + y$ and $y(0) = 1$. What do two Euler steps of $h = 0.5$ give for $y(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation: "First 1 + 0.5 × (0 + 1) = 1.5. Then 1.5 + 0.5 × (0.5 + 1.5) = 2.5.",
    hints: ["Work out the slope at (0, 1) and take the first step.", "For the second step both t and y have changed."],
    check: nmpy('euler(lambda t, y: t + y, 0, 1, F("0.5"), 2)'),
  }),
  written({
    id: "eul-steps",
    concept: "nm.euler-method",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "od-euler",
    prompt:
      "Over a fixed time, 200 steps of Euler's method end with an error of 0.03. About how many steps are needed for an error of 0.001?",
    question: { kind: "number" },
    key: { kind: "number", value: 6000 },
    explanation:
      "The error has to fall 30 times, so the steps must be 30 times shorter, and there are 30 times as many.",
    hints: ["By what factor must the error fall?", "The error is proportional to h."],
    check: nmpy('200 * F("0.03") / F("0.001")'),
  }),
  written({
    id: "eul-decay",
    concept: "nm.euler-method",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "od-euler",
    prompt: "$y' = -0.5y$ and $y(0) = 64$. What do four Euler steps of $h = 1$ give for $y(4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "Each step multiplies by 1 − 0.5 = 0.5, and 64 × 0.5⁴ = 4.",
    hints: ["By what factor does one step multiply y?"],
    check: nmpy("euler(lambda t, y: -y / 2, 0, 64, 1, 4)"),
  }),
  written({
    id: "eul-code",
    concept: "nm.euler-method",
    mode: "reasoning",
    difficulty: 0,
    slot: "od-euler",
    prompt:
      "Define `euler(f, start, y, end, n)`: solve $y' = f(t, y)$ from $t =$ `start`, where the value is `y`, to $t =$ `end` in `n` equal steps. Return the list of all $n + 1$ values, the first one included.",
    question: {
      kind: "code",
      fileName: "euler.py",
      starterCode: `def euler(f, start, y, end, n):
    return [y]
`,
      tests: `def close(got, wanted, tol=1e-9):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_growth():
    close(euler(lambda t, y: y, 0.0, 1.0, 1.0, 2), [1.0, 1.5, 2.25])


def test_the_slope_may_depend_on_time():
    close(euler(lambda t, y: 2 * t, 1.0, 5.0, 2.0, 4), [5.0, 5.5, 6.125, 6.875, 7.75])


def test_one_step():
    close(euler(lambda t, y: t - y, 0.0, 4.0, 0.25, 1), [4.0, 3.0])


def test_backwards_in_time():
    close(euler(lambda t, y: 3.0, 2.0, 1.0, 0.0, 2), [1.0, -2.0, -5.0])


def test_many_steps_come_close():
    import math

    got = euler(lambda t, y: y * math.cos(t), 0.0, 1.0, 2.0, 4000)
    expect_equal(len(got), 4001)
    expect_close(got[-1], math.exp(math.sin(2.0)), 1e-3)
`,
    },
    solution: `def euler(f, start, y, end, n):
    h = (end - start) / n
    values = [y]
    for k in range(n):
        y = y + h * f(start + k * h, y)
        values.append(y)
    return values
`,
    hints: ["The step is the whole time divided by n.", "Step k begins at start + k * h."],
  }),

  // Runge–Kutta methods.
  written({
    id: "rkt-half",
    concept: "nm.runge-kutta",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "od-rk",
    prompt: "A method has order 4. You halve the step. About how many times smaller is the error at the end?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["4", "8", "2"],
    explanation: "The error goes with h⁴, and 2⁴ = 16.",
    hints: ["The error goes with the step to the power of the order."],
    check: nmpy("2 ** 4"),
  }),
  written({
    id: "rkt-midpoint",
    concept: "nm.runge-kutta",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-rk",
    prompt: "Which slope does the midpoint method use for the whole step?",
    question: {
      kind: "choice",
      options: [
        "The slope at the start",
        "The average of the slopes of the last two steps",
        "The exact slope of the solution half-way",
        "The slope at the point that half an Euler step reaches",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The exact half-way point is not known, so half an Euler step guesses it. That guess is good enough for order 2.",
    hints: ["Do you know the solution half-way along?"],
  }),
  written({
    id: "rkt-simpson",
    concept: "nm.runge-kutta",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "od-rk",
    prompt:
      "The slope $f$ depends on $t$ alone. Which rule for integrals does the classical Runge–Kutta method then become?",
    question: {
      kind: "choice",
      options: ["Simpson's rule", "The trapezium rule", "The midpoint rule", "The left sum"],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "k₂ and k₃ are then the same slope half-way, so the weights are 1, 4, 1 over 6. Heun's method becomes the trapezium rule.",
    hints: ["What are k₂ and k₃ when f does not look at y?"],
  }),
  written({
    id: "rkt-cost",
    concept: "nm.runge-kutta",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "od-rk",
    prompt: "How many times does the classical Runge–Kutta method work out a slope in 150 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: 600 },
    wrong: ["150", "300", "900"],
    explanation: "Four slopes in each step: k₁, k₂, k₃ and k₄. When f is a large network, that is what you pay for.",
    hints: ["How many slopes does one step need?"],
    check: nmpy("4 * 150"),
  }),
  written({
    id: "rkt-find-order",
    concept: "nm.runge-kutta",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "od-rk",
    prompt:
      "With 50 steps a method ends with an error of 0.024, and with 100 steps with one of 0.003. What is its order?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["8", "4", "2"],
    explanation: "Half the step makes the error 8 times smaller, and 8 = 2³.",
    hints: ["Divide the first error by the second.", "Which power of 2 is it?"],
    check: nmpy('round(math.log2(F("0.024") / F("0.003")))'),
  }),
  written({
    id: "rkt-mid-step",
    concept: "nm.runge-kutta",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "od-rk",
    prompt: "$y' = 2y$ and $y(0) = 1$. What does one step of the midpoint method with $h = 0.5$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation:
      "k₁ = 2, so half a step reaches 1 + 0.25 × 2 = 1.5. There k₂ = 3, and the step gives 1 + 0.5 × 3 = 2.5.",
    hints: [
      "Take half an Euler step and work out the slope there.",
      "Then take the whole step from the start with that slope.",
    ],
    check: nmpy('rk2(lambda t, y: 2 * y, 0, 1, F("0.5"))'),
  }),
  written({
    id: "rkt-heun-step",
    concept: "nm.runge-kutta",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "od-rk",
    prompt: "$y' = t + y$ and $y(0) = 2$. What does one step of Heun's method with $h = 1$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.5 },
    explanation: "k₁ = 2 leads to 4 at t = 1, where k₂ = 1 + 4 = 5. The average slope is 3.5, and 2 + 3.5 = 5.5.",
    hints: ["Go to the end with k₁ and work out the slope there.", "Step from the start with the average of the two."],
    check: nmpy("heun(lambda t, y: t + y, 0, 2, 1)"),
  }),
  written({
    id: "rkt-cubic",
    concept: "nm.runge-kutta",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "od-rk",
    prompt: "$y' = t^3$ and $y(0) = 1$. What does one step of the classical Runge–Kutta method with $h = 2$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The slopes are 0, 1, 1 and 8, so the step is 2/6 × (0 + 2 + 2 + 8) = 4 and y = 5. It is exact, as Simpson's rule is for cubics.",
    hints: ["The slope only needs t: work it out at 0, 1 and 2.", "The weights are 1, 2, 2, 1 over 6."],
    check: nmpy("rk4(lambda t, y: t ** 3, 0, 1, 2)"),
  }),
  written({
    id: "rkt-code",
    concept: "nm.runge-kutta",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "od-rk",
    prompt:
      "Define `runge_kutta(f, t, y, h, n)`: take `n` steps of `h` with the classical method of order 4, and return the last value. `y` is a list of numbers, and `f(t, y)` returns the list of their slopes.",
    question: {
      kind: "code",
      fileName: "runge_kutta.py",
      starterCode: `def runge_kutta(f, t, y, h, n):
    return y
`,
      tests: `def close(got, wanted, tol=1e-9):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_one_step_of_growth():
    close(runge_kutta(lambda t, y: [y[0]], 0.0, [1.0], 0.5, 1), [1.6484375])


def test_the_time_goes_on():
    close(runge_kutta(lambda t, y: [t**3], 0.0, [1.0], 0.5, 4), [5.0])


def test_a_swing_there_and_back():
    import math

    close(runge_kutta(lambda t, y: [y[1], -y[0]], 0.0, [1.0, 0.0], 2 * math.pi / 200, 200), [1.0, 0.0], 1e-6)


def test_two_unknowns_that_need_each_other():
    f = lambda t, y: [t + y[1], y[0] * y[1]]
    close(runge_kutta(f, 1.0, [2.0, 3.0], 0.1, 1), [2.4395290875, 3.7429898813], 1e-9)


def test_no_steps_and_the_input_left_alone():
    y = [4.0, 5.0]
    close(runge_kutta(lambda t, v: [1.0, 1.0], 0.0, y, 0.1, 0), [4.0, 5.0])
    runge_kutta(lambda t, v: [1.0, 1.0], 0.0, y, 0.1, 3)
    expect_equal(y, [4.0, 5.0])
`,
    },
    solution: `def runge_kutta(f, t, y, h, n):
    def ahead(k, by):
        return [v + by * s for v, s in zip(y, k)]

    for _ in range(n):
        k1 = f(t, y)
        k2 = f(t + h / 2, ahead(k1, h / 2))
        k3 = f(t + h / 2, ahead(k2, h / 2))
        k4 = f(t + h, ahead(k3, h))
        y = [v + h / 6 * (a + 2 * b + 2 * c + d) for v, a, b, c, d in zip(y, k1, k2, k3, k4)]
        t = t + h
    return y
`,
    hints: [
      "Write a small function that gives y plus some multiple of a list of slopes.",
      "Every one of the four slopes starts from the y at the beginning of the step.",
    ],
  }),

  // Adaptive steps.
  written({
    id: "adp-source",
    concept: "nm.adaptive-steps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-adaptive",
    prompt: "An adaptive solver does not know the exact solution. Where does its estimate of the error come from?",
    question: {
      kind: "choice",
      options: [
        "The rounding error of the last step",
        "The difference between two methods of different order on the same step",
        "The length of the step alone",
        "The size of the slope",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "The answer of higher order is so much better that it stands in for the truth.",
    hints: ["What could stand in for the exact answer?"],
  }),
  written({
    id: "adp-reject",
    concept: "nm.adaptive-steps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-adaptive",
    prompt: "The estimate for a step comes out above the tolerance. What does the solver do?",
    question: {
      kind: "choice",
      options: [
        "It keeps the step, and takes a shorter one next",
        "It stops with an error",
        "It takes the average of the two answers and goes on",
        "It throws the step away, and tries a shorter one from the same point",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "Keeping it would let an error through that is already known to be too large.",
    hints: ["Should an error that is known to be too large stay in the answer?"],
  }),
  written({
    id: "adp-shrink",
    concept: "nm.adaptive-steps",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "od-adaptive",
    prompt:
      "With Euler and Heun the error of a step goes with $h^2$. The estimate is 25 times the tolerance. By what factor should the step be multiplied, leaving out the margin of 0.9?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.04", "5", "0.08"],
    explanation: "A fifth of the step gives a twenty-fifth of the error: √(1/25) = 0.2.",
    hints: ["Which factor on h divides h² by 25?"],
    check: nmpy("F(1, math.isqrt(25))"),
  }),
  written({
    id: "adp-margin",
    concept: "nm.adaptive-steps",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "od-adaptive",
    prompt: "Why is the new step multiplied by a further 0.9?",
    question: {
      kind: "choice",
      options: [
        "To make up for rounding error",
        "Because the method has order 0.9",
        "So that the next step is likely to be accepted, since the estimate is not exact",
        "So that the solver ends exactly at the final time",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Aiming exactly at the tolerance would fail about half the time, and a rejected step is wasted work.",
    hints: ["What would happen if you aimed exactly at the tolerance?"],
  }),
  written({
    id: "adp-where",
    concept: "nm.adaptive-steps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "od-adaptive",
    prompt: "Where does an adaptive solver take its longest steps?",
    question: {
      kind: "choice",
      options: [
        "Where the solution is nearly straight",
        "Where the solution is largest",
        "At the start",
        "Where the slope is steepest",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The error of a step comes from the bending of the solution. A steep straight line is as easy as a flat one.",
    hints: ["Which solutions does Euler's method follow without any error?"],
  }),
  written({
    id: "adp-next",
    concept: "nm.adaptive-steps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "od-adaptive",
    prompt:
      "A solver with Euler and Heun tries $h = 0.2$. The estimate is 0.0009 and the tolerance 0.0001. How long is its next try, with the margin of 0.9?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.06 },
    explanation: "0.9 × 0.2 × √(1/9) = 0.18 / 3 = 0.06.",
    hints: ["Euler has order 1, so take the root of tol / err.", "Then multiply by the old step and by 0.9."],
    check: nmpy('F("0.9") * F("0.2") * F(1, math.isqrt(9))'),
  }),
  written({
    id: "adp-difference",
    concept: "nm.adaptive-steps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "od-adaptive",
    prompt:
      "$y' = -2y$, $y = 1$, and the step is $h = 0.1$. By how much do Euler's and Heun's answers differ? Give the size of the difference.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    explanation: "k₁ = −2 leads to 0.8, where k₂ = −1.6. The difference is h/2 × |k₂ − k₁| = 0.05 × 0.4 = 0.02.",
    hints: [
      "Work out the slope at the start, and at the end of Euler's step.",
      "Or work out both answers and subtract.",
    ],
    check: nmpy('abs(euler(lambda t, y: -2 * y, 0, 1, F("0.1")) - heun(lambda t, y: -2 * y, 0, 1, F("0.1")))'),
  }),
  written({
    id: "adp-grow",
    concept: "nm.adaptive-steps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "od-adaptive",
    prompt:
      "A pair of orders 4 and 5 is used, so the error of a step goes with $h^5$. The estimate is 32 times smaller than the tolerance, and $h = 0.05$. How long should the next step be, leaving out the margin of 0.9?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    explanation: "32 = 2⁵, so a step twice as long brings the error up to the tolerance: 2 × 0.05 = 0.1.",
    hints: ["Which factor on h multiplies h⁵ by 32?"],
    check: nmpy('F("0.05") * next(k for k in range(1, 9) if k ** 5 == 32)'),
  }),
  written({
    id: "adp-code",
    concept: "nm.adaptive-steps",
    mode: "reasoning",
    difficulty: 1,
    slot: "od-adaptive",
    prompt: [
      "Define `adaptive(f, t, y, end, h, tol)`: solve $y' = f(t, y)$ from $(t, y)$ to `end` with Euler and Heun, trying the step `h` first.",
      "",
      "If the estimate is at most `tol`, go on from Heun's value. If not, try again from the same point. After every try multiply the step by $0.9\\sqrt{\\text{tol}/\\text{err}}$, but by no less than 0.2 and no more than 5. Shorten a step that would pass `end`. Return the list of accepted points `(t, y)`, the start included.",
    ].join("\n"),
    question: {
      kind: "code",
      fileName: "adaptive.py",
      starterCode: `import math


def adaptive(f, t, y, end, h, tol):
    points = [(t, y)]
    return points
`,
      tests: `import math


def heun_check(f, points, tol):
    # Every accepted step is one of Heun's, and its estimate is within the tolerance.
    for (t, y), (s, z) in zip(points, points[1:]):
        h = s - t
        expect_equal(h > 0, True)
        a = f(t, y)
        b = f(s, y + h * a)
        expect_close(z, y + h / 2 * (a + b), 1e-9)
        expect_equal(h / 2 * abs(b - a) <= tol * 1.0001, True)


def test_growth():
    f = lambda t, y: y
    points = adaptive(f, 0.0, 1.0, 1.0, 0.1, 1e-5)
    expect_equal(points[0], (0.0, 1.0))
    expect_close(points[-1][0], 1.0)
    expect_close(points[-1][1], math.e, 1e-3)
    heun_check(f, points, 1e-5)


def test_a_first_step_that_is_far_too_long():
    f = lambda t, y: -3.0 * y + t
    points = adaptive(f, 0.0, 2.0, 2.0, 2.0, 1e-3)
    heun_check(f, points, 1e-3)
    expect_equal(len(points) > 10, True)


def test_a_straight_line_needs_few_steps():
    points = adaptive(lambda t, y: 3.0, 0.0, 0.0, 10.0, 0.1, 1e-6)
    expect_equal(len(points), 5)
    expect_close(points[-1][0], 10.0)
    expect_close(points[-1][1], 30.0)


def test_steps_are_shortest_where_the_curve_bends():
    f = lambda t, y: 1 / (0.01 + (t - 1.0) ** 2)
    points = adaptive(f, 0.0, 0.0, 3.0, 0.1, 1e-3)
    heun_check(f, points, 1e-3)
    steps = [(s - t, t) for (t, _), (s, _) in zip(points, points[1:-1])]
    expect_equal(abs(min(steps)[1] - 1.0) < 0.3, True)
    expect_close(points[-1][1], 10 * (math.atan(20.0) + math.atan(10.0)), 0.05)


def test_a_smaller_tolerance_takes_more_steps():
    f = lambda t, y: math.cos(t) * y
    few = len(adaptive(f, 0.0, 1.0, 5.0, 0.1, 1e-3))
    many = len(adaptive(f, 0.0, 1.0, 5.0, 0.1, 1e-5))
    expect_equal(5 * few < many < 20 * few, True)
`,
    },
    solution: `import math


def adaptive(f, t, y, end, h, tol):
    points = [(t, y)]
    while t < end:
        last = h >= end - t
        if last:
            h = end - t
        k1 = f(t, y)
        k2 = f(t + h, y + h * k1)
        err = h / 2 * abs(k2 - k1)
        if err <= tol:
            y = y + h / 2 * (k1 + k2)
            t = end if last else t + h
            points.append((t, y))
        factor = 5.0 if err == 0 else 0.9 * math.sqrt(tol / err)
        h = h * min(5.0, max(0.2, factor))
    return points
`,
    hints: [
      "Loop while t is before end. In each round work out both slopes and the estimate, and only then decide whether to move.",
      "The estimate can be exactly 0. Decide what the factor is then, before you divide.",
    ],
  }),

  // Stiffness.
  written({
    id: "stf-limit",
    concept: "nm.stiffness",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "od-stiff",
    prompt: "Euler's method is used on $y' = -40y$. Which step must it stay below, or it does not tend to 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.05 },
    wrong: ["0.025", "20", "0.4"],
    explanation: "A step multiplies by 1 − 40h, whose size is below 1 only for h < 2/40 = 0.05.",
    hints: ["By what does one step multiply y?", "Its size has to be below 1."],
    check: nmpy("F(2, 40)"),
  }),
  written({
    id: "stf-factor",
    concept: "nm.stiffness",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "od-stiff",
    prompt: "By what does one step of implicit Euler with $h = 1$ multiply $y$ when $y' = -9y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    wrong: ["-8", "10", "0.9"],
    explanation: "The step says z = y − 9z, so 10z = y. Euler's own method would multiply by −8.",
    hints: ["Write z for the new value: z = y + h × (−9z)."],
    check: nmpy("ieuler(lambda t, y: -9 * y, 0, 1, 1)"),
  }),
  written({
    id: "stf-meaning",
    concept: "nm.stiffness",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "od-stiff",
    prompt: "What makes an equation stiff?",
    question: {
      kind: "choice",
      options: [
        "Its solution grows very fast",
        "Its slope depends on $t$",
        "Its solution is not smooth",
        "A part that dies out quickly limits the step long after it is gone",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "The solution itself may be smooth and slow. Stability, and not accuracy, keeps the step short.",
    hints: ["It is about what sets the length of the step."],
  }),
  written({
    id: "stf-price",
    concept: "nm.stiffness",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "od-stiff",
    prompt: "What does implicit Euler pay for its stability?",
    question: {
      kind: "choice",
      options: [
        "It needs shorter steps than Euler's method",
        "Each step is an equation that has to be solved for the new value",
        "It has a lower order than Euler's method",
        "It only works when $f$ does not depend on $t$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The new value stands on both sides. For a system that is a set of equations, often solved by Newton's method. The order is 1, as Euler's.",
    hints: ["Where does the new value occur in the formula of the step?"],
  }),
  written({
    id: "stf-rate",
    concept: "nm.stiffness",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "od-stiff",
    prompt:
      "The Hessian of a quadratic loss has eigenvalues 0.5, 8 and 50. Which learning rate must gradient descent stay below?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.04 },
    wrong: ["4", "0.25", "0.02"],
    explanation: "It is Euler's method on a system with rates 0.5, 8 and 50. The fastest sets the limit: 2/50 = 0.04.",
    hints: ["Which of the three directions blows up first?"],
    check: nmpy('min(F(2) / F(v) for v in ["0.5", 8, 50])'),
  }),
  written({
    id: "stf-count",
    concept: "nm.stiffness",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "od-stiff",
    prompt:
      "One part of a system decays at the rate 1000, and is gone in a moment. The rest changes slowly up to $t = 10$. More than how many steps must Euler's method take?",
    question: { kind: "number" },
    key: { kind: "number", value: 5000 },
    explanation: "The step must be below 2/1000 = 0.002 all the way, and 10 / 0.002 = 5000.",
    hints: ["What is the stability limit for the fast part?", "It holds even after that part is gone."],
    check: nmpy("10 / F(2, 1000)"),
  }),
  written({
    id: "stf-implicit",
    concept: "nm.stiffness",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "od-stiff",
    prompt: "$y' = -4(y - 3)$ and $y(0) = 9$. What does one step of implicit Euler with $h = 0.5$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The new value z satisfies z = 9 − 2(z − 3), so 3z = 15 and z = 5. Euler's own method gives 9 − 2 × 6 = −3, past the 3 it should settle at.",
    hints: ["Write z for the new value and put it into the slope.", "Solve the equation for z."],
    check: nmpy('ieuler(lambda t, y: -4 * (y - 3), 0, 9, F("0.5"))'),
  }),
  written({
    id: "stf-explode",
    concept: "nm.stiffness",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "od-stiff",
    prompt: "$y' = -30y$ and $y(0) = 1$. What do three Euler steps of $h = 0.1$ give?",
    question: { kind: "number" },
    key: { kind: "number", value: -8 },
    explanation:
      "Each step multiplies by 1 − 3 = −2, so the values are −2, 4, −8. The solution itself is below 0.0002 by then.",
    hints: ["By what does each step multiply y?"],
    check: nmpy('euler(lambda t, y: -30 * y, 0, 1, F("0.1"), 3)'),
  }),
  written({
    id: "stf-prove",
    concept: "nm.stiffness",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "od-prove",
    ...proof(
      "Let $H$ be symmetric and positive definite, with largest eigenvalue $\\lambda_{\\max}$. The equation $\\mathbf x' = -H\\mathbf x$ is solved in steps of $h > 0$. Prove that the values of Euler's method go to $\\mathbf 0$ from every start exactly when $h < 2/\\lambda_{\\max}$, and that those of implicit Euler do so for every $h$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses an orthonormal basis of eigenvectors of H, so that each coordinate is multiplied by 1 − hλᵢ at a step, on its own.",
            concepts: ["la2.spectral-theorem", "nm.euler-method"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that |1 − hλᵢ| < 1 exactly when h < 2/λᵢ, using λᵢ > 0, and that this holds for all i exactly when it holds for the largest.",
            concepts: ["nm.stiffness"],
          },
          {
            criterion: "cases",
            guide:
              "Proves the other direction: for h ≥ 2/λmax a start along that eigenvector does not go to 0, since its factor has size at least 1.",
            concepts: ["nm.stiffness"],
          },
          {
            criterion: "conclusion",
            guide:
              "For implicit Euler solves (I + hH)x' = x, noting that the matrix is invertible, and gets the factors 1/(1 + hλᵢ), which lie strictly between 0 and 1 for every h > 0.",
            concepts: ["nm.stiffness"],
          },
        ],
        solution: [
          "By the spectral theorem $H$ has an orthonormal basis of eigenvectors $\\mathbf q_i$, with eigenvalues $\\lambda_i > 0$, since $H$ is positive definite. Write $\\mathbf x = \\sum_i c_i\\mathbf q_i$. A vector goes to $\\mathbf 0$ exactly when every $c_i$ does.",
          "Euler's step is $\\mathbf x - hH\\mathbf x$, which multiplies $c_i$ by $1 - h\\lambda_i$. After $k$ steps $c_i$ has been multiplied by $(1 - h\\lambda_i)^k$.",
          "Since $h\\lambda_i > 0$, $|1 - h\\lambda_i| < 1$ exactly when $h\\lambda_i < 2$, that is $h < 2/\\lambda_i$. If $h < 2/\\lambda_{\\max}$ this holds for every $i$, so all the coordinates go to 0 from every start.",
          "If $h \\ge 2/\\lambda_{\\max}$, start at the eigenvector $\\mathbf q$ of $\\lambda_{\\max}$. Its factor has $|1 - h\\lambda_{\\max}| \\ge 1$, so the values never get shorter than $\\mathbf q$ and do not go to $\\mathbf 0$.",
          "Implicit Euler's new value $\\mathbf z$ satisfies $\\mathbf z = \\mathbf x - hH\\mathbf z$, or $(I + hH)\\mathbf z = \\mathbf x$. The eigenvalues $1 + h\\lambda_i$ of this matrix are above 1, so it is invertible, and $c_i$ is multiplied by $1/(1 + h\\lambda_i)$. That lies strictly between 0 and 1 for every $h > 0$, so all coordinates go to 0. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "H = QΛQᵀ with Q orthogonal and all λᵢ > 0. Let y = Qᵀx; x → 0 iff y → 0.",
              "Euler: x_new = (I − hH)x, so y_new,i = (1 − hλᵢ) yᵢ and after k steps yᵢ = (1 − hλᵢ)^k yᵢ(0).",
              "(1 − hλᵢ)^k → 0 iff |1 − hλᵢ| < 1 iff 0 < hλᵢ < 2 iff h < 2/λᵢ. If h < 2/λmax this is true for all i, so it converges from every start.",
              "Conversely, if h ≥ 2/λmax take x(0) = the eigenvector for λmax. Then |1 − hλmax| ≥ 1 and the length of x never drops below that of x(0).",
              "Implicit: x_new = x − hH x_new, so (I + hH) x_new = x. I + hH has eigenvalues 1 + hλᵢ > 1, hence is invertible, and y_new,i = yᵢ/(1 + hλᵢ). The factor is in (0, 1) for all h > 0, so y → 0 always.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, but the other direction in half a sentence",
            answer: [
              "Diagonalise H in an orthonormal basis. In direction i, Euler multiplies by 1 − hλᵢ.",
              "This has size below 1 iff h < 2/λᵢ, as λᵢ > 0. The strictest condition is the one for the largest eigenvalue, h < 2/λmax, and otherwise that direction does not die out.",
              "Implicit Euler: (I + hH)z = x, so direction i is multiplied by 1/(1 + hλᵢ), which is between 0 and 1 for all h > 0.",
              "So implicit Euler always converges and Euler exactly for h < 2/λmax.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "only one direction, and nothing on implicit Euler's step",
            answer: [
              "In the eigenbasis Euler multiplies coordinate i by 1 − hλᵢ.",
              "If h < 2/λmax then hλᵢ < 2 for all i and |1 − hλᵢ| < 1, so x goes to 0.",
              "Implicit Euler is stable for every step, so it goes to 0 as well.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 0 },
            failsAt: 3,
            failure: "circular-step",
          },
          {
            label: "argues from the exact solution",
            answer: [
              "The solution is x(t) = e^{−Ht}x(0), which goes to 0 because H is positive definite.",
              "The error of Euler's method goes to 0 with h, so its values go to 0 when h is small enough, namely h < 2/λmax.",
              "Implicit Euler has the same order, so its values go to 0 as well.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write x in the eigenvectors of H. What does one step do to each coordinate?",
          "For implicit Euler solve the step for the new value first. For the exactly when, find a start that fails when h is too long.",
        ],
      },
    ),
  }),
];
