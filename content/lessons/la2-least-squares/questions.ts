import "server-only";
import { F, py, pyq } from "@/content/linear";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The normal equations' solution x̂ for a matrix and a right side, in Python with the helpers. */
const xhat = (a: string, b: string) => `solve(mul(T(${a}), ${a}), mv(T(${a}), ${b}))`;

/** The questions written for projection matrices and least squares, each served as written. */
export const questions = [
  // Projection matrices.
  written({
    id: "pm-line-entry",
    concept: "la2.projection-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ls-projection",
    prompt: "$P$ projects onto the line through $(1, 3)$ in $\\mathbb{R}^2$. What is its entry in row 1, column 2?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{10}" },
    wrong: ["\\frac{1}{10}", "3", "\\frac{3}{4}"],
    explanation: "P = aaᵀ / aᵀa with a = (1, 3), so aᵀa = 10 and the entry in row 1, column 2 is 1 × 3 / 10 = 3/10.",
    hints: ["For a single column, P = aaᵀ / aᵀa.", "Work out aᵀa first."],
    check: `${F}(1 * 3, 1 + 9)`,
  }),
  written({
    id: "pm-trace",
    concept: "la2.projection-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ls-projection",
    prompt: "$P$ projects $\\mathbb{R}^5$ onto a subspace of dimension 3. What is the trace of $P$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "2", "1"],
    explanation:
      "Take A to be a 5 by 3 matrix whose independent columns span the subspace. Then tr P = tr((AᵀA)⁻¹AᵀA), the trace of the 3 by 3 identity: 3.",
    hints: ["Use tr(XY) = tr(YX) on P = A(AᵀA)⁻¹Aᵀ.", "What is left is an identity matrix: of what size?"],
    check: "3",
  }),
  written({
    id: "pm-twice",
    concept: "la2.projection-matrices",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ls-projection",
    prompt: "$P$ is a projection matrix and $Pb = (1, 2, 3)$. What is the second entry of $P^2b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "0", "1"],
    explanation: "P² = P: projecting a second time changes nothing, so P²b = Pb = (1, 2, 3).",
    hints: ["Pb is already in the subspace.", "What does P do to a vector already there?"],
    check: "2",
  }),
  written({
    id: "pm-error",
    concept: "la2.projection-matrices",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ls-projection",
    prompt:
      "$p$ is the projection of $b = (4, -1, 2)$ onto the column space of $A$, and $a$ is a column of $A$. What is $a^\\mathsf{T}(b - p)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["5", "1", "-1"],
    explanation:
      "The error b − p is perpendicular to the whole column space, so its dot product with every column is 0.",
    hints: ["Where does the error b − p lie?", "It is perpendicular to every column."],
    check: "0",
  }),
  written({
    id: "pm-plane",
    concept: "la2.projection-matrices",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ls-projection",
    prompt:
      "Project $b = (0, 6, 0)$ onto the column space of $A = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix}$. What is the first entry of the projection $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "AᵀA = (3, 3; 3, 5) and Aᵀb = (6, 6). Solving gives x̂ = (2, 0), so p = Ax̂ = (2, 2, 2). The error (−2, 4, −2) is perpendicular to both columns.",
    hints: ["Solve the normal equations AᵀAx̂ = Aᵀb.", "Then p = Ax̂."],
    check: py(`mv([[1, 0], [1, 1], [1, 2]], ${xhat("[[1, 0], [1, 1], [1, 2]]", "[0, 6, 0]")})[0]`),
  }),
  written({
    id: "pm-complement",
    concept: "la2.projection-matrices",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ls-projection",
    prompt: "$P$ projects onto the line through $(1, 1, 1)$. What is the entry in row 1, column 1 of $I - P$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    explanation:
      "P = aaᵀ / aᵀa with a = (1, 1, 1) has every entry 1/3, so I − P has 1 − 1/3 = 2/3 on its diagonal. It projects onto the plane perpendicular to the line.",
    hints: ["Find P first: P = aaᵀ / aᵀa.", "Subtract it from the identity."],
    check: `${F}(2, 3)`,
  }),
  written({
    id: "pm-already",
    concept: "la2.projection-matrices",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ls-projection",
    prompt:
      "Project $b = (3, 0, 3)$ onto the column space of $A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\\\ 0 & 1 \\end{pmatrix}$, as $p = A\\hat{x}$. What is the second entry of $\\hat{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "b is 3 times the second column, so it is already in the column space: p = b and x̂ = (0, 3). The normal equations agree: (2, 1; 1, 2)x̂ = (3, 6) gives x̂ = (0, 3).",
    hints: ["Is b already a combination of the columns?", "If not obvious, solve AᵀAx̂ = Aᵀb."],
    check: py(`${xhat("[[1, 1], [1, 0], [0, 1]]", "[3, 0, 3]")}[1]`),
  }),
  written({
    id: "pm-rank",
    concept: "la2.projection-matrices",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "ls-projection",
    prompt:
      "$A$ is $6 \\times 2$ with independent columns, and $P = A(A^\\mathsf{T}A)^{-1}A^\\mathsf{T}$. What is the rank of the $6 \\times 6$ matrix $P$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The column space of P is the plane it projects onto, the column space of A: Pb is always in it, and P keeps each vector of it. So the rank is 2.",
    hints: ["What is the column space of P?", "Every Pb lies in the column space of A, and P keeps that space."],
    check: "2",
  }),
  written({
    id: "proj-prove",
    concept: "la2.projection-matrices",
    mode: "reasoning",
    difficulty: 1,
    slot: "ls-prove",
    ...proof(
      "$P$ is a symmetric matrix with $P^2 = P$. Prove that for every $b$, the vector $b - Pb$ is perpendicular to every vector $Pc$ in the column space of $P$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses perpendicular as a dot product of 0, written (Pc)ᵀ(b − Pb), and the column space of P as every Pc.",
            concepts: ["la2.orthogonal-subspaces", "la.dot-product"],
          },
          {
            criterion: "justified",
            guide:
              "Expands with the rules for transposes: (Pc)ᵀ = cᵀPᵀ = cᵀP, then cᵀP(b − Pb) = cᵀ(Pb − P²b) = cᵀ(Pb − Pb) = 0, naming where Pᵀ = P and P² = P are used.",
            concepts: ["la.transpose", "la2.projection-matrices"],
          },
          {
            criterion: "strategy",
            guide: "Works with an arbitrary b and an arbitrary c, rather than a single example or a special P.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that b − Pb is perpendicular to the whole column space of P.",
          },
        ],
        solution: [
          "Take any $b$ and any $c$. The dot product of $Pc$ with $b - Pb$ is $(Pc)^\\mathsf{T}(b - Pb)$.",
          "A transpose reverses a product, so $(Pc)^\\mathsf{T} = c^\\mathsf{T}P^\\mathsf{T}$, which is $c^\\mathsf{T}P$ because $P$ is symmetric.",
          "So the dot product is $c^\\mathsf{T}P(b - Pb) = c^\\mathsf{T}(Pb - P^2b)$.",
          "Since $P^2 = P$, this is $c^\\mathsf{T}(Pb - Pb) = 0$.",
          "So $b - Pb$ is perpendicular to every $Pc$, the whole column space of $P$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "For any b and c, (Pc)ᵀ(b − Pb) = cᵀPᵀ(b − Pb) = cᵀP(b − Pb), using Pᵀ = P.",
              "= cᵀ(Pb − P²b) = cᵀ(Pb − Pb) = 0, using P² = P.",
              "So b − Pb is perpendicular to every vector Pc in the column space of P.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "from the other side",
            answer: [
              "Let e = b − Pb. Then Pe = Pb − P²b = 0 because P² = P.",
              "For any c, (Pc) · e = cᵀPᵀe = cᵀPe = cᵀ0 = 0, since P is symmetric.",
              "So e is perpendicular to the whole column space of P.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "projection assumed",
            answer: [
              "P is a projection, so b − Pb is the error of projecting b.",
              "The error of a projection is perpendicular to the subspace, so it is perpendicular to every Pc.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "the order of the transpose",
            answer: [
              "(Pc)ᵀ(b − Pb) = Pᵀcᵀ(b − Pb) = Pcᵀ(b − Pb).",
              "= cᵀ(b − Pb)P = cᵀ(Pb − P²b) = 0, since P² = P.",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, strategy: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["Write the dot product as (Pc)ᵀ(b − Pb).", "Transpose the product, then use both facts about P."],
      },
    ),
  }),
  // Least squares.
  written({
    id: "ls-mean",
    concept: "la2.least-squares",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ls-fit",
    prompt: "A horizontal line $b = C$ is fitted by least squares to points at heights 2, 3 and 7. What is $C$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "7", "12"],
    explanation:
      "The matrix is the column (1, 1, 1), so the normal equation is 3C = 2 + 3 + 7 = 12, and C = 4: the mean.",
    hints: ["The matrix is a single column of 1s.", "AᵀA = 3; what is Aᵀb?"],
    check: "(2 + 3 + 7) / 3",
  }),
  written({
    id: "ls-normal-entry",
    concept: "la2.least-squares",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ls-fit",
    prompt:
      "A line $C + Dt$ is fitted to points at $t = 1, 2, 3, 4$. What is the entry in row 2, column 2 of $A^\\mathsf{T}A$?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["10", "4", "100"],
    explanation:
      "The second column of A holds the t values, so that entry is the sum of their squares: 1 + 4 + 9 + 16 = 30.",
    hints: [
      "A has a column of 1s and a column of the t values.",
      "Row 2, column 2 is the second column dotted with itself.",
    ],
    check: "1 + 4 + 9 + 16",
  }),
  written({
    id: "ls-exact",
    concept: "la2.least-squares",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ls-fit",
    prompt: "A line $C + Dt$ is fitted by least squares to $(0, 1)$, $(1, 3)$ and $(2, 5)$. What is the slope $D$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "5"],
    explanation:
      "The three points lie on the line 1 + 2t, so b is in the column space, the error can be 0, and least squares finds that line exactly: D = 2.",
    hints: ["Do the points already lie on one line?", "If they do, least squares finds it."],
    check: py(`${xhat("[[1, 0], [1, 1], [1, 2]]", "[1, 3, 5]")}[1]`),
  }),
  written({
    id: "ls-one-column",
    concept: "la2.least-squares",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ls-fit",
    prompt: "$A$ is the single column $(1, 2, 3)$ and $b = (2, 4, 6)$. What is the least squares solution $\\hat{x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "28", "14"],
    explanation: "AᵀA = 14 and Aᵀb = 2 + 8 + 18 = 28, so x̂ = 28/14 = 2. Here b = 2A exactly, so the error is 0.",
    hints: ["AᵀA and Aᵀb are single numbers here.", "Divide."],
    check: "28 / 14",
  }),
  written({
    id: "ls-slope-fraction",
    concept: "la2.least-squares",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ls-fit",
    prompt:
      "A line $C + Dt$ is fitted by least squares to $(-1, 1)$, $(0, 1)$ and $(1, 4)$. What is the slope $D$? Give an exact number.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{2}" },
    explanation:
      "The t values add to 0, so the normal equations split: 3C = 6 gives C = 2, and 2D = −1 + 0 + 4 = 3 gives D = 3/2.",
    hints: ["Write AᵀA and Aᵀb: the sum of the t values is 0.", "Solve for D from the second equation."],
    check: pyq(`${xhat("[[1, -1], [1, 0], [1, 1]]", "[1, 1, 4]")}[1]`),
  }),
  written({
    id: "lsq-intercept",
    concept: "la2.least-squares",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ls-fit",
    prompt: "A line $C + Dt$ is fitted by least squares to $(1, 2)$, $(2, 2)$ and $(3, 5)$. What is the intercept $C$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "AᵀA = (3, 6; 6, 14) and Aᵀb = (9, 21). Its determinant is 6, and C = (14 × 9 − 6 × 21) / 6 = 0, with D = 3/2.",
    hints: ["Build AᵀA and Aᵀb from the sums.", "Solve the 2 by 2 system."],
    check: py(`${xhat("[[1, 1], [1, 2], [1, 3]]", "[2, 2, 5]")}[0]`),
  }),
  written({
    id: "ls-error-entry",
    concept: "la2.least-squares",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "ls-fit",
    prompt:
      "A horizontal line $b = C$ is fitted by least squares to points at heights 0, 4 and 5. What is the last entry of the error $b - p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "C is the mean, 3, so p = (3, 3, 3) and the error is (−3, 1, 2), whose entries add to 0: it is perpendicular to (1, 1, 1).",
    hints: ["The best horizontal line is at the mean.", "The error is b minus the fitted heights."],
    check: "5 - (0 + 4 + 5) / 3",
  }),
  written({
    id: "ls-parabola",
    concept: "la2.least-squares",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ls-fit",
    prompt:
      "A parabola $C + Dt + Et^2$ is fitted by least squares to $(-1, 2)$, $(0, 0)$, $(1, 2)$ and $(2, 8)$. What is $E$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "All four points lie on 2t², so b is in the column space of the 4 by 3 matrix with columns 1, t and t², and least squares returns that parabola exactly: C = 0, D = 0, E = 2.",
    hints: [
      "Check whether the points lie on a simple parabola.",
      "If b is in the column space, least squares gives the exact fit.",
    ],
    check: py(`${xhat("[[1, -1, 1], [1, 0, 0], [1, 1, 1], [1, 2, 4]]", "[2, 0, 2, 8]")}[2]`),
  }),
  written({
    id: "ls-write",
    concept: "la2.least-squares",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ls-fit",
    prompt:
      "Define `fit_line(points)`: given a list of `(t, b)` pairs with at least two different `t`, return the least squares intercept and slope `(C, D)` as exact `Fraction`s, by solving the normal equations. Then print the two separated by a space for `[(0, 1), (1, 3), (2, 4), (3, 4)]`.",
    question: {
      kind: "code",
      fileName: "fit_line.py",
      starterCode: `from fractions import Fraction


def fit_line(points):
    return Fraction(0), Fraction(0)
`,
      tests: `def test_exact_line():
    expect_equal(fit_line([(0, 1), (1, 3), (2, 5)]), (1, 2))


def test_symmetric():
    expect_equal(fit_line([(-1, 1), (0, 1), (1, 4)]), (2, Fraction(3, 2)))


def test_two_points():
    expect_equal(fit_line([(1, 1), (3, 2)]), (Fraction(1, 2), Fraction(1, 2)))


def test_fractions_kept():
    c, d = fit_line([(1, 2), (2, 2), (3, 5)])
    expect_equal(isinstance(d, Fraction), True)
    expect_equal((c, d), (0, Fraction(3, 2)))


def test_program():
    expect_equal(output(), "3/2 1\\n")
`,
    },
    solution: `from fractions import Fraction


def fit_line(points):
    m = len(points)
    st = sum(Fraction(t) for t, _ in points)
    stt = sum(Fraction(t) * t for t, _ in points)
    sb = sum(Fraction(b) for _, b in points)
    stb = sum(Fraction(t) * b for t, b in points)
    det = m * stt - st * st
    c = (stt * sb - st * stb) / det
    d = (m * stb - st * sb) / det
    return c, d


c, d = fit_line([(0, 1), (1, 3), (2, 4), (3, 4)])
print(c, d)
`,
    hints: [
      "AᵀA holds m, the sum of t and the sum of t squared; Aᵀb holds the sum of b and the sum of t times b.",
      "Solve the 2 by 2 system with its determinant.",
    ],
  }),
];
