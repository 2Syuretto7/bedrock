import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for LU factorisation, each served as written. */
export const questions = [
  // A = LU.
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
      "Row 2 minus 2 times row 1 is (6 − 6, 5 − 2) = (0, 3), and that is row 2 of U. So U has rows (3, 1) and (0, 3), with the pivots 3 and 3 on its diagonal.",
    hints: ["Do the one elimination step.", "U is what is left."],
    check: "5 - (6 / 3) * 1",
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
    slot: "lu-factor",
    version: "2",
    prompt:
      "$A = \\begin{pmatrix} 0 & 1 & 2 \\\\ 1 & 1 & 1 \\\\ 2 & 3 & 5 \\end{pmatrix}$ needs its first two rows exchanged before elimination, so $PA = LU$. What is the entry in row 3, column 2 of $L$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "After the exchange, PA has rows (1, 1, 1), (0, 1, 2) and (2, 3, 5). Row 2 needs nothing taken away, so l₂₁ = 0; row 3 minus 2 × row 1 is (0, 1, 3), so l₃₁ = 2; then row 3 minus 1 × row 2 is (0, 0, 1), so l₃₂ = 1.",
    hints: [
      "Exchange the rows first, then eliminate as usual.",
      "L keeps the multiplier used to clear row 3 in column 2.",
    ],
    check:
      "(lambda A: [A[2][j] - (A[2][0] / A[0][0]) * A[0][j] for j in range(3)][1] / A[1][1])([[1, 1, 1], [0, 1, 2], [2, 3, 5]])",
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
  // Solving with L and U.
  written({
    id: "lu-forward",
    concept: "la.lu-solve",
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
    concept: "la.lu-solve",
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
    concept: "la.lu-solve",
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
    id: "lu-break-even",
    concept: "la.lu-solve",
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
  // More on A = LU.
  written({
    id: "lu-unit",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "lu-factor",
    prompt:
      "$L$ is the $4 \\times 4$ unit lower triangular matrix of an $LU$ factorisation. How many of its entries can differ from those of the identity?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["10", "16", "4"],
    explanation:
      "Its diagonal is all 1s and everything above it is 0, as in I. Only the entries below the diagonal, 3 + 2 + 1 = 6 of them, hold multipliers.",
    hints: ["What is fixed on and above the diagonal?", "Count the places below the diagonal."],
    check: "sum(1 for i in range(4) for j in range(4) if j < i)",
  }),
  written({
    id: "lu-exchange",
    concept: "la.lu",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-factor",
    prompt:
      "$A = \\begin{pmatrix} 0 & 3 \\\\ 2 & 1 \\end{pmatrix}$ has no $LU$ factorisation until its rows are exchanged: $PA = LU$. What is the entry in row 2, column 2 of $U$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "0", "-3"],
    explanation:
      "PA has rows (2, 1) and (0, 3), which is already upper triangular: nothing needs clearing, so L = I and U = PA, with 3 in row 2, column 2.",
    hints: ["Exchange the rows first.", "Is anything left to clear?"],
    check: "[[2, 1], [0, 3]][1][1]",
  }),
  written({
    id: "lu-steps-mixed",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "lu-factor",
    prompt:
      "Elimination on a $3 \\times 3$ matrix uses the multipliers $\\ell_{21} = 2$, $\\ell_{31} = -1$ and $\\ell_{32} = 3$. The matrix $E = E_{32}E_{31}E_{21}$ turns $A$ into $U$. What is the entry in row 3, column 1 of $E$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "E₃₁E₂₁ has rows (1, 0, 0), (−2, 1, 0) and (1, 0, 1). E₃₂ then takes 3 times its row 2 from its row 3: (1, 0, 1) − 3 × (−2, 1, 0) = (7, −3, 1). So E has 7 there, mixing the multipliers, while L = E⁻¹ has simply ℓ₃₁ = −1.",
    hints: ["E is the steps themselves, the first nearest A.", "Apply the steps to I in turn and watch row 3."],
    check: `${MUL("[[1, 0, 0], [0, 1, 0], [0, -3, 1]]", MUL("[[1, 0, 0], [0, 1, 0], [1, 0, 1]]", "[[1, 0, 0], [-2, 1, 0], [0, 0, 1]]"))}[2][0]`,
  }),
  written({
    id: "lu-prove",
    concept: "la.lu",
    mode: "reasoning",
    difficulty: 1,
    slot: "lu-prove",
    ...proof(
      "Let $A = LU$, where $L$ is $n \\times n$ unit lower triangular and $U$ is $n \\times n$ upper triangular with $u_{11} \\ne 0$. Prove that row 1 of $U$ is row 1 of $A$, and that $\\ell_{i1} = \\frac{a_{i1}}{a_{11}}$ for every $i$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the shapes exactly: row 1 of L is (1, 0, …, 0), as l₁₁ = 1 and everything above the diagonal is 0; column 1 of U is (u₁₁, 0, …, 0), as everything below the diagonal is 0.",
            concepts: ["la.lu"],
          },
          {
            criterion: "justified",
            guide:
              "Row 1 of LU is row 1 of L times U, the combination of U's rows with coefficients 1, 0, …, 0, so it is row 1 of U. Column 1 of LU is L times column 1 of U, which is u₁₁ times column 1 of L, so aᵢ₁ = lᵢ₁u₁₁.",
            concepts: ["la.matrix-multiply"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes row 1 of U = row 1 of A, so u₁₁ = a₁₁ ≠ 0, and then lᵢ₁ = aᵢ₁/u₁₁ = aᵢ₁/a₁₁.",
          },
        ],
        solution: [
          "Row 1 of $L$ is $(1, 0, \\dots, 0)$: $\\ell_{11} = 1$ and every entry above the diagonal is 0.",
          "Row 1 of $A = LU$ is row 1 of $L$ times $U$, the combination of the rows of $U$ with coefficients $1, 0, \\dots, 0$, which is row 1 of $U$. In particular $a_{11} = u_{11} \\ne 0$.",
          "Column 1 of $U$ is $(u_{11}, 0, \\dots, 0)$, as every entry below the diagonal is 0. Column 1 of $A$ is $L$ times column 1 of $U$, which is $u_{11}$ times column 1 of $L$.",
          "So $a_{i1} = \\ell_{i1}u_{11} = \\ell_{i1}a_{11}$, and dividing by $a_{11} \\ne 0$ gives $\\ell_{i1} = \\frac{a_{i1}}{a_{11}}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Row 1 of L is (1, 0, …, 0), so row 1 of LU is row 1 of U. So row 1 of A is row 1 of U, and a₁₁ = u₁₁.",
              "Column 1 of U is (u₁₁, 0, …, 0), so column 1 of LU is u₁₁ times column 1 of L.",
              "So aᵢ₁ = lᵢ₁u₁₁ = lᵢ₁a₁₁, and lᵢ₁ = aᵢ₁/a₁₁, as a₁₁ = u₁₁ ≠ 0.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "never says why a11 is not 0",
            answer: [
              "Row 1 of LU is row 1 of U, since row 1 of L is (1, 0, …, 0).",
              "Column 1 of LU is u₁₁ times column 1 of L.",
              "So lᵢ₁ = aᵢ₁/a₁₁.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "quotes the method",
            answer: [
              "Elimination keeps row 1 as it is, so row 1 of U is row 1 of A.",
              "The multiplier for row i is aᵢ₁/a₁₁, and L stores the multipliers.",
              "So lᵢ₁ = aᵢ₁/a₁₁.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "What does row 1 of L look like? Row 1 of LU is row 1 of L times U.",
          "What does column 1 of U look like? Column 1 of LU is L times column 1 of U.",
        ],
      },
    ),
  }),
  // More on solving with L and U.
  written({
    id: "ls-back",
    concept: "la.lu-solve",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lu-solve",
    prompt: "$U = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$ and $y = (5, 6)$. Solving $Ux = y$, what is $x_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["2.5", "2", "3"],
    explanation: "From the bottom up: 3x₂ = 6 gives x₂ = 2, then 2x₁ + 2 = 5 gives x₁ = 1.5.",
    hints: ["Start with the last row.", "Put x₂ into the first row."],
    check: "(5 - 1 * (6 / 3)) / 2",
  }),
  written({
    id: "ls-steps",
    concept: "la.lu-solve",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lu-solve",
    prompt:
      "Solving $Ly = b$ from the top down, for a $4 \\times 4$ unit lower triangular $L$, how many multiplications does it take?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["16", "10", "4"],
    explanation:
      "Row i uses the i − 1 values already found, one multiplication each, and needs no division as the diagonal is 1: 0 + 1 + 2 + 3 = 6, about n²/2.",
    hints: ["How many earlier unknowns does row i use?", "Add them up for the four rows."],
    check: "sum(range(4))",
  }),
  written({
    id: "ls-inverse-columns",
    concept: "la.lu-solve",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lu-solve",
    prompt:
      "$A = LU$ is known for a $100 \\times 100$ matrix. Finding all of $A^{-1}$ means solving with $L$ and $U$ once for each column. About how many multiplications does that take, at about $n^2$ for each solve?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000000 },
    explanation:
      "Column j of A⁻¹ solves Ax = eⱼ, so there are 100 solves of about 100² = 10,000 multiplications each: about 1,000,000, the n³ that Gauss–Jordan takes too.",
    hints: ["How many columns has A⁻¹?", "Each solve costs about n²."],
    check: "100 * 100 ** 2",
  }),
  written({
    id: "ls-exchange",
    concept: "la.lu-solve",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "lu-solve",
    prompt:
      "$PA = LU$, where $P$ exchanges rows 1 and 2 of a $3 \\times 3$ matrix and $L = \\begin{pmatrix} 1 & 0 & 0 \\\\ 2 & 1 & 0 \\\\ 0 & 1 & 1 \\end{pmatrix}$. Solving $Ax = (3, 7, 4)$ starts with $Ly = Pb$. What is the second entry of $y$?",
    question: { kind: "number" },
    key: { kind: "number", value: -11 },
    explanation:
      "Multiply Ax = b by P: LUx = Pb, and Pb = (7, 3, 4) with the first two entries exchanged. From the top down, y₁ = 7, then 2 × 7 + y₂ = 3 gives y₂ = −11.",
    hints: ["Reorder b as the rows were reordered.", "Then solve Ly = Pb from the top down."],
    check: "3 - 2 * 7",
  }),
];
