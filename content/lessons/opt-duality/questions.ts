import "server-only";
import { proof } from "@/content/make";
import { optpy, optpyq } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Constraints and duality. */
export const questions = [
  // The Lagrangian and the KKT conditions.
  written({
    id: "kkt-idle",
    concept: "opt.kkt",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "du-kkt",
    prompt:
      "At a point that satisfies the KKT conditions, the constraint $g(x) \\le 0$ has $g(x) = -2$. What is its multiplier?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["2", "-2", "0.5"],
    explanation: "By complementary slackness λ × (−2) = 0, so λ = 0. A fence that is not touched does not push.",
    hints: ["Is the constraint active?", "The product of the multiplier and g(x) must be 0."],
    check: optpy("round(zero(lambda l: F(l) * 2), 9)"),
  }),
  written({
    id: "kkt-lower-limit",
    concept: "opt.kkt",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "du-kkt",
    prompt: "Minimise $x^2$ subject to $x \\ge 3$, written as $3 - x \\le 0$. What is the multiplier at the minimum?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "9", "-6"],
    explanation: "The minimum is at x = 3. Stationarity is 2x − λ = 0, so λ = 6.",
    hints: ["Where is the minimum?", "Differentiate x² + λ(3 − x) and set it to 0."],
    check: optpy("grad(lambda x: x * x, [3])[0] / -grad(lambda x: 3 - x, [3])[0]"),
  }),
  written({
    id: "kkt-outside",
    concept: "opt.kkt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "du-kkt",
    prompt: "Minimise $(x - 5)^2$ subject to $x \\le 8$. What is $x^*$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["8", "3", "0"],
    explanation: "Without the constraint the minimum is at 5, which is feasible. So the constraint is idle and x* = 5.",
    hints: ["Where would the minimum be without the constraint?", "Is that point allowed?"],
    check: optpy("min(range(-20, 9), key=lambda x: (x - 5) ** 2)"),
  }),
  written({
    id: "kkt-always",
    concept: "opt.kkt",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "du-kkt",
    prompt: "Which of these do the KKT conditions ask for?",
    question: {
      kind: "choice",
      options: [
        "$\\nabla f(x) = 0$",
        "$\\lambda_i > 0$ for every $i$",
        "$g_i(x) = 0$ for every $i$",
        "$\\lambda_i = 0$ or $g_i(x) = 0$, for each $i$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "Complementary slackness says that each product λᵢgᵢ(x) is 0, so in each pair at least one is 0. Constraints may be idle, multipliers may be 0, and the gradient of f alone need not vanish.",
    hints: ["Think of a ball resting in a fenced field.", "Must it touch every fence?"],
  }),
  written({
    id: "kkt-negative",
    concept: "opt.kkt",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "du-kkt",
    prompt:
      "At a feasible point stationarity holds with $\\lambda = -2$ for an active constraint $g(x) \\le 0$. What does the sign say?",
    question: {
      kind: "choice",
      options: [
        "The point is the minimum",
        "The constraint is idle",
        "The point is not feasible",
        "$f$ falls at first if we step off the constraint into the feasible set",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "Stationarity gives ∇f = 2∇g. Stepping along −∇g goes into the feasible set and lowers f, so the point is not a minimum. The fence would have to pull.",
    hints: ["Write ∇f in terms of ∇g.", "In which direction does g fall, and what does f do along it?"],
  }),
  written({
    id: "kkt-half-plane",
    concept: "opt.kkt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "du-kkt",
    prompt: "Minimise $(x - 4)^2 + (y - 2)^2$ subject to $x + y \\le 2$. What is the multiplier?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "(4, 2) is not feasible, so the constraint is active. x = 4 − λ/2 and y = 2 − λ/2 add up to 6 − λ = 2, so λ = 4 and the point is (2, 0).",
    hints: ["Is the constraint active?", "Write x and y in terms of λ, then use x + y = 2."],
    check: optpy("zero(lambda l: 2 - ((4 - l / 2) + (2 - l / 2)))"),
  }),
  written({
    id: "kkt-corner",
    concept: "opt.kkt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "du-kkt",
    prompt:
      "Minimise $(x - 1)^2 + (y + 2)^2$ subject to $x \\ge 0$ and $y \\ge 0$. What is the multiplier of $y \\ge 0$, written as $-y \\le 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The minimum is at (1, 0): x ≥ 0 is idle and y ≥ 0 is active. Stationarity in y is 2(y + 2) − λ = 0, so λ = 4 at y = 0.",
    hints: ["Which of the two constraints is active?", "Write stationarity for y alone."],
    check: optpy("grad(lambda x, y: (x - 1) ** 2 + (y + 2) ** 2, [1, 0])[1]"),
  }),
  written({
    id: "kkt-logs",
    concept: "opt.kkt",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "du-kkt",
    prompt: "Minimise $-\\ln x - \\ln y$ subject to $x + 2y \\le 12$. What is the multiplier? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    explanation:
      "Stationarity gives 1/x = λ and 1/y = 2λ, so x = 1/λ and 2y = 1/λ. The budget is used up: 2/λ = 12, so λ = 1/6, with x = 6 and y = 3.",
    hints: ["Write stationarity for x and for y.", "More of either always helps, so the constraint is active."],
    check: optpyq("F(1, max(range(1, 12), key=lambda x: x * (12 - x)))"),
  }),
  written({
    id: "kkt-code",
    concept: "opt.kkt",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "du-kkt",
    prompt:
      "Define `nearest(a, w, b)`: solve the problem of minimising $\\frac12\\|x - a\\|^2$ subject to $w^{\\mathsf T}x \\le b$, for lists `a` and `w` with `w` not all zeros. Return the tuple `(x, multiplier)`, with `x` a list.",
    question: {
      kind: "code",
      fileName: "nearest.py",
      starterCode: `def nearest(a, w, b):
    return list(a), 0.0
`,
      tests: `def check(got, x, multiplier):
    expect_equal(len(got[0]), len(x))
    for a, b in zip(got[0], x):
        expect_close(a, b)
    expect_close(got[1], multiplier)


def test_an_idle_constraint():
    check(nearest([1.0, 1.0], [1.0, 1.0], 5.0), [1.0, 1.0], 0.0)


def test_an_active_constraint():
    check(nearest([4.0, 2.0], [1.0, 1.0], 2.0), [2.0, 0.0], 2.0)


def test_a_longer_normal():
    check(nearest([5.0, 0.0], [2.0, 0.0], 4.0), [2.0, 0.0], 1.5)


def test_exactly_on_the_edge():
    check(nearest([1.0, 1.0], [1.0, 1.0], 2.0), [1.0, 1.0], 0.0)


def test_three_variables():
    check(nearest([3.0, 0.0, 0.0], [1.0, 2.0, 2.0], -6.0), [2.0, -2.0, -2.0], 1.0)


def test_the_point_is_left_alone():
    a = [4.0, 2.0]
    nearest(a, [1.0, 1.0], 2.0)
    expect_equal(a, [4.0, 2.0])
`,
    },
    solution: `def nearest(a, w, b):
    over = sum(p * q for p, q in zip(w, a)) - b
    if over <= 0:
        return list(a), 0.0
    multiplier = over / sum(q * q for q in w)
    return [p - multiplier * q for p, q in zip(a, w)], multiplier
`,
    hints: ["Stationarity gives x = a − λw.", "If the constraint is active, put that into wᵀx = b and solve for λ."],
  }),

  // The dual problem.
  written({
    id: "dua-best-price",
    concept: "opt.duality",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "du-dual",
    prompt:
      "A convex problem that meets Slater's condition has the dual function $q(\\lambda) = 6\\lambda - \\lambda^2$. What is $p^*$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["3", "6", "0"],
    explanation: "q is largest at λ = 3, which is allowed, and q(3) = 18 − 9 = 9. By strong duality p* = 9.",
    hints: ["The dual problem maximises q.", "Strong duality makes the two optimal values equal."],
    check: optpy("max(6 * F(l, 10) - F(l, 10) ** 2 for l in range(100))"),
  }),
  written({
    id: "dua-certificate",
    concept: "opt.duality",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "du-dual",
    prompt:
      "A feasible point has $f(x) = 7.5$, and some prices $\\lambda \\ge 0$ give $q(\\lambda) = 5$. By how much, at most, does $f(x)$ exceed the optimal value?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    wrong: ["5", "7.5", "12.5"],
    explanation: "p* is at least q(λ) = 5, so 7.5 is at most 2.5 above it.",
    hints: ["Weak duality puts p* above q(λ).", "Subtract."],
    check: optpy('F("7.5") - 5'),
  }),
  written({
    id: "dua-shape",
    concept: "opt.duality",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "du-dual",
    prompt: "What is always true of the dual function, even when $f$ is not convex?",
    question: {
      kind: "choice",
      options: ["It is convex", "It equals $p^*$ somewhere", "It is never negative", "It is concave"],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "For each x the Lagrangian is affine in the prices, and the least of affine functions is concave. Reaching p* needs more, such as convexity and Slater's condition.",
    hints: ["Fix x. How does L depend on λ?", "What shape is the least of many straight lines?"],
  }),
  written({
    id: "dua-room",
    concept: "opt.duality",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "du-prices",
    prompt:
      "At the optimum the constraint $g(x) \\le 0$ has the multiplier 4. The limit is loosened to $g(x) \\le 0.1$. By about how much does the optimal value of the minimum change?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.4 },
    wrong: ["0.4", "-4", "0"],
    explanation: "It changes by about −λu = −4 × 0.1 = −0.4. More room can only lower a minimum.",
    hints: ["The multiplier is the price of a little more room.", "Can more room make a minimum higher?"],
    check: optpy("-4 * F(1, 10)"),
  }),
  written({
    id: "dua-support",
    concept: "opt.duality",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "du-prices",
    prompt: "In the widest-margin problem, a training point has a multiplier above 0. Where does it lie?",
    question: {
      kind: "choice",
      options: [
        "Exactly on the margin",
        "Anywhere on the right side of the boundary",
        "As far from the boundary as any point of its class",
        "On the wrong side of the boundary",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "By complementary slackness, λᵢ > 0 forces its constraint to be active: yᵢ(wᵀxᵢ + b) = 1, which is the margin.",
    hints: ["Use complementary slackness.", "What does an active constraint say here?"],
  }),
  written({
    id: "dua-value",
    concept: "opt.duality",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "du-dual",
    prompt: "Minimise $x^2$ subject to $2 - x \\le 0$. What is the dual function's value at $\\lambda = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "L = x² + 2(2 − x) is least at x = 1, where it is 1 + 2 = 3. That is below p* = 4, as weak duality says.",
    hints: ["Write L at λ = 2 and minimise it over every x.", "Its minimiser need not be feasible."],
    check: optpy("least(lambda x: x * x + 2 * (2 - x), grid(-5, 5, 100))"),
  }),
  written({
    id: "dua-linear",
    concept: "opt.duality",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "du-dual",
    prompt:
      "Minimise $2x + 3y$ subject to $x + y \\ge 4$, $x \\ge 0$ and $y \\ge 0$. Pricing only the first constraint, $L = 2x + 3y + \\lambda(4 - x - y)$ is minimised over $x, y \\ge 0$. What is the largest value of $q(\\lambda)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "L = 4λ + (2 − λ)x + (3 − λ)y. If λ is above 2 it falls for ever as x grows, so q is −∞. For λ up to 2 the least is at x = y = 0 and q = 4λ, largest at λ = 2: 8. That is p*, at (4, 0).",
    hints: ["Collect the terms in x and in y.", "For which λ does L have a least value?"],
    check: optpy("-lp([-2, -3], [(-1, -1, -4), (-1, 0, 0), (0, -1, 0)])"),
  }),
  written({
    id: "dua-margin",
    concept: "opt.duality",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "du-prices",
    prompt:
      "One training point $x = 3$ has $y = 1$ and another $x = 1$ has $y = -1$. The widest margin minimises $\\frac12w^2$ subject to $y_i(wx_i + b) \\ge 1$. Both points have the same multiplier. What is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "Both constraints are active: 3w + b = 1 and w + b = −1, so w = 1 and b = −2. Stationarity gives w = λ × 3 − λ × 1 = 2λ, so λ = 0.5.",
    hints: ["Both points are on the margin: solve for w and b.", "Then use w = Σ λᵢyᵢxᵢ."],
    check: optpy("solve([[3, 1], [1, 1]], [1, -1])[0] / (3 - 1)"),
  }),
  written({
    id: "dua-prove",
    concept: "opt.duality",
    mode: "reasoning",
    difficulty: 1,
    slot: "du-prove",
    ...proof(
      "Minimise $f(x)$ subject to $g_i(x) \\le 0$ for $i = 1, \\dots, m$, with nothing assumed about convexity. Let $q(\\lambda) = \\inf_x\\left(f(x) + \\sum_i\\lambda_ig_i(x)\\right)$. Suppose $x^*$ is feasible, $\\lambda^* \\ge 0$ and $f(x^*) = q(\\lambda^*)$. Prove that $x^*$ is a minimiser, that $\\lambda^*$ maximises $q$ over all $\\lambda \\ge 0$, and that $\\lambda_i^*g_i(x^*) = 0$ for every $i$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses the chain q(λ) ≤ L(x, λ) ≤ f(x) for feasible x and λ ≥ 0, and the fact that at x*, λ* its two ends are equal.",
            concepts: ["opt.duality"],
          },
          {
            criterion: "justified",
            guide:
              "Each inequality has its reason: q is an infimum over all x, and λᵢgᵢ(x) ≤ 0 because λᵢ ≥ 0 and gᵢ(x) ≤ 0.",
            concepts: ["opt.duality", "opt.kkt"],
          },
          {
            criterion: "cases",
            guide:
              "Proves all three claims. For slackness: Σλᵢ*gᵢ(x*) = 0 is a sum of terms that are each at most 0, so each is 0.",
            concepts: ["opt.kkt"],
          },
          {
            criterion: "conclusion",
            guide: "f(x) ≥ q(λ*) = f(x*) for every feasible x, and q(λ) ≤ f(x*) = q(λ*) for every λ ≥ 0.",
            concepts: ["opt.duality"],
          },
        ],
        solution: [
          "Let $x$ be feasible and $\\lambda \\ge 0$. As $q(\\lambda)$ is an infimum over all points, $q(\\lambda) \\le f(x) + \\sum_i\\lambda_ig_i(x)$. As $\\lambda_i \\ge 0$ and $g_i(x) \\le 0$, each term of the sum is at most 0, so $q(\\lambda) \\le f(x) + \\sum_i\\lambda_ig_i(x) \\le f(x)$. (1)",
          "Take $\\lambda = \\lambda^*$ in (1): for every feasible $x$, $f(x) \\ge q(\\lambda^*) = f(x^*)$. So $x^*$ is a minimiser.",
          "Take $x = x^*$ in (1): for every $\\lambda \\ge 0$, $q(\\lambda) \\le f(x^*) = q(\\lambda^*)$. So $\\lambda^*$ maximises $q$.",
          "Take both: $q(\\lambda^*) \\le f(x^*) + \\sum_i\\lambda_i^*g_i(x^*) \\le f(x^*) = q(\\lambda^*)$. The ends are equal, so $\\sum_i\\lambda_i^*g_i(x^*) = 0$. Every term is at most 0, so every term is 0. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "For feasible x and λ ≥ 0: q(λ) ≤ f(x) + Σλᵢgᵢ(x), since q is the infimum, and this is ≤ f(x), since each λᵢgᵢ(x) ≤ 0.",
              "With λ = λ*: f(x) ≥ q(λ*) = f(x*) for all feasible x, so x* is a minimiser.",
              "With x = x*: q(λ) ≤ f(x*) = q(λ*) for all λ ≥ 0, so λ* is best.",
              "With both, the chain begins and ends at the same number, so Σλᵢ*gᵢ(x*) = 0. All terms are ≤ 0, so all are 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "slackness a little quick",
            answer: [
              "By weak duality q(λ) ≤ f(x) for every feasible x and λ ≥ 0, because L(x, λ) ≤ f(x) there and q(λ) is the least of L.",
              "So f(x) ≥ q(λ*) = f(x*), and q(λ) ≤ f(x*) = q(λ*), which are the first two claims.",
              "Equality in weak duality means λᵢ*gᵢ(x*) = 0 for each i.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "leans on strong duality",
            answer: [
              "Since the problem satisfies strong duality, p* = d*.",
              "f(x*) = q(λ*) so both are optimal, and the KKT conditions give λᵢ*gᵢ(x*) = 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 1, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Write the chain q(λ) ≤ L(x, λ) ≤ f(x), with a reason for each step.",
          "What happens to the chain when its two ends are equal?",
        ],
      },
    ),
  }),
];
