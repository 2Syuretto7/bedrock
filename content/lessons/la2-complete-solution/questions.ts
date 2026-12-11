import "server-only";
import { F, py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for the reduced row echelon form and the complete solution, each served as written. */
export const questions = [
  // The reduced row echelon form.
  written({
    id: "rr-invertible",
    concept: "la2.rref",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cs-rref",
    prompt:
      "$R$ is the reduced row echelon form of $\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$. What is its entry in row 1, column 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["2", "-2", "1"],
    explanation:
      "The matrix is invertible, with determinant −2, so it has two pivots and its reduced form is the identity. Every entry off the diagonal is 0.",
    hints: ["Is the matrix invertible?", "What is the reduced form of an invertible matrix?"],
    check: py("rref([[1, 2], [3, 4]])[0][0][1]"),
  }),
  written({
    id: "rr-pivot-count",
    concept: "la2.rref",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cs-rref",
    prompt:
      "How many pivot columns does the reduced row echelon form of $\\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\\\ 1 & 1 & 1 \\end{pmatrix}$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "Row 2 is twice row 1, so elimination makes it zero; row 3 is not a multiple of row 1 and keeps a pivot. Two pivots, in columns 1 and 2.",
    hints: ["Look for a row that is a multiple of another.", "The number of pivots is the rank."],
    check: py("len(rref([[1, 2, 3], [2, 4, 6], [1, 1, 1]])[1])"),
  }),
  written({
    id: "rr-read-special",
    concept: "la2.rref",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cs-rref",
    prompt:
      "$R = \\begin{pmatrix} 1 & 0 & 3 & -1 \\\\ 0 & 1 & -2 & 4 \\end{pmatrix}$ is in reduced row echelon form. Its special solution with $x_3 = 1$ and $x_4 = 0$ has which first entry?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-2", "1"],
    explanation:
      "Row 1 reads x₁ + 3x₃ − x₄ = 0. With x₃ = 1 and x₄ = 0 that gives x₁ = −3: the entry of R with its sign changed.",
    hints: ["Row 1 is an equation for x₁.", "Put x₃ = 1 and x₄ = 0 into it."],
    check: py("null([[1, 0, 3, -1], [0, 1, -2, 4]])[0][0]"),
  }),
  written({
    id: "rr-two-rows",
    concept: "la2.rref",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cs-rref",
    prompt:
      "What is the entry in row 1, column 3 of the reduced row echelon form of $\\begin{pmatrix} 1 & 1 & 2 \\\\ 1 & 2 & 5 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["2", "3", "1"],
    explanation:
      "Subtracting row 1 from row 2 leaves (0, 1, 3). Subtracting that from row 1 clears the entry above the second pivot: (1, 0, −1).",
    hints: ["Eliminate below the first pivot, then above the second.", "Row 1 minus the new row 2."],
    check: py("rref([[1, 1, 2], [1, 2, 5]])[0][0][2]"),
  }),
  written({
    id: "rr-fraction",
    concept: "la2.rref",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cs-rref",
    prompt:
      "What is the entry in row 1, column 3 of the reduced row echelon form of $\\begin{pmatrix} 2 & 1 & 1 \\\\ 4 & 4 & 3 \\end{pmatrix}$? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    explanation:
      "Row 2 minus twice row 1 is (0, 2, 1), which halves to (0, 1, 1/2). Row 1 minus that is (2, 0, 1/2), which halves to (1, 0, 1/4).",
    hints: ["Eliminate below the first pivot, then divide row 2 by its pivot.", "Clear above the second pivot, then divide row 1 by its pivot."],
    check: `${F}(1, 4)`,
  }),
  written({
    id: "rr-weights",
    concept: "la2.rref",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cs-rref",
    prompt:
      "$A$ is $3 \\times 4$. Its first three columns are independent, and its fourth column is 3 times the first minus 2 times the second. What is the entry in row 2, column 4 of its reduced row echelon form?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "The first three columns give pivots, so the reduced form starts with the 3 by 3 identity. Row operations keep every relation among the columns, so column 4 of R is 3 times its column 1 minus 2 times its column 2: (3, −2, 0).",
    hints: ["Row operations keep every relation among the columns.", "What are columns 1, 2 and 3 of R?"],
    check: py("rref([[1, 1, 0, 1], [0, 1, 1, -2], [1, 0, 1, 3]])[0][1][3]"),
  }),
  written({
    id: "rr-null-member",
    concept: "la2.rref",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "cs-rref",
    prompt:
      "The reduced row echelon form of $A$ is $\\begin{pmatrix} 1 & 3 & 0 & -1 \\\\ 0 & 0 & 1 & 2 \\end{pmatrix}$. For which number $c$ is $(c, 2, -4, 2)$ in the null space of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    explanation:
      "A and R have the same null space. Row 2 holds: −4 + 2 × 2 = 0. Row 1 needs c + 3 × 2 − 2 = 0, so c = −4.",
    hints: ["A and its reduced form have the same null space.", "Use row 1 to find the first entry."],
    check: "-3 * 2 + 2",
  }),
  written({
    id: "rr-inverse",
    concept: "la2.rref",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cs-rref",
    prompt:
      "Gauss–Jordan reduces $[\\,A \\mid I\\,]$ to $[\\,I \\mid B\\,]$ for $A = \\begin{pmatrix} 1 & 1 & 0 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & 1 \\end{pmatrix}$. What is the entry of $B$ in row 1, column 3?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "B is the inverse of A. Clearing upwards, row 2 minus row 3 is (0, 1, 0 | 0, 1, −1), and row 1 minus that is (1, 0, 0 | 1, −1, 1). The entry is 1.",
    hints: ["The row operations that turn A into I turn I into the inverse of A.", "Clear the entries above the pivots, from the bottom up."],
    check: py("inv([[1, 1, 0], [0, 1, 1], [0, 0, 1]])[0][2]"),
  }),
  written({
    id: "rr-write",
    concept: "la2.rref",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cs-rref",
    prompt:
      "Matrices are lists of rows. Define `rref(a)`: return the reduced row echelon form of `a` as a new list of rows of exact `Fraction`s, leaving `a` unchanged. Work down the columns; in each, find a row at or below the next pivot row with a nonzero entry, swap it up, divide it by that entry, and clear the column in every other row. Then print `[[str(x) for x in row] for row in rref([[1, 2, 1, 1], [2, 4, 0, 6]])]`.",
    question: {
      kind: "code",
      fileName: "rref.py",
      starterCode: `from fractions import Fraction


def rref(a):
    return [[Fraction(x) for x in row] for row in a]
`,
      tests: `def test_identity():
    expect_equal(rref([[2, 0], [0, 4]]), [[1, 0], [0, 1]])


def test_swap():
    expect_equal(rref([[0, 1], [3, 0]]), [[1, 0], [0, 1]])


def test_fractions():
    expect_equal(rref([[2, 1, 1], [4, 4, 3]]), [[1, 0, Fraction(1, 4)], [0, 1, Fraction(1, 2)]])


def test_zero_row():
    expect_equal(rref([[1, 2], [2, 4], [0, 0]]), [[1, 2], [0, 0], [0, 0]])


def test_unchanged():
    a = [[2, 4], [1, 3]]
    rref(a)
    expect_equal(a, [[2, 4], [1, 3]])


def test_program():
    expect_equal(output(), "[['1', '2', '0', '3'], ['0', '0', '1', '-2']]\\n")
`,
    },
    solution: `from fractions import Fraction


def rref(a):
    m = [[Fraction(x) for x in row] for row in a]
    r = 0
    for c in range(len(m[0])):
        p = next((i for i in range(r, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[r], m[p] = m[p], m[r]
        m[r] = [x / m[r][c] for x in m[r]]
        for i in range(len(m)):
            if i != r:
                m[i] = [x - m[i][c] * y for x, y in zip(m[i], m[r])]
        r += 1
        if r == len(m):
            break
    return m


print([[str(x) for x in row] for row in rref([[1, 2, 1, 1], [2, 4, 0, 6]])])
`,
    hints: [
      "Keep a count of pivot rows found so far; the next pivot goes in that row.",
      "After dividing the pivot row by its pivot, subtract the right multiple of it from every other row, above and below.",
    ],
  }),
  // The complete solution.
  written({
    id: "cs-zero-row",
    concept: "la2.complete-solution",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cs-complete",
    prompt:
      "Elimination takes $[\\,A \\mid b\\,]$ to $\\left(\\begin{array}{ccc|c} 1 & 2 & 0 & 3 \\\\ 0 & 0 & 1 & 4 \\\\ 0 & 0 & 0 & k - 5 \\end{array}\\right)$. For which number $k$ does $Ax = b$ have a solution?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["0", "-5", "4"],
    explanation: "The last row says 0 = k − 5, which holds only when k = 5. The other rows can always be solved.",
    hints: ["What equation does the last row stand for?", "Its left side is 0."],
    check: "5",
  }),
  written({
    id: "cs-particular",
    concept: "la2.complete-solution",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cs-complete",
    prompt:
      "$[\\,R \\mid d\\,] = \\left(\\begin{array}{cccc|c} 1 & -2 & 0 & 3 & 4 \\\\ 0 & 0 & 1 & -1 & 2 \\end{array}\\right)$. What is the first entry of the particular solution, with every free variable 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["-2", "2", "0"],
    explanation: "The free variables are x₂ and x₄. Setting them to 0, row 1 says x₁ = 4 and row 2 says x₃ = 2.",
    hints: ["Which variables are free?", "Set them to 0 and read each pivot row."],
    check: py("rref([[1, -2, 0, 3, 4], [0, 0, 1, -1, 2]])[0][0][4]"),
  }),
  written({
    id: "cs-square",
    concept: "la2.complete-solution",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cs-complete",
    prompt: "$A$ is $4 \\times 4$ with rank 4. How many solutions does $Ax = b$ have, whatever $b$ is?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "4", "2"],
    explanation:
      "Full rank with m = n = 4: no zero rows, so a solution always exists, and no free variables, so it is the only one, x = A⁻¹b.",
    hints: ["Are there zero rows? Are there free variables?", "A square matrix of full rank is invertible."],
    check: "1",
  }),
  written({
    id: "cs-shift-dimension",
    concept: "la2.complete-solution",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cs-complete",
    prompt:
      "$A$ is $4 \\times 7$ with rank 4. The solutions of $Ax = b$ are a copy of a subspace, shifted. What is the dimension of that subspace?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "7", "0"],
    explanation:
      "The solutions are x_p plus the null space, whose dimension is n − r = 7 − 4 = 3. Full row rank means a solution exists for every b.",
    hints: ["The solutions are a particular solution plus the null space.", "Rank–nullity gives the dimension of the null space."],
    check: "7 - 4",
  }),
  written({
    id: "cs-condition",
    concept: "la2.complete-solution",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "cs-complete",
    prompt:
      "For which number $k$ does $\\begin{pmatrix} 1 & 1 \\\\ 1 & 2 \\\\ 2 & 3 \\end{pmatrix} x = (2, 5, k)$ have a solution?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "Row 3 of A is row 1 plus row 2, so elimination ends with the zero row 0 = b₃ − b₁ − b₂. A solution exists exactly when k = 2 + 5 = 7, and then x = (−1, 3).",
    hints: ["Find a combination of the rows of A that gives the zero row.", "The same combination of the entries of b must be 0."],
    check: py("next(k for k in range(-50, 51) if rank([[1, 1, 2], [1, 2, 5], [2, 3, k]]) == 2)"),
  }),
  written({
    id: "cs-particular-entry",
    concept: "la2.complete-solution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cs-complete",
    prompt:
      "$A = \\begin{pmatrix} 1 & 1 & 2 & 3 \\\\ 2 & 2 & 5 & 7 \\end{pmatrix}$ and $b = (4, 9)$. What is the first entry of the particular solution of $Ax = b$ with every free variable 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Row 2 minus twice row 1 is (0, 0, 1, 1 | 1), and row 1 minus twice that is (1, 1, 0, 1 | 2). The pivots are in columns 1 and 3, so x₂ and x₄ are free; setting them to 0 gives x₁ = 2 and x₃ = 1.",
    hints: ["Reduce the augmented matrix [A | b].", "Find the free variables, set them to 0, and read the pivot rows."],
    check: py("rref([[1, 1, 2, 3, 4], [2, 2, 5, 7, 9]])[0][0][4]"),
  }),
  written({
    id: "cs-another",
    concept: "la2.complete-solution",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "cs-complete",
    prompt:
      "$x = (1, 2, 3)$ solves $Ax = b$, and the null space of $A$ is the line through $(1, -1, 0)$. For which number $c$ is $(c, 5, 3)$ also a solution?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "Every solution is (1, 2, 3) + t(1, −1, 0) = (1 + t, 2 − t, 3). The second entry is 5 when t = −3, so c = 1 − 3 = −2.",
    hints: ["Write every solution as the particular one plus a multiple of (1, −1, 0).", "Match the second entry."],
    check: "1 + (5 - 2) * -1",
  }),
  written({
    id: "cs-rank-from-solution",
    concept: "la2.complete-solution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cs-complete",
    prompt:
      "$A$ is $3 \\times 4$, and every solution of $Ax = b$ is $(1, 0, 2, 0) + s(-1, 1, 0, 0) + t(3, 0, -1, 1)$ for some numbers $s$ and $t$. What is the rank of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The two vectors multiplying s and t are independent and span the null space, so it has dimension 2. Rank–nullity gives r = 4 − 2 = 2.",
    hints: ["The part that s and t can move is the null space.", "Rank plus nullity is the number of columns."],
    check: "4 - 2",
  }),
  written({
    id: "cs-prove",
    concept: "la2.complete-solution",
    mode: "reasoning",
    difficulty: 1,
    slot: "cs-prove",
    ...proof(
      "Prove that if $Ax = b$ has two different solutions $x_1$ and $x_2$, then it has infinitely many.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Works from what a solution is, Ax = b, and what the null space is, the n with An = 0, and uses the linearity of multiplication by A.",
            concepts: ["la2.column-null-space", "la.matrix-algebra"],
          },
          {
            criterion: "strategy",
            guide:
              "Takes the difference n = x₁ − x₂, shows An = 0 with n ≠ 0, and adds multiples of it to a solution. Score 1 for adding solutions together, or treating the solutions as a subspace, without this.",
            concepts: ["la2.complete-solution"],
          },
          {
            criterion: "justified",
            guide:
              "Shows A(x₁ + tn) = Ax₁ + tAn = b + 0 = b for every number t, step by step.",
            concepts: ["la2.complete-solution", "la2.subspaces"],
          },
          {
            criterion: "conclusion",
            guide:
              "Shows that different t give different solutions, since (s − t)n ≠ 0 when s ≠ t and n ≠ 0, and concludes there are infinitely many. Score 1 when the solutions are listed without showing they differ.",
          },
        ],
        solution: [
          "Let $n = x_1 - x_2$. Then $An = Ax_1 - Ax_2 = b - b = 0$, and $n \\ne 0$ because $x_1 \\ne x_2$.",
          "For each number $t$, $A(x_1 + tn) = Ax_1 + tAn = b + 0 = b$, so $x_1 + tn$ is a solution.",
          "If $s \\ne t$, then $(x_1 + sn) - (x_1 + tn) = (s - t)n$, which is not 0, so different numbers give different solutions.",
          "There are infinitely many numbers $t$, so $Ax = b$ has infinitely many solutions. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Put n = x1 − x2. An = b − b = 0 and n ≠ 0 since the solutions differ.",
              "For any t, A(x1 + tn) = Ax1 + tAn = b, so x1 + tn solves it.",
              "For s ≠ t the two vectors differ by (s − t)n ≠ 0, so they are different.",
              "Infinitely many t give infinitely many solutions.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the complete solution",
            answer: [
              "Every solution is x1 plus a vector of N(A), and x2 − x1 is a nonzero vector of N(A), since A(x2 − x1) = b − b = 0.",
              "N(A) is a subspace, so it holds every multiple t(x2 − x1), and these are different for different t because x2 − x1 ≠ 0.",
              "So x1 + t(x2 − x1) is a different solution for each of the infinitely many t.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "adds the solutions",
            answer: [
              "x1 + x2 is a solution, and so is x1 + x2 + x1, and so on.",
              "Each is new, so there are infinitely many solutions.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
          {
            label: "a subspace by assumption",
            answer: [
              "x1 − x2 is a solution of Ax = b, so 2(x1 − x2), 3(x1 − x2) and so on are solutions too.",
              "These are all different, so there are infinitely many.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: ["What does A do to x₁ − x₂?", "Add multiples of that vector to x₁."],
      },
    ),
  }),
];
