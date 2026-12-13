import "server-only";
import { proof } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for the chain rule, working it, and implicit differentiation, each served as written. */
export const questions = [
  // The chain rule as a product of Jacobians.
  written({
    id: "cr-path-rate",
    concept: "mv.multivariable-chain-rule",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "cr-chain",
    prompt: "$f(x, y) = x^2 + y^2$ and $\\gamma(t) = (t, 2t)$. What is $\\frac{d}{dt} f(\\gamma(t))$ at $t = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["6", "5", "20"],
    explanation:
      "f_x x′ + f_y y′ = 2x × 1 + 2y × 2. At t = 1 the point is (1, 2), so the rate is 2 + 8 = 10. Directly, f(γ(t)) = 5t², whose derivative at 1 is 10.",
    hints: ["Each variable brings a term: its partial derivative times its speed.", "Here x′ = 1 and y′ = 2."],
    check: mvpy("d(lambda t: (t) ** 2 + (2 * t) ** 2, [1], 0)"),
  }),
  written({
    id: "cr-given-values",
    concept: "mv.multivariable-chain-rule",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cr-chain",
    prompt:
      "$\\gamma(0) = (1, 2)$, $\\gamma'(0) = (2, 5)$ and $\\nabla f(1, 2) = (3, -1)$. What is $\\frac{d}{dt} f(\\gamma(t))$ at $t = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["11", "-1", "7"],
    explanation: "The rate is ∇f(γ(0)) · γ′(0) = 3 × 2 + (−1) × 5 = 1.",
    hints: ["The chain rule along a path is a dot product.", "Dot the gradient where the path is with its velocity."],
    check: "3 * 2 + -1 * 5",
  }),
  written({
    id: "cr-size",
    concept: "mv.multivariable-chain-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cr-chain",
    prompt:
      "$g : \\mathbb{R}^3 \\to \\mathbb{R}^2$ and $f : \\mathbb{R}^2 \\to \\mathbb{R}^4$. How many rows has the Jacobian of $f \\circ g$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "2", "12"],
    explanation:
      "J_f is 4 by 2 and J_g is 2 by 3, so their product is 4 by 3: a row for each of the 4 outputs of f ∘ g.",
    hints: ["A Jacobian has a row for each output.", "f ∘ g ends with f."],
    check: "len([[0] * 3 for _ in range(4)])",
  }),
  written({
    id: "cr-matrix-entry",
    concept: "mv.multivariable-chain-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cr-chain",
    prompt:
      "$J_f(g(a)) = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ and $J_g(a) = \\begin{pmatrix} 3 & 0 \\\\ 1 & -1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $J_{f \\circ g}(a)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["6", "2", "0"],
    explanation:
      "J of f ∘ g is J_f times J_g, in that order. Row 1 of J_f is (1, 2) and column 2 of J_g is (0, −1), so the entry is 0 − 2 = −2. The other order, J_g J_f, would give 6.",
    hints: ["Multiply J_f by J_g, outer map first.", "Row 1 of the first times column 2 of the second."],
    check: mvpy("mul([[1, 2], [0, 1]], [[3, 0], [1, -1]])[0][1]"),
  }),
  written({
    id: "cr-composite-scalar",
    concept: "mv.multivariable-chain-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cr-chain",
    prompt: "$f(u, v) = uv$ and $g(x) = (2x, x^2)$. What is $(f \\circ g)'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["4", "2", "8"],
    explanation:
      "g(1) = (2, 1), where ∇f = (v, u) = (1, 2), and g′(1) = (2, 2x) = (2, 2). So (f ∘ g)′(1) = 1 × 2 + 2 × 2 = 6. Directly, f(g(x)) = 2x³, with derivative 6x².",
    hints: ["Evaluate ∇f at g(1), not at 1.", "Then dot it with g′(1)."],
    check: mvpy("d(lambda x: (2 * x) * (x ** 2), [1], 0)"),
  }),
  written({
    id: "cr-exp",
    concept: "mv.multivariable-chain-rule",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "cr-chain",
    prompt:
      "$f(x, y) = e^{xy}$ with $x = t$ and $y = t^2$. What is $\\frac{d}{dt} f$ at $t = 1$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 8.155 },
    explanation:
      "f_x = y e^(xy) and f_y = x e^(xy). At t = 1 the point is (1, 1), with x′ = 1 and y′ = 2t = 2, so the rate is e × 1 + e × 2 = 3e ≈ 8.155. Directly, f = e^(t³), with derivative 3t² e^(t³).",
    hints: ["Find f_x and f_y, and x′ and y′.", "At t = 1, x = y = 1."],
    check: mvpy("round(float(d(lambda t: math.exp(t * t ** 2), [1], 0)), 3)"),
  }),
  written({
    id: "cr-second-output",
    concept: "mv.multivariable-chain-rule",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "cr-chain",
    prompt:
      "$f(u, v) = (u + v,\\ uv)$ and $\\gamma(t) = (t, t^2)$. What is the second entry of $\\frac{d}{dt} f(\\gamma(t))$ at $t = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "The second entry comes from uv alone. Its gradient (v, u) at γ(2) = (2, 4) is (4, 2), and γ′(2) = (1, 2t) = (1, 4), so the rate is 4 + 8 = 12. Directly, uv = t³, with derivative 3t² = 12.",
    hints: ["Row 2 of J_f is the gradient of uv.", "Dot it with γ′(2)."],
    check: mvpy("d(lambda t: t * t ** 2, [2], 0)"),
  }),
  written({
    id: "cr-temperature",
    concept: "mv.multivariable-chain-rule",
    mode: "reasoning",
    difficulty: -0.5,
    seconds: 75,
    slot: "cr-chain",
    prompt:
      "The temperature at $(x, y)$ is $T = x^2 + 3xy$. An ant at $(1, 1)$ walks with velocity $(2, -1)$. At what rate is the temperature it feels changing?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation: "∇T = (2x + 3y, 3x) = (5, 3) at (1, 1). The rate is ∇T · velocity = 5 × 2 + 3 × (−1) = 7.",
    hints: [
      "The ant's position is a path; the temperature it feels is T along the path.",
      "Dot the gradient with the velocity.",
    ],
    check: mvpy("along(lambda x, y: x ** 2 + 3 * x * y, [1, 1], [2, -1])"),
  }),
  written({
    id: "cr-level-velocity",
    concept: "mv.multivariable-chain-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "cr-chain",
    prompt:
      "A path $\\gamma$ stays on the level curve $f = 3$. $\\nabla f(\\gamma(0)) = (2, 1)$ and $\\gamma'(0) = (1, k)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "f(γ(t)) = 3 for every t, so its derivative is 0, and by the chain rule ∇f · γ′ = 2 × 1 + 1 × k = 0. So k = −2.",
    hints: ["f along the path does not change. What is its derivative?", "Write that derivative with the chain rule."],
    check: "-(2 * 1) / 1",
  }),
  written({
    id: "cr-level-prove",
    concept: "mv.multivariable-chain-rule",
    mode: "reasoning",
    difficulty: 1,
    slot: "cr-prove",
    ...proof(
      "Let $f : \\mathbb{R}^2 \\to \\mathbb{R}$ be differentiable, and let $\\gamma$ be a differentiable path with $f(\\gamma(t)) = c$ for every $t$. Prove that $\\nabla f(\\gamma(t)) \\cdot \\gamma'(t) = 0$ for every $t$, so that wherever neither vector is $0$, the gradient is at right angles to the path.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Differentiates both sides of f(γ(t)) = c with respect to t.",
          },
          {
            criterion: "justified",
            guide:
              "Applies the chain rule, noting that f is differentiable at γ(t) and γ at t, to get d/dt f(γ(t)) = ∇f(γ(t)) · γ′(t), and uses that the derivative of the constant c is 0.",
            concepts: ["mv.multivariable-chain-rule"],
          },
          {
            criterion: "definitions",
            guide: "Uses that two non-zero vectors are at right angles exactly when their dot product is 0.",
            concepts: ["la.dot-product"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes ∇f(γ(t)) · γ′(t) = 0 for every t, and the right angle wherever both vectors are non-zero.",
          },
        ],
        solution: [
          "Let $\\phi(t) = f(\\gamma(t))$. Since $\\gamma$ is differentiable at $t$ and $f$ at $\\gamma(t)$, the chain rule gives $\\phi'(t) = \\nabla f(\\gamma(t)) \\cdot \\gamma'(t)$.",
          "But $\\phi(t) = c$ for every $t$, so $\\phi'(t) = 0$.",
          "So $\\nabla f(\\gamma(t)) \\cdot \\gamma'(t) = 0$ for every $t$.",
          "Two non-zero vectors have dot product 0 exactly when they are at right angles, so wherever $\\nabla f(\\gamma(t)) \\neq 0$ and $\\gamma'(t) \\neq 0$ the gradient is at right angles to the path's direction. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let φ(t) = f(γ(t)). φ is constant, so φ′(t) = 0.",
              "By the chain rule, as f and γ are differentiable, φ′(t) = ∇f(γ(t)) · γ′(t).",
              "So ∇f(γ(t)) · γ′(t) = 0 for all t.",
              "A dot product of 0 between non-zero vectors means they are perpendicular, so the gradient is at right angles to the path.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes what it proves",
            answer: [
              "The gradient is perpendicular to the level curves.",
              "γ lies on the level curve f = c, so γ′ points along it.",
              "So ∇f(γ(t)) · γ′(t) = 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "the gradient set to zero",
            answer: [
              "f(γ(t)) = c is constant, so its derivative is 0.",
              "So ∇f(γ(t)) = 0 for every t.",
              "So ∇f(γ(t)) · γ′(t) = 0 · γ′(t) = 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "in coordinates",
            answer: [
              "Write γ(t) = (x(t), y(t)), so f(x(t), y(t)) = c for every t.",
              "Differentiating, the chain rule (f is differentiable, and so are x and y) gives f_x x′ + f_y y′ = 0, the derivative of a constant.",
              "That is ∇f(γ(t)) · γ′(t) = 0.",
              "When both vectors are non-zero, a zero dot product means the angle between them is 90°, since u · v = |u||v| cos θ.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["What is the derivative of f(γ(t)), a constant?", "Work the same derivative out with the chain rule."],
      },
    ),
  }),

  // Working the chain rule.
  written({
    id: "cp-polar-r",
    concept: "mv.chain-rule-practice",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cr-practice",
    prompt:
      "$f(x, y) = xy$ with $x = r\\cos\\theta$ and $y = r\\sin\\theta$. What is $\\frac{\\partial f}{\\partial r}$ at $r = 2$, $\\theta = \\frac{\\pi}{4}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "1", "0"],
    explanation:
      "∂f/∂r = f_x cos θ + f_y sin θ = y cos θ + x sin θ. At r = 2, θ = π/4, x = y = √2 and cos θ = sin θ = 1/√2, so it is 1 + 1 = 2. Directly, f = r² cos θ sin θ, whose r-derivative is 2r × 1/2 = 2.",
    hints: ["∂f/∂r = f_x x_r + f_y y_r, with x_r = cos θ and y_r = sin θ.", "At θ = π/4, x = y."],
    check: mvpy("round(float(d(lambda r: (r * math.cos(math.pi / 4)) * (r * math.sin(math.pi / 4)), [2], 0)), 9)"),
  }),
  written({
    id: "cp-affine",
    concept: "mv.chain-rule-practice",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cr-practice",
    prompt:
      "$h(x) = f(Ax + b)$ with $A = \\begin{pmatrix} 1 & 3 \\\\ 2 & 0 \\end{pmatrix}$, and $\\nabla f(Ax + b) = (1, 2)$. What is the first entry of $\\nabla h(x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["7", "3", "1"],
    explanation:
      "∇h = Aᵀ∇f(Ax + b). Row 1 of Aᵀ is column 1 of A, (1, 2), so the first entry is 1 × 1 + 2 × 2 = 5. Using A instead of Aᵀ gives 7.",
    hints: ["∇h(x) = Aᵀ ∇f(Ax + b).", "Row 1 of Aᵀ is column 1 of A."],
    check: mvpy("grad(lambda x, y: (x + 3 * y) + 2 * (2 * x), [0, 0])[0]"),
  }),
  written({
    id: "cp-product-grad",
    concept: "mv.chain-rule-practice",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cr-practice",
    prompt: "$f = x^2y$ and $g = x + y$. What is the first entry of $\\nabla(fg)$ at $(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "2", "3"],
    explanation:
      "∇(fg) = f∇g + g∇f. At (1, 1), f = 1, g = 2, ∇g = (1, 1) and ∇f = (2xy, x²) = (2, 1), so ∇(fg) = (1, 1) + (4, 2) = (5, 3).",
    hints: ["Use the product rule: f∇g + g∇f.", "Work out f, g and both gradients at (1, 1)."],
    check: mvpy("d(lambda x, y: x ** 2 * y * (x + y), [1, 1], 0)"),
  }),
  written({
    id: "cp-dot-path",
    concept: "mv.chain-rule-practice",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cr-practice",
    prompt: "$u(t) = (t, 1)$ and $v(t) = (t^2, t)$. What is $\\frac{d}{dt}(u \\cdot v)$ at $t = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "2", "5"],
    explanation:
      "(u · v)′ = u′ · v + u · v′ = (1, 0) · (1, 1) + (1, 1) · (2, 1) = 1 + 3 = 4. Directly, u · v = t³ + t, with derivative 3t² + 1 = 4.",
    hints: ["Use (u · v)′ = u′ · v + u · v′.", "At t = 1: u = (1, 1), v = (1, 1), u′ = (1, 0), v′ = (2, 1)."],
    check: mvpy("d(lambda t: t * t ** 2 + 1 * t, [1], 0)"),
  }),
  written({
    id: "cp-length-squared",
    concept: "mv.chain-rule-practice",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cr-practice",
    prompt: "$\\gamma(t) = (t, t^2, t^3)$. What is $\\frac{d}{dt}|\\gamma(t)|^2$ at $t = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["6", "3", "36"],
    explanation: "d/dt |γ|² = 2γ · γ′. At t = 1, γ = (1, 1, 1) and γ′ = (1, 2t, 3t²) = (1, 2, 3), so it is 2 × 6 = 12.",
    hints: ["|γ|² = γ · γ, so its derivative is 2γ · γ′.", "γ′ = (1, 2t, 3t²)."],
    check: mvpy("round(float(d(lambda t: t ** 2 + t ** 4 + t ** 6, [1], 0)), 9)"),
  }),
  written({
    id: "cp-polar-theta",
    concept: "mv.chain-rule-practice",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "cr-practice",
    prompt:
      "$f(x, y) = x^2 + 3y$ with $x = r\\cos\\theta$ and $y = r\\sin\\theta$. What is $\\frac{\\partial f}{\\partial \\theta}$ at $r = 2$, $\\theta = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "∂f/∂θ = f_x x_θ + f_y y_θ = 2x(−r sin θ) + 3(r cos θ). At r = 2, θ = 0: x = 2, sin θ = 0 and cos θ = 1, so it is 0 + 6 = 6.",
    hints: ["x_θ = −r sin θ and y_θ = r cos θ.", "At θ = 0 the point is (2, 0)."],
    check: mvpy("round(float(d(lambda t: (2 * math.cos(t)) ** 2 + 3 * (2 * math.sin(t)), [0], 0)), 9)"),
  }),
  written({
    id: "cp-change-vars",
    concept: "mv.chain-rule-practice",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "cr-practice",
    prompt:
      "$z = x^2y$, with $x = s + t$ and $y = s - t$. What is $\\frac{\\partial z}{\\partial t}$ at $(s, t) = (2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "∂z/∂t = z_x x_t + z_y y_t = 2xy × 1 + x² × (−1). At (s, t) = (2, 1), x = 3 and y = 1, so it is 6 − 9 = −3.",
    hints: ["Both x and y move when t does.", "x_t = 1 and y_t = −1."],
    check: mvpy("d(lambda s, t: (s + t) ** 2 * (s - t), [2, 1], 1)"),
  }),
  written({
    id: "cp-composite-det",
    concept: "mv.chain-rule-practice",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cr-practice",
    prompt:
      "$g(x, y) = (x + y,\\ x - y)$ and $f(u, v) = (u^2,\\ uv)$. What is the determinant of the Jacobian of $f \\circ g$ at $(1, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    explanation:
      "J of f ∘ g is J_f(g(1, 0)) J_g, and the determinant of a product is the product of the determinants. g(1, 0) = (1, 1), J_f = [[2u, 0], [v, u]] has determinant 2u² = 2 there, and J_g = [[1, 1], [1, −1]] has determinant −2. So the answer is −4.",
    hints: ["det(AB) = det A det B.", "Evaluate J_f at g(1, 0) = (1, 1)."],
    check: mvpy("det(jac(lambda x, y: [(x + y) ** 2, (x + y) * (x - y)], [1, 0]))"),
  }),
  written({
    id: "cp-affine-norm",
    concept: "mv.chain-rule-practice",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cr-practice",
    prompt:
      "$h(x) = |Ax + b|^2$ with $A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 2 \\end{pmatrix}$ and $b = (0, -1)$. What is the second entry of $\\nabla h(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "h = f(Ax + b) with f(u) = |u|², whose gradient is 2u. At x = (1, 1), Ax + b = (2, 1), so ∇f = (4, 2), and ∇h = Aᵀ(4, 2). Row 2 of Aᵀ is column 2 of A, (1, 2), so the entry is 4 + 4 = 8.",
    hints: ["The gradient of |u|² is 2u.", "Then ∇h = Aᵀ ∇f(Ax + b)."],
    check: mvpy("d(lambda x, y: (x + y) ** 2 + (2 * y - 1) ** 2, [1, 1], 1)"),
  }),
  written({
    id: "cp-grad-affine",
    concept: "mv.chain-rule-practice",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cr-practice",
    prompt:
      "Define `grad_affine(grad_f, A, b, x)`, where `A` is a list of rows, `b` and `x` are lists, and `grad_f(u)` returns the gradient of $f$ at `u` as a list. Return the gradient of $h(x) = f(Ax + b)$ at `x`, which is $A^{\\mathsf T} \\nabla f(Ax + b)$, as a list. Then print `grad_affine(lambda u: [2 * u[0], 3], [[1, 2], [0, 1]], [1, -1], [1, 1])`.",
    question: {
      kind: "code",
      fileName: "grad_affine.py",
      starterCode: `def grad_affine(grad_f, A, b, x):
    return []
`,
      tests: `def test_the_identity_passes_the_gradient_through():
    got = grad_affine(lambda u: [u[1], u[0]], [[1, 0], [0, 1]], [0, 0], [2, 3])
    expect_equal(got, [3, 2])


def test_a_wide_matrix_gives_a_longer_gradient():
    got = grad_affine(lambda u: [2 * u[0]], [[1, 2, -1]], [1], [1, 1, 1])
    expect_equal(got, [6, 12, -6])


def test_the_transpose_not_the_matrix():
    got = grad_affine(lambda u: [1, 0], [[1, 2], [3, 4]], [0, 0], [0, 0])
    expect_equal(got, [1, 2])


def test_program():
    expect_equal(output(), "[8, 19]\\n")
`,
    },
    solution: `def grad_affine(grad_f, A, b, x):
    u = [sum(a * v for a, v in zip(row, x)) + c for row, c in zip(A, b)]
    g = grad_f(u)
    return [sum(A[i][j] * g[i] for i in range(len(A))) for j in range(len(x))]


print(grad_affine(lambda u: [2 * u[0], 3], [[1, 2], [0, 1]], [1, -1], [1, 1]))
`,
    hints: ["First work out u = Ax + b, then g = grad_f(u).", "Entry j of Aᵀg is column j of A dotted with g."],
  }),

  // Implicit differentiation.
  written({
    id: "imp-circle",
    concept: "mv.implicit-differentiation",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "cr-implicit",
    prompt: "What is the slope of the circle $x^2 + y^2 = 13$ at $(2, 3)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{2}{3}" },
    wrong: ["\\frac{2}{3}", "-\\frac{3}{2}", "\\frac{3}{2}"],
    explanation: "F_x = 2x = 4 and F_y = 2y = 6, so dy/dx = −4/6 = −2/3.",
    hints: ["dy/dx = −F_x / F_y.", "Mind the sign."],
    check: mvpyq("-d(lambda x, y: x ** 2 + y ** 2, [2, 3], 0) / d(lambda x, y: x ** 2 + y ** 2, [2, 3], 1)"),
  }),
  written({
    id: "imp-line",
    concept: "mv.implicit-differentiation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cr-implicit",
    prompt: "By implicit differentiation, what is the slope of the line $2x + 5y = 7$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.4 },
    wrong: ["0.4", "-2.5", "2.5"],
    explanation: "F_x = 2 and F_y = 5, so dy/dx = −2/5 = −0.4, as solving y = (7 − 2x)/5 also gives.",
    hints: ["dy/dx = −F_x / F_y.", "F_x = 2 and F_y = 5."],
    check: "-2 / 5",
  }),
  written({
    id: "imp-product",
    concept: "mv.implicit-differentiation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cr-implicit",
    prompt: "What is the slope of the curve $xy = 6$ at $(2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1.5 },
    wrong: ["1.5", "-3", "-2"],
    explanation: "F = xy has F_x = y = 3 and F_y = x = 2, so dy/dx = −3/2 = −1.5.",
    hints: ["F_x = y and F_y = x.", "dy/dx = −F_x / F_y."],
    check: mvpy("-d(lambda x, y: x * y, [2, 3], 0) / d(lambda x, y: x * y, [2, 3], 1)"),
  }),
  written({
    id: "imp-sign",
    concept: "mv.implicit-differentiation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cr-implicit",
    prompt:
      "At a point on the level curve $F(x, y) = c$, $F_x = 4$ and $F_y = -2$. What is the slope of the curve there?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["-2", "0.5", "-0.5"],
    explanation: "dy/dx = −F_x / F_y = −4 / (−2) = 2.",
    hints: ["dy/dx = −F_x / F_y.", "Two minus signs."],
    check: "-4 / -2",
  }),
  written({
    id: "imp-surface",
    concept: "mv.implicit-differentiation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cr-implicit",
    prompt:
      "Near $(2, 1, 2)$ the sphere $x^2 + y^2 + z^2 = 9$ is a graph $z(x, y)$. What is $\\frac{\\partial z}{\\partial x}$ there?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-2", "-0.5"],
    explanation: "∂z/∂x = −F_x / F_z = −2x / 2z = −2/2 = −1.",
    hints: ["∂z/∂x = −F_x / F_z.", "F_x = 2x and F_z = 2z."],
    check: mvpy(
      "-d(lambda x, y, z: x ** 2 + y ** 2 + z ** 2, [2, 1, 2], 0) / d(lambda x, y, z: x ** 2 + y ** 2 + z ** 2, [2, 1, 2], 2)",
    ),
  }),
  written({
    id: "imp-cubic",
    concept: "mv.implicit-differentiation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "cr-implicit",
    prompt: "What is the slope of the curve $x^3 + xy + y^3 = 3$ at $(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "F_x = 3x² + y = 4 and F_y = x + 3y² = 4 at (1, 1), so dy/dx = −4/4 = −1.",
    hints: ["Find F_x and F_y, minding the xy term in each.", "Then dy/dx = −F_x / F_y."],
    check: mvpy(
      "-d(lambda x, y: x ** 3 + x * y + y ** 3, [1, 1], 0) / d(lambda x, y: x ** 3 + x * y + y ** 3, [1, 1], 1)",
    ),
  }),
  written({
    id: "imp-tangent-line",
    concept: "mv.implicit-differentiation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "cr-implicit",
    prompt:
      "The tangent line to $x^2 - xy + 2y^2 = 8$ at $(2, 2)$ is $y = mx + k$. What is $k$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{3}" },
    explanation:
      "F_x = 2x − y = 2 and F_y = −x + 4y = 6 at (2, 2), so m = −2/6 = −1/3. The line through (2, 2) is y = 2 − (x − 2)/3, so k = 2 + 2/3 = 8/3.",
    hints: ["Find the slope m = −F_x / F_y first.", "Then k = 2 − m × 2."],
    check: mvpyq(
      "(lambda F, a, b: b + d(F, [a, b], 0) / d(F, [a, b], 1) * a)(lambda x, y: x ** 2 - x * y + 2 * y ** 2, 2, 2)",
    ),
  }),
  written({
    id: "imp-vertical",
    concept: "mv.implicit-differentiation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cr-implicit",
    prompt:
      "On the curve $x^2 + 4y^2 = 9$, the formula $-F_x / F_y$ breaks down where $F_y = 0$, and the tangent is vertical. At which such point with $x > 0$? Give its $x$-coordinate.",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "F_y = 8y, which is 0 when y = 0. Then x² = 9, so x = 3 on the right. There the curve turns vertical.",
    hints: ["F_y = 8y.", "Put y = 0 into the equation of the curve."],
    check: "9 ** 0.5",
  }),
  written({
    id: "imp-exp",
    concept: "mv.implicit-differentiation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cr-implicit",
    prompt: "What is the slope of the curve $e^{xy} + y = 2$ at $(0, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "F_x = y e^(xy) = 1 and F_y = x e^(xy) + 1 = 1 at (0, 1), so dy/dx = −1/1 = −1.",
    hints: ["Differentiate e^(xy) in x with y held still, and then in y.", "At (0, 1), e^(xy) = 1."],
    check: mvpy(
      "round(float(-d(lambda x, y: math.exp(x * y) + y, [0, 1], 0) / d(lambda x, y: math.exp(x * y) + y, [0, 1], 1)), 9)",
    ),
  }),
  written({
    id: "imp-prove",
    concept: "mv.implicit-differentiation",
    mode: "reasoning",
    difficulty: 1,
    slot: "cr-prove",
    ...proof(
      "Let $a, b > 0$, and let $(x_0, y_0)$ lie on the ellipse $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$. Prove that the tangent line there is $\\frac{x x_0}{a^2} + \\frac{y y_0}{b^2} = 1$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds the slope by implicit differentiation, dy/dx = −F_x / F_y with F = x²/a² + y²/b², and writes the line through (x₀, y₀) with that slope; or uses that ∇F(x₀, y₀), which is never 0 on the ellipse, is at right angles to the tangent.",
            concepts: ["mv.implicit-differentiation"],
          },
          {
            criterion: "justified",
            guide: "Simplifies correctly, using x₀²/a² + y₀²/b² = 1 to reach the right-hand side 1.",
          },
          {
            criterion: "cases",
            guide:
              "Treats y₀ = 0 apart, where F_y = 0 and the slope formula does not apply: at (±a, 0) the tangent is the vertical line x = ±a, which the formula also gives. A proof through the gradient covers every point at once, and scores full marks here.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the tangent line is x x₀/a² + y y₀/b² = 1 at every point of the ellipse.",
          },
        ],
        solution: [
          "Let $F(x, y) = \\frac{x^2}{a^2} + \\frac{y^2}{b^2}$, so $F_x = \\frac{2x}{a^2}$ and $F_y = \\frac{2y}{b^2}$.",
          "If $y_0 \\neq 0$, then $F_y(x_0, y_0) \\neq 0$, so the slope there is $-\\frac{F_x}{F_y} = -\\frac{b^2 x_0}{a^2 y_0}$.",
          "The tangent line is $y - y_0 = -\\frac{b^2 x_0}{a^2 y_0}(x - x_0)$. Multiplying by $\\frac{y_0}{b^2}$ gives $\\frac{y y_0}{b^2} - \\frac{y_0^2}{b^2} = -\\frac{x x_0}{a^2} + \\frac{x_0^2}{a^2}$.",
          "So $\\frac{x x_0}{a^2} + \\frac{y y_0}{b^2} = \\frac{x_0^2}{a^2} + \\frac{y_0^2}{b^2} = 1$, since $(x_0, y_0)$ is on the ellipse.",
          "If $y_0 = 0$, then $x_0 = \\pm a$. Near $(\\pm a, 0)$ the ellipse is a graph $x(y)$, with $\\frac{dx}{dy} = -\\frac{F_y}{F_x} = 0$ at $y = 0$, so the tangent is the vertical line $x = \\pm a$.",
          "The formula gives $\\frac{x(\\pm a)}{a^2} = 1$, that is $x = \\pm a$, the same line. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "F = x²/a² + y²/b², with F_x = 2x/a² and F_y = 2y/b².",
              "If y₀ ≠ 0: slope = −F_x/F_y = −b²x₀/(a²y₀), so the tangent is y − y₀ = −b²x₀/(a²y₀) (x − x₀).",
              "Multiply by y₀/b²: yy₀/b² − y₀²/b² = −xx₀/a² + x₀²/a², so xx₀/a² + yy₀/b² = x₀²/a² + y₀²/b² = 1.",
              "If y₀ = 0, x₀ = ±a and F_y = 0, so the slope formula fails; there F_x ≠ 0, dx/dy = −F_y/F_x = 0, and the tangent is the vertical line x = ±a.",
              "The formula gives x(±a)/a² = 1, i.e. x = ±a, so it holds there too.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the vertical tangents missed",
            answer: [
              "Differentiating, 2x/a² + 2yy′/b² = 0, so y′ = −b²x/(a²y).",
              "The tangent at (x₀, y₀) is y − y₀ = −b²x₀/(a²y₀) (x − x₀).",
              "Rearranging, xx₀/a² + yy₀/b² = x₀²/a² + y₀²/b² = 1.",
              "So the tangent at every point of the ellipse is xx₀/a² + yy₀/b² = 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 4,
            failure: "missing-case",
          },
          {
            label: "the sign lost",
            answer: [
              "The slope is F_x/F_y = b²x₀/(a²y₀).",
              "So the tangent is y − y₀ = b²x₀/(a²y₀) (x − x₀).",
              "Rearranging gives xx₀/a² + yy₀/b² = 1.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "through the gradient",
            answer: [
              "Let F = x²/a² + y²/b². The ellipse is the level curve F = 1.",
              "∇F(x₀, y₀) = (2x₀/a², 2y₀/b²), which is not 0, since x₀ and y₀ are not both 0 on the ellipse.",
              "Along the curve, implicit differentiation gives F_x dx + F_y dy = 0, so every tangent direction is at right angles to ∇F; as ∇F ≠ 0, the tangent line is the line through (x₀, y₀) at right angles to it.",
              "That line is ∇F · (x − x₀, y − y₀) = 0: 2x₀(x − x₀)/a² + 2y₀(y − y₀)/b² = 0.",
              "Halving and using x₀²/a² + y₀²/b² = 1: xx₀/a² + yy₀/b² = 1, at every point of the ellipse.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Implicit differentiation gives the slope wherever F_y ≠ 0. Where is F_y = 0 on the ellipse?",
          "Use that (x₀, y₀) lies on the ellipse to tidy the right-hand side.",
        ],
      },
    ),
  }),
];
