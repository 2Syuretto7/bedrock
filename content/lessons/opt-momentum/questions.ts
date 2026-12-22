import "server-only";
import { proof } from "@/content/make";
import { optpy, optpyq } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Momentum. */
export const questions = [
  // Heavy-ball momentum.
  written({
    id: "mom-two-gradients",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mom-velocity",
    prompt: "With $\\beta = 0.5$ and $v_0 = 0$, heavy ball meets the gradients 4 and then 6. What is $v_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["10", "5", "7"],
    explanation: "v₁ = 4, and v₂ = 0.5 × 4 + 6 = 8.",
    hints: ["The first velocity is the first gradient.", "Then multiply by β and add the next gradient."],
    check: optpy('velocity([4, 6], "0.5")'),
  }),
  written({
    id: "mom-terminal",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mom-velocity",
    prompt:
      "Along the valley's floor the gradient stays at 3. With $\\eta = 0.1$ and $\\beta = 0.9$, what length does each step of heavy ball tend to?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["0.3", "0.27", "30"],
    explanation: "The velocity builds up to 3/(1 − 0.9) = 30, and each step is 0.1 × 30 = 3, ten times descent's 0.3.",
    hints: ["A steady gradient g builds a velocity of g/(1 − β).", "Then multiply by the rate."],
    check: optpy('round(float(velocity([3] * 400, "0.9")) * 0.1, 9)'),
  }),
  written({
    id: "mom-flipping",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "mom-velocity",
    prompt:
      "Across the valley the gradient alternates between 15 and −15. With $\\beta = 0.5$, what size does the velocity tend to?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["30", "15", "7.5"],
    explanation: "Alternating signs give 15 × (1 − 0.5 + 0.25 − …) = 15/(1 + 0.5) = 10.",
    hints: ["The weights fade by β, and the signs alternate.", "The sum of 1 − β + β² − … is 1/(1 + β)."],
    check: optpy('round(abs(float(velocity([15, -15] * 100, "0.5"))), 9)'),
  }),
  written({
    id: "mom-old-weight",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mom-velocity",
    prompt: "$\\beta = 0.8$. A gradient enters the velocity with weight 1. What is its weight two steps later?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.64 },
    wrong: ["0.8", "0.4", "0.16"],
    explanation: "Each later step multiplies the whole velocity by 0.8, so after two the weight is 0.8² = 0.64.",
    hints: ["Every step multiplies the old velocity by β.", "Two steps multiply it twice."],
    check: optpy('velocity([1, 0, 0], "0.8")'),
  }),
  written({
    id: "mom-swing-factor",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mom-quadratic",
    prompt:
      "On a quadratic, heavy ball with $\\beta = 0.81$ makes the error along every eigenvector swing. By what factor does the size of the swing shrink each step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.9 },
    wrong: ["0.81", "0.19", "0.1"],
    explanation: "A swinging error shrinks by √β a step, and √0.81 = 0.9, whatever the eigenvalue.",
    hints: ["The factor does not depend on the eigenvalue.", "It is the square root of β."],
    check: optpy("math.sqrt(0.81)"),
  }),
  written({
    id: "mom-kappa-steps",
    concept: "opt.momentum",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "mom-quadratic",
    prompt:
      "A quadratic has $\\kappa = 400$, and descent at its best rate takes about 2000 steps to reach the accuracy you want. About how many does heavy ball take at its best settings?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["1000", "5", "20"],
    explanation:
      "Descent's steps grow with κ and momentum's with √κ, so momentum takes about 1/√400 = 1/20 as many: 100.",
    hints: ["Compare how the two counts grow with κ.", "What is √400?"],
    check: optpy("round(2000 * math.log(399 / 401) / math.log(19 / 21), -1)"),
  }),
  written({
    id: "mom-overshoot",
    concept: "opt.momentum",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mom-velocity",
    prompt:
      "Heavy ball with $\\eta = 0.25$ and $\\beta = 0.5$ runs on $f(x) = x^2$ from $x_0 = 10$, with $v_0 = 0$. What is $x_3$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2.5 },
    explanation:
      "v₁ = 20, x₁ = 5. v₂ = 10 + 10 = 20, x₂ = 0. The gradient at 0 is 0, but v₃ = 10 carries on: x₃ = −2.5, past the minimum.",
    hints: ["Keep both v and x at each step.", "At the minimum the gradient is 0, but the velocity is not."],
    check: optpy('heavy(lambda x: x * x, [10], "0.25", "0.5", 3)[0]'),
  }),
  written({
    id: "mom-best-beta",
    concept: "opt.momentum",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mom-quadratic",
    prompt: "A quadratic has $\\mu = 2$ and $L = 18$. What is the best $\\beta$ for heavy ball?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "κ = 9, so √β = (3 − 1)/(3 + 1) = 0.5, and β = 0.25.",
    hints: ["Work out κ and its square root.", "The formula gives √β, not β."],
    check: optpy("((math.isqrt(18 // 2) - 1) / (math.isqrt(18 // 2) + 1)) ** 2"),
  }),
  written({
    id: "mom-swing-limit",
    concept: "opt.momentum",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "mom-quadratic",
    prompt:
      "Heavy ball with $\\beta = 0.25$ runs along an eigenvector with $\\lambda = 4$. The error swings for every $\\eta$ between two values. What is the larger one?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5625 },
    explanation:
      "The error swings when ηλ is between (1 − √β)² = 0.25 and (1 + √β)² = 2.25, so η is below 2.25/4 = 0.5625.",
    hints: ["The condition is on ηλ, and involves √β.", "The upper end is (1 + √β)²."],
    check: optpy("round(zero(lambda e: (1 + 0.25 - 4 * e) ** 2 - 4 * 0.25, 0.3125, 5), 9)"),
  }),
  written({
    id: "mom-heavy-ball",
    concept: "opt.momentum",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mom-velocity",
    prompt:
      "Define `heavy_ball(grad, x, rate, beta, steps)`: `grad` takes a point, a list of floats, and returns the gradient there as a list. Run `steps` steps of heavy-ball momentum from `x`, starting at rest, and return the last point as a new list. Do not change `x`.",
    question: {
      kind: "code",
      fileName: "heavy_ball.py",
      starterCode: `def heavy_ball(grad, x, rate, beta, steps):
    return list(x)
`,
      tests: `def bowl(p):
    return [2 * p[0], 8 * p[1]]


def test_no_steps():
    expect_equal(heavy_ball(bowl, [1.0, 2.0], 0.1, 0.9, 0), [1.0, 2.0])


def test_one_step_is_descent():
    got = heavy_ball(bowl, [1.0, 2.0], 0.1, 0.9, 1)
    expect_close(got[0], 0.8)
    expect_close(got[1], 0.4)


def test_the_second_step_remembers_the_first():
    got = heavy_ball(bowl, [1.0, 2.0], 0.1, 0.5, 2)
    expect_close(got[0], 0.54)
    expect_close(got[1], -0.72)


def test_no_momentum_is_descent():
    got = heavy_ball(lambda p: [2 * p[0]], [1.0], 0.25, 0.0, 5)
    expect_close(got[0], 0.5 ** 5)


def test_three_steps_overshoot():
    expect_close(heavy_ball(lambda p: [2 * p[0]], [10.0], 0.25, 0.5, 3)[0], -2.5)


def test_a_steady_slope_builds_up_speed():
    expect_close(heavy_ball(lambda p: [1.0], [0.0], 1.0, 0.5, 4)[0], -(1 + 1.5 + 1.75 + 1.875))


def test_the_start_is_left_alone():
    start = [3.0, -1.0]
    heavy_ball(bowl, start, 0.1, 0.9, 4)
    expect_equal(start, [3.0, -1.0])
`,
    },
    solution: `def heavy_ball(grad, x, rate, beta, steps):
    x = list(x)
    v = [0.0] * len(x)
    for _ in range(steps):
        v = [beta * a + g for a, g in zip(v, grad(x))]
        x = [a - rate * b for a, b in zip(x, v)]
    return x
`,
    hints: [
      "Keep a velocity list beside the point, starting with zeros.",
      "Update the velocity first, then move by the new velocity.",
    ],
  }),
  written({
    id: "mom-velocity-prove",
    concept: "opt.momentum",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mom-prove",
    ...proof(
      "Let $0 \\le \\beta < 1$, $v_0 = 0$ and $v_{k+1} = \\beta v_k + g_k$ for vectors $g_0, g_1, \\dots$ with $\\|g_j\\| \\le G$ for every $j$. Prove by induction that $v_k = \\sum_{j=0}^{k-1}\\beta^{k-1-j}g_j$ for every $k \\ge 1$. Deduce that every step of heavy ball, $x_{k+1} = x_k - \\eta v_{k+1}$ with $\\eta > 0$, has length less than or equal to $\\frac{\\eta G}{1 - \\beta}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Induction on k for the formula, with a base case, then the triangle inequality and a geometric sum for the bound.",
            concepts: ["dm.induction", "opt.momentum"],
          },
          {
            criterion: "justified",
            guide:
              "Base: v₁ = g₀. Step: β·Σ_{j<k} β^{k−1−j}g_j + g_k = Σ_{j≤k} β^{k−j}g_j. Bound: ‖v_{k+1}‖ ≤ GΣβ^i ≤ G/(1 − β).",
            concepts: ["opt.momentum", "seq.geometric-sum"],
          },
          {
            criterion: "definitions",
            guide: "Uses the recurrence as given, with v₀ = 0, and the powers of β line up with the right gradients.",
            concepts: ["opt.momentum"],
          },
          {
            criterion: "conclusion",
            guide: "Reaches ‖x_{k+1} − x_k‖ = η‖v_{k+1}‖ ≤ ηG/(1 − β) for every k.",
            concepts: ["opt.momentum"],
          },
        ],
        solution: [
          "For $k = 1$, $v_1 = \\beta v_0 + g_0 = g_0$, which is the formula with its one term $\\beta^0 g_0$.",
          "Suppose the formula holds for $k$. Then $v_{k+1} = \\beta\\sum_{j=0}^{k-1}\\beta^{k-1-j}g_j + g_k = \\sum_{j=0}^{k-1}\\beta^{k-j}g_j + \\beta^0 g_k = \\sum_{j=0}^{k}\\beta^{k-j}g_j$, the formula for $k + 1$. By induction it holds for every $k \\ge 1$.",
          "By the triangle inequality, $\\|v_{k+1}\\| \\le \\sum_{j=0}^{k}\\beta^{k-j}\\|g_j\\| \\le G\\sum_{i=0}^{k}\\beta^i \\le \\frac{G}{1 - \\beta}$, as the geometric series of non-negative terms adds up to $\\frac{1}{1 - \\beta}$.",
          "So $\\|x_{k+1} - x_k\\| = \\eta\\|v_{k+1}\\| \\le \\frac{\\eta G}{1 - \\beta}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Base case: v₁ = β·0 + g₀ = g₀ = β⁰g₀.",
              "Step: if v_k = Σ_{j=0}^{k−1} β^{k−1−j}g_j then v_{k+1} = βv_k + g_k = Σ_{j=0}^{k−1} β^{k−j}g_j + g_k = Σ_{j=0}^{k} β^{k−j}g_j.",
              "So ‖v_{k+1}‖ ≤ Σβ^{k−j}‖g_j‖ ≤ G(1 + β + β² + …) = G/(1 − β).",
              "The step is ηv_{k+1}, of length at most ηG/(1 − β).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the base case passed over",
            answer: [
              "Assume v_k = Σβ^{k−1−j}g_j. Multiplying by β raises each power by one, and adding g_k gives the term j = k, so the formula holds for k + 1.",
              "Then ‖v_{k+1}‖ ≤ G(1 + β + … + β^k) ≤ G/(1 − β) by the triangle inequality and the geometric series.",
              "Hence each step has length at most ηG/(1 − β).",
            ].join("\n"),
            scores: { strategy: 1, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "only a steady gradient",
            answer: [
              "If every gradient is g then the velocity settles where v = βv + g, so v = g/(1 − β).",
              "So the velocity is at most G/(1 − β) and the step at most ηG/(1 − β).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["What is the formula for k = 1?", "For the bound, use the triangle inequality and a geometric sum."],
      },
    ),
  }),

  // Nesterov's accelerated gradient.
  written({
    id: "nes-look-ahead",
    concept: "opt.nesterov",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mom-nesterov",
    prompt:
      "$x_{k-1} = 2$ and $x_k = 5$, with $\\beta = 0.5$. At which point $y_k$ does Nesterov's method take the gradient?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.5 },
    wrong: ["3.5", "7.5", "5"],
    explanation: "It carries on by half the last move: y = 5 + 0.5 × (5 − 2) = 6.5.",
    hints: ["Work out the last move first.", "Go β times that move beyond the current point."],
    check: optpy("5 + F(1, 2) * (5 - 2)"),
  }),
  written({
    id: "nes-difference",
    concept: "opt.nesterov",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mom-nesterov",
    prompt: "Which step belongs to Nesterov's method, and not to heavy ball?",
    question: {
      kind: "choice",
      options: [
        "Adding a share of the last move",
        "Dividing the step by the size of past gradients",
        "Taking the gradient at the point reached by coasting",
        "Checking that $f$ falls at every step",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Both methods add a share of the last move. Nesterov's coasts first and takes the gradient at the look-ahead point, so it can correct an overshoot in the same step.",
    hints: ["Both methods keep a velocity.", "Where does each one measure the slope?"],
  }),
  written({
    id: "nes-swing-factor",
    concept: "opt.nesterov",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "mom-nesterov",
    prompt:
      "On a quadratic, Nesterov's method with $\\beta = 0.5625$ runs along an eigenvector with $\\eta\\lambda = 0.36$, and the error swings. By what factor does the swing shrink each step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["0.75", "0.36", "0.48"],
    explanation: "The factor is √(β(1 − ηλ)) = √(0.5625 × 0.64) = √0.36 = 0.6. Heavy ball's would be √0.5625 = 0.75.",
    hints: ["The factor is a square root, as for heavy ball.", "Under the root, β is multiplied by 1 − ηλ."],
    check: optpy("math.sqrt(0.5625 * (1 - 0.36))"),
  }),
  written({
    id: "nes-steepest",
    concept: "opt.nesterov",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "mom-nesterov",
    prompt:
      "At $\\eta = 1/L$ with $\\beta = 0.81$, what factor does Nesterov's method multiply the error by along the steepest eigenvector, where $\\lambda = L$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["0.9", "0.81", "0.19"],
    explanation:
      "There ηλ = 1, so the factor 1 − ηλ in front of the recurrence is 0: that error is gone in one step. Heavy ball's would go on swinging, shrinking by 0.9 a step.",
    hints: ["What is ηλ in that direction?", "Look at the factor in front of the recurrence."],
    check: optpy('nag(lambda x: 2 * x * x, [3], "0.25", "0.81", 1)[0]'),
  }),
  written({
    id: "nes-convex-bound",
    concept: "opt.nesterov",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mom-nesterov",
    prompt:
      "$f$ is convex and 2-smooth, and the start is at a distance 5 from a minimiser. What does Nesterov's guarantee bound $f(x_k) - f^*$ by at $k = 9$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["10", "1.25", "0.1"],
    explanation: "2 × 2 × 25/(9 + 1)² = 100/100 = 1.",
    hints: ["The bound is 2L times the squared distance, over (k + 1)².", "Work out the top and the bottom apart."],
    check: optpy("F(2 * 2 * 5 ** 2, (9 + 1) ** 2)"),
  }),
  written({
    id: "nes-one-step",
    concept: "opt.nesterov",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mom-nesterov",
    prompt:
      "$f(x) = 2x^2$, $x_{k-1} = 4$ and $x_k = 3$. Take one step of Nesterov's method with $\\eta = 0.1$ and $\\beta = 0.5$. What is $x_{k+1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    explanation:
      "y = 3 + 0.5 × (3 − 4) = 2.5, where the gradient is 4 × 2.5 = 10. So the next point is 2.5 − 0.1 × 10 = 1.5.",
    hints: ["Coast first: find the look-ahead point.", "Take the gradient there, and step from there."],
    check: optpy("(lambda y: y - F(1, 10) * grad(lambda x: 2 * x * x, [y])[0])(3 + F(1, 2) * (3 - 4))"),
  }),
  written({
    id: "nes-beta",
    concept: "opt.nesterov",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mom-nesterov",
    prompt:
      "$f$ is 100-smooth and 4-strongly convex. What $\\beta$ does Nesterov's method use? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    explanation: "κ = 25, so β = (5 − 1)/(5 + 1) = 2/3. It is not squared, as heavy ball's is.",
    hints: ["Work out κ and its square root.", "For Nesterov's method the formula gives β itself."],
    check: optpyq("F(math.isqrt(100 // 4) - 1, math.isqrt(100 // 4) + 1)"),
  }),
  written({
    id: "nes-steps",
    concept: "opt.nesterov",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mom-nesterov",
    prompt:
      "$f$ is convex and 2-smooth, and the start is at a distance 3 from a minimiser. What is the smallest $k$ for which Nesterov's guarantee gives $f(x_k) - f^* \\le 0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 59 },
    explanation:
      "36/(k + 1)² is at most 0.01 when (k + 1)² is at least 3600, so k + 1 is at least 60 and k is 59. Descent's bound, 9/k, asks for 900.",
    hints: ["Write the bound as a number over (k + 1)².", "Take a square root, and remember the 1."],
    check: optpy("next(k for k in itertools.count(1) if F(2 * 2 * 9, (k + 1) ** 2) <= F(1, 100))"),
  }),
  written({
    id: "nes-code",
    concept: "opt.nesterov",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mom-nesterov",
    prompt:
      "Define `nesterov(slope, x, rate, beta, steps)` for a function of one variable whose derivative is `slope`. Run `steps` steps of Nesterov's method from `x`, starting at rest, and return the list of points visited, from `x` itself to the last.",
    question: {
      kind: "code",
      fileName: "nesterov.py",
      starterCode: `def nesterov(slope, x, rate, beta, steps):
    return [x]
`,
      tests: `def check(got, want):
    expect_equal(len(got), len(want))
    for a, b in zip(got, want):
        expect_close(a, b)


def test_no_steps():
    check(nesterov(lambda x: x, 8.0, 0.5, 0.5, 0), [8.0])


def test_a_bowl():
    check(nesterov(lambda x: x, 8.0, 0.5, 0.5, 3), [8.0, 4.0, 1.0, -0.25])


def test_no_momentum_is_descent():
    check(nesterov(lambda x: 2 * x, 4.0, 0.25, 0.0, 3), [4.0, 2.0, 1.0, 0.5])


def test_the_gradient_is_taken_after_coasting():
    seen = []

    def slope(x):
        seen.append(x)
        return 1.0

    nesterov(slope, 0.0, 1.0, 0.5, 3)
    check(seen, [0.0, -1.5, -3.25])


def test_a_minimum_elsewhere():
    check(nesterov(lambda x: 4 * (x - 1), 3.0, 0.125, 0.5, 2), [3.0, 2.0, 1.25])
`,
    },
    solution: `def nesterov(slope, x, rate, beta, steps):
    points = [x]
    last = x
    for _ in range(steps):
        ahead = x + beta * (x - last)
        last, x = x, ahead - rate * slope(ahead)
        points.append(x)
    return points
`,
    hints: [
      "At the start the last point is the same as the first, so there is no coasting.",
      "Keep the last point before you overwrite the current one.",
    ],
  }),
  written({
    id: "nes-swing-prove",
    concept: "opt.nesterov",
    mode: "reasoning",
    difficulty: 1,
    slot: "mom-prove",
    ...proof(
      "On $f(x) = \\frac{\\lambda}{2}x^2$ with $\\lambda > 0$, Nesterov's method takes $y_k = x_k + \\beta(x_k - x_{k-1})$ and $x_{k+1} = y_k - \\eta f'(y_k)$. Let $c = 1 - \\eta\\lambda$, and suppose $0 < \\beta < 1$, $0 < c < 1$ and $(1 + \\beta)^2 c < 4\\beta$. Show that $x_{k+1} = c(1 + \\beta)x_k - c\\beta x_{k-1}$, and that $x_k = r^k\\cos k\\theta$ solves this for $r = \\sqrt{c\\beta}$ and a suitable angle $\\theta$. You may use $\\cos(k + 1)\\theta + \\cos(k - 1)\\theta = 2\\cos\\theta\\cos k\\theta$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Substitutes f'(y) = λy to get the recurrence, then chooses θ so that the given identity turns into the recurrence.",
            concepts: ["opt.nesterov"],
          },
          {
            criterion: "definitions",
            guide:
              "Shows θ exists: cos θ = c(1 + β)/(2r) must lie strictly between −1 and 1, which is the condition (1 + β)²c < 4β.",
            concepts: ["opt.nesterov"],
          },
          {
            criterion: "justified",
            guide:
              "Multiplies the identity by r^{k+1}: r^{k+1}cos(k+1)θ + r²·r^{k−1}cos(k−1)θ = 2r cos θ · r^k cos kθ, with r² = cβ and 2r cos θ = c(1 + β).",
            concepts: ["opt.nesterov", "dm.linear-recurrences"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that x_k = r^k cos kθ satisfies the recurrence for every k.",
            concepts: ["opt.nesterov"],
          },
        ],
        solution: [
          "Since $f'(y) = \\lambda y$, $x_{k+1} = y_k - \\eta\\lambda y_k = c\\,y_k = c(1 + \\beta)x_k - c\\beta x_{k-1}$.",
          "Let $r = \\sqrt{c\\beta} > 0$. The number $\\frac{c(1 + \\beta)}{2r}$ is positive, and its square is $\\frac{c^2(1 + \\beta)^2}{4c\\beta} = \\frac{c(1 + \\beta)^2}{4\\beta} < 1$ by assumption. So it lies between 0 and 1, and there is an angle $\\theta$ with $\\cos\\theta = \\frac{c(1 + \\beta)}{2r}$, that is, $2r\\cos\\theta = c(1 + \\beta)$.",
          "Let $x_k = r^k\\cos k\\theta$. Multiplying the given identity by $r^{k+1}$, $x_{k+1} + r^2 x_{k-1} = 2r\\cos\\theta\\,x_k$.",
          "As $r^2 = c\\beta$ and $2r\\cos\\theta = c(1 + \\beta)$, this is $x_{k+1} = c(1 + \\beta)x_k - c\\beta x_{k-1}$, the recurrence. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f'(y) = λy, so x_{k+1} = (1 − ηλ)y_k = c(1 + β)x_k − cβx_{k−1}.",
              "Put r = √(cβ). Then c(1 + β)/(2r) is positive with square c(1 + β)²/(4β) < 1, so it is cos θ for some θ.",
              "Multiply cos(k+1)θ + cos(k−1)θ = 2cos θ cos kθ by r^{k+1}: with x_k = r^k cos kθ this reads x_{k+1} + r²x_{k−1} = 2r cos θ x_k.",
              "Since r² = cβ and 2r cos θ = c(1 + β), x_k satisfies the recurrence.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "θ taken for granted",
            answer: [
              "The gradient at y is λy, so x_{k+1} = c·y_k = c(1 + β)x_k − cβx_{k−1}.",
              "Let r = √(cβ) and let θ have cos θ = c(1 + β)/(2r).",
              "Then r^{k+1}cos(k+1)θ + r^{k+1}cos(k−1)θ = 2r^{k+1}cos θ cos kθ, that is x_{k+1} + cβx_{k−1} = c(1 + β)x_k, as needed.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the gradient taken at the wrong point",
            answer: [
              "x_{k+1} = x_k + β(x_k − x_{k−1}) − ηλx_k = (1 + β − ηλ)x_k − βx_{k−1}.",
              "This has solutions (√β)^k cos kθ, so the method shrinks by √β, which is close to √(cβ).",
            ].join("\n"),
            scores: { strategy: 0, definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Put f'(y) = λy into the step first.",
          "Multiply the identity by a power of r, and match the coefficients.",
        ],
      },
    ),
  }),
];
