import "server-only";
import { proof } from "@/content/make";
import { optpy } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Regularisation and proximal methods. */
export const questions = [
  // Ridge and lasso.
  written({
    id: "reg-shrink",
    concept: "opt.regularisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rz-penalty",
    prompt:
      "A direction of the data has singular value $\\sigma = 3$. By what factor does ridge with $\\lambda = 3$ multiply the least-squares answer along it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    wrong: ["0.25", "0.5", "0.9"],
    explanation: "σ²/(σ² + λ) = 9/(9 + 3) = 0.75.",
    hints: ["The factor uses σ², not σ.", "It is σ²/(σ² + λ)."],
    check: optpy("F(3 ** 2, 3 ** 2 + 3)"),
  }),
  written({
    id: "reg-ridge-orth",
    concept: "opt.regularisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "rz-penalty",
    prompt:
      "The columns of $A$ are orthonormal, and the least-squares weight is 6. What is ridge's weight with $\\lambda = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "0"],
    explanation: "Ridge divides by 1 + λ: 6/3 = 2.",
    hints: ["Ridge shrinks in proportion.", "With orthonormal columns it divides by 1 + λ."],
    check: optpy("round(zero(lambda w: (w - 6) + 2 * w), 9)"),
  }),
  written({
    id: "reg-lasso-orth",
    concept: "opt.regularisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "rz-penalty",
    prompt:
      "The columns of $A$ are orthonormal, and the least-squares weight is −6. What is the lasso's weight with $\\lambda = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["-2", "-8", "4"],
    explanation: "The lasso moves it towards 0 by λ: −6 + 2 = −4.",
    hints: ["The lasso takes the same amount off every weight.", "Towards 0 means upwards for a negative weight."],
    check: optpy("round(zero(lambda w: (w + 6) + 2 * sgn(w)), 9)"),
  }),
  written({
    id: "reg-all-zero",
    concept: "opt.regularisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rz-penalty",
    prompt: "$A^{\\mathsf T}b = (3, -7, 5)$. What is the smallest $\\lambda$ for which every weight of the lasso is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["5", "15", "3"],
    explanation: "All weights are 0 when λ is at least the largest size of an entry of Aᵀb, which is 7.",
    hints: ["At w = 0, how hard does the data tug on each weight?", "λ must match the hardest tug, whatever its sign."],
    check: optpy("max(abs(v) for v in [3, -7, 5])"),
  }),
  written({
    id: "reg-corner",
    concept: "opt.regularisation",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "rz-penalty",
    prompt: "Why does the lasso set some weights exactly to 0, while ridge does not?",
    question: {
      kind: "choice",
      options: [
        "The lasso's penalty is larger for every weight",
        "Ridge's problem is not convex",
        "The lasso's pull towards 0 does not fade as a weight nears 0",
        "The lasso throws away the smallest columns first",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The slope of |w| is 1 however small w is, so a weight whose data tug by less than λ is held at 0. The slope of w²/2 fades to 0 with w, so ridge's weight stops short of it.",
    hints: ["Compare the slopes of the two penalties near 0.", "Which one is still pulling at a tiny weight?"],
  }),
  written({
    id: "reg-ridge-fit",
    concept: "opt.regularisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "rz-penalty",
    prompt:
      "Fit $y = wx$ by ridge, minimising $\\frac12\\sum(wx_i - y_i)^2 + \\frac\\lambda2w^2$, to the points $(1, 3)$ and $(2, 6)$ with $\\lambda = 5$. What is $w$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    explanation: "Setting the slope to 0, w(Σx² + λ) = Σxy: w = 15/(5 + 5) = 1.5, half the least-squares 3.",
    hints: ["Differentiate, and collect the terms in w.", "You need the sum of x² and the sum of xy."],
    check: optpy("newton(lambda w: ((w - 3) ** 2 + (2 * w - 6) ** 2) / 2 + F(5, 2) * w * w, [0])[0]"),
  }),
  written({
    id: "reg-lasso-fit",
    concept: "opt.regularisation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "rz-penalty",
    prompt:
      "Fit $y = wx$ by the lasso, minimising $\\frac12\\sum(wx_i - y_i)^2 + \\lambda|w|$, to the points $(1, 4)$ and $(2, 8)$ with $\\lambda = 5$. What is $w$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "For w > 0 the slope is 5w − 20 + 5, which is 0 at w = 3. That is positive, as assumed.",
    hints: ["Guess the sign of w, so that |w| has a slope.", "Set the slope to 0, then check the guess."],
    check: optpy("round(zero(lambda w: (w - 4) + 2 * (2 * w - 8) + 5 * sgn(w)), 9)"),
  }),
  written({
    id: "reg-prior",
    concept: "opt.regularisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "rz-penalty",
    prompt:
      "The noise in the data has variance 4, and each weight has a normal prior with mean 0 and variance 0.5. Which $\\lambda$ makes ridge give the most probable weights?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "λ is the noise's variance over the prior's: 4/0.5 = 8. A tighter prior or noisier data asks for more shrinking.",
    hints: ["Take minus the logarithm of likelihood times prior.", "Multiply through by the noise's variance."],
    check: optpy("F(4) / F(1, 2)"),
  }),
  written({
    id: "reg-code",
    concept: "opt.regularisation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rz-penalty",
    prompt:
      "Define `ridge(rows, ys, lam)`: fit weights to two features by ridge, minimising $\\frac12\\sum(w^{\\mathsf T}x_i - y_i)^2 + \\frac\\lambda2\\|w\\|^2$. `rows` is a list of pairs and `ys` a list of numbers. Return the two weights as a list.",
    question: {
      kind: "code",
      fileName: "ridge.py",
      starterCode: `def ridge(rows, ys, lam):
    return [0.0, 0.0]
`,
      tests: `def check(got, want):
    expect_equal(len(got), 2)
    for a, b in zip(got, want):
        expect_close(a, b)


def test_no_penalty_is_least_squares():
    check(ridge([(1, 0), (0, 1), (1, 1)], [1, 2, 3], 0), [1.0, 2.0])


def test_columns_at_right_angles():
    check(ridge([(1, 0), (0, 1)], [6, -3], 2), [2.0, -1.0])


def test_features_that_overlap():
    check(ridge([(1, 1), (1, 2)], [3, 5], 1), [1.0, 1.6666666666666667])


def test_the_same_feature_twice():
    check(ridge([(1, 1), (2, 2)], [3, 6], 5), [1.0, 1.0])


def test_a_large_penalty():
    got = ridge([(1, 0), (0, 1)], [6, -3], 1e6)
    expect_equal(abs(got[0]) < 1e-5 and abs(got[1]) < 1e-5, True)


def test_a_feature_that_is_always_zero():
    check(ridge([(1, 0), (2, 0)], [3, 6], 5), [1.5, 0.0])
`,
    },
    solution: `def ridge(rows, ys, lam):
    a = sum(p * p for p, _ in rows) + lam
    b = sum(p * q for p, q in rows)
    d = sum(q * q for _, q in rows) + lam
    u = sum(p * y for (p, _), y in zip(rows, ys))
    v = sum(q * y for (_, q), y in zip(rows, ys))
    det = a * d - b * b
    return [(d * u - b * v) / det, (a * v - b * u) / det]
`,
    hints: [
      "Set the gradient to 0: (AᵀA + λI)w = Aᵀb, two equations in two unknowns.",
      "The penalty adds λ to the two diagonal entries only.",
    ],
  }),

  // Soft thresholding and proximal gradient descent.
  written({
    id: "prx-soft",
    concept: "opt.proximal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rz-prox",
    prompt: "$h(x) = 3|x|$. What is $\\operatorname{prox}_h(-5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "-8", "-5"],
    explanation: "Soft thresholding moves −5 towards 0 by 3, to −2.",
    hints: ["Move the point towards 0.", "By how much?"],
    check: optpy("round(zero(lambda x: x + 5 + 3 * sgn(x)), 9)"),
  }),
  written({
    id: "prx-inside",
    concept: "opt.proximal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rz-prox",
    prompt: "$h(x) = 3|x|$. What is $\\operatorname{prox}_h(2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["-1", "1", "2"],
    explanation: "2 is within the threshold of 3, so the prox is exactly 0. It never crosses to the other side.",
    hints: ["Is the point nearer to 0 than the threshold?", "Soft thresholding stops at 0."],
    check: optpy("round(zero(lambda x: x - 2 + 3 * sgn(x)), 9) + 0"),
  }),
  written({
    id: "prx-box",
    concept: "opt.proximal",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rz-prox",
    prompt: "$h(x)$ is 0 when $-1 \\le x \\le 1$ and infinite elsewhere. What is $\\operatorname{prox}_h(2.5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2.5", "0", "1.5"],
    explanation: "Leaving the set costs infinitely much, so the prox is the nearest point of the set, 1.",
    hints: ["Which points have a finite cost?", "Among those, which is nearest to 2.5?"],
    check: optpy("min((F(i, 100) for i in range(-100, 101)), key=lambda x: (x - F(5, 2)) ** 2)"),
  }),
  written({
    id: "prx-threshold",
    concept: "opt.proximal",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rz-prox",
    prompt:
      "ISTA solves a lasso problem with $\\lambda = 4$ and $\\eta = 0.1$. By how much does each step's soft thresholding move a large weight?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["4", "0.1", "40"],
    explanation: "The step uses the prox of ηh, so the threshold is ηλ = 0.1 × 4 = 0.4.",
    hints: ["The prox in the step is of η times the penalty.", "Multiply the two."],
    check: optpy("F(1, 10) * 4"),
  }),
  written({
    id: "prx-instead",
    concept: "opt.proximal",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "rz-prox",
    prompt:
      "What does a proximal step give on a lasso problem that descent with $\\lambda\\operatorname{sign}(w)$ in the gradient does not?",
    question: {
      kind: "choice",
      options: [
        "Weights that are exactly 0",
        "A smaller loss at every step, whatever the rate",
        "Freedom from choosing a rate",
        "A global minimum of a non-convex loss",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Soft thresholding returns exactly 0 for anything within the threshold. A step along the sign overshoots 0 and keeps jumping across it.",
    hints: ["Follow a weight that ought to end at 0.", "What does each method do when it gets near?"],
  }),
  written({
    id: "prx-ista",
    concept: "opt.proximal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "rz-prox",
    prompt: "Minimise $(w - 5)^2 + 2|w|$ by ISTA with $\\eta = 0.25$ from $w = 0$. Where is $w$ after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The gradient of the smooth part is −10, so descent goes to 2.5. The threshold is 0.25 × 2 = 0.5, which gives 2.",
    hints: ["First a step of descent on the squared part alone.", "Then soft-threshold by η times λ."],
    check: optpy("round(zero(lambda x: x - F(5, 2) + F(1, 2) * sgn(x)), 9)"),
  }),
  written({
    id: "prx-square",
    concept: "opt.proximal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "rz-prox",
    prompt: "$h(x) = \\frac32x^2$. What is $\\operatorname{prox}_h(8)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Minimise ½(x − 8)² + (3/2)x²: the slope x − 8 + 3x is 0 at x = 2. This prox shrinks in proportion and never gives 0 from a point that is not 0.",
    hints: ["Write down what the prox minimises.", "It is smooth here, so set its slope to 0."],
    check: optpy("newton(lambda x: (x - 8) ** 2 / 2 + F(3, 2) * x * x, [0])[0]"),
  }),
  written({
    id: "prx-corner-min",
    concept: "opt.proximal",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "rz-prox",
    prompt: "What is the minimiser of $2(w - 1)^2 + 5|w|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "At w = 0 the smooth part has slope −4, and the penalty can answer with any pull from −5 to 5, so 0 is a subgradient there. For w > 0 the slope 4(w − 1) + 5 is always positive.",
    hints: ["Try w > 0: where would the slope be 0?", "Is 0 a subgradient at w = 0?"],
    check: optpy("round(zero(lambda w: 4 * (w - 1) + 5 * sgn(w)), 9) + 0"),
  }),
  written({
    id: "prx-code",
    concept: "opt.proximal",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rz-prox",
    prompt:
      "Define `ista(rows, ys, lam, rate, steps)` for the lasso, minimising $\\frac12\\sum(w^{\\mathsf T}x_i - y_i)^2 + \\lambda\\|w\\|_1$. `rows` is a list of rows of features. Start from weights of 0, take `steps` proximal gradient steps with the rate `rate`, and return the list of weights.",
    question: {
      kind: "code",
      fileName: "ista.py",
      starterCode: `def ista(rows, ys, lam, rate, steps):
    return [0.0] * len(rows[0])
`,
      tests: `def check(got, want, tol=1e-9):
    expect_equal(len(got), len(want))
    for a, b in zip(got, want):
        expect_close(a, b, tol)


def test_no_steps():
    check(ista([[1.0, 2.0]], [3.0], 1.0, 0.1, 0), [0.0, 0.0])


def test_one_step():
    check(ista([[1.0]], [5.0], 2.0, 0.5, 1), [1.5])


def test_a_full_step_on_orthonormal_columns():
    check(ista([[1.0, 0.0], [0.0, 1.0]], [6.0, -3.0], 2.0, 1.0, 1), [4.0, -1.0])


def test_a_weight_that_is_not_worth_it():
    got = ista([[1.0, 0.0], [0.0, 1.0]], [6.0, 1.5], 2.0, 0.5, 60)
    check(got, [4.0, 0.0])
    expect_equal(got[1], 0.0)


def test_overlapping_features():
    check(ista([[1.0, 1.0], [0.0, 1.0]], [4.0, 1.0], 1.0, 0.3, 2000), [2.0, 1.0], 1e-6)
    check(ista([[1.0, 1.0], [0.0, 1.0]], [4.0, 1.0], 4.0, 0.3, 400), [0.0, 0.5], 1e-6)


def test_no_penalty_is_least_squares():
    check(ista([[1.0, 1.0], [0.0, 1.0]], [4.0, 1.0], 0.0, 0.3, 2000), [3.0, 1.0], 1e-6)


def test_a_price_no_weight_can_pay():
    check(ista([[1.0, 1.0], [0.0, 1.0]], [4.0, 1.0], 6.0, 0.3, 50), [0.0, 0.0])
`,
    },
    solution: `def ista(rows, ys, lam, rate, steps):
    w = [0.0] * len(rows[0])
    for _ in range(steps):
        errors = [sum(a * b for a, b in zip(w, row)) - y for row, y in zip(rows, ys)]
        slopes = [sum(e * row[i] for e, row in zip(errors, rows)) for i in range(len(w))]
        moved = [a - rate * g for a, g in zip(w, slopes)]
        t = rate * lam
        w = [v - t if v > t else v + t if v < -t else 0.0 for v in moved]
    return w
`,
    hints: ["Work out every slope before you move any weight.", "The threshold is the rate times lam."],
  }),
  written({
    id: "prx-prove",
    concept: "opt.proximal",
    mode: "reasoning",
    difficulty: 1,
    slot: "rz-prove",
    ...proof(
      "Let $f, h: \\mathbb{R}^n \\to \\mathbb{R}$ be convex, with $f$ differentiable, and let $\\eta > 0$. Suppose $x = \\operatorname{prox}_{\\eta h}(x - \\eta\\nabla f(x))$. You may use this fact: $u = \\operatorname{prox}_{\\eta h}(v)$ exactly when $\\frac{v - u}{\\eta}$ is a subgradient of $h$ at $u$. Prove that $x$ minimises $f + h$. Then show that at any other minimiser $y$ of $f + h$, $f(y) = f(x) + \\nabla f(x)^{\\mathsf T}(y - x)$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definition of a subgradient of h at x, and the tangent inequality for the differentiable convex f.",
            concepts: ["opt.regularisation", "opt.convexity-tests"],
          },
          {
            criterion: "justified",
            guide:
              "With v = x − η∇f(x) and u = x the fact gives that −∇f(x) is a subgradient of h at x, so h(y) ≥ h(x) − ∇f(x)·(y − x). Added to f(y) ≥ f(x) + ∇f(x)·(y − x), the terms cancel.",
            concepts: ["opt.proximal"],
          },
          {
            criterion: "strategy",
            guide:
              "Adds the two inequalities, and for the second part uses that equality in the sum forces equality in each.",
            concepts: ["opt.proximal"],
          },
          {
            criterion: "conclusion",
            guide: "Reaches (f + h)(y) ≥ (f + h)(x) for every y, and the stated equality for another minimiser.",
            concepts: ["opt.proximal"],
          },
        ],
        solution: [
          "Take $v = x - \\eta\\nabla f(x)$ and $u = x$ in the fact. Then $\\frac{v - u}{\\eta} = -\\nabla f(x)$ is a subgradient of $h$ at $x$, so for every $y$, $h(y) \\ge h(x) - \\nabla f(x)^{\\mathsf T}(y - x)$. (1)",
          "As $f$ is convex and differentiable, $f(y) \\ge f(x) + \\nabla f(x)^{\\mathsf T}(y - x)$. (2)",
          "Adding, $f(y) + h(y) \\ge f(x) + h(x)$ for every $y$, so $x$ minimises $f + h$.",
          "Let $y$ be another minimiser. Then the two sides of the sum are equal. The sum of the slacks in (1) and (2) is 0, and neither slack is negative, so both are 0. In (2) that says $f(y) = f(x) + \\nabla f(x)^{\\mathsf T}(y - x)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By the fact with v = x − η∇f(x), u = x: (v − u)/η = −∇f(x) is a subgradient of h at x, so h(y) ≥ h(x) − ∇f(x)·(y − x) for all y.",
              "Convexity of f gives f(y) ≥ f(x) + ∇f(x)·(y − x).",
              "Adding the two, (f + h)(y) ≥ (f + h)(x) for all y, so x is a minimiser.",
              "If y is a minimiser too, the sum is an equality. Both inequalities go the same way, so each must be an equality, and the second gives f(y) = f(x) + ∇f(x)·(y − x).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the second part brief",
            answer: [
              "−∇f(x) is a subgradient of h at x by the given fact, because (x − η∇f(x) − x)/η = −∇f(x).",
              "So h(y) − h(x) ≥ −∇f(x)·(y − x), and f(y) − f(x) ≥ ∇f(x)·(y − x) since f is convex. Adding gives (f + h)(y) ≥ (f + h)(x).",
              "For another minimiser there is equality, which gives the last claim.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "h treated as smooth",
            answer: [
              "At a fixed point the step is 0, so ∇f(x) + ∇h(x) = 0.",
              "So x is a critical point of f + h, which is convex, so x is a minimiser.",
              "At another minimiser the gradient is also 0, so f(y) = f(x).",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, strategy: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What does the fact say when v is x − η∇f(x) and u is x?",
          "Add the inequality for h to the one for f.",
        ],
      },
    ),
  }),
];
