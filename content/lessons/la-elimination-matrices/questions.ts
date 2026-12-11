import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MUL = (a: string, b: string) =>
  `(lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))])(${a}, ${b})`;

/** The questions written for elimination as matrices, each served as written. */
export const questions = [
  // Elementary matrices.
  written({
    id: "em-identity",
    concept: "la.elementary-matrices",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "em-steps",
    prompt:
      "The 3 by 3 elementary matrix $E$ takes 3 times row 1 from row 2 of whatever it multiplies. What is the entry in row 2, column 1 of $E$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    wrong: ["3", "1", "0"],
    explanation:
      "E is the identity with −3 in row 2, column 1: row 2 of EA is then 1 × row 2 of A plus −3 × row 1 of A, which is the step. The minus sign is what takes the rows away.",
    hints: ["Row 2 of EA is a combination of the rows of A.", "Which coefficient goes with row 1?"],
    check: `next(x for x in range(-9, 10) if ${MUL("[[1, 0, 0], [x, 1, 0], [0, 0, 1]]", "[[1, 2, 3], [4, 5, 6], [7, 8, 10]]")}[1] == [1, -1, -3])`,
  }),
  written({
    id: "em-inverse",
    concept: "la.elementary-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "em-steps",
    prompt:
      "$E = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & 1 & 0 \\\\ 4 & 0 & 1 \\end{pmatrix}$. What is the entry in row 3, column 1 of the matrix that undoes $E$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["4", "0.25", "1"],
    explanation:
      "E adds 4 times row 1 to row 3, so the step that undoes it takes 4 times row 1 away again: the identity with −4 in the same place. Multiplying the two gives I.",
    hints: ["What does E do to the rows?", "Undo it by doing the opposite step."],
    check: `next(x for x in range(-9, 10) if ${MUL("[[1, 0, 0], [0, 1, 0], [4, 0, 1]]", "[[1, 0, 0], [0, 1, 0], [x, 0, 1]]")} == [[1, 0, 0], [0, 1, 0], [0, 0, 1]])`,
  }),
  written({
    id: "em-which",
    concept: "la.elementary-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "em-steps",
    prompt:
      "$EA$ is the 3 by 3 matrix $A$ with 5 times row 3 taken from row 1. $E$ is the identity with one entry changed. In which column of row 1 is that entry?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "5", "2"],
    explanation:
      "Row 1 of EA is row 1 of E times A, a combination of the rows of A. To take 5 times row 3, the coefficient of row 3 must be −5, and that coefficient sits in column 3 of row 1 of E.",
    hints: ["Row 1 of E holds the coefficients of the rows of A.", "Which row of A is taken away?"],
    check: `next(c + 1 for c in range(1, 3) if ${MUL("[[-5 if (r, k) == (0, c) else int(r == k) for k in range(3)] for r in range(3)]", "[[1, 2, 3], [4, 5, 6], [7, 8, 10]]")}[0] == [-34, -38, -47])`,
  }),
  written({
    id: "em-scale",
    concept: "la.elementary-matrices",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "em-steps",
    prompt:
      "$E$ is the 3 by 3 identity with $-2$ in row 3, column 2, and $A = \\begin{pmatrix} 1 & 4 \\\\ 2 & 0 \\\\ 7 & 3 \\end{pmatrix}$. What is the entry in row 3, column 1 of $EA$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["11", "5", "7"],
    explanation:
      "EA is A with 2 times row 2 taken from row 3, so its row 3 is (7, 3) − 2 × (2, 0) = (3, 3), and the entry in column 1 is 3. Rows 1 and 2 are unchanged.",
    hints: ["What step does E do?", "Only row 3 changes."],
    check: `${MUL("[[1, 0, 0], [0, 1, 0], [0, -2, 1]]", "[[1, 4], [2, 0], [7, 3]]")}[2][0]`,
  }),
  written({
    id: "em-product",
    concept: "la.elementary-matrices",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "em-steps",
    prompt:
      "Elimination on a 3 by 3 matrix takes 2 times row 1 from row 2, then takes row 1 from row 3, then adds 4 times the new row 2 to row 3. One matrix $E$ does all three steps. What is its entry in row 3, column 1?",
    question: { kind: "number" },
    key: { kind: "number", value: -9 },
    explanation:
      "E = E₃₂E₃₁E₂₁, the first step nearest A. E₃₁E₂₁ has rows (1, 0, 0), (−2, 1, 0) and (−1, 0, 1). The last step adds 4 times its row 2 to its row 3: (−1, 0, 1) + 4 × (−2, 1, 0) = (−9, 4, 1). The −9 mixes the multipliers: −1 from the second step and 4 × (−2) from the first and third.",
    hints: [
      "Multiply the steps in order, the first nearest A: E₃₂E₃₁E₂₁.",
      "Apply each step to the identity in turn and watch row 3.",
    ],
    check: `${MUL("[[1, 0, 0], [0, 1, 0], [0, 4, 1]]", MUL("[[1, 0, 0], [0, 1, 0], [-1, 0, 1]]", "[[1, 0, 0], [-2, 1, 0], [0, 0, 1]]"))}[2][0]`,
  }),
  written({
    id: "em-inverse-product",
    concept: "la.elementary-matrices",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "em-steps",
    prompt:
      "$E_{21}$ takes 2 times row 1 from row 2, and $E_{32}$ takes 5 times row 2 from row 3, both 3 by 3. $E = E_{32}E_{21}$. What is the entry in row 3, column 1 of $E^{-1} = E_{21}^{-1}E_{32}^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Apply the factors to I from the right: E₃₂⁻¹ adds 5 times row 2 to row 3, putting 5 in row 3, column 2; then E₂₁⁻¹ adds 2 times row 1 to row 2, putting 2 in row 2, column 1. Row 3 never gains anything in column 1, so the entry is 0. In this order the multipliers sit apart, unmixed; E itself has 10 there.",
    hints: ["Each inverse adds a multiple of a row back.", "Apply the right-hand factor to I first."],
    check: `${MUL("[[1, 0, 0], [2, 1, 0], [0, 0, 1]]", "[[1, 0, 0], [0, 1, 0], [0, 5, 1]]")}[2][0]`,
  }),
  written({
    id: "em-find",
    concept: "la.elementary-matrices",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "em-steps",
    prompt:
      "$E$ is the 2 by 2 identity with one entry below the diagonal changed, and $E\\begin{pmatrix} 2 & 1 \\\\ 6 & 5 \\end{pmatrix} = \\begin{pmatrix} 2 & 1 \\\\ 0 & 2 \\end{pmatrix}$. What is the entry in row 2, column 1 of $E$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "Row 1 is unchanged and row 2 went from (6, 5) to (0, 2), which is (6, 5) − 3 × (2, 1). So E takes 3 times row 1 from row 2, and holds −3 in row 2, column 1.",
    hints: ["Which multiple of row 1 turns the 6 into 0?", "Check it on the other entry of row 2."],
    check: `next(x for x in range(-9, 10) if ${MUL("[[1, 0], [x, 1]]", "[[2, 1], [6, 5]]")} == [[2, 1], [0, 2]])`,
  }),
  written({
    id: "em-write",
    concept: "la.elementary-matrices",
    mode: "reasoning",
    difficulty: 1,
    slot: "em-steps",
    prompt:
      "Rows are numbered from 0. Define `elementary(n, i, j, l)`, the n by n identity with `-l` in row `i`, column `j`, raising `ValueError` when `i == j`, and `times(e, a)`, the product of two matrices given as lists of rows. Then print `times(elementary(3, 2, 0, 4), [[2, 1, 1], [4, 3, 3], [8, 7, 9]])`.",
    question: {
      kind: "code",
      fileName: "elementary.py",
      starterCode: `def elementary(n, i, j, l):
    return []


def times(e, a):
    return a
`,
      tests: `def test_elementary():
    expect_equal(elementary(2, 1, 0, 3), [[1, 0], [-3, 1]])
    expect_equal(elementary(3, 0, 2, -5), [[1, 0, 5], [0, 1, 0], [0, 0, 1]])
    with expect_raises(ValueError):
        elementary(3, 1, 1, 2)


def test_times():
    expect_equal(times([[1, 2], [3, 4]], [[5], [6]]), [[17], [39]])
    expect_equal(times(elementary(2, 1, 0, 3), [[1, 2], [3, 4]]), [[1, 2], [0, -2]])


def test_undo():
    a = [[2, 1], [4, 3]]
    expect_equal(times(elementary(2, 1, 0, -2), times(elementary(2, 1, 0, 2), a)), a)


def test_program():
    expect_equal(output(), "[[2, 1, 1], [4, 3, 3], [0, 3, 5]]\\n")
`,
    },
    solution: `def elementary(n, i, j, l):
    if i == j:
        raise ValueError("an elementary matrix changes an entry off the diagonal")
    e = [[1 if r == c else 0 for c in range(n)] for r in range(n)]
    e[i][j] = -l
    return e


def times(e, a):
    return [[sum(e[r][k] * a[k][c] for k in range(len(a))) for c in range(len(a[0]))] for r in range(len(e))]


print(times(elementary(3, 2, 0, 4), [[2, 1, 1], [4, 3, 3], [8, 7, 9]]))
`,
    hints: [
      "Build the identity with a nested comprehension, then change one entry.",
      "Entry (r, c) of the product is row r of e dotted with column c of a.",
    ],
  }),
  written({
    id: "em-prove",
    concept: "la.elementary-matrices",
    mode: "reasoning",
    difficulty: 1,
    slot: "em-prove",
    ...proof(
      "For rows $i \\ne j$ and a number $\\ell$, let $E(\\ell)$ be the $n \\times n$ identity with $-\\ell$ in row $i$, column $j$. Prove that $E(\\ell)E(m) = E(\\ell + m)$ for any numbers $\\ell$ and $m$, and deduce that $E(-\\ell)$ undoes $E(\\ell)$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses what an elementary matrix does: E(ℓ)M is M with ℓ times row j taken from row i, every other row unchanged; or row k of a product as row k of the left factor times the right one.",
            concepts: ["la.elementary-matrices", "la.matrix-multiply"],
          },
          {
            criterion: "justified",
            guide:
              "Says why row j of E(m) is row j of the identity, because i ≠ j and E(m) differs from I only in row i, and works out row i: (row i of I) − m (row j of I) − ℓ (row j of I).",
            concepts: ["la.elementary-matrices"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes E(ℓ)E(m) = E(ℓ + m), and then that E(−ℓ)E(ℓ) = E(0) = I and E(ℓ)E(−ℓ) = I, so E(−ℓ) undoes E(ℓ).",
          },
        ],
        solution: [
          "By the theorem on elementary matrices, $E(\\ell)E(m)$ is $E(m)$ with $\\ell$ times its row $j$ taken from its row $i$, and every other row unchanged.",
          "$E(m)$ differs from $I$ only in row $i$, and $i \\ne j$, so its row $j$ is row $j$ of $I$, a 1 in place $j$.",
          "Row $i$ of $E(m)$ has 1 in place $i$ and $-m$ in place $j$. Taking $\\ell$ times row $j$ of $I$ from it leaves 1 in place $i$ and $-m - \\ell$ in place $j$.",
          "So $E(\\ell)E(m)$ is the identity with $-(\\ell + m)$ in row $i$, column $j$: it is $E(\\ell + m)$.",
          "Taking $m = -\\ell$ gives $E(\\ell)E(-\\ell) = E(0) = I$, and taking the two the other way round gives $E(-\\ell)E(\\ell) = I$. So $E(-\\ell)$ undoes $E(\\ell)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "E(ℓ)E(m) is E(m) with ℓ times its row j taken from its row i.",
              "Row j of E(m) is row j of I, since E(m) only differs from I in row i and i ≠ j.",
              "Row i of E(m) is e_i − m e_j, so row i becomes e_i − m e_j − ℓ e_j = e_i − (ℓ + m) e_j.",
              "The other rows are those of I, so the product is E(ℓ + m).",
              "With m = −ℓ, E(ℓ)E(−ℓ) = E(0) = I, and likewise E(−ℓ)E(ℓ) = I, so E(−ℓ) undoes E(ℓ).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "row j not justified",
            answer: [
              "E(ℓ)E(m) takes ℓ times row j from row i of E(m).",
              "Row i of E(m) has −m in column j, so after the step it has −m − ℓ there.",
              "So E(ℓ)E(m) = E(ℓ + m), and E(ℓ)E(−ℓ) = I.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "checked for one size",
            answer: [
              "Take n = 2, i = 2, j = 1.",
              "E(ℓ)E(m) has rows (1, 0) and (−ℓ − m, 1), which is E(ℓ + m).",
              "So the rule holds, and E(−ℓ) undoes E(ℓ).",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "multiplier added the wrong way",
            answer: [
              "E(ℓ)E(m) is E(m) with ℓ times row j taken from row i.",
              "Row j of E(m) is row j of I, as i ≠ j.",
              "Row i gains ℓ in place j, so it holds ℓ − m: the product is E(m − ℓ).",
              "So E(ℓ) undoes itself.",
            ].join("\n"),
            scores: { definitions: 2, justified: 1, conclusion: 0 },
            failsAt: 3,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "What does multiplying on the left by E(ℓ) do to the rows of E(m)?",
          "Which row of E(m) is taken away, and what does it look like?",
        ],
      },
    ),
  }),

  // Permutation matrices.
  written({
    id: "pm-count",
    concept: "la.permutation-matrices",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "em-swaps",
    prompt: "How many 4 by 4 permutation matrices are there, the identity included?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["16", "4", "12"],
    explanation:
      "A permutation matrix is the identity with its rows in some order, and four rows have 4! = 4 × 3 × 2 × 1 = 24 orders.",
    hints: ["Each permutation matrix is one order of the rows of I.", "How many orders do four things have?"],
    check: "__import__('math').factorial(4)",
  }),
  written({
    id: "pm-square",
    concept: "la.permutation-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "em-swaps",
    prompt: "$P$ is the 3 by 3 identity with rows 1 and 3 exchanged. How many entries of $P^2$ are 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "9", "2"],
    explanation:
      "P² exchanges rows 1 and 3 and then exchanges them back, so P² = I, which has three 1s, on its diagonal.",
    hints: ["What does doing the exchange twice do?", "Count the 1s in the identity."],
    check: `sum(v == 1 for row in ${MUL("[[0, 0, 1], [0, 1, 0], [1, 0, 0]]", "[[0, 0, 1], [0, 1, 0], [1, 0, 0]]")} for v in row)`,
  }),
  written({
    id: "pm-columns",
    concept: "la.permutation-matrices",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "em-swaps",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 4 & 5 & 6 \\end{pmatrix}$ and $P$ is the 3 by 3 identity with rows 1 and 2 exchanged. What is the entry in row 2, column 1 of $AP$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "2", "6"],
    explanation:
      "On the right, P exchanges columns rather than rows: AP is A with columns 1 and 2 exchanged, with rows (2, 1, 3) and (5, 4, 6). Its entry in row 2, column 1 is 5.",
    hints: ["Multiplying on the right acts on columns.", "Column 1 of AP is A times column 1 of P."],
    check: `${MUL("[[1, 2, 3], [4, 5, 6]]", "[[0, 1, 0], [1, 0, 0], [0, 0, 1]]")}[1][0]`,
  }),
  written({
    id: "pm-ones",
    concept: "la.permutation-matrices",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "em-swaps",
    prompt: "How many entries of a 5 by 5 permutation matrix are 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["5", "25", "24"],
    explanation:
      "It has exactly one 1 in each of its 5 rows, so 5 entries are 1 and the other 25 − 5 = 20 are 0, whatever the order of the rows.",
    hints: ["How many 1s does each row hold?", "Take them from the 25 entries."],
    check: "sum(v == 0 for row in [[int(k == p) for k in range(5)] for p in [3, 0, 4, 1, 2]] for v in row)",
  }),
  written({
    id: "pm-inverse-entry",
    concept: "la.permutation-matrices",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "em-swaps",
    prompt:
      "$P = \\begin{pmatrix} 0 & 0 & 1 & 0 \\\\ 1 & 0 & 0 & 0 \\\\ 0 & 0 & 0 & 1 \\\\ 0 & 1 & 0 & 0 \\end{pmatrix}$. In which column does row 3 of $P^{-1}$ have its 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "PA puts row 3 of A first, then rows 1, 4 and 2. To undo it, P⁻¹ must send each row back: the row now in place 1 came from place 3, so row 3 of P⁻¹A must be row 1 of what it is given. So row 3 of P⁻¹ has its 1 in column 1. Checking, P⁻¹ has rows e₂, e₄, e₁, e₃, and P⁻¹P = I.",
    hints: ["Say where P sends each row of A.", "P⁻¹ sends each row back to where it came from."],
    check: `next(c + 1 for c in range(4) if [[1 if (r, k) in {(0, 1), (1, 3), (2, 0), (3, 2)} else 0 for k in range(4)] for r in range(4)][2][c] == 1 and ${MUL("[[1 if (r, k) in {(0, 1), (1, 3), (2, 0), (3, 2)} else 0 for k in range(4)] for r in range(4)]", "[[0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 1, 0, 0]]")} == [[int(r == k) for k in range(4)] for r in range(4)])`,
  }),
  written({
    id: "pm-product",
    concept: "la.permutation-matrices",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "em-swaps",
    prompt:
      "$P$ is the 3 by 3 identity with rows 1 and 2 exchanged, and $Q$ is the 3 by 3 identity with rows 2 and 3 exchanged. In which column does row 1 of $PQ$ have its 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Row 1 of PQ is row 1 of P times Q. Row 1 of P is e₂, a single 1 in place 2, so it picks out row 2 of Q, which is e₃. So row 1 of PQ has its 1 in column 3: PQ puts row 3 of a matrix first.",
    hints: ["Row 1 of PQ is row 1 of P times Q.", "Row 1 of P picks out one row of Q."],
    check: `next(c + 1 for c in range(3) if ${MUL("[[0, 1, 0], [1, 0, 0], [0, 0, 1]]", "[[1, 0, 0], [0, 0, 1], [0, 1, 0]]")}[0][c] == 1)`,
  }),
  written({
    id: "pm-cube",
    concept: "la.permutation-matrices",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "em-swaps",
    prompt: "How many 3 by 3 permutation matrices $P$ have $P^3 = I$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Of the 3! = 6 orders of three rows, the identity has P³ = I, and so do the two that move all three rows round in a cycle, since three moves round bring every row back. A single exchange has P² = I, so P³ = P ≠ I. That leaves 1 + 2 = 3.",
    hints: ["List the six orders of three rows.", "What does P³ equal when P is a single exchange?"],
    check: `sum(1 for p in __import__('itertools').permutations(range(3)) if (lambda P: ${MUL(MUL("P", "P"), "P")} == [[int(r == k) for k in range(3)] for r in range(3)])([[int(p[r] == k) for k in range(3)] for r in range(3)]))`,
  }),
  written({
    id: "pm-write",
    concept: "la.permutation-matrices",
    mode: "reasoning",
    difficulty: 1,
    slot: "em-swaps",
    prompt:
      "Rows are numbered from 0, and an order is a list such as `[2, 0, 1]`, meaning row 0 of the result is row 2 of the input, and so on. Define `permutation(order)`, the permutation matrix whose row `i` is row `order[i]` of the identity, `reorder(order, a)`, the rows of `a` in that order, and `undo(order)`, the order that puts the rows back. Then print `undo([2, 0, 3, 1])`.",
    question: {
      kind: "code",
      fileName: "permutation.py",
      starterCode: `def permutation(order):
    return []


def reorder(order, a):
    return a


def undo(order):
    return order
`,
      tests: `def times(p, a):
    return [[sum(p[r][k] * a[k][c] for k in range(len(a))) for c in range(len(a[0]))] for r in range(len(p))]


def test_permutation():
    expect_equal(permutation([1, 0]), [[0, 1], [1, 0]])
    expect_equal(permutation([2, 0, 1]), [[0, 0, 1], [1, 0, 0], [0, 1, 0]])


def test_reorder_is_the_product():
    a = [[1, 2], [3, 4], [5, 6]]
    expect_equal(reorder([2, 0, 1], a), [[5, 6], [1, 2], [3, 4]])
    expect_equal(reorder([2, 0, 1], a), times(permutation([2, 0, 1]), a))


def test_undo():
    a = [[1], [2], [3], [4]]
    for order in ([0, 1, 2, 3], [1, 0, 3, 2], [2, 0, 3, 1], [3, 2, 1, 0]):
        expect_equal(reorder(undo(order), reorder(order, a)), a)


def test_program():
    expect_equal(output(), "[1, 3, 0, 2]\\n")
`,
    },
    solution: `def permutation(order):
    n = len(order)
    return [[1 if k == order[i] else 0 for k in range(n)] for i in range(n)]


def reorder(order, a):
    return [a[k] for k in order]


def undo(order):
    back = [0] * len(order)
    for i, k in enumerate(order):
        back[k] = i
    return back


print(undo([2, 0, 3, 1]))
`,
    hints: [
      "Row i of the permutation matrix has its single 1 in column order[i].",
      "If order sends row k to place i, the order that undoes it sends place i back to k: back[k] = i.",
    ],
  }),
  written({
    id: "pm-prove",
    concept: "la.permutation-matrices",
    mode: "reasoning",
    difficulty: 1,
    slot: "em-prove",
    ...proof(
      "A permutation matrix is the $n \\times n$ identity with its rows in some order: row $i$ is row $\\sigma(i)$ of $I$ for a bijection $\\sigma$ of $\\{1, \\dots, n\\}$. Prove that the product of two $n \\times n$ permutation matrices is a permutation matrix.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the two matrices with bijections, row i of P is row σ(i) of I and row i of Q is row τ(i) of I, and uses row i of PQ as row i of P times Q.",
            concepts: ["la.permutation-matrices", "la.matrix-multiply"],
          },
          {
            criterion: "justified",
            guide:
              "Shows row i of PQ is row σ(i) of Q, because row i of P has a single 1 in place σ(i), and so is row τ(σ(i)) of I.",
            concepts: ["la.permutation-matrices"],
          },
          {
            criterion: "strategy",
            guide:
              "Says why τ∘σ is a bijection of {1, …, n}, as a composition of bijections, so the rows of PQ are the rows of I in a new order, each once.",
            concepts: ["dm.injective-surjective"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that PQ is a permutation matrix.",
          },
        ],
        solution: [
          "Let row $i$ of $P$ be row $\\sigma(i)$ of $I$ and row $i$ of $Q$ be row $\\tau(i)$ of $I$, for bijections $\\sigma$ and $\\tau$.",
          "Row $i$ of $PQ$ is row $i$ of $P$ times $Q$: a combination of the rows of $Q$ with the entries of row $i$ of $P$ as coefficients.",
          "Row $i$ of $P$ has a single 1, in place $\\sigma(i)$, and 0 elsewhere, so row $i$ of $PQ$ is row $\\sigma(i)$ of $Q$, which is row $\\tau(\\sigma(i))$ of $I$.",
          "The composition $\\tau \\circ \\sigma$ of two bijections of $\\{1, \\dots, n\\}$ is a bijection, so the rows of $PQ$ are the rows of $I$, each exactly once, in the order $\\tau \\circ \\sigma$.",
          "So $PQ$ is a permutation matrix. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Row i of P is e_σ(i) and row i of Q is e_τ(i), with σ and τ bijections.",
              "Row i of PQ = (row i of P) Q = row σ(i) of Q, as row i of P is a single 1 in place σ(i).",
              "That is e_τ(σ(i)).",
              "τ∘σ is a composition of bijections, so a bijection, so the rows of PQ are the rows of I in a new order.",
              "Hence PQ is a permutation matrix.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "bijection never argued",
            answer: [
              "Row i of PQ is row i of P times Q, which picks out one row of Q.",
              "So every row of PQ is a row of I.",
              "So PQ is a permutation matrix.",
            ].join("\n"),
            scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "only counted the ones",
            answer: [
              "P and Q each have n ones.",
              "Multiplying, PQ has n ones too.",
              "So PQ is a permutation matrix.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "What is row i of PQ, in terms of row i of P and the rows of Q?",
          "Row i of P has a single 1. Which row of Q does it pick out?",
          "Why does each row of I appear exactly once?",
        ],
      },
    ),
  }),
];
