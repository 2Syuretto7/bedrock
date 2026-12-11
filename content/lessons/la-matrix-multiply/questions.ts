import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;
const mul = MUL;

/** The questions written for Matrix multiplication, each served as written. */
export const questions = [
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
  // The laws of matrix algebra.
  written({
    id: "mm-commute",
    concept: "la.matrix-algebra",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "mm-laws",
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
    concept: "la.matrix-algebra",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mm-laws",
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
    id: "mm-zero",
    concept: "la.matrix-algebra",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mm-laws",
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
    id: "mm-write-power",
    concept: "la.matrix-algebra",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mm-laws",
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
    concept: "la.matrix-algebra",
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
  // What a product costs.
  written({
    id: "mm-cost",
    concept: "la.matmul-cost",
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
    id: "mm-chain",
    concept: "la.matmul-cost",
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
  // Multiplying matrices, more.
  written({
    id: "mmul-row",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mm-product",
    prompt:
      "Row 1 of $A$ is $(2, -1, 3)$ and $B = \\begin{pmatrix} 1 & 0 \\\\ 4 & 2 \\\\ -1 & 5 \\end{pmatrix}$. What is the entry in row 1, column 2 of $AB$?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["11", "-2", "15"],
    explanation: "Row 1 of A dotted with column 2 of B, (0, 2, 5): 2 × 0 − 1 × 2 + 3 × 5 = 13.",
    hints: ["Entry (1, 2) uses row 1 of A and column 2 of B.", "Dot them."],
    check: `${MUL("[[2, -1, 3]]", "[[1, 0], [4, 2], [-1, 5]]")}[0][1]`,
  }),
  written({
    id: "mmul-outer",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mm-product",
    prompt:
      "$A$ is the $3 \\times 1$ matrix with entries 1, 2 and 3, and $B$ is the $1 \\times 2$ matrix $\\begin{pmatrix} 4 & 5 \\end{pmatrix}$. What is the entry in row 3, column 1 of $AB$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["15", "4", "32"],
    explanation:
      "AB is 3 × 2, and each entry is a dot product of length 1: row 3 of A, (3), times column 1 of B, (4), which is 12.",
    hints: ["What size is AB?", "Each dot product here has a single pair."],
    check: `${MUL("[[1], [2], [3]]", "[[4, 5]]")}[2][0]`,
  }),
  written({
    id: "mmul-cols",
    concept: "la.matrix-multiply",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mm-product",
    prompt:
      "$A = \\begin{pmatrix} 3 & 2 \\\\ 0 & 5 \\end{pmatrix}$ and column 2 of $B$ is $(1, -1)$. What is the second entry of column 2 of $AB$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["5", "1", "-1"],
    explanation:
      "Column 2 of AB is A times column 2 of B: A(1, −1) = (3 − 2, 0 − 5) = (1, −5). Its second entry is −5.",
    hints: ["Column j of AB is A times column j of B.", "Work out A(1, −1)."],
    check: `${MUL("[[3, 2], [0, 5]]", "[[1], [-1]]")}[1][0]`,
  }),
  written({
    id: "mmul-unknown",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mm-product",
    prompt:
      "$\\begin{pmatrix} 1 & k \\\\ 0 & 1 \\end{pmatrix}\\begin{pmatrix} 2 & 1 \\\\ 3 & 4 \\end{pmatrix} = \\begin{pmatrix} 11 & 13 \\\\ 3 & 4 \\end{pmatrix}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Row 1 of the product is row 1 of the left matrix, (1, k), times the right one: (2 + 3k, 1 + 4k). That is (11, 13) when k = 3, and both entries agree.",
    hints: ["Work out row 1 of the product in terms of k.", "Match it with (11, 13)."],
    check: `next(k for k in range(-9, 10) if ${MUL("[[1, k], [0, 1]]", "[[2, 1], [3, 4]]")} == [[11, 13], [3, 4]])`,
  }),
  written({
    id: "mmul-compose-k",
    concept: "la.matrix-multiply",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mm-product",
    prompt:
      "$S = \\begin{pmatrix} k & 0 \\\\ 0 & 1 \\end{pmatrix}$ stretches the plane across and $R = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ turns it a quarter turn. The product $SR$ sends $(0, 1)$ to $(-6, 0)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "SR does R first: R(0, 1) = (−1, 0), and then S stretches it across to (−k, 0). That is (−6, 0) when k = 6.",
    hints: ["In SR, which map acts first?", "Follow (0, 1) through both."],
    check: `next(k for k in range(-9, 10) if ${MUL(MUL("[[k, 0], [0, 1]]", "[[0, -1], [1, 0]]"), "[[0], [1]]")} == [[-6], [0]])`,
  }),
  // The laws of matrix algebra, more.
  written({
    id: "ma-expand-count",
    concept: "la.matrix-algebra",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mm-laws",
    prompt:
      "$A$ and $B$ are square matrices of one size with $AB \\ne BA$. How many terms has $(A + B)^2$ once expanded and like terms collected?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "2", "1"],
    explanation:
      "(A + B)(A + B) = A² + AB + BA + B². AB and BA are different, so they cannot be collected into 2AB: four terms.",
    hints: ["Multiply out (A + B)(A + B) keeping the order.", "Can AB and BA be added up as like terms?"],
    check: "len({'AA', 'AB', 'BA', 'BB'})",
  }),
  written({
    id: "ma-block",
    concept: "la.matrix-algebra",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "mm-laws",
    prompt:
      "In 2 by 2 blocks, $M = \\begin{pmatrix} I & B \\\\ 0 & I \\end{pmatrix}$ with $B = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, so $M$ is $4 \\times 4$. What is the entry in row 1, column 4 of $M^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "1"],
    explanation:
      "By blocks, M² has top right block I·B + B·I = 2B. Row 1, column 4 of M² is row 1, column 2 of 2B: 2 × 2 = 4.",
    hints: ["Multiply the blocks as if they were entries, keeping order.", "Which block holds row 1, column 4?"],
    check: `(lambda M: ${MUL("M", "M")}[0][3])([[1, 0, 1, 2], [0, 1, 3, 4], [0, 0, 1, 0], [0, 0, 0, 1]])`,
  }),
  written({
    id: "ma-square-zero",
    concept: "la.matrix-algebra",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mm-laws",
    prompt: "For which number $k$ is $\\begin{pmatrix} 2 & 4 \\\\ -1 & k \\end{pmatrix}^2$ the zero matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "The square has rows (4 − 4, 8 + 4k) and (−2 − k, −4 + k²). Its top right entry is 0 only when k = −2, and then the others are 0 too: a matrix that is not zero whose square is.",
    hints: ["Work out the square entry by entry, in terms of k.", "One entry fixes k; check the rest."],
    check: `next(k for k in range(-9, 10) if ${MUL("[[2, 4], [-1, k]]", "[[2, 4], [-1, k]]")} == [[0, 0], [0, 0]])`,
  }),
  written({
    id: "ma-power-pattern",
    concept: "la.matrix-algebra",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mm-laws",
    prompt: "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $A^{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "A² has rows (1, 4) and (0, 1), A³ has (1, 6) and (0, 1): each product adds 2 to the top right entry, so A^k has 2k there and A¹⁰ has 20. A is a shear, and k shears add up.",
    hints: ["Work out A² and A³ and look for the pattern.", "What does each extra factor of A add?"],
    check: `__import__('functools').reduce(lambda X, _: ${MUL("X", "[[1, 2], [0, 1]]")}, range(9), [[1, 2], [0, 1]])[0][1]`,
  }),
  written({
    id: "ma-cancel",
    concept: "la.matrix-algebra",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mm-laws",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$, $B = \\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}$ and $C = \\begin{pmatrix} 1 & k \\\\ 1 & 1 \\end{pmatrix}$. For which number $k$ is $AB = AC$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "AB has rows (3, 2) and (6, 4); AC has rows (3, k + 2) and (6, 2k + 4). They agree when k = 0. Yet C is not B: A cannot be cancelled, because its second row is twice its first.",
    hints: ["Work out AB, and AC in terms of k.", "Match the entries that involve k."],
    check: `next(k for k in range(-9, 10) if ${MUL("[[1, 2], [2, 4]]", "[[3, 0], [0, 1]]")} == ${MUL("[[1, 2], [2, 4]]", "[[1, k], [1, 1]]")})`,
  }),
  // What a product costs, more.
  written({
    id: "mc-triple",
    concept: "la.matmul-cost",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mm-cost",
    prompt:
      "Multiplying two $n \\times n$ matrices the usual way takes $n^3$ multiplications. How many times as many does it take when $n$ is tripled?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    wrong: ["3", "9", "6"],
    explanation: "(3n)³ = 27n³: tripling the size multiplies the work by 3³ = 27.",
    hints: ["Put 3n in place of n.", "Cube the 3."],
    check: "3 ** 3",
  }),
  written({
    id: "mc-square",
    concept: "la.matmul-cost",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mm-cost",
    prompt: "How many multiplications does the usual method take to multiply two $100 \\times 100$ matrices?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000000 },
    wrong: ["10000", "100000000", "20000"],
    explanation: "Each of the 100 × 100 = 10,000 entries is a dot product of 100 pairs: 100³ = 1,000,000.",
    hints: ["How many entries has the product?", "How many multiplications does each take?"],
    check: "100 ** 3",
  }),
  written({
    id: "mc-outer",
    concept: "la.matmul-cost",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mm-cost",
    prompt:
      "How many multiplications does the usual method take to multiply a $50 \\times 1$ matrix by a $1 \\times 40$ matrix?",
    question: { kind: "number" },
    key: { kind: "number", value: 2000 },
    wrong: ["90", "40", "50"],
    explanation: "mnp with m = 50, n = 1 and p = 40: 2,000, one for each entry of the 50 × 40 product.",
    hints: ["Use mnp.", "The inner size is 1."],
    check: "50 * 1 * 40",
  }),
  written({
    id: "mc-best-order",
    concept: "la.matmul-cost",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mm-cost",
    prompt:
      "$A$ is $2 \\times 50$, $B$ is $50 \\times 50$ and $x$ is a vector with 50 entries. How many multiplications does the cheaper of $(AB)x$ and $A(Bx)$ take?",
    question: { kind: "number" },
    key: { kind: "number", value: 2600 },
    explanation:
      "A(Bx): Bx costs 50 × 50 = 2,500 and gives 50 entries, then A times it costs 2 × 50 = 100, so 2,600. (AB)x: AB costs 2 × 50 × 50 = 5,000, then 100 more. The cheaper is 2,600.",
    hints: ["Cost each order step by step.", "A matrix times a vector costs rows × columns."],
    check: "min(50 * 50 + 2 * 50, 2 * 50 * 50 + 2 * 50)",
  }),
  written({
    id: "mc-power",
    concept: "la.matmul-cost",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mm-cost",
    prompt:
      "Squaring again and again gives $A^2, A^4, A^8, \\dots$ one product each. What is the least number of matrix products that gives $A^{20}$ this way, multiplying powers already found?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Four squarings give A², A⁴, A⁸ and A¹⁶, and one more product, A¹⁶A⁴, gives A²⁰ by the associative law: 5 in all, against 19 one factor at a time. Four products reach at most A¹⁶.",
    hints: ["20 = 16 + 4.", "Each product at most doubles the highest power so far."],
    check: "len(bin(20)) - 3 + bin(20).count('1') - 1",
  }),
  written({
    id: "mc-chain-four",
    concept: "la.matmul-cost",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mm-cost",
    prompt:
      "$A$ is $10 \\times 20$, $B$ is $20 \\times 30$, $C$ is $30 \\times 40$ and $D$ is $40 \\times 5$. How many multiplications does $A(B(CD))$ take?",
    question: { kind: "number" },
    key: { kind: "number", value: 10000 },
    explanation:
      "CD costs 30 × 40 × 5 = 6,000 and is 30 × 5. B(CD) costs 20 × 30 × 5 = 3,000 and is 20 × 5. A(B(CD)) costs 10 × 20 × 5 = 1,000. In all, 10,000; ((AB)C)D would take 6,000 + 12,000 + 2,000 = 20,000.",
    hints: ["Work from the inside out, keeping track of each shape.", "Each step costs mnp."],
    check: "30 * 40 * 5 + 20 * 30 * 5 + 10 * 20 * 5",
  }),
  written({
    id: "mc-write",
    concept: "la.matmul-cost",
    mode: "reasoning",
    difficulty: 1,
    slot: "mm-cost",
    prompt:
      'A shape is a pair `(rows, columns)`. Define `cost(a, b)`, the multiplications the usual method takes to multiply matrices of shapes `a` and `b`, raising `ValueError` when the inner sizes differ, and `cheaper(a, b, c)`, which returns `"left"` when $(AB)C$ costs no more than $A(BC)$ and `"right"` otherwise. Then print `cheaper((10, 30), (30, 5), (5, 60))`.',
    question: {
      kind: "code",
      fileName: "chain.py",
      starterCode: `def cost(a, b):
    return 0


def cheaper(a, b, c):
    return "left"
`,
      tests: `def test_cost():
    expect_equal(cost((10, 20), (20, 30)), 6000)
    expect_equal(cost((50, 1), (1, 40)), 2000)
    with expect_raises(ValueError):
        cost((2, 3), (4, 5))


def test_cheaper():
    expect_equal(cheaper((10, 30), (30, 5), (5, 60)), "left")
    expect_equal(cheaper((50, 5), (5, 100), (100, 10)), "right")
    expect_equal(cheaper((2, 2), (2, 2), (2, 2)), "left")
    with expect_raises(ValueError):
        cheaper((2, 3), (3, 4), (5, 6))


def test_program():
    expect_equal(output(), "left\\n")
`,
    },
    solution: `def cost(a, b):
    if a[1] != b[0]:
        raise ValueError("the inner sizes differ")
    return a[0] * a[1] * b[1]


def cheaper(a, b, c):
    left = cost(a, b) + cost((a[0], b[1]), c)
    right = cost(b, c) + cost(a, (b[0], c[1]))
    return "left" if left <= right else "right"


print(cheaper((10, 30), (30, 5), (5, 60)))
`,
    hints: [
      "An m × n matrix times an n × p one costs m × n × p, and the result is m × p.",
      "Cost each order: the first product, then the second, using the shape the first one made.",
    ],
  }),
];
