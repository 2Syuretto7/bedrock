import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Systems of equations and elimination, each served as written. */
export const questions = [
  // Systems of equations.
  written({
    id: "ls-count",
    concept: "la.linear-systems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sys-count",
    prompt: "How many solutions has the system $x + 2y = 3$, $2x + 4y = 6$? Answer one, none or infinitely many.",
    question: { kind: "word" },
    key: { kind: "word", expected: "infinitely many" },
    wrong: ["one", "none", "two"],
    explanation:
      "The second equation is the first doubled, so both describe the same line, and every point on it, such as (3, 0) or (1, 1), is a solution.",
    hints: ["Compare the two equations.", "Is one of them a multiple of the other?"],
    check: "'infinitely many' if (2 * 2 == 1 * 4 and 2 * 3 == 6) else 'one or none'",
  }),
  written({
    id: "ls-none",
    concept: "la.linear-systems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "sys-count",
    prompt:
      "How many solutions has the system $2x - y + z = 3$, $4x - 2y + 2z = 5$? Answer one, none or infinitely many.",
    question: { kind: "word" },
    key: { kind: "word", expected: "none" },
    wrong: ["one", "infinitely many", "two"],
    explanation:
      "Doubling the first equation gives 4x − 2y + 2z = 6, which cannot also equal 5. The two planes are parallel and never meet.",
    hints: ["Double the first equation.", "Can the same left-hand side equal two different numbers?"],
    check: "'none' if 2 * 3 != 5 else 'infinitely many'",
  }),
  written({
    id: "ls-check",
    concept: "la.linear-systems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sys-pictures",
    prompt:
      "$x = (2, -1, 1)$ is a solution of $Ax = b$, where $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 4 \\end{pmatrix}$. What is the second entry of $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "-3", "1"],
    explanation:
      "b is Ax, and its second entry is row 2 of A dotted with x: 0 × 2 + 1 × (−1) + 4 × 1 = 3. The first entry would be 2 − 2 + 3 = 3 as well, by chance; dropping the minus sign gives 5.",
    hints: ["A solution makes Ax equal b.", "Dot row 2 of A with x."],
    check: "0 * 2 + 1 * (-1) + 4 * 1",
  }),
  written({
    id: "ls-shape",
    concept: "la.linear-systems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sys-pictures",
    prompt: "A system of 5 equations in 3 unknowns is written $Ax = b$. How many entries has $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["8", "5", "18"],
    explanation:
      "A has one row for each equation and one column for each unknown: 5 by 3, which is 15 entries. With b as an extra column, [A | b] has 18.",
    hints: ["How many rows, and how many columns?", "Rows are equations; columns are unknowns."],
    check: "5 * 3",
  }),
  written({
    id: "ls-columns",
    concept: "la.linear-systems",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sys-pictures",
    prompt: "In the column picture, solving $Ax = b$ means writing $b$ as a combination of what? Answer in one word.",
    question: { kind: "word" },
    key: { kind: "word", expected: "columns", accept: ["the columns", "columns of A", "the columns of A"] },
    wrong: ["rows", "pivots", "entries"],
    explanation:
      "Ax is x₁ times the first column of A plus x₂ times the second and so on, so a solution is a list of weights that makes b out of the columns.",
    hints: ["Write Ax as a combination.", "The entries of x are the weights."],
    check: "'columns'",
  }),
  written({
    id: "ls-parallel",
    concept: "la.linear-systems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sys-count",
    prompt: "For which number $k$ has the system $x + 2y = 1$, $3x + ky = 4$ no solution?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "With k = 6, the second left-hand side is three times the first, so it would have to equal 3, not 4: the lines are parallel. For any other k the lines have different slopes and cross once.",
    hints: ["When are the two lines parallel?", "Compare the second equation with three times the first."],
    check: "next(k for k in range(-20, 21) if 1 * k - 2 * 3 == 0 and 3 * 1 != 4)",
  }),
  written({
    id: "ls-many",
    concept: "la.linear-systems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sys-count",
    prompt: "For which number $k$ has the system $2x - y = 3$, $6x - 3y = k$ infinitely many solutions?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "The second left-hand side is three times the first, so the equations agree exactly when k is three times 3, which is 9. Then both are the same line; any other k makes them parallel, with no solution.",
    hints: ["What multiple of the first equation has left-hand side 6x − 3y?", "Make the right-hand sides match too."],
    check: "3 * 3",
  }),
  written({
    id: "ls-same-y",
    concept: "la.linear-systems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "sys-count",
    prompt:
      "The solutions of $x + y + z = 6$ and $x - y + z = 2$ form a line, and every point on it has the same $y$. What is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Subtracting the second equation from the first gives 2y = 4, so y = 2 on every solution. Then x + z = 4 leaves x free: the solutions are (t, 2, 4 − t).",
    hints: ["Subtract one equation from the other.", "Which unknowns cancel?"],
    check: "(6 - 2) / 2",
  }),
  written({
    id: "ls-line",
    concept: "la.linear-systems",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sys-count",
    prompt:
      "A system $Ax = b$ has the solutions $(1, 2, 0)$ and $(3, 0, 4)$. For which number $t$ is $(t, -1, 6)$ a solution as well, whatever $A$ and $b$ are?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Every point (1, 2, 0) + s(2, −2, 4) on the line through the two solutions is a solution. Its second entry 2 − 2s is −1 when s = 3/2, and then the third entry is 6, as wanted, and the first is 1 + 3 = 4.",
    hints: ["Which points are solutions once two are?", "Match the second entry first."],
    check: "1 + 1.5 * 2",
  }),
  written({
    id: "ls-write-classify",
    concept: "la.linear-systems",
    mode: "reasoning",
    difficulty: 1,
    slot: "sys-count",
    prompt:
      'A pair of equations $ax + by = e$, $cx + dy = f$ is given as `(a, b, e)` and `(c, d, f)`. Define `classify(first, second)` that returns `"one"`, `"none"` or `"infinitely many"`, the number of solutions, using whole-number arithmetic only. Mind equations whose left-hand side is all 0s. Then print `classify((2, -1, 3), (-4, 2, -6))`.',
    question: {
      kind: "code",
      fileName: "classify.py",
      starterCode: `def classify(first, second):
    return "one"
`,
      tests: `def test_one():
    expect_equal(classify((1, 1, 2), (1, -1, 0)), "one")
    expect_equal(classify((0, 1, 5), (1, 0, 2)), "one")


def test_parallel():
    expect_equal(classify((1, 1, 2), (1, 1, 3)), "none")
    expect_equal(classify((1, 2, 1), (3, 6, 4)), "none")


def test_same_line():
    expect_equal(classify((1, 2, 3), (2, 4, 6)), "infinitely many")


def test_zero_rows():
    expect_equal(classify((0, 0, 0), (1, 2, 3)), "infinitely many")
    expect_equal(classify((0, 0, 1), (1, 2, 3)), "none")
    expect_equal(classify((0, 0, 0), (0, 0, 0)), "infinitely many")
    expect_equal(classify((0, 0, 0), (0, 0, 7)), "none")


def test_program():
    expect_equal(output(), "infinitely many\\n")
`,
    },
    solution: `def classify(first, second):
    a, b, e = first
    c, d, f = second
    if a * d - b * c != 0:
        return "one"
    # The left-hand sides are multiples of each other, or one or both are all 0s.
    for p, q, r in (first, second):
        if p == 0 and q == 0 and r != 0:
            return "none"
    # Then they agree exactly when the right-hand sides scale the same way too.
    if a * f - c * e != 0 or b * f - d * e != 0:
        return "none"
    return "infinitely many"


print(classify((2, -1, 3), (-4, 2, -6)))
`,
    hints: [
      "Eliminate x: d times the first minus b times the second leaves (ad − bc)x on the left.",
      "When ad − bc is 0, the left-hand sides are parallel or 0; then compare the right-hand sides in the same proportion.",
    ],
  }),

  // Elimination.
  written({
    id: "el-multiplier",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "el-steps",
    prompt:
      "Elimination on $\\left[\\begin{array}{cc|c} 2 & 1 & 5 \\\\ 6 & -1 & 7 \\end{array}\\right]$ subtracts a multiple of row 1 from row 2 to make a 0 below the pivot. Which multiple?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["6", "-3", "2"],
    explanation:
      "The multiplier is the entry to clear divided by the pivot: 6 ÷ 2 = 3. Row 2 minus 3 times row 1 is (0, −4, −8).",
    hints: ["Which entry is the pivot?", "Divide the entry below it by the pivot."],
    check: "6 / 2",
  }),
  written({
    id: "el-after",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "el-steps",
    prompt:
      "On $\\left[\\begin{array}{ccc|c} 1 & 2 & 3 & 4 \\\\ 3 & 5 & 7 & 9 \\end{array}\\right]$, row 2 becomes row 2 minus 3 times row 1. What is the last entry of the new row 2?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["21", "5", "3"],
    explanation:
      "Every entry of the row changes, the right-hand side too: 9 − 3 × 4 = −3. The new row is (0, −1, −2, −3).",
    hints: ["The operation acts on the whole row, b included.", "9 minus 3 times 4."],
    check: "9 - 3 * 4",
  }),
  written({
    id: "el-back",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "el-steps",
    prompt: "After elimination a system reads $x + y + z = 10$, $y - z = 3$, $2z = 4$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "8", "1"],
    explanation: "Back substitution from the bottom: z = 2, then y = 3 + 2 = 5, then x = 10 − 5 − 2 = 3.",
    hints: ["Start from the last equation.", "Put each value you find into the equation above."],
    check: "10 - (3 + 4 / 2) - 4 / 2",
  }),
  written({
    id: "el-free",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "el-read",
    prompt:
      "After elimination, $[A \\mid b]$ is $\\left[\\begin{array}{ccc|c} 1 & 2 & -1 & 3 \\\\ 0 & 0 & 4 & 8 \\\\ 0 & 0 & 0 & 0 \\end{array}\\right]$. How many unknowns are free?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "3"],
    explanation:
      "The pivots are in columns 1 and 3, so the unknown of column 2 has no pivot and is free; the zero row says only 0 = 0. One free unknown, so a line of solutions.",
    hints: ["Find the pivot in each non-zero row.", "Which column has none?"],
    check: "3 - 2",
  }),
  written({
    id: "el-cost",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "el-read",
    prompt:
      "Elimination on $n$ equations in $n$ unknowns takes about $\\frac{n^3}{3}$ multiplications. About how many is that for 300 equations?",
    question: { kind: "number" },
    key: { kind: "number", value: 9000000 },
    wrong: ["27000000", "30000", "90000"],
    explanation:
      "300³ is 27,000,000, and a third of it is 9,000,000. Ten times as many equations would take a thousand times as long.",
    hints: ["Cube 300 first.", "Then divide by 3."],
    check: "300 ** 3 // 3",
  }),
  written({
    id: "el-swap",
    concept: "la.elimination",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "el-read",
    prompt:
      "During elimination the pivot place holds 0, but a row further down has a non-zero entry in that column. Which row operation comes next? Answer in one word.",
    question: { kind: "word" },
    key: { kind: "word", expected: "swap", accept: ["a swap", "row swap", "a row swap", "swap rows", "swap the rows"] },
    wrong: ["divide", "stop", "subtract"],
    explanation:
      "Swap that row into the pivot place. A 0 pivot cannot clear the entries below it, but a swap changes no solutions, and elimination carries on.",
    hints: ["Which row operation moves an equation?", "Elimination does not stop here."],
    check: "'swap'",
  }),
  written({
    id: "el-solve",
    concept: "la.elimination",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "el-steps",
    prompt: "Solve $x + y + z = 2$, $2x + 3y + z = 1$, $x - y - 2z = -2$ by elimination. What is $z$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Row 2 minus 2 × row 1 gives y − z = −3, and row 3 minus row 1 gives −2y − 3z = −4. Adding twice the first of these to the second gives −5z = −10, so z = 2; then y = −1 and x = 1.",
    hints: ["Clear x from the second and third equations.", "Then clear y from the third."],
    check:
      "next(z for x in range(-9, 10) for y in range(-9, 10) for z in range(-9, 10) if x + y + z == 2 and 2 * x + 3 * y + z == 1 and x - y - 2 * z == -2)",
  }),
  written({
    id: "el-consistent",
    concept: "la.elimination",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "el-read",
    prompt:
      "Elimination on $\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 1 \\\\ 1 & 2 & 4 & 2 \\\\ 1 & 3 & 7 & k \\end{array}\\right]$ leaves a last row of 0s on the left. For which $k$ has the system solutions?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Row 2 minus row 1 is (0, 1, 3 | 1) and row 3 minus row 1 is (0, 2, 6 | k − 1). Taking twice the first from the second leaves (0, 0, 0 | k − 3), which says 0 = k − 3. So there are solutions only when k = 3, and then infinitely many.",
    hints: ["Eliminate, carrying k along in the last column.", "What must the last row's right-hand side be?"],
    check: "1 + 2 * (2 - 1)",
  }),
  written({
    id: "el-ops",
    concept: "la.elimination",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "el-steps",
    prompt:
      "Forward elimination on a $5 \\times 5$ system needs no swaps, and every entry it must clear is non-zero when it gets there. How many times does it subtract a multiple of one row from another?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "Each entry below the diagonal is cleared by one such operation: 4 in the first column, then 3, 2 and 1, which is 10.",
    hints: ["Each operation clears one entry.", "How many entries lie below the diagonal?"],
    check: "sum(range(5))",
  }),
  written({
    id: "el-write-solve",
    concept: "la.elimination",
    mode: "reasoning",
    difficulty: 1,
    slot: "el-read",
    prompt:
      "Define `solve(a, b)` for a square system given as a list of rows `a` and a list `b`, by elimination with exact `Fraction`s and back substitution. When a pivot place holds 0, swap in the first row below with a non-zero entry in that column; if there is none, the system has no single solution, so raise `ValueError`. Return the solution as a list of `Fraction`s, and leave `a` and `b` unchanged. Then print `[str(v) for v in solve([[0, 2, 1], [1, 1, 1], [2, 1, 3]], [7, 6, 13])]`.",
    question: {
      kind: "code",
      fileName: "solve.py",
      starterCode: `from fractions import Fraction


def solve(a, b):
    return [Fraction(0)] * len(b)
`,
      tests: `from fractions import Fraction


def test_one_solution():
    expect_equal(solve([[1, 1, 1], [2, 1, -1], [1, -1, 2]], [6, 1, 5]), [1, 2, 3])
    expect_equal(solve([[2, 1], [1, 3]], [3, 5]), [Fraction(4, 5), Fraction(7, 5)])


def test_swap():
    expect_equal(solve([[0, 1], [1, 0]], [5, 7]), [7, 5])


def test_no_single_solution():
    with expect_raises(ValueError):
        solve([[1, 2], [2, 4]], [3, 6])
    with expect_raises(ValueError):
        solve([[1, 1, 1], [1, 2, 3], [2, 3, 4]], [3, 6, 10])


def test_unchanged():
    a, b = [[0, 1], [1, 0]], [5, 7]
    solve(a, b)
    expect_equal((a, b), ([[0, 1], [1, 0]], [5, 7]))


def test_program():
    expect_equal(output(), "['1', '2', '3']\\n")
`,
    },
    solution: `from fractions import Fraction


def solve(a, b):
    n = len(a)
    m = [[Fraction(v) for v in row] + [Fraction(rhs)] for row, rhs in zip(a, b)]
    for col in range(n):
        pivot = next((r for r in range(col, n) if m[r][col] != 0), None)
        if pivot is None:
            raise ValueError("no single solution")
        m[col], m[pivot] = m[pivot], m[col]
        for r in range(col + 1, n):
            factor = m[r][col] / m[col][col]
            m[r] = [p - factor * q for p, q in zip(m[r], m[col])]
    x = [Fraction(0)] * n
    for r in range(n - 1, -1, -1):
        known = sum(m[r][k] * x[k] for k in range(r + 1, n))
        x[r] = (m[r][n] - known) / m[r][r]
    return x


print([str(v) for v in solve([[0, 2, 1], [1, 1, 1], [2, 1, 3]], [7, 6, 13])])
`,
    hints: [
      "Copy each row into a new list of Fractions, with b's entry on the end, so the inputs stay as they were.",
      "For each column, find a row with a non-zero entry from the pivot place down, swap it up, then clear below.",
      "Back substitution: each unknown is the right-hand side, less what is known, divided by the pivot.",
    ],
  }),
  written({
    id: "el-prove",
    concept: "la.elimination",
    mode: "reasoning",
    difficulty: 1,
    slot: "el-prove",
    ...proof(
      "Two linear equations are written $r \\cdot x = p$ and $s \\cdot x = q$, where $r$ and $s$ are rows of coefficients and $x$ the vector of unknowns. Prove that replacing the second equation by $(s - cr) \\cdot x = q - cp$, for any number $c$, leaves the set of solutions of the pair unchanged.",
      {
        rubric: [
          {
            criterion: "claim",
            guide:
              "States what must be shown: a vector solves the old pair exactly when it solves the new pair, so the two sets of solutions are equal.",
            concepts: ["la.elimination", "la.linear-systems"],
          },
          {
            criterion: "cases",
            guide:
              "Proves both directions: an old solution solves the new pair, and a new solution solves the old pair. Score 1 when only one direction is proved.",
            concepts: ["la.elimination"],
          },
          {
            criterion: "justified",
            guide:
              "Each step uses the rules of the dot product: (s − cr) · x = s · x − c(r · x), so the new second equation holds when s · x = q and r · x = p; and conversely s · x = (s − cr) · x + c(r · x) = q − cp + cp = q. The first equation is unchanged, which the second direction needs.",
            concepts: ["la.dot-product"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the two pairs have exactly the same solutions.",
          },
        ],
        solution: [
          "We show that a vector $x$ solves $r \\cdot x = p$, $s \\cdot x = q$ exactly when it solves $r \\cdot x = p$, $(s - cr) \\cdot x = q - cp$.",
          "Suppose $r \\cdot x = p$ and $s \\cdot x = q$. Then $(s - cr) \\cdot x = s \\cdot x - c(r \\cdot x) = q - cp$, so $x$ solves the new pair.",
          "Conversely, suppose $r \\cdot x = p$ and $(s - cr) \\cdot x = q - cp$. Then $s \\cdot x = (s - cr) \\cdot x + c(r \\cdot x) = q - cp + cp = q$, so $x$ solves the old pair.",
          "Each pair's solutions are solutions of the other, so the two sets of solutions are equal. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "We show x solves the old pair if and only if it solves the new one; the first equation is the same in both.",
              "If r · x = p and s · x = q, then (s − cr) · x = s · x − c(r · x) = q − cp.",
              "If r · x = p and (s − cr) · x = q − cp, then s · x = (s − cr) · x + c(r · x) = q − cp + cp = q.",
              "So both pairs have the same solutions.",
            ].join("\n"),
            scores: { claim: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "Let x be a solution, so r · x = p and s · x = q.",
              "Then (s − cr) · x = s · x − c(r · x) = q − cp, so x solves the new pair.",
              "So the solutions are unchanged.",
            ].join("\n"),
            scores: { claim: 1, cases: 1, justified: 2, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "assumes what is to be shown",
            answer: [
              "Row operations do not change the solutions of a system.",
              "Replacing s · x = q by (s − cr) · x = q − cp is a row operation.",
              "So the solutions are unchanged.",
            ].join("\n"),
            scores: { claim: 1, cases: 0, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "sign slip",
            answer: [
              "If r · x = p and s · x = q, then (s − cr) · x = s · x + c(r · x) = q + cp.",
              "Conversely, if (s − cr) · x = q − cp and r · x = p, then s · x = q.",
              "So the solutions are the same.",
            ].join("\n"),
            scores: { claim: 1, cases: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "There are two directions: old solutions solve the new pair, and new solutions solve the old pair.",
          "Expand (s − cr) · x with the rules of the dot product.",
        ],
      },
    ),
  }),
];
