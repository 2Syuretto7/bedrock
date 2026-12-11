import "server-only";
import { F, py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for the spectral theorem, positive definite matrices and quadratic forms, each served as written. */
export const questions = [
  // The spectral theorem.
  written({
    id: "sp-perpendicular",
    concept: "la2.spectral-theorem",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sy-spectral",
    prompt:
      "A symmetric $2 \\times 2$ matrix has eigenvector $(2, 1)$ for eigenvalue 3, and eigenvalue 5 with eigenvector $(1, k)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "-1", "1"],
    explanation: "Eigenvectors of a symmetric matrix with different eigenvalues are perpendicular, so 2 + k = 0 and k = −2.",
    hints: ["What does the spectral theorem say about the angle between eigenvectors?", "Set the dot product to 0."],
    check: "-2 * 1 / 1",
  }),
  written({
    id: "sp-real",
    concept: "la2.spectral-theorem",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sy-spectral",
    prompt:
      "How many real eigenvalues, counted as often as they repeat, does a real symmetric $4 \\times 4$ matrix have?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "0", "16"],
    explanation:
      "By the spectral theorem every eigenvalue is real, and the characteristic polynomial has degree 4, so there are 4, counted with repeats.",
    hints: ["Can a symmetric matrix have eigenvalues that are not real?", "What is the degree of its characteristic polynomial?"],
    check: "4",
  }),
  written({
    id: "sp-inverse",
    concept: "la2.spectral-theorem",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sy-spectral",
    prompt:
      "$A = Q\\Lambda Q^\\mathsf{T}$ with $Q$ orthogonal and $\\Lambda$ diagonal with entries 2 and 4. What is the larger eigenvalue of $A^{-1}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    wrong: ["4", "\\frac{1}{4}", "2"],
    explanation: "A⁻¹ = QΛ⁻¹Qᵀ, with eigenvalues 1/2 and 1/4. The larger is 1/2, from the smaller eigenvalue of A.",
    hints: ["Invert each factor of QΛQᵀ.", "Which is larger, 1/2 or 1/4?"],
    check: `${F}(1, 2)`,
  }),
  written({
    id: "sp-trace",
    concept: "la2.spectral-theorem",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sy-spectral",
    prompt: "$A = 5qq^\\mathsf{T}$ with $q = (\\tfrac{3}{5}, \\tfrac{4}{5})$. What is the trace of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "25", "7"],
    explanation: "qqᵀ has diagonal entries 9/25 and 16/25, adding to 1, the length squared of q. So the trace is 5.",
    hints: ["The trace of qqᵀ is qᵀq.", "q is a unit vector."],
    check: "5 * (9 + 16) / 25",
  }),
  written({
    id: "sp-entry",
    concept: "la2.spectral-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sy-spectral",
    prompt:
      "$A = 2q_1q_1^\\mathsf{T} + q_2q_2^\\mathsf{T}$ with $q_1 = (\\tfrac{3}{5}, \\tfrac{4}{5})$ and $q_2 = (-\\tfrac{4}{5}, \\tfrac{3}{5})$. What is the entry in row 1, column 2 of $A$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{12}{25}" },
    explanation: "Row 1, column 2 of q₁q₁ᵀ is 12/25 and of q₂q₂ᵀ is −12/25. So the entry is 2 × 12/25 − 12/25 = 12/25.",
    hints: ["Work out the entry of each qᵢqᵢᵀ separately.", "Weight them by the eigenvalues and add."],
    check: `${F}(2 * 12 - 12, 25)`,
  }),
  written({
    id: "sp-third",
    concept: "la2.spectral-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sy-spectral",
    prompt:
      "A symmetric $3 \\times 3$ matrix $A$ has eigenvectors $(1, 1, 0)$ and $(1, -1, 0)$, with eigenvalues 2 and 3, and its third eigenvalue is 5. What is the third entry of $A(0, 0, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The third eigenvector is perpendicular to the other two, so it is along (0, 0, 1). So A(0, 0, 1) = 5(0, 0, 1), whose third entry is 5.",
    hints: ["Where must the third eigenvector point?", "It is perpendicular to both of the others."],
    check: "5",
  }),
  written({
    id: "sp-rebuild",
    concept: "la2.spectral-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sy-spectral",
    prompt:
      "A symmetric $2 \\times 2$ matrix has eigenvalue 4 with eigenvector $(1, 1)$ and eigenvalue 2 with eigenvector $(1, -1)$. What is its entry in row 1, column 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "A = 4q₁q₁ᵀ + 2q₂q₂ᵀ with unit eigenvectors, so the entry is 4 × 1/2 + 2 × (−1/2) = 1. The matrix is (3, 1; 1, 3).",
    hints: ["Use A = λ₁q₁q₁ᵀ + λ₂q₂q₂ᵀ with unit eigenvectors.", "Each qᵢqᵢᵀ here has entries ±1/2."],
    check: "4 / 2 - 2 / 2",
  }),
  written({
    id: "sp-squares",
    concept: "la2.spectral-theorem",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "sy-spectral",
    prompt:
      "A symmetric $3 \\times 3$ matrix has eigenvalues 1, 2 and 3. What is the sum of the squares of all nine of its entries?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "The sum of the squares of the entries is the trace of AᵀA = A², and A² = QΛ²Qᵀ has eigenvalues 1, 4 and 9, so its trace is 14.",
    hints: ["The sum of the squared entries of A is the trace of AᵀA.", "A is symmetric, so AᵀA = A²."],
    check: "1 + 4 + 9",
  }),
  written({
    id: "sp-write",
    concept: "la2.spectral-theorem",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sy-spectral",
    prompt:
      "Define `rebuild(pairs)`: each pair is an eigenvalue and a unit eigenvector, as a number and a list of `Fraction`s. Return the matrix $\\lambda_1q_1q_1^\\mathsf{T} + \\dots + \\lambda_nq_nq_n^\\mathsf{T}$ as a list of rows. Then print `[[str(x) for x in row] for row in rebuild([(2, [Fraction(3, 5), Fraction(4, 5)]), (1, [Fraction(-4, 5), Fraction(3, 5)])])]`.",
    question: {
      kind: "code",
      fileName: "rebuild.py",
      starterCode: `from fractions import Fraction


def rebuild(pairs):
    return []
`,
      tests: `def test_identity():
    expect_equal(rebuild([(1, [1, 0]), (1, [0, 1])]), [[1, 0], [0, 1]])


def test_one_projection():
    expect_equal(rebuild([(5, [Fraction(3, 5), Fraction(4, 5)])]), [[Fraction(9, 5), Fraction(12, 5)], [Fraction(12, 5), Fraction(16, 5)]])


def test_three():
    q = [[Fraction(1, 3), Fraction(2, 3), Fraction(2, 3)], [Fraction(2, 3), Fraction(1, 3), Fraction(-2, 3)], [Fraction(2, 3), Fraction(-2, 3), Fraction(1, 3)]]
    expect_equal(rebuild([(3, q[0]), (3, q[1]), (3, q[2])]), [[3, 0, 0], [0, 3, 0], [0, 0, 3]])


def test_symmetric():
    a = rebuild([(2, [Fraction(3, 5), Fraction(4, 5)]), (-1, [Fraction(-4, 5), Fraction(3, 5)])])
    expect_equal(a[0][1], a[1][0])


def test_program():
    expect_equal(output(), "[['34/25', '12/25'], ['12/25', '41/25']]\\n")
`,
    },
    solution: `from fractions import Fraction


def rebuild(pairs):
    n = len(pairs[0][1])
    a = [[Fraction(0)] * n for _ in range(n)]
    for value, q in pairs:
        for i in range(n):
            for j in range(n):
                a[i][j] += value * q[i] * q[j]
    return a


print([[str(x) for x in row] for row in rebuild([(2, [Fraction(3, 5), Fraction(4, 5)]), (1, [Fraction(-4, 5), Fraction(3, 5)])])])
`,
    hints: ["qqᵀ has entry qᵢqⱼ in row i, column j.", "Start from a zero matrix and add each λqqᵀ to it."],
  }),
  // Positive definite matrices.
  written({
    id: "pd-leading",
    concept: "la2.positive-definite",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "sy-definite",
    prompt:
      "What is the second leading determinant, of the top left $2 \\times 2$ corner, of $\\begin{pmatrix} 2 & 1 & 0 \\\\ 1 & 2 & 1 \\\\ 0 & 1 & 2 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "2", "5"],
    explanation: "The top left corner is (2, 1; 1, 2), with determinant 4 − 1 = 3.",
    hints: ["Take the first two rows and columns.", "Find that 2 by 2 determinant."],
    check: "2 * 2 - 1 * 1",
  }),
  written({
    id: "pd-largest-b",
    concept: "la2.positive-definite",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sy-definite",
    prompt:
      "What is the largest whole number $b$ for which $\\begin{pmatrix} 1 & b \\\\ b & 9 \\end{pmatrix}$ is positive definite?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "9", "8"],
    explanation: "The leading determinants are 1 and 9 − b². The second is positive when b² < 9, so the largest whole b is 2; b = 3 gives 0.",
    hints: ["Use the leading determinants.", "Which whole b make 9 − b² positive?"],
    check: py("max(b for b in range(-10, 11) if 9 - b * b > 0)"),
  }),
  written({
    id: "pd-smallest",
    concept: "la2.positive-definite",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sy-definite",
    prompt:
      "A symmetric matrix has eigenvalues 3, 1 and 2. What is the smallest value of $x^\\mathsf{T}Ax$ over unit vectors $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "3", "6"],
    explanation:
      "With x = c₁q₁ + c₂q₂ + c₃q₃ and c₁² + c₂² + c₃² = 1, xᵀAx = 3c₁² + c₂² + 2c₃², which is smallest, 1, when x is the eigenvector for 1.",
    hints: ["Write x in the orthonormal eigenvectors.", "xᵀAx is a weighted average of the eigenvalues."],
    check: "min(3, 1, 2)",
  }),
  written({
    id: "pd-pivot",
    concept: "la2.positive-definite",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sy-definite",
    prompt: "Elimination on $\\begin{pmatrix} 4 & 2 \\\\ 2 & 5 \\end{pmatrix}$, without row exchanges, has which second pivot?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "1", "3"],
    explanation: "Subtract half of row 1 from row 2: 5 − (1/2) × 2 = 4. Both pivots, 4 and 4, are positive, so the matrix is positive definite.",
    hints: ["The multiplier is 2/4.", "Subtract that multiple of row 1 from row 2."],
    check: "5 - 2 * 2 / 4",
  }),
  written({
    id: "pd-corner",
    concept: "la2.positive-definite",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sy-definite",
    prompt:
      "What is the smallest whole number $k$ for which $\\begin{pmatrix} 2 & 1 & 0 \\\\ 1 & 2 & 1 \\\\ 0 & 1 & k \\end{pmatrix}$ is positive definite?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The first two leading determinants are 2 and 3. The whole determinant, expanded along the first row, is 2(2k − 1) − k = 3k − 2, positive when k > 2/3. The smallest whole k is 1.",
    hints: ["Check the leading determinants in turn.", "The last one is the whole determinant, a linear expression in k."],
    check: py("min(k for k in range(-10, 11) if det([[2, 1, 0], [1, 2, 1], [0, 1, k]]) > 0)"),
  }),
  written({
    id: "pd-gram",
    concept: "la2.positive-definite",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "sy-definite",
    prompt:
      "$R = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$ and $A = R^\\mathsf{T}R$. What is the entry in row 2, column 2 of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Entry (i, j) of RᵀR is column i of R dotted with column j. Column 2 dotted with itself is 4 + 1 + 0 = 5. The columns are independent, so A is positive definite.",
    hints: ["Entries of RᵀR are dot products of columns of R.", "Dot column 2 with itself."],
    check: py("mul(T([[1, 2], [0, 1], [1, 0]]), [[1, 2], [0, 1], [1, 0]])[1][1]"),
  }),
  written({
    id: "pd-energy",
    concept: "la2.positive-definite",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "sy-definite",
    prompt: "$A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}$ and $x = (1, -2)$. What is $x^\\mathsf{T}Ax$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation: "Ax = (2 − 2, 1 − 6) = (0, −5), and xᵀ(Ax) = 0 + 10 = 10. Equally 2x² + 2xy + 3y² = 2 − 4 + 12 = 10.",
    hints: ["Find Ax first.", "Then dot it with x."],
    check: py("dot([1, -2], mv([[2, 1], [1, 3]], [1, -2]))"),
  }),
  written({
    id: "pd-semi",
    concept: "la2.positive-definite",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sy-definite",
    prompt:
      "For which number $b > 0$ is $\\begin{pmatrix} 1 & b \\\\ b & 4 \\end{pmatrix}$ positive semidefinite but not positive definite?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Semidefinite but not definite needs an eigenvalue of 0 with the other positive: determinant 4 − b² = 0 and trace 5 > 0. So b = 2, and then x = (2, −1) gives xᵀAx = 0.",
    hints: ["An eigenvalue must be 0 and the other positive.", "Set the determinant to 0."],
    check: "(4) ** 0.5",
  }),
  written({
    id: "pd-prove",
    concept: "la2.positive-definite",
    mode: "reasoning",
    difficulty: 1,
    slot: "sy-prove",
    ...proof(
      "$A$ is positive definite. Prove that $A$ is invertible and that $A^{-1}$ is positive definite too.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definition: A symmetric with xᵀAx > 0 for every x ≠ 0. Checks that A⁻¹ is symmetric, since (A⁻¹)ᵀ = (Aᵀ)⁻¹ = A⁻¹.",
            concepts: ["la2.positive-definite", "la.transpose"],
          },
          {
            criterion: "strategy",
            guide:
              "Shows invertibility from the null space (Ax = 0 forces xᵀAx = 0, so x = 0), then tests A⁻¹ on a vector y by writing y = Ax. Or uses positive eigenvalues and their reciprocals.",
            concepts: ["la2.column-null-space"],
          },
          {
            criterion: "justified",
            guide:
              "Shows yᵀA⁻¹y = (Ax)ᵀx = xᵀAx > 0 with x = A⁻¹y ≠ 0 whenever y ≠ 0; or that A⁻¹ = QΛ⁻¹Qᵀ has eigenvalues 1/λᵢ > 0.",
            concepts: ["la2.positive-definite", "la2.spectral-theorem"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both: A is invertible, and A⁻¹ is positive definite.",
          },
        ],
        solution: [
          "If $Ax = 0$, then $x^\\mathsf{T}Ax = 0$, which forces $x = 0$; so the null space of $A$ is $\\{0\\}$ and the square matrix $A$ is invertible.",
          "$A^{-1}$ is symmetric, since $(A^{-1})^\\mathsf{T} = (A^\\mathsf{T})^{-1} = A^{-1}$.",
          "Take any $y \\ne 0$ and put $x = A^{-1}y$, which is not 0 since $Ax = y$.",
          "Then $y^\\mathsf{T}A^{-1}y = (Ax)^\\mathsf{T}x = x^\\mathsf{T}A^\\mathsf{T}x = x^\\mathsf{T}Ax > 0$.",
          "So $A^{-1}$ is positive definite. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If Ax = 0 then xᵀAx = 0, so x = 0. A is square with null space {0}, so it is invertible.",
              "(A⁻¹)ᵀ = (Aᵀ)⁻¹ = A⁻¹, so A⁻¹ is symmetric.",
              "For y ≠ 0 let x = A⁻¹y ≠ 0. Then yᵀA⁻¹y = (Ax)ᵀx = xᵀAx > 0, so A⁻¹ is positive definite.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by eigenvalues",
            answer: [
              "A = QΛQᵀ with every eigenvalue positive, so none is 0 and A is invertible, with A⁻¹ = QΛ⁻¹Qᵀ.",
              "That is symmetric with eigenvalues 1/λᵢ, all positive, so A⁻¹ is positive definite by the eigenvalue test.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "entry by entry",
            answer: [
              "A has positive entries on its diagonal, so A⁻¹ has positive entries on its diagonal too.",
              "So A⁻¹ is positive definite, and it exists because A is positive definite.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "inverse not shown",
            answer: [
              "For y ≠ 0 put x = A⁻¹y. Then yᵀA⁻¹y = xᵀAx > 0.",
              "So A⁻¹ is positive definite.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["For invertibility, look at the null space.", "To test A⁻¹ on y, write y as Ax."],
      },
    ),
  }),
  // Quadratic forms.
  written({
    id: "qf-entry",
    concept: "la2.quadratic-forms",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "sy-forms",
    prompt: "$x^2 + 6xy + 2y^2 = x^\\mathsf{T}Ax$ with $A$ symmetric. What is the entry in row 1, column 2 of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["6", "2", "1"],
    explanation: "The xy term is 2b xy, so 2b = 6 and b = 3, which sits in both off-diagonal places.",
    hints: ["The xy coefficient is twice the off-diagonal entry."],
    check: "6 / 2",
  }),
  written({
    id: "qf-value",
    concept: "la2.quadratic-forms",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "sy-forms",
    prompt: "$f(x, y) = 2x^2 - 2xy + 3y^2$. What is $f(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["8", "12", "14"],
    explanation: "2 × 1 − 2 × 1 × 2 + 3 × 4 = 2 − 4 + 12 = 10.",
    hints: ["Put x = 1 and y = 2 into each term."],
    check: "2 * 1 - 2 * 1 * 2 + 3 * 4",
  }),
  written({
    id: "qf-det",
    concept: "la2.quadratic-forms",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sy-forms",
    prompt: "What is the determinant of the symmetric matrix of the quadratic form $x^2 + 4xy + y^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["-15", "5", "3"],
    explanation: "The matrix is (1, 2; 2, 1), half of 4 off the diagonal, with determinant 1 − 4 = −3. Negative, so the form is a saddle.",
    hints: ["Write the matrix: the xy coefficient is split between two entries.", "Then its determinant."],
    check: "1 * 1 - 2 * 2",
  }),
  written({
    id: "qf-long-axis",
    concept: "la2.quadratic-forms",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sy-forms",
    prompt: "$2x^2 + 2xy + 2y^2 = 1$ is an ellipse. What is the distance from its centre to the farthest point on it?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["3", "2", "0.5"],
    explanation:
      "The matrix (2, 1; 1, 2) has eigenvalues 3 and 1. Along the eigenvector for 1, (1, −1), the ellipse reaches 1/√1 = 1, its longest half-axis.",
    hints: ["The half-axes are 1/√λ along the eigenvectors.", "The smaller eigenvalue gives the longer axis."],
    check: "1 / 1 ** 0.5",
  }),
  written({
    id: "qf-circle-min",
    concept: "la2.quadratic-forms",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sy-forms",
    prompt: "What is the smallest value of $3x^2 + 2xy + 3y^2$ on the unit circle $x^2 + y^2 = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The matrix (3, 1; 1, 3) has eigenvalues 4 and 2. On the unit circle the form runs between them, so its smallest value is 2, along (1, −1).",
    hints: ["On the unit circle the form lies between the smallest and largest eigenvalues.", "Find the eigenvalues of its matrix."],
    check: "min(4, 2)",
  }),
  written({
    id: "qf-saddle",
    concept: "la2.quadratic-forms",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sy-forms",
    prompt: "What is the smallest whole number $k > 0$ for which $x^2 + 2kxy + 4y^2$ is a saddle?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The matrix (1, k; k, 4) has determinant 4 − k². A saddle needs eigenvalues of opposite signs, a negative determinant, so k² > 4 and the smallest whole k is 3.",
    hints: ["A saddle needs eigenvalues of opposite signs.", "That means a negative determinant."],
    check: py("min(k for k in range(1, 20) if 4 - k * k < 0)"),
  }),
  written({
    id: "qf-rotated",
    concept: "la2.quadratic-forms",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sy-forms",
    prompt:
      "In coordinates along its eigenvectors, $7x^2 + 6xy - y^2$ becomes $\\lambda_1u^2 + \\lambda_2v^2$ with $\\lambda_1 \\ge \\lambda_2$. What is $\\lambda_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "The matrix (7, 3; 3, −1) has trace 6 and determinant −16, so λ² − 6λ − 16 = (λ − 8)(λ + 2) and λ₁ = 8.",
    hints: ["Write the symmetric matrix of the form.", "Its eigenvalues are λ₁ and λ₂."],
    check: "(6 + (36 + 64) ** 0.5) / 2",
  }),
  written({
    id: "qf-hyperbola",
    concept: "la2.quadratic-forms",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sy-forms",
    prompt:
      "The level curve $4xy = 1$ is a hyperbola. What is the square of the distance from the origin to its nearest points?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    explanation:
      "The matrix (0, 2; 2, 0) has eigenvalues 2 along (1, 1) and −2 along (1, −1). In those coordinates the curve is 2u² − 2v² = 1, nearest the origin where v = 0 and u² = 1/2.",
    hints: ["Rotate to the eigenvector coordinates.", "On 2u² − 2v² = 1, u² + v² is smallest when v = 0."],
    check: `${F}(1, 2)`,
  }),
  written({
    id: "qf-write",
    concept: "la2.quadratic-forms",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sy-forms",
    prompt:
      'Define `classify(a, b, c)` for the quadratic form $ax^2 + 2bxy + cy^2$: return `"positive definite"`, `"negative definite"`, `"indefinite"`, `"positive semidefinite"`, `"negative semidefinite"` or `"zero"`, using the determinant $ac - b^2$ and the trace $a + c$. Then print `classify(1, 2, 1)`.',
    question: {
      kind: "code",
      fileName: "classify.py",
      starterCode: `def classify(a, b, c):
    return "zero"
`,
      tests: `def test_bowl():
    expect_equal(classify(2, 1, 2), "positive definite")


def test_upside_down():
    expect_equal(classify(-1, 0, -3), "negative definite")


def test_saddle():
    expect_equal(classify(0, 2, 0), "indefinite")


def test_valley():
    expect_equal(classify(1, 1, 1), "positive semidefinite")
    expect_equal(classify(0, 0, -2), "negative semidefinite")


def test_zero():
    expect_equal(classify(0, 0, 0), "zero")


def test_program():
    expect_equal(output(), "indefinite\\n")
`,
    },
    solution: `def classify(a, b, c):
    det = a * c - b * b
    trace = a + c
    if det > 0:
        return "positive definite" if trace > 0 else "negative definite"
    if det < 0:
        return "indefinite"
    if trace > 0:
        return "positive semidefinite"
    if trace < 0:
        return "negative semidefinite"
    return "zero"


print(classify(1, 2, 1))
`,
    hints: [
      "The determinant is the product of the eigenvalues, and the trace their sum.",
      "A positive determinant means both eigenvalues share a sign; the trace says which.",
    ],
  }),
];
