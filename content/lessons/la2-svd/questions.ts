import "server-only";
import { F, py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for the singular value decomposition and its geometry, each served as written. */
export const questions = [
  // The singular value decomposition.
  written({
    id: "sv-count",
    concept: "la2.svd",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sv-svd",
    prompt: "A $5 \\times 3$ matrix has rank 2. How many of its singular values are not zero?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "5", "1"],
    explanation: "The number of singular values that are not zero is the rank, here 2.",
    hints: ["How many positive eigenvalues does AᵀA have?", "AᵀA has the same rank as A."],
    check: py("rank([[1, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 3, 0]])"),
  }),
  written({
    id: "sv-from-gram",
    concept: "la2.svd",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sv-svd",
    prompt: "$A^\\mathsf{T}A$ has eigenvalues 16, 9 and 0. What is the largest singular value of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["16", "3", "25"],
    explanation:
      "The singular values are the square roots of the positive eigenvalues of AᵀA: 4 and 3. The largest is 4.",
    hints: ["Singular values come from the eigenvalues of AᵀA.", "Take square roots."],
    check: "max(x ** 0.5 for x in [16, 9, 0])",
  }),
  written({
    id: "sv-shape",
    concept: "la2.svd",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sv-svd",
    prompt: "$A = U\\Sigma V^\\mathsf{T}$ for a $4 \\times 6$ matrix $A$. How many rows does $V$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["4", "24", "10"],
    explanation:
      "V is square, with one column for each column of A: it is 6 × 6, so it has 6 rows. U is 4 × 4 and Σ is 4 × 6.",
    hints: ["Vᵀ multiplies x, which has as many entries as A has columns.", "V is square."],
    check: "6",
  }),
  written({
    id: "sv-diagonal",
    concept: "la2.svd",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sv-svd",
    prompt: "What is the largest singular value of $\\begin{pmatrix} -5 & 0 \\\\ 0 & 3 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "-5", "25"],
    explanation:
      "AᵀA = diag(25, 9), so the singular values are 5 and 3. A singular value is never negative: the sign goes into U.",
    hints: ["Find AᵀA.", "Singular values are never negative."],
    check: py("sv2([[-5, 0], [0, 3]])[0]"),
  }),
  written({
    id: "sv-symmetric",
    concept: "la2.svd",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "sv-svd",
    prompt: "What is the smaller singular value of $\\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The matrix is symmetric, with eigenvalues 3 and −1, so its singular values are their sizes, 3 and 1. The smaller is 1. AᵀA = A² has eigenvalues 9 and 1, which agrees.",
    hints: ["The matrix is symmetric: find its eigenvalues.", "For a symmetric matrix, σᵢ = |λᵢ|."],
    check: py("sv2([[1, 2], [2, 1]])[1]"),
  }),
  written({
    id: "sv-rank-one",
    concept: "la2.svd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sv-svd",
    prompt:
      "$A = uv^\\mathsf{T}$ with $u = (1, 2, 2)$ and $v = (3, 4)$. What is the one singular value of $A$ that is not zero?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation: "uvᵀ = ‖u‖‖v‖ (u/‖u‖)(v/‖v‖)ᵀ, which is σ₁u₁v₁ᵀ with unit vectors. So σ₁ = ‖u‖‖v‖ = 3 × 5 = 15.",
    hints: ["Write uvᵀ as a number times (unit vector)(unit vector)ᵀ.", "‖u‖ = 3 and ‖v‖ = 5."],
    check: py("sv2(mul([[1], [2], [2]], [[3, 4]]))[0]"),
  }),
  written({
    id: "sv-left-null",
    concept: "la2.svd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sv-svd",
    prompt:
      "A $4 \\times 3$ matrix has singular values 5, 2 and 0. How many of its left singular vectors $u_1, \\dots, u_4$ lie in its left null space?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Two singular values are not zero, so the rank is 2. u₁ and u₂ span the column space, and u₃ and u₄ span the left null space, of dimension 4 − 2 = 2.",
    hints: ["The rank is the number of singular values that are not zero.", "The left null space has dimension m − r."],
    check: "4 - 2",
  }),
  written({
    id: "sv-columns",
    concept: "la2.svd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sv-svd",
    prompt: "What is the smaller singular value of $\\begin{pmatrix} 3 & -8 \\\\ 4 & 6 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The columns (3, 4) and (−8, 6) are perpendicular, so AᵀA = diag(25, 100), the lengths squared. The singular values are 10 and 5, and the smaller is 5.",
    hints: ["Look at the dot product of the columns.", "If the columns are perpendicular, AᵀA is diagonal."],
    check: py("sv2([[3, -8], [4, 6]])[1]"),
  }),
  written({
    id: "sv-prove",
    concept: "la2.svd",
    mode: "reasoning",
    difficulty: 1,
    slot: "sv-prove",
    ...proof(
      "$A$ is an $m \\times n$ matrix. Prove that $A^\\mathsf{T}A$ and $AA^\\mathsf{T}$ have the same nonzero eigenvalues.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Uses the definition of an eigenvalue: λ is one of AᵀA when AᵀAv = λv for some vector v ≠ 0.",
            concepts: ["la2.eigenvectors"],
          },
          {
            criterion: "strategy",
            guide:
              "Takes an eigenvector v of AᵀA for λ ≠ 0 and shows Av is an eigenvector of AAᵀ for λ, then argues the other way with Aᵀ in place of A. Or reads both matrices from the SVD.",
            concepts: ["la2.svd"],
          },
          {
            criterion: "justified",
            guide:
              "Shows Av ≠ 0, since Av = 0 would make λv = Aᵀ(Av) = 0 with λ ≠ 0 and v ≠ 0, and that AAᵀ(Av) = A(AᵀAv) = λAv.",
            concepts: ["la2.svd", "la.matrix-multiply"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both ways: each nonzero eigenvalue of either matrix is an eigenvalue of the other.",
          },
        ],
        solution: [
          "Let $\\lambda \\ne 0$ be an eigenvalue of $A^\\mathsf{T}A$, with $A^\\mathsf{T}Av = \\lambda v$ for some $v \\ne 0$.",
          "If $Av = 0$, then $\\lambda v = A^\\mathsf{T}(Av) = 0$, impossible when $\\lambda \\ne 0$ and $v \\ne 0$; so $Av \\ne 0$.",
          "Now $AA^\\mathsf{T}(Av) = A(A^\\mathsf{T}Av) = \\lambda\\,Av$, so $\\lambda$ is an eigenvalue of $AA^\\mathsf{T}$, with eigenvector $Av$.",
          "The same steps with $A^\\mathsf{T}$ in place of $A$ show that every nonzero eigenvalue of $AA^\\mathsf{T}$ is one of $A^\\mathsf{T}A$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Say AᵀAv = λv with v ≠ 0 and λ ≠ 0.",
              "Av is not 0: otherwise λv = Aᵀ(Av) = 0, but λ ≠ 0 and v ≠ 0.",
              "AAᵀ(Av) = A(AᵀAv) = λ(Av), so λ is an eigenvalue of AAᵀ.",
              "Swapping the roles of A and Aᵀ gives the reverse, so the nonzero eigenvalues are the same.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "from the SVD",
            answer: [
              "Write A = UΣVᵀ. Then AᵀA = V(ΣᵀΣ)Vᵀ and AAᵀ = U(ΣΣᵀ)Uᵀ, with U and V orthogonal.",
              "ΣᵀΣ and ΣΣᵀ are diagonal, and both have σ₁², …, σᵣ² on the diagonal with every other entry 0.",
              "So the nonzero eigenvalues of both are σ₁², …, σᵣ², the same.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "transposes",
            answer: [
              "AAᵀ is the transpose of AᵀA, and a matrix has the same eigenvalues as its transpose.",
              "So AᵀA and AAᵀ have the same eigenvalues.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "one way, Av unchecked",
            answer: [
              "Let AᵀAv = λv with λ ≠ 0.",
              "Then AAᵀ(Av) = A(AᵀAv) = λAv, so λ is an eigenvalue of AAᵀ.",
              "So the two matrices have the same nonzero eigenvalues.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: ["Start from AᵀAv = λv and multiply both sides by A.", "Why can Av not be the zero vector?"],
      },
    ),
  }),
  // Rotate, stretch, rotate.
  written({
    id: "sg-norm",
    concept: "la2.svd-geometry",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sv-geometry",
    prompt: "$A$ has singular values 7, 3 and 1. What is the largest value of $\\|Ax\\|$ over unit vectors $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["11", "49", "1"],
    explanation: "The norm, the most A lengthens a unit vector, is the largest singular value, 7, reached at x = v₁.",
    hints: ["‖A‖ is one of the singular values.", "Which one?"],
    check: "max(7, 3, 1)",
  }),
  written({
    id: "sg-det",
    concept: "la2.svd-geometry",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sv-geometry",
    prompt: "A $3 \\times 3$ matrix has singular values 4, 3 and 2. What is $|\\det A|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["9", "576", "4"],
    explanation: "det U and det V are ±1, so |det A| = σ₁σ₂σ₃ = 4 × 3 × 2 = 24.",
    hints: ["What are det U and det V?", "Multiply the singular values."],
    check: "4 * 3 * 2",
  }),
  written({
    id: "sg-area",
    concept: "la2.svd-geometry",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sv-geometry",
    prompt:
      "A $2 \\times 2$ matrix has singular values 5 and 2. It sends the unit circle, of area $\\pi$, to an ellipse of area $k\\pi$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["7", "25", "100"],
    explanation: "The ellipse has half-axes 5 and 2, so its area is π × 5 × 2 = 10π.",
    hints: ["The half-axes of the ellipse are the singular values.", "An ellipse with half-axes a and b has area πab."],
    check: "5 * 2",
  }),
  written({
    id: "sg-inverse",
    concept: "la2.svd-geometry",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sv-geometry",
    prompt: "An invertible $2 \\times 2$ matrix $A$ has singular values 5 and 2. What is $\\|A^{-1}\\|$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    wrong: ["\\frac{1}{5}", "2", "5"],
    explanation:
      "A⁻¹ = VΣ⁻¹Uᵀ has singular values 1/2 and 1/5, so its norm is 1/2, one over the smaller singular value of A.",
    hints: ["Invert each factor of UΣVᵀ.", "Which is larger, 1/2 or 1/5?"],
    check: `${F}(1, 2)`,
  }),
  written({
    id: "sg-segment",
    concept: "la2.svd-geometry",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sv-geometry",
    prompt:
      "$\\begin{pmatrix} 1 & 1 \\\\ 1 & 1 \\end{pmatrix}$ sends the unit circle to a line segment. How long is the segment?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Its singular values are 2 and 0, with u₁ along (1, 1). The ellipse is flattened to the segment from −2u₁ to 2u₁, of length 4.",
    hints: ["Find the singular values: what is AᵀA?", "A half-axis of length σ₁ reaches both ways from the centre."],
    check: py("2 * sv2([[1, 1], [1, 1]])[0]"),
  }),
  written({
    id: "sg-rank-one",
    concept: "la2.svd-geometry",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sv-geometry",
    prompt:
      "What is $\\|A\\|$, the most $A$ lengthens a vector, for $A = \\begin{pmatrix} 2 & 4 \\\\ 1 & 2 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "A = (2, 1)(1, 2)ᵀ has rank one, so its one singular value is the product of the lengths: √5 × √5 = 5.",
    hints: ["Every column is a multiple of one vector.", "Write A as uvᵀ."],
    check: py("sv2([[2, 4], [1, 2]])[0]"),
  }),
  written({
    id: "sg-rotation",
    concept: "la2.svd-geometry",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sv-geometry",
    prompt: "What is $\\|A\\|^2$ for $A = \\begin{pmatrix} 2 & 1 \\\\ -1 & 2 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The columns are perpendicular and both of length √5, so AᵀA = 5I and both singular values are √5. So ‖A‖² = 5: A is √5 times a rotation.",
    hints: ["Find AᵀA.", "‖A‖² is its largest eigenvalue."],
    check: py("sv2([[2, 1], [-1, 2]])[0] ** 2"),
  }),
  written({
    id: "sg-smaller",
    concept: "la2.svd-geometry",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sv-geometry",
    prompt: "A $2 \\times 2$ matrix has $\\|A\\| = 6$ and $\\det A = -12$. What is its smaller singular value?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "|det A| = σ₁σ₂ and ‖A‖ = σ₁ = 6, so σ₂ = 12/6 = 2.",
    hints: ["‖A‖ is σ₁.", "|det A| is the product of the singular values."],
    check: "abs(-12) / 6",
  }),
  written({
    id: "sg-code",
    concept: "la2.svd-geometry",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sv-geometry",
    prompt:
      "Define `singular_values(a)` for a $2 \\times 2$ matrix `a`, a list of rows: return its two singular values as floats, largest first, from the eigenvalues of $A^\\mathsf{T}A$. Then print `[round(x, 4) for x in singular_values([[1, 2], [3, 4]])]`.",
    question: {
      kind: "code",
      fileName: "singular_values.py",
      starterCode: `import math


def singular_values(a):
    return []
`,
      tests: `def test_diagonal():
    big, small = singular_values([[3, 0], [0, -4]])
    expect_close(big, 4.0)
    expect_close(small, 3.0)


def test_triangular():
    big, small = singular_values([[3, 0], [4, 5]])
    expect_close(big, 45 ** 0.5)
    expect_close(small, 5 ** 0.5)


def test_rank_one():
    big, small = singular_values([[2, 2], [1, 1]])
    expect_close(big, 10 ** 0.5)
    expect_close(small, 0.0)


def test_shear():
    big, small = singular_values([[1, 1], [0, 1]])
    expect_close(big, (1 + 5 ** 0.5) / 2)
    expect_close(small, (5 ** 0.5 - 1) / 2)


def test_program():
    expect_equal(output(), "[5.465, 0.366]\\n")
`,
    },
    solution: `import math


def singular_values(a):
    p = a[0][0] * a[0][0] + a[1][0] * a[1][0]
    q = a[0][0] * a[0][1] + a[1][0] * a[1][1]
    s = a[0][1] * a[0][1] + a[1][1] * a[1][1]
    trace = p + s
    det = p * s - q * q
    root = math.sqrt(max(trace * trace - 4 * det, 0))
    return [math.sqrt((trace + root) / 2), math.sqrt(max((trace - root) / 2, 0))]


print([round(x, 4) for x in singular_values([[1, 2], [3, 4]])])
`,
    hints: [
      "AᵀA is symmetric, with entries made of dot products of the columns of A.",
      "Its eigenvalues solve λ² − (trace)λ + det = 0; guard against a tiny negative from rounding before the square root.",
    ],
  }),
];
