import "server-only";
import { py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for orthogonal subspaces and orthogonal complements, each served as written. */
export const questions = [
  // Orthogonal subspaces.
  written({
    id: "os-row-k",
    concept: "la2.orthogonal-subspaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "or-orthogonal",
    prompt:
      "The row space of $A$ is the line through $(1, 2, 3)$. For which number $k$ is $(1, k, 1)$ in the null space of $A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "-1", "-4"],
    explanation: "The null space is perpendicular to the row space, so 1 + 2k + 3 = 0, which gives k = −2.",
    hints: ["The null space is perpendicular to the row space.", "Set the dot product with (1, 2, 3) to 0."],
    check: "-(1 + 3) / 2",
  }),
  written({
    id: "os-largest",
    concept: "la2.orthogonal-subspaces",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "or-orthogonal",
    prompt:
      "$V$ and $W$ are orthogonal subspaces of $\\mathbb{R}^5$, and $V$ has dimension 2. What is the largest dimension $W$ can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "2", "4"],
    explanation:
      "W lies inside the orthogonal complement of V, which has dimension 5 − 2 = 3, and W can be that whole complement.",
    hints: ["Orthogonal subspaces share only 0.", "Where must W lie?"],
    check: "5 - 2",
  }),
  written({
    id: "os-left-null",
    concept: "la2.orthogonal-subspaces",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "or-orthogonal",
    prompt:
      "For which number $k$ is $y = (1, -2, k)$ in the left null space of $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\\\ 5 & 6 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["-1", "2", "0"],
    explanation:
      "y must be perpendicular to each column. The first column gives 1 − 6 + 5k = 0, so k = 1, and the second agrees: 2 − 8 + 6 = 0.",
    hints: [
      "The left null space is perpendicular to the column space.",
      "Take the dot product of y with the first column.",
    ],
    check: py("next(k for k in range(-9, 10) if mv(T([[1, 2], [3, 4], [5, 6]]), [1, -2, k]) == [0, 0])"),
  }),
  written({
    id: "os-combination",
    concept: "la2.orthogonal-subspaces",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "or-orthogonal",
    prompt:
      "$x$ is in the null space of $A$, whose rows are $r_1$ and $r_2$. What is the dot product of $2r_1 - 3r_2$ with $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["-1", "1", "5"],
    explanation:
      "Ax = 0 says r₁ · x = 0 and r₂ · x = 0, so (2r₁ − 3r₂) · x = 2 × 0 − 3 × 0 = 0. Every vector in the row space is perpendicular to x.",
    hints: ["What does Ax = 0 say about each row?", "The dot product keeps sums and multiples."],
    check: "2 * 0 - 3 * 0",
  }),
  written({
    id: "os-normal",
    concept: "la2.orthogonal-subspaces",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "or-orthogonal",
    prompt:
      "For which number $k$ is the line through $(1, -2, k)$ orthogonal to the plane spanned by $(1, 0, -1)$ and $(0, 1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The line must be perpendicular to both spanning vectors. With (1, 0, −1): 1 − k = 0, so k = 1. With (0, 1, 2): −2 + 2k = 0, which agrees.",
    hints: ["Checking a basis of each is enough.", "Set both dot products to 0."],
    check: py("null([[1, 0, -1], [0, 1, 2]])[0][2] / null([[1, 0, -1], [0, 1, 2]])[0][0]"),
  }),
  written({
    id: "os-missing-row",
    concept: "la2.orthogonal-subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "or-orthogonal",
    prompt:
      "$x = (2, -1, 0)$ is in the null space of a $2 \\times 3$ matrix whose rows are $(1, 2, 5)$ and $(3, c, 1)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "x is perpendicular to every row. The first row checks: 2 − 2 + 0 = 0. The second needs 6 − c + 0 = 0, so c = 6.",
    hints: ["The null space is perpendicular to each row.", "Take the dot product of x with the second row."],
    check: "3 * 2",
  }),
  written({
    id: "os-null-line",
    concept: "la2.orthogonal-subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "or-orthogonal",
    prompt:
      "$A$ has rows $(1, 1, 0)$, $(0, 1, 1)$ and $(1, 2, 1)$. Its null space is the line through $(1, a, 1)$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Row 3 is row 1 plus row 2, so the row space is the plane of the first two rows and the null space is the line perpendicular to it. Perpendicular to (1, 1, 0) means 1 + a = 0, so a = −1, and (0, 1, 1) agrees.",
    hints: ["The null space is perpendicular to every row.", "Use the first row."],
    check: py("null([[1, 1, 0], [0, 1, 1], [1, 2, 1]])[0][1]"),
  }),
  written({
    id: "os-planes",
    concept: "la2.orthogonal-subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "or-orthogonal",
    prompt: "Two planes through 0 in $\\mathbb{R}^3$ meet in a subspace. What is the smallest dimension it can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Each plane is the null space of one nonzero row, so their meeting is the null space of a 2 by 3 matrix, of dimension at least 3 − 2 = 1. That shared line is why two planes are never orthogonal.",
    hints: [
      "Each plane is the set of x perpendicular to one normal vector.",
      "Their meeting is the null space of a matrix with two rows.",
    ],
    check: "3 - 2",
  }),
  written({
    id: "os-write",
    concept: "la2.orthogonal-subspaces",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "or-orthogonal",
    prompt:
      "Define `orthogonal(vs, ws)`: return `True` when every vector in the list `vs` has dot product 0 with every vector in the list `ws`, and `False` otherwise. Vectors are lists of numbers of the same length. Then print `orthogonal([[1, 1, 1], [1, 2, 3]], [[1, -2, 1]])`.",
    question: {
      kind: "code",
      fileName: "orthogonal.py",
      starterCode: `def orthogonal(vs, ws):
    return False
`,
      tests: `def test_row_and_null():
    expect_equal(orthogonal([[1, 2]], [[-2, 1]]), True)


def test_not_orthogonal():
    expect_equal(orthogonal([[1, 0, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1]]), False)


def test_one_pair_fails():
    expect_equal(orthogonal([[1, 0], [0, 1]], [[0, 1]]), False)


def test_empty():
    expect_equal(orthogonal([], [[1, 2]]), True)


def test_program():
    expect_equal(output(), "True\\n")
`,
    },
    solution: `def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def orthogonal(vs, ws):
    return all(dot(v, w) == 0 for v in vs for w in ws)


print(orthogonal([[1, 1, 1], [1, 2, 3]], [[1, -2, 1]]))
`,
    hints: [
      "Check every pair, one vector from each list.",
      "A single pair with a nonzero dot product makes the answer False.",
    ],
  }),
  // Orthogonal complements.
  written({
    id: "oc-dimension",
    concept: "la2.orthogonal-complement",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "or-complement",
    prompt: "$V$ is a subspace of $\\mathbb{R}^7$ of dimension 3. What is the dimension of $V^\\perp$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "7", "10"],
    explanation: "dim V + dim V⊥ = n, so dim V⊥ = 7 − 3 = 4.",
    hints: ["The dimensions of V and its complement add up to n."],
    check: "7 - 3",
  }),
  written({
    id: "oc-line",
    concept: "la2.orthogonal-complement",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "or-complement",
    prompt:
      "$V$ is the line through $(1, 2)$ in $\\mathbb{R}^2$. Its orthogonal complement is the line through $(k, 1)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "1", "-1"],
    explanation: "(k, 1) is perpendicular to (1, 2) when k + 2 = 0, so k = −2.",
    hints: ["The complement holds the vectors perpendicular to (1, 2).", "Set the dot product to 0."],
    check: "-2 * 1",
  }),
  written({
    id: "oc-split-line",
    concept: "la2.orthogonal-complement",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "or-complement",
    prompt:
      "$x = (3, 1)$ splits into a part on the line through $(1, 1)$ and a part perpendicular to it. What is the first entry of the part on the line?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "The part on the line is ((3, 1) · (1, 1)) / ((1, 1) · (1, 1)) times (1, 1), which is 4/2 times (1, 1) = (2, 2). The other part, (1, −1), is perpendicular to it.",
    hints: ["Project x onto the line.", "Divide the dot product with (1, 1) by the length squared of (1, 1)."],
    check: "(3 * 1 + 1 * 1) / 2 * 1",
  }),
  written({
    id: "oc-twice",
    concept: "la2.orthogonal-complement",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "or-complement",
    prompt: "$V$ is a plane through 0 in $\\mathbb{R}^3$. What is the dimension of $(V^\\perp)^\\perp$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "(V⊥)⊥ = V, so it is the plane again: dimension 2. In steps, V⊥ has dimension 1, and its complement 3 − 1 = 2.",
    hints: ["Take the complement once, then again.", "The complement of the complement is the subspace itself."],
    check: "3 - (3 - 2)",
  }),
  written({
    id: "oc-split-plane",
    concept: "la2.orthogonal-complement",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "or-complement",
    prompt:
      "$A = \\begin{pmatrix} 1 & 1 & 1 \\end{pmatrix}$. Split $x = (0, 3, 6)$ into $x_r$ in the row space of $A$ and $x_n$ in its null space. What is the first entry of $x_n$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "The row space is the line through (1, 1, 1). x_r = (9/3)(1, 1, 1) = (3, 3, 3), so x_n = x − x_r = (−3, 0, 3), whose entries add to 0 as they must.",
    hints: ["x_r is the projection of x onto the line through (1, 1, 1).", "x_n is what is left: x − x_r."],
    check: "0 - (0 + 3 + 6) / 3",
  }),
  written({
    id: "oc-redundant",
    concept: "la2.orthogonal-complement",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "or-complement",
    prompt:
      "$V$ is spanned by $(1, 1, 0, 0)$, $(0, 0, 1, 1)$ and $(1, 1, 1, 1)$ in $\\mathbb{R}^4$. What is the dimension of $V^\\perp$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The third vector is the sum of the first two, so V has dimension 2, and V⊥ has dimension 4 − 2 = 2. Counting the three spanning vectors would give 1, which is wrong.",
    hints: ["What is the dimension of V itself?", "Look for a spanning vector that is a combination of the others."],
    check: py("len(null([[1, 1, 0, 0], [0, 0, 1, 1], [1, 1, 1, 1]]))"),
  }),
  written({
    id: "oc-sees-row",
    concept: "la2.orthogonal-complement",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "or-complement",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$ and $x = (5, 0)$, which splits as $x_r + x_n$ into its row space and null space parts. What is the first entry of $Ax_r$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Ax_n = 0, so Ax_r = Ax = (5, 10), with no need to find x_r. Its first entry is 5. (In fact x_r = (1, 2) and x_n = (4, −2).)",
    hints: ["What does A do to x_n?", "So Ax_r equals what?"],
    check: py("mv([[1, 2], [2, 4]], [5, 0])[0]"),
  }),
  written({
    id: "oc-normal-line",
    concept: "la2.orthogonal-complement",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "or-complement",
    prompt:
      "$V$ is the plane spanned by $(1, 0, 2)$ and $(0, 1, -1)$. Its orthogonal complement is the line through $(k, 1, 1)$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "V⊥ is the null space of the matrix with rows (1, 0, 2) and (0, 1, −1). Its special solution with x₃ = 1 is (−2, 1, 1), so k = −2.",
    hints: ["V⊥ is the null space of the matrix whose rows span V.", "Find its special solution."],
    check: py("null([[1, 0, 2], [0, 1, -1]])[0][0]"),
  }),
  written({
    id: "oc-prove",
    concept: "la2.orthogonal-complement",
    mode: "reasoning",
    difficulty: 1,
    slot: "or-prove",
    ...proof(
      "Prove that $A^\\mathsf{T}Ax = 0$ only when $Ax = 0$, so that $A^\\mathsf{T}A$ and $A$ have the same null space.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the null space as the set of x with Mx = 0, and either the length squared vᵀv or the orthogonal complements of the column space and the left null space.",
            concepts: ["la2.column-null-space", "la.length"],
          },
          {
            criterion: "strategy",
            guide: "Shows both inclusions: N(A) inside N(AᵀA), which is immediate, and the reverse, the real content.",
            concepts: ["la2.subspaces"],
          },
          {
            criterion: "justified",
            guide:
              "For the reverse, either xᵀAᵀAx = (Ax)ᵀ(Ax) = ‖Ax‖² = 0, so Ax = 0; or Ax lies in C(A) and, by AᵀAx = 0, in N(Aᵀ), which are orthogonal complements and share only 0. Score 0 for cancelling Aᵀ.",
            concepts: ["la2.orthogonal-complement", "la2.orthogonal-subspaces"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the two null spaces are equal.",
          },
        ],
        solution: [
          "If $Ax = 0$, then $A^\\mathsf{T}Ax = A^\\mathsf{T}0 = 0$, so $N(A)$ lies inside $N(A^\\mathsf{T}A)$.",
          "Now suppose $A^\\mathsf{T}Ax = 0$. The vector $Ax$ is in the column space $C(A)$.",
          "And $A^\\mathsf{T}(Ax) = 0$ says $Ax$ is in the left null space $N(A^\\mathsf{T})$, which is the orthogonal complement of $C(A)$.",
          "A vector in a subspace and in its orthogonal complement is perpendicular to itself, so $(Ax)^\\mathsf{T}(Ax) = 0$ and $Ax = 0$.",
          "So $N(A^\\mathsf{T}A)$ lies inside $N(A)$, and the two null spaces are equal. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "by length",
            answer: [
              "If Ax = 0 then AᵀAx = 0, so N(A) ⊆ N(AᵀA).",
              "If AᵀAx = 0, multiply on the left by xᵀ: 0 = xᵀAᵀAx = (Ax)ᵀ(Ax) = ‖Ax‖².",
              "Only the zero vector has length 0, so Ax = 0. Hence N(AᵀA) ⊆ N(A), and they are equal.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by complements",
            answer: [
              "Clearly Ax = 0 gives AᵀAx = 0.",
              "Conversely, if AᵀAx = 0 then Ax is in N(Aᵀ), and Ax is in C(A) as well.",
              "N(Aᵀ) is the orthogonal complement of C(A), so they meet only in 0, and Ax = 0. So the null spaces are equal.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "cancels the transpose",
            answer: [
              "If AᵀAx = 0, cancel Aᵀ from both sides to get Ax = 0.",
              "And if Ax = 0 then AᵀAx = 0. So the null spaces are the same.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one inclusion",
            answer: [
              "If Ax = 0 then AᵀAx = Aᵀ(Ax) = Aᵀ0 = 0.",
              "So every x in N(A) is in N(AᵀA), and the null spaces are the same.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "missing-case",
          },
        ],
        hints: ["One inclusion is immediate. For the other, where does the vector Ax live?", "Try xᵀAᵀAx."],
      },
    ),
  }),
];
