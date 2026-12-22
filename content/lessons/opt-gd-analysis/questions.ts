import "server-only";
import { proof } from "@/content/make";
import { optpy } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for How fast gradient descent converges. */
export const questions = [
  // Smoothness and strong convexity.
  written({
    id: "gda-l-quadratic",
    concept: "opt.smoothness",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "gda-smooth",
    prompt: "$f(x, y) = 3x^2 + 5y^2$. What is the smallest $L$ for which $f$ is $L$-smooth?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "6", "16"],
    explanation: "The Hessian is diagonal with entries 6 and 10, and L is its largest eigenvalue, 10.",
    hints: ["Write down the Hessian.", "L is its largest eigenvalue."],
    check: optpy("round(eig2(hess(lambda x, y: 3 * x * x + 5 * y * y, [0, 0]))[1], 9)"),
  }),
  written({
    id: "gda-mu-cross",
    concept: "opt.smoothness",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "gda-smooth",
    prompt: "$f(x, y) = 2x^2 + 2xy + 2y^2$. What is the largest $\\mu$ for which $f$ is $\\mu$-strongly convex?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "6", "0"],
    explanation:
      "The Hessian has diagonal 4 and 4 and off-diagonal 2, so its eigenvalues are 4 − 2 = 2 and 4 + 2 = 6. The smallest is μ = 2.",
    hints: ["Write down the Hessian.", "μ is its smallest eigenvalue."],
    check: optpy("round(eig2(hess(lambda x, y: 2 * x * x + 2 * x * y + 2 * y * y, [0, 0]))[0], 9)"),
  }),
  written({
    id: "gda-gain",
    concept: "opt.smoothness",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gda-smooth",
    prompt:
      "$f$ is 5-smooth, and at $x$ its gradient has length 10. With $\\eta = \\frac15$, by how much is one step sure to lower $f$, at least?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["20", "2", "50"],
    explanation: "One step at η = 1/L gains at least the squared gradient over 2L: 100/10 = 10.",
    hints: [
      "At η = 1/L the gain is at least η/2 times the squared length of the gradient.",
      "Square the length first.",
    ],
    check: optpy("F(10) ** 2 / (2 * 5)"),
  }),
  written({
    id: "gda-lipschitz",
    concept: "opt.smoothness",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gda-smooth",
    prompt:
      "$f$ is 6-smooth. The points $x$ and $y$ are 0.5 apart. How far apart can $\\nabla f(x)$ and $\\nabla f(y)$ be, at most?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["12", "6", "0.75"],
    explanation: "Smoothness says the gradients differ by at most L times the distance: 6 × 0.5 = 3.",
    hints: ["This is the definition of L-smooth.", "Multiply the distance by L."],
    check: optpy('6 * F("0.5")'),
  }),
  written({
    id: "gda-which-neither",
    concept: "opt.smoothness",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gda-smooth",
    prompt:
      "Which of these functions of one variable is $L$-smooth for some $L$ but not strongly convex for any $\\mu > 0$?",
    question: { kind: "choice", options: ["$3x^2$", "$x^4$", "$\\log(1 + e^{x})$", "$x^2 + \\cos x$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "log(1 + e^x) has second derivative between 0 and 1/4, as near 0 as you like far out: smooth, not strongly convex. 3x² and x² + cos x have second derivatives bounded below by a positive number, and that of x⁴ has no upper bound.",
    hints: [
      "Look at the second derivative of each: is it bounded above, and is it bounded below by something positive?",
      "Which one flattens out far from 0?",
    ],
  }),
  written({
    id: "gda-penalty",
    concept: "opt.smoothness",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "gda-smooth",
    prompt:
      "A loss has Hessian eigenvalues between 0 and 24 everywhere. After adding $\\frac{\\lambda}{2}\\|w\\|^2$ with $\\lambda = 2$, what is the largest that $L/\\mu$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation: "The penalty adds 2 to every eigenvalue, so they lie between 2 and 26, and 26/2 = 13.",
    hints: ["What does the penalty add to each eigenvalue?", "Divide the largest bound by the smallest."],
    check: optpy("F(24 + 2, 0 + 2)"),
  }),
  written({
    id: "gda-sine",
    concept: "opt.smoothness",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gda-smooth",
    prompt: "What is the smallest $L$ for which $f(x) = x^2 + 3\\sin x$ is $L$-smooth on the real numbers?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "f″(x) = 2 − 3 sin x, which runs from −1 to 5, so the slope changes at most 5 times as fast as x. The −1 shows that f is not convex, which smoothness does not need.",
    hints: ["Work out f″.", "L bounds the size of f″, whatever its sign."],
    check: optpy("max(abs(2 - 3 * math.sin(i * math.pi / 200)) for i in range(400))"),
  }),
  written({
    id: "gda-upper",
    concept: "opt.smoothness",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "gda-smooth",
    prompt: "$f$ is 4-smooth, with $f(0) = 3$ and $f'(0) = -6$. What upper bound does this give for $f(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "The quadratic upper bound is 3 − 6 × 2 + (4/2) × 2² = 3 − 12 + 8 = −1.",
    hints: ["Use the quadratic upper bound from 0.", "The last term is L/2 times the squared distance."],
    check: optpy("3 + (-6) * 2 + F(4, 2) * 2 ** 2"),
  }),
  written({
    id: "gda-constants",
    concept: "opt.smoothness",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gda-smooth",
    prompt:
      "Define `curvature(h)` for a symmetric 2 by 2 matrix `h`, given as a list of two rows. For the quadratic $\\frac12 x^{\\mathsf T}Hx$ return the tuple `(mu, L, kappa)` of floats: the smallest and largest eigenvalues, and their ratio. If the smallest eigenvalue is not positive, the quadratic is not strongly convex, and `kappa` is `math.inf`.",
    question: {
      kind: "code",
      fileName: "curvature.py",
      starterCode: `import math


def curvature(h):
    return 1.0, 1.0, 1.0
`,
      tests: `import math


def test_a_diagonal_matrix():
    mu, big, kappa = curvature([[2, 0], [0, 10]])
    expect_close(mu, 2)
    expect_close(big, 10)
    expect_close(kappa, 5)


def test_the_larger_entry_first():
    expect_close(curvature([[9, 0], [0, 3]])[2], 3)


def test_with_a_cross_term():
    mu, big, kappa = curvature([[4, 2], [2, 7]])
    expect_close(mu, 3)
    expect_close(big, 8)
    expect_close(kappa, 8 / 3)


def test_flat_in_one_direction():
    mu, big, kappa = curvature([[0, 0], [0, 4]])
    expect_close(mu, 0)
    expect_equal(kappa, math.inf)


def test_a_saddle():
    mu, big, kappa = curvature([[1, 3], [3, 1]])
    expect_close(mu, -2)
    expect_close(big, 4)
    expect_equal(kappa, math.inf)
`,
    },
    solution: `import math


def curvature(h):
    (a, b), (c, d) = h
    middle = (a + d) / 2
    spread = math.sqrt(((a - d) / 2) ** 2 + b * c)
    mu, big = middle - spread, middle + spread
    return mu, big, big / mu if mu > 0 else math.inf
`,
    hints: [
      "The eigenvalues solve λ² − (a + d)λ + (ad − bc) = 0.",
      "They are the mean of the diagonal plus and minus a square root.",
    ],
  }),

  // Sublinear convergence.
  written({
    id: "gda-bound",
    concept: "opt.convergence-rates",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "gda-rates",
    prompt:
      "$f$ is convex and 2-smooth, and descent starts at a distance 5 from a minimiser. With $\\eta = \\frac12$, what bound does the theorem give for $f(x_k) - f^*$ at $k = 100$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "0.05", "0.1"],
    explanation: "L times the squared distance over 2k: 2 × 25/200 = 0.25.",
    hints: ["The bound is L times the squared distance over 2k.", "Square the distance."],
    check: optpy("F(2 * 5 ** 2, 2 * 100)"),
  }),
  written({
    id: "gda-ten-times",
    concept: "opt.convergence-rates",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gda-rates",
    prompt:
      "An error is bounded by $C/k$. It takes 40 steps to bring the bound down to 0.02. How many steps bring it down to 0.002?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    wrong: ["80", "44", "50"],
    explanation: "k = C/ε, so a tenth of the error takes ten times the steps: 400.",
    hints: ["Solve C/k = ε for k.", "What happens to k when ε is divided by 10?"],
    check: optpy('F(40) * F("0.02") / F("0.002")'),
  }),
  written({
    id: "gda-square-rate",
    concept: "opt.convergence-rates",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gda-rates",
    prompt: "An error is bounded by $C/k^2$. By what factor must $k$ grow for the bound to fall to a hundredth?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["100", "50", "1000"],
    explanation: "The bound falls with the square of k, and 10² = 100, so ten times the steps are enough.",
    hints: ["The bound falls with k squared.", "Which number has square 100?"],
    check: optpy("math.isqrt(100)"),
  }),
  written({
    id: "gda-which-linear",
    concept: "opt.convergence-rates",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gda-rates",
    prompt: "Four methods have these errors after $k$ steps. Which one converges linearly?",
    question: {
      kind: "choice",
      options: ["$\\frac{8}{k}$", "$\\frac{3}{k^2}$", "$50 \\times 0.9^k$", "$\\frac{1}{\\sqrt k}$"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "50 × 0.9^k falls by the same factor, 0.9, at every step: a straight line on a log scale. The other three are sublinear, as the factor from one step to the next tends to 1.",
    hints: [
      "Linear convergence multiplies the error by a fixed factor each step.",
      "Divide the error at k + 1 by the error at k.",
    ],
  }),
  written({
    id: "gda-distance",
    concept: "opt.convergence-rates",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gda-rates",
    prompt:
      "Descent on a convex $L$-smooth function starts twice as far from the minimiser. By what factor does the bound on $f(x_k) - f^*$ grow, at the same $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "1"],
    explanation: "The bound holds the squared distance, so doubling the distance multiplies it by 4.",
    hints: ["How does the starting distance enter the bound?", "It is squared."],
    check: optpy("F((2 * 3) ** 2, 3 ** 2)"),
  }),
  written({
    id: "gda-steps",
    concept: "opt.convergence-rates",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gda-rates",
    prompt:
      "$f$ is convex and 8-smooth, and the start is at a distance 3 from a minimiser. How many steps at $\\eta = \\frac18$ does the theorem ask for to guarantee $f(x_k) - f^* \\le 0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3600 },
    explanation: "The bound is 8 × 9/(2k) = 36/k, which is at most 0.01 from k = 3600.",
    hints: ["Write the bound as a number over k.", "Then solve for k."],
    check: optpy('F(8 * 9, 2) / F("0.01")'),
  }),
  written({
    id: "gda-flat-point",
    concept: "opt.convergence-rates",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gda-rates",
    prompt:
      "$f$ is 10-smooth, not convex, never below 0, and $f(x_0) = 8$. After 40 steps at $\\eta = \\frac{1}{10}$, what is the largest that the smallest gradient length so far can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The smallest squared length so far is at most 2L(f(x₀) − f*)/k = 2 × 10 × 8/40 = 4, so the length is at most 2.",
    hints: [
      "Each step gains at least the squared gradient over 2L.",
      "All the gains together are at most f(x₀) less the lower bound.",
    ],
    check: optpy("math.sqrt(F(2 * 10 * 8, 40))"),
  }),
  written({
    id: "gda-telescope",
    concept: "opt.convergence-rates",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "gda-rates",
    prompt:
      "Descent on a convex function at $\\eta = \\frac14 \\le \\frac1L$ takes $x$, at a distance 5 from the minimiser $x^*$, to $x^+$, at a distance 4. What upper bound does the proof of sublinear convergence give for $f(x^+) - f^*$?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    explanation: "The bound for one step is the fall in squared distance over 2η: (25 − 16)/0.5 = 18.",
    hints: ["The proof turns one step's error into a difference of squared distances.", "Divide by 2η."],
    check: optpy("F(5 ** 2 - 4 ** 2) / (2 * F(1, 4))"),
  }),
  written({
    id: "gda-count",
    concept: "opt.convergence-rates",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gda-rates",
    prompt:
      "Define `steps_to(slope, x, rate, tol, most)`: run gradient descent on a function of one variable, whose derivative is `slope`, from `x`, and return how many steps it takes until the size of the derivative is at most `tol`. Return `None` if `most` steps are not enough. A start that already meets `tol` takes 0 steps.",
    question: {
      kind: "code",
      fileName: "steps.py",
      starterCode: `def steps_to(slope, x, rate, tol, most):
    return most
`,
      tests: `def test_already_there():
    expect_equal(steps_to(lambda x: 2 * x, 0.0, 0.1, 1e-6, 10), 0)


def test_halving_each_time():
    expect_equal(steps_to(lambda x: x, 8.0, 0.5, 1.0, 100), 3)


def test_from_the_other_side():
    expect_equal(steps_to(lambda x: x, -8.0, 0.5, 1.0, 100), 3)


def test_one_step_lands_on_it():
    expect_equal(steps_to(lambda x: 2 * (x - 3), 10.0, 0.5, 1e-9, 5), 1)


def test_exactly_as_many_as_allowed():
    expect_equal(steps_to(lambda x: x, 8.0, 0.5, 1.0, 3), 3)


def test_not_enough_steps():
    expect_equal(steps_to(lambda x: x, 8.0, 0.5, 1.0, 2), None)


def test_running_away():
    expect_equal(steps_to(lambda x: x, 1.0, 3.0, 0.1, 20), None)


def test_a_flat_minimum_is_slow():
    expect_equal(steps_to(lambda x: 4 * x ** 3, 1.0, 0.08, 1e-3, 10000) > 100, True)
`,
    },
    solution: `def steps_to(slope, x, rate, tol, most):
    for step in range(most + 1):
        g = slope(x)
        if abs(g) <= tol:
            return step
        x = x - rate * g
    return None
`,
    hints: [
      "Check the size of the slope before taking a step, so a start that is good enough takes 0.",
      "Allow the check once more after the last step.",
    ],
  }),
  written({
    id: "gda-nonconvex-prove",
    concept: "opt.convergence-rates",
    mode: "reasoning",
    difficulty: 1,
    slot: "gda-prove",
    ...proof(
      "Let $f: \\mathbb{R}^n \\to \\mathbb{R}$ be $L$-smooth, not necessarily convex, with $f(x) \\ge f^*$ for every $x$. Gradient descent takes $x_{j+1} = x_j - \\frac1L\\nabla f(x_j)$. Using the quadratic upper bound for $L$-smooth functions, prove that for every $k \\ge 1$, $\\min_{0 \\le j < k}\\|\\nabla f(x_j)\\|^2 \\le \\frac{2L(f(x_0) - f^*)}{k}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows each step lowers f by at least the squared gradient over 2L, adds these over k steps so the values telescope, and bounds the smallest term by the average.",
            concepts: ["opt.convergence-rates"],
          },
          {
            criterion: "justified",
            guide:
              "Puts y = x − g/L into the upper bound to get f(x⁺) ≤ f(x) − ‖g‖²/L + ‖g‖²/(2L) = f(x) − ‖g‖²/(2L); sums to (1/2L)Σ‖gⱼ‖² ≤ f(x₀) − f(x_k) ≤ f(x₀) − f*; and uses k·min ≤ sum.",
            concepts: ["opt.smoothness", "opt.convergence-rates"],
          },
          {
            criterion: "definitions",
            guide: "Uses smoothness only through the stated upper bound, and never uses convexity, which is not given.",
            concepts: ["opt.smoothness"],
          },
          {
            criterion: "conclusion",
            guide: "Rearranges to the stated bound for every k ≥ 1.",
            concepts: ["opt.convergence-rates"],
          },
        ],
        solution: [
          "Write $g_j = \\nabla f(x_j)$. The quadratic upper bound with $x = x_j$ and $y = x_{j+1} = x_j - g_j/L$ gives $f(x_{j+1}) \\le f(x_j) - \\frac1L\\|g_j\\|^2 + \\frac{L}{2}\\cdot\\frac{1}{L^2}\\|g_j\\|^2 = f(x_j) - \\frac{1}{2L}\\|g_j\\|^2$.",
          "So $\\frac{1}{2L}\\|g_j\\|^2 \\le f(x_j) - f(x_{j+1})$. Adding over $j = 0, \\dots, k - 1$, the right side telescopes: $\\frac{1}{2L}\\sum_{j<k}\\|g_j\\|^2 \\le f(x_0) - f(x_k) \\le f(x_0) - f^*$.",
          "The smallest of $k$ numbers is at most their average, so $k\\min_{j<k}\\|g_j\\|^2 \\le \\sum_{j<k}\\|g_j\\|^2 \\le 2L(f(x_0) - f^*)$.",
          "Dividing by $k$ gives the claim. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let g_j = ∇f(x_j). With y = x_j − g_j/L the upper bound gives f(x_{j+1}) ≤ f(x_j) − ‖g_j‖²/L + ‖g_j‖²/(2L) = f(x_j) − ‖g_j‖²/(2L).",
              "Sum over j from 0 to k − 1: (1/2L)Σ‖g_j‖² ≤ f(x_0) − f(x_k) ≤ f(x_0) − f*.",
              "Each term is at least the minimum, so (k/2L)·min‖g_j‖² ≤ f(x_0) − f*.",
              "Hence min‖g_j‖² ≤ 2L(f(x_0) − f*)/k.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the one-step gain quoted",
            answer: [
              "Each step at rate 1/L lowers f by at least ‖g_j‖²/(2L).",
              "The total fall over k steps is at most f(x_0) − f*, since f is never below f*.",
              "So the k gains average at most (f(x_0) − f*)/k, and the smallest is at most the average, which gives the bound.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes convexity",
            answer: [
              "Since f is convex, f(x_k) − f* ≤ L‖x_0 − x*‖²/(2k).",
              "A small error means a small gradient, so the gradient is at most 2L(f(x_0) − f*)/k.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Put one step of descent into the quadratic upper bound.",
          "Add up what the steps gain: the values telescope.",
        ],
      },
    ),
  }),

  // Linear convergence.
  written({
    id: "gda-kappa",
    concept: "opt.linear-convergence",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "gda-linear",
    prompt: "$f$ is 60-smooth and 3-strongly convex. What is its condition number $\\kappa$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["180", "57", "0.05"],
    explanation: "κ is L over μ: 60/3 = 20.",
    hints: ["κ is a ratio of the two constants.", "It is never less than 1."],
    check: optpy("F(60, 3)"),
  }),
  written({
    id: "gda-factor",
    concept: "opt.linear-convergence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gda-linear",
    prompt:
      "$L = 20$ and $\\mu = 5$. By what factor does one step at $\\eta = 1/L$ multiply the error $f(x) - f^*$, at most?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    wrong: ["0.25", "0.6", "4"],
    explanation: "The factor is 1 − μ/L = 1 − 5/20 = 0.75.",
    hints: ["The factor is 1 − 1/κ.", "Work out κ first."],
    check: optpy("1 - F(5, 20)"),
  }),
  written({
    id: "gda-after-two",
    concept: "opt.linear-convergence",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gda-linear",
    prompt: "$\\kappa = 10$ and $f(x_0) - f^* = 100$. What does the theorem bound $f(x_2) - f^*$ by?",
    question: { kind: "number" },
    key: { kind: "number", value: 81 },
    wrong: ["80", "90", "98"],
    explanation: "Each step multiplies the bound by 1 − 1/10 = 0.9, so two steps give 100 × 0.81 = 81.",
    hints: ["The factor for one step is 1 − 1/κ.", "Apply it twice."],
    check: optpy("100 * (1 - F(1, 10)) ** 2"),
  }),
  written({
    id: "gda-gradient-error",
    concept: "opt.linear-convergence",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gda-linear",
    prompt:
      "$f$ is 2-strongly convex, and at $x$ the gradient has length 4. What is the largest that $f(x) - f^*$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["8", "16", "2"],
    explanation: "The squared gradient is at least 2μ times the error, so the error is at most 16/(2 × 2) = 4.",
    hints: ["A small gradient means a small error on a strongly convex function.", "Divide the squared length by 2μ."],
    check: optpy("F(4 ** 2, 2 * 2)"),
  }),
  written({
    id: "gda-doubling",
    concept: "opt.linear-convergence",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gda-linear",
    prompt:
      "The bound asks for 300 steps when $\\kappa = 25$. For the same accuracy from the same starting error, how many when $\\kappa = 100$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1200 },
    wrong: ["600", "300", "4800"],
    explanation:
      "The number of steps is κ times a logarithm that has not changed, so four times κ takes four times the steps.",
    hints: ["The number of steps is κ ln of a ratio.", "Only κ has changed."],
    check: optpy("300 * F(100, 25)"),
  }),
  written({
    id: "gda-digits",
    concept: "opt.linear-convergence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "gda-linear",
    prompt:
      "$\\kappa = 200$. With $k = \\kappa \\ln\\frac{f(x_0) - f^*}{\\varepsilon}$, how many steps bring an error of 1 down to $10^{-3}$, rounded up?",
    question: { kind: "number" },
    key: { kind: "number", value: 1382 },
    explanation: "200 × ln 1000 = 200 × 6.9078 ≈ 1381.6, so 1382 steps are enough.",
    hints: ["The ratio is 1000.", "ln 1000 ≈ 6.908."],
    check: optpy("math.ceil(200 * math.log(1000))"),
  }),
  written({
    id: "gda-distance-bound",
    concept: "opt.linear-convergence",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "gda-linear",
    prompt:
      "$f$ is 4-strongly convex with minimiser $x^*$, and $f(x) - f^* = 0.5$. What is the largest that $\\|x - x^*\\|$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "Strong convexity at x*, where the gradient is 0, gives f(x) − f* ≥ (4/2)‖x − x*‖². So ‖x − x*‖² ≤ 0.25, and the distance is at most 0.5.",
    hints: [
      "Use the definition of strong convexity from the minimiser, where the gradient is 0.",
      "Then take a square root.",
    ],
    check: optpy('math.sqrt(F("0.5") / F(4, 2))'),
  }),
  written({
    id: "gda-crossover",
    concept: "opt.linear-convergence",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "gda-linear",
    prompt:
      "One bound on an error is $\\frac{100}{k}$ and another $100 \\times 0.9^k$. What is the smallest whole number $k \\ge 2$ at which the second is at most the first?",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    explanation:
      "The second is at most the first once k × 0.9^k ≤ 1. At k = 33 the product is about 1.02, and at k = 34 about 0.946.",
    hints: ["You need k × 0.9^k to be at most 1.", "Try values of k between 30 and 40."],
    check: optpy("next(k for k in range(2, 200) if k * F(9, 10) ** k <= 1)"),
  }),
  written({
    id: "gda-pl-prove",
    concept: "opt.linear-convergence",
    mode: "reasoning",
    difficulty: 1,
    slot: "gda-prove",
    ...proof(
      "Let $f$ be differentiable and $\\mu$-strongly convex on $\\mathbb{R}^n$, and let $x^*$ be a point with $\\nabla f(x^*) = 0$. Prove that $f(x) \\ge f(x^*) + \\frac{\\mu}{2}\\|x - x^*\\|^2$ for every $x$, that $x^*$ is the only minimiser, and that $\\|\\nabla f(x)\\| \\ge \\frac{\\mu}{2}\\|x - x^*\\|$ for every $x$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the inequality that defines μ-strong convexity, at the right base point each time: x* for the first claim and x for the third.",
            concepts: ["opt.smoothness"],
          },
          {
            criterion: "strategy",
            guide:
              "Uses ∇f(x*) = 0 at base x* for the first two claims, and for the third uses the inequality at base x, with f(x*) ≤ f(x) and Cauchy–Schwarz.",
            concepts: ["opt.linear-convergence"],
          },
          {
            criterion: "justified",
            guide:
              "f(x) ≥ f(x*) + 0 + (μ/2)‖x − x*‖², which exceeds f(x*) for x ≠ x*. At base x: f(x*) ≥ f(x) + ∇f(x)·(x* − x) + (μ/2)‖x − x*‖², so (μ/2)‖x − x*‖² ≤ ∇f(x)·(x − x*) ≤ ‖∇f(x)‖‖x − x*‖, and dividing needs x ≠ x*, the case x = x* being trivial.",
            concepts: ["opt.linear-convergence", "la.cauchy-schwarz"],
          },
          { criterion: "conclusion", guide: "States all three claims.", concepts: ["opt.linear-convergence"] },
        ],
        solution: [
          "Strong convexity at the base point $x^*$, where the gradient is 0, reads $f(x) \\ge f(x^*) + 0 + \\frac{\\mu}{2}\\|x - x^*\\|^2$, the first claim.",
          "For $x \\ne x^*$ the last term is positive, so $f(x) > f(x^*)$, and $x^*$ is the only minimiser.",
          "Now take the base point $x$ and the other point $x^*$: $f(x^*) \\ge f(x) + \\nabla f(x)^{\\mathsf T}(x^* - x) + \\frac{\\mu}{2}\\|x - x^*\\|^2$.",
          "As $f(x) \\ge f(x^*)$, this gives $\\frac{\\mu}{2}\\|x - x^*\\|^2 \\le \\nabla f(x)^{\\mathsf T}(x - x^*) \\le \\|\\nabla f(x)\\|\\,\\|x - x^*\\|$, by Cauchy–Schwarz.",
          "If $x \\ne x^*$, dividing by $\\|x - x^*\\|$ gives the third claim, and if $x = x^*$ both sides are 0. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Adding the strong convexity inequality at x and at x* gives the stronger bound ‖∇f(x)‖ ≥ μ‖x − x*‖, which implies the third claim.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "At base x*, f(x) ≥ f(x*) + ∇f(x*)·(x − x*) + (μ/2)‖x − x*‖² = f(x*) + (μ/2)‖x − x*‖².",
              "If x ≠ x* this is more than f(x*), so x* is the unique minimiser.",
              "At base x: f(x*) ≥ f(x) + ∇f(x)·(x* − x) + (μ/2)‖x − x*‖², and f(x) ≥ f(x*), so (μ/2)‖x − x*‖² ≤ ∇f(x)·(x − x*).",
              "By Cauchy–Schwarz that is at most ‖∇f(x)‖‖x − x*‖. Divide by ‖x − x*‖ when it is not 0; when it is, both sides are 0.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the case x = x* left out",
            answer: [
              "Using ∇f(x*) = 0, f(x) ≥ f(x*) + (μ/2)‖x − x*‖², so x* is the only minimiser.",
              "Swapping the points, 0 ≥ f(x*) − f(x) ≥ ∇f(x)·(x* − x) + (μ/2)‖x − x*‖².",
              "So (μ/2)‖x − x*‖² ≤ ‖∇f(x)‖‖x − x*‖ and dividing gives ‖∇f(x)‖ ≥ (μ/2)‖x − x*‖.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a Hessian assumed",
            answer: [
              "f has a Hessian with eigenvalues at least μ, so f(x) = f(x*) + (μ/2)‖x − x*‖².",
              "So ∇f(x) = μ(x − x*), and its length is μ‖x − x*‖, which is at least half of that.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Use the definition twice, once from x* and once from x.",
          "Cauchy–Schwarz turns a dot product into a product of lengths.",
        ],
      },
    ),
  }),
];
