import "server-only";
import { F, py, pyq } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The covariance of points given as rows, worked out exactly in Python. */
const COVARIANCE = (points: string, i: number, j: number) =>
  `(lambda pts: sum((pt[${i}] - F(sum(qt[${i}] for qt in pts), len(pts))) * (pt[${j}] - F(sum(qt[${j}] for qt in pts), len(pts))) for pt in pts) / (len(pts) - 1))(${points})`;

/** The questions written for the covariance matrix and principal component analysis, each served as written. */
export const questions = [
  // The covariance matrix.
  written({
    id: "cv-variance",
    concept: "la2.covariance-matrix",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pc-covariance",
    prompt: "The centred values of one measurement over three points are 1, $-2$ and 1. What is its variance?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "6", "0"],
    explanation: "Add the squares, 1 + 4 + 1 = 6, and divide by n − 1 = 2: the variance is 3.",
    hints: ["Square the centred values and add them.", "Divide by n − 1."],
    check: py(COVARIANCE("[[1], [-2], [1]]", 0, 0)),
  }),
  written({
    id: "cv-centre",
    concept: "la2.covariance-matrix",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pc-covariance",
    prompt:
      "A measurement takes the values 4, 7 and 10 over three points. What does the 10 become once the data is centred?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["10", "-3", "7"],
    explanation: "The mean is 7, and centring subtracts it: 10 − 7 = 3.",
    hints: ["Find the mean of the three values.", "Subtract it."],
    check: "10 - (4 + 7 + 10) / 3",
  }),
  written({
    id: "cv-size",
    concept: "la2.covariance-matrix",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pc-covariance",
    prompt: "A table of data has 500 rows and 12 columns. How many entries does its covariance matrix have?",
    question: { kind: "number" },
    key: { kind: "number", value: 144 },
    wrong: ["250000", "6000", "12"],
    explanation: "C = AᵀA/(n − 1) is d × d, one row and one column for each measurement: 12 × 12 = 144 entries.",
    hints: ["A is 500 × 12. What size is AᵀA?", "One row and column for each measurement."],
    check: "12 * 12",
  }),
  written({
    id: "cov-total",
    concept: "la2.covariance-matrix",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pc-covariance",
    prompt:
      "A covariance matrix is $\\begin{pmatrix} 4 & 1 & 0 \\\\ 1 & 9 & 2 \\\\ 0 & 2 & 1 \\end{pmatrix}$. What is the total variance?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    wrong: ["20", "4", "9"],
    explanation: "The total variance is the sum of the variances, the diagonal: 4 + 9 + 1 = 14.",
    hints: ["Where are the variances of the measurements?", "Add the diagonal."],
    check: "4 + 9 + 1",
  }),
  written({
    id: "cv-along",
    concept: "la2.covariance-matrix",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "pc-covariance",
    prompt:
      "Data has covariance matrix $C = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$. What is the variance of its projections onto the unit vector $(\\tfrac{3}{5}, \\tfrac{4}{5})$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "The variance along a unit vector u is uᵀCu = (5 × 9 + 2 × 2 × 12 + 2 × 16)/25 = 125/25 = 5.",
    hints: ["The variance along u is uᵀCu.", "Find Cu first, then dot it with u."],
    check: py("dot([F(3, 5), F(4, 5)], mv([[5, 2], [2, 2]], [F(3, 5), F(4, 5)]))"),
  }),
  written({
    id: "cv-points",
    concept: "la2.covariance-matrix",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pc-covariance",
    prompt: "What is the covariance $C_{12}$ of the points $(1, 4)$, $(2, 2)$ and $(6, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    explanation:
      "The mean is (3, 2), so the centred points are (−2, 2), (−1, 0) and (3, −2). The products of their coordinates add to −4 + 0 − 6 = −10, and −10/2 = −5.",
    hints: ["Centre the points first.", "Add the products of the centred coordinates and divide by n − 1."],
    check: py(COVARIANCE("[[1, 4], [2, 2], [6, 0]]", 0, 1)),
  }),
  written({
    id: "cv-bound",
    concept: "la2.covariance-matrix",
    mode: "reasoning",
    difficulty: 1,
    seconds: 70,
    slot: "pc-covariance",
    prompt:
      "The covariance matrix of some data is $\\begin{pmatrix} 2 & b \\\\ b & 8 \\end{pmatrix}$. What is the largest value $b$ can take?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A covariance matrix is positive semidefinite, so its determinant 16 − b² is at least 0, and b is at most 4. That is the largest a covariance can be: the product of the two standard deviations, √2 × √8.",
    hints: [
      "What kind of matrix is every covariance matrix?",
      "A positive semidefinite 2 × 2 matrix has determinant at least 0.",
    ],
    check: "(2 * 8) ** 0.5",
  }),
  written({
    id: "cv-rescale",
    concept: "la2.covariance-matrix",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pc-covariance",
    prompt: "A measurement has variance 3. Every value of it is doubled and then 5 is added. What is its variance now?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "Adding 5 moves the mean by 5 too, so centring takes it away again. Doubling doubles every centred value and multiplies the squares by 4: 3 × 4 = 12.",
    hints: [
      "What happens to the centred values when 5 is added to every value?",
      "Doubling a value multiplies its square by 4.",
    ],
    check: py(
      `(lambda vs: ${COVARIANCE("[[2 * v + 5] for v in vs]", 0, 0)} / ${COVARIANCE("[[v] for v in vs]", 0, 0)} * 3)([1, 2, 6])`,
    ),
  }),
  written({
    id: "cov-prove",
    concept: "la2.covariance-matrix",
    mode: "reasoning",
    difficulty: 1,
    slot: "pc-prove",
    ...proof(
      "$A$ is a centred data matrix with $n > 1$ rows, and $C = A^\\mathsf{T}A/(n - 1)$. Prove that $C$ is positive semidefinite, and that it is positive definite exactly when the columns of $A$ are independent.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definitions: C is positive semidefinite when uᵀCu ≥ 0 for every u, positive definite when uᵀCu > 0 for every u ≠ 0; and notes C is symmetric.",
            concepts: ["la2.positive-definite"],
          },
          {
            criterion: "strategy",
            guide: "Writes uᵀCu as ‖Au‖²/(n − 1) and reads both claims from it.",
            concepts: ["la2.covariance-matrix"],
          },
          {
            criterion: "justified",
            guide:
              "Shows uᵀCu = 0 exactly when Au = 0, and that Au = 0 has only u = 0 as a solution exactly when the columns of A are independent; argues both directions of the second claim.",
            concepts: ["la2.column-null-space", "la2.independence"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes both: C is always positive semidefinite, and positive definite exactly when the columns are independent.",
          },
        ],
        solution: [
          "$C$ is symmetric, since $(A^\\mathsf{T}A)^\\mathsf{T} = A^\\mathsf{T}A$.",
          "For any $u$, $u^\\mathsf{T}Cu = u^\\mathsf{T}A^\\mathsf{T}Au/(n - 1) = \\|Au\\|^2/(n - 1) \\ge 0$, so $C$ is positive semidefinite.",
          "That value is 0 exactly when $Au = 0$.",
          "If the columns of $A$ are independent, $Au = 0$ only for $u = 0$, so $u^\\mathsf{T}Cu > 0$ for every $u \\ne 0$ and $C$ is positive definite.",
          "If they are dependent, some $u \\ne 0$ has $Au = 0$, so $u^\\mathsf{T}Cu = 0$ and $C$ is not positive definite. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "C is symmetric, and uᵀCu = (Au)ᵀ(Au)/(n − 1) = ‖Au‖²/(n − 1), which is never negative. So C is positive semidefinite.",
              "uᵀCu = 0 exactly when Au = 0.",
              "Independent columns: Au = 0 forces u = 0, so uᵀCu > 0 for u ≠ 0 and C is positive definite.",
              "Dependent columns: some u ≠ 0 has Au = 0, giving uᵀCu = 0, so C is not positive definite.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "through the null space",
            answer: [
              "uᵀCu = ‖Au‖²/(n − 1) ≥ 0 for every u, so C is positive semidefinite.",
              "C is positive definite exactly when uᵀCu = 0 only at u = 0, that is when the null space of A is {0}.",
              "The null space of A is {0} exactly when its columns are independent, since Au is the combination of the columns with weights u.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "uᵀCu = ‖Au‖²/(n − 1) ≥ 0, so C is positive semidefinite.",
              "If the columns are independent, Au ≠ 0 for u ≠ 0, so uᵀCu > 0 and C is positive definite.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "entries, not the form",
            answer: [
              "The diagonal entries of C are variances, which are never negative.",
              "So C is positive semidefinite, and positive definite when no variance is 0.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: ["Write uᵀCu in terms of Au.", "When is ‖Au‖ equal to 0?"],
      },
    ),
  }),
  // Principal components.
  written({
    id: "pa-first",
    concept: "la2.pca",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pc-components",
    prompt: "A covariance matrix has eigenvalues 9, 4 and 2. What is the variance along the first principal component?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["15", "3", "4"],
    explanation:
      "The first principal component is the eigenvector for the largest eigenvalue, and the variance along it is that eigenvalue, 9.",
    hints: [
      "Which eigenvector is the first principal component?",
      "The variance along an eigenvector is its eigenvalue.",
    ],
    check: "max(9, 4, 2)",
  }),
  written({
    id: "pa-share",
    concept: "la2.pca",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pc-components",
    prompt:
      "A covariance matrix has eigenvalues 6, 3 and 1. What share of the total variance does the first principal component explain?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{5}" },
    wrong: ["\\frac{2}{3}", "\\frac{9}{10}", "\\frac{1}{10}"],
    explanation: "The total variance is 6 + 3 + 1 = 10, and the first component explains 6 of it: 6/10 = 3/5.",
    hints: ["The total variance is the sum of the eigenvalues.", "Divide the largest by the total."],
    check: `${F}(6, 6 + 3 + 1)`,
  }),
  written({
    id: "pa-sigma",
    concept: "la2.pca",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pc-components",
    prompt:
      "A centred data matrix has 11 rows and largest singular value 10. What is the variance along the first principal component?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "10" },
    wrong: ["100", "\\frac{100}{11}", "1"],
    explanation: "The variance along vᵢ is σᵢ²/(n − 1) = 100/10 = 10.",
    hints: ["C = AᵀA/(n − 1).", "Its eigenvalues are σᵢ²/(n − 1)."],
    check: `${F}(10 ** 2, 11 - 1)`,
  }),
  written({
    id: "pa-second",
    concept: "la2.pca",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pc-components",
    prompt:
      "The first principal component of some data in the plane lies along $(3, 4)$. The second lies along $(4, k)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "-4", "4"],
    explanation: "Principal components are perpendicular, so 12 + 4k = 0 and k = −3.",
    hints: ["What angle is there between principal components?", "Set the dot product to 0."],
    check: "-(3 * 4) / 4",
  }),
  written({
    id: "pa-direction",
    concept: "la2.pca",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "pc-components",
    prompt:
      "Data has covariance matrix $\\begin{pmatrix} 6 & 2 \\\\ 2 & 3 \\end{pmatrix}$. Its first principal component lies along $(2, k)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Trace 9 and determinant 14 give eigenvalues 7 and 2. For 7, C − 7I has first row (−1, 2), so the eigenvector is along (2, 1), and k = 1.",
    hints: ["Find the larger eigenvalue from the trace and determinant.", "Then solve (C − λI)u = 0."],
    check: py(
      "(lambda c, lam: 2 * null([[c[0][0] - lam, c[0][1]], [c[1][0], c[1][1] - lam]])[0][1] / null([[c[0][0] - lam, c[0][1]], [c[1][0], c[1][1] - lam]])[0][0])([[6, 2], [2, 3]], (9 + math.isqrt(81 - 4 * 14)) // 2)",
    ),
  }),
  written({
    id: "pa-needed",
    concept: "la2.pca",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pc-components",
    prompt:
      "A covariance matrix has eigenvalues 10, 5, 3, 1 and 1. How many principal components are needed to explain at least 80 per cent of the variance?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The total is 20. One component explains 10/20 = 50 per cent, two explain 15/20 = 75, three explain 18/20 = 90. So three.",
    hints: ["Find the total variance.", "Add the eigenvalues from the largest until you pass 80 per cent."],
    check: "next(k for k in range(1, 6) if sum([10, 5, 3, 1, 1][:k]) >= 0.8 * 20)",
  }),
  written({
    id: "pa-score",
    concept: "la2.pca",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "pc-components",
    prompt:
      "Data has mean $(3, 3)$ and first principal component $v_1 = (\\tfrac{3}{5}, \\tfrac{4}{5})$. What is the score of the point $(7, 6)$ on the first component? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{24}{5}" },
    explanation: "Centre the point first: (7, 6) − (3, 3) = (4, 3). Its score is (4, 3) · v₁ = 12/5 + 12/5 = 24/5.",
    hints: ["Scores are taken from centred points.", "Dot the centred point with v₁."],
    check: pyq("dot([7 - 3, 6 - 3], [F(3, 5), F(4, 5)])"),
  }),
  written({
    id: "pa-lost",
    concept: "la2.pca",
    mode: "reasoning",
    difficulty: 1,
    seconds: 70,
    slot: "pc-components",
    prompt:
      "A centred data matrix with 20 rows and 3 columns has singular values 8, 4 and 2. Each point is replaced by its projection onto the plane of the first two principal components. What is the sum of the squared distances from the points to their projections?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The projected points form A₂, and the squared distances add to ‖A − A₂‖_F² = σ₃² = 4, the least any plane through the mean can give.",
    hints: ["The projections onto the first k components form Aₖ.", "Eckart–Young gives ‖A − Aₖ‖_F²."],
    check: "2 ** 2",
  }),
  written({
    id: "pa-code",
    concept: "la2.pca",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pc-components",
    prompt:
      "Define `explained(sigmas)`: given the singular values of a centred data matrix, largest first, return the share of the variance each principal component explains, as `Fraction`s. Define `needed(sigmas, target)`: the fewest components whose shares add to at least `target`. Then print `[str(x) for x in explained([4, 2, 2, 1])]`.",
    question: {
      kind: "code",
      fileName: "explained.py",
      starterCode: `from fractions import Fraction


def explained(sigmas):
    return []


def needed(sigmas, target):
    return 0
`,
      tests: `def test_shares():
    expect_equal(explained([3, 2, 1]), [Fraction(9, 14), Fraction(2, 7), Fraction(1, 14)])


def test_shares_add_to_one():
    expect_equal(sum(explained([5, 3, 2, 2, 1])), 1)


def test_needed():
    expect_equal(needed([3, 2, 1], Fraction(9, 10)), 2)
    expect_equal(needed([1, 1, 1, 1], Fraction(1, 2)), 2)


def test_needed_everything():
    expect_equal(needed([3, 0], 1), 1)
    expect_equal(needed([2, 2, 2], 1), 3)


def test_program():
    expect_equal(output(), "['16/25', '4/25', '4/25', '1/25']\\n")
`,
    },
    solution: `from fractions import Fraction


def explained(sigmas):
    total = sum(s * s for s in sigmas)
    return [Fraction(s * s, total) for s in sigmas]


def needed(sigmas, target):
    running = 0
    for k, share in enumerate(explained(sigmas), start=1):
        running += share
        if running >= target:
            return k
    return len(sigmas)


print([str(x) for x in explained([4, 2, 2, 1])])
`,
    hints: [
      "The variance along component i is σᵢ²/(n − 1), and n − 1 cancels in a share.",
      "For needed, add the shares one at a time until the total reaches the target.",
    ],
  }),
];
