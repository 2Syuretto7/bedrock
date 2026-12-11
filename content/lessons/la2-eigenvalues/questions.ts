import "server-only";
import { F, py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for eigenvectors and the characteristic polynomial, each served as written. */
export const questions = [
  // Eigenvectors.
  written({
    id: "ev-check",
    concept: "la2.eigenvectors",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ev-vectors",
    prompt:
      "$A = \\begin{pmatrix} 1 & 4 \\\\ 2 & 3 \\end{pmatrix}$ and $x = (1, 1)$. For which number $\\lambda$ is $Ax = \\lambda x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "1", "3"],
    explanation: "Ax = (1 + 4, 2 + 3) = (5, 5) = 5x, so x is an eigenvector with eigenvalue 5.",
    hints: ["Work out Ax.", "Compare it with x."],
    check: py("mv([[1, 4], [2, 3]], [1, 1])[0]"),
  }),
  written({
    id: "ev-triangular",
    concept: "la2.eigenvectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ev-vectors",
    prompt:
      "What is the largest eigenvalue of $\\begin{pmatrix} 2 & 5 & 1 \\\\ 0 & -1 & 3 \\\\ 0 & 0 & 4 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "2", "3"],
    explanation:
      "The matrix is triangular, so det(A − λI) is the product of its diagonal entries minus λ, and the eigenvalues are the diagonal entries 2, −1 and 4. The largest is 4.",
    hints: ["What is det(A − λI) for a triangular matrix?", "Read the eigenvalues off the diagonal."],
    check: py("max(k for k in range(-10, 11) if det([[2 - k, 5, 1], [0, -1 - k, 3], [0, 0, 4 - k]]) == 0)"),
  }),
  written({
    id: "ev-cube",
    concept: "la2.eigenvectors",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ev-vectors",
    prompt: "$Ax = 3x$ for a nonzero $x$. For which number $c$ is $A^3x = cx$?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    wrong: ["9", "3", "6"],
    explanation: "Each multiplication by A multiplies x by 3, so A³x = 3³x = 27x.",
    hints: ["Apply A once, then again.", "Each time x is multiplied by 3."],
    check: "3 ** 3",
  }),
  written({
    id: "ev-inverse",
    concept: "la2.eigenvectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ev-vectors",
    prompt: "$A$ is invertible, and $Ax = 4x$ for a nonzero $x$. For which number $c$ is $A^{-1}x = cx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    wrong: ["4", "-4", "\\frac{1}{2}"],
    explanation: "Multiply Ax = 4x by A⁻¹: x = 4A⁻¹x, so A⁻¹x = (1/4)x.",
    hints: ["Multiply both sides of Ax = 4x by A⁻¹.", "Then divide by 4."],
    check: `${F}(1, 4)`,
  }),
  written({
    id: "ev-shift",
    concept: "la2.eigenvectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ev-vectors",
    prompt: "A $3 \\times 3$ matrix $A$ has eigenvalues 1, 2 and 5. What is $\\det(A + 2I)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 84 },
    explanation:
      "A + 2I has the same eigenvectors, with eigenvalues 3, 4 and 7. The determinant is the product of the eigenvalues: 3 × 4 × 7 = 84.",
    hints: ["What are the eigenvalues of A + 2I?", "The determinant is the product of the eigenvalues."],
    check: "(1 + 2) * (2 + 2) * (5 + 2)",
  }),
  written({
    id: "ev-eigenspace",
    concept: "la2.eigenvectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ev-vectors",
    prompt:
      "$A = \\begin{pmatrix} 2 & 1 & 0 \\\\ 0 & 2 & 0 \\\\ 0 & 0 & 2 \\end{pmatrix}$. What is the dimension of its eigenspace for $\\lambda = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The eigenspace is the null space of A − 2I, whose only nonzero row is (0, 1, 0). It has rank 1, so its null space has dimension 3 − 1 = 2, although 2 is a triple root.",
    hints: ["The eigenspace is the null space of A − 2I.", "Find the rank of A − 2I."],
    check: py("len(null([[0, 1, 0], [0, 0, 0], [0, 0, 0]]))"),
  }),
  written({
    id: "ev-vector-entry",
    concept: "la2.eigenvectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ev-vectors",
    prompt:
      "$A = \\begin{pmatrix} 4 & -2 \\\\ 1 & 1 \\end{pmatrix}$ has eigenvalue 3. Its eigenvectors for 3 are the multiples of $(k, 1)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "A − 3I has both rows (1, −2), so its null space is the line x₁ = 2x₂, through (2, 1). So k = 2.",
    hints: ["The eigenvectors for 3 are the null space of A − 3I.", "Subtract 3 from each diagonal entry and solve."],
    check: py("null([[4 - 3, -2], [1, 1 - 3]])[0][0]"),
  }),
  written({
    id: "ev-projection",
    concept: "la2.eigenvectors",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "ev-vectors",
    prompt:
      "$P$ projects $\\mathbb{R}^3$ onto the line through $(1, 2, 2)$. What is the dimension of its eigenspace for $\\lambda = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Px = 0 exactly when x is perpendicular to the line, so the eigenspace for 0 is the plane perpendicular to (1, 2, 2): dimension 3 − 1 = 2.",
    hints: ["Which vectors does P send to 0?", "They form the orthogonal complement of the line."],
    check: "3 - 1",
  }),
  written({
    id: "eig-prove",
    concept: "la2.eigenvectors",
    mode: "reasoning",
    difficulty: 1,
    slot: "ev-prove",
    ...proof(
      "$x_1$ and $x_2$ are eigenvectors of $A$ with eigenvalues $\\lambda_1 \\ne \\lambda_2$. Prove that $x_1$ and $x_2$ are linearly independent.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses that eigenvectors are nonzero with Axᵢ = λᵢxᵢ, and independence as: c₁x₁ + c₂x₂ = 0 only when c₁ = c₂ = 0.",
            concepts: ["la2.eigenvectors", "la2.independence"],
          },
          {
            criterion: "strategy",
            guide:
              "Applies A to a combination equal to 0 and subtracts a multiple of the original to remove one vector; or supposes one is a multiple of the other and reaches λ₁ = λ₂.",
            concepts: ["la2.eigenvectors"],
          },
          {
            criterion: "justified",
            guide:
              "Each step follows, and it uses both λ₁ ≠ λ₂ and x₁ ≠ 0 (or x₂ ≠ 0) at the point where a factor is cancelled. Score 1 if one of these is used without saying so.",
            concepts: ["la2.eigenvectors"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that both weights are 0, so the two eigenvectors are independent.",
          },
        ],
        solution: [
          "Suppose $c_1x_1 + c_2x_2 = 0$.",
          "Multiplying by $A$ gives $c_1\\lambda_1x_1 + c_2\\lambda_2x_2 = 0$, and $\\lambda_2$ times the first equation is $c_1\\lambda_2x_1 + c_2\\lambda_2x_2 = 0$.",
          "Subtracting, $c_1(\\lambda_1 - \\lambda_2)x_1 = 0$. Since $\\lambda_1 \\ne \\lambda_2$ and $x_1 \\ne 0$, $c_1 = 0$.",
          "Then $c_2x_2 = 0$ with $x_2 \\ne 0$, so $c_2 = 0$.",
          "Both weights are 0, so $x_1$ and $x_2$ are independent. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let c1x1 + c2x2 = 0. Apply A: c1λ1x1 + c2λ2x2 = 0.",
              "Subtract λ2 times the first equation: c1(λ1 − λ2)x1 = 0.",
              "λ1 − λ2 ≠ 0 and x1 ≠ 0, as an eigenvector, so c1 = 0. Then c2x2 = 0 and x2 ≠ 0 give c2 = 0.",
              "So the eigenvectors are independent.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by multiples",
            answer: [
              "Two vectors are dependent exactly when one is a multiple of the other, and neither is 0.",
              "If x2 = cx1, then λ2x2 = Ax2 = cAx1 = cλ1x1 = λ1x2, so (λ1 − λ2)x2 = 0.",
              "x2 ≠ 0, so λ1 = λ2, which is false. So x1 and x2 are independent.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "different directions",
            answer: [
              "A stretches x1 by λ1 and x2 by λ2, which are different numbers.",
              "So x1 and x2 point in different directions, and so they are independent.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "two equations",
            answer: [
              "Let c1x1 + c2x2 = 0. Applying A gives c1λ1x1 + c2λ2x2 = 0.",
              "These are two different equations, so the only way both can hold is c1 = c2 = 0.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: ["Start from c₁x₁ + c₂x₂ = 0 and multiply by A.", "Subtract λ₂ times the original equation."],
      },
    ),
  }),
  // The characteristic polynomial.
  written({
    id: "cp-trace",
    concept: "la2.characteristic-polynomial",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ev-poly",
    prompt: "A $3 \\times 3$ matrix has eigenvalues 2, $-1$ and 4. What is its trace?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["-8", "7", "3"],
    explanation: "The trace is the sum of the eigenvalues: 2 − 1 + 4 = 5.",
    hints: ["The trace is the sum of the eigenvalues."],
    check: "2 - 1 + 4",
  }),
  written({
    id: "cp-det",
    concept: "la2.characteristic-polynomial",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ev-poly",
    prompt: "A $2 \\times 2$ matrix has eigenvalues 3 and $-2$. What is its determinant?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["1", "6", "-1"],
    explanation: "The determinant is the product of the eigenvalues: 3 × (−2) = −6.",
    hints: ["The determinant is the product of the eigenvalues."],
    check: "3 * -2",
  }),
  written({
    id: "cp-coefficient",
    concept: "la2.characteristic-polynomial",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ev-poly",
    prompt:
      "The characteristic polynomial of $\\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}$ is $\\lambda^2 - b\\lambda + c$. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["10", "12", "-7"],
    explanation: "For a 2 by 2 matrix, the coefficient b is the trace, 3 + 4 = 7; c is the determinant, 12 − 2 = 10.",
    hints: ["Expand det(A − λI).", "The coefficient of λ is minus the trace."],
    check: "3 + 4",
  }),
  written({
    id: "cp-larger",
    concept: "la2.characteristic-polynomial",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ev-poly",
    prompt: "A $2 \\times 2$ matrix has trace 6 and determinant 8. What is its larger eigenvalue?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "6"],
    explanation: "The eigenvalues solve λ² − 6λ + 8 = 0, which is (λ − 2)(λ − 4) = 0. The larger is 4.",
    hints: ["Write the characteristic polynomial from the trace and determinant.", "Factorise it."],
    check: "(6 + (36 - 32) ** 0.5) / 2",
  }),
  written({
    id: "cp-parameter",
    concept: "la2.characteristic-polynomial",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ev-poly",
    prompt: "For which number $k$ does $\\begin{pmatrix} 1 & k \\\\ 2 & 3 \\end{pmatrix}$ have 5 as an eigenvalue?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "5 is an eigenvalue when det(A − 5I) = (1 − 5)(3 − 5) − 2k = 8 − 2k = 0, so k = 4. The other eigenvalue is then 4 − 5 = −1, from the trace.",
    hints: ["5 is an eigenvalue exactly when A − 5I is singular.", "Set det(A − 5I) = 0 and solve for k."],
    check: py("next(k for k in range(-20, 21) if det([[1 - 5, k], [2, 3 - 5]]) == 0)"),
  }),
  written({
    id: "cp-block",
    concept: "la2.characteristic-polynomial",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ev-poly",
    prompt:
      "What is the smallest eigenvalue of $\\begin{pmatrix} 1 & 2 & 0 \\\\ 2 & 1 & 0 \\\\ 0 & 0 & 4 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Expanding det(A − λI) along the last row gives (4 − λ)((1 − λ)² − 4) = (4 − λ)(λ − 3)(λ + 1). The eigenvalues are 4, 3 and −1, and the smallest is −1.",
    hints: ["Expand det(A − λI) by cofactors along the last row.", "Factorise the 2 by 2 part."],
    check: py("min(k for k in range(-10, 11) if det([[1 - k, 2, 0], [2, 1 - k, 0], [0, 0, 4 - k]]) == 0)"),
  }),
  written({
    id: "cp-swap",
    concept: "la2.characteristic-polynomial",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "ev-poly",
    prompt: "For which number $k$ does $\\begin{pmatrix} 0 & 1 \\\\ k & 0 \\end{pmatrix}$ have 3 as an eigenvalue?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation: "det(A − λI) = λ² − k, which is 0 at λ = 3 when k = 9. The other eigenvalue is then −3.",
    hints: ["Write the characteristic polynomial.", "Put λ = 3 into it."],
    check: "3 ** 2",
  }),
  written({
    id: "cp-repeated",
    concept: "la2.characteristic-polynomial",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "ev-poly",
    prompt:
      "For which number $k$ does $\\begin{pmatrix} 3 & k \\\\ 1 & 1 \\end{pmatrix}$ have one eigenvalue repeated, a double root of its characteristic polynomial?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "The characteristic polynomial is λ² − 4λ + (3 − k). A double root needs the discriminant 16 − 4(3 − k) = 4 + 4k to be 0, so k = −1, and then λ = 2 twice.",
    hints: [
      "Write the characteristic polynomial from the trace and determinant.",
      "A quadratic has a double root when its discriminant is 0.",
    ],
    check: "-(16 - 12) / 4",
  }),
  written({
    id: "cp-write",
    concept: "la2.characteristic-polynomial",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ev-poly",
    prompt:
      "Define `eigenvalues(a)` for a $2 \\times 2$ matrix given as a list of rows: return its real eigenvalues as a list of floats, largest first, each repeated root listed twice, and an empty list when there are none. Use the trace and the determinant. Then print `eigenvalues([[1, 2], [4, 3]])`.",
    question: {
      kind: "code",
      fileName: "eigenvalues.py",
      starterCode: `import math


def eigenvalues(a):
    return []
`,
      tests: `def test_symmetric():
    expect_equal(eigenvalues([[2, 1], [1, 2]]), [3.0, 1.0])


def test_rotation():
    expect_equal(eigenvalues([[0, -1], [1, 0]]), [])


def test_repeated():
    expect_equal(eigenvalues([[2, 1], [0, 2]]), [2.0, 2.0])


def test_irrational():
    big, small = eigenvalues([[1, 1], [1, 0]])
    expect_close(big, (1 + 5 ** 0.5) / 2)
    expect_close(small, (1 - 5 ** 0.5) / 2)


def test_program():
    expect_equal(output(), "[5.0, -1.0]\\n")
`,
    },
    solution: `import math


def eigenvalues(a):
    trace = a[0][0] + a[1][1]
    det = a[0][0] * a[1][1] - a[0][1] * a[1][0]
    disc = trace * trace - 4 * det
    if disc < 0:
        return []
    root = math.sqrt(disc)
    return [(trace + root) / 2, (trace - root) / 2]


print(eigenvalues([[1, 2], [4, 3]]))
`,
    hints: [
      "The eigenvalues solve λ² − (trace)λ + det = 0.",
      "Use the quadratic formula, and check the discriminant first.",
    ],
  }),
];
