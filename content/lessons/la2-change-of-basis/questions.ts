import "server-only";
import { py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for linear transformations and change of basis, each served as written. */
export const questions = [
  // Linear transformations.
  written({
    id: "lt-shift-entry",
    concept: "la2.linear-transformations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cb-maps",
    prompt:
      "$T(p) = p(x + 2)$ on the polynomials of degree at most 2. What is the entry in row 1, column 3 of its matrix in the basis $1, x, x^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "1", "0"],
    explanation: "Column 3 holds the coordinates of T(x²) = (x + 2)² = 4 + 4x + x², which are (4, 4, 1). Row 1 is 4.",
    hints: ["Column 3 is where x² goes.", "Expand (x + 2)²."],
    check: "2 ** 2",
  }),
  written({
    id: "lt-transpose-trace",
    concept: "la2.linear-transformations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cb-maps",
    prompt:
      "$T(X) = X^\\mathsf{T}$ on the $2 \\times 2$ matrices, in the basis $E_{11}, E_{12}, E_{21}, E_{22}$, where $E_{ij}$ has a 1 in row $i$, column $j$ and 0 elsewhere. What is the trace of the $4 \\times 4$ matrix of $T$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "0", "1"],
    explanation:
      "T keeps E₁₁ and E₂₂ and swaps E₁₂ with E₂₁. So the matrix has 1s on the diagonal for the first and last basis vectors and 0s for the middle two: trace 2.",
    hints: ["Where does T send each basis matrix?", "A diagonal entry is 1 when T sends that basis vector to itself."],
    check: "2",
  }),
  written({
    id: "lt-evaluate",
    concept: "la2.linear-transformations",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cb-maps",
    prompt:
      "$T(p) = p(3)$ sends a polynomial of degree at most 2 to a number. Its $1 \\times 3$ matrix in the basis $1, x, x^2$ is $\\begin{pmatrix} 1 & 3 & r \\end{pmatrix}$. What is $r$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["3", "6", "1"],
    explanation: "The third column is T(x²) = 3² = 9.",
    hints: ["Each column is where a basis vector goes.", "Evaluate x² at 3."],
    check: "3 ** 2",
  }),
  written({
    id: "lt-kernel",
    concept: "la2.linear-transformations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cb-maps",
    prompt: "$T(p) = p'$ on the polynomials of degree at most 4. What is the dimension of its kernel?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "4", "5"],
    explanation: "p′ = 0 exactly when p is a constant, so the kernel is the constants, spanned by 1: dimension 1.",
    hints: ["Which polynomials have derivative 0?", "Find a basis for them."],
    check: py("len(null([[0, 1, 0, 0, 0], [0, 0, 2, 0, 0], [0, 0, 0, 3, 0], [0, 0, 0, 0, 4]]))"),
  }),
  written({
    id: "lt-compose",
    concept: "la2.linear-transformations",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "cb-maps",
    prompt:
      "$S$ has matrix $\\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ and $T$ has matrix $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$. What is the entry in row 1, column 1 of the matrix of $S \\circ T$, which applies $T$ first?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "S ∘ T has matrix ST, the matrix of S times the matrix of T, since T acts first on the coordinates. Row 1 of S times column 1 of T is 1 × 0 + 2 × 1 = 2.",
    hints: ["The map applied first is on the right of the product.", "Multiply S's matrix by T's."],
    check: py("mul([[1, 2], [0, 1]], [[0, -1], [1, 0]])[0][0]"),
  }),
  written({
    id: "lt-range",
    concept: "la2.linear-transformations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cb-maps",
    prompt: "$T(X) = X - X^\\mathsf{T}$ on the $3 \\times 3$ matrices. What is the dimension of its range?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The kernel is the symmetric matrices, with X = Xᵀ, of dimension 6. Rank–nullity for a map on a space of dimension 9 gives a range of dimension 9 − 6 = 3: the antisymmetric matrices.",
    hints: ["Which X does T send to 0?", "Kernel and range dimensions add up to the dimension of the space."],
    check: "9 - 6",
  }),
  written({
    id: "lt-euler",
    concept: "la2.linear-transformations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "cb-maps",
    prompt:
      "$T(p) = x\\,p'(x)$ on the polynomials of degree at most 3. What is the trace of its matrix in the basis $1, x, x^2, x^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "T(xᵏ) = x · kxᵏ⁻¹ = kxᵏ, so the matrix is diagonal with 0, 1, 2 and 3 down it. The trace is 6.",
    hints: ["Work out T(xᵏ).", "Each basis vector goes to a multiple of itself."],
    check: "0 + 1 + 2 + 3",
  }),
  written({
    id: "lt-other-basis",
    concept: "la2.linear-transformations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "cb-maps",
    prompt:
      "$T(p) = p'$ on the polynomials of degree at most 2, written in the basis $1,\\ 1 + x,\\ 1 + x + x^2$. What is the entry in row 1, column 3 of its matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Column 3 holds the coordinates of T(1 + x + x²) = 1 + 2x in this basis. 1 + 2x = −1 · 1 + 2(1 + x) + 0, so the coordinates are (−1, 2, 0), and row 1 is −1.",
    hints: [
      "Column 3 is the coordinates of the derivative of the third basis vector.",
      "Write 1 + 2x as a combination of 1, 1 + x and 1 + x + x².",
    ],
    check: py("solve([[1, 1, 1], [0, 1, 1], [0, 0, 1]], [1, 2, 0])[0]"),
  }),
  written({
    id: "lt-prove",
    concept: "la2.linear-transformations",
    mode: "reasoning",
    difficulty: 1,
    slot: "cb-prove",
    ...proof(
      "$T : V \\to W$ is a linear transformation. Prove that $T$ is one-to-one, meaning $T(u) = T(v)$ only when $u = v$, exactly when its kernel holds the zero vector alone.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "States what one-to-one and the kernel mean, and shows T(0) = 0 from linearity (T(0) = T(0 · 0) = 0 · T(0) = 0) before using it.",
            concepts: ["la2.linear-transformations"],
          },
          {
            criterion: "strategy",
            guide: "Proves both directions: one-to-one gives kernel {0}, and kernel {0} gives one-to-one.",
            concepts: ["la2.linear-transformations"],
          },
          {
            criterion: "justified",
            guide:
              "For kernel {0} to one-to-one, uses T(u) − T(v) = T(u − v) by linearity, so u − v is in the kernel and is 0. For the other direction, T(v) = 0 = T(0) gives v = 0.",
            concepts: ["la2.linear-transformations", "la2.subspaces"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the two conditions are equivalent.",
          },
        ],
        solution: [
          "First, $T(0) = T(0 \\cdot 0) = 0 \\cdot T(0) = 0$, so the zero vector is always in the kernel.",
          "Suppose $T$ is one-to-one. If $T(v) = 0$, then $T(v) = T(0)$, so $v = 0$: the kernel is $\\{0\\}$.",
          "Suppose the kernel is $\\{0\\}$, and $T(u) = T(v)$. By linearity $T(u - v) = T(u) - T(v) = 0$, so $u - v$ is in the kernel and $u - v = 0$.",
          "So $u = v$, and $T$ is one-to-one. The two conditions are equivalent. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "T(0) = T(0·0) = 0·T(0) = 0, so 0 is in the kernel.",
              "If T is one-to-one and T(v) = 0 = T(0), then v = 0, so the kernel is {0}.",
              "If the kernel is {0} and T(u) = T(v), then T(u − v) = T(u) − T(v) = 0, so u − v = 0 and u = v.",
              "So T is one-to-one exactly when the kernel is {0}.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "brief but whole",
            answer: [
              "Linearity gives T(0) = 0. One-to-one: only 0 maps to 0 = T(0), so the kernel is {0}.",
              "Kernel {0}: T(u) = T(v) means T(u − v) = 0, so u − v = 0. Both directions hold.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction",
            answer: [
              "Suppose the kernel is {0} and T(u) = T(v).",
              "Then T(u − v) = T(u) − T(v) = 0, so u − v is in the kernel, so u = v.",
              "So T is one-to-one.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 2, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "assumes the conclusion",
            answer: [
              "If T(u) = T(v) then u = v because T is one-to-one.",
              "So u − v = 0, and the kernel is {0}. The converse is the same argument backwards.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "circular-step",
          },
        ],
        hints: ["Show T(0) = 0 first.", "For one direction, look at T(u − v)."],
      },
    ),
  }),
  // Change of basis.
  written({
    id: "cb-coordinate",
    concept: "la2.change-of-basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cb-change",
    prompt: "What is the first coordinate of $(5, 1)$ in the basis $(1, 1), (1, -1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "2", "6"],
    explanation: "Solve c₁(1, 1) + c₂(1, −1) = (5, 1): adding the equations gives 2c₁ = 6, so c₁ = 3, and c₂ = 2.",
    hints: ["Write (5, 1) as c₁(1, 1) + c₂(1, −1).", "Add the two equations."],
    check: py("solve([[1, 1], [1, -1]], [5, 1])[0]"),
  }),
  written({
    id: "cb-trace",
    concept: "la2.change-of-basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cb-change",
    prompt:
      "$B = M^{-1}AM$ for an invertible $M$, and $A = \\begin{pmatrix} 3 & 1 \\\\ 4 & 2 \\end{pmatrix}$. What is the trace of $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2", "10", "6"],
    explanation: "Similar matrices share their trace, so B has the trace of A: 3 + 2 = 5.",
    hints: ["What do similar matrices share?", "The trace is the sum down the diagonal."],
    check: "3 + 2",
  }),
  written({
    id: "cb-det",
    concept: "la2.change-of-basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cb-change",
    prompt: "$B$ is similar to $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is $\\det B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["6", "-5", "7"],
    explanation: "det(M⁻¹AM) = det(A) = 2 × 3 − 1 × 1 = 5.",
    hints: ["Similar matrices share their determinant.", "Work out det A."],
    check: "2 * 3 - 1 * 1",
  }),
  written({
    id: "cb-reorder",
    concept: "la2.change-of-basis",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cb-change",
    prompt:
      "$A = \\begin{pmatrix} 2 & 0 \\\\ 0 & 3 \\end{pmatrix}$. What is the entry in row 1, column 1 of its matrix in the basis $(0, 1), (1, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "0", "1"],
    explanation:
      "The first new basis vector is (0, 1), and A sends it to (0, 3), which is 3 times itself. So the first column of the new matrix is (3, 0).",
    hints: ["Where does A send the first new basis vector?", "Write the image in the new basis."],
    check: py("mul(mul(inv([[0, 1], [1, 0]]), [[2, 0], [0, 3]]), [[0, 1], [1, 0]])[0][0]"),
  }),
  written({
    id: "cb-similar-entry",
    concept: "la2.change-of-basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cb-change",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 3 \\end{pmatrix}$ and $M = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $M^{-1}AM$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "AM = (1, 3; 0, 3), and M⁻¹ = (1, −1; 0, 1). So M⁻¹AM = (1, 0; 0, 3): A sends the second column of M, (1, 1), to (3, 3), three times itself.",
    hints: ["Find M⁻¹ first.", "Multiply AM, then M⁻¹ times that."],
    check: py("mul(mul(inv([[1, 1], [0, 1]]), [[1, 2], [0, 3]]), [[1, 1], [0, 1]])[0][1]"),
  }),
  written({
    id: "cb-null-similar",
    concept: "la2.change-of-basis",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "cb-change",
    prompt:
      "$A$ is $5 \\times 5$ with rank 3, and $B = M^{-1}AM$ for an invertible $M$. What is the dimension of the null space of $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Similar matrices have the same rank, 3, so by rank–nullity the null space of B has dimension 5 − 3 = 2.",
    hints: ["What does multiplying by invertible matrices do to the rank?", "Then use rank–nullity."],
    check: "5 - 3",
  }),
  written({
    id: "cb-back",
    concept: "la2.change-of-basis",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "cb-change",
    prompt:
      "In the basis $(2, 1), (1, 1)$, a map has matrix $\\begin{pmatrix} 1 & 0 \\\\ 0 & 2 \\end{pmatrix}$. What is the entry in row 1, column 2 of its matrix in the standard basis?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "B = M⁻¹AM gives A = MBM⁻¹, with M = (2, 1; 1, 1) and M⁻¹ = (1, −1; −1, 2). MB = (2, 2; 1, 2), and MBM⁻¹ = (0, 2; −1, 3).",
    hints: ["Solve B = M⁻¹AM for A.", "A = MBM⁻¹."],
    check: py("mul(mul([[2, 1], [1, 1]], [[1, 0], [0, 2]]), inv([[2, 1], [1, 1]]))[0][1]"),
  }),
  written({
    id: "cb-trace-det",
    concept: "la2.change-of-basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "cb-change",
    prompt:
      "$A$ is similar to $\\begin{pmatrix} k & 1 \\\\ 0 & 3 \\end{pmatrix}$, and $A$ has trace 7. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation: "The trace is shared, so k + 3 = 7 and k = 4. The determinant is shared too: 4 × 3 − 1 × 0 = 12.",
    hints: ["Similar matrices share trace and determinant.", "Find k from the trace first."],
    check: "(7 - 3) * 3",
  }),
  written({
    id: "cb-write",
    concept: "la2.change-of-basis",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cb-change",
    prompt:
      "Matrices are lists of rows. Define `change_basis(a, m)` for $2 \\times 2$ matrices: return $M^{-1}AM$ as a list of rows of exact `Fraction`s, where the columns of `m` are the new basis. Raise `ValueError` if `m` is not invertible. Then print `[[str(x) for x in row] for row in change_basis([[2, 1], [1, 2]], [[1, 1], [1, -1]])]`.",
    question: {
      kind: "code",
      fileName: "change_basis.py",
      starterCode: `from fractions import Fraction


def change_basis(a, m):
    return a
`,
      tests: `def test_identity_basis():
    expect_equal(change_basis([[1, 2], [3, 4]], [[1, 0], [0, 1]]), [[1, 2], [3, 4]])


def test_diagonalises():
    expect_equal(change_basis([[1, 2], [0, 3]], [[1, 1], [0, 1]]), [[1, 0], [0, 3]])


def test_fractions():
    expect_equal(change_basis([[0, 1], [0, 0]], [[2, 0], [0, 1]]), [[0, Fraction(1, 2)], [0, 0]])


def test_singular():
    with expect_raises(ValueError):
        change_basis([[1, 0], [0, 1]], [[1, 2], [2, 4]])


def test_program():
    expect_equal(output(), "[['3', '0'], ['0', '1']]\\n")
`,
    },
    solution: `from fractions import Fraction


def multiply(x, y):
    return [[sum(x[i][k] * y[k][j] for k in range(2)) for j in range(2)] for i in range(2)]


def change_basis(a, m):
    det = Fraction(m[0][0] * m[1][1] - m[0][1] * m[1][0])
    if det == 0:
        raise ValueError("the columns of m are not a basis")
    inverse = [[m[1][1] / det, -m[0][1] / det], [-m[1][0] / det, m[0][0] / det]]
    return multiply(multiply(inverse, a), m)


print([[str(x) for x in row] for row in change_basis([[2, 1], [1, 2]], [[1, 1], [1, -1]])])
`,
    hints: [
      "The inverse of a 2 by 2 matrix swaps the diagonal, negates the other two entries, and divides by the determinant.",
      "Multiply in the order M⁻¹, then A, then M.",
    ],
  }),
];
