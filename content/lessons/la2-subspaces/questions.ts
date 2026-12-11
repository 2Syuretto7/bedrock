import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for vector spaces and subspaces, each served as written. */
export const questions = [
  // Vector spaces.
  written({
    id: "vs-poly-combo",
    concept: "la2.vector-spaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vs-spaces",
    prompt:
      "In the space of polynomials of degree at most 2, $p = 2 + x - x^2$ and $q = 1 - 3x + 4x^2$. What is the coefficient of $x$ in $3p - q$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["0", "-6", "3"],
    explanation:
      "Polynomials add and scale coefficient by coefficient: the x coefficient of 3p − q is 3 × 1 − (−3) = 6.",
    hints: ["Treat p and q as the vectors of their coefficients.", "Work on the x coefficients alone."],
    check: "3 * 1 - (-3)",
  }),
  written({
    id: "vs-matrix-combo",
    concept: "la2.vector-spaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vs-spaces",
    prompt:
      "In the space of $2 \\times 2$ matrices, $A = \\begin{pmatrix} 1 & 4 \\\\ -2 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 3 & 1 \\\\ 5 & -1 \\end{pmatrix}$. What is the entry in row 2, column 1 of $3A - 2B$?",
    question: { kind: "number" },
    key: { kind: "number", value: -16 },
    wrong: ["4", "-11", "16"],
    explanation: "Matrices add and scale entry by entry: 3 × (−2) − 2 × 5 = −6 − 10 = −16.",
    hints: ["Work on the one entry asked for.", "3 times A's entry, minus 2 times B's."],
    check: "3 * (-2) - 2 * 5",
  }),
  written({
    id: "vs-function-combo",
    concept: "la2.vector-spaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vs-spaces",
    prompt:
      "In the space of functions from $\\mathbb{R}$ to $\\mathbb{R}$, $f(x) = x^2$ and $g(x) = 2^x$. What is $(3f - g)(3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 19 },
    wrong: ["1", "27", "-19"],
    explanation: "Functions add and scale point by point: (3f − g)(3) = 3f(3) − g(3) = 3 × 9 − 8 = 19.",
    hints: ["(3f − g)(x) means 3f(x) − g(x).", "Work out f(3) and g(3) first."],
    check: "3 * 3 ** 2 - 2 ** 3",
  }),
  written({
    id: "vs-zero-count",
    concept: "la2.vector-spaces",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "vs-spaces",
    prompt:
      "How many of these are vector spaces with the usual addition and scaling: the $2 \\times 3$ matrices; the polynomials of degree exactly 2; the functions $f$ with $f(0) = 0$; the vectors in $\\mathbb{R}^2$ with both entries at least 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "1"],
    explanation:
      "The 2 × 3 matrices and the functions with f(0) = 0 are spaces. Degree exactly 2 has no 0 and is not closed: x² + (−x² + x) = x has degree 1. Entries at least 0 fail scaling by −1.",
    hints: ["Check each holds a zero vector.", "Then try a sum, and a multiple by −1."],
    check: "2",
  }),
  written({
    id: "vs-odd-zero",
    concept: "la2.vector-spaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vs-spaces",
    prompt:
      "On the positive real numbers, define the sum $x \\oplus y = xy$ and the multiple $c \\odot x = x^c$. These obey all eight rules of a vector space. Which number is the zero vector?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The zero vector z must satisfy x ⊕ z = x for every x, that is xz = x, so z = 1. It is also 0 ⊙ x = x⁰ = 1, as the theorem 0v = 0 says.",
    hints: ["The zero vector z satisfies x ⊕ z = x.", "Write x ⊕ z with ordinary arithmetic."],
    check: "(lambda x: x / x)(7)",
  }),
  written({
    id: "vs-odd-negative",
    concept: "la2.vector-spaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vs-spaces",
    prompt:
      "On the positive real numbers, the sum is $x \\oplus y = xy$ and the multiple is $c \\odot x = x^c$. What is the negative of 4 in this space, the vector $w$ with $4 \\oplus w$ equal to the zero vector?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "The zero vector is 1, so the negative w of 4 satisfies 4w = 1, giving w = 1/4 = 0.25. It is also (−1) ⊙ 4 = 4⁻¹, as (−1)v = −v says.",
    hints: ["First find the zero vector of this space.", "Then solve 4 ⊕ w = that vector."],
    check: "4 ** -1",
  }),
  written({
    id: "vs-odd-distribute",
    concept: "la2.vector-spaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vs-spaces",
    prompt:
      "On the positive real numbers, the sum is $x \\oplus y = xy$ and the multiple is $c \\odot x = x^c$. What is $2 \\odot (3 \\oplus 5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 225 },
    explanation:
      "3 ⊕ 5 = 15, and 2 ⊙ 15 = 15² = 225. The rule c(u + v) = cu + cv holds: (2 ⊙ 3) ⊕ (2 ⊙ 5) = 9 × 25 = 225 too.",
    hints: ["Work inside the brackets first, with ⊕ meaning multiply.", "Then ⊙ means raise to the power."],
    check: "(3 * 5) ** 2",
  }),
  written({
    id: "vs-solve-matrices",
    concept: "la2.vector-spaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vs-spaces",
    prompt:
      "$A$ and $B$ are $2 \\times 2$ matrices with $A + B = \\begin{pmatrix} 3 & 1 \\\\ 0 & 2 \\end{pmatrix}$ and $A - B = \\begin{pmatrix} 1 & 1 \\\\ 2 & 0 \\end{pmatrix}$. What is the entry in row 2, column 1 of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Adding the two equations gives 2A, so A = ((A + B) + (A − B))/2, whose entry in row 2, column 1 is (0 + 2)/2 = 1. The rules let vectors be solved for as numbers are.",
    hints: ["Add the two equations.", "Then halve."],
    check: "(0 + 2) / 2",
  }),
  written({
    id: "vs-write",
    concept: "la2.vector-spaces",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "vs-spaces",
    prompt:
      "A polynomial $a_0 + a_1x + a_2x^2 + \\dots$ is stored as the list of its coefficients `[a0, a1, a2, ...]`, so lists may have different lengths. Define `add(p, q)` and `scale(c, p)`, each returning a list as long as the longer input (or as `p`), and `evaluate(p, x)`. Then print `add(scale(2, [1, -1, 2]), scale(-3, [0, 1, 1]))` and `evaluate([1, -1, 2], 3)` on one line.",
    question: {
      kind: "code",
      fileName: "polynomials.py",
      starterCode: `def add(p, q):
    return p


def scale(c, p):
    return p


def evaluate(p, x):
    return 0
`,
      tests: `def test_add():
    expect_equal(add([1, 2], [3, 4, 5]), [4, 6, 5])
    expect_equal(add([0, 0, 1], [1]), [1, 0, 1])
    expect_equal(add([], [2, 3]), [2, 3])


def test_scale():
    expect_equal(scale(3, [1, -2, 0]), [3, -6, 0])
    expect_equal(scale(0, [5, 6]), [0, 0])


def test_evaluate():
    expect_equal(evaluate([1, 2, 3], 2), 17)
    expect_equal(evaluate([4], 10), 4)
    expect_equal(evaluate([], 5), 0)


def test_program():
    expect_equal(output(), "[2, -5, 1] 16\\n")
`,
    },
    solution: `def add(p, q):
    longest = max(len(p), len(q))
    p = p + [0] * (longest - len(p))
    q = q + [0] * (longest - len(q))
    return [a + b for a, b in zip(p, q)]


def scale(c, p):
    return [c * a for a in p]


def evaluate(p, x):
    return sum(a * x**k for k, a in enumerate(p))


print(add(scale(2, [1, -1, 2]), scale(-3, [0, 1, 1])), evaluate([1, -1, 2], 3))
`,
    hints: [
      "Pad the shorter list with zeros before adding.",
      "The coefficient in place k goes with x to the power k: enumerate gives both.",
    ],
  }),
  // Subspaces.
  written({
    id: "ss-count-plane",
    concept: "la2.subspaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vs-subspaces",
    prompt:
      "How many of these are subspaces of $\\mathbb{R}^2$: the line $y = 3x$; the line $y = 3x - 2$; the $x$-axis together with the $y$-axis; the set holding only $(0, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "4", "1"],
    explanation:
      "y = 3x and {(0, 0)} are subspaces. y = 3x − 2 misses the origin, and the two axes are not closed under addition: (1, 0) + (0, 1) = (1, 1) is on neither.",
    hints: ["Check whether each holds 0.", "Then add two vectors of the set."],
    check: "2",
  }),
  written({
    id: "ss-plane-k",
    concept: "la2.subspaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vs-subspaces",
    prompt:
      "$W$ is the set of vectors $(x, y, z)$ in $\\mathbb{R}^3$ with $x + 2y - z = k$. For which number $k$ is $W$ a subspace?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "-1", "2"],
    explanation:
      "A subspace holds 0, and (0, 0, 0) satisfies the equation only when k = 0. Then it is the solutions of a matrix times x equal to 0, a plane through the origin.",
    hints: ["Every subspace holds the zero vector.", "Put (0, 0, 0) into the equation."],
    check: "0 + 2 * 0 - 0",
  }),
  written({
    id: "ss-span-c",
    concept: "la2.subspaces",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vs-subspaces",
    prompt: "For which number $c$ is $(2, c, 1)$ in the span of $(1, 2, 0)$ and $(0, 1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "2", "4"],
    explanation:
      "(2, c, 1) = a(1, 2, 0) + b(0, 1, 1): the first entry gives a = 2 and the third b = 1, so c = 2a + b = 5.",
    hints: ["Write (2, c, 1) as a(1, 2, 0) + b(0, 1, 1).", "The first and third entries fix a and b."],
    check: "2 * 2 + 1",
  }),
  written({
    id: "ss-span-line",
    concept: "la2.subspaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vs-subspaces",
    prompt: "For which number $k$ is $(3, k)$ in the span of $(2, -4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["6", "-4", "-5"],
    explanation: "The span of one vector is its multiples: (3, k) = c(2, −4) with c = 3/2, so k = −6.",
    hints: ["The span of one nonzero vector is a line through 0.", "Find the multiple that makes the first entry 3."],
    check: "-4 * 3 / 2",
  }),
  written({
    id: "ss-det-closure",
    concept: "la2.subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "vs-subspaces",
    prompt:
      "The $2 \\times 2$ matrices with determinant 0 are not a subspace. $A = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 0 & 0 \\\\ 0 & 1 \\end{pmatrix}$ both have determinant 0. What is $\\det(A + B)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "A + B is the identity, with determinant 1, so the set is not closed under addition, and fails the subspace test.",
    hints: ["Add the matrices entry by entry.", "What matrix do you get?"],
    check: "1 * 1 - 0 * 0",
  }),
  written({
    id: "ss-poly-root",
    concept: "la2.subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "vs-subspaces",
    prompt:
      "The polynomials $p$ of degree at most 2 with $p(1) = 0$ form a subspace of $\\mathbf{P}_2$. The polynomial $x^2 + bx + 3$ is in it. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    explanation: "p(1) = 1 + b + 3 = 0, so b = −4. Indeed x² − 4x + 3 = (x − 1)(x − 3).",
    hints: ["Being in the subspace means p(1) = 0.", "Put x = 1 into x² + bx + 3."],
    check: "-(1 + 3)",
  }),
  written({
    id: "ss-plane-equation",
    concept: "la2.subspaces",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "vs-subspaces",
    prompt:
      "The span of $(1, 1, 0)$ and $(0, 1, 1)$ is a plane through the origin, the solutions of $ax + by + z = 0$. What is $a + b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Both vectors must satisfy the equation: a + b = 0 from (1, 1, 0), and b + 1 = 0 from (0, 1, 1). So b = −1, a = 1, and the plane is x − y + z = 0.",
    hints: ["Each spanning vector lies in the plane.", "Put each into ax + by + z = 0."],
    check: "(lambda b: (-b) + b)(-1)",
  }),
  written({
    id: "ss-null-member",
    concept: "la2.subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vs-subspaces",
    prompt:
      "$x = (1, 2, -1)$ and $y = (0, 1, 1)$ both solve $Ax = 0$. The vector $(3, c, -1)$ is a combination of $x$ and $y$, so it solves $Ax = 0$ too. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "(3, c, −1) = 3x + by from the first entry, and the third entry gives −3 + b = −1, so b = 2 and c = 6 + 2 = 8.",
    hints: ["The first entry says how many x's.", "Then the third entry fixes how many y's."],
    check: "3 * 2 + 2 * 1",
  }),
  written({
    id: "ss-prove",
    concept: "la2.subspaces",
    mode: "reasoning",
    difficulty: 1,
    slot: "vs-prove",
    ...proof(
      "$U$ and $W$ are subspaces of a vector space $V$. Prove that their intersection $U \\cap W$ is a subspace of $V$. Then give two subspaces of $\\mathbb{R}^2$ whose union is not a subspace, and show that it is not.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the subspace test exactly: 0 in the set, and closed under addition and under scaling by every number. Uses U ∩ W as the vectors in both U and W.",
            concepts: ["la2.subspaces"],
          },
          {
            criterion: "justified",
            guide:
              "Shows 0 is in U ∩ W because it is in each; for u, v in U ∩ W, u + v and cu are in U because U is a subspace and in W because W is, so in U ∩ W. Score 1 when only one closure is checked.",
            concepts: ["la2.subspaces"],
          },
          {
            criterion: "strategy",
            guide:
              "Gives two specific subspaces, such as the two axes, and two vectors of the union whose sum is in neither, such as (1, 0) + (0, 1) = (1, 1). An example with no vectors worked out, or one where the union is a subspace, scores 0.",
            concepts: ["la2.subspaces", "la.vectors"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that U ∩ W is always a subspace, and that the union of two subspaces need not be.",
          },
        ],
        solution: [
          "Since $U$ and $W$ are subspaces, each holds $0$, so $0 \\in U \\cap W$.",
          "Let $u, v \\in U \\cap W$ and let $c$ be a number. Both are in $U$, which is closed under addition and scaling, so $u + v \\in U$ and $cu \\in U$.",
          "In the same way both are in $W$, so $u + v \\in W$ and $cu \\in W$. Hence $u + v$ and $cu$ are in $U \\cap W$.",
          "By the subspace test, $U \\cap W$ is a subspace of $V$.",
          "For the union, take $U$ the $x$-axis and $W$ the $y$-axis in $\\mathbb{R}^2$, both lines through 0 and so subspaces. $(1, 0) \\in U$ and $(0, 1) \\in W$, but $(1, 0) + (0, 1) = (1, 1)$ lies on neither axis.",
          "So $U \\cup W$ is not closed under addition, and is not a subspace. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "0 is in U and in W, so 0 ∈ U ∩ W.",
              "If u, v ∈ U ∩ W and c is a number, then u + v and cu are in U, since U is a subspace, and in W, since W is. So they are in U ∩ W, which is therefore a subspace.",
              "The x-axis and the y-axis are subspaces of ℝ², but (1, 0) + (0, 1) = (1, 1) is on neither, so their union is not closed under addition and is not a subspace.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "scaling never checked",
            answer: [
              "0 is in both, so it is in U ∩ W.",
              "If u and v are in U ∩ W, then u + v is in U and in W, so in U ∩ W. So U ∩ W is a subspace.",
              "The two axes are subspaces of ℝ², and (1, 0) + (0, 1) = (1, 1) is on neither, so their union is not a subspace.",
            ].join("\n"),
            scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 2 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "union claimed with no example",
            answer: [
              "0 is in U and W, so in U ∩ W. Sums and multiples of vectors in both stay in U and stay in W, since each is a subspace, so they stay in U ∩ W.",
              "So U ∩ W is a subspace.",
              "A union of subspaces is not a subspace in general, because adding a vector of U to a vector of W can leave both.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "the union treated like the intersection",
            answer: [
              "0 is in U, so 0 is in U ∪ W.",
              "If u, v ∈ U ∪ W then u + v is in U or in W, since each is closed under addition, so U ∪ W is closed under addition, and the same for multiples.",
              "So U ∪ W is a subspace, and so is U ∩ W, since it lies inside it.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Check the three parts of the subspace test for U ∩ W, one at a time.",
          "For the union, try two lines through 0 in the plane.",
        ],
      },
    ),
  }),
];
