import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for Inverses and determinants, each served as written. */
export const questions = [
  // The inverse.
  written({
    id: "inv-two",
    concept: "la.inverse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "inv-two",
    prompt:
      "What is the entry in row 1, column 2 of the inverse of $\\begin{pmatrix} 3 & 5 \\\\ 1 & 2 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["5", "-1", "0.2"],
    explanation:
      "ad − bc = 6 − 5 = 1, so the inverse is the matrix with rows (2, −5) and (−1, 3): the diagonal entries swapped and the others negated. Its entry in row 1, column 2 is −5.",
    hints: ["Work out ad − bc first.", "Swap the diagonal, negate the other two, divide by ad − bc."],
    check: "-5 / (3 * 2 - 5 * 1)",
  }),
  written({
    id: "inv-use",
    concept: "la.inverse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "inv-two",
    prompt:
      "$A^{-1} = \\begin{pmatrix} 2 & -1 \\\\ -1 & 1 \\end{pmatrix}$ and $Ax = (3, 4)$. What is the first entry of $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "10", "-2"],
    explanation:
      "x = A⁻¹(3, 4), whose first entry is row 1 of A⁻¹ dotted with (3, 4): 2 × 3 − 1 × 4 = 2. The second entry is −3 + 4 = 1.",
    hints: ["Multiply both sides by A⁻¹.", "Dot row 1 of A⁻¹ with (3, 4)."],
    check: "2 * 3 + (-1) * 4",
  }),
  written({
    id: "inv-order",
    concept: "la.inverse",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "inv-two",
    prompt:
      "$A^{-1} = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ and $B^{-1} = \\begin{pmatrix} 1 & 0 \\\\ 3 & 1 \\end{pmatrix}$. What is the entry in row 2, column 2 of $(AB)^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["1", "3", "2"],
    explanation:
      "(AB)⁻¹ = B⁻¹A⁻¹, in the reverse order, which has rows (1, 2) and (3, 7). Multiplying in the given order, A⁻¹B⁻¹, gives 1 there instead.",
    hints: ["Which order do the inverses come in?", "Multiply B⁻¹ by A⁻¹."],
    check: `${MUL("[[1, 0], [3, 1]]", "[[1, 2], [0, 1]]")}[1][1]`,
  }),
  written({
    id: "inv-scale",
    concept: "la.inverse",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "inv-two",
    prompt: "$A$ is invertible, and $(3A)^{-1} = cA^{-1}$. What is $c$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    wrong: ["3", "-3", "\\frac{1}{9}"],
    explanation:
      "(3A)(⅓A⁻¹) = (3 × ⅓)AA⁻¹ = I, so the inverse of 3A is ⅓A⁻¹: scaling by 3 is undone by scaling by 1/3.",
    hints: ["Multiply 3A by cA⁻¹.", "What must c be for the product to be I?"],
    check: `${F}(1, 3)`,
  }),
  written({
    id: "inv-diagonal",
    concept: "la.inverse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "inv-solve",
    prompt:
      "What is the entry in row 3, column 3 of the inverse of $\\begin{pmatrix} 2 & 0 & 0 \\\\ 0 & 5 & 0 \\\\ 0 & 0 & 10 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    wrong: ["10", "-10", "0.01"],
    explanation:
      "A diagonal matrix scales each entry by its own number, so its inverse scales each back: the inverse is diagonal with 1/2, 1/5 and 1/10, and its last entry is 0.1.",
    hints: ["What does this matrix do to (x, y, z)?", "Undo each scaling separately."],
    check: "1 / 10",
  }),
  written({
    id: "inv-gauss-jordan",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "inv-solve",
    prompt:
      "Gauss–Jordan elimination on $[A \\mid I]$ with $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 7 \\end{pmatrix}$ ends as $[I \\mid A^{-1}]$. What is the entry in row 2, column 1 of $A^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "Row 2 minus 3 × row 1 gives (0, 1 | −3, 1); then row 1 minus 2 × row 2 gives (1, 0 | 7, −2). So A⁻¹ has rows (7, −2) and (−3, 1), as the 2 by 2 formula agrees, since ad − bc = 1.",
    hints: ["Clear below the first pivot, then above the second.", "Keep the right half in step with every operation."],
    check: "-3 / (1 * 7 - 2 * 3)",
  }),
  written({
    id: "inv-find-k",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "inv-two",
    prompt:
      "$\\begin{pmatrix} 1 & -2 \\\\ k & 3 \\end{pmatrix}$ is the inverse of $\\begin{pmatrix} 3 & 2 \\\\ 1 & 1 \\end{pmatrix}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "ad − bc = 3 − 2 = 1, so the inverse is the matrix with rows (1, −2) and (−1, 3). Check: row 2 of the inverse times column 1 of the matrix is −3 + 3 = 0, as I needs.",
    hints: ["Find the inverse by the formula.", "Or: the product must be I; look at one entry with k in it."],
    check: "next(k for k in range(-9, 10) if k * 3 + 3 * 1 == 0)",
  }),
  written({
    id: "inv-power",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "inv-solve",
    prompt:
      "$A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $(A^{-1})^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "A slides each point sideways by its height, so A⁻¹ slides it back: it has rows (1, −1) and (0, 1). Three slides back make rows (1, −3) and (0, 1).",
    hints: ["Find A⁻¹ first.", "What does each further A⁻¹ add to the corner?"],
    check: `${MUL(MUL("[[1, -1], [0, 1]]", "[[1, -1], [0, 1]]"), "[[1, -1], [0, 1]]")}[0][1]`,
  }),
  written({
    id: "inv-fraction",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "inv-solve",
    prompt:
      "What is the entry in row 2, column 1 of the inverse of $\\begin{pmatrix} 4 & 2 \\\\ 3 & 2 \\end{pmatrix}$? Give it as a fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{3}{2}" },
    explanation:
      "ad − bc = 8 − 6 = 2, so the inverse is a half of the matrix with rows (2, −2) and (−3, 4), and its entry in row 2, column 1 is −3/2.",
    hints: ["Work out ad − bc.", "Negate the entry in row 2, column 1 and divide."],
    check: `${F}(-3, 4 * 2 - 2 * 3)`,
  }),
  written({
    id: "inv-write",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 1,
    slot: "inv-solve",
    prompt:
      "Define `inverse(a)` that returns the inverse of a square matrix, given as a list of rows, by Gauss–Jordan elimination on `[A | I]` in exact `Fraction`s, swapping in a lower row when a pivot place holds 0, and raising `ValueError` when the matrix is singular. Then print `[[str(v) for v in row] for row in inverse([[2, 1], [5, 3]])]`.",
    question: {
      kind: "code",
      fileName: "inverse.py",
      starterCode: `from fractions import Fraction


def inverse(a):
    return a
`,
      tests: `from fractions import Fraction


def test_two_by_two():
    expect_equal(inverse([[2, 1], [5, 3]]), [[3, -1], [-5, 2]])
    expect_equal(inverse([[4, 2], [3, 2]]), [[1, -1], [Fraction(-3, 2), 2]])


def test_three_by_three():
    a = [[1, 2, 0], [0, 1, 0], [2, 0, 1]]
    expect_equal(inverse(a), [[1, -2, 0], [0, 1, 0], [-2, 4, 1]])


def test_swap():
    expect_equal(inverse([[0, 1], [1, 0]]), [[0, 1], [1, 0]])


def test_singular():
    with expect_raises(ValueError):
        inverse([[1, 2], [2, 4]])
    with expect_raises(ValueError):
        inverse([[1, 1, 1], [1, 2, 3], [2, 3, 4]])


def test_program():
    expect_equal(output(), "[['3', '-1'], ['-5', '2']]\\n")
`,
    },
    solution: `from fractions import Fraction


def inverse(a):
    n = len(a)
    m = [[Fraction(v) for v in row] + [Fraction(int(i == j)) for j in range(n)] for i, row in enumerate(a)]
    for col in range(n):
        pivot = next((r for r in range(col, n) if m[r][col] != 0), None)
        if pivot is None:
            raise ValueError("the matrix is singular")
        m[col], m[pivot] = m[pivot], m[col]
        scale = m[col][col]
        m[col] = [v / scale for v in m[col]]
        for r in range(n):
            if r != col and m[r][col] != 0:
                factor = m[r][col]
                m[r] = [p - factor * q for p, q in zip(m[r], m[col])]
    return [row[n:] for row in m]


print([[str(v) for v in row] for row in inverse([[2, 1], [5, 3]])])
`,
    hints: [
      "Put the identity beside a, as extra columns of each row.",
      "For each column: swap a non-zero pivot up, divide its row by it, then clear that column in every other row.",
      "At the end the right half is the inverse.",
    ],
  }),
  written({
    id: "inv-prove",
    concept: "la.inverse",
    mode: "reasoning",
    difficulty: 1,
    slot: "inv-prove",
    ...proof(
      "Let $A$ be an invertible $n \\times n$ matrix. Prove that for every vector $b$ in $\\mathbb{R}^n$, the system $Ax = b$ has exactly one solution.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Proves both halves of 'exactly one': that a solution exists, by checking that x = A⁻¹b works, and that it is the only one, by showing any solution equals A⁻¹b.",
            concepts: ["la.inverse", "la.linear-systems"],
          },
          {
            criterion: "justified",
            guide:
              "Existence: A(A⁻¹b) = (AA⁻¹)b = Ib = b, using the associative law and AA⁻¹ = I. Uniqueness: from Ax = b, multiplying on the left by A⁻¹ gives x = A⁻¹Ax = A⁻¹b, using A⁻¹A = I. Score 1 if one of the two identities is used without being stated.",
            concepts: ["la.inverse", "la.matrix-multiply"],
          },
          {
            criterion: "definitions",
            guide: "Uses the definition of the inverse exactly: both A⁻¹A = I and AA⁻¹ = I, each where it is needed.",
            concepts: ["la.inverse"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that A⁻¹b is a solution and the only one, for every b.",
          },
        ],
        solution: [
          "Let $b$ be any vector in $\\mathbb{R}^n$.",
          "A solution exists: $x = A^{-1}b$ satisfies $Ax = A(A^{-1}b) = (AA^{-1})b = Ib = b$.",
          "It is the only one: if $Ax = b$, then $x = Ix = (A^{-1}A)x = A^{-1}(Ax) = A^{-1}b$.",
          "So $Ax = b$ has exactly one solution, $x = A^{-1}b$, and this holds for every $b$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take any b. Then x = A⁻¹b is a solution, since A(A⁻¹b) = (AA⁻¹)b = Ib = b.",
              "If Ax = b, multiply on the left by A⁻¹: A⁻¹Ax = A⁻¹b, and A⁻¹A = I, so x = A⁻¹b.",
              "So A⁻¹b is a solution and the only one.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "uniqueness only",
            answer: [
              "Suppose Ax = b.",
              "Multiplying on the left by A⁻¹ gives A⁻¹Ax = A⁻¹b, so x = A⁻¹b.",
              "So there is exactly one solution.",
            ].join("\n"),
            scores: { cases: 1, justified: 1, definitions: 1, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "divides by a matrix",
            answer: [
              "From Ax = b, divide both sides by A to get x = b/A.",
              "This is one number for each b, so there is exactly one solution.",
            ].join("\n"),
            scores: { cases: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "multiplied on the wrong side",
            answer: [
              "x = A⁻¹b is a solution since A(A⁻¹b) = (AA⁻¹)b = b.",
              "If Ax = b, multiply on the right by A⁻¹: x = bA⁻¹ = A⁻¹b.",
              "So the solution is unique.",
            ].join("\n"),
            scores: { cases: 2, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Exactly one means two things: there is a solution, and there are no others.",
          "Try x = A⁻¹b; then take any solution and multiply on the left by A⁻¹.",
        ],
      },
    ),
  }),

  // Determinants and singular matrices.
  written({
    id: "det-two",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-area",
    prompt: "What is $\\det \\begin{pmatrix} 3 & -2 \\\\ 4 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["-5", "14", "1"],
    explanation: "ad − bc = 3 × 1 − (−2) × 4 = 3 + 8 = 11. Adding the products instead of subtracting gives −5.",
    hints: ["Multiply down each diagonal.", "Subtract the second product from the first, minding the sign."],
    check: "3 * 1 - (-2) * 4",
  }),
  written({
    id: "det-area",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "det-area",
    prompt: "What is the area of the parallelogram whose sides are the vectors $(3, 1)$ and $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["7", "6", "-5"],
    explanation:
      "Put the vectors in as columns: the determinant is 3 × 2 − 1 × 1 = 5, and the area is its size, 5. Adding the two products instead of subtracting gives 7.",
    hints: ["Make the vectors the columns of a matrix.", "The area is the size of its determinant."],
    check: "abs(3 * 2 - 1 * 1)",
  }),
  written({
    id: "det-singular-k",
    concept: "la.singular",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "det-singular",
    prompt: "For which number $k$ is $\\begin{pmatrix} 2 & k \\\\ 3 & 6 \\end{pmatrix}$ singular?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["9", "-4", "3"],
    explanation:
      "Singular means determinant 0: 2 × 6 − 3k = 12 − 3k = 0, so k = 4. Then the first row, (2, 4), is two thirds of the second, (3, 6).",
    hints: ["When does a matrix have no inverse?", "Set ad − bc to 0 and solve for k."],
    check: "12 / 3",
  }),
  written({
    id: "det-triangular",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-singular",
    prompt: "What is $\\det \\begin{pmatrix} 2 & 7 & -1 \\\\ 0 & 3 & 5 \\\\ 0 & 0 & -4 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -24 },
    wrong: ["24", "1", "6"],
    explanation:
      "The determinant of a triangular matrix is the product of its diagonal: 2 × 3 × (−4) = −24. The entries above the diagonal play no part.",
    hints: ["Expand down the first column, or think of the pivots.", "Only the diagonal matters."],
    check: "2 * 3 * (-4)",
  }),
  written({
    id: "det-product",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-singular",
    prompt: "$\\det A = 3$ and $\\det B = -2$. What is $\\det(AB)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["1", "6", "-5"],
    explanation:
      "det(AB) = det A × det B = 3 × (−2) = −6: B scales areas by 2 and flips the plane, then A scales them by 3.",
    hints: ["Determinants of products multiply.", "Mind the sign."],
    check: "3 * (-2)",
  }),
  written({
    id: "det-swap",
    concept: "la.singular",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "det-singular",
    prompt: "$\\det A = 7$. What is the determinant of the matrix made by swapping two rows of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -7 },
    wrong: ["7", "0", "14"],
    explanation:
      "A row swap changes the sign of the determinant and nothing else, so it is −7. Adding a multiple of one row to another would have left it at 7.",
    hints: ["Which row operation changes the determinant's sign?"],
    check: "-7",
  }),
  written({
    id: "det-three",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "det-singular",
    prompt: "What is $\\det \\begin{pmatrix} 1 & 2 & 0 \\\\ 3 & -1 & 2 \\\\ 0 & 4 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -15 },
    explanation:
      "Expand along the first row: 1 × ((−1) × 1 − 2 × 4) − 2 × (3 × 1 − 2 × 0) + 0 = 1 × (−9) − 2 × 3 = −15.",
    hints: ["Expand along the first row, with signs +, −, +.", "Each entry is multiplied by a 2 by 2 determinant."],
    check:
      "(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))([[1, 2, 0], [3, -1, 2], [0, 4, 1]])",
  }),
  written({
    id: "det-scale",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "det-singular",
    prompt: "$A$ is a $3 \\times 3$ matrix with $\\det A = 2$. What is $\\det(2A)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    explanation:
      "2A doubles every column, and each doubled column doubles the volume of the box, so the determinant is multiplied by 2 × 2 × 2 = 8: det(2A) = 16, not 4.",
    hints: ["What does doubling one column do to the volume?", "There are three columns."],
    check: "2 ** 3 * 2",
  }),
  written({
    id: "det-inverse",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "det-singular",
    prompt: "$\\det A = 4$. What is $\\det(A^{-1})$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "det(A) × det(A⁻¹) = det(AA⁻¹) = det I = 1, so det(A⁻¹) = 1/4: undoing a map that quadruples areas divides them by 4.",
    hints: ["What is the determinant of AA⁻¹?", "Determinants of products multiply."],
    check: "1 / 4",
  }),
  written({
    id: "det-null",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "det-singular",
    prompt:
      "$A = \\begin{pmatrix} 2 & 6 \\\\ 1 & 3 \\end{pmatrix}$ is singular. For which number $k$ does $A$ send $(k, -1)$ to $(0, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "A(k, −1) = (2k − 6, k − 3), which is 0 when k = 3. The second column is 3 times the first, so 3 times the first column minus the second is 0.",
    hints: ["Write out A(k, −1).", "How is the second column made from the first?"],
    check: "next(k for k in range(-9, 10) if 2 * k - 6 == 0 and k - 3 == 0)",
  }),
  written({
    id: "det-write-turn",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "det-area",
    prompt:
      'Points are pairs `(x, y)`. Define `area(p, q, r)`, the area of the triangle with those corners, half the size of the determinant whose columns are q − p and r − p, and `turn(p, q, r)`, which returns `"left"`, `"right"` or `"straight"` as the path from `p` through `q` to `r` turns anticlockwise, clockwise or not at all, by the sign of the same determinant. Then print `area((0, 0), (4, 1), (1, 3))` and `turn((0, 0), (4, 1), (1, 3))` on one line.',
    question: {
      kind: "code",
      fileName: "triangles.py",
      starterCode: `def area(p, q, r):
    return 0


def turn(p, q, r):
    return "straight"
`,
      tests: `def test_area():
    expect_equal(area((0, 0), (2, 0), (0, 3)), 3)
    expect_equal(area((1, 1), (3, 5), (5, 1)), 8)
    expect_equal(area((0, 0), (1, 1), (2, 2)), 0)


def test_turn():
    expect_equal(turn((0, 0), (1, 0), (1, 1)), "left")
    expect_equal(turn((0, 0), (1, 0), (1, -1)), "right")
    expect_equal(turn((0, 0), (1, 1), (3, 3)), "straight")


def test_program():
    expect_equal(output(), "5.5 left\\n")
`,
    },
    solution: `def cross(p, q, r):
    a, c = q[0] - p[0], q[1] - p[1]
    b, d = r[0] - p[0], r[1] - p[1]
    return a * d - b * c


def area(p, q, r):
    return abs(cross(p, q, r)) / 2


def turn(p, q, r):
    d = cross(p, q, r)
    if d > 0:
        return "left"
    if d < 0:
        return "right"
    return "straight"


print(area((0, 0), (4, 1), (1, 3)), turn((0, 0), (4, 1), (1, 3)))
`,
    hints: [
      "The columns are (q − p) and (r − p); work out ad − bc for them.",
      "A positive determinant means the second column is anticlockwise of the first.",
    ],
  }),
];
