import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Solving linear systems directly. */
export const questions = [
  // Partial pivoting.
  written({
    id: "piv-choose",
    concept: "nm.pivoting",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-pivot",
    prompt:
      "Elimination is about to clear a column. On the diagonal is 0.2, and below it are −7, 3 and 5. Which entry does partial pivoting take as the pivot?",
    question: { kind: "number" },
    key: { kind: "number", value: -7 },
    wrong: ["0.2", "5", "3"],
    explanation: "It takes the largest in size, whatever its sign. The multipliers are then all at most 1 in size.",
    hints: ["Compare sizes, not signs."],
    check: nmpy('max([F("0.2"), -7, 3, 5], key=abs)'),
  }),
  written({
    id: "piv-multiplier",
    concept: "nm.pivoting",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ds-pivot",
    prompt: "The pivot is 0.001 and the entry below it is 4. No rows are exchanged. What is the multiplier?",
    question: { kind: "number" },
    key: { kind: "number", value: 4000 },
    wrong: ["0.00025", "0.004", "3999"],
    explanation:
      "The entry over the pivot: 4 / 0.001 = 4000. The whole pivot row is multiplied by this and taken from the other, which it swamps.",
    hints: ["Which one is divided by which?"],
    check: nmpy('4 / F("0.001")'),
  }),
  written({
    id: "piv-bound",
    concept: "nm.pivoting",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-pivot",
    prompt: "What does partial pivoting promise about every multiplier $\\ell_{ik}$?",
    question: {
      kind: "choice",
      options: ["$\\ell_{ik} > 0$", "$|\\ell_{ik}| \\le 1$", "$|\\ell_{ik}| \\ge 1$", "$\\ell_{ik}$ is a whole number"],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "Each multiplier is an entry of the column over the largest entry of the column.",
    hints: ["The pivot is the largest entry in size. What is an entry divided by it?"],
  }),
  written({
    id: "piv-fault",
    concept: "nm.pivoting",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ds-pivot",
    prompt:
      "A matrix has condition number 3, yet elimination in the order given leaves no right digit. What is the cure?",
    question: {
      kind: "choice",
      options: [
        "Measure the data again",
        "Exchange rows so that no pivot is tiny beside the entries below it",
        "Work out the inverse matrix instead",
        "Nothing can help, since the matrix is ill conditioned",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "With a condition number of 3 the question is easy, so the method is at fault: a tiny pivot made huge multipliers.",
    hints: ["Is the problem hard, or the method bad?"],
  }),
  written({
    id: "piv-double",
    concept: "nm.pivoting",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ds-pivot",
    prompt:
      "With partial pivoting no entry can more than double in size at one step of elimination. A $6 \\times 6$ matrix has entries of size at most 1. How large can an entry of $U$ be at the very most?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    wrong: ["64", "10", "6"],
    explanation: "There are 5 steps, each doubling at most: 2⁵ = 32.",
    hints: ["How many columns have to be cleared?"],
    check: nmpy("2 ** (6 - 1)"),
  }),
  written({
    id: "piv-toy",
    concept: "nm.pivoting",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "ds-pivot",
    prompt:
      "A machine rounds every result to 3 significant digits. It solves $0.0002x + y = 3$ and $x + y = 5$ by clearing $x$ from the second equation, with no exchange of rows. What does it get for $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "The multiplier is 5000. The second row becomes −5000y = −15000 after rounding, so y = 3 and x = (3 − 3)/0.0002 = 0. The true x is about 2.",
    hints: [
      "Find the multiplier, then round 1 − 5000 and 5 − 15000 to 3 digits.",
      "Then find y, and put it into the first equation.",
    ],
    check: nmpy('ge([["0.0002", 1], [1, 1]], [3, 5], 3, False)[0]'),
  }),
  written({
    id: "piv-second",
    concept: "nm.pivoting",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 130,
    slot: "ds-pivot",
    prompt:
      "Elimination with partial pivoting is applied to $\\begin{pmatrix} 1 & 2 & 1 \\\\ 4 & 4 & 0 \\\\ 2 & 8 & 3 \\end{pmatrix}$. The first pivot is 4. What is the second?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Take ¼ of the pivot row from the first row and ½ of it from the third. The second column below the pivot becomes 2 − 1 = 1 and 8 − 2 = 6, and 6 is the larger.",
    hints: [
      "Clear the first column with the pivot row (4, 4, 0).",
      "Then compare the two entries left in the second column.",
    ],
    check: nmpy("max([F(2) - F(1, 4) * 4, F(8) - F(2, 4) * 4], key=abs)"),
  }),
  written({
    id: "piv-reuse",
    concept: "nm.pivoting",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ds-pivot",
    prompt:
      "Factoring an $n \\times n$ matrix as $PA = LU$ takes about $\\frac23 n^3$ operations, and each solve with the factors about $2n^2$. For $n = 3000$, how many solves take as long as one factorisation?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    explanation: "Divide: (2/3)n³ / 2n² = n/3 = 1000. So a second right side is almost free, if you kept the factors.",
    hints: ["Divide one count by the other before putting numbers in."],
    check: nmpy("F(2, 3) * 3000 ** 3 / (2 * 3000 ** 2)"),
  }),
  written({
    id: "piv-code",
    concept: "nm.pivoting",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-pivot",
    prompt:
      "Define `solve(A, b)`: the solution of $A\\mathbf x = \\mathbf b$ as a list, by elimination with partial pivoting. `A` is a list of rows and `b` a list, all floats, and `A` is invertible. Leave the caller's `A` and `b` as they were.",
    question: {
      kind: "code",
      fileName: "solve.py",
      starterCode: `def solve(A, b):
    n = len(A)
    rows = [list(row) + [c] for row, c in zip(A, b)]
    for k in range(n):
        for i in range(k + 1, n):
            m = rows[i][k] / rows[k][k]
            rows[i] = [p - m * q for p, q in zip(rows[i], rows[k])]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (rows[i][n] - sum(rows[i][j] * x[j] for j in range(i + 1, n))) / rows[i][i]
    return x
`,
      tests: `def close(got, wanted, tol=1e-9):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_an_easy_system():
    close(solve([[2.0, 1.0], [1.0, 3.0]], [3.0, 5.0]), [0.8, 1.4])


def test_a_pivot_of_zero():
    close(solve([[0.0, 2.0], [4.0, 1.0]], [6.0, 7.0]), [1.0, 3.0])


def test_a_tiny_pivot():
    close(solve([[1e-20, 1.0], [1.0, 1.0]], [1.0, 2.0]), [1.0, 1.0])


def test_a_large_negative_pivot():
    close(solve([[1e-18, 1.0, 0.0], [-3.0, 1.0, 2.0], [1.0, 1.0, 1.0]], [2.0, 0.0, 4.0]), [1.2, 2.0, 0.8])


def test_a_tiny_pivot_at_the_second_step():
    close(solve([[1.0, 1.0, 1.0], [1.0, 1.0, 2.0], [1.0, 2.0, 3.0]], [6.0, 9.0, 14.0]), [1.0, 2.0, 3.0])


def test_the_inputs_are_left_alone():
    A, b = [[0.0, 1.0], [1.0, 0.0]], [2.0, 3.0]
    close(solve(A, b), [3.0, 2.0])
    expect_equal((A, b), ([[0.0, 1.0], [1.0, 0.0]], [2.0, 3.0]))
`,
    },
    solution: `def solve(A, b):
    n = len(A)
    rows = [list(row) + [c] for row, c in zip(A, b)]
    for k in range(n):
        best = max(range(k, n), key=lambda i: abs(rows[i][k]))
        rows[k], rows[best] = rows[best], rows[k]
        for i in range(k + 1, n):
            m = rows[i][k] / rows[k][k]
            rows[i] = [p - m * q for p, q in zip(rows[i], rows[k])]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (rows[i][n] - sum(rows[i][j] * x[j] for j in range(i + 1, n))) / rows[i][i]
    return x
`,
    hints: [
      "Only one thing is missing: before clearing column k, bring up the best row from k downwards.",
      "Best means largest in size, so compare abs of the entries in column k.",
    ],
  }),
  written({
    id: "piv-prove",
    concept: "nm.pivoting",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-prove",
    ...proof(
      "Every entry of an invertible $n \\times n$ matrix $A$ has size at most $M$. Elimination with partial pivoting is carried out exactly. Prove by induction that after $k$ steps no entry has size more than $2^k M$, and deduce that $|u_{ij}| \\le 2^{n-1}M$ for every entry of $U$.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Has the base case k = 0, where the entries are those of A, and says that exchanging rows changes no size.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "Shows |ℓ| ≤ 1 because the pivot is the largest entry in size of its column, and that the pivot is not 0 because A is invertible or the multiplier is then not needed.",
            concepts: ["nm.pivoting"],
          },
          {
            criterion: "strategy",
            guide:
              "Writes the new entry as a − ℓp and bounds it by |a| + |ℓ||p| ≤ 2 × 2^k M with the triangle inequality and the hypothesis. Rows not touched keep their bound.",
            concepts: ["nm.pivoting"],
          },
          {
            criterion: "conclusion",
            guide:
              "Says there are n − 1 steps, since the last column needs no clearing, so U has entries of size at most 2^(n−1) M.",
            concepts: ["la.elimination"],
          },
        ],
        solution: [
          "Base case: after 0 steps the entries are those of $A$, of size at most $M = 2^0M$.",
          "Suppose that after $k$ steps every entry has size at most $2^kM$. The next step first exchanges two rows, which changes no entry's size.",
          "The pivot $p$ is the largest in size among the entries on and below the diagonal of its column, and it is not 0, since $A$ is invertible. So each multiplier $\\ell = a/p$ has $|\\ell| \\le 1$.",
          "An entry $a_{ij}$ of a lower row becomes $a_{ij} - \\ell\\,a_{pj}$, where $a_{pj}$ stands above it in the pivot row. By the triangle inequality its size is at most $|a_{ij}| + |\\ell||a_{pj}| \\le 2^kM + 2^kM = 2^{k+1}M$. All the other rows are unchanged, and $2^kM \\le 2^{k+1}M$.",
          "So by induction the bound holds after every step. The first $n - 1$ columns have to be cleared, one at each step, and what is left is $U$. Hence $|u_{ij}| \\le 2^{n-1}M$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Claim: after k steps all entries are ≤ 2^k M in absolute value.",
              "k = 0: they are the entries of A, so ≤ M.",
              "Step k → k+1: swapping rows only moves entries. The pivot p has the largest |·| in its column from the diagonal down, and p ≠ 0 since otherwise A would be singular, so each multiplier has |l| = |a/p| ≤ 1.",
              "A changed entry is a − l·q with a and q both entries after k steps. |a − lq| ≤ |a| + |l||q| ≤ 2^k M + 2^k M = 2^(k+1) M. Unchanged entries are ≤ 2^k M ≤ 2^(k+1) M.",
              "By induction it holds for all k. Elimination has n − 1 steps, after which the matrix is U, so |u_ij| ≤ 2^(n−1) M.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, but never mentions the exchange or a zero pivot",
            answer: [
              "After 0 steps the entries are at most M.",
              "In one step an entry a is replaced by a − lq. With partial pivoting |l| ≤ 1, because we divide by the largest entry of the column.",
              "If all entries were at most 2^k M, the new ones are at most 2^k M + 2^k M = 2^(k+1) M.",
              "There are n − 1 steps, so the entries of U are at most 2^(n−1) M.",
            ].join("\n"),
            scores: { cases: 1, justified: 1, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "bounds the multiplier by M",
            answer: [
              "At the start the entries are at most M.",
              "The multiplier is an entry of the matrix over the pivot, so it is at most M.",
              "Each step then replaces a by a − lq, which is at most M + M·M.",
              "After n − 1 steps this is at most 2^(n−1) M.",
            ].join("\n"),
            scores: { cases: 1, justified: 0, strategy: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "argues from the product",
            answer: [
              "PA = LU and the entries of L are at most 1.",
              "So U = L⁻¹PA has entries no larger than those of A, which is at most M.",
              "Since M ≤ 2^(n−1) M, the claim holds.",
            ].join("\n"),
            scores: { cases: 0, justified: 1, strategy: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "What does one step do to one entry? Write the new entry in terms of old ones.",
          "How large can a multiplier be, and why? Then use the triangle inequality.",
        ],
      },
    ),
  }),

  // Cholesky.
  written({
    id: "cho-corner",
    concept: "nm.cholesky",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ds-cholesky",
    prompt:
      "$\\begin{pmatrix} 9 & 6 \\\\ 6 & 20 \\end{pmatrix} = LL^{\\mathsf T}$, with $\\ell_{11} = 3$ and $\\ell_{21} = 2$. What is $\\ell_{22}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["16", "4.4721", "18"],
    explanation: "ℓ₂₂ = √(20 − 2²) = √16 = 4.",
    hints: ["The second row of L times itself must give 20."],
    check: nmpy("chol([[9, 6], [6, 20]])[1][1]"),
  }),
  written({
    id: "cho-stops",
    concept: "nm.cholesky",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-cholesky",
    prompt:
      "In exact arithmetic, Cholesky on a symmetric matrix asks for the square root of −3 and stops. What does that show?",
    question: {
      kind: "choice",
      options: [
        "The matrix is singular",
        "The rows should have been exchanged",
        "The matrix is not positive definite",
        "The matrix is badly conditioned",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "For a positive definite matrix every root exists. So the method is the usual test, and the cheapest one.",
    hints: ["Which property guarantees that every root exists?"],
  }),
  written({
    id: "cho-half",
    concept: "nm.cholesky",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ds-cholesky",
    prompt:
      "Factoring a large positive definite matrix as $LU$ takes 60 seconds. About how many seconds does Cholesky take on the same machine?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["60", "15", "120"],
    explanation: "It uses the symmetry to do half the work: n³/3 operations in place of 2n³/3.",
    hints: ["Compare the two counts of operations."],
    check: nmpy("60 * F(1, 3) / F(2, 3)"),
  }),
  written({
    id: "cho-determinant",
    concept: "nm.cholesky",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ds-cholesky",
    prompt: "The Cholesky factor of $A$ has 2, 3 and 0.5 on its diagonal. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["3", "5.5", "6"],
    explanation: "det A = det L × det Lᵀ = (2 × 3 × 0.5)² = 3² = 9.",
    hints: ["What is the determinant of a triangular matrix?", "There are two triangles."],
    check: nmpy('(2 * 3 * F("0.5")) ** 2'),
  }),
  written({
    id: "cho-sample",
    concept: "nm.cholesky",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ds-cholesky",
    prompt:
      "$A = LL^{\\mathsf T}$ is a covariance matrix, and $\\mathbf z$ has independent standard normal entries. Which vector has covariance $A$?",
    question: {
      kind: "choice",
      options: ["$A\\mathbf z$", "$L^{-1}\\mathbf z$", "$L^{\\mathsf T}\\mathbf z$", "$L\\mathbf z$"],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The covariance of Mz is MMᵀ, and that is A for M = L. For Lᵀ it would be LᵀL, which is another matrix.",
    hints: ["The covariance of Mz is MMᵀ."],
  }),
  written({
    id: "cho-entry",
    concept: "nm.cholesky",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 130,
    slot: "ds-cholesky",
    prompt:
      "$\\begin{pmatrix} 4 & 2 & -2 \\\\ 2 & 10 & 5 \\\\ -2 & 5 & 9 \\end{pmatrix} = LL^{\\mathsf T}$. What is $\\ell_{32}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "ℓ₁₁ = 2, so ℓ₂₁ = 1 and ℓ₃₁ = −1. Then ℓ₂₂ = √(10 − 1) = 3, and ℓ₃₂ = (5 − (−1)(1)) / 3 = 2.",
    hints: ["Work out the first column of L, then ℓ₂₂.", "The third row times the second row must give 5."],
    check: nmpy("round(chol([[4, 2, -2], [2, 10, 5], [-2, 5, 9]])[2][1], 9)"),
  }),
  written({
    id: "cho-least",
    concept: "nm.cholesky",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ds-cholesky",
    prompt:
      "What is the smallest whole number $c$ for which $\\begin{pmatrix} 4 & 6 \\\\ 6 & c \\end{pmatrix}$ has a Cholesky factor with a positive diagonal?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation: "ℓ₂₁ = 6/2 = 3, so ℓ₂₂ = √(c − 9) must be more than 0: c must be more than 9.",
    hints: ["Find ℓ₂₁ first.", "What must be under the last root?"],
    check: nmpy("next(c for c in range(99) if 4 * c - 36 > 0)"),
  }),
  written({
    id: "cho-largest",
    concept: "nm.cholesky",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ds-cholesky",
    prompt:
      "The largest entry on the diagonal of a positive definite $A = LL^{\\mathsf T}$ is 49. However the other entries fall, no entry of $L$ can be larger in size than what number?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "The squares in row i of L add up to aᵢᵢ, which is at most 49. So each entry is at most 7 in size, and nothing can grow.",
    hints: ["What do the squares in one row of L add up to?"],
    check: nmpy("math.isqrt(49)"),
  }),
  written({
    id: "cho-code",
    concept: "nm.cholesky",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ds-cholesky",
    prompt:
      "Define `cholesky(A)`: the lower triangular $L$ with a positive diagonal and $LL^{\\mathsf T} = A$, as a list of rows with zeros above the diagonal. `A` is symmetric. If it is not positive definite, raise `ValueError`.",
    question: {
      kind: "code",
      fileName: "cholesky.py",
      starterCode: `import math


def cholesky(A):
    n = len(A)
    L = [[0.0] * n for _ in range(n)]
    return L
`,
      tests: `def close(got, wanted):
    expect_equal([len(row) for row in got], [len(row) for row in wanted])
    for row, want in zip(got, wanted):
        for g, w in zip(row, want):
            expect_close(g, w, 1e-9)


def test_one_by_one():
    close(cholesky([[9.0]]), [[3.0]])


def test_two_by_two():
    close(cholesky([[4.0, 2.0], [2.0, 5.0]]), [[2.0, 0.0], [1.0, 2.0]])


def test_three_by_three():
    A = [[4.0, 2.0, -2.0], [2.0, 10.0, 5.0], [-2.0, 5.0, 9.0]]
    close(cholesky(A), [[2.0, 0.0, 0.0], [1.0, 3.0, 0.0], [-1.0, 2.0, 2.0]])


def test_four_by_four():
    L = [[1.0, 0, 0, 0], [0.5, 2.0, 0, 0], [-1.5, 1.0, 0.5, 0], [3.0, -2.0, 1.0, 1.5]]
    A = [[sum(p * q for p, q in zip(r, s)) for s in L] for r in L]
    close(cholesky(A), L)


def test_not_positive_definite():
    with expect_raises(ValueError):
        cholesky([[1.0, 2.0], [2.0, 1.0]])
    with expect_raises(ValueError):
        cholesky([[-4.0]])


def test_singular():
    with expect_raises(ValueError):
        cholesky([[1.0, 1.0], [1.0, 1.0]])
`,
    },
    solution: `import math


def cholesky(A):
    n = len(A)
    L = [[0.0] * n for _ in range(n)]
    for j in range(n):
        left = A[j][j] - sum(L[j][k] ** 2 for k in range(j))
        if left <= 0:
            raise ValueError("the matrix is not positive definite")
        L[j][j] = math.sqrt(left)
        for i in range(j + 1, n):
            L[i][j] = (A[i][j] - sum(L[i][k] * L[j][k] for k in range(j))) / L[j][j]
    return L
`,
    hints: [
      "Go column by column: the diagonal entry first, then everything below it.",
      "Look at what is under the root before you take it. If it is 0 or less, raise the error.",
    ],
  }),

  // Least squares by QR.
  written({
    id: "qrl-digits",
    concept: "nm.qr-least-squares",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ds-qr",
    prompt:
      "For a tall matrix with $\\kappa(A) = 10^6$, QR loses about 6 digits. About how many do the normal equations lose?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["6", "3", "36"],
    explanation: "They solve a system with AᵀA, whose condition number is (10⁶)² = 10¹².",
    hints: ["Which matrix do the normal equations solve with?"],
    check: nmpy("round(math.log10((10 ** 6) ** 2))"),
  }),
  written({
    id: "qrl-system",
    concept: "nm.qr-least-squares",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ds-qr",
    prompt:
      "$A = QR$ with orthonormal columns in $Q$. Which system gives the least-squares solution of $A\\mathbf x \\approx \\mathbf b$?",
    question: {
      kind: "choice",
      options: [
        "$R\\mathbf x = Q\\mathbf b$",
        "$R\\mathbf x = Q^{\\mathsf T}\\mathbf b$",
        "$Q\\mathbf x = R^{\\mathsf T}\\mathbf b$",
        "$R^{\\mathsf T}\\mathbf x = Q^{\\mathsf T}\\mathbf b$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Qᵀb is the part of b that the columns can reach, in their own coordinates, and R turns x into those coordinates.",
    hints: ["Put A = QR into the normal equations and use QᵀQ = I."],
  }),
  written({
    id: "qrl-mirror",
    concept: "nm.qr-least-squares",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ds-qr",
    prompt:
      "A Householder reflection built from $\\mathbf x = (6, 8)$, with the sign chosen for safety, sends $\\mathbf x$ to $(c, 0)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -10 },
    wrong: ["10", "14", "6"],
    explanation: "The length is kept, √(36 + 64) = 10, and the safe choice sends x to the side away from it: −10.",
    hints: ["A reflection keeps the length.", "The first entry changes sign, so that v is a sum and not a difference."],
    check: nmpy(
      "(lambda x: (lambda v: x[0] - 2 * v[0] * (v[0] * x[0] + v[1] * x[1]) / (v[0] ** 2 + v[1] ** 2))((x[0] + 10, x[1])))((F(6), F(8)))",
    ),
  }),
  written({
    id: "qrl-sign",
    concept: "nm.qr-least-squares",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ds-qr",
    prompt:
      "Why is a Householder reflection built with $\\mathbf v = \\mathbf x + \\operatorname{sign}(x_1)\\|\\mathbf x\\|\\mathbf e_1$ and not with a minus sign?",
    question: {
      kind: "choice",
      options: [
        "So that the first entry of $\\mathbf v$ is a sum of two numbers of one sign, and nothing cancels",
        "So that $H$ is orthogonal, which it would not be otherwise",
        "So that the diagonal of $R$ is positive",
        "So that $\\mathbf v$ has length 1",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "When x already lies close to the first axis, the other choice subtracts two nearly equal numbers. Both choices give an orthogonal H.",
    hints: ["What happens when x is nearly along the first axis?"],
  }),
  written({
    id: "qrl-stored",
    concept: "nm.qr-least-squares",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ds-qr",
    prompt:
      "A column of $A$ is $(1, 10^{-9}, 0)$. The normal equations need its squared length, $1 + 10^{-18}$. What does fp64 store?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["1.000000001", "2", "0"],
    explanation: "10⁻¹⁸ is far below half the gap above 1, about 10⁻¹⁶. The entry 10⁻⁹ has vanished from the problem.",
    hints: ["How does 10⁻¹⁸ compare with the gap between 1 and the next float?"],
    check: nmpy("1.0 + 1e-9 * 1e-9"),
  }),
  written({
    id: "qrl-back",
    concept: "nm.qr-least-squares",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ds-qr",
    prompt:
      "A least-squares problem has $R = \\begin{pmatrix} 4 & 2 \\\\ 0 & 5 \\end{pmatrix}$ and $Q^{\\mathsf T}\\mathbf b = (26, 15)$. What is the first entry of the solution?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "From the last row 5x₂ = 15, so x₂ = 3. Then 4x₁ + 2 × 3 = 26, so x₁ = 5.",
    hints: ["Start from the last row.", "Then put that answer into the first row."],
    check: nmpy("(F(26) - 2 * F(15, 5)) / 4"),
  }),
  written({
    id: "qrl-corner",
    concept: "nm.qr-least-squares",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ds-qr",
    prompt:
      "$A$ has columns $(3, 4)$ and $(1, 2)$. In $A = QR$ with a positive diagonal in $R$, what is the entry of $R$ in the first row and second column?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.2 },
    explanation:
      "The first column of Q is (3, 4)/5 = (0.6, 0.8), and the entry is its dot product with (1, 2): 0.6 + 1.6 = 2.2.",
    hints: ["What is the first column of Q?", "The entry says how much of it the second column of A holds."],
    check: nmpy("F(3 * 1 + 4 * 2, 5)"),
  }),
  written({
    id: "qrl-gain",
    concept: "nm.qr-least-squares",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ds-qr",
    prompt:
      "A fit in fp64, with about 16 digits, has $\\kappa(A) = 10^5$. How many more right digits does QR give than the normal equations?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "QR leaves 16 − 5 = 11, and the normal equations 16 − 10 = 6. The difference is 5.",
    hints: ["Work out what each of them leaves."],
    check: nmpy("(16 - 5) - (16 - 2 * 5)"),
  }),
  written({
    id: "qrl-code",
    concept: "nm.qr-least-squares",
    mode: "reasoning",
    difficulty: 1,
    slot: "ds-qr",
    prompt:
      "Define `least_squares(A, b)`: the list $\\mathbf x$ that makes $\\|A\\mathbf x - \\mathbf b\\|$ least, by QR and never through $A^{\\mathsf T}A$. `A` is a list of rows, with at least as many rows as columns and independent columns. Treat `b` as one more column: after each new $\\mathbf q$, take its part out of every later column and out of `b` too.",
    question: {
      kind: "code",
      fileName: "fit.py",
      starterCode: `import math


def least_squares(A, b):
    n = len(A[0])
    # The columns of A, and b as one more.
    columns = [[row[j] for row in A] for j in range(n)] + [list(b)]
    return [0.0] * n
`,
      tests: `def close(got, wanted, tol=1e-9):
    expect_equal(len(got), len(wanted))
    for g, w in zip(got, wanted):
        expect_close(g, w, tol)


def test_a_line_through_three_points():
    close(least_squares([[1.0, 0.0], [1.0, 1.0], [1.0, 2.0]], [1.0, 3.0, 4.0]), [7 / 6, 1.5])


def test_one_column():
    close(least_squares([[1.0], [1.0], [1.0]], [2.0, 4.0, 9.0]), [5.0])


def test_a_square_system():
    close(least_squares([[2.0, 1.0], [1.0, 3.0]], [3.0, 5.0]), [0.8, 1.4])


def test_columns_that_nearly_agree():
    e = 1e-8
    A = [[1.0, 1.0], [e, 0.0], [0.0, e]]
    b = [0.3 + 0.7, 0.3 * e, 0.7 * e]
    close(least_squares(A, b), [0.3, 0.7], 1e-6)


def test_a_polynomial_of_degree_seven():
    ts = [i / 10 for i in range(11)]
    wanted = [1.0, -2.0, 3.0, -4.0, 5.0, -6.0, 7.0, -8.0]
    A = [[t**k for k in range(8)] for t in ts]
    b = [sum(c * t**k for k, c in enumerate(wanted)) for t in ts]
    close(least_squares(A, b), wanted, 1e-8)
`,
    },
    solution: `import math


def least_squares(A, b):
    n = len(A[0])
    # The columns of A, and b as one more.
    columns = [[row[j] for row in A] for j in range(n)] + [list(b)]
    R = [[0.0] * (n + 1) for _ in range(n)]
    for j in range(n):
        R[j][j] = math.sqrt(sum(v * v for v in columns[j]))
        q = [v / R[j][j] for v in columns[j]]
        for k in range(j + 1, n + 1):
            R[j][k] = sum(p * v for p, v in zip(q, columns[k]))
            columns[k] = [v - R[j][k] * p for p, v in zip(q, columns[k])]
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        x[i] = (R[i][n] - sum(R[i][j] * x[j] for j in range(i + 1, n))) / R[i][i]
    return x
`,
    hints: [
      "For each column in turn: its length goes on the diagonal of R, and dividing by it gives q. Then clear q out of every later column.",
      "The last column of your extended R is Qᵀb, so finish with back substitution.",
    ],
  }),
];
