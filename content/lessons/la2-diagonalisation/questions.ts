import "server-only";
import { F, py } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for diagonalisation and powers of a matrix, each served as written. */
export const questions = [
  // Diagonalisation.
  written({
    id: "dg-lambda",
    concept: "la2.diagonalisation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dg-diagonal",
    prompt:
      "$A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 3 \\end{pmatrix} = X\\Lambda X^{-1}$, with the eigenvalues in $\\Lambda$ in increasing order. What is the entry in row 2, column 2 of $\\Lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "0"],
    explanation:
      "Λ holds the eigenvalues, which for a triangular matrix are its diagonal entries 1 and 3. In increasing order, the second is 3.",
    hints: ["Λ holds the eigenvalues of A.", "A is triangular."],
    check: py("max(k for k in range(-9, 10) if det([[1 - k, 2], [0, 3 - k]]) == 0)"),
  }),
  written({
    id: "dg-count",
    concept: "la2.diagonalisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dg-diagonal",
    prompt: "A $3 \\times 3$ matrix has eigenvalues 1, 2 and 3. How many independent eigenvectors does it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "6"],
    explanation:
      "Eigenvectors with different eigenvalues are independent, so one for each of the three eigenvalues makes 3, and the matrix can be diagonalised.",
    hints: ["Are eigenvectors with different eigenvalues independent?", "There are three different eigenvalues."],
    check: "3",
  }),
  written({
    id: "dg-shear",
    concept: "la2.diagonalisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dg-diagonal",
    prompt:
      "What is the dimension of the eigenspace of $\\begin{pmatrix} 5 & 1 \\\\ 0 & 5 \\end{pmatrix}$ for $\\lambda = 5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "5"],
    explanation:
      "A − 5I has the one nonzero row (0, 1), rank 1, so its null space has dimension 2 − 1 = 1. With only one line of eigenvectors, the matrix cannot be diagonalised.",
    hints: ["The eigenspace is the null space of A − 5I.", "Find the rank of A − 5I."],
    check: py("len(null([[0, 1], [0, 0]]))"),
  }),
  written({
    id: "dg-det",
    concept: "la2.diagonalisation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dg-diagonal",
    prompt: "$A = X\\Lambda X^{-1}$ where $\\Lambda$ is diagonal with entries 2, $-3$ and 1. What is $\\det A$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["0", "6", "-1"],
    explanation: "det A = det X · det Λ · det X⁻¹ = det Λ = 2 × (−3) × 1 = −6.",
    hints: ["Use det(XYZ) = det X det Y det Z.", "det X⁻¹ = 1/det X."],
    check: "2 * -3 * 1",
  }),
  written({
    id: "dg-entry",
    concept: "la2.diagonalisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dg-diagonal",
    prompt:
      "$X = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$ and $\\Lambda = \\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 2 of $A = X\\Lambda X^{-1}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "XΛ = (3, 1; 3, −1) and X⁻¹ = ½(1, 1; 1, −1), so A = (2, 1; 1, 2). Check: A(1, 1) = 3(1, 1) and A(1, −1) = (1, −1).",
    hints: ["Find X⁻¹ first.", "Multiply XΛ, then by X⁻¹."],
    check: py("mul(mul([[1, 1], [1, -1]], [[3, 0], [0, 1]]), inv([[1, 1], [1, -1]]))[0][1]"),
  }),
  written({
    id: "dg-parameter",
    concept: "la2.diagonalisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dg-diagonal",
    prompt: "For which number $k$ can $\\begin{pmatrix} 2 & k \\\\ 0 & 2 \\end{pmatrix}$ be diagonalised?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "2 is a double eigenvalue, so the matrix needs a two-dimensional eigenspace: A − 2I must be the zero matrix, which happens only when k = 0. Then A = 2I is already diagonal.",
    hints: ["What are the eigenvalues?", "How many dimensions must the eigenspace for 2 have?"],
    check: "0",
  }),
  written({
    id: "dg-lambda-entry",
    concept: "la2.diagonalisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dg-diagonal",
    prompt:
      "$A = \\begin{pmatrix} 5 & -2 \\\\ 1 & 2 \\end{pmatrix}$ and $X = \\begin{pmatrix} 2 & 1 \\\\ 1 & 1 \\end{pmatrix}$. What is the entry in row 1, column 1 of $X^{-1}AX$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "A(2, 1) = (8, 4) = 4(2, 1) and A(1, 1) = (3, 3) = 3(1, 1), so the columns of X are eigenvectors and X⁻¹AX = Λ, with 4 and 3 on its diagonal in that order.",
    hints: [
      "Check whether the columns of X are eigenvectors.",
      "If they are, X⁻¹AX is diagonal with their eigenvalues.",
    ],
    check: py("mul(mul(inv([[2, 1], [1, 1]]), [[5, -2], [1, 2]]), [[2, 1], [1, 1]])[0][0]"),
  }),
  written({
    id: "dg-too-few",
    concept: "la2.diagonalisation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "dg-diagonal",
    prompt:
      "$A$ is $4 \\times 4$ with eigenvalues 2, 2, 5 and 5, and $A - 2I$ has rank 3. What is the largest number of independent eigenvectors $A$ can have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The eigenspace for 2 has dimension 4 − 3 = 1, and the one for 5 has dimension at most 2, its number of repeats. So at most 1 + 2 = 3 independent eigenvectors, too few to diagonalise A.",
    hints: [
      "Find the dimension of the eigenspace for 2 by rank–nullity.",
      "An eigenspace has at most as many dimensions as its eigenvalue has repeats.",
    ],
    check: "(4 - 3) + 2",
  }),
  written({
    id: "dg-prove",
    concept: "la2.diagonalisation",
    mode: "reasoning",
    difficulty: 1,
    slot: "dg-prove",
    ...proof(
      "$A$ is an $n \\times n$ matrix whose only eigenvalue is 1, and $A \\ne I$. Prove that $A$ cannot be diagonalised.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "States what diagonalisable means: A = XΛX⁻¹ with X invertible and Λ diagonal, its diagonal entries the eigenvalues of A.",
            concepts: ["la2.diagonalisation"],
          },
          {
            criterion: "strategy",
            guide: "Supposes A = XΛX⁻¹ and aims for a contradiction with A ≠ I, or proves the contrapositive.",
          },
          {
            criterion: "justified",
            guide:
              "Says why Λ = I: each diagonal entry of Λ is an eigenvalue of A, and the only one is 1. Then A = XIX⁻¹ = XX⁻¹ = I.",
            concepts: ["la2.diagonalisation", "la2.eigenvectors"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes the contradiction with A ≠ I, so A cannot be diagonalised.",
          },
        ],
        solution: [
          "Suppose $A = X\\Lambda X^{-1}$ with $X$ invertible and $\\Lambda$ diagonal.",
          "Column $i$ of $X$ is an eigenvector with eigenvalue $\\Lambda_{ii}$, so every diagonal entry of $\\Lambda$ is an eigenvalue of $A$, and so is 1.",
          "So $\\Lambda = I$, and $A = XIX^{-1} = XX^{-1} = I$.",
          "That contradicts $A \\ne I$, so $A$ cannot be diagonalised. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If A = XΛX⁻¹, the diagonal of Λ holds eigenvalues of A, and the only eigenvalue is 1, so Λ = I.",
              "Then A = XIX⁻¹ = I, which contradicts A ≠ I. So A cannot be diagonalised.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "contrapositive",
            answer: [
              "Suppose A is diagonalisable: AX = XΛ with X invertible, so each column of X is an eigenvector with eigenvalue the matching entry of Λ.",
              "Every eigenvalue is 1, so AX = X, and multiplying by X⁻¹ gives A = I.",
              "So a diagonalisable A with only the eigenvalue 1 is I, and when A ≠ I it is not diagonalisable.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "repeated eigenvalue",
            answer: [
              "The eigenvalue 1 is repeated n times.",
              "A matrix with a repeated eigenvalue does not have n independent eigenvectors, so A cannot be diagonalised.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the diagonal of A",
            answer: [
              "If A = XΛX⁻¹ then Λ has 1s on its diagonal.",
              "So A has 1s on its diagonal too, and a diagonalised matrix with 1s on the diagonal is I, a contradiction.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 2, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: ["Suppose A = XΛX⁻¹. What must Λ be?", "Then work out XΛX⁻¹."],
      },
    ),
  }),
  // Powers, difference equations and Markov matrices.
  written({
    id: "mp-diagonal",
    concept: "la2.matrix-powers",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dg-powers",
    prompt:
      "$\\Lambda = \\begin{pmatrix} 2 & 0 \\\\ 0 & -1 \\end{pmatrix}$. What is the entry in row 1, column 1 of $\\Lambda^5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    wrong: ["10", "-32", "25"],
    explanation: "A power of a diagonal matrix raises each diagonal entry to that power: 2⁵ = 32.",
    hints: ["Powers of a diagonal matrix act entry by entry on the diagonal."],
    check: "2 ** 5",
  }),
  written({
    id: "mp-markov-one",
    concept: "la2.matrix-powers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dg-powers",
    prompt:
      "$A$ is a Markov matrix: no negative entries, and each column adds up to 1. Which number is always one of its eigenvalues?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "-1", "2"],
    explanation:
      "Each column adding to 1 says Aᵀ(1, …, 1) = (1, …, 1), so 1 is an eigenvalue of Aᵀ, and A has the same characteristic polynomial as Aᵀ.",
    hints: ["What does Aᵀ do to the vector of all 1s?", "A and Aᵀ have the same eigenvalues."],
    check: "1",
  }),
  written({
    id: "mp-steady",
    concept: "la2.matrix-powers",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dg-powers",
    prompt:
      "The Markov matrix $\\begin{pmatrix} 0.9 & 0.2 \\\\ 0.1 & 0.8 \\end{pmatrix}$ drives $u_{k+1} = Au_k$. In the long run, what fraction of the total is in the first state?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    wrong: ["\\frac{1}{3}", "\\frac{9}{10}", "\\frac{1}{2}"],
    explanation:
      "The steady state solves (A − I)x = 0, whose rows are both multiples of (−1, 2), so x = (2, 1). The first state holds 2/3 of the total.",
    hints: ["The steady state is the eigenvector for 1.", "Solve (A − I)x = 0 and scale x to add up to 1."],
    check: `${F}(2, 3)`,
  }),
  written({
    id: "mp-limit",
    concept: "la2.matrix-powers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dg-powers",
    prompt:
      "$u_k = 3(\\tfrac{1}{2})^k x_1 + 4 \\cdot 1^k x_2$, where $x_2 = (1, 2)$. What is the second entry of the vector $u_k$ approaches as $k$ grows?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["4", "2", "11"],
    explanation: "(1/2)ᵏ dies away, while 1ᵏ stays 1, so uₖ approaches 4x₂ = (4, 8).",
    hints: ["What happens to (1/2)ᵏ as k grows?", "Only the part with eigenvalue 1 is left."],
    check: "4 * 2",
  }),
  written({
    id: "mp-cube-entry",
    concept: "la2.matrix-powers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dg-powers",
    prompt:
      "$A = X\\Lambda X^{-1}$ with $X = \\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$ and $\\Lambda = \\begin{pmatrix} 3 & 0 \\\\ 0 & 1 \\end{pmatrix}$. What is the entry in row 1, column 1 of $A^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "A³ = XΛ³X⁻¹ with Λ³ = (27, 0; 0, 1). XΛ³ = (27, 1; 27, −1), and times X⁻¹ = ½(1, 1; 1, −1) that gives (14, 13; 13, 14).",
    hints: ["A³ = XΛ³X⁻¹.", "Cube the diagonal entries, then multiply out."],
    check: py("mul(mul([[1, 1], [1, -1]], [[27, 0], [0, 1]]), inv([[1, 1], [1, -1]]))[0][0]"),
  }),
  written({
    id: "mp-two-steps",
    concept: "la2.matrix-powers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "dg-powers",
    prompt:
      "$u_{k+1} = Au_k$ with $A = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$ and $u_0 = (3, 1)$. What is the first entry of $u_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 19 },
    explanation:
      "A has eigenvectors (1, 1) with eigenvalue 3 and (1, −1) with eigenvalue 1, and u₀ = 2(1, 1) + (1, −1). So u₂ = 2 · 9(1, 1) + (1, −1) = (19, 17).",
    hints: ["Write u₀ in the basis of eigenvectors.", "Multiply each part by its eigenvalue squared."],
    check: py("mv([[2, 1], [1, 2]], mv([[2, 1], [1, 2]], [3, 1]))[0]"),
  }),
  written({
    id: "mp-recurrence",
    concept: "la2.matrix-powers",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "dg-powers",
    prompt:
      "$G_{k+2} = G_{k+1} + 2G_k$ with $G_0 = 0$ and $G_1 = 1$. The matrix $\\begin{pmatrix} 1 & 2 \\\\ 1 & 0 \\end{pmatrix}$ has eigenvalues 2 and $-1$, and $G_k = \\frac{2^k - (-1)^k}{3}$. What is $G_{10}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 341 },
    explanation: "G₁₀ = (2¹⁰ − (−1)¹⁰)/3 = (1024 − 1)/3 = 341. The eigenvalue 2 wins: Gₖ grows like 2ᵏ/3.",
    hints: ["Put k = 10 into the formula.", "(−1)¹⁰ = 1."],
    check: "(2 ** 10 - (-1) ** 10) // 3",
  }),
  written({
    id: "mp-population",
    concept: "la2.matrix-powers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dg-powers",
    prompt:
      "700 people move between two towns each year by the Markov matrix $\\begin{pmatrix} 0.7 & 0.4 \\\\ 0.3 & 0.6 \\end{pmatrix}$. In the long run, how many live in the first town?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    explanation:
      "The steady state solves (A − I)x = 0, with rows multiples of (−3, 4), so x = (4, 3): four sevenths of 700 in the first town, which is 400.",
    hints: ["Find the eigenvector for 1.", "Scale it to add up to 700."],
    check: "700 * 4 // 7",
  }),
  written({
    id: "mp-write",
    concept: "la2.matrix-powers",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dg-powers",
    prompt:
      "A $2 \\times 2$ Markov matrix is $\\begin{pmatrix} 1 - p & q \\\\ p & 1 - q \\end{pmatrix}$ with $p + q > 0$. Define `steady_state(a)`: return its steady state, the eigenvector for 1 with entries adding up to 1, as a pair of exact `Fraction`s. Then print the two entries separated by a space for `[[Fraction(1, 2), Fraction(1, 4)], [Fraction(1, 2), Fraction(3, 4)]]`.",
    question: {
      kind: "code",
      fileName: "steady_state.py",
      starterCode: `from fractions import Fraction


def steady_state(a):
    return Fraction(1, 2), Fraction(1, 2)
`,
      tests: `def test_cities():
    expect_equal(steady_state([[Fraction(4, 5), Fraction(3, 10)], [Fraction(1, 5), Fraction(7, 10)]]), (Fraction(3, 5), Fraction(2, 5)))


def test_symmetric():
    expect_equal(steady_state([[Fraction(9, 10), Fraction(1, 10)], [Fraction(1, 10), Fraction(9, 10)]]), (Fraction(1, 2), Fraction(1, 2)))


def test_one_way():
    expect_equal(steady_state([[Fraction(1), Fraction(1, 3)], [Fraction(0), Fraction(2, 3)]]), (Fraction(1), Fraction(0)))


def test_is_steady():
    a = [[Fraction(3, 5), Fraction(1, 5)], [Fraction(2, 5), Fraction(4, 5)]]
    x = steady_state(a)
    expect_equal([a[0][0] * x[0] + a[0][1] * x[1], a[1][0] * x[0] + a[1][1] * x[1]], list(x))


def test_program():
    expect_equal(output(), "1/3 2/3\\n")
`,
    },
    solution: `from fractions import Fraction


def steady_state(a):
    p = a[1][0]
    q = a[0][1]
    return q / (p + q), p / (p + q)


x, y = steady_state([[Fraction(1, 2), Fraction(1, 4)], [Fraction(1, 2), Fraction(3, 4)]])
print(x, y)
`,
    hints: [
      "The steady state x solves (A − I)x = 0, whose first row is (−p, q).",
      "So x is a multiple of (q, p); divide by p + q to make the entries add to 1.",
    ],
  }),
];
