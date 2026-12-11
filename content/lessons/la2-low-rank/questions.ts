import "server-only";
import { F, py, pyq } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for low-rank approximation and the pseudoinverse, each served as written. */
export const questions = [
  // The best approximation of rank k.
  written({
    id: "ey-error",
    concept: "la2.eckart-young",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lr-best",
    prompt:
      "$A$ has singular values 9, 5, 3 and 1. What is $\\|A - A_2\\|$, the error in the norm of its best approximation of rank 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "1", "4"],
    explanation: "A − A₂ = σ₃u₃v₃ᵀ + σ₄u₄v₄ᵀ, whose largest singular value is σ₃ = 3.",
    hints: ["What is left out of A₂?", "The norm is the largest singular value left out."],
    check: "[9, 5, 3, 1][2]",
  }),
  written({
    id: "ey-frobenius",
    concept: "la2.eckart-young",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lr-best",
    prompt: "A matrix has singular values 6, 2 and 1. What is $\\|A\\|_F^2$, the sum of the squares of its entries?",
    question: { kind: "number" },
    key: { kind: "number", value: 41 },
    wrong: ["9", "81", "36"],
    explanation:
      "The sum of the squares of the entries is the trace of AᵀA, the sum of the squared singular values: 36 + 4 + 1 = 41.",
    hints: ["The sum of the squared entries is the trace of AᵀA.", "Add the squares of the singular values."],
    check: "6 ** 2 + 2 ** 2 + 1 ** 2",
  }),
  written({
    id: "ey-storage",
    concept: "la2.eckart-young",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "lr-best",
    prompt:
      "How many numbers does it take to store $A_3 = \\sigma_1u_1v_1^\\mathsf{T} + \\sigma_2u_2v_2^\\mathsf{T} + \\sigma_3u_3v_3^\\mathsf{T}$ for a $100 \\times 50$ matrix, as its three $\\sigma_i$, $u_i$ and $v_i$?",
    question: { kind: "number" },
    key: { kind: "number", value: 453 },
    wrong: ["5000", "450", "15000"],
    explanation:
      "Each piece needs one σ, a u of 100 numbers and a v of 50: 151 numbers. Three pieces need 453, against 5000 for the whole matrix.",
    hints: ["How long is each uᵢ, and each vᵢ?", "Count one piece, then multiply by 3."],
    check: "3 * (100 + 50 + 1)",
  }),
  written({
    id: "ey-share",
    concept: "la2.eckart-young",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lr-best",
    prompt:
      "$A$ has singular values 4, 2, 1 and 1. What share of $\\|A\\|_F^2$ does its best approximation of rank one keep?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{11}" },
    wrong: ["\\frac{1}{2}", "\\frac{3}{11}", "\\frac{4}{11}"],
    explanation: "A₁ keeps σ₁² = 16 of σ₁² + σ₂² + σ₃² + σ₄² = 22, a share of 16/22 = 8/11.",
    hints: ["‖A‖_F² is the sum of the squared singular values.", "A₁ keeps only σ₁²."],
    check: `${F}(16, 16 + 4 + 1 + 1)`,
  }),
  written({
    id: "ey-diagonal",
    concept: "la2.eckart-young",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lr-best",
    prompt:
      "$B$ is the matrix of rank one closest to $A = \\begin{pmatrix} 2 & 0 & 0 \\\\ 0 & 7 & 0 \\\\ 0 & 0 & 3 \\end{pmatrix}$. What is the sum of all the entries of $B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The SVD of a diagonal matrix with positive entries uses the axes: σ₁ = 7 with u₁ = v₁ = (0, 1, 0). So B = 7u₁v₁ᵀ has a single entry 7, in the middle.",
    hints: ["What are the singular values and vectors of a diagonal matrix?", "Keep only the largest piece."],
    check: "max(2, 7, 3)",
  }),
  written({
    id: "ey-closest",
    concept: "la2.eckart-young",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lr-best",
    prompt:
      "What is the least value of $\\|A - B\\|_F^2$ over matrices $B$ of rank one, for $A = \\begin{pmatrix} 0 & 6 & 0 \\\\ 2 & 0 & 0 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "AᵀA is diagonal with entries 4, 36 and 0, so the singular values are 6 and 2. By Eckart–Young the least error is σ₂² = 4, with B keeping only the 6.",
    hints: [
      "Find the singular values: what is AᵀA?",
      "The least error is the sum of the squares of the singular values left out.",
    ],
    check: py(
      "sum(sorted([mul(T([[0, 6, 0], [2, 0, 0]]), [[0, 6, 0], [2, 0, 0]])[i][i] for i in range(3)], reverse=True)[1:])",
    ),
  }),
  written({
    id: "ey-recover",
    concept: "la2.eckart-young",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "lr-best",
    prompt:
      "A $4 \\times 4$ matrix has $\\|A\\| = 8$, $\\|A - A_1\\| = 5$ and $\\|A - A_2\\| = 2$, and $A_3 = A$. What is $\\|A\\|_F^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 93 },
    explanation: "The norms give σ₁ = 8, σ₂ = 5 and σ₃ = 2, and A₃ = A means σ₄ = 0. So ‖A‖_F² = 64 + 25 + 4 = 93.",
    hints: ["‖A − Aₖ‖ = σₖ₊₁.", "‖A‖_F² is the sum of the squared singular values."],
    check: "8 ** 2 + 5 ** 2 + 2 ** 2",
  }),
  written({
    id: "ey-identity",
    concept: "la2.eckart-young",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lr-best",
    prompt: "How close, in the norm, can a matrix of rank one come to the $3 \\times 3$ identity matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The identity has singular values 1, 1 and 1. By Eckart–Young the least error of rank one is σ₂ = 1, reached by any qqᵀ with q a unit vector.",
    hints: ["What are the singular values of I?", "The least error of rank one is σ₂."],
    check: "[1, 1, 1][1]",
  }),
  written({
    id: "ey-code",
    concept: "la2.eckart-young",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lr-best",
    prompt:
      "Define `truncate(layers, k)`: `layers` is a list of triples `(sigma, u, v)`, largest `sigma` first, with `u` and `v` lists of numbers. Return $A_k = \\sigma_1u_1v_1^\\mathsf{T} + \\dots + \\sigma_ku_kv_k^\\mathsf{T}$ as a list of rows. Define `frobenius_squared(a)`, the sum of the squares of the entries of `a`. Then print `frobenius_squared(truncate([(10, [Fraction(3, 5), Fraction(4, 5)], [1, 0]), (5, [Fraction(-4, 5), Fraction(3, 5)], [0, 1])], 1))`.",
    question: {
      kind: "code",
      fileName: "truncate.py",
      starterCode: `from fractions import Fraction


def truncate(layers, k):
    return []


def frobenius_squared(a):
    return 0
`,
      tests: `def test_no_layers_kept():
    expect_equal(truncate([(3, [1, 0], [0, 1])], 0), [[0, 0], [0, 0]])


def test_one_layer():
    expect_equal(truncate([(3, [1, 0], [0, 1])], 1), [[0, 3], [0, 0]])


def test_two_layers():
    layers = [(5, [Fraction(3, 5), Fraction(4, 5)], [1, 0]), (2, [Fraction(-4, 5), Fraction(3, 5)], [0, 1])]
    expect_equal(truncate(layers, 1), [[3, 0], [4, 0]])
    expect_equal(truncate(layers, 2), [[3, Fraction(-8, 5)], [4, Fraction(6, 5)]])


def test_frobenius():
    expect_equal(frobenius_squared([[3, 0], [4, 5]]), 50)


def test_error_is_what_is_dropped():
    layers = [
        (6, [Fraction(3, 5), Fraction(4, 5)], [Fraction(5, 13), Fraction(12, 13)]),
        (2, [Fraction(-4, 5), Fraction(3, 5)], [Fraction(-12, 13), Fraction(5, 13)]),
    ]
    full = truncate(layers, 2)
    one = truncate(layers, 1)
    gap = [[x - y for x, y in zip(r, s)] for r, s in zip(full, one)]
    expect_equal(frobenius_squared(gap), 4)


def test_program():
    expect_equal(output(), "100\\n")
`,
    },
    solution: `from fractions import Fraction


def truncate(layers, k):
    rows, cols = len(layers[0][1]), len(layers[0][2])
    a = [[0] * cols for _ in range(rows)]
    for sigma, u, v in layers[:k]:
        for i in range(rows):
            for j in range(cols):
                a[i][j] += sigma * u[i] * v[j]
    return a


def frobenius_squared(a):
    return sum(x * x for row in a for x in row)


print(frobenius_squared(truncate([(10, [Fraction(3, 5), Fraction(4, 5)], [1, 0]), (5, [Fraction(-4, 5), Fraction(3, 5)], [0, 1])], 1)))
`,
    hints: [
      "Start from a zero matrix with as many rows as u has entries and as many columns as v has.",
      "Add σuᵢvⱼ to entry (i, j) for each of the first k layers.",
    ],
  }),
  // The pseudoinverse.
  written({
    id: "pi-diagonal",
    concept: "la2.pseudoinverse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "lr-pseudo",
    prompt:
      "What is the sum of the diagonal entries of $A^+$ for $A = \\begin{pmatrix} 4 & 0 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 2 \\end{pmatrix}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{4}" },
    wrong: ["6", "\\frac{1}{6}", "\\frac{1}{4}"],
    explanation:
      "A⁺ inverts the entries that are not zero and leaves the zero alone: its diagonal is 1/4, 0 and 1/2, adding to 3/4.",
    hints: ["Invert each diagonal entry that is not zero.", "A zero stays zero."],
    check: pyq("sum(pinv([[4, 0, 0], [0, 0, 0], [0, 0, 2]])[i][i] for i in range(3))"),
  }),
  written({
    id: "pi-sigma",
    concept: "la2.pseudoinverse",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lr-pseudo",
    prompt: "A $3 \\times 2$ matrix $A$ has singular values 5 and 2. What is the largest singular value of $A^+$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    wrong: ["5", "\\frac{1}{5}", "2"],
    explanation:
      "A⁺ = VΣ⁺Uᵀ has singular values 1/5 and 1/2. The largest is 1/2, from the smallest singular value of A.",
    hints: ["Σ⁺ holds the reciprocals of the singular values.", "Which reciprocal is largest?"],
    check: `${F}(1, 2)`,
  }),
  written({
    id: "pi-shape",
    concept: "la2.pseudoinverse",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lr-pseudo",
    prompt: "$A$ is a $3 \\times 5$ matrix. How many rows does $A^+$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "15", "8"],
    explanation: "A⁺ = VΣ⁺Uᵀ is n × m, here 5 × 3: it takes a vector of 3 entries, like b, back to one of 5, like x.",
    hints: ["A⁺b must be a vector x with as many entries as A has columns.", "So A⁺ is n × m."],
    check: py("len(pinv([[1, 0, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 0, 0]]))"),
  }),
  written({
    id: "pi-rank",
    concept: "la2.pseudoinverse",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "lr-pseudo",
    prompt: "$A$ is a $6 \\times 4$ matrix of rank 3. What is the rank of $A^+A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "6", "1"],
    explanation: "A⁺A is the projection onto the row space, which has dimension 3, the rank.",
    hints: ["A⁺A is a projection.", "Onto which subspace, and of what dimension?"],
    check: py(
      "rank(mul(pinv([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0], [2, 0, 1, 0]]), [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0], [2, 0, 1, 0]]))",
    ),
  }),
  written({
    id: "pi-row",
    concept: "la2.pseudoinverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lr-pseudo",
    prompt: "What is $x_3$ in the shortest solution of $x_1 - x_2 + 2x_3 = 12$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The shortest solution lies along the row (1, −1, 2): x⁺ = Aᵀ(AAᵀ)⁻¹ × 12 = (1, −1, 2) × 12/6 = (2, −2, 4). So x₃ = 4.",
    hints: ["The shortest solution lies in the row space.", "Try x = t(1, −1, 2) and solve for t."],
    check: py("pinv_solve([[1, -1, 2]], [12])[2]"),
  }),
  written({
    id: "pi-singular",
    concept: "la2.pseudoinverse",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "lr-pseudo",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$ and $b = (5, 0)$, so $A^\\mathsf{T}A$ is singular. What is the first entry of $x^+ = A^+b$? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{5}" },
    explanation:
      "A = (1, 2)(1, 2)ᵀ has σ₁ = 5 with u₁ = v₁ = (1, 2)/√5, so A⁺ = (1/5)v₁u₁ᵀ = (1/25)A. Then A⁺b = (5, 10)/25 = (1/5, 2/5).",
    hints: ["A has rank one: write it as σ₁u₁v₁ᵀ.", "A⁺ = (1/σ₁)v₁u₁ᵀ."],
    check: pyq("pinv_solve([[1, 2], [2, 4]], [5, 0])[0]"),
  }),
  written({
    id: "pi-trace",
    concept: "la2.pseudoinverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lr-pseudo",
    prompt: "What is the trace of $AA^+$ for a $5 \\times 3$ matrix $A$ of rank 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "AA⁺ = UΣΣ⁺Uᵀ, and ΣΣ⁺ is diagonal with r = 2 ones and the rest zeros. The trace is the same for similar matrices, so it is 2: the trace of a projection is its rank.",
    hints: ["AA⁺ is the projection onto the column space.", "Write it as U(ΣΣ⁺)Uᵀ and take the trace."],
    check: py(
      "sum(mul([[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 0], [3, 1, 0]], pinv([[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 0], [3, 1, 0]]))[i][i] for i in range(5))",
    ),
  }),
  written({
    id: "pi-column",
    concept: "la2.pseudoinverse",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lr-pseudo",
    prompt:
      "$A$ is the $3 \\times 1$ matrix whose one column is $(2, 3, 6)$. What is the sum of the entries of $A^+$? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{11}{49}" },
    explanation: "The column is independent, so A⁺ = (AᵀA)⁻¹Aᵀ = (2, 3, 6)/49, a row. Its entries add to 11/49.",
    hints: ["One column is independent: use (AᵀA)⁻¹Aᵀ.", "AᵀA is the length squared of the column."],
    check: pyq("sum(pinv([[2], [3], [6]])[0])"),
  }),
  written({
    id: "pi-prove",
    concept: "la2.pseudoinverse",
    mode: "reasoning",
    difficulty: 1,
    slot: "lr-prove",
    ...proof("$A$ is any matrix and $P = AA^+$. Prove that $P$ is symmetric and that $P^2 = P$.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "Uses A = UΣVᵀ and A⁺ = VΣ⁺Uᵀ, with U and V orthogonal, so UᵀU = I and VᵀV = I, and Σ⁺ holding 1/σᵢ where Σ holds σᵢ.",
          concepts: ["la2.pseudoinverse", "la2.svd"],
        },
        {
          criterion: "strategy",
          guide: "Simplifies P to U(ΣΣ⁺)Uᵀ, or uses AA⁺A = A, and reads both facts from that.",
          concepts: ["la2.pseudoinverse"],
        },
        {
          criterion: "justified",
          guide:
            "Shows ΣΣ⁺ is the m × m diagonal matrix D with r ones and then zeros, so Dᵀ = D and D² = D; then Pᵀ = UDᵀUᵀ = P and P² = UDUᵀUDUᵀ = UD²Uᵀ = P.",
          concepts: ["la2.projection-matrices", "la2.orthonormal"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes both: P is symmetric and P² = P, so P is a projection.",
        },
      ],
      solution: [
        "Write $A = U\\Sigma V^\\mathsf{T}$, so $A^+ = V\\Sigma^+U^\\mathsf{T}$, with $U^\\mathsf{T}U = I$ and $V^\\mathsf{T}V = I$.",
        "Then $P = U\\Sigma V^\\mathsf{T}V\\Sigma^+U^\\mathsf{T} = UDU^\\mathsf{T}$ with $D = \\Sigma\\Sigma^+$.",
        "$D$ is $m \\times m$ and diagonal, with $\\sigma_i \\cdot \\tfrac{1}{\\sigma_i} = 1$ in its first $r$ places and 0 in the rest; so $D^\\mathsf{T} = D$ and $D^2 = D$.",
        "So $P^\\mathsf{T} = UD^\\mathsf{T}U^\\mathsf{T} = UDU^\\mathsf{T} = P$, and $P^2 = UDU^\\mathsf{T}UDU^\\mathsf{T} = UD^2U^\\mathsf{T} = P$. $\\blacksquare$",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "A = UΣVᵀ and A⁺ = VΣ⁺Uᵀ, with U and V orthogonal.",
            "P = UΣVᵀVΣ⁺Uᵀ = U(ΣΣ⁺)Uᵀ. ΣΣ⁺ is diagonal with r ones and then zeros; call it D. Then Dᵀ = D and D² = D.",
            "Pᵀ = UDᵀUᵀ = UDUᵀ = P, and P² = UD(UᵀU)DUᵀ = UD²Uᵀ = P.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "through AA⁺A = A",
          answer: [
            "With A = UΣVᵀ and A⁺ = VΣ⁺Uᵀ, AA⁺A = UΣΣ⁺ΣVᵀ = UΣVᵀ = A, since ΣΣ⁺Σ = Σ: each σᵢ times 1/σᵢ times σᵢ is σᵢ, and the zeros stay zero.",
            "So P² = (AA⁺A)A⁺ = AA⁺ = P.",
            "And P = U(ΣΣ⁺)Uᵀ, where ΣΣ⁺ is diagonal, so Pᵀ = U(ΣΣ⁺)ᵀUᵀ = P.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "independent columns assumed",
          answer: [
            "A⁺ = (AᵀA)⁻¹Aᵀ, so P = A(AᵀA)⁻¹Aᵀ.",
            "Pᵀ = A((AᵀA)⁻¹)ᵀAᵀ = A(AᵀA)⁻¹Aᵀ = P, and P² = A(AᵀA)⁻¹(AᵀA)(AᵀA)⁻¹Aᵀ = P.",
          ].join("\n"),
          scores: { definitions: 1, strategy: 1, justified: 1, conclusion: 1 },
          failsAt: 1,
          failure: "missing-case",
        },
        {
          label: "A⁺A taken as I",
          answer: [
            "P² = A(A⁺A)A⁺ = AIA⁺ = AA⁺ = P, since A⁺A = I.",
            "And P is symmetric because A⁺ is the transpose of A.",
          ].join("\n"),
          scores: { definitions: 0, strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 1,
          failure: "unjustified-step",
        },
      ],
      hints: ["Write A and A⁺ through the SVD and multiply.", "What is the product ΣΣ⁺?"],
    }),
  }),
];
