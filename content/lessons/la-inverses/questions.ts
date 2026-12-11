import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

const DET3 = (m: string) =>
  `(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))(${m})`;

/** The questions written for Inverses, each served as written. */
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
    slot: "inv-two",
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
    slot: "inv-two",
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
    slot: "inv-two",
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
  // Gauss–Jordan.
  written({
    id: "inv-gauss-jordan",
    concept: "la.gauss-jordan",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "inv-gj",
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
    id: "inv-write",
    concept: "la.gauss-jordan",
    mode: "reasoning",
    difficulty: 1,
    slot: "inv-gj",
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
  // Singular matrices.
  written({
    id: "det-singular-k",
    concept: "la.singular",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "inv-singular",
    prompt: "For which number $k$ is $\\begin{pmatrix} 2 & k \\\\ 3 & 6 \\end{pmatrix}$ singular?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["9", "-4", "3"],
    explanation:
      "A 2 by 2 matrix is singular when ad − bc = 0, the number its inverse would divide by: 2 × 6 − 3k = 12 − 3k = 0, so k = 4. Then the first row, (2, 4), is two thirds of the second, (3, 6), and elimination leaves the second row all 0s.",
    hints: ["When does a matrix have no inverse?", "Set ad − bc to 0 and solve for k."],
    check: "12 / 3",
  }),
  written({
    id: "det-null",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "inv-singular",
    prompt:
      "$A = \\begin{pmatrix} 2 & 6 \\\\ 1 & 3 \\end{pmatrix}$ is singular. For which number $k$ does $A$ send $(k, -1)$ to $(0, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "A(k, −1) = (2k − 6, k − 3), which is 0 when k = 3. The second column is 3 times the first, so 3 times the first column minus the second is 0.",
    hints: ["Write out A(k, −1).", "How is the second column made from the first?"],
    check: "next(k for k in range(-9, 10) if 2 * k - 6 == 0 and k - 3 == 0)",
  }),
  // Gauss–Jordan, more.
  written({
    id: "gj-cost",
    concept: "la.gauss-jordan",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "inv-gj",
    prompt:
      "For a large $n \\times n$ matrix, about how many times as many multiplications does finding $A^{-1}$ by Gauss–Jordan take as solving one system $Ax = b$ by elimination?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "9", "1"],
    explanation:
      "Gauss–Jordan takes about n³ multiplications and elimination on Ax = b about n³/3, so inverting costs about three times as much, and is less accurate besides.",
    hints: ["Elimination costs about n³/3.", "Gauss–Jordan costs about n³."],
    check: "(1000 ** 3) / (1000 ** 3 / 3)",
  }),
  written({
    id: "gj-columns",
    concept: "la.gauss-jordan",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "inv-gj",
    prompt:
      "$A^{-1} = \\begin{pmatrix} 2 & 5 & 1 \\\\ 1 & 3 & 0 \\\\ 0 & 1 & 4 \\end{pmatrix}$. What is the first entry of the solution of $Ax = (0, 1, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "2", "3"],
    explanation:
      "The solution is A⁻¹(0, 1, 0), which is column 2 of A⁻¹, (5, 3, 1). Its first entry is 5. Each column of A⁻¹ solves Ax = eⱼ.",
    hints: ["x = A⁻¹b.", "A⁻¹ times (0, 1, 0) picks out one column."],
    check: `${MUL("[[2, 5, 1], [1, 3, 0], [0, 1, 4]]", "[[0], [1], [0]]")}[0][0]`,
  }),
  written({
    id: "gj-triangular",
    concept: "la.gauss-jordan",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "inv-gj",
    prompt:
      "What is the entry in row 1, column 3 of the inverse of $\\begin{pmatrix} 1 & 2 & 0 \\\\ 0 & 1 & 3 \\\\ 0 & 0 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["0", "-6", "-2"],
    explanation:
      "Gauss–Jordan clears above the pivots from the bottom up: row 2 minus 3 × row 3, then row 1 minus 2 × the new row 2. The right half becomes rows (1, −2, 6), (0, 1, −3) and (0, 0, 1), so the entry is 6: clearing the 3 feeds into row 1.",
    hints: [
      "The pivots are already 1 and nothing is below them.",
      "Clear above the pivots, keeping the right half in step.",
    ],
    check: `next(x for x in range(-20, 21) if ${MUL("[[1, 2, 0], [0, 1, 3], [0, 0, 1]]", "[[1, -2, x], [0, 1, -3], [0, 0, 1]]")} == [[1, 0, 0], [0, 1, 0], [0, 0, 1]])`,
  }),
  written({
    id: "gj-scale",
    concept: "la.gauss-jordan",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "inv-gj",
    prompt:
      "Gauss–Jordan on $[A \\mid I]$ with $A = \\begin{pmatrix} 4 & 0 \\\\ 0 & 5 \\end{pmatrix}$ divides each row by its pivot. What is then the entry in row 1, column 1 of the right half?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["4", "1", "0.2"],
    explanation:
      "Row 1 of [A | I] is (4, 0 | 1, 0); dividing by the pivot 4 gives (1, 0 | 0.25, 0). The right half is A⁻¹, with 1/4 and 1/5 on its diagonal.",
    hints: ["Divide the whole row, both halves, by 4.", "What was in the right half of row 1?"],
    check: "1 / 4",
  }),
  written({
    id: "gj-three",
    concept: "la.gauss-jordan",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "inv-gj",
    prompt:
      "What is the entry in row 2, column 2 of the inverse of $\\begin{pmatrix} 2 & 1 & 0 \\\\ 1 & 1 & 0 \\\\ 0 & 0 & 3 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The third row and column stand apart, so the top left 2 by 2 block is inverted on its own: ad − bc = 1, giving rows (1, −1) and (−1, 2), and the 3 becomes 1/3. The entry is 2.",
    hints: ["The matrix splits into a 2 by 2 block and a 1 by 1 block.", "Invert each block."],
    check: `next(x for x in range(-9, 10) if ${MUL("[[2, 1, 0], [1, 1, 0], [0, 0, 3]]", "[[1, -1, 0], [-1, x, 0], [0, 0, 1 / 3]]")} == [[1, 0, 0], [0, 1, 0], [0, 0, 1]])`,
  }),
  written({
    id: "gj-swap",
    concept: "la.gauss-jordan",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "inv-gj",
    prompt:
      "Gauss–Jordan on $A = \\begin{pmatrix} 0 & 2 \\\\ 1 & 3 \\end{pmatrix}$ must exchange its rows first. What is the entry in row 1, column 2 of $A^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Exchange the rows of [A | I]: (1, 3 | 0, 1) and (0, 2 | 1, 0). Divide row 2 by 2: (0, 1 | ½, 0). Row 1 minus 3 × row 2: (1, 0 | −3/2, 1). So row 1 of A⁻¹ is (−3/2, 1), and the entry is 1.",
    hints: ["Exchange, then carry on as usual.", "Keep the right half in step with every operation."],
    check: `(lambda inv: inv[0][1] if ${MUL("[[0, 2], [1, 3]]", "inv")} == [[1, 0], [0, 1]] else None)([[-1.5, 1], [0.5, 0]])`,
  }),
  written({
    id: "gj-solve-column",
    concept: "la.gauss-jordan",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "inv-gj",
    prompt:
      "$A = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 3 & 4 & 1 \\end{pmatrix}$. What is the entry in row 3, column 1 of $A^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Column 1 of A⁻¹ solves Ax = (1, 0, 0). From the top: x₁ = 1, then 2 + x₂ = 0 gives x₂ = −2, then 3 − 8 + x₃ = 0 gives x₃ = 5.",
    hints: ["Column 1 of A⁻¹ solves Ax = e₁.", "A is lower triangular: solve from the top down."],
    check: `next(x for x in range(-20, 21) if ${MUL("[[1, 0, 0], [2, 1, 0], [3, 4, 1]]", "[[1], [-2], [x]]")} == [[1], [0], [0]])`,
  }),
  // Singular matrices, more.
  written({
    id: "sg-pivots",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "inv-singular",
    prompt:
      "Elimination on a $3 \\times 3$ matrix ends with the rows $(1, 2, 3)$, $(0, 4, 5)$ and $(0, 0, 0)$. How many pivots has it found?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation: "The pivots are 1 and 4; the third column has none, so the matrix is singular.",
    hints: ["A pivot is the first non-zero entry of a row after elimination.", "Does the last row have one?"],
    check: "sum(1 for row in [[1, 2, 3], [0, 4, 5], [0, 0, 0]] if any(row))",
  }),
  written({
    id: "sg-null",
    concept: "la.singular",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "inv-singular",
    prompt:
      "The columns of $A$ are $(1, 2, 3)$, $(2, 4, 6)$ and $(0, 1, 1)$. For which number $k$ does $A$ send $(2, k, 0)$ to $(0, 0, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-2", "2"],
    explanation:
      "A(2, k, 0) = 2 × (1, 2, 3) + k × (2, 4, 6), and the second column is twice the first, so this is (2 + 2k) × (1, 2, 3), which is 0 when k = −1.",
    hints: ["Ax is a combination of the columns.", "How is the second column made from the first?"],
    check: `next(k for k in range(-9, 10) if ${MUL("[[1, 2, 0], [2, 4, 1], [3, 6, 1]]", "[[2], [k], [0]]")} == [[0], [0], [0]])`,
  }),
  written({
    id: "sg-row-zero",
    concept: "la.singular",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "inv-singular",
    prompt: "A $4 \\times 4$ matrix has a row of 0s. How many inverses has it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "4", "16"],
    explanation:
      "AB has that same row of 0s for every B, so AB can never be I: there is no inverse. Equally, elimination can find no pivot in that row, so some column has none.",
    hints: ["Row i of AB is row i of A times B.", "Could AB ever be I?"],
    check: "0",
  }),
  written({
    id: "sg-which-k",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "inv-singular",
    prompt:
      "For which number $k$ is $\\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & k & 6 \\\\ 1 & 1 & 1 \\end{pmatrix}$ singular?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Row 2 minus 2 × row 1 is (0, k − 4, 0), and row 3 minus row 1 is (0, −1, −2). If k = 4 the second row is all 0s and a pivot is missing. Otherwise the pivots are 1, k − 4 and, after clearing, −2, so k = 4 is the only one.",
    hints: ["Eliminate below the first pivot.", "When does row 2 become all 0s?"],
    check: `next(k for k in range(-9, 10) if ${DET3(`[[1, 2, 3], [2, k, 6], [1, 1, 1]]`)} == 0)`,
  }),
  written({
    id: "sg-multiple",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "inv-singular",
    prompt:
      "$A$ sends $(3, -1, 2)$ to the zero vector. For which number $t$ does it send $(6, t, 4)$ to the zero vector too?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation: "A(2x) = 2Ax = 0, so every multiple of (3, −1, 2) goes to 0. (6, t, 4) is twice it when t = −2.",
    hints: ["A keeps multiples.", "Which multiple of (3, −1, 2) starts with 6?"],
    check: "2 * (-1)",
  }),
  written({
    id: "sg-write",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 1,
    slot: "inv-singular",
    prompt:
      "Define `pivots(a)`, the number of pivots elimination finds in a square matrix given as a list of rows, working in exact `Fraction`s and exchanging in a lower row when a pivot place holds 0, and `singular(a)`, which is `True` when some column has no pivot. Then print `singular([[1, 2, 3], [4, 5, 6], [7, 8, 9]])`.",
    question: {
      kind: "code",
      fileName: "singular.py",
      starterCode: `from fractions import Fraction


def pivots(a):
    return 0


def singular(a):
    return False
`,
      tests: `def test_pivots():
    expect_equal(pivots([[1, 2], [3, 4]]), 2)
    expect_equal(pivots([[1, 2], [2, 4]]), 1)
    expect_equal(pivots([[0, 0], [0, 0]]), 0)
    expect_equal(pivots([[0, 1, 1], [1, 2, 1], [1, 1, 3]]), 3)


def test_singular():
    expect_equal(singular([[2, 1], [5, 3]]), False)
    expect_equal(singular([[1, 2, 1], [2, 4, 3], [3, 6, 4]]), True)
    expect_equal(singular([[0, 2], [3, 0]]), False)


def test_does_not_change_its_input():
    a = [[1, 2], [3, 4]]
    pivots(a)
    expect_equal(a, [[1, 2], [3, 4]])


def test_program():
    expect_equal(output(), "True\\n")
`,
    },
    solution: `from fractions import Fraction


def pivots(a):
    m = [[Fraction(v) for v in row] for row in a]
    n = len(m)
    row = 0
    found = 0
    for col in range(n):
        p = next((r for r in range(row, n) if m[r][col] != 0), None)
        if p is None:
            continue
        m[row], m[p] = m[p], m[row]
        for r in range(row + 1, n):
            f = m[r][col] / m[row][col]
            m[r] = [x - f * y for x, y in zip(m[r], m[row])]
        row += 1
        found += 1
    return found


def singular(a):
    return pivots(a) < len(a)


print(singular([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))
`,
    hints: [
      "Copy the rows into Fractions so the input is left alone.",
      "When a column has no non-zero entry from the current row down, move on to the next column without using up a row.",
    ],
  }),
  written({
    id: "sg-prove",
    concept: "la.singular",
    mode: "reasoning",
    difficulty: 1,
    slot: "inv-prove",
    ...proof(
      "Let $A$ and $B$ be $n \\times n$ matrices with $AB = 0$, the zero matrix, and $B \\ne 0$. Prove that $A$ is singular.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds a non-zero vector that A sends to 0: a column of B that is not zero, since B ≠ 0; or argues by contradiction from an inverse of A.",
            concepts: ["la.singular"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies Ab = 0 for a column b of B: column j of AB is A times column j of B, and every column of AB is 0. Or: if A had an inverse, B = A⁻¹(AB) = A⁻¹0 = 0.",
            concepts: ["la.matrix-multiply", "la.inverse"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that A is singular, from the theorem that a matrix sending a non-zero vector to 0 has no inverse, or from the contradiction with B ≠ 0.",
          },
        ],
        solution: [
          "Since $B \\ne 0$, some column $b$ of $B$ is not the zero vector; say it is column $j$.",
          "Column $j$ of $AB$ is $A$ times column $j$ of $B$, so it is $Ab$. As $AB = 0$, every column of $AB$ is 0, so $Ab = 0$.",
          "So $A$ sends the non-zero vector $b$ to 0. If $A$ had an inverse, then $b = A^{-1}Ab = A^{-1}0 = 0$, which is false.",
          "So $A$ has no inverse: it is singular. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Suppose $A$ had an inverse. Then $B = IB = (A^{-1}A)B = A^{-1}(AB) = A^{-1}0 = 0$, contradicting $B \\ne 0$. So $A$ is singular.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "B ≠ 0, so some column b of B is non-zero.",
              "That column of AB is Ab, and AB = 0, so Ab = 0.",
              "A matrix that sends a non-zero vector to 0 has no inverse, so A is singular.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by contradiction",
            answer: [
              "Suppose A is invertible.",
              "Then B = A⁻¹AB = A⁻¹0 = 0.",
              "But B ≠ 0, so A cannot be invertible: it is singular.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "cancels A",
            answer: ["AB = 0 = A0.", "Cancelling A gives B = 0.", "That is false, so A is singular."].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "assumes B is invertible",
            answer: [
              "B ≠ 0, so B has an inverse.",
              "Then A = (AB)B⁻¹ = 0B⁻¹ = 0.",
              "The zero matrix is singular, so A is singular.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "B is not the zero matrix, so something in it is not 0. Which vector could A send to 0?",
          "Column j of AB is A times column j of B.",
        ],
      },
    ),
  }),
];
