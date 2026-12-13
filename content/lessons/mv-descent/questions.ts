import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for gradient descent in many dimensions and conditioning, each served as written. */
export const questions = [
  // Gradient descent.
  written({
    id: "dm-step",
    concept: "mv.gradient-descent",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "ds-descent",
    prompt:
      "One step of gradient descent on $f(x, y) = x^2 + y^2$ from $(2, -1)$ with $\\eta = 0.1$. What is the first coordinate of the new point?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.6 },
    wrong: ["2.4", "1.8", "0.4"],
    explanation: "∇f = (2x, 2y) = (4, −2), so the new point is (2 − 0.4, −1 + 0.2) = (1.6, −0.8).",
    hints: ["Find ∇f at (2, −1).", "Subtract η times it."],
    check: "2 - 0.1 * (2 * 2)",
  }),
  written({
    id: "dm-direction",
    concept: "mv.gradient-descent",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-descent",
    prompt: "$f(x, y) = 3x + 4y$. What is the first entry of the unit vector along which $f$ falls fastest?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.6 },
    wrong: ["0.6", "-3", "-0.8"],
    explanation: "∇f = (3, 4), of length 5. The steepest way down is −∇f/‖∇f‖ = (−0.6, −0.8).",
    hints: ["The steepest way down is against the gradient.", "Divide by the gradient's length, 5."],
    check: "-3 / 5",
  }),
  written({
    id: "dm-fall-rate",
    concept: "mv.gradient-descent",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-descent",
    prompt:
      "At a point, $\\nabla f = (6, 8)$. At what rate does $f$ change per unit distance along the steepest way down, $-\\nabla f / \\|\\nabla f\\|$?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    wrong: ["10", "-14", "-100"],
    explanation: "The rate along a unit vector u is ∇f · u; along −∇f/‖∇f‖ it is −‖∇f‖ = −10.",
    hints: ["The directional derivative is ∇f · u.", "‖(6, 8)‖ = 10."],
    check: "-(6 ** 2 + 8 ** 2) ** 0.5",
  }),
  written({
    id: "dm-value",
    concept: "mv.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ds-descent",
    prompt:
      "One step of gradient descent on $f(x, y) = x^2 + 2y^2$ from $(1, 1)$ with $\\eta = 0.25$. What is $f$ at the new point?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["3", "0.5", "1"],
    explanation:
      "∇f = (2x, 4y) = (2, 4), so the new point is (1 − 0.5, 1 − 1) = (0.5, 0), where f = 0.25, down from 3.",
    hints: ["∇f = (2x, 4y).", "Take the step, then put the new point into f."],
    check: "(1 - 0.25 * 2) ** 2 + 2 * (1 - 0.25 * 4) ** 2",
  }),
  written({
    id: "dm-lemma-rate",
    concept: "mv.gradient-descent",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-descent",
    prompt:
      "Every eigenvalue of the Hessian of $f$ lies in $[-4, 4]$ everywhere. Below what learning rate is every step of gradient descent sure to lower $f$, unless the gradient is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.25", "2", "4"],
    explanation: "With L = 4, f(x − ηg) ≤ f(x) − η(1 − Lη/2)‖g‖², and the factor is positive for η < 2/L = 0.5.",
    hints: ["The bound is f(x) − η(1 − Lη/2)‖g‖².", "When is 1 − Lη/2 positive?"],
    check: "2 / 4",
  }),
  written({
    id: "dm-lemma",
    concept: "mv.gradient-descent",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ds-descent",
    prompt:
      "The Hessian's eigenvalues lie in $[-2, 2]$ everywhere. At $x$, $f(x) = 10$ and $\\|\\nabla f(x)\\|^2 = 8$. With $\\eta = 0.5$, what upper bound does the descent inequality give for $f$ after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "f(x − ηg) ≤ f(x) − η(1 − Lη/2)‖g‖² = 10 − 0.5 × (1 − 0.5) × 8 = 10 − 2 = 8.",
    hints: ["Here L = 2.", "Work out η(1 − Lη/2)‖g‖² and take it off 10."],
    check: "10 - 0.5 * (1 - 2 * 0.5 / 2) * 8",
  }),
  written({
    id: "dm-two-steps",
    concept: "mv.gradient-descent",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "ds-descent",
    prompt:
      "Two steps of gradient descent on $f(x, y) = x^2 + 4y^2$ from $(2, 1)$ with $\\eta = 0.1$. What is the second coordinate after both?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.04 },
    explanation:
      "∂f/∂y = 8y, so each step takes y to y − 0.8y = 0.2y. After two steps y = 0.2² × 1 = 0.04, while x goes 2, 1.6, 1.28.",
    hints: ["∂f/∂y = 8y, so each step multiplies y by the same factor.", "What is 1 − 0.1 × 8?"],
    check: "(lambda y: y - 0.1 * 8 * y)((lambda y: y - 0.1 * 8 * y)(1))",
  }),
  written({
    id: "dm-quartic",
    concept: "mv.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ds-descent",
    prompt:
      "One step of gradient descent on $f(x, y) = x^4 + xy + y^2$ from $(1, 1)$ with $\\eta = 0.1$. What is $f$ at the new point?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.9025 },
    explanation:
      "∇f = (4x³ + y, x + 2y) = (5, 3), so the step goes to (0.5, 0.7). There f = 0.0625 + 0.35 + 0.49 = 0.9025, down from 3.",
    hints: ["∇f = (4x³ + y, x + 2y).", "The new point is (1 − 0.5, 1 − 0.3)."],
    check: mvpy("(lambda x, y: x ** 4 + x * y + y ** 2)(F(1) - F(1, 10) * 5, F(1) - F(1, 10) * 3)"),
  }),
  written({
    id: "dm-saddle-rate",
    concept: "mv.gradient-descent",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ds-descent",
    prompt:
      "$f(x, y) = x^2 + 3xy + y^2$. Below what learning rate does the descent inequality promise that every step lowers $f$, unless the gradient is 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "The Hessian has rows (2, 3) and (3, 2), with eigenvalues 5 and −1. All lie within ±5, so L = 5 and η < 2/5 = 0.4.",
    hints: [
      "Find the Hessian's eigenvalues: a ± b for rows (a, b) and (b, a).",
      "L is the largest size of an eigenvalue.",
    ],
    check: mvpy("2 / max(abs(e) for e in eig2([[2, 3], [3, 2]]))"),
  }),
  written({
    id: "dm-descend-write",
    concept: "mv.gradient-descent",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-descent",
    prompt:
      "Define `descend(grad, x, eta, steps)`. `grad(p)` returns the gradient at the point `p`, a list; take `steps` steps of gradient descent from `x` with rate `eta` and return the last point as a new list, leaving `x` unchanged. Print `[round(v, 4) for v in descend(lambda p: [2 * p[0], 8 * p[1]], [2.0, 1.0], 0.1, 3)]`.",
    question: {
      kind: "code",
      fileName: "descend.py",
      starterCode: `def descend(grad, x, eta, steps):
    return x
`,
      tests: `def test_one_step():
    expect_equal(descend(lambda p: [2 * p[0], 2 * p[1]], [1.0, -2.0], 0.25, 1), [0.5, -1.0])


def test_three_coordinates():
    got = descend(lambda p: [p[0], 2 * p[1], 4 * p[2]], [1.0, 1.0, 1.0], 0.5, 2)
    expect_close(got[0], 0.25, tol=1e-12)
    expect_close(got[1], 0.0, tol=1e-12)
    expect_close(got[2], 1.0, tol=1e-12)


def test_the_start_is_left_alone():
    start = [3.0, 4.0]
    descend(lambda p: [2 * p[0], 2 * p[1]], start, 0.1, 5)
    expect_equal(start, [3.0, 4.0])


def test_program():
    expect_equal(output(), "[1.024, 0.008]\\n")
`,
    },
    solution: `def descend(grad, x, eta, steps):
    x = list(x)
    for _ in range(steps):
        g = grad(x)
        x = [a - eta * b for a, b in zip(x, g)]
    return x


print([round(v, 4) for v in descend(lambda p: [2 * p[0], 8 * p[1]], [2.0, 1.0], 0.1, 3)])
`,
    hints: [
      "Each step works out the whole gradient first, then moves every coordinate.",
      "Build a new list each step, so the caller's list is never changed.",
    ],
  }),

  // Conditioning.
  written({
    id: "cn-limit",
    concept: "mv.conditioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ds-condition",
    prompt:
      "Gradient descent on a quadratic with Hessian $\\operatorname{diag}(2, 8)$. Below what learning rate does it converge from every start?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["1", "0.125", "0.2"],
    explanation: "It converges exactly when η < 2/λmax = 2/8 = 0.25. 0.2 is the best rate, 2/(2 + 8).",
    hints: ["The steepest direction sets the bound.", "η < 2/λmax."],
    check: "2 / 8",
  }),
  written({
    id: "cn-kappa",
    concept: "mv.conditioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ds-condition",
    prompt: "A Hessian's eigenvalues are 0.5 and 20. What is its condition number $\\kappa$?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["19.5", "10", "0.025"],
    explanation: "κ = λmax/λmin = 20/0.5 = 40.",
    hints: ["κ is a ratio.", "Divide the largest eigenvalue by the smallest."],
    check: "20 / 0.5",
  }),
  written({
    id: "cn-factor",
    concept: "mv.conditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ds-condition",
    prompt:
      "Gradient descent on a quadratic with $\\eta = 0.15$. Each step multiplies the error along an eigenvector with eigenvalue 10 by what?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.5 },
    wrong: ["0.5", "1.5", "-1.5"],
    explanation: "The factor is 1 − ηλ = 1 − 1.5 = −0.5: the error halves and changes sign, a zigzag.",
    hints: ["(I − ηH)q = (1 − ηλ)q.", "Work out 1 − 0.15 × 10."],
    check: "1 - 0.15 * 10",
  }),
  written({
    id: "cn-best",
    concept: "mv.conditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-condition",
    prompt:
      "A quadratic's Hessian has eigenvalues 1 and 9. What fixed learning rate makes gradient descent converge fastest?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.25", "0.1", "1"],
    explanation: "η* = 2/(λmin + λmax) = 2/10 = 0.2, which balances the flat direction against the steep one.",
    hints: ["The best rate makes |1 − ηλmin| = |1 − ηλmax|.", "η* = 2/(λmin + λmax)."],
    check: "2 / (1 + 9)",
  }),
  written({
    id: "cn-rate",
    concept: "mv.conditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ds-condition",
    prompt:
      "With the best fixed learning rate on a quadratic whose Hessian has $\\kappa = 9$, the error shrinks by what factor a step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["0.9", "0.2", "0.125"],
    explanation: "(κ − 1)/(κ + 1) = 8/10 = 0.8.",
    hints: ["The best rate gives (κ − 1)/(κ + 1).", "Put κ = 9 in."],
    check: "(9 - 1) / (9 + 1)",
  }),
  written({
    id: "cn-tilted",
    concept: "mv.conditioning",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ds-condition",
    prompt:
      "Gradient descent on $f(x) = \\tfrac12 x^{\\mathsf T}Hx$ with $H = \\begin{pmatrix} 3 & 1 \\\\ 1 & 3 \\end{pmatrix}$. Below what learning rate does it converge from every start?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "H's eigenvalues are 3 ± 1, that is 2 and 4, along (1, −1) and (1, 1). Descent converges when η < 2/λmax = 2/4 = 0.5.",
    hints: ["Find H's eigenvalues first.", "For rows (a, b) and (b, a) they are a ± b."],
    check: mvpy("2 / max(eig2([[3, 1], [1, 3]]))"),
  }),
  written({
    id: "cn-coefficient",
    concept: "mv.conditioning",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ds-condition",
    prompt:
      "Gradient descent on a quadratic with Hessian $\\operatorname{diag}(1, 4)$ and $\\eta = 0.5$. The error starts with coefficient 8 on the first eigenvector. What is that coefficient after 3 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Along the eigenvector with λ = 1 each step multiplies by 1 − 0.5 = 0.5, so after 3 steps 8 × 0.5³ = 1. The other direction, with factor 1 − 2 = −1, never shrinks: η is at 2/λmax.",
    hints: ["Each step multiplies this coefficient by 1 − ηλ.", "Here λ = 1."],
    check: "(1 - 0.5 * 1) ** 3 * 8",
  }),
  written({
    id: "cn-bounce",
    concept: "mv.conditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ds-condition",
    prompt:
      "Gradient descent on $f(x, y) = \\tfrac12 x^2 + 5y^2$ from $(1, 1)$ with $\\eta = 0.2$. What is $y$ after 5 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "∂f/∂y = 10y, so each step takes y to (1 − 2)y = −y. After 5 steps y = (−1)⁵ = −1: at η = 2/λmax the steep direction bounces for ever.",
    hints: ["Each step multiplies y by 1 − 0.2 × 10.", "What is that factor to the fifth power?"],
    check: "(1 - 0.2 * 10) ** 5",
  }),
  written({
    id: "cn-hundred",
    concept: "mv.conditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ds-condition",
    prompt:
      "A quadratic's Hessian has $\\kappa = 100$. With the best fixed learning rate, by what factor does the error shrink a step? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{99}{101}" },
    explanation: "(κ − 1)/(κ + 1) = 99/101, about 0.98: a thousandfold cut takes about 350 steps.",
    hints: ["The best rate gives (κ − 1)/(κ + 1).", "Put κ = 100 in."],
    check: "str(__import__('fractions').Fraction(100 - 1, 100 + 1))",
  }),

  // Prove it.
  written({
    id: "ds-prove",
    concept: "mv.conditioning",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-prove",
    ...proof(
      "Let $H$ be symmetric with every eigenvalue in $[m, M]$, where $0 < m \\le M$, and run gradient descent on $f(x) = \\tfrac12 x^{\\mathsf T}Hx$ with $\\eta = 1/M$. Prove that $\\|x_{k+1}\\| \\le \\left(1 - \\frac{m}{M}\\right)\\|x_k\\|$ for every $k$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the step as x_{k+1} = (I − H/M)x_k, using ∇f = Hx, and expands x_k in orthonormal eigenvectors of H.",
            concepts: ["mv.gradient-descent", "la2.spectral-theorem"],
          },
          {
            criterion: "justified",
            guide:
              "Shows each coefficient is multiplied by 1 − λᵢ/M, which lies in [0, 1 − m/M] because m ≤ λᵢ ≤ M, and uses orthonormality to turn this into a bound on the norm.",
            concepts: ["mv.conditioning", "la2.orthonormal"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes ‖x_{k+1}‖ ≤ (1 − m/M)‖x_k‖ from ‖x_{k+1}‖² ≤ (1 − m/M)²‖x_k‖², taking square roots of non-negative numbers.",
            concepts: ["mv.conditioning"],
          },
        ],
        solution: [
          "Since $H$ is symmetric, $\\nabla f(x) = Hx$, so $x_{k+1} = x_k - \\tfrac1M Hx_k = (I - H/M)x_k$.",
          "By the spectral theorem $H$ has orthonormal eigenvectors $q_1, \\dots, q_n$ with eigenvalues $\\lambda_i \\in [m, M]$. Write $x_k = \\sum_i c_i q_i$.",
          "Then $x_{k+1} = \\sum_i (1 - \\lambda_i/M) c_i q_i$, and $0 \\le 1 - \\lambda_i/M \\le 1 - m/M$ for every $i$.",
          "By orthonormality $\\|x_{k+1}\\|^2 = \\sum_i (1 - \\lambda_i/M)^2 c_i^2 \\le (1 - m/M)^2 \\sum_i c_i^2 = (1 - m/M)^2\\|x_k\\|^2$.",
          "Both sides are non-negative, so taking square roots, $\\|x_{k+1}\\| \\le (1 - m/M)\\|x_k\\|$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "∇f = Hx, so x_{k+1} = (I − H/M)x_k.",
              "Take orthonormal eigenvectors qᵢ of H, eigenvalues λᵢ in [m, M], and write x_k = Σ cᵢqᵢ.",
              "Then x_{k+1} = Σ (1 − λᵢ/M)cᵢqᵢ with 0 ≤ 1 − λᵢ/M ≤ 1 − m/M.",
              "‖x_{k+1}‖² = Σ (1 − λᵢ/M)²cᵢ² ≤ (1 − m/M)² Σ cᵢ² = (1 − m/M)²‖x_k‖², so ‖x_{k+1}‖ ≤ (1 − m/M)‖x_k‖.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the factor bounded the wrong way",
            answer: [
              "x_{k+1} = (I − H/M)x_k.",
              "In eigenvectors, each coefficient is multiplied by 1 − λᵢ/M.",
              "Since λᵢ ≤ M, 1 − λᵢ/M ≤ 1 − m/M.",
              "So ‖x_{k+1}‖ ≤ (1 − m/M)‖x_k‖.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "norm of a product taken apart wrongly",
            answer: [
              "x_{k+1} = (I − H/M)x_k.",
              "‖x_{k+1}‖ = ‖I − H/M‖ ‖x_k‖, and the entries of I − H/M are at most 1 − m/M.",
              "So ‖x_{k+1}‖ ≤ (1 − m/M)‖x_k‖.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "by the Rayleigh quotient",
            answer: [
              "x_{k+1} = Ax_k with A = I − H/M, which is symmetric with eigenvalues 1 − λᵢ/M.",
              "As m ≤ λᵢ ≤ M, every eigenvalue of A lies in [0, 1 − m/M], so A² has eigenvalues in [0, (1 − m/M)²].",
              "‖x_{k+1}‖² = x_kᵀA²x_k, and expanding x_k in A's orthonormal eigenvectors this is at most (1 − m/M)²‖x_k‖².",
              "Taking square roots, ‖x_{k+1}‖ ≤ (1 − m/M)‖x_k‖.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "With η = 1/M, the step is x_{k+1} = (I − H/M)x_k.",
          "Expand x_k in H's orthonormal eigenvectors: what happens to each coefficient?",
        ],
      },
    ),
  }),
];
