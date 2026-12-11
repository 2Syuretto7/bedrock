import "server-only";
import { py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for independence, bases and dimension, each served as written. */
export const questions = [
  // Independence.
  written({
    id: "in-parallel",
    concept: "la2.independence",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ba-independence",
    prompt: "For which number $k$ are $(1, 2)$ and $(3, k)$ dependent?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "-6", "2"],
    explanation: "Two vectors are dependent when one is a multiple of the other: (3, k) = 3(1, 2) gives k = 6.",
    hints: ["Two vectors are dependent when they lie on one line.", "Which multiple of (1, 2) has first entry 3?"],
    check: "3 * 2",
  }),
  written({
    id: "in-three-k",
    concept: "la2.independence",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ba-independence",
    prompt: "For which number $k$ are $(1, 0, 1)$, $(0, 1, 1)$ and $(1, 1, k)$ dependent?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "0", "-2"],
    explanation:
      "(1, 1, k) is the sum of the first two exactly when k = 1 + 1 = 2. Otherwise the matrix with these columns has determinant k − 2, which is not 0.",
    hints: [
      "Is the third vector the sum of the first two?",
      "Or: the determinant of the matrix with these columns is 0.",
    ],
    check: py("next(k for k in range(-5, 6) if det([[1, 0, 1], [0, 1, 1], [1, 1, k]]) == 0)"),
  }),
  written({
    id: "in-tall-null",
    concept: "la2.independence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ba-independence",
    prompt: "$A$ is a $4 \\times 3$ matrix whose columns are independent. How many solutions has $Ax = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "3", "4"],
    explanation:
      "Independent columns mean the only combination giving 0 is the zero one: x = 0 is the one solution. There is always that one.",
    hints: ["Ax is a combination of the columns.", "Which combinations of independent columns give 0?"],
    check: "1",
  }),
  written({
    id: "in-relation-entry",
    concept: "la2.independence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ba-independence",
    prompt:
      "$u = (1, 2, 3)$, $v = (2, 1, 0)$ and the relation $3u - 2v - w = 0$ holds. What is the first entry of $w$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["7", "1", "-4"],
    explanation: "w = 3u − 2v, whose first entry is 3 × 1 − 2 × 2 = −1. The relation shows u, v and w are dependent.",
    hints: ["Solve the relation for w.", "Then work out its first entry."],
    check: "3 * 1 - 2 * 2",
  }),
  written({
    id: "in-relation-weights",
    concept: "la2.independence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ba-independence",
    prompt:
      "$v_1 = (1, 1, 0)$, $v_2 = (0, 1, 1)$ and $v_3 = (1, 0, -1)$ are dependent. In the relation $c_1v_1 + c_2v_2 + c_3v_3 = 0$ with $c_1 = 1$, what is $c_2 + c_3$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation: "v₁ − v₂ = (1, 0, −1) = v₃, so v₁ − v₂ − v₃ = 0: c₂ = −1 and c₃ = −1, which add to −2.",
    hints: ["Try v₁ − v₂.", "Compare it with v₃."],
    check: py("sum(null([[1, 0, 1], [1, 1, 0], [0, 1, -1]])[0][1:]) / null([[1, 0, 1], [1, 1, 0], [0, 1, -1]])[0][0]"),
  }),
  written({
    id: "in-polynomials",
    concept: "la2.independence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ba-independence",
    prompt:
      "$3 + x + 2x^2$ is a combination $a(1 + x) + b(1 - x) + cx^2$ of three independent polynomials. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Match coefficients: a + b = 3, a − b = 1 and c = 2. Adding the first two gives 2a = 4, so a = 2 and b = 1.",
    hints: ["Match the constant terms, the x terms and the x² terms.", "Two of the equations involve only a and b."],
    check: py("solve([[1, 1, 0], [1, -1, 0], [0, 0, 1]], [3, 1, 2])[0]"),
  }),
  written({
    id: "in-columns-t",
    concept: "la2.independence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ba-independence",
    prompt:
      "For which number $t$ are the columns of $\\begin{pmatrix} 1 & 2 & 0 \\\\ 0 & 1 & t \\\\ 1 & 0 & 2 \\end{pmatrix}$ dependent?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Three columns in three dimensions are dependent exactly when the determinant is 0. Expanding along the first row, it is 1(2 − 0) − 2(0 − t) = 2 + 2t, which is 0 at t = −1.",
    hints: ["A square matrix has dependent columns exactly when it is singular.", "Set its determinant to 0."],
    check: py("next(t for t in range(-5, 6) if det([[1, 2, 0], [0, 1, t], [1, 0, 2]]) == 0)"),
  }),
  written({
    id: "in-sparse",
    concept: "la2.independence",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "ba-independence",
    prompt:
      "The columns $a_1, a_2, a_3$ of a $5 \\times 3$ matrix are independent. $B$ is that matrix with a fourth column $a_1 + 2a_2$ added. A nonzero solution of $Bx = 0$ has at least how many entries that are not 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Every solution is a multiple of (1, 2, 0, −1), since a₁ + 2a₂ − (a₁ + 2a₂) = 0 and the first three columns are independent. That has three nonzero entries.",
    hints: [
      "Write the fourth column in terms of the others.",
      "That gives a relation; every relation is a multiple of it.",
    ],
    check: "len([x for x in [1, 2, 0, -1] if x != 0])",
  }),
  written({
    id: "in-write",
    concept: "la2.independence",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ba-independence",
    prompt:
      "Define `pivot_columns(vectors)`: put the vectors (lists of equal length) as the columns of a matrix, eliminate with exact `Fraction`s, and return the list of column numbers, from 0, that have a pivot. Then define `independent(vectors)`, true when every column has one. Print `pivot_columns([[1, 0, 1], [2, 1, 0], [3, 1, 1], [0, 1, 1]])` and `independent([[1, 0, 1], [0, 1, 1], [1, 1, 0]])` on one line.",
    question: {
      kind: "code",
      fileName: "independence.py",
      starterCode: `from fractions import Fraction


def pivot_columns(vectors):
    return list(range(len(vectors)))


def independent(vectors):
    return True
`,
      tests: `def test_pivots():
    expect_equal(pivot_columns([[1, 2], [2, 4]]), [0])
    expect_equal(pivot_columns([[0, 0], [1, 0], [0, 1]]), [1, 2])
    expect_equal(pivot_columns([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), [0, 1, 2])
    expect_equal(pivot_columns([[2, 1], [1, 1], [3, 2]]), [0, 1])


def test_independent():
    expect_equal(independent([[1, 0], [0, 1]]), True)
    expect_equal(independent([[1, 1, 0], [0, 1, 1], [1, 2, 1]]), False)
    expect_equal(independent([[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 0, 0]]), False)


def test_program():
    expect_equal(output(), "[0, 1, 3] True\\n")
`,
    },
    solution: `from fractions import Fraction


def pivot_columns(vectors):
    rows = [[Fraction(v[i]) for v in vectors] for i in range(len(vectors[0]))]
    pivots = []
    r = 0
    for c in range(len(vectors)):
        p = next((i for i in range(r, len(rows)) if rows[i][c] != 0), None)
        if p is None:
            continue
        rows[r], rows[p] = rows[p], rows[r]
        for i in range(r + 1, len(rows)):
            factor = rows[i][c] / rows[r][c]
            rows[i] = [x - factor * y for x, y in zip(rows[i], rows[r])]
        pivots.append(c)
        r += 1
    return pivots


def independent(vectors):
    return len(pivot_columns(vectors)) == len(vectors)


print(pivot_columns([[1, 0, 1], [2, 1, 0], [3, 1, 1], [0, 1, 1]]), independent([[1, 0, 1], [0, 1, 1], [1, 1, 0]]))
`,
    hints: [
      "Row i of the matrix holds entry i of every vector.",
      "Go column by column; a column has a pivot when some row from the current one down has a nonzero entry there.",
    ],
  }),
  // Bases.
  written({
    id: "bs-coordinate",
    concept: "la2.basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ba-basis",
    prompt: "$(1, 1)$ and $(1, -1)$ are a basis of $\\mathbb{R}^2$. What is the first coordinate of $(5, 1)$ in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "5", "1"],
    explanation: "c₁(1, 1) + c₂(1, −1) = (5, 1) gives c₁ + c₂ = 5 and c₁ − c₂ = 1, so c₁ = 3 and c₂ = 2.",
    hints: ["Write (5, 1) as c₁(1, 1) + c₂(1, −1).", "Add the two equations."],
    check: py("solve([[1, 1], [1, -1]], [5, 1])[0]"),
  }),
  written({
    id: "bs-shifted-powers",
    concept: "la2.basis",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ba-basis",
    prompt:
      "$1$, $x - 1$ and $(x - 1)^2$ are a basis of $\\mathbf{P}_2$. What is the coordinate of $x^2$ on $x - 1$, its second coordinate?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "-2", "0"],
    explanation: "x² = ((x − 1) + 1)² = 1 + 2(x − 1) + (x − 1)², so its coordinates are (1, 2, 1).",
    hints: ["Write x as (x − 1) + 1.", "Then square it."],
    check: py("solve([[1, -1, 1], [0, 1, -2], [0, 0, 1]], [0, 0, 1])[1]"),
  }),
  written({
    id: "bs-from-coordinates",
    concept: "la2.basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ba-basis",
    prompt: "In the basis $b_1 = (2, 1)$, $b_2 = (1, 1)$, a vector has coordinates $(3, -1)$. What is its first entry?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "7", "2"],
    explanation: "The vector is 3b₁ − b₂ = (6 − 1, 3 − 1) = (5, 2), so its first entry is 5.",
    hints: ["Coordinates are the weights on the basis vectors.", "Work out 3b₁ − b₂."],
    check: "3 * 2 - 1 * 1",
  }),
  written({
    id: "bs-symmetric",
    concept: "la2.basis",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ba-basis",
    prompt:
      "$\\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$, $\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$ and $\\begin{pmatrix} 0 & 0 \\\\ 0 & 1 \\end{pmatrix}$ are a basis of the symmetric $2 \\times 2$ matrices. What is the second coordinate of $\\begin{pmatrix} 2 & 5 \\\\ 5 & -1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "2", "-1"],
    explanation:
      "The matrix is 2 times the first plus 5 times the second minus the third: the second basis matrix carries both off-diagonal 5s at once, so its weight is 5, not 10.",
    hints: ["The second basis matrix fills both places off the diagonal.", "What weight on it gives a 5 in each?"],
    check: "5",
  }),
  written({
    id: "bs-three",
    concept: "la2.basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ba-basis",
    prompt:
      "$(1, 0, 1)$, $(0, 1, 1)$ and $(1, 1, 0)$ are a basis of $\\mathbb{R}^3$. What is the third coordinate of $(2, 3, 1)$ in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "a(1, 0, 1) + b(0, 1, 1) + c(1, 1, 0) = (2, 3, 1) gives a + c = 2, b + c = 3 and a + b = 1. Adding all three, a + b + c = 3, so c = 3 − (a + b) = 2.",
    hints: ["Write three equations in the three coordinates.", "Add all three equations together."],
    check: py("solve([[1, 0, 1], [0, 1, 1], [1, 1, 0]], [2, 3, 1])[2]"),
  }),
  written({
    id: "bs-polynomial",
    concept: "la2.basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ba-basis",
    prompt:
      "$1$, $1 + x$ and $1 + x + x^2$ are a basis of $\\mathbf{P}_2$. What is the first coordinate of $3 - 2x + x^2$ in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "a + b(1 + x) + c(1 + x + x²): the x² term gives c = 1, the x term b + c = −2 so b = −3, and the constant a + b + c = 3 so a = 5.",
    hints: ["Start from the x² term.", "Then the x term, then the constant."],
    check: py("solve([[1, 1, 1], [0, 1, 1], [0, 0, 1]], [3, -2, 1])[0]"),
  }),
  written({
    id: "bs-plane",
    concept: "la2.basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ba-basis",
    prompt:
      "$(1, -1, 0)$ and $(0, 1, -1)$ are a basis of the plane $x + y + z = 0$. What is the second coordinate of $(2, 1, -3)$ in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "a(1, −1, 0) + b(0, 1, −1) = (a, b − a, −b). Matching (2, 1, −3) gives a = 2 and b = 3, and the middle entry checks: 3 − 2 = 1.",
    hints: [
      "Write a general combination of the two basis vectors.",
      "Its first and last entries give the coordinates.",
    ],
    check: "-(-3)",
  }),
  written({
    id: "bs-inverse",
    concept: "la2.basis",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ba-basis",
    prompt:
      "The columns of $M = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ are a basis of $\\mathbb{R}^2$, so the coordinates of $v$ in it are $M^{-1}v$. What is the second coordinate of $v = (1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "det M = 6 − 5 = 1, so M⁻¹ has rows (3, −1) and (−5, 2), and M⁻¹v = (3 − 2, −5 + 4) = (1, −1). Check: 1 × (2, 5) − 1 × (1, 3) = (1, 2).",
    hints: ["Find M⁻¹ by the 2 by 2 formula.", "Multiply it by v."],
    check: py("solve([[2, 1], [5, 3]], [1, 2])[1]"),
  }),
  written({
    id: "bs-prove",
    concept: "la2.basis",
    mode: "reasoning",
    difficulty: 1,
    slot: "ba-prove",
    ...proof(
      "$v_1, v_2, v_3$ is a basis of a vector space $V$. Prove that $w_1 = v_1$, $w_2 = v_1 + v_2$ and $w_3 = v_1 + v_2 + v_3$ is also a basis of $V$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses a basis as a list that is independent and spans V, and shows both for w₁, w₂, w₃, or shows independence and uses that three independent vectors in a space of dimension 3 are a basis.",
            concepts: ["la2.basis", "la2.dimension"],
          },
          {
            criterion: "justified",
            guide:
              "Independence: from a₁w₁ + a₂w₂ + a₃w₃ = 0, collects terms to (a₁ + a₂ + a₃)v₁ + (a₂ + a₃)v₂ + a₃v₃ = 0, uses independence of the v's to get a₁ + a₂ + a₃ = a₂ + a₃ = a₃ = 0, and solves to all zero. Spanning: writes v₁ = w₁, v₂ = w₂ − w₁, v₃ = w₃ − w₂, so every combination of the v's is one of the w's. Score 1 for one slip in the algebra.",
            concepts: ["la2.independence", "la.linear-combinations"],
          },
          {
            criterion: "strategy",
            guide:
              "Reduces each claim about the w's to the known facts about the v's, rather than assuming the w's are independent or checking a single example.",
            concepts: ["la2.independence"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that w₁, w₂, w₃ is a basis of V.",
          },
        ],
        solution: [
          "Independence: suppose $a_1w_1 + a_2w_2 + a_3w_3 = 0$. Writing the $w$'s in terms of the $v$'s and collecting terms, $(a_1 + a_2 + a_3)v_1 + (a_2 + a_3)v_2 + a_3v_3 = 0$.",
          "The $v$'s are independent, so $a_1 + a_2 + a_3 = 0$, $a_2 + a_3 = 0$ and $a_3 = 0$. Working back, $a_3 = 0$, then $a_2 = 0$, then $a_1 = 0$. So the $w$'s are independent.",
          "Spanning: $v_1 = w_1$, $v_2 = w_2 - w_1$ and $v_3 = w_3 - w_2$. Every vector of $V$ is a combination of $v_1, v_2, v_3$, and substituting these makes it a combination of $w_1, w_2, w_3$.",
          "So $w_1, w_2, w_3$ are independent and span $V$: they are a basis of $V$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Having shown the w's are independent, note that V has dimension 3, since it has a basis of three vectors, and three independent vectors in a space of dimension 3 are a basis.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "If a₁w₁ + a₂w₂ + a₃w₃ = 0 then (a₁ + a₂ + a₃)v₁ + (a₂ + a₃)v₂ + a₃v₃ = 0.",
              "As the v's are independent, a₃ = 0, a₂ + a₃ = 0 and a₁ + a₂ + a₃ = 0, so a₁ = a₂ = a₃ = 0: the w's are independent.",
              "v₁ = w₁, v₂ = w₂ − w₁ and v₃ = w₃ − w₂, so anything the v's span, the w's span: they span V.",
              "So w₁, w₂, w₃ is a basis.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "independence only, with the dimension argument",
            answer: [
              "Suppose a₁w₁ + a₂w₂ + a₃w₃ = 0. Then (a₁ + a₂ + a₃)v₁ + (a₂ + a₃)v₂ + a₃v₃ = 0, so each bracket is 0 because the v's are independent, and a₁ = a₂ = a₃ = 0.",
              "V has dimension 3, since v₁, v₂, v₃ is a basis, and three independent vectors in a space of dimension 3 form a basis.",
              "So w₁, w₂, w₃ is a basis of V.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "spanning never shown",
            answer: [
              "From a₁w₁ + a₂w₂ + a₃w₃ = 0 we get (a₁ + a₂ + a₃)v₁ + (a₂ + a₃)v₂ + a₃v₃ = 0, so all the weights are 0.",
              "So the w's are independent, and therefore a basis.",
            ].join("\n"),
            scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "brackets read as the weights",
            answer: [
              "a₁w₁ + a₂w₂ + a₃w₃ = (a₁ + a₂ + a₃)v₁ + (a₂ + a₃)v₂ + a₃v₃.",
              "If this is 0 then, since w₁, w₂, w₃ are independent, a₁ = a₂ = a₃ = 0.",
              "And v₁ = w₁, v₂ = w₂ − w₁, v₃ = w₃ − w₂, so the w's span V. So they are a basis.",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, strategy: 0, conclusion: 1 },
            failsAt: 2,
            failure: "circular-step",
          },
        ],
        hints: [
          "For independence, write a combination of the w's in terms of the v's.",
          "For spanning, write each v as a combination of the w's.",
        ],
      },
    ),
  }),
  // Dimension.
  written({
    id: "dm-polynomials",
    concept: "la2.dimension",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ba-dimension",
    prompt: "What is the dimension of the space of polynomials of degree at most 4?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "1"],
    explanation: "1, x, x², x³ and x⁴ are a basis: five vectors, so the dimension is 5.",
    hints: ["Write down a basis.", "Do not forget the constant 1."],
    check: "4 + 1",
  }),
  written({
    id: "dm-symmetric",
    concept: "la2.dimension",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ba-dimension",
    prompt: "What is the dimension of the space of symmetric $3 \\times 3$ matrices?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["9", "3", "5"],
    explanation:
      "A symmetric matrix is fixed by its 3 diagonal entries and the 3 above the diagonal, each free: one basis matrix for each, 6 in all.",
    hints: ["Entries below the diagonal copy those above.", "Count the entries you can choose freely."],
    check: "3 + 3",
  }),
  written({
    id: "dm-plane",
    concept: "la2.dimension",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ba-dimension",
    prompt: "What is the dimension of the plane $x - 2y + 3z = 0$ in $\\mathbb{R}^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "y and z can be chosen freely and then x = 2y − 3z: (2, 1, 0) and (−3, 0, 1) are a basis, so dimension 2.",
    hints: ["Which variables can be chosen freely?", "Each free variable gives one basis vector."],
    check: py("len(null([[1, -2, 3]]))"),
  }),
  written({
    id: "dm-span",
    concept: "la2.dimension",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ba-dimension",
    prompt: "What is the dimension of the span of $(1, 2, 3)$, $(2, 4, 6)$ and $(0, 1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "(2, 4, 6) is twice (1, 2, 3), so it adds nothing; (1, 2, 3) and (0, 1, 1) are independent. A basis of the span has two vectors.",
    hints: ["Is any vector a combination of the others?", "Drop it and count what is left."],
    check: py("rank([[1, 2, 0], [2, 4, 1], [3, 6, 1]])"),
  }),
  written({
    id: "dm-kills-ones",
    concept: "la2.dimension",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ba-dimension",
    prompt:
      "What is the dimension of the space of $2 \\times 2$ matrices $A$ with $A\\begin{pmatrix} 1 \\\\ 1 \\end{pmatrix} = \\begin{pmatrix} 0 \\\\ 0 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The condition says each row adds to 0: A has rows (a, −a) and (c, −c). Two free numbers, so a basis of two matrices.",
    hints: ["Write A's entries as a, b, c, d.", "What does the condition say about each row?"],
    check: py("len(null([[1, 1, 0, 0], [0, 0, 1, 1]]))"),
  }),
  written({
    id: "dm-two-roots",
    concept: "la2.dimension",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ba-dimension",
    prompt:
      "What is the dimension of the space of polynomials $p$ of degree at most 3 with $p(1) = 0$ and $p(-1) = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Such a p is (x² − 1)(a + bx) for any a and b: x² − 1 and x³ − x are a basis. Two independent conditions cut the dimension 4 down to 2.",
    hints: ["p has x − 1 and x + 1 as factors.", "What is left to choose?"],
    check: py("len(null([[1, 1, 1, 1], [1, -1, 1, -1]]))"),
  }),
  written({
    id: "dm-rows-zero",
    concept: "la2.dimension",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ba-dimension",
    prompt: "What is the dimension of the space of $3 \\times 3$ matrices whose every row adds to 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "In each row two entries are free and the third is fixed by them, so 3 × 2 = 6 free entries, and one basis matrix for each.",
    hints: ["How many entries of one row can be chosen freely?", "The rows do not affect each other."],
    check: py("len(null([[1, 1, 1, 0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1, 1, 1]]))"),
  }),
  written({
    id: "dm-two-equations",
    concept: "la2.dimension",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ba-dimension",
    prompt:
      "What is the dimension of the space of vectors in $\\mathbb{R}^4$ with $x_1 + x_2 + x_3 + x_4 = 0$ and $x_1 = x_4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "x₂ and x₃ can be chosen freely: then x₁ = x₄ = −(x₂ + x₃)/2. The two conditions are independent, so 4 − 2 = 2.",
    hints: ["Use the second condition to replace x₄.", "How many variables are left free?"],
    check: py("len(null([[1, 1, 1, 1], [1, 0, 0, -1]]))"),
  }),
  written({
    id: "dm-write",
    concept: "la2.dimension",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ba-dimension",
    prompt:
      "Define `basis_of(vectors)`: go through the vectors in order and keep each one that is not a combination of those already kept, using exact `Fraction`s. Return the kept vectors, a basis of the span, and define `dimension(vectors)` as how many are kept. Then print `basis_of([[1, 2, 3], [2, 4, 6], [0, 1, 1], [1, 3, 4]])` and `dimension([[1, 0], [0, 1], [1, 1]])` on one line.",
    question: {
      kind: "code",
      fileName: "basis.py",
      starterCode: `from fractions import Fraction


def basis_of(vectors):
    return vectors


def dimension(vectors):
    return len(vectors)
`,
      tests: `def test_basis():
    expect_equal(basis_of([[1, 1], [2, 2]]), [[1, 1]])
    expect_equal(basis_of([[0, 0, 0], [1, 0, 0]]), [[1, 0, 0]])
    expect_equal(basis_of([[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1]]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]])


def test_dimension():
    expect_equal(dimension([[1, 2], [3, 4]]), 2)
    expect_equal(dimension([[1, 2, 3], [2, 4, 6], [3, 6, 9]]), 1)
    expect_equal(dimension([[0, 0]]), 0)


def test_program():
    expect_equal(output(), "[[1, 2, 3], [0, 1, 1]] 2\\n")
`,
    },
    solution: `from fractions import Fraction


def reduce(v, rows):
    v = [Fraction(x) for x in v]
    for row, c in rows:
        if v[c] != 0:
            factor = v[c] / row[c]
            v = [x - factor * y for x, y in zip(v, row)]
    return v


def basis_of(vectors):
    rows = []
    kept = []
    for v in vectors:
        left = reduce(v, rows)
        c = next((i for i, x in enumerate(left) if x != 0), None)
        if c is not None:
            rows.append((left, c))
            kept.append(v)
    return kept


def dimension(vectors):
    return len(basis_of(vectors))


print(basis_of([[1, 2, 3], [2, 4, 6], [0, 1, 1], [1, 3, 4]]), dimension([[1, 0], [0, 1], [1, 1]]))
`,
    hints: [
      "Keep the kept vectors in an echelon form as you go: reduce each new vector by them.",
      "A vector is a combination of those kept exactly when it reduces to all zeros.",
    ],
  }),
];
