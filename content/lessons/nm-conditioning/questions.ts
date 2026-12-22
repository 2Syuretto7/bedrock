import "server-only";
import { proof } from "@/content/make";
import { nmpy } from "@/content/numerical";
import { written } from "@/engine/learn/items";

/** The questions written for Conditioning and stability. */
export const questions = [
  // The condition number of a problem.
  written({
    id: "cnd-power",
    concept: "nm.condition-number",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cn-problem",
    prompt: "What is the condition number of $f(x) = 3x^5$ at $x = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["15", "10", "240"],
    explanation: "|x f′(x) / f(x)| = x × 15x⁴ / 3x⁵ = 5, whatever x and the constant are.",
    hints: ["Work out x f′(x) over f(x) in letters first."],
    check: nmpy("F(2 * 15 * 2 ** 4, 3 * 2 ** 5)"),
  }),
  written({
    id: "cnd-root",
    concept: "nm.condition-number",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-problem",
    prompt: "What is the condition number of $\\sqrt{x}$ for $x > 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "1", "0.25"],
    explanation:
      "The square root is the power ½, and the condition number of a power is its size. A square root halves a relative error.",
    hints: ["Write the root as a power of x."],
    check: nmpy("F(1, 2)"),
  }),
  written({
    id: "cnd-digits",
    concept: "nm.condition-number",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cn-problem",
    prompt:
      "The data of a problem are right to 12 significant digits, and its condition number is $10^4$. About how many digits of the answer can be right?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["12", "16", "3"],
    explanation: "A condition number of 10⁴ costs about 4 digits: 12 − 4 = 8.",
    hints: ["Each factor of ten costs one digit."],
    check: nmpy("12 - 4"),
  }),
  written({
    id: "cnd-exp",
    concept: "nm.condition-number",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cn-problem",
    prompt: "What is the condition number of $e^x$ at $x = -30$?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["1", "-30", "0.0333"],
    explanation: "|x eˣ / eˣ| = |x| = 30. A relative error in the exponent becomes 30 times as large.",
    hints: ["The derivative of the exponential is itself.", "A condition number is a size, so it is never negative."],
    check: nmpy("abs(-30 * math.exp(-30) / math.exp(-30))"),
  }),
  written({
    id: "cnd-worst",
    concept: "nm.condition-number",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "cn-problem",
    prompt: "Which of these problems is ill conditioned?",
    question: {
      kind: "choice",
      options: [
        "$\\sqrt{x}$ at $x = 10^{-12}$",
        "$x^3$ at $x = 10^{6}$",
        "$\\ln x$ at $x = 1.0001$",
        "$e^x$ at $x = 0.001$",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The condition number of ln x is 1/|ln x|, about 10,000 here. The others are ½, 3 and 0.001: tiny or huge inputs are not the trouble.",
    hints: ["Work out each condition number. A small x is not enough to make a problem hard."],
  }),
  written({
    id: "cnd-log",
    concept: "nm.condition-number",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cn-problem",
    prompt: "What is the condition number of $\\ln x$ at $x = e^{0.002}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 500 },
    explanation: "x × (1/x) / ln x = 1 / ln x = 1 / 0.002 = 500.",
    hints: ["The derivative of ln x is 1/x.", "What is ln x at this x?"],
    check: nmpy('1 / F("0.002")'),
  }),
  written({
    id: "cnd-near-root",
    concept: "nm.condition-number",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cn-problem",
    prompt: "What is the condition number of $f(x) = x^2 - 8$ at $x = 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    explanation: "x f′(x) / f(x) = 3 × 6 / 1 = 18. Near a root of f the bottom is small, so errors are magnified.",
    hints: ["Work out f(3) and f′(3)."],
    check: nmpy("F(3 * 2 * 3, 3 ** 2 - 8)"),
  }),
  written({
    id: "cnd-needed",
    concept: "nm.condition-number",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cn-problem",
    prompt:
      "A problem has condition number 250, and its answer must be right to 1 per cent. What is the largest relative error allowed in the data, as a decimal?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.00004 },
    explanation:
      "The data's error is multiplied by 250, so it may be at most 0.01 / 250 = 0.00004, which is 4 parts in 100,000.",
    hints: ["1 per cent is 0.01.", "Divide by the condition number."],
    check: nmpy('F("0.01") / 250'),
  }),
  written({
    id: "cnd-code",
    concept: "nm.condition-number",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cn-problem",
    prompt:
      "Define `condition(f, x)`: an estimate of the condition number of the function `f` at `x`, right to about 6 digits. Neither `x` nor `f(x)` is 0. Estimate the derivative with the central difference $\\frac{f(x + h) - f(x - h)}{2h}$, and choose a step that suits the size of `x`.",
    question: {
      kind: "code",
      fileName: "condition.py",
      starterCode: `def condition(f, x):
    h = 1e-15
    slope = (f(x + h) - f(x - h)) / (2 * h)
    return slope
`,
      tests: `import math


def test_powers():
    expect_close(condition(lambda x: x**3, 2.0), 3.0, 1e-6)
    expect_close(condition(lambda x: 7 * x**3, 2.0), 3.0, 1e-6)


def test_a_square_root():
    expect_close(condition(math.sqrt, 9.0), 0.5, 1e-6)


def test_it_is_never_negative():
    expect_close(condition(math.exp, -4.0), 4.0, 1e-6)
    expect_close(condition(lambda x: 1 / x, 5.0), 1.0, 1e-6)


def test_a_large_x():
    expect_close(condition(lambda x: x * x, 1e9), 2.0, 1e-6, "The step should grow with x")


def test_a_small_x():
    expect_close(condition(lambda x: x * x, 1e-9), 2.0, 1e-6, "The step should shrink with x")


def test_near_a_root():
    expect_close(condition(lambda x: x - 1, 1.01), 101.0, 1e-5)
`,
    },
    solution: `def condition(f, x):
    h = 1e-5 * abs(x)
    slope = (f(x + h) - f(x - h)) / (2 * h)
    return abs(x * slope / f(x))
`,
    hints: [
      "Take the step as a fixed small fraction of the size of x, neither too large nor so small that everything cancels.",
      "Then put the slope into |x f′(x) / f(x)|.",
    ],
  }),

  // The condition number of a matrix.
  written({
    id: "mtc-values",
    concept: "nm.matrix-condition",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cn-matrix",
    prompt: "A matrix has singular values 50, 10 and 2. What is its condition number?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["5", "1000", "100"],
    explanation: "The largest over the smallest: 50 / 2 = 25.",
    hints: ["Only two of the three matter."],
    check: nmpy("F(50, 2)"),
  }),
  written({
    id: "mtc-diagonal",
    concept: "nm.matrix-condition",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-matrix",
    prompt: "What is the condition number of the diagonal matrix with $4$, $-0.5$ and $2$ on its diagonal?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["2", "4", "-8"],
    explanation: "Its singular values are the sizes of the entries: 4, 2 and 0.5. So it is 4 / 0.5 = 8.",
    hints: ["The singular values of a diagonal matrix are the sizes of its entries."],
    check: nmpy('4 / F("0.5")'),
  }),
  written({
    id: "mtc-best",
    concept: "nm.matrix-condition",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-matrix",
    prompt: "Which kind of matrix always has condition number 1?",
    question: {
      kind: "choice",
      options: ["A symmetric matrix", "A diagonal matrix", "A matrix with determinant 1", "A rotation"],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "A rotation changes no length, so every singular value is 1. The others can stretch one direction and squash another.",
    hints: ["Which one stretches every direction alike?"],
  }),
  written({
    id: "mtc-gram",
    concept: "nm.matrix-condition",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-matrix",
    prompt: "$\\kappa(A) = 300$. What is $\\kappa(A^{\\mathsf T}A)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 90000 },
    wrong: ["300", "600", "9000"],
    explanation: "The singular values are squared, so their ratio is too: 300² = 90,000.",
    hints: ["What happens to each singular value?"],
    check: nmpy("300 ** 2"),
  }),
  written({
    id: "mtc-bound",
    concept: "nm.matrix-condition",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cn-matrix",
    prompt:
      "$\\kappa(A) = 200$, and the right side of $A\\mathbf x = \\mathbf b$ has a relative error of 0.001. How large can the relative error of $\\mathbf x$ be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.001", "0.02", "200"],
    explanation: "At most κ times as large: 200 × 0.001 = 0.2, which is 20 per cent.",
    hints: ["Multiply by the condition number."],
    check: nmpy('200 * F("0.001")'),
  }),
  written({
    id: "mtc-symmetric",
    concept: "nm.matrix-condition",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cn-matrix",
    prompt: "What is the condition number of $\\begin{pmatrix} 5 & 4 \\\\ 4 & 5 \\end{pmatrix}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "Its eigenvectors are (1, 1) and (1, −1), with eigenvalues 9 and 1. For a symmetric matrix the singular values are the sizes of the eigenvalues, so κ = 9/1.",
    hints: [
      "Try the vectors (1, 1) and (1, −1).",
      "The singular values of a symmetric matrix are the sizes of its eigenvalues.",
    ],
    check: nmpy("round(cond([[5, 4], [4, 5]]), 9)"),
  }),
  written({
    id: "mtc-worst",
    concept: "nm.matrix-condition",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "cn-matrix",
    prompt:
      "Let $A$ be diagonal with $100$ and $0.01$ on its diagonal, and $\\mathbf b = (100, 0)$. The right side is changed to $(100, 1)$. By what factor is the relative error in $\\mathbf x$ larger than the relative error in $\\mathbf b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10000 },
    explanation:
      "x = (1, 0) becomes (1, 100), a relative error of 100. The relative error in b is 1/100. The factor is 100 / 0.01 = 10,000, which is κ(A): the worst case does happen.",
    hints: ["Solve both systems. Each is two separate equations.", "Divide one relative error by the other."],
    check: nmpy('(lambda dx, x, db, b: (dx / x) / (F(db) / b))(1 / F("0.01"), F(100, 100), 1, 100)'),
  }),
  written({
    id: "mtc-digits",
    concept: "nm.matrix-condition",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "cn-matrix",
    prompt:
      "fp64 carries about 16 digits. A matrix $B$ has $\\kappa(B) = 10^6$, and a program solves a system with the matrix $B^{\\mathsf T}B$. About how many digits of the answer can you trust?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "κ(BᵀB) = (10⁶)² = 10¹², which costs 12 of the 16 digits.",
    hints: ["Find the condition number of the matrix that is really used."],
    check: nmpy("16 - 2 * 6"),
  }),
  written({
    id: "mtc-prove",
    concept: "nm.matrix-condition",
    mode: "reasoning",
    difficulty: 1,
    slot: "cn-prove",
    ...proof(
      "Let $A$ and $B$ be invertible $n \\times n$ matrices, $\\|A\\| = \\max_{\\mathbf x \\ne \\mathbf 0} \\frac{\\|A\\mathbf x\\|}{\\|\\mathbf x\\|}$ and $\\kappa(A) = \\|A\\|\\|A^{-1}\\|$. Prove that (a) $\\|AB\\| \\le \\|A\\|\\|B\\|$, (b) $\\kappa(A) \\ge 1$, and (c) $\\kappa(cA) = \\kappa(A)$ for every number $c \\ne 0$ and $\\kappa(AB) \\le \\kappa(A)\\kappa(B)$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definition of the norm: ‖Ax‖ ≤ ‖A‖‖x‖ for every x, and proves (a) by applying it twice to ABx and then taking the maximum over x.",
            concepts: ["nm.matrix-condition", "la.matrix-algebra"],
          },
          {
            criterion: "justified",
            guide: "Proves (b) from I = AA⁻¹, with ‖I‖ = 1 and part (a), saying why the norm of the identity is 1.",
            concepts: ["nm.matrix-condition"],
          },
          {
            criterion: "conclusion",
            guide:
              "Proves (c): (cA)⁻¹ = A⁻¹/c with ‖cA‖ = |c|‖A‖, so the constants cancel; and (AB)⁻¹ = B⁻¹A⁻¹ with (a) twice for the product.",
            concepts: ["la.inverse", "nm.matrix-condition"],
          },
        ],
        solution: [
          "By its definition, $\\|A\\mathbf x\\| \\le \\|A\\|\\|\\mathbf x\\|$ for every $\\mathbf x$.",
          "(a) For $\\mathbf x \\ne \\mathbf 0$, $\\|AB\\mathbf x\\| \\le \\|A\\|\\|B\\mathbf x\\| \\le \\|A\\|\\|B\\|\\|\\mathbf x\\|$. Divide by $\\|\\mathbf x\\|$ and take the maximum: $\\|AB\\| \\le \\|A\\|\\|B\\|$.",
          "(b) $\\|I\\mathbf x\\| = \\|\\mathbf x\\|$ for every $\\mathbf x$, so $\\|I\\| = 1$. By (a), $1 = \\|AA^{-1}\\| \\le \\|A\\|\\|A^{-1}\\| = \\kappa(A)$.",
          "(c) $\\|cA\\mathbf x\\| = |c|\\|A\\mathbf x\\|$, so $\\|cA\\| = |c|\\|A\\|$. The inverse of $cA$ is $\\frac1c A^{-1}$, whose norm is $\\frac{1}{|c|}\\|A^{-1}\\|$. The product is $\\|A\\|\\|A^{-1}\\| = \\kappa(A)$.",
          "The inverse of $AB$ is $B^{-1}A^{-1}$. By (a) twice, $\\kappa(AB) = \\|AB\\|\\|B^{-1}A^{-1}\\| \\le \\|A\\|\\|B\\|\\|B^{-1}\\|\\|A^{-1}\\| = \\kappa(A)\\kappa(B)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "From the definition, ‖Ay‖ ≤ ‖A‖‖y‖ for all y (true for y = 0 as well).",
              "(a) ‖ABx‖ ≤ ‖A‖‖Bx‖ ≤ ‖A‖‖B‖‖x‖. Dividing by ‖x‖ and taking the max gives ‖AB‖ ≤ ‖A‖‖B‖.",
              "(b) ‖I‖ = max ‖x‖/‖x‖ = 1 and I = A A⁻¹, so 1 ≤ ‖A‖‖A⁻¹‖ = κ(A).",
              "(c) ‖cA‖ = |c|‖A‖ since ‖cAx‖ = |c|‖Ax‖. (cA)⁻¹ = c⁻¹A⁻¹ has norm ‖A⁻¹‖/|c|. Multiplying, |c| cancels and κ(cA) = κ(A).",
              "Also (AB)⁻¹ = B⁻¹A⁻¹, so κ(AB) ≤ ‖A‖‖B‖·‖B⁻¹‖‖A⁻¹‖ = κ(A)κ(B) using (a) on both products.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by singular values, with the product left short",
            answer: [
              "‖ABx‖ ≤ ‖A‖‖Bx‖ ≤ ‖A‖‖B‖‖x‖ for every x, which gives (a).",
              "κ(A) = σ1/σn, and σ1 ≥ σn > 0, so κ(A) ≥ 1.",
              "Multiplying A by c multiplies every singular value by |c|, so the ratio does not change: κ(cA) = κ(A).",
              "For the product, use (a) on AB and on its inverse, and multiply: κ(AB) ≤ κ(A)κ(B).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "treats the norm of an inverse as one over the norm",
            answer: [
              "(a) ‖ABx‖ ≤ ‖A‖‖Bx‖ ≤ ‖A‖‖B‖‖x‖, so ‖AB‖ ≤ ‖A‖‖B‖.",
              "(b) ‖A⁻¹‖ = 1/‖A‖, so κ(A) = 1, which is ≥ 1.",
              "(c) Then κ(cA) = 1 = κ(A), and κ(AB) = 1 ≤ κ(A)κ(B).",
            ].join("\n"),
            scores: { definitions: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "argues with determinants",
            answer: [
              "The norm of a matrix is the size of its determinant, and det(AB) = det A det B, so (a) holds with equality.",
              "κ(A) = det A · det A⁻¹ = 1.",
              "Multiplying by c does not change this, so (c) holds.",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "equivocation",
          },
        ],
        hints: [
          "Everything follows from ‖Ax‖ ≤ ‖A‖‖x‖. For (a), use it twice.",
          "For (b), what is AA⁻¹, and what is its norm? For the last part, what is the inverse of AB?",
        ],
      },
    ),
  }),

  // Stability.
  written({
    id: "bwd-meaning",
    concept: "nm.stability",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-method",
    prompt: "What does a backward stable method always give?",
    question: {
      kind: "choice",
      options: [
        "The exact answer to a slightly different problem",
        "An answer right to nearly every digit",
        "The same bits on every machine",
        "An answer whose error does not depend on the condition number",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "It solves nearly the right question exactly. If the question is ill conditioned, that answer can still be far from the true one.",
    hints: ["Backward error is measured in the data, not in the answer."],
  }),
  written({
    id: "bwd-rule",
    concept: "nm.stability",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cn-method",
    prompt:
      "A method has a backward error of $10^{-16}$ on a problem with condition number $10^9$. The relative error of its answer is at most about $10^{-k}$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["16", "25", "9"],
    explanation: "Multiply: 10⁹ × 10⁻¹⁶ = 10⁻⁷.",
    hints: ["The error is about the condition number times the backward error."],
    check: nmpy("16 - 9"),
  }),
  written({
    id: "bwd-blame",
    concept: "nm.stability",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cn-method",
    prompt:
      "A problem has condition number 2. A program in fp64 solves it and gets 3 right digits out of 16. What should you change?",
    question: {
      kind: "choice",
      options: [
        "The method, since it is unstable",
        "Nothing, since the problem is ill conditioned",
        "The data, which must be measured again",
        "The language, since fp64 has too few digits",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "A stable method would lose less than one digit on a problem this easy. More digits would hide the fault, not mend it.",
    hints: ["How many digits does a condition number of 2 cost?"],
  }),
  written({
    id: "bwd-growth",
    concept: "nm.stability",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cn-method",
    prompt:
      "A program uses the rule $y_n = 5 - 8y_{n-1}$. The start $y_0$ has a small error $e$. By what factor has its size grown in $y_4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4096 },
    wrong: ["32", "8", "512"],
    explanation: "Each step multiplies the error by −8, and the 5 has no part in it. After four steps: 8⁴ = 4096.",
    hints: ["What does one step do to an error? The 5 is the same for both.", "Then do it four times."],
    check: nmpy(
      "(lambda go: abs(go(F(1)) - go(F(0))))(lambda y: __import__('functools').reduce(lambda v, _: 5 - 8 * v, range(4), y))",
    ),
  }),
  written({
    id: "bwd-direction",
    concept: "nm.stability",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "cn-method",
    prompt:
      "The numbers $a_n$ satisfy $a_n = 1 - 20a_{n-1}$ and settle down to a small value. You need $a_{10}$ to many digits. Which plan is stable?",
    question: {
      kind: "choice",
      options: [
        "Go up from $a_0$ in fp64",
        "Go up from $a_0$, adding the terms smallest first",
        "Go down from a guess for $a_{30}$, with $a_{n-1} = \\frac{1 - a_n}{20}$",
        "Go down from a guess for $a_{10}$ itself",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Going up multiplies the error by 20 at each step. Going down divides it by 20, so after twenty steps the guess no longer matters. A guess for a₁₀ itself has had no steps to forget its error.",
    hints: [
      "What does a step do to an error in each direction?",
      "How many steps does the guess need to be forgotten?",
    ],
  }),
  written({
    id: "bwd-square",
    concept: "nm.stability",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "cn-method",
    prompt:
      "A program gives 2.002 for $\\sqrt 4$. To find its backward error, ask of which number 2.002 is exactly the square root. What is that number?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.008004 },
    explanation:
      "2.002² = 4.008004. The backward error is 0.008004/4, about 0.2 per cent, twice the forward error of 0.1 per cent.",
    hints: ["Square the answer that came out."],
    check: nmpy('F("2.002") ** 2'),
  }),
  written({
    id: "bwd-residual",
    concept: "nm.stability",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cn-method",
    prompt:
      "Let $A$ be diagonal with $1000$ and $0.001$ on its diagonal, and $\\mathbf b = (1000, 0.001)$, so that $\\mathbf x = (1, 1)$. A program answers $\\hat{\\mathbf x} = (1, 3)$. How long is the residual $\\mathbf b - A\\hat{\\mathbf x}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.002 },
    explanation:
      "A x̂ = (1000, 0.003), so the residual is (0, −0.002). It is tiny, although x̂ is out by 2: a small residual proves little when κ is 1,000,000.",
    hints: ["Work out A times the answer.", "Take it from b and find the length."],
    check: nmpy('abs(F("0.001") - F("0.001") * 3)'),
  }),
  written({
    id: "bwd-factorial",
    concept: "nm.stability",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cn-method",
    prompt:
      "A rule $z_n = \\frac1n - 3z_{n-1}$ is run upwards from $z_0$, which has an error of $10^{-16}$. After how many steps is the error in $z_n$ first more than 1? Take $3^{33} \\approx 5.6 \\times 10^{15}$.",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    explanation:
      "Each step multiplies the error by 3. 3³³ × 10⁻¹⁶ is 0.56 and 3³⁴ × 10⁻¹⁶ is 1.7, so it takes 34 steps.",
    hints: ["What does one step multiply the error by?", "The error after n steps is 3ⁿ × 10⁻¹⁶."],
    check: nmpy("next(n for n in range(99) if 3 ** n > 10 ** 16)"),
  }),
  written({
    id: "bwd-code",
    concept: "nm.stability",
    mode: "reasoning",
    difficulty: 1,
    slot: "cn-method",
    prompt:
      "The integrals $y_n = \\int_0^1 \\frac{x^n}{x + 5}\\,dx$ obey $y_k = \\frac1k - 5y_{k-1}$, and each lies between 0 and $\\frac{1}{5(k + 1)}$. Define `integral(n)`: the value of $y_n$ for a whole number `n` from 0 to 40, right to 12 decimal places. Think about which way to run the rule.",
    question: {
      kind: "code",
      fileName: "integral.py",
      starterCode: `import math


def integral(n):
    y = math.log(6 / 5)
    for k in range(1, n + 1):
        y = 1 / k - 5 * y
    return y
`,
      tests: `def test_the_first_few():
    expect_close(integral(0), 0.1823215567939546, 1e-12)
    expect_close(integral(1), 0.0883922160302269, 1e-12)
    expect_close(integral(5), 0.0284683522251264, 1e-12)


def test_further_out():
    expect_close(integral(20), 0.0079975230282322, 1e-12, "The rule run upwards has lost its digits by here")
    expect_close(integral(30), 0.0054046329651407, 1e-12)


def test_the_last():
    expect_close(integral(40), 0.0040812982539261, 1e-12)
`,
    },
    solution: `def integral(n):
    # Downwards each step divides the error by 5, so 30 steps forget the guess.
    y = 0.0
    for k in range(n + 30, n, -1):
        y = (1 / k - y) / 5
    return y
`,
    hints: [
      "Going up, each step multiplies the error by 5. Solve the rule for the earlier integral instead.",
      "Start some thirty steps above n with any small guess, such as 0, and come down to n.",
    ],
  }),
];
