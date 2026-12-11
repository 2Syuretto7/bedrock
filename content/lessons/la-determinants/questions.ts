import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
const DET3 = (m: string) =>
  `(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))(${m})`;

/** The questions written for Determinants, each served as written. */
export const questions = [
  // The determinant.
  written({
    id: "det-two",
    concept: "la.determinant",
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
    concept: "la.determinant",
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
    id: "det-triangular",
    concept: "la.determinant",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-area",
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
    id: "det-write-turn",
    concept: "la.determinant",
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
  written({
    id: "lu-det",
    concept: "la.determinant",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "det-area",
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
  // Rules for determinants.
  written({
    id: "det-product",
    concept: "la.determinant-rules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-rules",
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
    concept: "la.determinant-rules",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "det-rules",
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
    id: "det-scale",
    concept: "la.determinant-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "det-rules",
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
    concept: "la.determinant-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "det-rules",
    prompt: "$\\det A = 4$. What is $\\det(A^{-1})$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "det(A) × det(A⁻¹) = det(AA⁻¹) = det I = 1, so det(A⁻¹) = 1/4: undoing a map that quadruples areas divides them by 4.",
    hints: ["What is the determinant of AA⁻¹?", "Determinants of products multiply."],
    check: "1 / 4",
  }),
  written({
    id: "tr-det",
    concept: "la.determinant-rules",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "det-rules",
    prompt: "$\\det A = -3$. What is $\\det A^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "9", "0"],
    explanation: "The transpose has the same determinant: det Aᵀ = det A = −3. For a 2 by 2 matrix both are ad − bc.",
    hints: ["Try it on a 2 by 2 matrix."],
    check: "-3",
  }),
  // Cofactors.
  written({
    id: "det-three",
    concept: "la.cofactors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "det-cofactors",
    prompt: "What is $\\det \\begin{pmatrix} 1 & 2 & 0 \\\\ 3 & -1 & 2 \\\\ 0 & 4 & 1 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -15 },
    explanation:
      "Expand along the first row: 1 × ((−1) × 1 − 2 × 4) − 2 × (3 × 1 − 2 × 0) + 0 = 1 × (−9) − 2 × 3 = −15.",
    hints: ["Expand along the first row, with signs +, −, +.", "Each entry is multiplied by a 2 by 2 determinant."],
    check:
      "(lambda m: m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))([[1, 2, 0], [3, -1, 2], [0, 4, 1]])",
  }),
  // More on the determinant.
  written({
    id: "dt-sign",
    concept: "la.determinant",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "det-area",
    prompt:
      "The matrix $\\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$ exchanges the two axes. What is its determinant?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "0", "2"],
    explanation:
      "ad − bc = 0 × 0 − 1 × 1 = −1. Exchanging the axes keeps every area but flips the plane over, as a mirror does, so the size is 1 and the sign is minus.",
    hints: ["Multiply down each diagonal and subtract.", "Does the map keep areas? Does it flip the plane?"],
    check: "0 * 0 - 1 * 1",
  }),
  written({
    id: "dt-volume",
    concept: "la.determinant",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "det-area",
    prompt:
      "Elimination on a $3 \\times 3$ matrix $A$ makes one row exchange and finds the pivots $2$, $-3$ and $1$. A box of volume $2$ goes through $A$. What is the volume of the box that comes out?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "det A = (−1)¹ × 2 × (−3) × 1 = 6, so A multiplies every volume by |6| = 6, and the box of volume 2 comes out with volume 12. A volume is never negative: the sign only says whether the box is flipped.",
    hints: [
      "The determinant is the product of the pivots, with a sign for each exchange.",
      "Volumes scale by the size of the determinant.",
    ],
    check: "abs((-1) ** 1 * 2 * (-3) * 1) * 2",
  }),
  written({
    id: "dt-pivots",
    concept: "la.determinant",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "det-area",
    prompt:
      "For which number $k$ is $\\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 5 & 7 \\\\ 1 & 3 & k \\end{pmatrix}$ singular?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Take 2 × row 1 from row 2 and row 1 from row 3, giving (0, 1, 1) and (0, 1, k − 3); then take the new row 2 from row 3, giving (0, 0, k − 4). The pivots are 1, 1 and k − 4, so the determinant is k − 4, and the matrix is singular when k = 4.",
    hints: ["Eliminate below the first pivot, then below the second.", "The matrix is singular when a pivot is 0."],
    check: `next(k for k in range(-20, 21) if ${DET3("[[1, 2, 3], [2, 5, 7], [1, 3, k]]")} == 0)`,
  }),
  written({
    id: "dt-area-triangle",
    concept: "la.determinant",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "det-area",
    prompt: "What is the area of the triangle with corners $(2, 1)$, $(6, 3)$ and $(3, 5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "From the corner (2, 1) the other two are along (4, 2) and (1, 4). The parallelogram on those sides has area |4 × 4 − 1 × 2| = 14, and the triangle is half of it: 7.",
    hints: ["Take two sides from one corner as vectors.", "The triangle is half the parallelogram on those sides."],
    check: "abs((6 - 2) * (5 - 1) - (3 - 2) * (3 - 1)) / 2",
  }),
  // More on the rules.
  written({
    id: "dr-scale-row",
    concept: "la.determinant-rules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-rules",
    prompt:
      "$A$ is a $3 \\times 3$ matrix with $\\det A = 5$. Row 2 of $A$ is multiplied by $-3$. What is the determinant now?",
    question: { kind: "number" },
    key: { kind: "number", value: -15 },
    wrong: ["-135", "15", "5"],
    explanation:
      "Multiplying one row by −3 multiplies the determinant by −3: 5 × (−3) = −15. Only multiplying all three rows would give (−3)³ × 5 = −135.",
    hints: ["Which rule covers multiplying one row by a number?"],
    check: "-3 * 5",
  }),
  written({
    id: "dr-similar",
    concept: "la.determinant-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "det-rules",
    prompt: "$P$ is invertible, $\\det A = 6$, and $B = P^{-1}AP$. What is $\\det B$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "det B = det P⁻¹ × det A × det P = (1 / det P) × 6 × det P = 6. Whatever P is, it cancels.",
    hints: ["Determinants of products multiply.", "What is det P⁻¹ in terms of det P?"],
    check: `(lambda m: m[0][0] * m[1][1] - m[0][1] * m[1][0])(${MUL(MUL("[[1, -1], [0, 1]]", "[[2, 1], [2, 4]]"), "[[1, 1], [0, 1]]")})`,
  }),
  written({
    id: "dr-elimination",
    concept: "la.determinant-rules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "det-rules",
    prompt:
      "$A$ is a $3 \\times 3$ matrix with $\\det A = 2$. Exchange rows 1 and 3, then multiply the new row 2 by 4, then add 5 times row 1 to row 3. What is the determinant of the result?",
    question: { kind: "number" },
    key: { kind: "number", value: -8 },
    explanation:
      "The exchange changes the sign, giving −2; multiplying a row by 4 multiplies by 4, giving −8; adding a multiple of one row to another changes nothing. The result has determinant −8.",
    hints: ["Take the three steps one at a time.", "Which step leaves the determinant alone?"],
    check: "2 * (-1) * 4 * 1",
  }),
  written({
    id: "det-skew-prove",
    concept: "la.determinant-rules",
    mode: "reasoning",
    difficulty: 1,
    slot: "det-prove",
    ...proof(
      "A square matrix is skew-symmetric when $A^\\mathsf{T} = -A$. Prove that a skew-symmetric $n \\times n$ matrix with $n$ odd has determinant $0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Works out det A in two ways, through the transpose and through −A, and compares them.",
            concepts: ["la.transpose"],
          },
          {
            criterion: "justified",
            guide:
              "Uses det Aᵀ = det A, and det(−A) = (−1)ⁿ det A because −A multiplies each of the n rows by −1, which is −det A because n is odd. Saying det(−A) = −det A with no reason, or without using that n is odd, scores 0.",
            concepts: ["la.determinant-rules"],
          },
          {
            criterion: "conclusion",
            guide: "From det A = −det A concludes 2 det A = 0, so det A = 0, for every such matrix, not one example.",
          },
        ],
        solution: [
          "Since a matrix and its transpose have the same determinant, $\\det A = \\det A^\\mathsf{T} = \\det(-A)$.",
          "The matrix $-A$ is $A$ with each of its $n$ rows multiplied by $-1$, and each such row multiplies the determinant by $-1$, so $\\det(-A) = (-1)^n \\det A = -\\det A$, as $n$ is odd.",
          "So $\\det A = -\\det A$, that is $2\\det A = 0$, and $\\det A = 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "det A = det Aᵀ = det(−A).",
              "−A multiplies each of the n rows by −1, so det(−A) = (−1)ⁿ det A = −det A since n is odd.",
              "So det A = −det A, so 2 det A = 0 and det A = 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "sign rule with no reason",
            answer: ["det A = det Aᵀ = det(−A) = −det A.", "So det A = 0."].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one example",
            answer: [
              "Take the matrix with rows (0, 1, −1), (−1, 0, 1) and (1, −1, 0). It is skew-symmetric and 3 by 3.",
              "Its determinant is 0 × 1 − 1 × (−1) + (−1) × 1 = 0.",
              "So a skew-symmetric matrix of odd size has determinant 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "What is det Aᵀ? And what is det(−A)?",
          "How does multiplying all n rows by −1 change the determinant?",
        ],
      },
    ),
  }),
  // More on cofactors.
  written({
    id: "cf-expand-zero",
    concept: "la.cofactors",
    mode: "fluency",
    difficulty: 0,
    seconds: 80,
    slot: "det-cofactors",
    prompt:
      "What is $\\det \\begin{pmatrix} 1 & 2 & 0 & 3 \\\\ 0 & 0 & 5 & 0 \\\\ 2 & 1 & 0 & 1 \\\\ 0 & 1 & 0 & 2 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["-5", "-1", "25"],
    explanation:
      "Row 2 has one entry that is not 0, the 5 in column 3, with sign (−1)²⁺³ = −1. Crossing out its row and column leaves rows (1, 2, 3), (2, 1, 1) and (0, 1, 2), whose determinant is 1 × 1 − 2 × 4 + 3 × 2 = −1. So the determinant is −5 × (−1) = 5.",
    hints: ["Expand along the row with the most 0s.", "Mind the chessboard sign of the one entry left."],
    check:
      "(lambda m: sum((-1) ** sum(1 for a in range(4) for b in range(a + 1, 4) if p[a] > p[b]) * __import__('math').prod(m[i][p[i]] for i in range(4)) for p in __import__('itertools').permutations(range(4))))([[1, 2, 0, 3], [0, 0, 5, 0], [2, 1, 0, 1], [0, 1, 0, 2]])",
  }),
  written({
    id: "cf-adjugate",
    concept: "la.cofactors",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "det-cofactors",
    prompt:
      "$A = \\begin{pmatrix} 2 & 5 \\\\ 1 & 4 \\end{pmatrix}$ and $C$ is its matrix of cofactors. What is the entry in row 1, column 2 of $C^\\mathsf{T}$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["-1", "5", "1"],
    explanation:
      "Entry (1, 2) of Cᵀ is the cofactor C₂₁: cross out row 2 and column 1 to leave 5, with sign (−1)²⁺¹ = −1, so −5. Without the transpose it would be C₁₂ = −1.",
    hints: ["Entry (1, 2) of Cᵀ is entry (2, 1) of C.", "C₂₁ is the minor M₂₁ with the sign (−1)²⁺¹."],
    check: "[[(-1) ** (i + j) * [[2, 5], [1, 4]][1 - i][1 - j] for j in range(2)] for i in range(2)][1][0]",
  }),
  written({
    id: "cf-count",
    concept: "la.cofactors",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "det-cofactors",
    prompt:
      "A $4 \\times 4$ determinant is expanded by cofactors, and each smaller determinant is expanded again, all the way down to single entries. How many products of four entries does it add up, before any are known to be 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["16", "64", "12"],
    explanation:
      "The first expansion gives 4 terms, each with a 3 by 3 determinant; each of those gives 3 terms, then 2, then 1: 4 × 3 × 2 × 1 = 24 products, one for each way of choosing an entry from every row with no two in the same column.",
    hints: [
      "How many terms does one expansion of a 4 by 4 determinant give?",
      "Each term holds a determinant one size smaller.",
    ],
    check: "len(list(__import__('itertools').permutations(range(4))))",
  }),
  written({
    id: "cf-row-sum",
    concept: "la.cofactors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "det-cofactors",
    prompt:
      "Row 1 of a $3 \\times 3$ matrix $A$ is $(2, 0, -1)$, and the cofactors of that row are $C_{11} = 4$, $C_{12} = 9$ and $C_{13} = 2$. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["10", "15", "-6"],
    explanation:
      "det A = a₁₁C₁₁ + a₁₂C₁₂ + a₁₃C₁₃ = 2 × 4 + 0 × 9 + (−1) × 2 = 6. The cofactors already carry their signs, so nothing more is flipped.",
    hints: ["Multiply each entry of the row by its own cofactor.", "The signs are already inside the cofactors."],
    check: "2 * 4 + 0 * 9 + (-1) * 2",
  }),
  written({
    id: "cf-inverse-entry",
    concept: "la.cofactors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "det-cofactors",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 & 0 \\\\ 3 & 7 & 1 \\\\ 0 & 2 & 3 \\end{pmatrix}$. Use cofactors to find the entry in row 2, column 3 of $A^{-1}$.",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "det A = 1 × (21 − 2) − 2 × (9 − 0) + 0 = 1. Entry (2, 3) of A⁻¹ = Cᵀ / det A is the cofactor C₃₂: cross out row 3 and column 2 to leave rows (1, 0) and (3, 1), with determinant 1 and sign (−1)³⁺² = −1. So the entry is −1 / 1 = −1. Forgetting the transpose gives C₂₃ = −2.",
    hints: ["Find det A first.", "Entry (i, j) of A⁻¹ is C_ji / det A: the indices swap."],
    check: `(lambda a: (-1) ** (3 + 2) * (a[0][0] * a[1][2] - a[0][2] * a[1][0]) / ${DET3("a")})([[1, 2, 0], [3, 7, 1], [0, 2, 3]])`,
  }),
  written({
    id: "cf-alien",
    concept: "la.cofactors",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "det-cofactors",
    prompt:
      "Row 1 of a $3 \\times 3$ matrix $A$ is $(1, 4, 1)$, and the cofactors of row 2 are $C_{21} = 3$, $C_{22} = -1$ and $C_{23}$. Without knowing the rest of $A$, find $C_{23}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Row 1 times the cofactors of row 2 is the expansion along row 2 of the matrix with row 1 copied into row 2, which has two equal rows and so determinant 0: 1 × 3 + 4 × (−1) + 1 × C₂₃ = 0, so C₂₃ = 1.",
    hints: [
      "The proof of the cofactor formula for the inverse multiplies one row by the cofactors of another.",
      "What is that sum when the rows are different?",
    ],
    check: "(lambda A: (-1) ** (2 + 3) * (A[0][0] * A[2][1] - A[0][1] * A[2][0]))([[1, 4, 1], [2, 5, 7], [1, 3, 0]])",
  }),
  written({
    id: "cf-zero-column",
    concept: "la.cofactors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "det-cofactors",
    prompt:
      "For which positive number $x$ is $\\det \\begin{pmatrix} x & 2 & 0 \\\\ 2 & x & 0 \\\\ 1 & 3 & 4 \\end{pmatrix} = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Expand along column 3, which has one entry that is not 0: the 4 in row 3, with sign (−1)³⁺³ = +1. The determinant is 4(x² − 4), which is 0 when x = 2 or x = −2, and the positive one is 2.",
    hints: ["Which column has the most 0s?", "Set what is left equal to 0."],
    check: `next(x for x in range(1, 20) if ${DET3("[[x, 2, 0], [2, x, 0], [1, 3, 4]]")} == 0)`,
  }),
  written({
    id: "cf-write",
    concept: "la.cofactors",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "det-cofactors",
    prompt:
      "A matrix is a list of its rows. Define `minor(m, i, j)`, the matrix left when row `i` and column `j` are crossed out (counting from 0), and `det(m)`, the determinant of a square matrix by cofactor expansion along its first row, a 1 by 1 matrix being its one entry. `det` raises `ValueError` when the matrix is not square. Then print `det([[2, 0, 1], [1, 3, 2], [1, 1, 4]])`.",
    question: {
      kind: "code",
      fileName: "cofactors.py",
      starterCode: `def minor(m, i, j):
    return m


def det(m):
    return 0
`,
      tests: `def test_minor():
    expect_equal(minor([[1, 2], [3, 4]], 0, 1), [[3]])
    expect_equal(minor([[1, 2, 3], [4, 5, 6], [7, 8, 9]], 1, 1), [[1, 3], [7, 9]])


def test_small():
    expect_equal(det([[5]]), 5)
    expect_equal(det([[1, 2], [3, 4]]), -2)
    expect_equal(det([[0, 1], [1, 0]]), -1)


def test_larger():
    expect_equal(det([[1, 2, 0], [2, 5, 1], [0, 1, 3]]), 2)
    expect_equal(det([[1, 2, 0, 3], [0, 0, 5, 0], [2, 1, 0, 1], [0, 1, 0, 2]]), 5)
    expect_equal(det([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 0)


def test_not_square():
    with expect_raises(ValueError):
        det([[1, 2, 3], [4, 5, 6]])


def test_program():
    expect_equal(output(), "18\\n")
`,
    },
    solution: `def minor(m, i, j):
    return [row[:j] + row[j + 1:] for r, row in enumerate(m) if r != i]


def det(m):
    if any(len(row) != len(m) for row in m):
        raise ValueError("a determinant needs a square matrix")
    if len(m) == 1:
        return m[0][0]
    return sum((-1) ** j * m[0][j] * det(minor(m, 0, j)) for j in range(len(m)))


print(det([[2, 0, 1], [1, 3, 2], [1, 1, 4]]))
`,
    hints: [
      "Build the minor from every row but row i, each with entry j sliced out.",
      "Along row 0 the signs are (−1) to the power j, and each term calls det on a smaller matrix.",
    ],
  }),
];
