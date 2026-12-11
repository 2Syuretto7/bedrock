import "server-only";
import { F, py, pyq } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** Gram–Schmidt without dividing by lengths, in Python, so every vector stays exact. */
const orthogonalise = (vectors: string) =>
  `__import__("functools").reduce(lambda done, a: done + [[x - sum(F(dot(b, a), dot(b, b)) * b[i] for b in done) for i, x in enumerate(a)]], ${vectors}, [])`;

/** The questions written for orthonormal bases and Gram–Schmidt, each served as written. */
export const questions = [
  // Orthonormal bases and orthogonal matrices.
  written({
    id: "on-coordinate",
    concept: "la2.orthonormal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gs-orthonormal",
    prompt:
      "$q_1 = (\\tfrac{3}{5}, \\tfrac{4}{5})$ and $q_2 = (-\\tfrac{4}{5}, \\tfrac{3}{5})$ are an orthonormal basis. What is the first coordinate of $(10, 5)$ in it?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "2", "14"],
    explanation: "In an orthonormal basis each coordinate is a dot product: q₁ · (10, 5) = (30 + 20)/5 = 10.",
    hints: ["Coordinates in an orthonormal basis are dot products.", "Dot (10, 5) with q₁."],
    check: "(3 * 10 + 4 * 5) / 5",
  }),
  written({
    id: "on-inverse",
    concept: "la2.orthonormal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gs-orthonormal",
    prompt:
      "$Q = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 1 \\\\ 1 & 0 & 0 \\end{pmatrix}$. What is the entry in row 1, column 3 of $Q^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "-1", "3"],
    explanation:
      "Q is a permutation matrix, so it is orthogonal and Q⁻¹ = Qᵀ. Row 1, column 3 of Qᵀ is row 3, column 1 of Q, which is 1.",
    hints: ["Are the columns of Q orthonormal?", "The inverse of an orthogonal matrix is its transpose."],
    check: py("inv([[0, 1, 0], [0, 0, 1], [1, 0, 0]])[0][2]"),
  }),
  written({
    id: "on-length",
    concept: "la2.orthonormal",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "gs-orthonormal",
    prompt: "$Q$ is a $4 \\times 4$ orthogonal matrix and $x = (1, 2, 2, 4)$. What is $\\|Qx\\|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["9", "25", "4"],
    explanation: "An orthogonal matrix keeps lengths, so ‖Qx‖ = ‖x‖ = √(1 + 4 + 4 + 16) = √25 = 5.",
    hints: ["What does an orthogonal matrix do to lengths?", "Find the length of x."],
    check: "(1 + 4 + 4 + 16) ** 0.5",
  }),
  written({
    id: "on-unit",
    concept: "la2.orthonormal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gs-orthonormal",
    prompt: "$(\\tfrac{5}{13}, k)$ is a unit vector, with $k > 0$. What is $k$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{12}{13}" },
    wrong: ["\\frac{8}{13}", "\\frac{12}{5}", "\\frac{144}{169}"],
    explanation: "Length 1 means 25/169 + k² = 1, so k² = 144/169 and k = 12/13.",
    hints: ["A unit vector has length 1.", "Solve 25/169 + k² = 1."],
    check: `${F}(12, 13)`,
  }),
  written({
    id: "on-projection",
    concept: "la2.orthonormal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gs-orthonormal",
    prompt:
      "$Q$ has orthonormal columns $q_1 = \\tfrac{1}{3}(1, 2, 2)$ and $q_2 = \\tfrac{1}{3}(2, 1, -2)$. What is the entry in row 1, column 1 of the projection $P = QQ^\\mathsf{T}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{9}" },
    explanation: "P = q₁q₁ᵀ + q₂q₂ᵀ, whose entry in row 1, column 1 is (1 × 1)/9 + (2 × 2)/9 = 5/9.",
    hints: ["QQᵀ is the sum of qᵢqᵢᵀ.", "Add the first entry of each qᵢ squared."],
    check: `${F}(1 + 4, 9)`,
  }),
  written({
    id: "on-xhat",
    concept: "la2.orthonormal",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "gs-orthonormal",
    prompt:
      "$Q$ has orthonormal columns $\\tfrac{1}{3}(1, 2, 2)$ and $\\tfrac{1}{3}(2, 1, -2)$, and $b = (3, 6, 0)$. What is the first entry of the least squares solution $\\hat{x}$ of $Qx = b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "QᵀQ = I, so the normal equations say x̂ = Qᵀb. Its first entry is (3 + 12 + 0)/3 = 5.",
    hints: ["What are the normal equations when QᵀQ = I?", "x̂ = Qᵀb."],
    check: "(1 * 3 + 2 * 6 + 2 * 0) / 3",
  }),
  written({
    id: "on-angles",
    concept: "la2.orthonormal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gs-orthonormal",
    prompt:
      "$Q$ is a $3 \\times 3$ orthogonal matrix, $u = Qx$ and $v = Qy$, with $x = (1, 2, 0)$ and $y = (2, -1, 3)$. What is $u \\cdot v + \\|u\\|^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "Q keeps dot products, so u · v = x · y = 2 − 2 + 0 = 0, and ‖u‖² = ‖x‖² = 1 + 4 = 5. The total is 5.",
    hints: ["An orthogonal matrix keeps dot products and lengths.", "Work with x and y instead of u and v."],
    check: "(2 - 2 + 0) + (1 + 4)",
  }),
  written({
    id: "on-third",
    concept: "la2.orthonormal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gs-orthonormal",
    prompt:
      "$q_1 = \\tfrac{1}{3}(1, 2, 2)$ and $q_2 = \\tfrac{1}{3}(2, 1, -2)$. A third vector $q_3 = \\tfrac{1}{3}(a, b, c)$ with $a > 0$ makes $q_1, q_2, q_3$ an orthonormal basis of $\\mathbb{R}^3$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "q₃ spans the line perpendicular to both, the null space of the matrix with rows (1, 2, 2) and (2, 1, −2), which is the line through (2, −2, 1). That has length 3, so q₃ = (2, −2, 1)/3 and a = 2.",
    hints: [
      "q₃ must be perpendicular to q₁ and q₂.",
      "Find the null space of the matrix with rows (1, 2, 2) and (2, 1, −2).",
    ],
    check: py("null([[1, 2, 2], [2, 1, -2]])[0][0]"),
  }),
  written({
    id: "on-prove",
    concept: "la2.orthonormal",
    mode: "reasoning",
    difficulty: 1,
    slot: "gs-prove",
    ...proof("Prove that orthonormal vectors $q_1, \\dots, q_n$ are linearly independent.", {
      rubric: [
        {
          criterion: "definitions",
          guide:
            "States independence as: the only combination c₁q₁ + … + cₙqₙ equal to 0 has every cᵢ = 0, and orthonormal as qᵢᵀqⱼ = 1 when i = j and 0 otherwise.",
          concepts: ["la2.independence", "la2.orthonormal"],
        },
        {
          criterion: "strategy",
          guide:
            "Takes a combination equal to 0 and dots it with each qⱼ in turn, or writes it as Qc = 0 and multiplies by Qᵀ.",
          concepts: ["la2.orthonormal"],
        },
        {
          criterion: "justified",
          guide:
            "Shows that dotting with qⱼ leaves cⱼ, because every other term has qⱼᵀqᵢ = 0 and qⱼᵀqⱼ = 1, or that QᵀQc = Ic = c.",
          concepts: ["la.dot-product"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that every cⱼ is 0, for every j, so the vectors are independent.",
        },
      ],
      solution: [
        "Suppose $c_1q_1 + \\dots + c_nq_n = 0$.",
        "Take the dot product of both sides with $q_j$, for any $j$ from 1 to $n$.",
        "On the left, $q_j^\\mathsf{T}q_i = 0$ for $i \\ne j$ and $q_j^\\mathsf{T}q_j = 1$, so only $c_j$ is left; on the right, $q_j^\\mathsf{T}0 = 0$.",
        "So $c_j = 0$, and this holds for every $j$.",
        "The only combination giving 0 has every weight 0, so the vectors are independent. $\\blacksquare$",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "Suppose c1q1 + … + cnqn = 0. Dot both sides with qj.",
            "Every term with i ≠ j vanishes since qjᵀqi = 0, and qjᵀqj = 1, so cj = 0.",
            "This works for every j, so all the c's are 0 and the q's are independent.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "with matrices",
          answer: [
            "Put the q's in the columns of Q, so QᵀQ = I. A combination giving 0 is Qc = 0.",
            "Multiplying by Qᵀ gives c = QᵀQc = Qᵀ0 = 0, so every weight is 0 and the columns are independent.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "pairs only",
          answer: [
            "Each pair qi, qj is perpendicular, so no qi is a multiple of another.",
            "So none of them is a combination of the others, and they are independent.",
          ].join("\n"),
          scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "one weight",
          answer: [
            "Suppose c1q1 + … + cnqn = 0. Dotting with q1 gives c1 = 0, since q1 is perpendicular to the others and has length 1.",
            "So the combination has weight 0, and the vectors are independent.",
          ].join("\n"),
          scores: { definitions: 2, strategy: 1, justified: 2, conclusion: 0 },
          failsAt: 2,
          failure: "quantifier-slip",
        },
      ],
      hints: ["Start from a combination that gives 0.", "Dot it with one of the q's."],
    }),
  }),
  // Gram–Schmidt and A = QR.
  written({
    id: "gs-second",
    concept: "la2.gram-schmidt",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "gs-qr",
    prompt:
      "Gram–Schmidt runs on $a_1 = (1, 0)$ and $a_2 = (3, 4)$. What is the second entry of $A_2 = a_2 - (q_1^\\mathsf{T}a_2)q_1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "0", "5"],
    explanation: "q₁ = (1, 0) and q₁ᵀa₂ = 3, so A₂ = (3, 4) − 3(1, 0) = (0, 4).",
    hints: ["q₁ is a₁ divided by its length, which is 1.", "Subtract 3 times q₁ from a₂."],
    check: "4 - 3 * 0",
  }),
  written({
    id: "gs-r11",
    concept: "la2.gram-schmidt",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "gs-qr",
    prompt: "$A = QR$ by Gram–Schmidt, and the first column of $A$ is $(3, 4)$. What is the entry $r_{11}$ of $R$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "25", "7"],
    explanation: "a₁ = r₁₁q₁ with q₁ a unit vector, so r₁₁ is the length of a₁: √(9 + 16) = 5.",
    hints: ["a₁ is r₁₁ times a unit vector.", "Find the length of (3, 4)."],
    check: "(9 + 16) ** 0.5",
  }),
  written({
    id: "gs-r12",
    concept: "la2.gram-schmidt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "gs-qr",
    prompt:
      "In $A = QR$, $q_1 = (\\tfrac{3}{5}, \\tfrac{4}{5})$ and the second column of $A$ is $a_2 = (1, 2)$. What is $r_{12}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{11}{5}" },
    wrong: ["\\frac{5}{11}", "11", "\\frac{3}{5}"],
    explanation: "r₁₂ = q₁ᵀa₂ = 3/5 + 8/5 = 11/5, the amount of q₁ in a₂.",
    hints: ["The entries of R above the diagonal are dot products qᵢᵀaₖ.", "Dot q₁ with a₂."],
    check: `${F}(3 + 8, 5)`,
  }),
  written({
    id: "gs-below",
    concept: "la2.gram-schmidt",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "gs-qr",
    prompt:
      "$A$ is a $4 \\times 4$ invertible matrix and $A = QR$ by Gram–Schmidt. How many entries of $R$ below its diagonal are nonzero?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["6", "4", "16"],
    explanation:
      "Each aₖ is a combination of q₁ to qₖ only, so R is upper triangular: every entry below the diagonal is 0.",
    hints: ["Column k of A uses which q's?", "What shape is R?"],
    check: "0",
  }),
  written({
    id: "gs-three",
    concept: "la2.gram-schmidt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "gs-qr",
    prompt:
      "Gram–Schmidt runs on $a_1 = (1, 0, 1)$, $a_2 = (1, 1, 1)$ and $a_3 = (0, 1, 2)$. What is the first entry of $A_3$, the third vector before it is divided by its length?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "A₁ = (1, 0, 1). A₂ = (1, 1, 1) − (2/2)(1, 0, 1) = (0, 1, 0). Then A₃ = (0, 1, 2) − (2/2)(1, 0, 1) − (1/1)(0, 1, 0) = (−1, 0, 1).",
    hints: [
      "Find A₂ first, then subtract from a₃ its projections onto A₁ and A₂.",
      "Before normalising, the coefficient is Aᵢᵀa₃ divided by Aᵢᵀ Aᵢ.",
    ],
    check: py(`${orthogonalise("[[1, 0, 1], [1, 1, 1], [0, 1, 2]]")}[2][0]`),
  }),
  written({
    id: "gs-r12-three",
    concept: "la2.gram-schmidt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "gs-qr",
    prompt:
      "$A = QR$ by Gram–Schmidt, where $A$ has columns $(2, 1, 2)$ and $(5, 4, 2)$. What is the entry $r_{12}$ of $R$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "q₁ = (2, 1, 2)/3, since its length is 3, and r₁₂ = q₁ᵀa₂ = (10 + 4 + 4)/3 = 6. Then A₂ = (5, 4, 2) − 6q₁ = (1, 2, −2), so r₂₂ = 3.",
    hints: ["Find q₁ by dividing the first column by its length.", "r₁₂ = q₁ᵀa₂."],
    check: "(2 * 5 + 1 * 4 + 2 * 2) / 3",
  }),
  written({
    id: "gs-solve",
    concept: "la2.gram-schmidt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "gs-qr",
    prompt:
      "$A = QR$ with $R = \\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$, and $Q^\\mathsf{T}b = (5, 6)$. What is the first entry of the least squares solution $\\hat{x}$? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{2}" },
    explanation:
      "Least squares by QR solves Rx̂ = Qᵀb by back substitution: 3x̂₂ = 6 gives x̂₂ = 2, then 2x̂₁ + 2 = 5 gives x̂₁ = 3/2.",
    hints: ["The normal equations reduce to Rx̂ = Qᵀb.", "Back substitution: the last equation first."],
    check: pyq("solve([[2, 1], [0, 3]], [5, 6])[0]"),
  }),
  written({
    id: "gs-dependent",
    concept: "la2.gram-schmidt",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "gs-qr",
    prompt:
      "Gram–Schmidt runs on $a_1$, $a_2$ and $a_3 = a_1 + 2a_2$, where $a_1$ and $a_2$ are independent. What is the length of $A_3$, before any dividing?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "a₃ lies in the span of q₁ and q₂, which is the span of a₁ and a₂, so subtracting its projections onto them leaves nothing: A₃ = 0, and there is no q₃. Gram–Schmidt needs independent vectors.",
    hints: ["Where does a₃ lie?", "What is left after removing every part of a₃ in the span of q₁ and q₂?"],
    check: "0",
  }),
  written({
    id: "gs-write",
    concept: "la2.gram-schmidt",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gs-qr",
    prompt:
      "Define `orthogonalise(vectors)`: run Gram–Schmidt on a list of independent vectors without dividing by lengths, so every entry stays an exact `Fraction`. Each new vector is the next input minus its projections $\\frac{A_i^\\mathsf{T}a}{A_i^\\mathsf{T}A_i}A_i$ onto every vector made so far. Return the list of new vectors. Then print `[[str(x) for x in v] for v in orthogonalise([[1, 1, 0], [1, 0, 1]])]`.",
    question: {
      kind: "code",
      fileName: "orthogonalise.py",
      starterCode: `from fractions import Fraction


def orthogonalise(vectors):
    return vectors
`,
      tests: `def test_already_perpendicular():
    expect_equal(orthogonalise([[1, 0], [0, 2]]), [[1, 0], [0, 2]])


def test_plane():
    expect_equal(orthogonalise([[3, 1], [2, 2]]), [[3, 1], [Fraction(-2, 5), Fraction(6, 5)]])


def test_three():
    expect_equal(orthogonalise([[1, 0, 1], [1, 1, 1], [0, 1, 2]]), [[1, 0, 1], [0, 1, 0], [-1, 0, 1]])


def test_perpendicular():
    vs = orthogonalise([[2, 1, 1], [1, 3, 0], [0, 1, 4]])
    expect_equal([sum(x * y for x, y in zip(vs[i], vs[j])) for i in range(3) for j in range(i)], [0, 0, 0])


def test_program():
    expect_equal(output(), "[['1', '1', '0'], ['1/2', '-1/2', '1']]\\n")
`,
    },
    solution: `from fractions import Fraction


def dot(u, v):
    return sum(x * y for x, y in zip(u, v))


def orthogonalise(vectors):
    made = []
    for a in vectors:
        a = [Fraction(x) for x in a]
        new = list(a)
        for b in made:
            c = dot(b, a) / dot(b, b)
            new = [x - c * y for x, y in zip(new, b)]
        made.append(new)
    return made


print([[str(x) for x in v] for v in orthogonalise([[1, 1, 0], [1, 0, 1]])])
`,
    hints: [
      "Keep a list of the vectors made so far, and subtract each one's projection from the next input.",
      "The projection of a onto b is (b · a)/(b · b) times b.",
    ],
  }),
];
