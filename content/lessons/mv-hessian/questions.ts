import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for the Hessian, the second-order Taylor expansion and critical points, each served as written. */
export const questions = [
  // The Hessian.
  written({
    id: "hs-fxx",
    concept: "mv.hessian",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "hs-hessian",
    prompt: "$f(x, y) = x^3y + 2y^2$. What is $f_{xx}(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["6", "3", "4"],
    explanation: "f_x = 3x²y, so f_xx = 6xy, which at (1, 2) is 12.",
    hints: ["Differentiate in x twice, holding y still.", "Then put x = 1 and y = 2 in."],
    check: mvpy("hess(lambda x, y: x ** 3 * y + 2 * y ** 2, [1, 2])[0][0]"),
  }),
  written({
    id: "hs-mixed",
    concept: "mv.hessian",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hs-hessian",
    prompt: "$f(x, y) = x^2y^3$. What is $f_{xy}(2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["2", "24", "4"],
    explanation: "f_x = 2xy³, and its y-derivative is f_xy = 6xy², which at (2, 1) is 12.",
    hints: [
      "Differentiate in x, then in y.",
      "Either order gives the same, as the second partial derivatives are continuous.",
    ],
    check: mvpy("hess(lambda x, y: x ** 2 * y ** 3, [2, 1])[0][1]"),
  }),
  written({
    id: "hs-count",
    concept: "mv.hessian",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "hs-hessian",
    prompt:
      "$f : \\mathbb{R}^5 \\to \\mathbb{R}$ has continuous second partial derivatives. At most how many different entries can its Hessian have?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["25", "10", "5"],
    explanation:
      "H is 5 by 5 and symmetric, so it is fixed by its diagonal and the entries above it: 5 + 4 + 3 + 2 + 1 = 15.",
    hints: ["The Hessian is symmetric.", "Count the diagonal and the entries above it."],
    check: "5 * 6 // 2",
  }),
  written({
    id: "hs-quadratic",
    concept: "mv.hessian",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "hs-hessian",
    prompt: "$f(x, y) = 3x^2 - 2xy + 5y^2$. What is the entry in row 1, column 2 of its Hessian?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["-1", "-4", "2"],
    explanation:
      "f_x = 6x − 2y, so f_xy = −2. Writing f = xᵀAx puts −1 off the diagonal of A, but the Hessian is 2A, with −2 there.",
    hints: ["Differentiate in x, then in y.", "The Hessian of a quadratic is constant."],
    check: mvpy("hess(lambda x, y: 3 * x ** 2 - 2 * x * y + 5 * y ** 2, [0, 0])[0][1]"),
  }),
  written({
    id: "hs-trace",
    concept: "mv.hessian",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hs-hessian",
    prompt: "$f(x, y) = x^3 + xy^2$. What is the trace of its Hessian at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["10", "6", "4"],
    explanation: "The trace is f_xx + f_yy = 6x + 2x, which at (1, 2) is 6 + 2 = 8.",
    hints: ["The trace adds the diagonal entries.", "f_xx = 6x and f_yy = 2x."],
    check: mvpy("(lambda h: h[0][0] + h[1][1])(hess(lambda x, y: x ** 3 + x * y ** 2, [1, 2]))"),
  }),
  written({
    id: "hs-exp",
    concept: "mv.hessian",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "hs-hessian",
    prompt: "$f(x, y) = e^{xy}$. What is $f_{xy}(1, 1)$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.437 },
    explanation:
      "f_x = y e^(xy). Its y-derivative needs the product rule: f_xy = e^(xy) + xy e^(xy) = (1 + xy) e^(xy), which at (1, 1) is 2e ≈ 5.437.",
    hints: ["f_x = y e^(xy).", "Differentiating that in y takes the product rule."],
    check: mvpy("round(float(hess(lambda x, y: math.exp(x * y), [1, 1])[0][1]), 3)"),
  }),
  written({
    id: "hs-det",
    concept: "mv.hessian",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "hs-hessian",
    prompt: "$f(x, y) = x^3 + 3xy^2 - 3x$. What is $\\det H$ at $(2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 108 },
    explanation: "f_xx = 6x = 12, f_xy = 6y = 6 and f_yy = 6x = 12 at (2, 1), so det H = 12 × 12 − 6 × 6 = 108.",
    hints: ["Find f_xx, f_xy and f_yy.", "det = f_xx f_yy − f_xy²."],
    check: mvpy("det(hess(lambda x, y: x ** 3 + 3 * x * y ** 2 - 3 * x, [2, 1]))"),
  }),
  written({
    id: "hs-from-gradient",
    concept: "mv.hessian",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "hs-hessian",
    prompt: "$\\nabla f(x, y) = (2xy + 1,\\ x^2 + 4y)$. What is $\\det H$ at $(1, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    explanation:
      "The Hessian is the Jacobian of the gradient: rows (2y, 2x) and (2x, 4). At (1, 0) that is (0, 2) and (2, 4), with determinant 0 − 4 = −4.",
    hints: ["Row i of H is the gradient of the i-th entry of ∇f.", "Evaluate at (1, 0), then take ad − bc."],
    check: mvpy("det(hess(lambda x, y: x ** 2 * y + x + 2 * y ** 2, [1, 0]))"),
  }),
  written({
    id: "hs-not-gradient",
    concept: "mv.hessian",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hs-hessian",
    prompt:
      "If $(P, Q) = (y^2,\\ 3xy)$ were $\\nabla f$ for an $f$ with continuous second partial derivatives, then $P_y$ and $Q_x$ would both be $f_{xy}$. What is $P_y - Q_x$ at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "P_y = 2y and Q_x = 3y, so P_y − Q_x = −y, which is −2 at (1, 2). It is not 0, so (y², 3xy) is the gradient of no such function.",
    hints: ["Differentiate P in y and Q in x.", "Symmetry of the Hessian would make them equal."],
    check: mvpy("d(lambda x, y: y ** 2, [1, 2], 1) - d(lambda x, y: 3 * x * y, [1, 2], 0)"),
  }),
  written({
    id: "hs-prove",
    concept: "mv.hessian",
    mode: "reasoning",
    difficulty: 1,
    slot: "hs-prove",
    ...proof(
      "Let $\\varphi : \\mathbb{R} \\to \\mathbb{R}$ be twice differentiable, let $a$ and $b$ be numbers, and let $f(x, y) = \\varphi(ax + by)$. Prove that the Hessian of $f$ has determinant 0 at every point.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Works out the second partial derivatives by the chain rule: f_xx = a²φ″(ax + by), f_xy = f_yx = abφ″(ax + by) and f_yy = b²φ″(ax + by).",
            concepts: ["mv.multivariable-chain-rule", "calc.chain-rule"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the Hessian as the matrix of the four second partial derivatives, and its determinant as f_xx f_yy − f_xy f_yx.",
            concepts: ["mv.hessian"],
          },
          {
            criterion: "conclusion",
            guide: "Shows det H = a²b²φ″² − a²b²φ″² = 0 at every point (x, y).",
          },
        ],
        solution: [
          "Let $u = ax + by$. By the chain rule, $f_x = a\\varphi'(u)$ and $f_y = b\\varphi'(u)$, since $u_x = a$ and $u_y = b$.",
          "Differentiating again, $f_{xx} = a^2\\varphi''(u)$, $f_{xy} = f_{yx} = ab\\varphi''(u)$ and $f_{yy} = b^2\\varphi''(u)$.",
          "So $\\det H = f_{xx}f_{yy} - f_{xy}f_{yx} = a^2b^2\\varphi''(u)^2 - a^2b^2\\varphi''(u)^2 = 0$ at every point. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "With u = ax + by, the chain rule gives f_x = aφ′(u) and f_y = bφ′(u).",
              "Again: f_xx = a²φ″(u), f_xy = abφ″(u) = f_yx, f_yy = b²φ″(u).",
              "det H = a²φ″ · b²φ″ − (abφ″)² = 0, at every point.",
            ].join("\n"),
            scores: { justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "chain rule dropped",
            answer: [
              "f_x = φ′(ax + by) and f_y = φ′(ax + by).",
              "So f_xx = f_xy = f_yy = φ″(ax + by).",
              "det H = φ″² − φ″² = 0.",
            ].join("\n"),
            scores: { justified: 0, definitions: 2, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "one point only",
            answer: [
              "At the origin, f_xx = a²φ″(0), f_xy = abφ″(0) and f_yy = b²φ″(0).",
              "So det H(0, 0) = a²b²φ″(0)² − a²b²φ″(0)² = 0.",
              "So the determinant of the Hessian is 0.",
            ].join("\n"),
            scores: { justified: 1, definitions: 2, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "through the gradient",
            answer: [
              "∇f(x, y) = φ′(ax + by) (a, b), by the chain rule.",
              "H is the Jacobian of ∇f; each entry of ∇f is a constant times φ′(ax + by), whose gradient is φ″(ax + by)(a, b).",
              "So the rows of H are aφ″(a, b) and bφ″(a, b): both multiples of (a, b).",
              "Two rows along the same vector are dependent, so det H = 0 at every point.",
            ].join("\n"),
            scores: { justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["Let u = ax + by. What are u_x and u_y?", "Every second partial derivative is a multiple of φ″(u)."],
      },
    ),
  }),

  // The second-order Taylor expansion.
  written({
    id: "ht-quad-term",
    concept: "mv.second-order-taylor",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "hs-taylor",
    prompt:
      "$H(a) = \\begin{pmatrix} 2 & 1 \\\\ 1 & 4 \\end{pmatrix}$. What is $\\tfrac{1}{2}h^{\\mathsf T}H(a)h$ for $h = (1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["8", "3.5", "7"],
    explanation: "hᵀHh = 2 + 1 + 1 + 4 = 8, every entry once since h = (1, 1), and half of it is 4.",
    hints: ["With h = (1, 1), hᵀHh adds every entry of H.", "Then halve it."],
    check: "(2 * 1 * 1 + 2 * 1 * 1 * 1 + 4 * 1 * 1) / 2",
  }),
  written({
    id: "ht-estimate",
    concept: "mv.second-order-taylor",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "hs-taylor",
    prompt:
      "$f(1, 1) = 3$, $\\nabla f(1, 1) = (1, -1)$ and $H(1, 1) = \\begin{pmatrix} 2 & 0 \\\\ 0 & 4 \\end{pmatrix}$. What is the second-order estimate of $f(1.1, 0.9)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.23 },
    wrong: ["3.2", "3.26", "3.17"],
    explanation:
      "h = (0.1, −0.1). The linear part is 0.1 + 0.1 = 0.2, and ½hᵀHh = ½(2 × 0.01 + 4 × 0.01) = 0.03, so the estimate is 3 + 0.2 + 0.03 = 3.23.",
    hints: ["The step is h = (0.1, −0.1).", "Add f(a), ∇f · h, and half of hᵀHh."],
    check: "round(3 + 1 * 0.1 + -1 * -0.1 + (2 * 0.01 + 4 * 0.01) / 2, 9)",
  }),
  written({
    id: "ht-coefficient",
    concept: "mv.second-order-taylor",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hs-taylor",
    prompt:
      "In the second-order Taylor polynomial of $f(x, y) = e^x \\sin y$ at $(0, 0)$, what is the coefficient of $xy$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.5", "2", "0"],
    explanation:
      "The xy term is ½ × 2f_xy xy = f_xy xy, and f_xy = e^x cos y = 1 at the origin. Indeed e^x sin y ≈ (1 + x)y = y + xy.",
    hints: ["The cross term of ½hᵀHh is f_xy pq.", "f_xy = e^x cos y."],
    check: mvpy("round(float(hess(lambda x, y: math.exp(x) * math.sin(y), [0, 0])[0][1]), 9)"),
  }),
  written({
    id: "ht-square",
    concept: "mv.second-order-taylor",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hs-taylor",
    prompt:
      "The second-order Taylor polynomial of $f(x, y) = x^2y$ at $(1, 1)$ is written in $h = (p, q)$. What is the coefficient of $p^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0.5", "3"],
    explanation: "The p² term is ½f_xx p², and f_xx = 2y = 2 at (1, 1), so its coefficient is 1.",
    hints: ["The p² term of ½hᵀHh is ½ f_xx p².", "f_xx = 2y."],
    check: mvpy("hess(lambda x, y: x ** 2 * y, [1, 1])[0][0] / 2"),
  }),
  written({
    id: "ht-cross",
    concept: "mv.second-order-taylor",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "hs-taylor",
    prompt:
      "$H(a) = \\begin{pmatrix} 3 & 5 \\\\ 5 & -1 \\end{pmatrix}$ and $h = (p, q)$. What is the coefficient of $pq$ in $\\tfrac{1}{2}h^{\\mathsf T}H(a)h$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "2.5", "-1"],
    explanation: "hᵀHh = 3p² + 5pq + 5qp − q², with the cross term twice: 10pq. Half of it is 5pq.",
    hints: ["Both off-diagonal entries give a pq term.", "Then halve."],
    check: "(5 + 5) / 2",
  }),
  written({
    id: "ht-cos",
    concept: "mv.second-order-taylor",
    mode: "reasoning",
    difficulty: 0,
    seconds: 100,
    slot: "hs-taylor",
    prompt:
      "Use the second-order Taylor polynomial of $f(x, y) = \\cos(x - 2y)$ at $(0, 0)$ to estimate $f(0.1, 0.1)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.995 },
    explanation:
      "At the origin f = 1 and ∇f = 0, and f_xx = −1, f_xy = 2, f_yy = −4. So f ≈ 1 + ½(−p² + 4pq − 4q²) = 1 − ½(p − 2q)², which at (0.1, 0.1) is 1 − ½ × 0.01 = 0.995.",
    hints: [
      "Each second derivative is −cos(x − 2y) times a product of the inner derivatives 1 and −2.",
      "The quadratic is −½(p − 2q)².",
    ],
    check: mvpy("round(float(taylor2(lambda x, y: math.cos(x - 2 * y), [0, 0], [F(1, 10), F(1, 10)])), 6)"),
  }),
  written({
    id: "ht-exp",
    concept: "mv.second-order-taylor",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "hs-taylor",
    prompt: "Use the second-order Taylor polynomial of $f(x, y) = e^x\\cos y$ at $(0, 0)$ to estimate $f(0.2, 0.1)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.215 },
    explanation:
      "f ≈ 1 + x + ½(x² − y²), as f = 1, ∇f = (1, 0) and H has diagonal 1 and −1 at the origin. At (0.2, 0.1): 1 + 0.2 + ½(0.04 − 0.01) = 1.215.",
    hints: ["f_xx = e^x cos y and f_yy = −e^x cos y; f_xy = −e^x sin y.", "At the origin these are 1, −1 and 0."],
    check: mvpy("round(float(taylor2(lambda x, y: math.exp(x) * math.cos(y), [0, 0], [F(1, 5), F(1, 10)])), 6)"),
  }),
  written({
    id: "ht-error",
    concept: "mv.second-order-taylor",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "hs-taylor",
    prompt:
      "$f(x, y) = x^3 + y^3$. By how much does $f(1.1, 1.1)$ exceed its second-order Taylor estimate from $(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.002 },
    explanation:
      "From (1, 1): f = 2, ∇f = (3, 3) and H has diagonal 6 and 6, so the estimate is 2 + 0.6 + ½(0.06 + 0.06) = 2.66. The true value is 2 × 1.331 = 2.662, which is 0.002 more: the cubic terms 0.1³ + 0.1³.",
    hints: ["Work out the estimate 2 + ∇f · h + ½hᵀHh with h = (0.1, 0.1).", "Then the true value, 1.1³ twice."],
    check: mvpy(
      "round(float((lambda f: f(F(11, 10), F(11, 10)) - taylor2(f, [1, 1], [F(1, 10), F(1, 10)]))(lambda x, y: x ** 3 + y ** 3)), 9)",
    ),
  }),
  written({
    id: "ht-sign",
    concept: "mv.second-order-taylor",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "hs-taylor",
    prompt:
      "At a critical point $a$, $H(a) = \\begin{pmatrix} 4 & -3 \\\\ -3 & 1 \\end{pmatrix}$. To second order, by how much does $f$ change on the step $h = (1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "The gradient is 0, so the change is ½hᵀHh = ½(4 × 1 + 2 × (−3) × 1 × 2 + 1 × 4) = ½(4 − 12 + 4) = −2.",
    hints: ["At a critical point the linear term is 0.", "hᵀHh = 4p² − 6pq + q²."],
    check: "(4 * 1 + 2 * -3 * 1 * 2 + 1 * 2 * 2) / 2",
  }),
  written({
    id: "ht-phi-prove",
    concept: "mv.second-order-taylor",
    mode: "reasoning",
    difficulty: 1,
    slot: "hs-prove",
    ...proof(
      "Let $f : \\mathbb{R}^2 \\to \\mathbb{R}$ have continuous second partial derivatives, fix $a$ and $h = (p, q)$, and let $\\varphi(t) = f(a + th)$. Prove that $\\varphi''(t) = h^{\\mathsf T} H(a + th)\\, h$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Finds φ′(t) by the chain rule, then differentiates it again, term by term.",
          },
          {
            criterion: "justified",
            guide:
              "Gets φ′(t) = f_x(a + th)p + f_y(a + th)q, and applies the chain rule to each of f_x and f_y along the same line, getting φ″(t) = f_xx p² + f_xy pq + f_yx qp + f_yy q², all at a + th.",
            concepts: ["mv.multivariable-chain-rule"],
          },
          {
            criterion: "definitions",
            guide: "Recognises the sum as hᵀHh, with H the matrix of second partial derivatives at a + th.",
            concepts: ["mv.hessian"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes φ″(t) = hᵀH(a + th)h for every t.",
          },
        ],
        solution: [
          "The path $t \\mapsto a + th$ has velocity $h = (p, q)$, so by the chain rule $\\varphi'(t) = f_x(a + th)\\,p + f_y(a + th)\\,q$.",
          "$f_x$ and $f_y$ are differentiable, as their partial derivatives are continuous, so the chain rule applies to each along the same path: $\\frac{d}{dt} f_x(a + th) = f_{xx}p + f_{xy}q$ and $\\frac{d}{dt} f_y(a + th) = f_{yx}p + f_{yy}q$, at $a + th$.",
          "So $\\varphi''(t) = f_{xx}p^2 + f_{xy}pq + f_{yx}qp + f_{yy}q^2$.",
          "That is $\\begin{pmatrix} p & q \\end{pmatrix}\\begin{pmatrix} f_{xx} & f_{xy} \\\\ f_{yx} & f_{yy} \\end{pmatrix}\\begin{pmatrix} p \\\\ q \\end{pmatrix} = h^{\\mathsf T}H(a + th)\\,h$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "By the chain rule, φ′(t) = ∇f(a + th) · h = f_x(a + th)p + f_y(a + th)q.",
              "Differentiating each term with the chain rule again: d/dt f_x(a + th) = f_xx p + f_xy q, and d/dt f_y(a + th) = f_yx p + f_yy q.",
              "So φ″(t) = f_xx p² + (f_xy + f_yx)pq + f_yy q², all at a + th.",
              "This is hᵀH(a + th)h, multiplying out the matrix product.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the second derivative guessed",
            answer: ["φ′(t) = ∇f(a + th) · h.", "So φ″(t) = ∇²f · h², which is hᵀHh."].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "h differentiated",
            answer: [
              "φ′(t) = f_x(a + th)p + f_y(a + th)q.",
              "By the product rule, φ″(t) = f_xx p + f_x p′ + f_yy q + f_y q′.",
              "p and q are constants, so φ″(t) = f_xx p + f_yy q = hᵀHh.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "as a Jacobian",
            answer: [
              "φ′(t) = ∇f(a + th) · h, by the chain rule along a path with velocity h.",
              "Write g(x) = ∇f(x) · h, a function of x; φ′(t) = g(a + th).",
              "∇g(x) = H(x)ᵀh = H(x)h, since the Jacobian of ∇f is H and H is symmetric, its second partial derivatives being continuous.",
              "So φ″(t) = ∇g(a + th) · h = (H(a + th)h) · h = hᵀH(a + th)h, by the chain rule again.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "The path a + th has velocity h. What does the chain rule give for φ′(t)?",
          "φ′(t) is a sum of f_x and f_y along the same path: differentiate each with the chain rule again.",
        ],
      },
    ),
  }),

  // Critical points.
  written({
    id: "crit-count",
    concept: "mv.critical-points",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hs-critical",
    prompt: "How many critical points has $f(x, y) = x^3 - 3x + y^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "3"],
    explanation: "∇f = (3x² − 3, 2y), which is 0 when x = ±1 and y = 0: two points.",
    hints: ["Set both partial derivatives to 0.", "3x² − 3 = 0 has two roots; 2y = 0 has one."],
    check: "len([(x, y) for x in range(-5, 6) for y in range(-5, 6) if 3 * x * x - 3 == 0 and 2 * y == 0])",
  }),
  written({
    id: "crit-classify",
    concept: "mv.critical-points",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "hs-critical",
    prompt:
      "At a critical point, $H = \\begin{pmatrix} 2 & 3 \\\\ 3 & 2 \\end{pmatrix}$. Is it a minimum, a maximum or a saddle?",
    question: { kind: "word" },
    key: { kind: "word", expected: "saddle", accept: ["a saddle", "saddle point", "a saddle point"] },
    wrong: ["minimum", "maximum", "inconclusive"],
    explanation:
      "det H = 4 − 9 = −5 < 0, so the eigenvalues have opposite signs (they are 5 and −1): a saddle, despite the positive diagonal.",
    hints: ["Work out det H.", "A negative determinant means eigenvalues of opposite signs."],
  }),
  written({
    id: "crit-det",
    concept: "mv.critical-points",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "hs-critical",
    prompt: "$f(x, y) = x^2 + 6xy + 2y^2$. What is $\\det H$ at its critical point?",
    question: { kind: "number" },
    key: { kind: "number", value: -28 },
    wrong: ["28", "-1", "44"],
    explanation: "f_xx = 2, f_xy = 6 and f_yy = 4, so det H = 2 × 4 − 6² = −28: the origin is a saddle.",
    hints: ["f_xy is the coefficient of xy.", "det H = f_xx f_yy − f_xy²."],
    check: mvpy("det(hess(lambda x, y: x ** 2 + 6 * x * y + 2 * y ** 2, [0, 0]))"),
  }),
  written({
    id: "crit-location",
    concept: "mv.critical-points",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "hs-critical",
    prompt: "$f(x, y) = x^2 + y^2 - 4x + 6y$. What is the $x$-coordinate of its critical point?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["-2", "4", "-3"],
    explanation: "f_x = 2x − 4 = 0 gives x = 2 (and f_y = 2y + 6 = 0 gives y = −3).",
    hints: ["Set f_x = 0.", "f_x = 2x − 4."],
    check: "4 / 2",
  }),
  written({
    id: "crit-max-value",
    concept: "mv.critical-points",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "hs-critical",
    prompt: "What is the greatest value of $f(x, y) = 4 + 2x - x^2 - 2y^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "3", "6"],
    explanation:
      "∇f = (2 − 2x, −4y) = 0 at (1, 0), where H has diagonal −2 and −4: negative definite, a maximum. f(1, 0) = 4 + 2 − 1 = 5.",
    hints: ["Find the critical point.", "Then put it into f."],
    check: mvpy(
      "(lambda f: f(1, 0) if grad(f, [1, 0]) == [0, 0] else None)(lambda x, y: 4 + 2 * x - x ** 2 - 2 * y ** 2)",
    ),
  }),
  written({
    id: "crit-cubic-min",
    concept: "mv.critical-points",
    mode: "reasoning",
    difficulty: 0,
    seconds: 110,
    slot: "hs-critical",
    prompt: "$f(x, y) = x^3 - 12x + y^2 - 2y$ has one local minimum. What is the value of $f$ there?",
    question: { kind: "number" },
    key: { kind: "number", value: -17 },
    explanation:
      "∇f = (3x² − 12, 2y − 2) = 0 at (±2, 1). H has diagonal 6x and 2: at (2, 1) both positive, a minimum; at (−2, 1) a saddle. f(2, 1) = 8 − 24 + 1 − 2 = −17.",
    hints: ["Find both critical points.", "Use the Hessian to tell which is the minimum."],
    check: mvpy(
      "(lambda f: f(2, 1) if grad(f, [2, 1]) == [0, 0] and det(hess(f, [2, 1])) > 0 and hess(f, [2, 1])[0][0] > 0 else None)(lambda x, y: x ** 3 - 12 * x + y ** 2 - 2 * y)",
    ),
  }),
  written({
    id: "crit-quadratic-min",
    concept: "mv.critical-points",
    mode: "reasoning",
    difficulty: 0,
    seconds: 100,
    slot: "hs-critical",
    prompt: "What is the least value of $f(x, y) = x^2 + xy + y^2 - 3x$?",
    question: { kind: "number" },
    key: { kind: "number", value: -3 },
    explanation:
      "∇f = (2x + y − 3, x + 2y) = 0 at (2, −1). H has rows (2, 1) and (1, 2), positive definite, so this is the minimum: f(2, −1) = 4 − 2 + 1 − 6 = −3.",
    hints: ["Solve 2x + y = 3 and x + 2y = 0.", "Check the Hessian is positive definite, then evaluate f."],
    check: mvpy(
      "(lambda f: f(2, -1) if grad(f, [2, -1]) == [0, 0] and det(hess(f, [2, -1])) > 0 else None)(lambda x, y: x ** 2 + x * y + y ** 2 - 3 * x)",
    ),
  }),
  written({
    id: "crit-eigen",
    concept: "mv.critical-points",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hs-critical",
    prompt:
      "At a critical point, $H = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$. What is its smaller eigenvalue?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The eigenvalues solve λ² − 7λ + 6 = 0 (trace 7, determinant 6), so they are 1 and 6. Both are positive: the point is a minimum, and f rises slowest along the eigenvector for 1.",
    hints: ["The characteristic polynomial is λ² − (trace)λ + det.", "Trace 7, determinant 6."],
    check: mvpy("min(eig2([[5, 2], [2, 2]]))"),
  }),
  written({
    id: "crit-param",
    concept: "mv.critical-points",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "hs-critical",
    prompt:
      "$f(x, y) = x^2 + kxy + 4y^2$ with $k > 0$. For which $k$ does the second derivative test at the origin say nothing?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "H has rows (2, k) and (k, 8), so det H = 16 − k². The test says nothing when det H = 0, at k = 4. Below 4 the origin is a minimum, above 4 a saddle.",
    hints: ["Write the Hessian: f_xy = k.", "When does det H = 0?"],
    check: "(2 * 8) ** 0.5",
  }),
  written({
    id: "crit-classify-write",
    concept: "mv.critical-points",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "hs-critical",
    prompt:
      "Define `classify(f, x, y, h=1e-4)`, for a critical point $(x, y)$ of `f`. Estimate $f_{xx}$, $f_{yy}$ and $f_{xy}$ by central differences, $\\frac{f(x + h, y) - 2f(x, y) + f(x - h, y)}{h^2}$ for $f_{xx}$ and $\\frac{f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)}{4h^2}$ for $f_{xy}$. Return `'inconclusive'` if the determinant is within `1e-6` of 0, and otherwise `'minimum'`, `'maximum'` or `'saddle'`. Then print `classify(lambda x, y: x ** 3 - 3 * x + y ** 3 - 3 * y, 1, -1)`.",
    question: {
      kind: "code",
      fileName: "classify.py",
      starterCode: `def classify(f, x, y, h=1e-4):
    return "minimum"
`,
      tests: `def test_a_bowl_is_a_minimum():
    expect_equal(classify(lambda x, y: x * x + 2 * y * y, 0, 0), "minimum")


def test_an_upturned_bowl_is_a_maximum():
    expect_equal(classify(lambda x, y: 3 - x * x - y * y + x * y, 0, 0), "maximum")


def test_the_mixed_term_makes_a_saddle():
    expect_equal(classify(lambda x, y: x * y, 0, 0), "saddle")
    expect_equal(classify(lambda x, y: x * x + 3 * x * y + y * y, 0, 0), "saddle")


def test_a_flat_direction_is_inconclusive():
    expect_equal(classify(lambda x, y: x * x + y ** 3, 0, 0), "inconclusive")


def test_away_from_the_origin():
    expect_equal(classify(lambda x, y: (x - 2) ** 2 + (y + 1) ** 2, 2, -1), "minimum")


def test_program():
    expect_equal(output(), "saddle\\n")
`,
    },
    solution: `def classify(f, x, y, h=1e-4):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / h ** 2
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / h ** 2
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    det = fxx * fyy - fxy * fxy
    if abs(det) < 1e-6:
        return "inconclusive"
    if det < 0:
        return "saddle"
    return "minimum" if fxx > 0 else "maximum"


print(classify(lambda x, y: x ** 3 - 3 * x + y ** 3 - 3 * y, 1, -1))
`,
    hints: [
      "Work out the three second derivatives, then det = fxx fyy − fxy².",
      "A negative determinant is a saddle whatever fxx is; otherwise the sign of fxx decides.",
    ],
  }),
];
