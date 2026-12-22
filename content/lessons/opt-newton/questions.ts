import "server-only";
import { proof } from "@/content/make";
import { optpy } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Newton's method and quasi-Newton. */
export const questions = [
  // Newton's method.
  written({
    id: "nwt-one-variable",
    concept: "opt.newton",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "nw-newton",
    prompt: "At $x = 5$, $f'(x) = 6$ and $f''(x) = 3$. Where does a Newton step for minimising $f$ go?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["7", "4.5", "-1"],
    explanation: "The step is −f′/f″ = −6/3 = −2, so it goes to 3.",
    hints: ["Divide the slope by the curvature.", "Move against it."],
    check: optpy("newton(lambda x: 6 * (x - 5) + 3 * (x - 5) ** 2 / 2, [5])[0]"),
  }),
  written({
    id: "nwt-quadratic",
    concept: "opt.newton",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "nw-newton",
    prompt: "A quadratic has $\\kappa = 10^4$. From any start, how many full Newton steps reach its minimum?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "100", "10000"],
    explanation:
      "The second-order model of a quadratic is the quadratic itself, so one step lands on its minimum, whatever κ is.",
    hints: ["What does Newton's method minimise at each step?", "How does that compare with the function here?"],
    check: optpy("next(k for k in range(9) if newton(lambda x, y: x * x / 2 + 5000 * y * y, [3, -7], k) == [0, 0])"),
  }),
  written({
    id: "nwt-digits",
    concept: "opt.newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nw-newton",
    prompt:
      "Newton's method is converging quadratically, with each error the square of the last. The error is now $10^{-3}$. It will be $10^{-k}$ after two more steps. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["6", "9", "5"],
    explanation: "Squaring once gives 10⁻⁶ and again 10⁻¹²: the number of correct digits doubles each step.",
    hints: ["Square the error once for each step.", "Squaring a power of 10 doubles its exponent."],
    check: optpy("round(-math.log10((1e-3 ** 2) ** 2), 9)"),
  }),
  written({
    id: "nwt-entries",
    concept: "opt.newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nw-newton",
    prompt: "A function has 1000 variables. Its Hessian is symmetric. How many different entries must be worked out?",
    question: { kind: "number" },
    key: { kind: "number", value: 500500 },
    wrong: ["1000000", "499500", "2000"],
    explanation: "The diagonal has 1000 entries and the part above it 1000 × 999/2 = 499,500, so 500,500 in all.",
    hints: ["Entries below the diagonal repeat those above it.", "It is n(n + 1)/2."],
    check: optpy("sum(range(1, 1001))"),
  }),
  written({
    id: "nwt-negative",
    concept: "opt.newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nw-newton",
    prompt: "At $x$ the Hessian has one negative eigenvalue. What can a plain Newton step do?",
    question: {
      kind: "choice",
      options: [
        "Nothing: the equation for the step has no solution",
        "It is the same as a step of gradient descent",
        "It always lands on the minimum in one step",
        "Move towards a saddle point, where the model is flat but not lowest",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The step still solves H p = −∇f, so it goes to the point where the model's gradient is 0. With a negative eigenvalue that point is a saddle or a maximum of the model.",
    hints: ["The step goes where the model's gradient is 0.", "Is that point always the model's lowest?"],
  }),
  written({
    id: "nwt-two-variables",
    concept: "opt.newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "nw-newton",
    prompt:
      "At $x = (4, 4)$, $\\nabla f(x) = (5, 5)$ and $H(x) = \\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is the first coordinate of the point after one Newton step?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "Solve 2p₁ + p₂ = −5 and p₁ + 3p₂ = −5: p = (−2, −1). So the point is (2, 3).",
    hints: ["Solve H p = −∇f, two equations in two unknowns.", "Then add p to x."],
    check: optpy("4 - solve([[2, 1], [1, 3]], [5, 5])[0]"),
  }),
  written({
    id: "nwt-bound",
    concept: "opt.newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "nw-newton",
    prompt:
      "Near its minimiser a function has $\\mu = 2$ and $M = 8$. The error $\\|x - x^*\\|$ is 0.05. What does the theorem bound the next error by?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.005 },
    explanation: "M/(2μ) = 8/4 = 2, and 2 × 0.05² = 2 × 0.0025 = 0.005.",
    hints: ["The bound is M/(2μ) times the squared error.", "Square the error before you multiply."],
    check: optpy("F(8, 2 * 2) * F(5, 100) ** 2"),
  }),
  written({
    id: "nwt-log",
    concept: "opt.newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nw-newton",
    prompt: "$f(x) = x - \\ln x$ for $x > 0$. Take one Newton step from $x = 0.5$. Where does it go?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation: "f′ = 1 − 1/x = −1 and f″ = 1/x² = 4, so the step is 1/4 and the point 0.75. The minimum is at 1.",
    hints: ["Work out both derivatives at 0.5.", "The step is −f′/f″."],
    check: optpy("round(float(0.5 - d(lambda x: x - math.log(x), [0.5], 0) / d(lambda x: 1 - 1 / x, [0.5], 0)), 6)"),
  }),
  written({
    id: "nwt-code",
    concept: "opt.newton",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nw-newton",
    prompt:
      "Define `newton(grad, hess, x, tol, most)` for a function of two variables. `grad(x)` returns a list of two numbers and `hess(x)` a list of two rows. Take full Newton steps until the gradient's length is at most `tol`, and return the tuple `(x, steps)` with the point as a list and the number of steps taken. Stop after `most` steps. If the Hessian is not positive definite where a step is needed, raise a `ValueError`.",
    question: {
      kind: "code",
      fileName: "newton.py",
      starterCode: `import math


def newton(grad, hess, x, tol, most):
    return list(x), 0
`,
      tests: `import math


def bowl_grad(p):
    return [2 * p[0] + p[1] - 1, p[0] + 3 * p[1] + 2]


def bowl_hess(p):
    return [[2, 1], [1, 3]]


def test_a_quadratic_takes_one_step():
    x, steps = newton(bowl_grad, bowl_hess, [10.0, -20.0], 1e-9, 50)
    expect_equal(steps, 1)
    expect_close(x[0], 1.0)
    expect_close(x[1], -1.0)


def test_already_there():
    x, steps = newton(bowl_grad, bowl_hess, [1.0, -1.0], 1e-9, 50)
    expect_equal(steps, 0)


def test_a_curved_function():
    grad = lambda p: [math.exp(p[0]) - 2, 4 * p[1]]
    hess = lambda p: [[math.exp(p[0]), 0], [0, 4]]
    x, steps = newton(grad, hess, [0.0, 3.0], 1e-10, 50)
    expect_equal(abs(x[0] - math.log(2)) < 1e-9, True)
    expect_equal(steps, 5)


def test_stops_when_told():
    grad = lambda p: [4 * p[0] ** 3, p[1]]
    hess = lambda p: [[12 * p[0] ** 2, 0], [0, 1]]
    x, steps = newton(grad, hess, [3.0, 1.0], 1e-12, 2)
    expect_equal(steps, 2)
    expect_close(x[0], 4 / 3)


def test_a_saddle_is_refused():
    with expect_raises(ValueError):
        newton(lambda p: [p[0], -p[1]], lambda p: [[1, 0], [0, -1]], [1.0, 1.0], 1e-9, 5)


def test_two_negative_eigenvalues_are_refused():
    with expect_raises(ValueError):
        newton(lambda p: [-p[0], -p[1]], lambda p: [[-1, 0], [0, -1]], [1.0, 1.0], 1e-9, 5)
`,
    },
    solution: `import math


def newton(grad, hess, x, tol, most):
    x = list(x)
    for steps in range(most + 1):
        g = grad(x)
        if math.hypot(*g) <= tol or steps == most:
            return x, steps
        (a, b), (c, d) = hess(x)
        det = a * d - b * c
        if a <= 0 or det <= 0:
            raise ValueError("the Hessian is not positive definite")
        x = [x[0] - (d * g[0] - b * g[1]) / det, x[1] - (a * g[1] - c * g[0]) / det]
`,
    hints: [
      "A symmetric 2 by 2 matrix is positive definite when its first entry and its determinant are positive.",
      "Check the gradient before each step, so a start that is good enough takes none.",
    ],
  }),

  // Backtracking line search.
  written({
    id: "lns-downhill",
    concept: "opt.line-search",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "nw-line",
    prompt: "$\\nabla f(x) = (2, -1)$. Along which direction $p$ does $f$ fall at first?",
    question: { kind: "choice", options: ["$(1, 1)$", "$(1, 3)$", "$(1, 2)$", "$(3, 2)$"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The slope along p is the dot product with the gradient: 1, −1, 0 and 4. Only (1, 3) gives a negative one.",
    hints: ["Take the dot product of each direction with the gradient.", "Downhill means a negative one."],
  }),
  written({
    id: "lns-threshold",
    concept: "opt.line-search",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nw-line",
    prompt:
      "$f(x) = 10$, $\\nabla f(x)^{\\mathsf T}p = -8$ and $c = 0.1$. What is the largest $f(x + tp)$ that the Armijo condition accepts at $t = 0.5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.6 },
    wrong: ["6", "9.2", "10.4"],
    explanation: "10 + 0.1 × 0.5 × (−8) = 10 − 0.4 = 9.6.",
    hints: ["The condition compares with f(x) plus c times t times the slope along p.", "The slope is negative."],
    check: optpy("10 + F(1, 10) * F(1, 2) * -8"),
  }),
  written({
    id: "lns-halving",
    concept: "opt.line-search",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "nw-line",
    prompt:
      "Backtracking starts at $t = 1$ and halves. The Armijo condition holds exactly when $t \\le 0.3$. Which $t$ is accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.3", "0.5", "0.125"],
    explanation: "It tries 1, 0.5 and then 0.25, the first that is at most 0.3.",
    hints: ["List the values it tries.", "It stops at the first that passes."],
    check: optpy("next(F(1, 2) ** k for k in range(20) if F(1, 2) ** k <= F(3, 10))"),
  }),
  written({
    id: "lns-sure",
    concept: "opt.line-search",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "nw-line",
    prompt: "$f$ is 5-smooth, $p = -\\nabla f(x)$ and $c = 0.1$. Up to which $t$ is the Armijo condition sure to hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.36 },
    wrong: ["0.2", "0.4", "0.04"],
    explanation: "It holds for every t up to 2(1 − c)/L = 1.8/5 = 0.36.",
    hints: ["Compare the quadratic upper bound with the condition.", "The limit is 2(1 − c)/L."],
    check: optpy("2 * (1 - F(1, 10)) / 5"),
  }),
  written({
    id: "lns-why",
    concept: "opt.line-search",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nw-line",
    prompt: "Why does the Armijo condition ask for more than $f(x + tp) < f(x)$?",
    question: {
      kind: "choice",
      options: [
        "Because values can fall for ever and still close in on a point that is not a minimum",
        "Because $f$ might not be differentiable at $x + tp$",
        "Because it guarantees that $t = 1$ is accepted",
        "Because the fall must be at least as large as the slope promises",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Falls that shrink too fast can stall anywhere. Asking for a share c of the promised fall ties each gain to the step and the slope, so the steps can only stall where the slope is 0.",
    hints: ["Think of the points 1 + 1/2, 1 + 1/4, 1 + 1/8 on f(x) = x².", "What do those falls lack?"],
  }),
  written({
    id: "lns-square-length",
    concept: "opt.line-search",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "nw-line",
    prompt:
      "$f(x) = 30$, $\\nabla f(x) = (3, 4)$ and $p = -\\nabla f(x)$. With $c = 0.2$, what is the largest $f(x + tp)$ that the Armijo condition accepts at $t = 0.5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 27.5 },
    explanation: "The slope along p is −(9 + 16) = −25. So the limit is 30 − 0.2 × 0.5 × 25 = 27.5.",
    hints: [
      "With p = −∇f, the slope along p is minus the squared length.",
      "Then take the share c of the fall promised at t.",
    ],
    check: optpy("30 - F(1, 5) * F(1, 2) * dot([3, 4], [3, 4])"),
  }),
  written({
    id: "lns-run",
    concept: "opt.line-search",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "nw-line",
    prompt:
      "Minimise $f(x) = 2x^2$ from $x = 1$ along $p = -f'(1)$, backtracking from $t = 1$ by halving with $c = 0.1$. Which $t$ is accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "p = −4, so the condition is 2(1 − 4t)² ≤ 2 − 1.6t. At t = 1 it is 18 ≤ 0.4 and at 0.5 it is 2 ≤ 1.2, both false. At 0.25 it is 0 ≤ 1.6, which holds.",
    hints: ["Work out p, and the slope along it.", "Test t = 1, then 0.5, and so on."],
    check: optpy(
      "next(F(1, 2) ** k for k in range(20) if 2 * (1 - 4 * F(1, 2) ** k) ** 2 <= 2 + F(1, 10) * F(1, 2) ** k * 4 * -4)",
    ),
  }),
  written({
    id: "lns-least",
    concept: "opt.line-search",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nw-line",
    prompt:
      "$f$ is 100-smooth. Backtracking along $-\\nabla f(x)$ from $t = 1$ halves each time, with $c = 0.1$. By the theorem, what is $t$ sure to be at least, when it stops?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.009 },
    explanation:
      "The condition holds for every t up to 1.8/100 = 0.018. The last refused t was above that, so the accepted one is above half of it: 0.009.",
    hints: ["Up to which t is the condition sure to hold?", "The accepted t is half the last refused one."],
    check: optpy("F(1, 2) * 2 * (1 - F(1, 10)) / 100"),
  }),
  written({
    id: "lns-code",
    concept: "opt.line-search",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nw-line",
    prompt:
      "Define `backtrack(f, x, g, p, c, shrink)`: `f` takes a point as a list, `g` is its gradient at `x`, and `p` is a direction. Return the first `t` among 1, `shrink`, `shrink` squared and so on that meets the Armijo condition. If `p` does not point downhill, raise a `ValueError`.",
    question: {
      kind: "code",
      fileName: "backtrack.py",
      starterCode: `def backtrack(f, x, g, p, c, shrink):
    return 1.0
`,
      tests: `def bowl(v):
    return 2 * v[0] ** 2 + v[1] ** 2


def test_a_good_first_try():
    expect_equal(backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [-1.0, 0.0], 0.1, 0.5), 1.0)


def test_halving_twice():
    expect_equal(backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [-4.0, 0.0], 0.1, 0.5), 0.25)


def test_two_variables():
    expect_equal(backtrack(bowl, [1.0, 3.0], [4.0, 6.0], [-4.0, -6.0], 0.1, 0.5), 0.5)


def test_another_factor():
    expect_close(backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [-4.0, 0.0], 0.1, 0.8), 0.8 ** 4)


def test_a_fall_that_is_too_small_is_refused():
    expect_equal(backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [-1.9, 0.0], 0.1, 0.5), 0.5)


def test_a_larger_share_asks_for_more():
    expect_equal(backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [-1.0, 0.0], 0.6, 0.5), 0.5)


def test_uphill_is_refused():
    with expect_raises(ValueError):
        backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [1.0, 0.0], 0.1, 0.5)


def test_level_is_refused():
    with expect_raises(ValueError):
        backtrack(bowl, [1.0, 0.0], [4.0, 0.0], [0.0, 1.0], 0.1, 0.5)
`,
    },
    solution: `def backtrack(f, x, g, p, c, shrink):
    slope = sum(a * b for a, b in zip(g, p))
    if slope >= 0:
        raise ValueError("p does not point downhill")
    start = f(x)
    t = 1.0
    while f([a + t * b for a, b in zip(x, p)]) > start + c * t * slope:
        t = t * shrink
    return t
`,
    hints: ["The slope along p is the dot product of g and p.", "Keep shrinking while the condition fails."],
  }),

  // BFGS and L-BFGS.
  written({
    id: "qnw-secant",
    concept: "opt.quasi-newton",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "nw-quasi",
    prompt:
      "In one variable, a step went from $x = 2$ to $x = 5$, and $f'$ rose from 4 to 10. What curvature does the secant condition read off?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.5", "6", "10"],
    explanation: "The change in slope over the change in x: (10 − 4)/(5 − 2) = 2.",
    hints: ["Curvature is how fast the slope changes.", "Divide y by s."],
    check: optpy("F(10 - 4, 5 - 2)"),
  }),
  written({
    id: "qnw-pairs",
    concept: "opt.quasi-newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nw-quasi",
    prompt:
      "L-BFGS runs on 3 million variables and keeps the last 10 pairs $(s, y)$. How many million numbers does it store for them?",
    question: { kind: "number" },
    key: { kind: "number", value: 60 },
    wrong: ["30", "20", "300"],
    explanation: "Each pair is two vectors of 3 million numbers: 10 × 2 × 3 = 60 million.",
    hints: ["How many vectors are in a pair?", "It is 2mn."],
    check: optpy("2 * 10 * 3"),
  }),
  written({
    id: "qnw-cost",
    concept: "opt.quasi-newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nw-quasi",
    prompt: "The number of variables grows 10 times. By what factor does the work of one BFGS update grow?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["1000", "10", "20"],
    explanation:
      "The update changes every entry of an n by n matrix, about n² operations, so the work grows 100 times. Newton's solve would grow 1000 times.",
    hints: ["What size of matrix does the update change?", "Compare n² before and after."],
    check: optpy("F((10 * 7) ** 2, 7 ** 2)"),
  }),
  written({
    id: "qnw-curvature",
    concept: "opt.quasi-newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nw-quasi",
    prompt:
      "A step is $s = (1, 2)$ and the gradient changes by $y = (4, -1)$. What is $y^{\\mathsf T}s$, which must be positive for the BFGS update to keep $C$ positive definite?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["6", "-2", "8"],
    explanation: "4 × 1 + (−1) × 2 = 2, which is positive, so the update is safe.",
    hints: ["Multiply matching entries and add.", "Mind the sign of the second entry."],
    check: optpy("dot([4, -1], [1, 2])"),
  }),
  written({
    id: "qnw-noise",
    concept: "opt.quasi-newton",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nw-quasi",
    prompt: "Why is BFGS rarely used with mini-batches?",
    question: {
      kind: "choice",
      options: [
        "It needs the exact Hessian",
        "It cannot use a line search",
        "The change in the gradient is mostly noise when the two gradients come from different examples",
        "Its matrix is never positive definite",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "y is a difference of two gradients. If the batch changes in between, the difference measures the change of examples as well as the curvature, and close to the minimum mostly the examples.",
    hints: ["What does BFGS learn the curvature from?", "What else changes between two mini-batch gradients?"],
  }),
  written({
    id: "qnw-secant-step",
    concept: "opt.quasi-newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nw-quasi",
    prompt:
      "Minimising a function of one variable, a step went from $x = 1$, where $f' = -6$, to $x = 3$, where $f' = 2$. Where does the next quasi-Newton step go, with $t = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation: "C = s/y = 2/8 = 0.25, so the step is −0.25 × 2 = −0.5, to 2.5.",
    hints: ["Work out s and y, then C = s/y.", "Step by −C times the latest slope."],
    check: optpy("3 - F(3 - 1, 2 - -6) * 2"),
  }),
  written({
    id: "qnw-update",
    concept: "opt.quasi-newton",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "nw-quasi",
    prompt: "BFGS has $C = I$, and then $s = (1, 0)$ and $y = (2, 1)$. What is the top left entry of the new $C$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation:
      "r = 1/2. The first row of I − r s yᵀ is (0, −1/2), so the first term's top left entry is 1/4. Adding r × 1 × 1 = 1/2 gives 3/4.",
    hints: [
      "Work out r, then the matrix I − r s yᵀ.",
      "With C = I, the first term is that matrix times its transpose.",
    ],
    check: optpy("bfgs(eye(2), [1, 0], [2, 1])[0][0]"),
  }),
  written({
    id: "qnw-condition",
    concept: "opt.quasi-newton",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "nw-quasi",
    prompt:
      "After a BFGS update with $s = (3, -2)$ and $y = (1, 1)$, what is the sum of the entries in the first row of $C$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The secant condition says C y = s. With y = (1, 1), the first entry of C y is the sum of C's first row, so it is 3.",
    hints: ["You do not need the old C.", "What does C y equal after the update?"],
    check: optpy("sum(bfgs([[2, 1], [1, 5]], [3, -2], [1, 1])[0])"),
  }),
  written({
    id: "qnw-prove",
    concept: "opt.quasi-newton",
    mode: "reasoning",
    difficulty: 1,
    slot: "nw-prove",
    ...proof(
      "Let $C$ be a symmetric positive definite $n \\times n$ matrix, and let $s, y \\in \\mathbb{R}^n$ with $y^{\\mathsf T}s > 0$. With $r = \\frac{1}{y^{\\mathsf T}s}$, let $C^+ = (I - r\\,s\\,y^{\\mathsf T})\\,C\\,(I - r\\,y\\,s^{\\mathsf T}) + r\\,s\\,s^{\\mathsf T}$. Prove that $C^+$ is symmetric and positive definite.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Computes zᵀC⁺z for a vector z ≠ 0 as wᵀCw + r(sᵀz)², with w = (I − r y sᵀ)z, and shows both terms are at least 0 and not both 0.",
            concepts: ["la2.positive-definite", "opt.quasi-newton"],
          },
          {
            criterion: "definitions",
            guide:
              "Checks symmetry with the transpose of a product, and uses zᵀC⁺z > 0 for every z ≠ 0 as the definition of positive definite.",
            concepts: ["la.transpose", "la2.positive-definite"],
          },
          {
            criterion: "justified",
            guide: "Uses r > 0, which is where yᵀs > 0 is needed, and that wᵀCw ≥ 0 with equality only for w = 0.",
            concepts: ["opt.quasi-newton"],
          },
          {
            criterion: "cases",
            guide:
              "Rules out equality: if both terms are 0 then sᵀz = 0, so w = z, and w = 0 forces z = 0, a contradiction.",
            concepts: ["opt.quasi-newton"],
          },
        ],
        solution: [
          "Let $A = I - r\\,y\\,s^{\\mathsf T}$. Then $A^{\\mathsf T} = I - r\\,s\\,y^{\\mathsf T}$, so $C^+ = A^{\\mathsf T}CA + r\\,s\\,s^{\\mathsf T}$. Its transpose is $A^{\\mathsf T}C^{\\mathsf T}A + r\\,s\\,s^{\\mathsf T}$, which is $C^+$ since $C$ is symmetric.",
          "Let $z \\ne 0$ and $w = Az = z - r\\,(s^{\\mathsf T}z)\\,y$. Then $z^{\\mathsf T}C^+z = w^{\\mathsf T}Cw + r\\,(s^{\\mathsf T}z)^2$.",
          "As $C$ is positive definite, $w^{\\mathsf T}Cw \\ge 0$, with equality only if $w = 0$. As $y^{\\mathsf T}s > 0$, $r > 0$, so the second term is at least 0, with equality only if $s^{\\mathsf T}z = 0$.",
          "If both were 0, then $s^{\\mathsf T}z = 0$ would give $w = z$, and $w = 0$ would give $z = 0$, a contradiction. So $z^{\\mathsf T}C^+z > 0$ for every $z \\ne 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Put A = I − r y sᵀ, so C⁺ = AᵀCA + r s sᵀ. Both terms are symmetric because C is.",
              "For z ≠ 0 let w = Az = z − r(sᵀz)y. Then zᵀC⁺z = wᵀCw + r(sᵀz)².",
              "Since r = 1/(yᵀs) > 0 and C is positive definite, both terms are ≥ 0.",
              "If the sum were 0 then sᵀz = 0, so w = z ≠ 0 and wᵀCw > 0, a contradiction. So zᵀC⁺z > 0.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "symmetry only asserted",
            answer: [
              "C⁺ is clearly symmetric.",
              "zᵀC⁺z = wᵀCw + r(sᵀz)² with w = z − r(sᵀz)y, and r > 0 because yᵀs > 0, so this is at least 0.",
              "It is 0 only if w = 0 and sᵀz = 0, but then w = z, so z = 0. Hence C⁺ is positive definite.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, justified: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "equality forgotten",
            answer: [
              "C⁺ = AᵀCA + r s sᵀ is symmetric, with A = I − r y sᵀ.",
              "zᵀC⁺z = (Az)ᵀC(Az) + r(sᵀz)². The first term is positive since C is positive definite, and the second is at least 0.",
              "So zᵀC⁺z > 0 for z ≠ 0.",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 1, cases: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
        ],
        hints: ["Move the outer factors onto z: what is (I − r y sᵀ)z?", "When could both terms be 0 at once?"],
      },
    ),
  }),
];
