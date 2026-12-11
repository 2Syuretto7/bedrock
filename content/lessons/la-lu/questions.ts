import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for LU and the transpose, each served as written. */
export const questions = [
  // LU.
  written({
    id: "lu-multiplier",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-factor",
    prompt:
      "Elimination with no row swaps factors $A = \\begin{pmatrix} 3 & 1 \\\\ 6 & 5 \\end{pmatrix}$ as $A = LU$. What is the entry in row 2, column 1 of $L$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["6", "-2", "3"],
    explanation:
      "Clearing the 6 below the pivot 3 takes 2 times row 1 from row 2, and that multiplier, 2, is what L keeps in row 2, column 1. L holds it with a plus sign: A = LU adds the row back.",
    hints: ["Which multiple of row 1 clears the 6?", "L records the multiplier itself."],
    check: "6 / 3",
  }),
  written({
    id: "lu-pivot",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-factor",
    prompt:
      "Elimination with no row swaps factors $A = \\begin{pmatrix} 3 & 1 \\\\ 6 & 5 \\end{pmatrix}$ as $A = LU$. What is the entry in row 2, column 2 of $U$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "-1", "7"],
    explanation:
      "Row 2 minus 2 times row 1 is (6 − 6, 5 − 2) = (0, 3), and that is row 2 of U. So U has rows (3, 1) and (0, 3), and det A = 3 × 3 = 9.",
    hints: ["Do the one elimination step.", "U is what is left."],
    check: "5 - (6 / 3) * 1",
  }),
  written({
    id: "lu-det",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-solve",
    prompt:
      "$A = LU$ with $L = \\begin{pmatrix} 1 & 0 & 0 \\\\ 5 & 1 & 0 \\\\ -2 & 7 & 1 \\end{pmatrix}$ and $U = \\begin{pmatrix} 3 & 1 & 4 \\\\ 0 & -2 & 5 \\\\ 0 & 0 & 2 \\end{pmatrix}$. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -12 },
    wrong: ["12", "3", "-84"],
    explanation:
      "det A = det L × det U. L's diagonal is all 1s, so det L = 1, and det U is the product of its pivots: 3 × (−2) × 2 = −12.",
    hints: [
      "The determinant of a product is the product of the determinants.",
      "A triangular matrix's determinant is its diagonal multiplied.",
    ],
    check: "1 * 1 * 1 * 3 * (-2) * 2",
  }),
  written({
    id: "lu-forward",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-solve",
    prompt:
      "$L = \\begin{pmatrix} 1 & 0 \\\\ 3 & 1 \\end{pmatrix}$ and $b = (2, 11)$. What is the second entry of the $y$ that solves $Ly = b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["11", "17", "3"],
    explanation:
      "From the top down: y₁ = 2, and then 3y₁ + y₂ = 11 gives y₂ = 11 − 6 = 5. No division is needed, as L has 1s on its diagonal.",
    hints: ["The first equation gives y₁ at once.", "Put it into the second."],
    check: "11 - 3 * 2",
  }),
  written({
    id: "lu-cost",
    concept: "la.lu",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lu-solve",
    prompt:
      "Once $A = LU$ is known, a new right-hand side takes about $n^2$ multiplications. About how many is that for $n = 300$?",
    question: { kind: "number" },
    key: { kind: "number", value: 90000 },
    wrong: ["9000000", "27000000", "600"],
    explanation:
      "300² = 90,000: about 45,000 for Ly = b and as many for Ux = y. Eliminating afresh would cost about 300³/3, which is 9,000,000.",
    hints: ["Square 300."],
    check: "300 ** 2",
  }),
  written({
    id: "lu-solve",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "lu-solve",
    prompt:
      "$A = LU$ with $L = \\begin{pmatrix} 1 & 0 & 0 \\\\ 1 & 1 & 0 \\\\ 2 & -1 & 1 \\end{pmatrix}$ and $U = \\begin{pmatrix} 1 & 2 & 1 \\\\ 0 & 1 & 3 \\\\ 0 & 0 & -1 \\end{pmatrix}$. Solve $Ax = (3, 9, -2)$. What is the first entry of $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Ly = b from the top: y = (3, 9 − 3, −2 − 6 + 6) = (3, 6, −2). Then Ux = y from the bottom: x₃ = 2, x₂ = 6 − 6 = 0, and x₁ = 3 − 0 − 2 = 1.",
    hints: ["Solve Ly = b first, from the top down.", "Then Ux = y, from the bottom up."],
    check: `(lambda a: next(x for x in range(-9, 10) for y in range(-9, 10) for z in range(-9, 10) if [sum(r[k] * v for k, v in enumerate((x, y, z))) for r in a] == [3, 9, -2]))(${MUL("[[1, 0, 0], [1, 1, 0], [2, -1, 1]]", "[[1, 2, 1], [0, 1, 3], [0, 0, -1]]")})`,
  }),
  written({
    id: "lu-find-k",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lu-factor",
    prompt:
      "$A = LU$ with $L = \\begin{pmatrix} 1 & 0 \\\\ k & 1 \\end{pmatrix}$ and $U = \\begin{pmatrix} 2 & 3 \\\\ 0 & 1 \\end{pmatrix}$, and the second row of $A$ is $(-4, -5)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "Row 2 of LU is k times row 1 of U plus row 2 of U: (2k, 3k + 1). That is (−4, −5) when k = −2, and both entries agree.",
    hints: ["Row 2 of LU is a combination of the rows of U.", "Which combination?"],
    check: "next(k for k in range(-9, 10) if 2 * k == -4 and 3 * k + 1 == -5)",
  }),
  written({
    id: "lu-swap",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "lu-solve",
    prompt:
      "$A = \\begin{pmatrix} 0 & 1 & 2 \\\\ 1 & 1 & 1 \\\\ 2 & 3 & 5 \\end{pmatrix}$ needs its first two rows swapped before elimination, so $PA = LU$. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "After the swap, row 3 minus 2 × row 1 is (0, 1, 3), and then minus the new row 2, (0, 1, 2), it is (0, 0, 1). So U's pivots are 1, 1 and 1, det(PA) = 1, and the one swap changes the sign: det A = −1.",
    hints: ["Swap, then eliminate as usual and read the pivots.", "What does a swap do to the determinant?"],
    check:
      "(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))([[0, 1, 2], [1, 1, 1], [2, 3, 5]])",
  }),
  written({
    id: "lu-break-even",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lu-solve",
    prompt:
      "Factoring an $n \\times n$ matrix as $LU$ takes about $\\frac{n^3}{3}$ multiplications, and each solve with $L$ and $U$ about $n^2$. For $n = 600$, how many right-hand sides cost as much, all told, as the one factoring?",
    question: { kind: "number" },
    key: { kind: "number", value: 200 },
    explanation:
      "The factoring costs n³/3 and each solve n², so it is worth (n³/3)/n² = n/3 solves: 200 for n = 600. That is why the factoring is the part to do only once.",
    hints: ["Divide the cost of factoring by the cost of one solve.", "Simplify before putting in 600."],
    check: "600 ** 3 / 3 / 600 ** 2",
  }),
  written({
    id: "lu-write",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 1,
    slot: "lu-factor",
    prompt:
      "Define `lu(a)` that factors a square matrix, given as a list of rows, as `(L, U)` by elimination with no row swaps, in exact `Fraction`s: `U` is what elimination leaves, and `L` has 1s on its diagonal and each multiplier in the place of the entry it cleared. Raise `ValueError` when a pivot place holds 0. Then print `[[str(v) for v in row] for row in lu([[2, 4, -2], [1, 4, 3], [-2, -2, 7]])[0]]`.",
    question: {
      kind: "code",
      fileName: "factor.py",
      starterCode: `from fractions import Fraction


def lu(a):
    return a, a
`,
      tests: `from fractions import Fraction


def matmul(a, b):
    return [[sum(x * y for x, y in zip(row, col)) for col in zip(*b)] for row in a]


def test_whole():
    l, u = lu([[2, 1, 1], [4, 3, 3], [8, 7, 9]])
    expect_equal(l, [[1, 0, 0], [2, 1, 0], [4, 3, 1]])
    expect_equal(u, [[2, 1, 1], [0, 1, 1], [0, 0, 2]])


def test_product():
    a = [[4, 3], [6, 3]]
    l, u = lu(a)
    expect_equal(l, [[1, 0], [Fraction(3, 2), 1]])
    expect_equal(matmul(l, u), a)


def test_zero_pivot():
    with expect_raises(ValueError):
        lu([[0, 1], [1, 0]])
    with expect_raises(ValueError):
        lu([[1, 2, 3], [2, 4, 5], [1, 1, 1]])


def test_program():
    expect_equal(output(), "[['1', '0', '0'], ['1/2', '1', '0'], ['-1', '1', '1']]\\n")
`,
    },
    solution: `from fractions import Fraction


def lu(a):
    n = len(a)
    upper = [[Fraction(v) for v in row] for row in a]
    lower = [[Fraction(1 if i == j else 0) for j in range(n)] for i in range(n)]
    for col in range(n):
        if upper[col][col] == 0:
            raise ValueError("a zero pivot needs a row swap")
        for r in range(col + 1, n):
            lower[r][col] = upper[r][col] / upper[col][col]
            upper[r] = [p - lower[r][col] * q for p, q in zip(upper[r], upper[col])]
    return lower, upper


print([[str(v) for v in row] for row in lu([[2, 4, -2], [1, 4, 3], [-2, -2, 7]])[0]])
`,
    hints: [
      "Start U as a copy of a in Fractions, and L as the identity.",
      "Each time you clear an entry, write its multiplier into L in the same place.",
    ],
  }),

  // The transpose.
  written({
    id: "tr-entry",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tr-rules",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\end{pmatrix}$. What is the entry in row 3, column 2 of $A^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "3", "4"],
    explanation:
      "(Aᵀ)₃₂ = a₂₃, the entry in row 2, column 3 of A, which is 6. Aᵀ is 3 by 2, with rows (1, 4), (2, 5) and (3, 6).",
    hints: ["Rows of Aᵀ are columns of A.", "Swap the row and column numbers."],
    check: "[[1, 2, 3], [4, 5, 6]][1][2]",
  }),
  written({
    id: "tr-shape",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tr-symmetric",
    prompt: "$A$ is a $3 \\times 5$ matrix. How many rows has $A^\\mathsf{T} A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "15", "25"],
    explanation:
      "Aᵀ is 5 by 3, and a 5 by 3 matrix times a 3 by 5 one is 5 by 5: one row and one column for each column of A.",
    hints: ["What size is Aᵀ?", "The outer sizes of a product survive."],
    check: "5",
  }),
  written({
    id: "tr-dot",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tr-rules",
    prompt: "$x = (2, -1, 4)$ and $y = (1, 3, 2)$, as columns. What is $x^\\mathsf{T} y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["13", "-7", "5"],
    explanation: "xᵀy is a row times a column, which is the dot product: 2 × 1 + (−1) × 3 + 4 × 2 = 2 − 3 + 8 = 7.",
    hints: ["A row times a column is a single number.", "It is the dot product."],
    check: "2 * 1 + (-1) * 3 + 4 * 2",
  }),
  written({
    id: "tr-symmetric",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tr-symmetric",
    prompt:
      "For which number $k$ is $\\begin{pmatrix} 1 & k & 2 \\\\ 4 & 0 & 3 \\\\ 2 & 3 & 5 \\end{pmatrix}$ symmetric?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "3", "0"],
    explanation:
      "Symmetric means each entry equals its mirror image across the diagonal: a₁₂ must equal a₂₁, which is 4. The other pairs, 2 and 2, and 3 and 3, already match.",
    hints: ["Which entry is k's mirror image across the diagonal?"],
    check: "[[1, 0, 2], [4, 0, 3], [2, 3, 5]][1][0]",
  }),
  written({
    id: "tr-det",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "tr-symmetric",
    prompt: "$\\det A = -3$. What is $\\det A^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "9", "0"],
    explanation: "The transpose has the same determinant: det Aᵀ = det A = −3. For a 2 by 2 matrix both are ad − bc.",
    hints: ["Try it on a 2 by 2 matrix."],
    check: "-3",
  }),
  written({
    id: "tr-gram",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "tr-symmetric",
    prompt:
      "$A = \\begin{pmatrix} 1 & -1 \\\\ 2 & 0 \\\\ 2 & 3 \\end{pmatrix}$. What is the entry in row 1, column 2 of $A^\\mathsf{T} A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Entry (1, 2) of AᵀA is column 1 of A dotted with column 2: (1, 2, 2) · (−1, 0, 3) = −1 + 0 + 6 = 5. The diagonal holds the squared lengths, 9 and 10.",
    hints: ["Row 1 of Aᵀ is column 1 of A.", "Dot the two columns of A."],
    check: `${MUL("[[1, 2, 2], [-1, 0, 3]]", "[[1, -1], [2, 0], [2, 3]]")}[0][1]`,
  }),
  written({
    id: "tr-product",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "tr-rules",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 2 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $(AB)^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "(AB)ᵀ = BᵀAᵀ, and its entry (1, 2) is entry (2, 1) of AB: row 2 of A dotted with column 1 of B, 3 × 0 + 4 × 2 = 8. Taking AᵀBᵀ instead gives 5.",
    hints: ["Entry (1, 2) of a transpose is entry (2, 1) of the matrix.", "Or use (AB)ᵀ = BᵀAᵀ."],
    check: `${MUL("[[1, 2], [3, 4]]", "[[0, 1], [2, 1]]")}[1][0]`,
  }),
  written({
    id: "tr-across",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "tr-rules",
    prompt:
      "$A = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$ and $y = (4, -1)$. There is one vector $z$ with $(Ax) \\cdot y = x \\cdot z$ for every $x$. What is its first entry?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "(Ax) · y = x · (Aᵀy), so z = Aᵀy. Aᵀ has rows (2, 0) and (1, 3), so z = (8, 4 − 3) = (8, 1).",
    hints: ["Move A across the dot product.", "It crosses as its transpose."],
    check: "2 * 4 + 0 * (-1)",
  }),
  written({
    id: "tr-lengths",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "tr-symmetric",
    prompt:
      "The three columns of a matrix $A$ have lengths 2, 3 and 6. What is the sum of the diagonal entries of $A^\\mathsf{T} A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    explanation: "Each diagonal entry of AᵀA is a column dotted with itself, its squared length: 4 + 9 + 36 = 49.",
    hints: ["What is entry (i, i) of AᵀA?", "A vector dotted with itself is its length squared."],
    check: "2 ** 2 + 3 ** 2 + 6 ** 2",
  }),
  written({
    id: "tr-write",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "tr-symmetric",
    prompt:
      "Matrices are lists of rows. Define `transpose(a)`, as a list of lists, `is_symmetric(a)`, and `gram(a)`, the matrix Aᵀ times A, whose entry (i, j) is column i of `a` dotted with column j. Then print `gram([[1, 2], [0, 1], [1, 0]])` and `is_symmetric(gram([[1, 2], [0, 1], [1, 0]]))` on one line.",
    question: {
      kind: "code",
      fileName: "gram.py",
      starterCode: `def transpose(a):
    return a


def is_symmetric(a):
    return False


def gram(a):
    return a
`,
      tests: `def test_transpose():
    expect_equal(transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])
    expect_equal(transpose([[7]]), [[7]])
    expect_equal(transpose([[1], [2]]), [[1, 2]])


def test_symmetric():
    expect_equal(is_symmetric([[1, 4], [4, 0]]), True)
    expect_equal(is_symmetric([[1, 4], [3, 0]]), False)
    expect_equal(is_symmetric([[1, 2, 3], [4, 5, 6]]), False)


def test_gram():
    expect_equal(gram([[1, -1], [2, 0], [2, 3]]), [[9, 5], [5, 10]])
    expect_equal(gram([[3, 4]]), [[9, 12], [12, 16]])


def test_program():
    expect_equal(output(), "[[2, 2], [2, 5]] True\\n")
`,
    },
    solution: `def transpose(a):
    return [list(column) for column in zip(*a)]


def is_symmetric(a):
    return len(a) == len(a[0]) and transpose(a) == a


def gram(a):
    columns = transpose(a)
    return [[sum(x * y for x, y in zip(c, d)) for d in columns] for c in columns]


print(gram([[1, 2], [0, 1], [1, 0]]), is_symmetric(gram([[1, 2], [0, 1], [1, 0]])))
`,
    hints: [
      "zip(*a) gives the columns of a as tuples; turn each into a list.",
      "A matrix is symmetric when it is square and equal to its transpose.",
    ],
  }),
  written({
    id: "tr-prove",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Prove that if $A$ is symmetric and invertible, then $A^{-1}$ is symmetric. You may use $(AB)^\\mathsf{T} = B^\\mathsf{T} A^\\mathsf{T}$ and $I^\\mathsf{T} = I$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows that (A⁻¹)ᵀ is an inverse of Aᵀ, by transposing AA⁻¹ = I or A⁻¹A = I, and then uses Aᵀ = A and that a matrix has only one inverse to get (A⁻¹)ᵀ = A⁻¹.",
            concepts: ["la.transpose", "la.inverse"],
          },
          {
            criterion: "justified",
            guide:
              "Each step is right and says why: (A⁻¹)ᵀAᵀ = (AA⁻¹)ᵀ = Iᵀ = I by the rule for transposing a product; Aᵀ = A as A is symmetric; so (A⁻¹)ᵀA = I, and multiplying on the right by A⁻¹ gives (A⁻¹)ᵀ = A⁻¹. Score 1 when the product rule is used in the wrong order.",
            concepts: ["la.transpose"],
          },
          {
            criterion: "definitions",
            guide: "Uses symmetric as Aᵀ = A and the inverse as AA⁻¹ = A⁻¹A = I, exactly.",
            concepts: ["la.transpose", "la.inverse"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes (A⁻¹)ᵀ = A⁻¹, which is what A⁻¹ being symmetric means.",
          },
        ],
        solution: [
          "Since $AA^{-1} = I$, transposing both sides gives $(AA^{-1})^\\mathsf{T} = I^\\mathsf{T} = I$.",
          "By the rule for the transpose of a product, $(AA^{-1})^\\mathsf{T} = (A^{-1})^\\mathsf{T} A^\\mathsf{T}$, so $(A^{-1})^\\mathsf{T} A^\\mathsf{T} = I$.",
          "$A$ is symmetric, so $A^\\mathsf{T} = A$, and $(A^{-1})^\\mathsf{T} A = I$.",
          "Multiplying on the right by $A^{-1}$: $(A^{-1})^\\mathsf{T} = (A^{-1})^\\mathsf{T} AA^{-1} = IA^{-1} = A^{-1}$.",
          "So $(A^{-1})^\\mathsf{T} = A^{-1}$: $A^{-1}$ is symmetric. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Transpose AA⁻¹ = I: (A⁻¹)ᵀAᵀ = Iᵀ = I.",
              "A is symmetric, so Aᵀ = A and (A⁻¹)ᵀA = I.",
              "Multiply on the right by A⁻¹: (A⁻¹)ᵀ = A⁻¹.",
              "So A⁻¹ is symmetric.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "product transposed in the same order",
            answer: [
              "Transpose AA⁻¹ = I: Aᵀ(A⁻¹)ᵀ = I.",
              "Since Aᵀ = A, A(A⁻¹)ᵀ = I, so (A⁻¹)ᵀ = A⁻¹.",
              "So A⁻¹ is symmetric.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "assumes the inverse is symmetric",
            answer: [
              "A⁻¹ is symmetric, so (A⁻¹)ᵀ = A⁻¹.",
              "Then (A⁻¹)ᵀA = A⁻¹A = I, which agrees with A being invertible.",
              "So the inverse of a symmetric matrix is symmetric.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "checked on one matrix",
            answer: [
              "Take A with rows (2, 1) and (1, 1). It is symmetric.",
              "Its inverse has rows (1, −1) and (−1, 2), which is symmetric too.",
              "So the inverse of a symmetric matrix is symmetric.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: ["Transpose both sides of AA⁻¹ = I.", "Then use Aᵀ = A, and that a matrix has only one inverse."],
      },
    ),
  }),
];
