import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";

/** The questions written for Matrices as maps, each served as written. */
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
  // Linear maps.
  written({
    id: "mx-linear",
    concept: "la.linear-maps",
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
    concept: "la.linear-maps",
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
    id: "mx-find",
    concept: "la.linear-maps",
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
    concept: "la.linear-maps",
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
    concept: "la.linear-maps",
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
  // A matrix acting on a vector, more.
  written({
    id: "mx-count",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mx-act",
    prompt:
      "$A$ is a $3 \\times 4$ matrix and $x$ has 4 entries. How many multiplications of numbers does working out $Ax$ take?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["7", "16", "9"],
    explanation:
      "Ax has 3 entries, and each is a row of 4 numbers dotted with x, which takes 4 multiplications: 3 × 4 = 12, one for each entry of A.",
    hints: ["How many entries has Ax?", "How many multiplications does each take?"],
    check: "3 * 4",
  }),
  written({
    id: "mx-row-dot",
    concept: "la.matrix-vector",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mx-act",
    prompt: "Row 2 of the matrix $A$ is $(1, -2, 3)$, and $x = (4, 1, 2)$. What is the second entry of $Ax$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["4", "12", "-8"],
    explanation: "Entry 2 of Ax is row 2 of A dotted with x: 1 × 4 − 2 × 1 + 3 × 2 = 8. The other rows do not matter.",
    hints: ["Which row of A gives the second entry?", "Dot it with x."],
    check: "1 * 4 + (-2) * 1 + 3 * 2",
  }),
  written({
    id: "mx-unknown-entry",
    concept: "la.matrix-vector",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "mx-act",
    prompt: "$A = \\begin{pmatrix} 2 & k \\\\ 1 & 3 \\end{pmatrix}$ sends $(1, 2)$ to $(8, 7)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The first entry of A(1, 2) is 2 × 1 + k × 2 = 2 + 2k, which must be 8, so k = 3. The second entry, 1 + 6 = 7, agrees.",
    hints: ["Write out the first entry of A(1, 2).", "Set it equal to 8."],
    check: "next(k for k in range(-9, 10) if 2 * 1 + k * 2 == 8 and 1 * 1 + 3 * 2 == 7)",
  }),
  // Linear maps, more.
  written({
    id: "lm-reflect",
    concept: "la.linear-maps",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mx-linear",
    prompt: "The matrix that reflects the plane in the $x$-axis sends $(4, -3)$ to $(p, q)$. What is $q$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["-3", "4", "-4"],
    explanation:
      "Reflecting in the x-axis keeps the first entry and changes the sign of the second: the matrix has rows (1, 0) and (0, −1), so (4, −3) goes to (4, 3).",
    hints: ["Which entry does a reflection in the x-axis change?", "Its matrix keeps (1, 0) and flips (0, 1)."],
    check: "0 * 4 + (-1) * (-3)",
  }),
  written({
    id: "lm-stretch",
    concept: "la.linear-maps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mx-linear",
    prompt: "A linear map $T$ of the plane has $T(2, 0) = (4, 6)$. What is the second entry of $T(1, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["6", "12", "2"],
    explanation: "(1, 0) is ½ of (2, 0), and a linear map keeps multiples: T(1, 0) = ½ T(2, 0) = (2, 3).",
    hints: ["How is (1, 0) made from (2, 0)?", "T(cu) = cT(u)."],
    check: "6 / 2",
  }),
  written({
    id: "lm-write",
    concept: "la.linear-maps",
    mode: "reasoning",
    difficulty: 1,
    slot: "mx-linear",
    prompt:
      "A linear map of $\\mathbb{R}^n$ is given as a Python function that takes and returns a list of numbers. Define `matrix_of(f, n)`, its matrix as a list of rows, whose column `j` is `f` of the `j`th standard basis vector, and `apply(a, x)`, a matrix times a vector. Then print `matrix_of(lambda v: [v[1], -v[0] + 2 * v[1]], 2)`.",
    question: {
      kind: "code",
      fileName: "matrix_of.py",
      starterCode: `def matrix_of(f, n):
    return []


def apply(a, x):
    return x
`,
      tests: `def test_identity_and_swap():
    expect_equal(matrix_of(lambda v: list(v), 3), [[1, 0, 0], [0, 1, 0], [0, 0, 1]])
    expect_equal(matrix_of(lambda v: [v[1], v[0]], 2), [[0, 1], [1, 0]])


def test_columns_are_images():
    f = lambda v: [2 * v[0] + v[2], v[1] - v[0], 3 * v[2]]
    a = matrix_of(f, 3)
    expect_equal(a, [[2, 0, 1], [-1, 1, 0], [0, 0, 3]])
    for x in ([1, 2, 3], [-1, 0, 4], [5, 5, -2]):
        expect_equal(apply(a, x), f(x))


def test_more_outputs_than_inputs():
    expect_equal(matrix_of(lambda v: [v[0], v[0] + v[1], v[1]], 2), [[1, 0], [1, 1], [0, 1]])


def test_program():
    expect_equal(output(), "[[0, 1], [-1, 2]]\\n")
`,
    },
    solution: `def matrix_of(f, n):
    columns = [f([1 if i == j else 0 for i in range(n)]) for j in range(n)]
    return [[column[i] for column in columns] for i in range(len(columns[0]))]


def apply(a, x):
    return [sum(r * v for r, v in zip(row, x)) for row in a]


print(matrix_of(lambda v: [v[1], -v[0] + 2 * v[1]], 2))
`,
    hints: [
      "Work out f of each standard basis vector: those are the columns.",
      "A list of columns turned into a list of rows: row i holds entry i of each column.",
    ],
  }),
  written({
    id: "mx-linear-prove",
    concept: "la.linear-maps",
    mode: "reasoning",
    difficulty: 1,
    slot: "mx-prove",
    ...proof(
      "A map $T$ is linear when $T(u + v) = T(u) + T(v)$ and $T(cu) = cT(u)$ for all vectors $u$, $v$ and numbers $c$. Prove that if $S : \\mathbb{R}^n \\to \\mathbb{R}^m$ and $T : \\mathbb{R}^m \\to \\mathbb{R}^p$ are linear, then so is the map $x \\mapsto T(S(x))$.",
      {
        rubric: [
          {
            criterion: "claim",
            guide:
              "States what must be shown: T(S(u + v)) = T(S(u)) + T(S(v)) and T(S(cu)) = cT(S(u)) for every u, v and c.",
            concepts: ["la.linear-maps"],
          },
          {
            criterion: "justified",
            guide:
              "Proves each by applying the linearity of S first and then of T, naming which is used at each step: T(S(u + v)) = T(S(u) + S(v)) = T(S(u)) + T(S(v)), and T(S(cu)) = T(cS(u)) = cT(S(u)).",
            concepts: ["la.linear-maps"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that both conditions hold for all vectors and numbers, so the composition is linear.",
          },
        ],
        solution: [
          "Write $R(x) = T(S(x))$. We must show $R(u + v) = R(u) + R(v)$ and $R(cu) = cR(u)$ for all $u, v \\in \\mathbb{R}^n$ and all numbers $c$.",
          "Sums: $R(u + v) = T(S(u + v)) = T(S(u) + S(v))$, as $S$ is linear, and this is $T(S(u)) + T(S(v)) = R(u) + R(v)$, as $T$ is linear.",
          "Multiples: $R(cu) = T(S(cu)) = T(cS(u))$, as $S$ is linear, and this is $cT(S(u)) = cR(u)$, as $T$ is linear.",
          "Both hold for every $u$, $v$ and $c$, so $R$ is linear. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let R = T∘S. Take any u, v and number c.",
              "R(u + v) = T(S(u + v)) = T(S(u) + S(v)) by linearity of S, = T(S(u)) + T(S(v)) by linearity of T.",
              "R(cu) = T(S(cu)) = T(cS(u)) by linearity of S, = cT(S(u)) by linearity of T.",
              "So R keeps sums and multiples, and is linear.",
            ].join("\n"),
            scores: { claim: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "multiples forgotten",
            answer: ["T(S(u + v)) = T(S(u) + S(v)) = T(S(u)) + T(S(v)).", "So T∘S keeps sums and is linear."].join(
              "\n",
            ),
            scores: { claim: 1, justified: 1, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "assumes what it proves",
            answer: [
              "T∘S is linear, so T(S(u + v)) = T(S(u)) + T(S(v)) and T(S(cu)) = cT(S(u)).",
              "So the composition of linear maps is linear.",
            ].join("\n"),
            scores: { claim: 1, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Write down the two things a linear map must do, for x ↦ T(S(x)).",
          "Use the linearity of S first, then of T.",
        ],
      },
    ),
  }),
];
