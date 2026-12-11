import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for the transpose and symmetric matrices, each served as written. */
export const questions = [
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
  // Symmetric matrices.
  written({
    id: "tr-shape",
    concept: "la.symmetric",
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
    id: "tr-symmetric",
    concept: "la.symmetric",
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
    id: "tr-gram",
    concept: "la.symmetric",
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
    id: "tr-lengths",
    concept: "la.symmetric",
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
    concept: "la.symmetric",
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
    concept: "la.symmetric",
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
  // More on the transpose.
  written({
    id: "tp-sum",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "tr-rules",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 5 & 3 \\end{pmatrix}$. What is the entry in row 1, column 2 of $A + A^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["4", "10", "2"],
    explanation:
      "Entry (1, 2) of Aᵀ is entry (2, 1) of A, which is 5, so the sum has 2 + 5 = 7 there. A + Aᵀ is always symmetric.",
    hints: ["Entry (1, 2) of Aᵀ is entry (2, 1) of A.", "Add the two entries."],
    check: `[[1 + 1, 2 + 5], [5 + 2, 3 + 3]][0][1]`,
  }),
  written({
    id: "tp-inverse",
    concept: "la.transpose",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tr-rules",
    prompt:
      "$A^{-1} = \\begin{pmatrix} 2 & 1 \\\\ 7 & 4 \\end{pmatrix}$. What is the entry in row 1, column 2 of $(A^\\mathsf{T})^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["1", "-7", "4"],
    explanation: "(Aᵀ)⁻¹ = (A⁻¹)ᵀ, so its entry (1, 2) is entry (2, 1) of A⁻¹, which is 7.",
    hints: ["The inverse of the transpose is the transpose of the inverse.", "Turn A⁻¹ over its diagonal."],
    check: `(lambda inv: ${MUL("[[4, -1], [-7, 2]]", "[[2, 1], [7, 4]]")} == [[1, 0], [0, 1]] and [list(c) for c in zip(*inv)][0][1])([[2, 1], [7, 4]])`,
  }),
  written({
    id: "tp-permutation",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "tr-rules",
    prompt:
      "$P = \\begin{pmatrix} 0 & 0 & 1 & 0 \\\\ 1 & 0 & 0 & 0 \\\\ 0 & 0 & 0 & 1 \\\\ 0 & 1 & 0 & 0 \\end{pmatrix}$. In which column does row 2 of $P^{-1}$ have its 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "For a permutation matrix, P⁻¹ = Pᵀ, so row 2 of P⁻¹ is column 2 of P, (0, 0, 0, 1). Its 1 is in place 4.",
    hints: ["What is the inverse of a permutation matrix?", "Row 2 of Pᵀ is column 2 of P."],
    check: `next(c + 1 for c in range(4) if [list(col) for col in zip(*[[0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 1, 0, 0]])][1][c] == 1)`,
  }),
  written({
    id: "tp-prove",
    concept: "la.transpose",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Let $A$ be an invertible square matrix. Prove that $A^\\mathsf{T}$ is invertible and $(A^\\mathsf{T})^{-1} = (A^{-1})^\\mathsf{T}$. You may use $(BC)^\\mathsf{T} = C^\\mathsf{T}B^\\mathsf{T}$ and $I^\\mathsf{T} = I$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows that (A⁻¹)ᵀ is an inverse of Aᵀ by checking both products with Aᵀ are I, as the definition of the inverse asks.",
            concepts: ["la.inverse"],
          },
          {
            criterion: "justified",
            guide:
              "Each product is worked by the rule for the transpose of a product: Aᵀ(A⁻¹)ᵀ = (A⁻¹A)ᵀ = Iᵀ = I and (A⁻¹)ᵀAᵀ = (AA⁻¹)ᵀ = Iᵀ = I, with the order reversed correctly.",
            concepts: ["la.transpose"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that Aᵀ is invertible with inverse (A⁻¹)ᵀ, which is the one inverse it has.",
          },
        ],
        solution: [
          "By the rule for products, $A^\\mathsf{T}(A^{-1})^\\mathsf{T} = (A^{-1}A)^\\mathsf{T} = I^\\mathsf{T} = I$.",
          "In the same way, $(A^{-1})^\\mathsf{T}A^\\mathsf{T} = (AA^{-1})^\\mathsf{T} = I^\\mathsf{T} = I$.",
          "So $(A^{-1})^\\mathsf{T}$ undoes $A^\\mathsf{T}$ on both sides: $A^\\mathsf{T}$ is invertible, and since an inverse is unique, $(A^\\mathsf{T})^{-1} = (A^{-1})^\\mathsf{T}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Aᵀ(A⁻¹)ᵀ = (A⁻¹A)ᵀ = Iᵀ = I.",
              "(A⁻¹)ᵀAᵀ = (AA⁻¹)ᵀ = Iᵀ = I.",
              "So (A⁻¹)ᵀ is the inverse of Aᵀ.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one side only",
            answer: ["Aᵀ(A⁻¹)ᵀ = (A⁻¹A)ᵀ = I.", "So (Aᵀ)⁻¹ = (A⁻¹)ᵀ."].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "order not reversed",
            answer: ["Aᵀ(A⁻¹)ᵀ = (AA⁻¹)ᵀ = I, and (A⁻¹)ᵀAᵀ = (A⁻¹A)ᵀ = I.", "So (A⁻¹)ᵀ is the inverse of Aᵀ."].join(
              "\n",
            ),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["What two products must equal I?", "Write each as the transpose of a product."],
      },
    ),
  }),
  // More on symmetric matrices.
  written({
    id: "sy-count",
    concept: "la.symmetric",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "tr-symmetric",
    prompt: "A symmetric $4 \\times 4$ matrix is fixed once how many of its entries are known?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["16", "8", "6"],
    explanation:
      "The 4 on the diagonal and the 6 above it fix the rest, since each entry below the diagonal mirrors one above: 4 + 6 = 10.",
    hints: ["Entries below the diagonal mirror those above.", "Count the diagonal and the entries above it."],
    check: "sum(1 for i in range(4) for j in range(4) if j >= i)",
  }),
  written({
    id: "sy-outer",
    concept: "la.symmetric",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "tr-symmetric",
    prompt: "$x = (1, -2, 3)$, as a column. What is the entry in row 2, column 3 of $xx^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["6", "-2", "14"],
    explanation:
      "xxᵀ is a column times a row, a 3 × 3 matrix with xᵢxⱼ in row i, column j: (−2) × 3 = −6. It is symmetric, and xᵀx = 14 is a single number.",
    hints: ["What size is xxᵀ?", "Entry (i, j) is xᵢ times xⱼ."],
    check: `${MUL("[[1], [-2], [3]]", "[[1, -2, 3]]")}[1][2]`,
  }),
  written({
    id: "sy-product",
    concept: "la.symmetric",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "tr-symmetric",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 1 \\end{pmatrix}$ and $B = \\begin{pmatrix} 1 & 0 \\\\ 0 & 2 \\end{pmatrix}$ are symmetric. What is the entry in row 1, column 2 of $AB$ minus the entry in row 2, column 1 of $AB$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "AB has rows (1, 4) and (2, 2), so the difference is 4 − 2 = 2: the product of two symmetric matrices need not be symmetric. Indeed (AB)ᵀ = BᵀAᵀ = BA, which is AB only when they commute.",
    hints: ["Work out AB.", "Compare the two entries either side of the diagonal."],
    check: `(lambda P: P[0][1] - P[1][0])(${MUL("[[1, 2], [2, 1]]", "[[1, 0], [0, 2]]")})`,
  }),
];
