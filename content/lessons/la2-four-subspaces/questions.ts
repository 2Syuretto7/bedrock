import "server-only";
import { py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for the four fundamental subspaces, each served as written. */
export const questions = [
  // The column space and the null space.
  written({
    id: "cn-column-k",
    concept: "la2.column-null-space",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "fs-spaces",
    prompt:
      "For which number $k$ is $b = (3, k)$ in the column space of $A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "4", "12"],
    explanation:
      "Both columns are multiples of (1, 2), so the column space is the line through it, and (3, k) is on that line when k = 6.",
    hints: ["What do the columns of A have in common?", "The column space is a line through 0."],
    check: "3 * 2",
  }),
  written({
    id: "cn-special-entry",
    concept: "la2.column-null-space",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fs-spaces",
    prompt:
      "$A = \\begin{pmatrix} 1 & 3 & -1 \\\\ 2 & 6 & -2 \\end{pmatrix}$. Its null space has a special solution $(s, 1, 0)$. What is $s$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "1", "-1"],
    explanation: "With x₂ = 1 and x₃ = 0, the first row says x₁ + 3 = 0, so s = −3. The second row is twice the first.",
    hints: ["Put x₂ = 1 and x₃ = 0 into Ax = 0.", "Solve for x₁."],
    check: py("null([[1, 3, -1], [2, 6, -2]])[0][0]"),
  }),
  written({
    id: "cn-where-null",
    concept: "la2.column-null-space",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fs-spaces",
    prompt: "$A$ is a $3 \\times 5$ matrix. Its null space is a subspace of $\\mathbb{R}^n$ for which $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "2", "8"],
    explanation: "The null space holds the x with Ax = 0, and Ax is defined for x with 5 entries, one for each column.",
    hints: ["What size must x be for Ax to make sense?", "One entry for each column."],
    check: "5",
  }),
  written({
    id: "cn-reduced-special",
    concept: "la2.column-null-space",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fs-spaces",
    prompt:
      "$A = \\begin{pmatrix} 1 & 0 & 2 \\\\ 0 & 1 & -1 \\end{pmatrix}$. Its null space is the line through $(a, 1, 1)$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "1", "-1"],
    explanation: "With x₃ = 1, the rows say x₁ + 2 = 0 and x₂ − 1 = 0, so x = (−2, 1, 1).",
    hints: ["x₃ is the free variable.", "Set x₃ = 1 and solve each row."],
    check: py("null([[1, 0, 2], [0, 1, -1]])[0][0]"),
  }),
  written({
    id: "cn-dependent-columns",
    concept: "la2.column-null-space",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-spaces",
    prompt:
      "$A = \\begin{pmatrix} 1 & 1 & 2 \\\\ 1 & 2 & 3 \\\\ 2 & 3 & 5 \\end{pmatrix}$. The vector $(1, 1, c)$ is in its null space. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "The third column is the sum of the first two, so column 1 + column 2 − column 3 = 0: A(1, 1, −1) = 0.",
    hints: ["Compare the third column with the first two.", "A relation among the columns is a vector in the null space."],
    check: py("null([[1, 1, 2], [1, 2, 3], [2, 3, 5]])[0][2] / null([[1, 1, 2], [1, 2, 3], [2, 3, 5]])[0][0]"),
  }),
  written({
    id: "cn-plane-column",
    concept: "la2.column-null-space",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "fs-spaces",
    prompt:
      "For which number $k$ is $(1, 1, k)$ in the column space of $\\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 3 & 5 \\\\ 3 & 4 & 7 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Column 3 is column 1 plus column 2, so the column space is the plane spanned by (1, 2, 3) and (2, 3, 4). Elimination on [A | b] leaves a last row 0 = k − 1, so b is in it exactly when k = 1.",
    hints: ["Eliminate on the augmented matrix [A | b].", "A row of zeros on the left needs a 0 on the right."],
    check: py("next(k for k in range(-5, 6) if rank([[1, 2, 3, 1], [2, 3, 5, 1], [3, 4, 7, k]]) == 2)"),
  }),
  written({
    id: "cn-trap",
    concept: "la2.column-null-space",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-spaces",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 & 1 \\\\ 2 & 4 & 3 \\end{pmatrix}$. Its null space is the line through $(-2, 1, c)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Row 2 minus twice row 1 leaves x₃ = 0, so every solution has third entry 0, and the first row then gives x₁ = −2x₂: the line through (−2, 1, 0).",
    hints: ["Eliminate before reading off anything.", "What does the second row say after elimination?"],
    check: py("null([[1, 2, 1], [2, 4, 3]])[0][2]"),
  }),
  written({
    id: "cn-relation",
    concept: "la2.column-null-space",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "fs-spaces",
    prompt:
      "The columns $a_1, a_2, a_3$ of a matrix $A$ satisfy $a_3 = 2a_1 - a_2$. The vector $(2, -1, c)$ is in the null space of $A$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation: "2a₁ − a₂ − a₃ = 0, and A(2, −1, −1) is exactly that combination of the columns, so c = −1.",
    hints: ["Ax is the combination of the columns with weights from x.", "Move a₃ to the other side."],
    check: "-1",
  }),
  written({
    id: "cn-write",
    concept: "la2.column-null-space",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fs-spaces",
    prompt:
      "Matrices are lists of rows. Define `special_solutions(a)`: reduce `a` to reduced row echelon form with exact `Fraction`s, then for each free column build the solution of Ax = 0 with that free variable 1 and the other free variables 0. Return them as lists of `Fraction`s, in order of their free columns. Then print `[[str(x) for x in v] for v in special_solutions([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]])]`.",
    question: {
      kind: "code",
      fileName: "null_space.py",
      starterCode: `from fractions import Fraction


def special_solutions(a):
    return []
`,
      tests: `def test_one_free():
    expect_equal(special_solutions([[1, 2], [2, 4]]), [[-2, 1]])


def test_none_free():
    expect_equal(special_solutions([[1, 0], [0, 1]]), [])


def test_fractions():
    expect_equal(special_solutions([[2, 1, 1]]), [[Fraction(-1, 2), 1, 0], [Fraction(-1, 2), 0, 1]])


def test_program():
    expect_equal(output(), "[['-2', '1', '0', '0'], ['-1', '0', '-2', '1']]\\n")
`,
    },
    solution: `from fractions import Fraction


def special_solutions(a):
    m = [[Fraction(x) for x in row] for row in a]
    pivots = []
    r = 0
    for c in range(len(m[0])):
        p = next((i for i in range(r, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[r], m[p] = m[p], m[r]
        m[r] = [x / m[r][c] for x in m[r]]
        for i in range(len(m)):
            if i != r and m[i][c] != 0:
                m[i] = [x - m[i][c] * y for x, y in zip(m[i], m[r])]
        pivots.append(c)
        r += 1
        if r == len(m):
            break
    out = []
    for free in range(len(m[0])):
        if free in pivots:
            continue
        x = [Fraction(0)] * len(m[0])
        x[free] = Fraction(1)
        for i, p in enumerate(pivots):
            x[p] = -m[i][free]
        out.append(x)
    return out


print([[str(x) for x in v] for v in special_solutions([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]])])
`,
    hints: [
      "In reduced form each pivot row reads x_pivot + (its entries in the free columns times the free variables) = 0.",
      "With one free variable 1 and the rest 0, each pivot variable is minus that row's entry in the free column.",
    ],
  }),
  // Rank.
  written({
    id: "rk-three",
    concept: "la2.rank",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fs-rank",
    prompt:
      "What is the rank of $\\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\\\ 1 & 0 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation: "Row 2 is twice row 1, and rows 1 and 3 are independent, so elimination finds two pivots.",
    hints: ["Look for a row that is a multiple of another.", "Count the independent rows."],
    check: py("rank([[1, 2, 3], [2, 4, 6], [1, 0, 1]])"),
  }),
  written({
    id: "rk-outer",
    concept: "la2.rank",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fs-rank",
    prompt:
      "What is the rank of $uv^\\mathsf{T}$ for $u = (1, 2, 3)$ and $v = (4, 5)$, a $3 \\times 2$ matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "3", "6"],
    explanation: "Every column of uvᵀ is a multiple of u, so the column space is a line: rank 1.",
    hints: ["What is column j of uvᵀ?", "It is vⱼ times u."],
    check: py("rank([[4, 5], [8, 10], [12, 15]])"),
  }),
  written({
    id: "rk-most",
    concept: "la2.rank",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fs-rank",
    prompt: "What is the largest rank a $5 \\times 3$ matrix can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "15", "8"],
    explanation: "There is at most one pivot in each column, and there are 3 columns: r ≤ min(5, 3) = 3.",
    hints: ["Each pivot needs its own row and its own column.", "Which runs out first?"],
    check: "min(5, 3)",
  }),
  written({
    id: "rk-two-by-two",
    concept: "la2.rank",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fs-rank",
    prompt: "For which number $k$ does $\\begin{pmatrix} 1 & 2 \\\\ 3 & k \\end{pmatrix}$ have rank 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "2", "5"],
    explanation: "Rank 1 means row 2 is a multiple of row 1: 3 times (1, 2) is (3, 6), so k = 6.",
    hints: ["Rank 1 means one row is a multiple of the other.", "Which multiple of row 1 starts with 3?"],
    check: py("next(k for k in range(-9, 10) if rank([[1, 2], [3, k]]) == 1)"),
  }),
  written({
    id: "rk-parameter",
    concept: "la2.rank",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "fs-rank",
    prompt:
      "For which number $t$ is the rank of $\\begin{pmatrix} 1 & 1 & 1 \\\\ 1 & 2 & 3 \\\\ 1 & 3 & t \\end{pmatrix}$ equal to 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The first two rows are independent, so the rank is 2 or 3; it is 2 exactly when the determinant is 0. Elimination leaves pivots 1, 1 and t − 5, so t = 5.",
    hints: ["Eliminate below the first two pivots.", "The rank drops when the third pivot is 0."],
    check: py("next(t for t in range(-9, 10) if rank([[1, 1, 1], [1, 2, 3], [1, 3, t]]) == 2)"),
  }),
  written({
    id: "rk-sum-entries",
    concept: "la2.rank",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-rank",
    prompt: "What is the rank of the $4 \\times 4$ matrix whose entry in row $i$, column $j$ is $i + j$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Row i is i(1, 1, 1, 1) + (1, 2, 3, 4), so every row lies in the span of two independent vectors, and rows 1 and 2 are independent: rank 2.",
    hints: ["Write row i as a combination of two fixed rows.", "Then check two rows are independent."],
    check: py("rank([[i + j for j in range(1, 5)] for i in range(1, 5)])"),
  }),
  written({
    id: "rk-rank-one-entry",
    concept: "la2.rank",
    mode: "reasoning",
    difficulty: 1,
    seconds: 70,
    slot: "fs-rank",
    prompt:
      "A $3 \\times 3$ matrix of rank 1 has first row $(1, 2, -1)$ and first column $(1, 3, 2)$. What is its entry in row 3, column 3?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "Rank 1 means every row is a multiple of the first. Row 3 starts with 2, so it is 2 × (1, 2, −1) = (2, 4, −2), and the entry is −2.",
    hints: ["In a rank 1 matrix, every row is a multiple of one row.", "The first column says which multiple."],
    check: "2 * (-1)",
  }),
  written({
    id: "rk-differences",
    concept: "la2.rank",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-rank",
    prompt: "What is the rank of the $3 \\times 3$ matrix whose entry in row $i$, column $j$ is $i - j$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The rows are (0, −1, −2), (1, 0, −1) and (2, 1, 0). Row 3 is twice row 2 minus row 1, and rows 1 and 2 are independent: rank 2.",
    hints: ["Write the three rows out.", "Is row 3 a combination of rows 1 and 2?"],
    check: py("rank([[i - j for j in range(1, 4)] for i in range(1, 4)])"),
  }),
  written({
    id: "rk-prove",
    concept: "la2.rank",
    mode: "reasoning",
    difficulty: 1,
    slot: "fs-prove",
    ...proof(
      "$A$ is $m \\times n$ and $B$ is $n \\times p$. Prove that $\\operatorname{rank}(AB) \\le \\operatorname{rank}(A)$, by showing that the column space of $AB$ lies inside the column space of $A$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the column space as the set of all Ax, equally the span of the columns, and rank as its dimension.",
            concepts: ["la2.column-null-space", "la2.rank"],
          },
          {
            criterion: "justified",
            guide:
              "Shows every vector of C(AB) is in C(A): (AB)x = A(Bx), which is A times the vector Bx; or column j of AB is A times column j of B, a combination of A's columns. Score 1 when the inclusion is asserted without this step.",
            concepts: ["la.matrix-multiply", "la.matrix-algebra"],
          },
          {
            criterion: "strategy",
            guide:
              "Turns the inclusion into the inequality: a subspace inside another has dimension at most the other's, since a basis of the smaller is independent in the larger and so has at most as many vectors as a basis of it.",
            concepts: ["la2.dimension"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes rank(AB) ≤ rank(A) for all A and B of these sizes.",
          },
        ],
        solution: [
          "The column space of $AB$ is the set of all $(AB)x$ with $x$ in $\\mathbb{R}^p$.",
          "By associativity, $(AB)x = A(Bx)$, which is $A$ times the vector $y = Bx$, so it lies in $C(A)$, the set of all $Ay$.",
          "So $C(AB)$ is a subspace of $C(A)$.",
          "A basis of $C(AB)$ is a list of independent vectors in $C(A)$, and independent vectors in a space are never more than its dimension, so $\\dim C(AB) \\le \\dim C(A)$.",
          "That is, $\\operatorname{rank}(AB) \\le \\operatorname{rank}(A)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Any vector in C(AB) is (AB)x for some x, and (AB)x = A(Bx), so it is in C(A).",
              "So C(AB) ⊆ C(A). A basis of C(AB) is independent and lies in C(A), so it has at most dim C(A) vectors.",
              "So rank(AB) ≤ rank(A).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by columns",
            answer: [
              "Column j of AB is A times column j of B, so it is a combination of the columns of A.",
              "So every column of AB lies in C(A), and so does their span, C(AB).",
              "A subspace has dimension at most that of a space containing it, so rank(AB) ≤ rank(A).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "inclusion asserted",
            answer: [
              "The columns of AB are in the column space of A.",
              "So the rank of AB is at most the rank of A.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the wrong space",
            answer: [
              "(AB)x = A(Bx), so C(AB) lies inside C(B).",
              "So rank(AB) ≤ rank(B) ≤ rank(A).",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: ["Write a vector of C(AB) as (AB)x.", "Regroup the product."],
      },
    ),
  }),
  // Rank–nullity and the four subspaces.
  written({
    id: "rn-null",
    concept: "la2.rank-nullity",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fs-nullity",
    prompt: "A $4 \\times 7$ matrix has rank 3. What is the dimension of its null space?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "3", "7"],
    explanation: "The null space has dimension n − r, the number of columns minus the rank: 7 − 3 = 4.",
    hints: ["Rank–nullity: r + dim N(A) = n.", "n is the number of columns."],
    check: "7 - 3",
  }),
  written({
    id: "rn-left-null",
    concept: "la2.rank-nullity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fs-nullity",
    prompt: "A $4 \\times 7$ matrix has rank 3. What is the dimension of its left null space?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["4", "3", "7"],
    explanation: "The left null space N(Aᵀ) has dimension m − r, the number of rows minus the rank: 4 − 3 = 1.",
    hints: ["The left null space is the null space of Aᵀ.", "Aᵀ has m columns."],
    check: "4 - 3",
  }),
  written({
    id: "rn-square",
    concept: "la2.rank-nullity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "fs-nullity",
    prompt: "A $6 \\times 6$ matrix has a null space of dimension 2. What is its rank?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "6", "8"],
    explanation: "r + 2 = 6, the number of columns, so r = 4.",
    hints: ["Rank plus the dimension of the null space is the number of columns."],
    check: "6 - 2",
  }),
  written({
    id: "rn-wide",
    concept: "la2.rank-nullity",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fs-nullity",
    prompt: "What is the smallest dimension the null space of a $3 \\times 5$ matrix can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "3", "5"],
    explanation:
      "The rank is at most 3, so the null space has dimension 5 − r ≥ 5 − 3 = 2. A wide matrix always sends some nonzero x to 0.",
    hints: ["What is the largest rank a 3 × 5 matrix can have?", "Then use rank–nullity."],
    check: "5 - min(3, 5)",
  }),
  written({
    id: "rn-unique",
    concept: "la2.rank-nullity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-nullity",
    prompt:
      "$A$ is $5 \\times 3$, and for every $b$ the system $Ax = b$ has at most one solution. What is the dimension of the left null space of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "At most one solution means N(A) = {0}, so r = n = 3. The left null space has dimension m − r = 5 − 3 = 2.",
    hints: ["At most one solution says something about the null space.", "Find the rank, then use m − r."],
    check: "5 - 3",
  }),
  written({
    id: "rn-onto",
    concept: "la2.rank-nullity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "fs-nullity",
    prompt: "$A$ is $3 \\times 4$ and its column space is all of $\\mathbb{R}^3$. What is the dimension of its null space?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation: "C(A) = ℝ³ means r = 3, so the null space has dimension 4 − 3 = 1: a line of solutions to Ax = 0.",
    hints: ["The column space's dimension is the rank.", "Then n − r."],
    check: "4 - 3",
  }),
  written({
    id: "rn-free",
    concept: "la2.rank-nullity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-nullity",
    prompt:
      "A system of 6 equations in 9 unknowns has a solution for every right-hand side. How many free variables does it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "A solution for every b means the column space is all of ℝ⁶, so r = 6. The free variables number n − r = 9 − 6 = 3.",
    hints: ["A solution for every b means full row rank.", "Free variables are the columns without a pivot."],
    check: "9 - 6",
  }),
  written({
    id: "rn-copy-column",
    concept: "la2.rank-nullity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fs-nullity",
    prompt:
      "$A$ is $5 \\times 5$ with rank 3. $B$ is $A$ with a sixth column added, a copy of its first. What is the dimension of the null space of $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "A copy of a column adds nothing to the column space, so B still has rank 3, but it has 6 columns: the null space has dimension 6 − 3 = 3.",
    hints: ["Does the new column change the column space?", "Count B's columns."],
    check: "6 - 3",
  }),
  written({
    id: "rn-write",
    concept: "la2.rank-nullity",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fs-nullity",
    prompt:
      "Define `rank(a)` for a matrix given as a list of rows, by elimination with exact `Fraction`s, and `four_dimensions(a)`, the tuple of the dimensions of the column space, the null space, the row space and the left null space, in that order. Then print `four_dimensions([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]])`.",
    question: {
      kind: "code",
      fileName: "four.py",
      starterCode: `from fractions import Fraction


def rank(a):
    return len(a)


def four_dimensions(a):
    return (0, 0, 0, 0)
`,
      tests: `def test_rank():
    expect_equal(rank([[1, 2], [2, 4]]), 1)
    expect_equal(rank([[0, 0], [0, 0]]), 0)
    expect_equal(rank([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), 3)
    expect_equal(rank([[0, 1], [1, 0], [1, 1]]), 2)


def test_four():
    expect_equal(four_dimensions([[1, 2, 3]]), (1, 2, 1, 0))
    expect_equal(four_dimensions([[1], [2], [3]]), (1, 0, 1, 2))
    expect_equal(four_dimensions([[1, 0], [0, 1]]), (2, 0, 2, 0))


def test_program():
    expect_equal(output(), "(2, 2, 2, 1)\\n")
`,
    },
    solution: `from fractions import Fraction


def rank(a):
    m = [[Fraction(x) for x in row] for row in a]
    r = 0
    for c in range(len(m[0])):
        p = next((i for i in range(r, len(m)) if m[i][c] != 0), None)
        if p is None:
            continue
        m[r], m[p] = m[p], m[r]
        for i in range(r + 1, len(m)):
            factor = m[i][c] / m[r][c]
            m[i] = [x - factor * y for x, y in zip(m[i], m[r])]
        r += 1
    return r


def four_dimensions(a):
    r = rank(a)
    rows, columns = len(a), len(a[0])
    return (r, columns - r, r, rows - r)


print(four_dimensions([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]]))
`,
    hints: ["The rank is the number of pivots.", "Then the four dimensions are r, n − r, r and m − r."],
  }),
];
