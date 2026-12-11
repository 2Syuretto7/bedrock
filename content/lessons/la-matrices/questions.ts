import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const mul = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for Matrices and their products, each served as written. */
export const questions = [
  // A matrix acting on a vector.
  written({
    id: "mx-entry",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mx-act",
    prompt:
      "$A = \\begin{pmatrix} 2 & -1 & 0 \\\\ 1 & 3 & 4 \\end{pmatrix}$ and $x = (3, 1, -2)$. What is the second entry of $Ax$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["5", "14", "2"],
    explanation:
      "Entry 2 of Ax is row 2 of A dotted with x: 1 × 3 + 3 × 1 + 4 × (−2) = 3 + 3 − 8 = −2. Row 1 would give the first entry, 5.",
    hints: ["Which row of A gives the second entry?", "Dot that row with x."],
    check: "1 * 3 + 3 * 1 + 4 * (-2)",
  }),
  written({
    id: "mx-size",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mx-act",
    prompt: "$A$ is a $4 \\times 3$ matrix. How many entries must $x$ have for $Ax$ to make sense?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "12", "7"],
    explanation:
      "Each entry of Ax is a row of A dotted with x, and each row of a 4 by 3 matrix has 3 entries, so x needs 3. The answer Ax has 4 entries, one for each row.",
    hints: ["4 by 3 means 4 rows and 3 columns.", "x is dotted with each row."],
    check: "3",
  }),
  written({
    id: "mx-column",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mx-act",
    prompt:
      "$A = \\begin{pmatrix} 1 & 4 & 7 \\\\ 2 & 5 & 8 \\\\ 3 & 6 & 9 \\end{pmatrix}$. What is the third entry of $A \\begin{pmatrix} 0 \\\\ 1 \\\\ 0 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["8", "3", "15"],
    explanation:
      "A times the second unit vector is A's second column, (4, 5, 6), whose third entry is 6. Taking the second row instead gives 8.",
    hints: ["Which combination of the columns is this?", "Only one column survives."],
    check: "[[1, 4, 7], [2, 5, 8], [3, 6, 9]][2][1]",
  }),
  written({
    id: "mx-linear",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mx-linear",
    prompt: "$Au = (1, 2)$ and $Av = (3, -1)$. What is the second entry of $A(2u - v)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "-1", "4"],
    explanation:
      "A matrix is linear, so A(2u − v) = 2Au − Av = 2(1, 2) − (3, −1) = (−1, 5). Its second entry is 4 − (−1) = 5.",
    hints: ["A(2u − v) = 2Au − Av.", "Mind the minus sign in front of Av."],
    check: "2 * 2 - (-1)",
  }),
  written({
    id: "mx-turn",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mx-linear",
    prompt:
      "The matrix that turns the plane a quarter turn anticlockwise about the origin sends $(3, 1)$ to a vector $(p, q)$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "3", "-3"],
    explanation:
      "The quarter turn sends (1, 0) to (0, 1) and (0, 1) to (−1, 0), so it is the matrix with rows (0, −1) and (1, 0). It sends (3, 1) to (0 × 3 − 1 × 1, 1 × 3 + 0 × 1) = (−1, 3).",
    hints: ["Where do (1, 0) and (0, 1) go?", "Those are the columns; then multiply."],
    check: "0 * 3 + (-1) * 1",
  }),
  written({
    id: "mx-solve",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mx-act",
    prompt:
      "The columns of the $2 \\times 2$ matrix $A$ are $(1, 2)$ and $(3, -1)$, and $Ax = (7, 0)$. What is the first entry of $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Ax is x₁(1, 2) + x₂(3, −1), so x₁ + 3x₂ = 7 and 2x₁ − x₂ = 0. The second says x₂ = 2x₁, and then 7x₁ = 7, so x₁ = 1 and x₂ = 2.",
    hints: ["Write Ax as a combination of the columns.", "Each entry gives one equation."],
    check: "next(a for a in range(-9, 10) for b in range(-9, 10) if a + 3 * b == 7 and 2 * a - b == 0)",
  }),
  written({
    id: "mx-find",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mx-linear",
    prompt:
      "A $2 \\times 2$ matrix sends $(1, 0)$ to $(2, 5)$ and $(1, 1)$ to $(3, 4)$. What is the second entry of the vector it sends $(0, 1)$ to?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "(0, 1) = (1, 1) − (1, 0), and the matrix is linear, so it sends (0, 1) to (3, 4) − (2, 5) = (1, −1). That is its second column.",
    hints: ["Write (0, 1) as a combination of (1, 0) and (1, 1).", "Use linearity."],
    check: "4 - 5",
  }),
  written({
    id: "mx-derivative",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mx-linear",
    prompt:
      "Write $a + bx + cx^2 + dx^3$ as the vector $(a, b, c, d)$. Differentiation is then a $4 \\times 4$ matrix $D$. What is the entry in row 3, column 4 of $D$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Column 4 of D is where (0, 0, 0, 1), the polynomial x³, goes: its derivative 3x² is the vector (0, 0, 3, 0). So the entry in row 3, column 4 is 3.",
    hints: ["Each column is where a unit vector goes.", "Column 4 is what happens to x³."],
    check: "3",
  }),
  written({
    id: "mx-integral",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mx-linear",
    prompt:
      "$\\int_0^2 (a + bx + cx^2) \\, dx$ is the matrix $\\begin{pmatrix} r_1 & r_2 & r_3 \\end{pmatrix}$ times $(a, b, c)$. What is $r_3$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{3}" },
    explanation:
      "r₃ is what x² contributes: the integral from 0 to 2 of x² is 2³/3 − 0 = 8/3, by the fundamental theorem. In the same way r₁ = 2 and r₂ = 2.",
    hints: ["Put (a, b, c) = (0, 0, 1).", "Integrate x² from 0 to 2."],
    check: `${F}(8, 3)`,
  }),
  written({
    id: "mx-write-apply",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mx-act",
    prompt:
      "Matrices are lists of rows. Define `by_rows(a, x)`, which works out `a` times `x` as the dot products of the rows with `x`, and `by_columns(a, x)`, which works it out as a combination of the columns, `x[0]` times the first column and so on. Both raise `ValueError` when `x` has the wrong number of entries. Then print `by_columns([[1, 2, 0], [3, -1, 4]], [2, 1, 1])`.",
    question: {
      kind: "code",
      fileName: "act.py",
      starterCode: `def by_rows(a, x):
    return []


def by_columns(a, x):
    return []
`,
      tests: `def test_rows():
    expect_equal(by_rows([[2, -1, 0], [1, 3, 4]], [3, 1, -2]), [5, -2])
    expect_equal(by_rows([[1, 0], [0, 1], [1, 1]], [4, 5]), [4, 5, 9])


def test_columns_agree():
    for a, x in [([[2, -1, 0], [1, 3, 4]], [3, 1, -2]), ([[0, -1], [1, 0]], [3, 1]), ([[5]], [-2])]:
        expect_equal(by_columns(a, x), by_rows(a, x))


def test_sizes():
    with expect_raises(ValueError):
        by_rows([[1, 2], [3, 4]], [1, 2, 3])
    with expect_raises(ValueError):
        by_columns([[1, 2], [3, 4]], [1])


def test_program():
    expect_equal(output(), "[4, 9]\\n")
`,
    },
    solution: `def by_rows(a, x):
    if any(len(row) != len(x) for row in a):
        raise ValueError("x needs one entry for each column")
    return [sum(r * v for r, v in zip(row, x)) for row in a]


def by_columns(a, x):
    if any(len(row) != len(x) for row in a):
        raise ValueError("x needs one entry for each column")
    result = [0] * len(a)
    for j, weight in enumerate(x):
        for i, row in enumerate(a):
            result[i] += weight * row[j]
    return result


print(by_columns([[1, 2, 0], [3, -1, 4]], [2, 1, 1]))
`,
    hints: [
      "Column j of a is a[0][j], a[1][j] and so on down the rows.",
      "Start from a list of 0s and add each column, scaled by its entry of x.",
    ],
  }),

  // Multiplying matrices.
  written({
    id: "mm-entry",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mm-product",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 1 \\\\ 5 & -2 \\end{pmatrix}$. What is the entry in row 2, column 1 of $AB$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["10", "-1", "15"],
    explanation:
      "It is row 2 of A, (3, 4), dotted with column 1 of B, (0, 5): 3 × 0 + 4 × 5 = 20. Multiplying in the other order, BA, gives −1 there.",
    hints: ["Row 2 of the first matrix, column 1 of the second.", "Dot them."],
    check: `${mul("[[1, 2], [3, 4]]", "[[0, 1], [5, -2]]")}[1][0]`,
  }),
  written({
    id: "mm-shape",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mm-product",
    prompt: "$A$ is $3 \\times 5$ and $B$ is $5 \\times 2$. How many entries does $AB$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["15", "10", "30"],
    explanation:
      "The inner sizes, 5 and 5, agree, and the outer ones give the size of the product: 3 by 2, which is 6 entries.",
    hints: ["Which sizes must agree, and which survive?", "Rows of AB come from A, columns from B."],
    check: "3 * 2",
  }),
  written({
    id: "mm-cost",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mm-cost",
    prompt:
      "How many multiplications does the usual method take to multiply a $10 \\times 20$ matrix by a $20 \\times 30$ matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: 6000 },
    wrong: ["300", "600", "12000"],
    explanation:
      "The product has 10 × 30 = 300 entries, and each is a dot product of 20 pairs, so it takes 300 × 20 = 6000 multiplications: mnp.",
    hints: ["How many entries does the product have?", "How many multiplications make each one?"],
    check: "10 * 20 * 30",
  }),
  written({
    id: "mm-commute",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "mm-product",
    prompt:
      "$A = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 0 \\\\ 1 & 0 \\end{pmatrix}$. What is the entry in row 2, column 2 of $AB - BA$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["0", "1", "2"],
    explanation:
      "AB has rows (1, 0) and (0, 0), and BA has rows (0, 0) and (0, 1). So AB − BA has rows (1, 0) and (0, −1), and its entry in row 2, column 2 is −1: AB and BA differ.",
    hints: ["Work out AB and BA separately.", "Then subtract entry by entry."],
    check: `${mul("[[0, 1], [0, 0]]", "[[0, 0], [1, 0]]")}[1][1] - ${mul("[[0, 0], [1, 0]]", "[[0, 1], [0, 0]]")}[1][1]`,
  }),
  written({
    id: "mm-power",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mm-product",
    prompt:
      "$A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $A^3 = AAA$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation:
      "A² has rows (1, 2) and (0, 1), and A³ = A²A has rows (1, 3) and (0, 1). Each time A slides the plane sideways by the height once more, so the corner entry counts the slides.",
    hints: ["Work out A² first.", "Then multiply by A once more."],
    check: `${mul(mul("[[1, 1], [0, 1]]", "[[1, 1], [0, 1]]"), "[[1, 1], [0, 1]]")}[0][1]`,
  }),
  written({
    id: "mm-compose",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mm-product",
    prompt:
      "$R = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ turns the plane a quarter turn and $S = \\begin{pmatrix} 2 & 0 \\\\ 0 & 1 \\end{pmatrix}$ stretches it across. Turning first and then stretching sends $(1, 3)$ to a vector $(p, q)$. What is $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    explanation:
      "Turning first and stretching after is SR, which does R first. R sends (1, 3) to (−3, 1), and S doubles the first entry: (−6, 1). Stretching first, RS, would give (−3, 2) instead.",
    hints: ["Which matrix acts first, and which product is that?", "Apply R, then S."],
    check: `${mul("[[2, 0], [0, 1]]", "[[0, -1], [1, 0]]")}[0][0] * 1 + ${mul("[[2, 0], [0, 1]]", "[[0, -1], [1, 0]]")}[0][1] * 3`,
  }),
  written({
    id: "mm-zero",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mm-product",
    prompt:
      "For which number $k$ is $\\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix} \\begin{pmatrix} 2 & k \\\\ -1 & -3 \\end{pmatrix}$ the zero matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Row 1 dotted with column 2 is k − 6, which must be 0, so k = 6. Then every entry is 0: 2 − 2, 4 − 4, 6 − 6 and 12 − 12. Neither matrix is zero, yet their product is.",
    hints: ["Write out the entry in row 1, column 2.", "Check the other entries are 0 too."],
    check: `next(k for k in range(-20, 21) if ${mul("[[1, 2], [2, 4]]", "[[2, k], [-1, -3]]")} == [[0, 0], [0, 0]])`,
  }),
  written({
    id: "mm-chain",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mm-cost",
    prompt:
      "$A$ is $10 \\times 100$, $B$ is $100 \\times 5$ and $C$ is $5 \\times 50$. How many multiplications does the cheaper of $(AB)C$ and $A(BC)$ take, by the usual method?",
    question: { kind: "number" },
    key: { kind: "number", value: 7500 },
    explanation:
      "(AB)C: AB is 10 × 100 × 5 = 5000, and then the 10 by 5 result times C is 10 × 5 × 50 = 2500, which makes 7500. A(BC): BC is 100 × 5 × 50 = 25,000, and then A times the 100 by 50 result is 10 × 100 × 50 = 50,000, which makes 75,000, ten times as many.",
    hints: ["Cost each order: mnp for each product.", "Mind the size of the middle result."],
    check: "min(10 * 100 * 5 + 10 * 5 * 50, 100 * 5 * 50 + 10 * 100 * 50)",
  }),
  written({
    id: "mm-turns",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "mm-product",
    prompt:
      "$R$ is the matrix that turns the plane by $30^\\circ$ about the origin. What is the smallest whole number $n > 0$ for which $R^n = I$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "Rⁿ turns by 30n degrees, one turn after another, and it is the identity only when that is a whole number of full turns. The first is 360 degrees, at n = 12.",
    hints: ["What does R² do?", "When is a turn the same as doing nothing?"],
    check: "next(n for n in range(1, 100) if 30 * n % 360 == 0)",
  }),
  written({
    id: "mm-write-power",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mm-cost",
    prompt:
      "Define `matmul(a, b)`, the product of two matrices given as lists of rows, which raises `ValueError` when the sizes do not fit, `identity(n)`, and `power(a, n)`, the product of `n` copies of a square matrix `a`, the identity when `n` is 0. Then print `power([[1, 1], [1, 0]], 10)`.",
    question: {
      kind: "code",
      fileName: "power.py",
      starterCode: `def matmul(a, b):
    return []


def identity(n):
    return []


def power(a, n):
    return []
`,
      tests: `def test_matmul():
    expect_equal(matmul([[1, 2], [0, 3]], [[4, -1], [2, 5]]), [[8, 9], [6, 15]])
    expect_equal(matmul([[1, 2, 3]], [[1], [0], [-1]]), [[-2]])
    expect_equal(matmul([[1], [2]], [[3, 4]]), [[3, 4], [6, 8]])
    with expect_raises(ValueError):
        matmul([[1, 2]], [[1, 2]])


def test_identity():
    expect_equal(identity(1), [[1]])
    expect_equal(identity(3), [[1, 0, 0], [0, 1, 0], [0, 0, 1]])


def test_power():
    expect_equal(power([[2, 0], [0, 3]], 0), [[1, 0], [0, 1]])
    expect_equal(power([[1, 1], [0, 1]], 5), [[1, 5], [0, 1]])
    expect_equal(power([[0, -1], [1, 0]], 4), [[1, 0], [0, 1]])


def test_program():
    expect_equal(output(), "[[89, 55], [55, 34]]\\n")
`,
    },
    solution: `def matmul(a, b):
    if any(len(row) != len(b) for row in a):
        raise ValueError("the columns of a must match the rows of b")
    return [[sum(row[k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for row in a]


def identity(n):
    return [[1 if i == j else 0 for j in range(n)] for i in range(n)]


def power(a, n):
    result = identity(len(a))
    for _ in range(n):
        result = matmul(result, a)
    return result


print(power([[1, 1], [1, 0]], 10))
`,
    hints: [
      "Entry (i, j) of the product is row i of a dotted with column j of b.",
      "Start from the identity and multiply by a, n times.",
    ],
  }),
  written({
    id: "mm-prove",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 1,
    slot: "mm-prove",
    ...proof(
      "A square matrix $U$ is upper triangular when $u_{ij} = 0$ whenever $i > j$: every entry below the diagonal is 0. Prove that the product of two $n \\times n$ upper triangular matrices is upper triangular.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definition of the product exactly, (AB)ᵢⱼ = Σₖ aᵢₖ bₖⱼ for k from 1 to n, and the definition of upper triangular, an entry with row number greater than column number is 0.",
            concepts: ["la.matrix-multiply"],
          },
          {
            criterion: "cases",
            guide:
              "Takes any i > j and shows every term aᵢₖbₖⱼ of the sum is 0 by splitting the k into two cases that cover them all: k < i, where aᵢₖ = 0, and k ≥ i, where k > j so bₖⱼ = 0.",
            concepts: ["la.matrix-multiply"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reason in each case, i > k for aᵢₖ and k ≥ i > j for bₖⱼ, rather than asserting the terms vanish.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that (AB)ᵢⱼ = 0 for every i > j, so AB is upper triangular.",
          },
        ],
        solution: [
          "Let $A$ and $B$ be $n \\times n$ and upper triangular, and take any $i > j$. By the definition of the product, $(AB)_{ij} = \\sum_{k=1}^{n} a_{ik} b_{kj}$.",
          "If $k < i$, then $i > k$, so $a_{ik} = 0$ as $A$ is upper triangular, and the term $a_{ik} b_{kj}$ is 0.",
          "If $k \\ge i$, then $k \\ge i > j$, so $k > j$ and $b_{kj} = 0$ as $B$ is upper triangular, and the term is 0.",
          "Every $k$ falls in one of the two cases, so every term is 0 and $(AB)_{ij} = 0$.",
          "This holds for every $i > j$, so $AB$ is upper triangular. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take i > j. Then (AB)ᵢⱼ = Σ aᵢₖbₖⱼ over k = 1 to n.",
              "For k < i, aᵢₖ = 0 since A is upper triangular and i > k.",
              "For k ≥ i, k > j, so bₖⱼ = 0 since B is upper triangular.",
              "So every term is 0, (AB)ᵢⱼ = 0 for all i > j, and AB is upper triangular.",
            ].join("\n"),
            scores: { definitions: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one case forgotten",
            answer: [
              "Take i > j. Then (AB)ᵢⱼ = Σ aᵢₖbₖⱼ.",
              "When k < i, aᵢₖ = 0 because A is upper triangular.",
              "So all the terms are 0, and AB is upper triangular.",
            ].join("\n"),
            scores: { definitions: 2, cases: 0, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "checked on an example",
            answer: [
              "Take A with rows (1, 2) and (0, 3), and B with rows (4, 5) and (0, 6).",
              "Then AB has rows (4, 17) and (0, 18), which is upper triangular.",
              "So the product of upper triangular matrices is upper triangular.",
            ].join("\n"),
            scores: { definitions: 0, cases: 0, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "row and column swapped",
            answer: [
              "Take i > j. (AB)ᵢⱼ = Σ aₖᵢbⱼₖ over k.",
              "For k < i, aₖᵢ = 0, and for k ≥ i, k > j so bⱼₖ = 0.",
              "So (AB)ᵢⱼ = 0 and AB is upper triangular.",
            ].join("\n"),
            scores: { definitions: 0, cases: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the entry (AB)ᵢⱼ as a sum over k, for some i > j.",
          "For each k, one of the two factors is below its matrix's diagonal.",
        ],
      },
    ),
  }),
];
