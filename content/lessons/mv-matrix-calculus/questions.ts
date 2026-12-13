import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for derivatives with respect to vectors and matrices, each served as written. */
export const questions = [
  // Shapes and layouts.
  written({
    id: "vd-rows",
    concept: "mv.vector-derivatives",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "mc-layout",
    prompt:
      "A loss $L$ depends on a matrix $W$ with 4 rows and 3 columns. How many rows has $\\frac{\\partial L}{\\partial W}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "12", "1"],
    explanation: "∂L/∂W has the shape of W, 4 by 3: one entry for each weight.",
    hints: ["A gradient takes the shape of its variable.", "What shape is W?"],
    check: "len([[0] * 3 for _ in range(4)])",
  }),
  written({
    id: "vd-jacobian-columns",
    concept: "mv.vector-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "mc-layout",
    prompt: "$y = Wx$, where $W$ is 4 by 3. How many columns has the Jacobian $\\frac{\\partial y}{\\partial x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "12", "1"],
    explanation:
      "y has 4 entries and x has 3, so the Jacobian is 4 by 3, a column for each entry of x. In fact it is W itself.",
    hints: [
      "The Jacobian has a row for each output and a column for each input.",
      "x has as many entries as W has columns.",
    ],
    check: "len([[0] * 3 for _ in range(4)][0])",
  }),
  written({
    id: "vd-gradient-entry",
    concept: "mv.vector-derivatives",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mc-layout",
    prompt:
      "$f(x) = x_1^2x_2 + 3x_3$. What is the first entry of $\\frac{\\partial f}{\\partial x}$ at $x = (1, 2, 5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "3", "2"],
    explanation: "The first entry is ∂f/∂x₁ = 2x₁x₂, which at (1, 2, 5) is 4. The whole gradient is (4, 1, 3).",
    hints: ["Entry 1 of the gradient is the derivative in x₁.", "Hold x₂ and x₃ still."],
    check: mvpy("grad(lambda a, b, c: a ** 2 * b + 3 * c, [1, 2, 5])[0]"),
  }),
  written({
    id: "vd-det-entry",
    concept: "mv.vector-derivatives",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mc-layout",
    prompt:
      "$f(X) = \\det X$ for 2 by 2 matrices. At $X = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, what is the entry in row 1, column 2 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-2", "4"],
    explanation: "det X = X₁₁X₂₂ − X₁₂X₂₁, whose derivative in X₁₂ is −X₂₁ = −3.",
    hints: ["Write det X out in its four entries.", "Differentiate in X₁₂, holding the rest still."],
    check: mvpy("grad(lambda a, b, c, e: a * e - b * c, [1, 2, 3, 4])[1]"),
  }),
  written({
    id: "vd-frobenius",
    concept: "mv.vector-derivatives",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mc-layout",
    prompt:
      "$f(X)$ is the sum of the squares of the entries of $X$. At $X = \\begin{pmatrix} 1 & -1 \\\\ 2 & 0 \\end{pmatrix}$, what is the entry in row 2, column 1 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "-2"],
    explanation: "Each entry appears once, as X_ij², so ∂f/∂X = 2X, and its entry in row 2, column 1 is 2 × 2 = 4.",
    hints: ["Only the term X₂₁² depends on X₂₁.", "∂f/∂X = 2X."],
    check: mvpy("grad(lambda a, b, c, e: a * a + b * b + c * c + e * e, [1, -1, 2, 0])[2]"),
  }),
  written({
    id: "vd-chain",
    concept: "mv.vector-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "mc-layout",
    prompt:
      "$L = \\|Wx\\|^2$ with $W = \\begin{pmatrix} 1 & 0 & 2 \\\\ 0 & 1 & -1 \\end{pmatrix}$. What is the third entry of $\\frac{\\partial L}{\\partial x}$ at $x = (1, 1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "With h = Wx = (3, 0), L = ‖h‖² has ∂L/∂h = 2h = (6, 0), and the chain rule gives ∂L/∂x = Wᵀ(6, 0) = (6, 0, 12). Its third entry is 12.",
    hints: ["Let h = Wx. What is ∂L/∂h?", "Then ∂L/∂x = Wᵀ ∂L/∂h, the shape of x."],
    check: mvpy("grad(lambda a, b, c: (a + 2 * c) ** 2 + (b - c) ** 2, [1, 1, 1])[2]"),
  }),
  written({
    id: "vd-trace-squared",
    concept: "mv.vector-derivatives",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "mc-layout",
    prompt:
      "$f(X) = (\\operatorname{tr} X)^2$. At $X = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$, what is the entry in row 2, column 2 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "f = (X₁₁ + X₂₂)², so ∂f/∂X₂₂ = 2(X₁₁ + X₂₂) = 10. The off-diagonal entries of ∂f/∂X are 0: ∂f/∂X = 2 tr(X) I.",
    hints: ["Only the diagonal entries appear in the trace.", "Use the chain rule on the square."],
    check: mvpy("grad(lambda a, b, c, e: (a + e) ** 2, [2, 1, 0, 3])[3]"),
  }),
  written({
    id: "vd-norm",
    concept: "mv.vector-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mc-layout",
    prompt: "$f(x) = \\|x\\|$. What is the third entry of $\\nabla f$ at $x = (3, 4, 12)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{12}{13}" },
    explanation:
      "‖x‖ = (x · x)^(1/2), so by the chain rule ∇‖x‖ = ½(x · x)^(−1/2) × 2x = x/‖x‖. Here ‖x‖ = 13, so the third entry is 12/13.",
    hints: ["Write ‖x‖ as the square root of x · x.", "The gradient of x · x is 2x."],
    check: `str(__import__('fractions').Fraction(${mvpy("grad(lambda a, b, c: math.sqrt(a * a + b * b + c * c), [3, 4, 12])[2]")}).limit_denominator(1000))`,
  }),
  written({
    id: "vd-layout",
    concept: "mv.vector-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "mc-layout",
    prompt:
      "A book writes $\\frac{\\partial y}{\\partial x}$ in denominator layout, with a row for each entry of $x$. For $y = Ax$, where $A$ is 2 by 5, how many rows has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "x has 5 entries, so in denominator layout the derivative is 5 by 2: Aᵀ, the transpose of the Jacobian A that numerator layout gives.",
    hints: ["How many entries has x, if A is 2 by 5?", "Denominator layout transposes the Jacobian."],
    check: "len([[0] * 2 for _ in range(5)])",
  }),
  written({
    id: "vd-matrix-gradient",
    concept: "mv.vector-derivatives",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mc-layout",
    prompt:
      "Define `matrix_gradient(f, X, h=1e-6)`, where `f` takes a matrix as a list of rows and returns a number. Return $\\frac{\\partial f}{\\partial X}$ as a list of rows the shape of `X`, each entry estimated by the central difference $\\frac{f(X + hE_{ij}) - f(X - hE_{ij})}{2h}$, where $E_{ij}$ has 1 in row $i$, column $j$ and 0 elsewhere. Then print `[[round(v, 6) for v in row] for row in matrix_gradient(lambda X: X[0][0] * X[1][1] - X[0][1] * X[1][0], [[1.0, 2.0], [3.0, 4.0]])]`.",
    question: {
      kind: "code",
      fileName: "matrix_gradient.py",
      starterCode: `def matrix_gradient(f, X, h=1e-6):
    return [[0.0]]
`,
      tests: `def test_it_has_the_shape_of_x():
    got = matrix_gradient(lambda X: sum(sum(row) for row in X), [[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
    expect_equal([len(row) for row in got], [3, 3])
    for row in got:
        for v in row:
            expect_close(v, 1, tol=1e-6)


def test_sum_of_squares_gives_twice_x():
    X = [[1.0, -2.0], [0.5, 3.0]]
    got = matrix_gradient(lambda M: sum(v * v for row in M for v in row), X)
    for row, wanted in zip(got, X):
        for v, w in zip(row, wanted):
            expect_close(v, 2 * w, tol=1e-5)


def test_x_is_not_changed():
    X = [[1.0, 2.0], [3.0, 4.0]]
    matrix_gradient(lambda M: M[0][1] * M[1][0], X)
    expect_equal(X, [[1.0, 2.0], [3.0, 4.0]])


def test_program():
    expect_equal(output(), "[[4.0, -3.0], [-2.0, 1.0]]\\n")
`,
    },
    solution: `def matrix_gradient(f, X, h=1e-6):
    out = []
    for i in range(len(X)):
        row = []
        for j in range(len(X[0])):
            up = [list(r) for r in X]
            down = [list(r) for r in X]
            up[i][j] += h
            down[i][j] -= h
            row.append((f(up) - f(down)) / (2 * h))
        out.append(row)
    return out


print([[round(v, 6) for v in row] for row in matrix_gradient(lambda X: X[0][0] * X[1][1] - X[0][1] * X[1][0], [[1.0, 2.0], [3.0, 4.0]])])
`,
    hints: [
      "Copy X before nudging one entry, so the caller's matrix is left alone: [list(r) for r in X].",
      "Build the answer row by row, an entry for each entry of X.",
    ],
  }),

  // Gradients by hand.
  written({
    id: "mi-linear",
    concept: "mv.matrix-identities",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "mc-identities",
    prompt: "$a = (3, -1, 2)$. What is the second entry of $\\nabla(a^{\\mathsf T}x)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "3", "0"],
    explanation: "∇(aᵀx) = a, at every x, so its second entry is −1.",
    hints: ["aᵀx = 3x₁ − x₂ + 2x₃.", "Differentiate in x₂."],
    check: mvpy("grad(lambda a, b, c: 3 * a - b + 2 * c, [0, 0, 0])[1]"),
  }),
  written({
    id: "mi-quadratic-symmetric",
    concept: "mv.matrix-identities",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is the first entry of $\\nabla(x^{\\mathsf T}Ax)$ at $x = (1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "12", "4"],
    explanation: "A is symmetric, so the gradient is 2Ax = 2(3, 4) = (6, 8). Its first entry is 6.",
    hints: ["For symmetric A, ∇(xᵀAx) = 2Ax.", "Ax = (3, 4)."],
    check: mvpy("grad(lambda x, y: 2 * x * x + 2 * x * y + 3 * y * y, [1, 1])[0]"),
  }),
  written({
    id: "mi-quadratic",
    concept: "mv.matrix-identities",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$. What is the first entry of $\\nabla(x^{\\mathsf T}Ax)$ at $x = (1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["6", "3", "2"],
    explanation:
      "A is not symmetric, so the gradient is (A + Aᵀ)x. A + Aᵀ has rows (2, 2) and (2, 2), so the gradient is (4, 4). 2Ax would give 6.",
    hints: ["∇(xᵀAx) = (A + Aᵀ)x.", "Is A symmetric?"],
    check: mvpy("grad(lambda x, y: x * x + 2 * x * y + y * y, [1, 1])[0]"),
  }),
  written({
    id: "mi-lsq-zero",
    concept: "mv.matrix-identities",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ and $b = (1, 1)$. What is the second entry of $\\nabla\\|Ax - b\\|^2$ at $x = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: -12 },
    wrong: ["12", "-6", "-8"],
    explanation: "At x = 0 the gradient 2Aᵀ(Ax − b) is −2Aᵀb = −2(4, 6) = (−8, −12). Its second entry is −12.",
    hints: ["∇‖Ax − b‖² = 2Aᵀ(Ax − b).", "Aᵀb takes the columns of A dotted with b."],
    check: mvpy("grad(lambda x, y: (x + 2 * y - 1) ** 2 + (3 * x + 4 * y - 1) ** 2, [0, 0])[1]"),
  }),
  written({
    id: "mi-trace",
    concept: "mv.matrix-identities",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$. What is the entry in row 1, column 2 of $\\frac{\\partial}{\\partial X}\\operatorname{tr}(AX)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "4"],
    explanation:
      "∂ tr(AX)/∂X = Aᵀ, whose entry in row 1, column 2 is A₂₁ = 3. Indeed X₁₂ appears in tr(AX) only as A₂₁X₁₂.",
    hints: ["tr(AX) = Σ A_ji X_ij.", "So the gradient is Aᵀ."],
    check: mvpy("grad(lambda a, b, c, e: 1 * a + 2 * c + 3 * b + 4 * e, [0, 0, 0, 0])[1]"),
  }),
  written({
    id: "mi-outer",
    concept: "mv.matrix-identities",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "mc-identities",
    prompt:
      "$a = (1, 2)$ and $b = (3, -1, 4)$, and $X$ is 2 by 3. What is the entry in row 2, column 3 of $\\frac{\\partial}{\\partial X}(a^{\\mathsf T}Xb)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "aᵀXb = Σ aᵢXᵢⱼbⱼ, so its derivative in X₂₃ is a₂b₃ = 2 × 4 = 8. The whole gradient is abᵀ.",
    hints: ["Write aᵀXb as a double sum.", "Which term holds X₂₃?"],
    check: mvpy(
      "grad(lambda *x: sum([1, 2][i] * x[3 * i + j] * [3, -1, 4][j] for i in range(2) for j in range(3)), [0] * 6)[5]",
    ),
  }),
  written({
    id: "mi-lsq-point",
    concept: "mv.matrix-identities",
    mode: "reasoning",
    difficulty: 0,
    seconds: 100,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix}$ and $b = (1, 2, 2)$. What is the second entry of $\\nabla\\|Ax - b\\|^2$ at $x = (1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Ax = (1, 2, 3), so the residual Ax − b is (0, 0, 1). The gradient 2Aᵀ(0, 0, 1) is twice the last row of A, (2, 4). Its second entry is 4.",
    hints: ["Work out the residual Ax − b first.", "Then 2Aᵀ times it."],
    check: mvpy("grad(lambda x, y: (x - 1) ** 2 + (x + y - 2) ** 2 + (x + 2 * y - 2) ** 2, [1, 1])[1]"),
  }),
  written({
    id: "mi-ridge",
    concept: "mv.matrix-identities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mc-identities",
    prompt: "$b = (3, 6)$. Which $x$ minimises $\\|x - b\\|^2 + 2\\|x\\|^2$? Give its first entry.",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The gradient is 2(x − b) + 4x, which is 0 when 6x = 2b, so x = b/3 = (1, 2). The penalty pulls x towards 0. Its first entry is 1.",
    hints: ["Set the gradient 2(x − b) + 4x to 0.", "Solve for x."],
    check: mvpy("solve([[6, 0], [0, 6]], [6, 12])[0]"),
  }),
  written({
    id: "mi-hessian",
    concept: "mv.matrix-identities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mc-identities",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$. What is the entry in row 2, column 2 of the Hessian of $\\|Ax - b\\|^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "The Hessian is 2AᵀA, whatever b is. Entry (2, 2) of AᵀA is column 2 of A dotted with itself, 4 + 1 + 0 = 5, so the answer is 10.",
    hints: ["The gradient is 2Aᵀ(Ax − b); differentiate once more.", "The Hessian is 2AᵀA."],
    check: mvpy("hess(lambda x, y: (x + 2 * y - 1) ** 2 + (y - 2) ** 2 + (x - 3) ** 2, [0, 0])[1][1]"),
  }),
  written({
    id: "mi-prove",
    concept: "mv.matrix-identities",
    mode: "reasoning",
    difficulty: 1,
    slot: "mc-prove",
    ...proof(
      "Let $A$ be an $n \\times n$ matrix and $f(x) = x^{\\mathsf T}Ax$. Prove that $\\nabla f(x) = (A + A^{\\mathsf T})x$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Uses that entry k of ∇f is ∂f/∂x_k, and writes f as the double sum Σᵢⱼ Aᵢⱼxᵢxⱼ.",
            concepts: ["mv.gradient"],
          },
          {
            criterion: "justified",
            guide:
              "Differentiates each term correctly: x_j when i = k, x_i when j = k, and 2x_k when both, getting Σⱼ A_kj xⱼ + Σᵢ A_ik xᵢ.",
          },
          {
            criterion: "cases",
            guide:
              "Accounts for every term holding x_k, the ones with i = k, the ones with j = k, and the diagonal term with both, without dropping or doubling any.",
          },
          {
            criterion: "conclusion",
            guide: "Recognises the two sums as (Ax)_k and (Aᵀx)_k and concludes ∇f = (A + Aᵀ)x.",
            concepts: ["la.transpose"],
          },
        ],
        solution: [
          "$f(x) = \\sum_{i,j} A_{ij}x_ix_j$. Fix $k$; entry $k$ of $\\nabla f$ is $\\partial f / \\partial x_k$.",
          "By the product rule, $\\frac{\\partial}{\\partial x_k}(x_ix_j) = [i = k]\\,x_j + [j = k]\\,x_i$, which covers $i = j = k$, where it gives $2x_k$.",
          "So $\\frac{\\partial f}{\\partial x_k} = \\sum_j A_{kj}x_j + \\sum_i A_{ik}x_i$.",
          "The first sum is $(Ax)_k$, and the second is $\\sum_i (A^{\\mathsf T})_{ki}x_i = (A^{\\mathsf T}x)_k$.",
          "So $\\nabla f(x) = Ax + A^{\\mathsf T}x = (A + A^{\\mathsf T})x$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f = Σᵢⱼ Aᵢⱼ xᵢ xⱼ.",
              "∂(xᵢxⱼ)/∂x_k = δᵢₖ xⱼ + δⱼₖ xᵢ by the product rule (2x_k when i = j = k).",
              "So ∂f/∂x_k = Σⱼ A_kj xⱼ + Σᵢ A_ik xᵢ = (Ax)_k + (Aᵀx)_k.",
              "Hence ∇f = (A + Aᵀ)x.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "symmetry assumed",
            answer: [
              "f = xᵀAx is a quadratic, like ax² in one variable.",
              "The derivative of ax² is 2ax, so ∇f = 2Ax.",
              "2Ax = (A + A)x, which is (A + Aᵀ)x.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "equivocation",
          },
          {
            label: "only the diagonal",
            answer: [
              "f = Σᵢⱼ Aᵢⱼ xᵢ xⱼ.",
              "The only term with x_k squared is A_kk x_k², whose derivative is 2A_kk x_k.",
              "So ∂f/∂x_k = 2A_kk x_k, and ∇f = 2 diag(A) x.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "by the differential",
            answer: [
              "f(x + h) = (x + h)ᵀA(x + h) = xᵀAx + xᵀAh + hᵀAx + hᵀAh.",
              "hᵀAx is a number, so it equals its transpose xᵀAᵀh; the linear part is xᵀAh + xᵀAᵀh = ((A + Aᵀ)x) · h.",
              "|hᵀAh| ≤ C|h|² for a constant C, which is small compared with |h|.",
              "So f is differentiable with Df(x)h = ((A + Aᵀ)x) · h, and the gradient is (A + Aᵀ)x.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["Write xᵀAx as a double sum over i and j.", "Which terms hold x_k? Some have i = k, some j = k."],
      },
    ),
  }),

  // Differentials and the trace.
  written({
    id: "md-trace-trick",
    concept: "mv.matrix-differentials",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mc-differentials",
    prompt:
      "$df = \\operatorname{tr}(B\\,dX)$ with $B = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$. What is the entry in row 2, column 1 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation: "tr(B dX) = tr(Gᵀ dX) with Gᵀ = B, so ∂f/∂X = G = Bᵀ. Its entry in row 2, column 1 is B₁₂ = 2.",
    hints: ["Match tr(B dX) with tr(Gᵀ dX).", "So G = Bᵀ."],
    check: mvpy("grad(lambda a, b, c, e: 1 * a + 2 * c + 3 * b + 4 * e, [0, 0, 0, 0])[2]"),
  }),
  written({
    id: "md-inverse-change",
    concept: "mv.matrix-differentials",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mc-differentials",
    prompt:
      "$X = 2I$, 2 by 2, and $dX$ has $\\varepsilon$ in row 1, column 1 and 0 elsewhere. To first order, $X^{-1}$ changes in row 1, column 1 by $c\\varepsilon$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.25 },
    wrong: ["0.25", "-0.5", "-1"],
    explanation:
      "d(X⁻¹) = −X⁻¹ dX X⁻¹ = −(½)(dX)(½) = −dX/4, so the entry changes by −ε/4: c = −0.25. As 1/(2 + ε) ≈ ½ − ε/4.",
    hints: ["d(X⁻¹) = −X⁻¹ dX X⁻¹.", "X⁻¹ = I/2."],
    check: mvpy("round(float(d(lambda t: inv([[2 + t, 0], [0, 2]])[0][0], [0], 0)), 9)"),
  }),
  written({
    id: "md-logdet-grad",
    concept: "mv.matrix-differentials",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mc-differentials",
    prompt:
      "$X = \\begin{pmatrix} 2 & 0 \\\\ 0 & 5 \\end{pmatrix}$. What is the entry in row 2, column 2 of $\\frac{\\partial}{\\partial X}\\log\\det X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["5", "0.5", "-0.2"],
    explanation:
      "∂ log det X/∂X = X⁻ᵀ, which for this diagonal X has 1/5 = 0.2 in row 2, column 2. Indeed log det X = log X₁₁ + log X₂₂ here.",
    hints: ["The gradient of log det X is X⁻ᵀ.", "Invert the diagonal entries."],
    check: mvpy("round(float(d(lambda a, b, c, e: math.log(a * e - b * c), [2, 0, 0, 5], 3)), 9)"),
  }),
  written({
    id: "md-logdet-diff",
    concept: "mv.matrix-differentials",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mc-differentials",
    prompt:
      "At $X = I$, 2 by 2, what is $d\\log\\det X$ for $dX = \\begin{pmatrix} 0.1 & 0.3 \\\\ 0.2 & -0.05 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.05 },
    wrong: ["0.55", "0.1", "-0.05"],
    explanation:
      "d log det X = tr(X⁻¹ dX), and at X = I this is tr dX = 0.1 − 0.05 = 0.05. The off-diagonal entries do not count.",
    hints: ["d log det X = tr(X⁻¹ dX).", "At X = I it is the trace of dX."],
    check: mvpy(
      "round(float(along(lambda a, b, c, e: math.log(a * e - b * c), [1, 0, 0, 1], [F(1, 10), F(3, 10), F(1, 5), F(-1, 20)])), 9)",
    ),
  }),
  written({
    id: "md-product",
    concept: "mv.matrix-differentials",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "mc-differentials",
    prompt:
      "$X = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$ and $dX = \\begin{pmatrix} 0 & 0 \\\\ 1 & 0 \\end{pmatrix}$. What is the entry in row 1, column 1 of $d(X^2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "-1"],
    explanation:
      "d(X²) = dX X + X dX. Row 1, column 1 of dX X is 0 and of X dX is 1, so the entry is 1. Writing 2X dX would give 2: X and dX do not commute.",
    hints: ["d(X²) = dX X + X dX, not 2X dX.", "Work out row 1, column 1 of each product."],
    check: mvpy("d(lambda t: mul([[1, 1], [t, 1]], [[1, 1], [t, 1]])[0][0], [0], 0)"),
  }),
  written({
    id: "md-trace-axb",
    concept: "mv.matrix-differentials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "mc-differentials",
    prompt:
      "$f(X) = \\operatorname{tr}(AXB)$ with $A = \\begin{pmatrix} 1 & 0 \\\\ 2 & 1 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is the entry in row 1, column 2 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "df = tr(A dX B) = tr(BA dX) by cyclicity, so ∂f/∂X = (BA)ᵀ. BA has rows (2, 1) and (7, 3), so its transpose has rows (2, 7) and (1, 3), and the entry asked for is 7.",
    hints: ["Rotate tr(A dX B) so that dX comes last.", "Then the gradient is the transpose of what stands before dX."],
    check: mvpy(
      "grad(lambda a, b, c, e: (lambda X: sum(mul(mul([[1, 0], [2, 1]], X), [[0, 1], [1, 3]])[i][i] for i in range(2)))([[a, b], [c, e]]), [0, 0, 0, 0])[1]",
    ),
  }),
  written({
    id: "md-inverse-sum",
    concept: "mv.matrix-differentials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mc-differentials",
    prompt:
      "$f(X)$ is the sum of the entries of $X^{-1}$. At $X = \\begin{pmatrix} 2 & 0 \\\\ 0 & 4 \\end{pmatrix}$, what is the entry in row 1, column 2 of $\\frac{\\partial f}{\\partial X}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.125 },
    explanation:
      "f = 1ᵀX⁻¹1, so df = −1ᵀX⁻¹ dX X⁻¹1 = tr(−X⁻¹11ᵀX⁻¹ dX), and ∂f/∂X = −X⁻ᵀ11ᵀX⁻ᵀ. Here X⁻ᵀ1 = (0.5, 0.25), so entry (1, 2) is −0.5 × 0.25 = −0.125.",
    hints: ["Write f = 1ᵀX⁻¹1, with 1 the vector of ones.", "Use d(X⁻¹) = −X⁻¹ dX X⁻¹, then the trace trick."],
    check: mvpy("round(float(d(lambda a, b, c, e: sum(sum(r) for r in inv([[a, b], [c, e]])), [2, 0, 0, 4], 1)), 9)"),
  }),
  written({
    id: "md-logdet-entry",
    concept: "mv.matrix-differentials",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "mc-differentials",
    prompt:
      "$X = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $\\frac{\\partial}{\\partial X}\\log\\det X$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "The gradient is X⁻ᵀ. det X = 1, so X⁻¹ has rows (1, −1) and (−1, 2), symmetric like X, and its entry in row 1, column 2 is −1.",
    hints: ["∂ log det X/∂X = X⁻ᵀ.", "Invert X with the 2 by 2 formula."],
    check: mvpy("round(float(d(lambda a, b, c, e: math.log(a * e - b * c), [2, 1, 1, 1], 1)), 9)"),
  }),
  written({
    id: "md-gaussian",
    concept: "mv.matrix-differentials",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mc-differentials",
    prompt:
      "$f(X) = \\log\\det X + \\operatorname{tr}(X^{-1}S)$ with $S = \\begin{pmatrix} 4 & 0 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 1 of $\\frac{\\partial f}{\\partial X}$ at $X = 2I$?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.5 },
    explanation:
      "d log det X = tr(X⁻¹ dX) and d tr(X⁻¹S) = −tr(X⁻¹ dX X⁻¹S) = −tr(X⁻¹SX⁻¹ dX). So ∂f/∂X = X⁻ᵀ − (X⁻¹SX⁻¹)ᵀ. At X = 2I that is I/2 − S/4, whose entry (1, 1) is 0.5 − 1 = −0.5. The gradient is 0 at X = S: the covariance that best fits data with sample covariance S is S.",
    hints: ["Find the differential of each term.", "For the second, use d(X⁻¹) and rotate the trace so dX comes last."],
    check: mvpy(
      "round(float(d(lambda a, b, c, e: math.log(a * e - b * c) + sum(mul(inv([[a, b], [c, e]]), [[4, 0], [0, 1]])[i][i] for i in range(2)), [2, 0, 0, 2], 0)), 9)",
    ),
  }),
  written({
    id: "md-prove",
    concept: "mv.matrix-differentials",
    mode: "reasoning",
    difficulty: 1,
    slot: "mc-prove",
    ...proof(
      "Let $X = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ with $\\det X > 0$. Prove, from $\\det X = ad - bc$, that $\\frac{\\partial}{\\partial X}\\log\\det X = X^{-\\mathsf T}$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Uses ∂f/∂X as the 2 by 2 matrix of the partial derivatives in a, b, c and d, laid out as X is.",
            concepts: ["mv.vector-derivatives"],
          },
          {
            criterion: "justified",
            guide:
              "Finds the four partial derivatives of log(ad − bc) by the chain rule: d/D, −c/D, −b/D and a/D, with D = ad − bc.",
            concepts: ["calc.chain-rule"],
          },
          {
            criterion: "strategy",
            guide: "Compares with X⁻¹ = (1/D) times the matrix with rows (d, −b) and (−c, a), and transposes it.",
            concepts: ["la.inverse"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the matrix of partial derivatives is X⁻ᵀ, noting it differs from X⁻¹ unless b = c.",
          },
        ],
        solution: [
          "Let $D = ad - bc > 0$, so $\\log\\det X = \\log D$ is defined and differentiable.",
          "By the chain rule, $\\frac{\\partial}{\\partial a}\\log D = \\frac{d}{D}$, $\\frac{\\partial}{\\partial b}\\log D = \\frac{-c}{D}$, $\\frac{\\partial}{\\partial c}\\log D = \\frac{-b}{D}$ and $\\frac{\\partial}{\\partial d}\\log D = \\frac{a}{D}$.",
          "Laid out as $X$ is, $\\frac{\\partial}{\\partial X}\\log\\det X = \\frac{1}{D}\\begin{pmatrix} d & -c \\\\ -b & a \\end{pmatrix}$.",
          "And $X^{-1} = \\frac{1}{D}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$, whose transpose is exactly that matrix. So the gradient is $X^{-\\mathsf T}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let D = ad − bc. The partial derivatives of log D are d/D, −c/D, −b/D, a/D in a, b, c, d, by the chain rule.",
              "Laid out like X: (1/D) times the matrix with rows (d, −c) and (−b, a).",
              "X⁻¹ = (1/D) times rows (d, −b) and (−c, a), so its transpose is the matrix above.",
              "Hence ∂ log det X/∂X = X⁻ᵀ.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the transpose lost",
            answer: [
              "With D = ad − bc, the partial derivatives in a, b, c, d are d/D, −c/D, −b/D, a/D.",
              "X⁻¹ = (1/D) times rows (d, −b) and (−c, a).",
              "These are the same four numbers, so the gradient is X⁻¹.",
            ].join("\n"),
            scores: { definitions: 0, justified: 2, strategy: 1, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "a sign slipped",
            answer: [
              "∂/∂a log D = d/D, ∂/∂b = c/D, ∂/∂c = b/D, ∂/∂d = a/D.",
              "So the gradient is (1/D) times rows (d, c) and (b, a).",
              "This is X⁻ᵀ.",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, strategy: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "by cofactors",
            answer: [
              "∂(ad − bc)/∂X is the matrix of cofactors C, with rows (d, −c) and (−b, a), entry by entry.",
              "By the chain rule ∂ log D/∂X = C/D.",
              "The inverse is the adjugate over D, and the adjugate is Cᵀ, so X⁻¹ = Cᵀ/D and X⁻ᵀ = C/D.",
              "So ∂ log det X/∂X = X⁻ᵀ; it is X⁻¹ only when X is symmetric.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Differentiate log(ad − bc) in each of a, b, c and d.",
          "Lay the four derivatives out as X is laid out, then compare with the 2 by 2 inverse.",
        ],
      },
    ),
  }),
];
