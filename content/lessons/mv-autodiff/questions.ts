import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for forward mode, reverse mode and gradient checking, each served as written. */
export const questions = [
  // Forward mode.
  written({
    id: "fm-multiply",
    concept: "mv.forward-mode",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ad-forward",
    prompt: "What is the $\\varepsilon$ part of the dual number $(2 + 3\\varepsilon)(4 + \\varepsilon)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    wrong: ["3", "8", "11"],
    explanation: "(a + bε)(c + dε) = ac + (ad + bc)ε, so the ε part is 2 × 1 + 3 × 4 = 14. The ε² term, 3ε², is 0.",
    hints: ["Multiply out and drop ε².", "The ε part is ad + bc."],
    check: "2 * 1 + 3 * 4",
  }),
  written({
    id: "fm-square",
    concept: "mv.forward-mode",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ad-forward",
    prompt: "What is the $\\varepsilon$ part of $(3 + \\varepsilon)^2$ in the dual numbers?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["1", "9", "3"],
    explanation: "(3 + ε)² = 9 + 6ε + ε² = 9 + 6ε. The ε part, 6, is the derivative of x² at 3.",
    hints: ["Expand the square.", "ε² = 0."],
    check: mvpy("d(lambda x: x ** 2, [3], 0)"),
  }),
  written({
    id: "fm-sin",
    concept: "mv.forward-mode",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ad-forward",
    prompt:
      "In forward mode, $\\sin(a + b\\varepsilon) = \\sin a + b\\cos a\\,\\varepsilon$. What is the $\\varepsilon$ part of $\\sin(0 + 2\\varepsilon)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "1", "-2"],
    explanation: "b cos a = 2 × cos 0 = 2.",
    hints: ["Here a = 0 and b = 2.", "cos 0 = 1."],
    check: mvpy("2 * math.cos(0)"),
  }),
  written({
    id: "fm-passes",
    concept: "mv.forward-mode",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ad-forward",
    prompt:
      "Forward mode, seeded with each unit vector in turn, finds the whole gradient of $f: \\mathbb{R}^8 \\to \\mathbb{R}$. How many passes does it take?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["1", "16", "64"],
    explanation: "Each forward pass gives one column of the Jacobian, here one partial derivative; there are 8 inputs.",
    hints: ["What does one forward pass give?", "One column for each input."],
    check: "len(range(8))",
  }),
  written({
    id: "fm-jvp",
    concept: "mv.forward-mode",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ad-forward",
    prompt:
      "$F(x, y) = (x + y,\\ xy)$ at $(2, 5)$, in forward mode seeded with $\\dot x = 1$, $\\dot y = 0$. What is the tangent of the second output?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2", "1", "10"],
    explanation: "The tangent of xy is y ẋ + x ẏ = 5 × 1 + 2 × 0 = 5, which is ∂(xy)/∂x.",
    hints: ["The tangent of a product is y ẋ + x ẏ.", "ẏ = 0 here."],
    check: mvpy("d(lambda x, y: x * y, [2, 5], 0)"),
  }),
  written({
    id: "fm-cubic",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "ad-forward",
    prompt:
      "Run $f(x) = x^3 - 2x$ on the dual number $2 + \\varepsilon$. What is the $\\varepsilon$ part of the result?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "(2 + ε)³ = 8 + 12ε, since every term with ε² or ε³ is 0, and 2(2 + ε) = 4 + 2ε. So f(2 + ε) = 4 + 10ε: f(2) = 4 and f′(2) = 10.",
    hints: ["(a + ε)³ = a³ + 3a²ε.", "Subtract 2(2 + ε) part by part."],
    check: mvpy("d(lambda x: x ** 3 - 2 * x, [2], 0)"),
  }),
  written({
    id: "fm-direction",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ad-forward",
    prompt:
      "$f(x, y) = x^2 y$. A forward pass at $(1, 3)$ is seeded with $u = (2, -1)$. What tangent does it give for $f$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "The pass gives Ju = ∇f · u. ∇f = (2xy, x²) = (6, 1) at (1, 3), so the tangent is 6 × 2 + 1 × (−1) = 11, the derivative along u.",
    hints: ["A forward pass seeded with u gives ∇f · u.", "Work out ∇f at (1, 3) first."],
    check: mvpy("along(lambda x, y: x ** 2 * y, [1, 3], [2, -1])"),
  }),
  written({
    id: "fm-graph",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-forward",
    prompt:
      "A graph has $v_3 = xy$ and $v_4 = v_3^2 + x$. In forward mode at $(x, y) = (1, 2)$, seeded with $\\dot x = 1$ and $\\dot y = 0$, what is $\\dot v_4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation: "Forward: v₃ = 2, with v̇₃ = y ẋ + x ẏ = 2. Then v̇₄ = 2v₃ v̇₃ + ẋ = 2 × 2 × 2 + 1 = 9, which is ∂v₄/∂x.",
    hints: ["Work out each value and its tangent together, in order.", "v̇₃ = y ẋ + x ẏ; v̇₄ = 2v₃ v̇₃ + ẋ."],
    check: mvpy("d(lambda x, y: (x * y) ** 2 + x, [1, 2], 0)"),
  }),
  written({
    id: "fm-inverse",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-forward",
    prompt: "In the dual numbers, $(2 + 3\\varepsilon)(c + d\\varepsilon) = 1$. What is $d$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{3}{4}" },
    explanation:
      "The product is 2c + (2d + 3c)ε. For it to be 1, 2c = 1, so c = 1/2, and 2d + 3c = 0, so d = −3/4. That is 1/a − (b/a²)ε, the derivative of 1/x carried along.",
    hints: ["Match the value parts and the ε parts with 1 + 0ε.", "First find c from the value part."],
    check: "str(__import__('fractions').Fraction(-3, 2) / 2)",
  }),
  written({
    id: "fm-dual-write",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 1,
    slot: "ad-forward",
    prompt:
      "Write a class `Dual` for dual numbers: `Dual(value, tangent)` has attributes `value` and `tangent`, and `+` and `*` work between two duals and between a dual and an ordinary number on either side. Then define `derivative(f, x)`, which runs `f` on the dual number with value `x` and tangent 1 and returns the tangent of the result. Print `derivative(lambda x: x * x * x + 2 * x, 3)`.",
    question: {
      kind: "code",
      fileName: "dual.py",
      starterCode: `class Dual:
    def __init__(self, value, tangent):
        self.value = value
        self.tangent = tangent


def derivative(f, x):
    return 0
`,
      tests: `def test_a_product_of_duals():
    p = Dual(2, 3) * Dual(4, 1)
    expect_equal((p.value, p.tangent), (8, 14))


def test_numbers_on_either_side():
    s = 3 + Dual(1, 1) * 2
    expect_equal((s.value, s.tangent), (5, 2))
    t = Dual(1, 1) + 3
    expect_equal((t.value, t.tangent), (4, 1))


def test_a_derivative():
    expect_equal(derivative(lambda x: x * x, 5), 10)
    expect_equal(derivative(lambda x: 4 * x + 1, 7), 4)


def test_program():
    expect_equal(output(), "29\\n")
`,
    },
    solution: `class Dual:
    def __init__(self, value, tangent):
        self.value = value
        self.tangent = tangent

    def __add__(self, other):
        if not isinstance(other, Dual):
            other = Dual(other, 0)
        return Dual(self.value + other.value, self.tangent + other.tangent)

    __radd__ = __add__

    def __mul__(self, other):
        if not isinstance(other, Dual):
            other = Dual(other, 0)
        return Dual(self.value * other.value, self.value * other.tangent + self.tangent * other.value)

    __rmul__ = __mul__


def derivative(f, x):
    return f(Dual(x, 1)).tangent


print(derivative(lambda x: x * x * x + 2 * x, 3))
`,
    hints: [
      "An ordinary number c is the dual number c + 0ε: turn it into Dual(c, 0) first.",
      "__radd__ and __rmul__ handle a number on the left; for + and × they can be the same as __add__ and __mul__.",
    ],
  }),

  // Reverse mode.
  written({
    id: "rm-passes",
    concept: "mv.reverse-mode",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ad-reverse",
    prompt: "How many reverse-mode passes does the whole Jacobian of $f: \\mathbb{R}^6 \\to \\mathbb{R}^2$ take?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["6", "12", "1"],
    explanation: "Each reverse pass, seeded with a unit vector over the outputs, gives one row. There are 2 outputs.",
    hints: ["What does one reverse pass give?", "One row for each output."],
    check: "len(['f1', 'f2'])",
  }),
  written({
    id: "rm-loss",
    concept: "mv.reverse-mode",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ad-reverse",
    prompt: "A loss depends on a million weights. How many reverse-mode passes give its whole gradient?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["1000000", "2", "1000"],
    explanation: "The loss is one output, so its Jacobian is one row, and one reverse pass seeded with 1 gives it all.",
    hints: ["How many outputs has the loss?", "A reverse pass gives a whole row."],
    check: "len([0])",
  }),
  written({
    id: "rm-vjp",
    concept: "mv.reverse-mode",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ad-reverse",
    prompt:
      "A reverse pass is seeded with $w = (1, 1)$, and $J = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$. What is the first entry of $w^{\\mathsf T} J$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "1"],
    explanation: "wᵀJ adds the rows weighted by w: (1, 2) + (3, 4) = (4, 6). Its first entry is 4. Jw would give 3.",
    hints: ["wᵀJ is a combination of the rows of J.", "Add the rows."],
    check: mvpy("mul(M([[1, 1]]), M([[1, 2], [3, 4]]))[0][0]"),
  }),
  written({
    id: "rm-row",
    concept: "mv.reverse-mode",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ad-reverse",
    prompt:
      "$F(x, y) = (x^2 y,\\ x + y)$ at $(2, 3)$. A reverse pass is seeded with $w = (1, 0)$. What adjoint does it give $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["4", "1", "13"],
    explanation:
      "Seeded with w = (1, 0), the pass gives row 1 of J, the gradient of x²y: (2xy, x²) = (12, 4). x's entry is 12.",
    hints: ["w = (1, 0) picks the first output.", "What is ∂(x²y)/∂x at (2, 3)?"],
    check: mvpy("jac(lambda x, y: [x ** 2 * y, x + y], [2, 3])[0][0]"),
  }),
  written({
    id: "rm-few-inputs",
    concept: "mv.reverse-mode",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ad-reverse",
    prompt:
      "$f: \\mathbb{R} \\to \\mathbb{R}^{50}$. How many passes does the cheaper mode take for its whole Jacobian?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["50", "51", "2"],
    explanation:
      "Forward mode takes a pass for each input, here 1; reverse mode one for each output, 50. Forward mode wins, with 1.",
    hints: ["Forward mode: a pass per input. Reverse mode: a pass per output.", "Take the smaller count."],
    check: "min(1, 50)",
  }),
  written({
    id: "rm-weighted",
    concept: "mv.reverse-mode",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "ad-reverse",
    prompt:
      "$F(x, y) = (x + y,\\ xy,\\ x^2)$ at $(1, 2)$. A reverse pass is seeded with $w = (2, 1, 3)$. What adjoint does it give $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "The pass gives wᵀJ, the gradient of wᵀF = 2(x + y) + xy + 3x². In x that is 2 + y + 6x = 2 + 2 + 6 = 10.",
    hints: ["wᵀJ is the gradient of the single function wᵀF.", "Differentiate 2(x + y) + xy + 3x² in x."],
    check: mvpy("d(lambda x, y: 2 * (x + y) + 1 * (x * y) + 3 * x ** 2, [1, 2], 0)"),
  }),
  written({
    id: "rm-cost",
    concept: "mv.reverse-mode",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "ad-reverse",
    prompt:
      "A pass of either mode costs about 3 evaluations of $f: \\mathbb{R}^{100} \\to \\mathbb{R}^4$. About how many evaluations' worth of work does the whole Jacobian take by the cheaper mode?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation: "Reverse mode needs a pass for each of the 4 outputs, against forward mode's 100, so 4 × 3 = 12.",
    hints: ["Which mode needs fewer passes here?", "Multiply the passes by the cost of each."],
    check: "min(100, 4) * 3",
  }),
  written({
    id: "rm-chain",
    concept: "mv.reverse-mode",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-reverse",
    prompt:
      "$f = g_2 \\circ g_1$, where at the point the Jacobians are $J_1 = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ for $g_1$ and $J_2 = \\begin{pmatrix} 3 & -1 \\end{pmatrix}$ for $g_2$. A backward pass is seeded with $w = 1$. What is the second entry of the gradient it ends with?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation: "Backward: J₂ᵀw = (3, −1), then J₁ᵀ(3, −1) = (3, 2 × 3 + 1 × (−1)) = (3, 5). Its second entry is 5.",
    hints: ["The backward pass applies J₂ᵀ first, then J₁ᵀ.", "J₁ᵀ has rows (1, 0) and (2, 1)."],
    check: mvpy("mul(T(M([[1, 2], [0, 1]])), M([[3], [-1]]))[1][0]"),
  }),
  written({
    id: "rm-only-vjps",
    concept: "mv.reverse-mode",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ad-reverse",
    prompt:
      "A library offers only vector-Jacobian products $w^{\\mathsf T} J$. For $f: \\mathbb{R}^5 \\to \\mathbb{R}^3$, how few of them are enough to work out $Ju$ for any $u$ you choose?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Three, seeded with the unit vectors over the outputs, give the three rows of J; then Ju is a product you can form yourself. Fewer leave a row unknown.",
    hints: ["What does one product with w = eᵢ give?", "With all of J known, any Ju follows."],
    check: "len(range(3))",
  }),
  written({
    id: "rm-vjp-write",
    concept: "mv.reverse-mode",
    mode: "reasoning",
    difficulty: 1,
    slot: "ad-reverse",
    prompt:
      "A function is a chain of stages, and `jacobians` lists their Jacobians at the point, first stage first, each a list of rows. Define `vjp(jacobians, w)` to return the gradient $J_1^{\\mathsf T} \\cdots J_N^{\\mathsf T} w$ as a list, by a backward pass: multiply a vector by one transposed Jacobian at a time, last stage first, and never multiply two matrices. Print `vjp([[[1, 2], [0, 1]], [[3, -1]]], [1])`.",
    question: {
      kind: "code",
      fileName: "vjp.py",
      starterCode: `def vjp(jacobians, w):
    return w
`,
      tests: `def test_one_stage():
    expect_equal(vjp([[[1, 2, 3], [4, 5, 6]]], [1, 0]), [1, 2, 3])
    expect_equal(vjp([[[1, 2, 3], [4, 5, 6]]], [1, 1]), [5, 7, 9])


def test_three_stages():
    j1 = [[1, 0], [0, 2]]
    j2 = [[1, 1], [0, 1]]
    j3 = [[2, -1]]
    expect_equal(vjp([j1, j2, j3], [1]), [2, 2])


def test_program():
    expect_equal(output(), "[3, 5]\\n")
`,
    },
    solution: `def vjp(jacobians, w):
    for jac in reversed(jacobians):
        w = [sum(jac[i][j] * w[i] for i in range(len(jac))) for j in range(len(jac[0]))]
    return w


print(vjp([[[1, 2], [0, 1]], [[3, -1]]], [1]))
`,
    hints: [
      "Entry j of Jᵀw is the sum over rows i of J[i][j] × w[i].",
      "Go through the Jacobians in reverse, replacing w by Jᵀw each time.",
    ],
  }),

  // Checking a gradient.
  written({
    id: "gc-central",
    concept: "mv.gradient-checking",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ad-check",
    prompt:
      "What is the central difference $\\frac{f(x + h) - f(x - h)}{2h}$ for $f(x) = x^3$ at $x = 2$ with $h = 0.1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12.01 },
    wrong: ["12", "12.61", "12.1"],
    explanation:
      "For x³ the central difference is exactly 3x² + h² = 12 + 0.01 = 12.01. The forward difference would give 12.61.",
    hints: ["(x + h)³ − (x − h)³ = 6x²h + 2h³.", "Divide by 2h."],
    check: "((2.1) ** 3 - (1.9) ** 3) / 0.2",
  }),
  written({
    id: "gc-forward",
    concept: "mv.gradient-checking",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ad-check",
    prompt: "What is the forward difference $\\frac{f(x + h) - f(x)}{h}$ for $f(x) = x^2$ at $x = 3$ with $h = 0.5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.5 },
    wrong: ["6", "6.25", "7"],
    explanation: "(3.5² − 3²)/0.5 = (12.25 − 9)/0.5 = 6.5, which is 2x + h: off from f′(3) = 6 by h.",
    hints: ["3.5² = 12.25.", "Divide the difference by 0.5."],
    check: "((3.5) ** 2 - 3 ** 2) / 0.5",
  }),
  written({
    id: "gc-relative",
    concept: "mv.gradient-checking",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "ad-check",
    prompt:
      "A coded gradient entry is $g = 4$ and its central difference is $\\hat g = 5$. What is their relative error $\\frac{|g - \\hat g|}{\\max(|g|, |\\hat g|)}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.25", "1", "0.1"],
    explanation: "|4 − 5| / max(4, 5) = 1/5 = 0.2: far above 10⁻⁷, so one of them is wrong.",
    hints: ["The difference is 1.", "Divide by the larger size."],
    check: "abs(4 - 5) / max(abs(4), abs(5))",
  }),
  written({
    id: "gc-halve",
    concept: "mv.gradient-checking",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ad-check",
    prompt: "Halving $h$ divides the Taylor error of the central difference by about what factor?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "16"],
    explanation:
      "The error is h² f‴(η)/6, so halving h divides it by 2² = 4. The forward difference's, h f″/2, only halves.",
    hints: ["The central difference's error is a multiple of h².", "(h/2)² = h²/4."],
    check: "2 ** 2",
  }),
  written({
    id: "gc-best-step",
    concept: "mv.gradient-checking",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ad-check",
    prompt:
      "With rounding error about $\\epsilon = 10^{-16}$, the central difference is most accurate near $h \\approx \\epsilon^{1/3}$. To the nearest whole power of ten, $h$ is $10^k$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["-8", "-16", "-3"],
    explanation: "ε^(1/3) = 10^(−16/3) ≈ 10^(−5.3), so k = −5. −8 is √ε, the best step for the forward difference.",
    hints: ["Divide the exponent by 3.", "−16/3 is about −5.3."],
    check: "round(-16 / 3)",
  }),
  written({
    id: "gc-overestimate",
    concept: "mv.gradient-checking",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ad-check",
    prompt: "$f(x) = x^3 + x$. By how much does the central difference with $h = 0.2$ overestimate $f'(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.04 },
    explanation:
      "The error is h² f‴(η)/6, and f‴ = 6 everywhere, so it is exactly h² = 0.04. Directly: (1.2³ + 1.2 − 0.8³ − 0.8)/0.4 = 4.04, against f′(1) = 4.",
    hints: ["What is f‴ for this f?", "The error is h² f‴/6."],
    check: "((1.2 ** 3 + 1.2) - (0.8 ** 3 + 0.8)) / 0.4 - 4",
  }),
  written({
    id: "gc-forward-error",
    concept: "mv.gradient-checking",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "ad-check",
    prompt:
      "In exact arithmetic, by how much does the forward difference with $h = 0.01$ overestimate $f'(5)$ for $f(x) = x^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.01 },
    explanation: "The error is h f″(ξ)/2 and f″ = 2, so it is exactly h = 0.01: ((5 + h)² − 25)/h = 10 + h.",
    hints: ["What is f″?", "The forward difference's error is h f″/2."],
    check: "((5.01) ** 2 - 25) / 0.01 - 10",
  }),
  written({
    id: "gc-bug",
    concept: "mv.gradient-checking",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ad-check",
    prompt:
      "The gradient of $f(x, y) = x^2 y$ has been coded, wrongly, as $(2xy,\\ 2xy)$. A check at $(1, 3)$ compares it with central differences, which here are exact. What is the relative error of the second entry? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{6}" },
    explanation:
      "The coded second entry is 2xy = 6; the true ∂f/∂y = x² = 1, which the central difference finds. The relative error is |6 − 1| / 6 = 5/6.",
    hints: ["What is ∂f/∂y really?", "Divide the difference by the larger size."],
    check: "str(__import__('fractions').Fraction(abs(6 - 1), max(6, 1)))",
  }),
  written({
    id: "gc-rounding",
    concept: "mv.gradient-checking",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ad-check",
    prompt:
      "Each value of $f$, near 1, is off by rounding by about $10^{-16}$. With $h = 10^{-10}$, the rounding error of the central difference is about $10^{-16}/h$. That is $10^k$; what is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    explanation:
      "10⁻¹⁶ / 10⁻¹⁰ = 10⁻⁶. So a step that small is far worse than h = 10⁻⁵, where the total error is near 10⁻¹⁰.",
    hints: ["Dividing powers of ten subtracts the exponents.", "−16 − (−10)."],
    check: "-16 - (-10)",
  }),
  written({
    id: "gc-write",
    concept: "mv.gradient-checking",
    mode: "reasoning",
    difficulty: 1,
    slot: "ad-check",
    prompt:
      "Define `grad_check(f, grad, x, h=1e-5)`. `f` takes a list of floats and returns a float, and `grad(x)` returns a coded gradient as a list. Return the largest relative error $|g_i - \\hat g_i| / \\max(|g_i|, |\\hat g_i|)$ over the entries, with $\\hat g_i$ the central difference in coordinate $i$, and an entry where both are 0 counting as 0. Print `round(grad_check(lambda v: v[0] ** 2 * v[1], lambda v: [2 * v[0] * v[1], 2 * v[0] * v[1]], [1.0, 2.0]), 3)`.",
    question: {
      kind: "code",
      fileName: "grad_check.py",
      starterCode: `def grad_check(f, grad, x, h=1e-5):
    return 0.0
`,
      tests: `import math


def test_a_right_gradient_passes():
    f = lambda v: math.sin(v[0]) * v[1] + v[1] ** 3
    g = lambda v: [math.cos(v[0]) * v[1], math.sin(v[0]) + 3 * v[1] ** 2]
    expect_equal(grad_check(f, g, [0.7, -1.3]) < 1e-7, True)


def test_a_wrong_gradient_is_caught():
    f = lambda v: v[0] * v[1]
    g = lambda v: [v[1], 2 * v[0]]
    expect_close(grad_check(f, g, [3.0, 2.0]), 0.5, tol=1e-6)


def test_zero_entries_count_as_agreeing():
    expect_equal(grad_check(lambda v: 5.0, lambda v: [0.0, 0.0], [1.0, 2.0]), 0)


def test_program():
    expect_equal(output(), "0.75\\n")
`,
    },
    solution: `def grad_check(f, grad, x, h=1e-5):
    g = grad(x)
    worst = 0.0
    for i in range(len(x)):
        up = list(x)
        down = list(x)
        up[i] += h
        down[i] -= h
        estimate = (f(up) - f(down)) / (2 * h)
        size = max(abs(g[i]), abs(estimate))
        if size > 0:
            worst = max(worst, abs(g[i] - estimate) / size)
    return worst


print(round(grad_check(lambda v: v[0] ** 2 * v[1], lambda v: [2 * v[0] * v[1], 2 * v[0] * v[1]], [1.0, 2.0]), 3))
`,
    hints: [
      "For each i, copy x twice, add h to entry i of one and take it from the other.",
      "Keep the largest relative error, skipping entries where both sizes are 0.",
    ],
  }),

  // Prove it.
  written({
    id: "ad-prove",
    concept: "mv.forward-mode",
    mode: "reasoning",
    difficulty: 1,
    slot: "ad-prove",
    ...proof(
      "Say that a differentiable function $g: \\mathbb{R} \\to \\mathbb{R}$ carries derivatives if $g(a + b\\varepsilon) = g(a) + g'(a)\\,b\\,\\varepsilon$ for all real $a$ and $b$. Prove that if differentiable $f$ and $g$ both carry derivatives, so does $f \\circ g$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Evaluates g on a + bε first, then applies f's property to the dual number that results, with value g(a) and tangent g′(a)b.",
            concepts: ["mv.forward-mode"],
          },
          {
            criterion: "justified",
            guide:
              "Applies f's property with a′ = g(a) and b′ = g′(a)b, which it may since the property holds for all real a′ and b′, and recognises f′(g(a))g′(a) as (f ∘ g)′(a) by the chain rule.",
            concepts: ["calc.chain-rule", "mv.forward-mode"],
          },
          {
            criterion: "conclusion",
            guide: "Ends with (f ∘ g)(a + bε) = (f ∘ g)(a) + (f ∘ g)′(a) b ε for all a and b.",
            concepts: ["mv.forward-mode"],
          },
        ],
        solution: [
          "Let $a$ and $b$ be real. Since $g$ carries derivatives, $g(a + b\\varepsilon) = g(a) + g'(a)b\\,\\varepsilon$.",
          "This is a dual number with value $a' = g(a)$ and tangent $b' = g'(a)b$, both real.",
          "Since $f$ carries derivatives, $f(a' + b'\\varepsilon) = f(a') + f'(a')b'\\,\\varepsilon = f(g(a)) + f'(g(a))g'(a)b\\,\\varepsilon$.",
          "By the chain rule $f'(g(a))g'(a) = (f \\circ g)'(a)$, so $(f \\circ g)(a + b\\varepsilon) = (f \\circ g)(a) + (f \\circ g)'(a)\\,b\\,\\varepsilon$. As $a$ and $b$ were any reals, $f \\circ g$ carries derivatives. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take any real a and b.",
              "g(a + bε) = g(a) + g′(a)bε because g carries derivatives.",
              "Apply f's property with value g(a) and tangent g′(a)b: f(g(a) + g′(a)bε) = f(g(a)) + f′(g(a))g′(a)bε.",
              "f′(g(a))g′(a) = (f ∘ g)′(a) by the chain rule, so (f ∘ g)(a + bε) = (f ∘ g)(a) + (f ∘ g)′(a)bε.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the tangent left as b",
            answer: [
              "g(a + bε) = g(a) + g′(a)bε.",
              "f carries derivatives, so f(g(a) + g′(a)bε) = f(g(a)) + f′(g(a))bε.",
              "So (f ∘ g)(a + bε) = (f ∘ g)(a) + (f ∘ g)′(a)bε.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "assumes the result",
            answer: [
              "f ∘ g is differentiable, by the chain rule.",
              "A differentiable function carries derivatives, so (f ∘ g)(a + bε) = (f ∘ g)(a) + (f ∘ g)′(a)bε.",
              "So f ∘ g carries derivatives.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "circular-step",
          },
          {
            label: "naming the value and tangent",
            answer: [
              "Fix a, b in ℝ and write c = g(a), d = g′(a)b.",
              "By g's property, g(a + bε) = c + dε.",
              "By f's property at c + dε, f(c + dε) = f(c) + f′(c)dε = f(g(a)) + f′(g(a))g′(a)bε.",
              "The chain rule says (f ∘ g)′(a) = f′(g(a))g′(a), so f(g(a + bε)) = (f ∘ g)(a) + (f ∘ g)′(a)bε for every a and b.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Work out g(a + bε) first: it is a dual number. What are its value and tangent?",
          "Now use f's property on that dual number.",
        ],
      },
    ),
  }),
];
