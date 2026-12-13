import "server-only";
import { proof } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** The questions written for the total derivative, linearisation and the Jacobian, each served as written. */
export const questions = [
  // The total derivative.
  written({
    id: "td-apply",
    concept: "mv.total-derivative",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dl-total",
    prompt: "$f$ is differentiable at $a$ with $\\nabla f(a) = (2, -1)$. What is $Df(a)h$ for $h = (3, 4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["10", "-2", "5"],
    explanation: "Df(a)h = ∇f(a) · h = 2 × 3 + (−1) × 4 = 2.",
    hints: ["The total derivative of a function to ℝ is a dot product with the gradient.", "Dot (2, −1) with (3, 4)."],
    check: "2 * 3 + -1 * 4",
  }),
  written({
    id: "td-x2y",
    concept: "mv.total-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dl-total",
    prompt: "$f(x, y) = x^2y$. What is $Df(1, 2)h$ for $h = (1, -1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "-3", "1"],
    explanation: "∇f = (2xy, x²) = (4, 1) at (1, 2), so Df(1, 2)h = 4 × 1 + 1 × (−1) = 3.",
    hints: ["Find the gradient at (1, 2).", "Then dot it with h."],
    check: mvpy("sum(g * s for g, s in zip(grad(lambda x, y: x ** 2 * y, [1, 2]), [1, -1]))"),
  }),
  written({
    id: "td-dimension",
    concept: "mv.total-derivative",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "dl-total",
    prompt:
      "The total derivative of $f : \\mathbb{R}^3 \\to \\mathbb{R}$ at a point is a linear map from $\\mathbb{R}^n$ to $\\mathbb{R}$. What is $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation: "It takes a step h in the space of the inputs, ℝ³, to the change it makes in the output, in ℝ.",
    hints: ["What does the derivative act on?", "A step h lives where the inputs do."],
    check: "3",
  }),
  written({
    id: "td-diagonal-value",
    concept: "mv.total-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-total",
    prompt:
      "$f(x, y) = \\dfrac{xy}{x^2 + y^2}$ away from the origin. What value does $f$ take at every point $(t, t)$ with $t \\neq 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0", "1", "2"],
    explanation:
      "f(t, t) = t² / 2t² = 1/2 for every t ≠ 0, so along y = x the function stays at 1/2 right up to the origin.",
    hints: ["Put y = x.", "The t² cancels."],
    check: "(lambda t: t * t / (t * t + t * t))(0.37)",
  }),
  written({
    id: "td-linear-own",
    concept: "mv.total-derivative",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-total",
    prompt: "$f(x, y, z) = 4x - y + 2z + 9$. What is $Df(a)h$ for $h = (1, 2, 3)$, at any point $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["17", "12", "9"],
    explanation:
      "∇f = (4, −1, 2) everywhere, so Df(a)h = 4 − 2 + 6 = 8. The constant 9 does not change, so it plays no part.",
    hints: [
      "The gradient of a linear function is its list of coefficients.",
      "The constant term has no effect on a change.",
    ],
    check: "4 * 1 - 1 * 2 + 2 * 3",
  }),
  written({
    id: "td-limit-line",
    concept: "mv.total-derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "dl-total",
    prompt:
      "$f(x, y) = \\dfrac{xy}{x^2 + y^2}$ away from the origin, and $f(0, 0) = 0$. What does $f$ tend to as $(x, y)$ approaches the origin along the line $y = 2x$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{5}" },
    explanation:
      "On y = 2x, f = 2x² / (x² + 4x²) = 2/5 for every x ≠ 0. Along y = x the value is 1/2 instead, so f has no limit at the origin and is not differentiable there, though both partial derivatives are 0.",
    hints: ["Put y = 2x into f.", "The x² cancels."],
    check: mvpyq("(lambda t: t * 2 * t / (t * t + 4 * t * t))(F(1, 1000))"),
  }),
  written({
    id: "td-remainder-given",
    concept: "mv.total-derivative",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "dl-total",
    prompt:
      "$f$ is differentiable at $a = (1, 2)$ with $f(a) = 5$ and $\\nabla f(a) = (3, -1)$. For $h = (0.1, 0.2)$, $f(a + h) = 5.12$. What is the remainder $f(a + h) - f(a) - \\nabla f(a) \\cdot h$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    explanation: "The change is 0.12 and the linear part is 3 × 0.1 − 1 × 0.2 = 0.1, so the remainder is 0.02.",
    hints: ["Work out the linear part ∇f(a) · h.", "Subtract it from the actual change."],
    check: "round(5.12 - 5 - (3 * 0.1 - 1 * 0.2), 9)",
  }),
  written({
    id: "td-remainder-bowl",
    concept: "mv.total-derivative",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dl-total",
    prompt:
      "$f(x, y) = x^2 + y^2$. What is the remainder $f(a + h) - f(a) - \\nabla f(a) \\cdot h$ at $a = (1, 2)$ for $h = (0.3, -0.4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "(a₁ + h₁)² − a₁² − 2a₁h₁ = h₁², and the same in y, so the remainder is h₁² + h₂² = 0.09 + 0.16 = 0.25, whatever a is.",
    hints: ["Expand (a₁ + h₁)² and (a₂ + h₂)².", "The linear part cancels the cross terms."],
    check: mvpy(
      "round(float((lambda f, a, h: f(*[p + q for p, q in zip(a, h)]) - f(*a) - sum(g * s for g, s in zip(grad(f, a), h)))(lambda x, y: x ** 2 + y ** 2, [1, 2], [F(3, 10), F(-4, 10)])), 9)",
    ),
  }),
  written({
    id: "td-not-differentiable",
    concept: "mv.total-derivative",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "dl-total",
    prompt:
      "$f(x, y) = \\sqrt{|xy|}$. Both partial derivatives are 0 at the origin. For the unit vector $u = (1, 1)/\\sqrt{2}$, what is $\\lim_{t \\to 0^+} \\dfrac{f(tu)}{t}$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.707 },
    explanation:
      "f(tu) = √(t²/2) = t/√2, so the quotient is 1/√2 ≈ 0.707 for every t > 0. A total derivative would have to give ∇f(0) · u = 0 here, so f is not differentiable at the origin.",
    hints: ["Work out f at (t/√2, t/√2).", "Compare with what ∇f(0) · u would say."],
    check: "round((lambda t: abs((t / 2 ** 0.5) * (t / 2 ** 0.5)) ** 0.5 / t)(1e-6), 3)",
  }),
  written({
    id: "td-prove",
    concept: "mv.total-derivative",
    mode: "reasoning",
    difficulty: 1,
    slot: "dl-prove",
    ...proof(
      "Prove that if $f : \\mathbb{R}^2 \\to \\mathbb{R}$ is differentiable at $a$, then $f$ is continuous at $a$: $f(a + h) \\to f(a)$ as $h \\to 0$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definition of differentiable exactly: a linear map L with r(h) / |h| → 0, where r(h) = f(a + h) − f(a) − L(h).",
            concepts: ["mv.total-derivative"],
          },
          {
            criterion: "strategy",
            guide: "Writes f(a + h) − f(a) = L(h) + r(h) and shows that each part tends to 0.",
          },
          {
            criterion: "justified",
            guide:
              "Shows L(h) → 0, for instance |g · h| ≤ |g||h| by Cauchy–Schwarz with L(h) = g · h, and r(h) = |h| · (r(h)/|h|) → 0 × 0.",
            concepts: ["la.cauchy-schwarz", "calc.limits"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that f(a + h) → f(a) as h → 0 along every path, which is continuity at a.",
          },
        ],
        solution: [
          "Since $f$ is differentiable at $a$, there is a linear map $L(h) = g \\cdot h$ with $r(h)/|h| \\to 0$, where $r(h) = f(a + h) - f(a) - L(h)$.",
          "So $f(a + h) - f(a) = g \\cdot h + r(h)$ for every $h \\neq 0$.",
          "By Cauchy–Schwarz, $|g \\cdot h| \\le |g|\\,|h|$, which tends to 0 as $h \\to 0$.",
          "And $r(h) = |h| \\cdot \\frac{r(h)}{|h|}$, a product of two things that tend to 0, so $r(h) \\to 0$.",
          "So $f(a + h) - f(a) \\to 0$: $f$ is continuous at $a$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Differentiable means f(a + h) − f(a) = ∇f(a) · h + r(h) with r(h)/|h| → 0.",
              "|∇f(a) · h| ≤ |∇f(a)| |h| → 0 by Cauchy–Schwarz.",
              "r(h) = |h| · (r(h)/|h|) → 0 · 0 = 0.",
              "So f(a + h) − f(a) → 0, and f is continuous at a.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "only along the axes",
            answer: [
              "The partial derivatives exist at a, since f is differentiable.",
              "So f(a + te₁) → f(a) and f(a + te₂) → f(a) as t → 0.",
              "So f is continuous at a.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 1, conclusion: 1 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "remainder not divided",
            answer: [
              "f(a + h) = f(a) + L(h) + r(h), where r(h) → 0 by the definition.",
              "L is linear, so L(h) → 0.",
              "So f(a + h) → f(a).",
            ].join("\n"),
            scores: { definitions: 1, strategy: 2, justified: 1, conclusion: 2 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "with components",
            answer: [
              "Let L(h) = g₁h₁ + g₂h₂ be the total derivative and r(h) = f(a + h) − f(a) − L(h), so r(h)/|h| → 0.",
              "|L(h)| ≤ |g₁||h₁| + |g₂||h₂| ≤ (|g₁| + |g₂|)|h|, which tends to 0.",
              "|r(h)| = |h| · |r(h)/|h||, and both factors tend to 0, so r(h) → 0.",
              "Adding, f(a + h) − f(a) = L(h) + r(h) → 0, so f is continuous at a.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Write f(a + h) − f(a) as the linear part plus the remainder.",
          "Why does the remainder tend to 0, and not only the remainder divided by |h|?",
        ],
      },
    ),
  }),

  // Linearisation.
  written({
    id: "li-bowl-estimate",
    concept: "mv.linearisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dl-linearisation",
    prompt: "What does the linearisation of $f(x, y) = x^2 + y^2$ at $(1, 2)$ give at $(1.1, 1.9)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.8 },
    wrong: ["4.82", "5.2", "5"],
    explanation:
      "f(1, 2) = 5 and ∇f = (2, 4), so L = 5 + 2 × 0.1 + 4 × (−0.1) = 4.8. The true value is 4.82: the error is h₁² + h₂² = 0.02.",
    hints: ["L(x) = f(a) + ∇f(a) · (x − a).", "The step is (0.1, −0.1)."],
    check: mvpy("round(5 + sum(g * s for g, s in zip(grad(lambda x, y: x ** 2 + y ** 2, [1, 2]), [0.1, -0.1])), 9)"),
  }),
  written({
    id: "li-given-gradient",
    concept: "mv.linearisation",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "dl-linearisation",
    prompt: "$f(3, 4) = 5$ and $\\nabla f(3, 4) = (0.6, 0.8)$. What is the linear estimate of $f(3.1, 4)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.06 },
    wrong: ["5.6", "5.1", "5.08"],
    explanation: "The step is (0.1, 0), so the estimate is 5 + 0.6 × 0.1 = 5.06.",
    hints: ["Only x moves.", "Add f_x times the step in x."],
    check: "round(5 + 0.6 * 0.1 + 0.8 * 0, 9)",
  }),
  written({
    id: "li-plane-constant",
    concept: "mv.linearisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "dl-linearisation",
    prompt: "The tangent plane to $z = xy$ at $(2, 3)$ is $z = c + 3x + 2y$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["6", "0", "-12"],
    explanation: "z = 6 + 3(x − 2) + 2(y − 3) = 3x + 2y − 6, so c = −6.",
    hints: ["Write z = f(a) + f_x(x − 2) + f_y(y − 3).", "Expand and collect the constant."],
    check: "6 - 3 * 2 - 2 * 3",
  }),
  written({
    id: "li-exp-cos",
    concept: "mv.linearisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-linearisation",
    prompt:
      "The linearisation of $f(x, y) = e^x\\cos y$ at $(0, 0)$ is $L(x, y) = 1 + x$. What does it give at $(0.1, 0.2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.1 },
    wrong: ["1.3", "1.083", "1"],
    explanation:
      "L ignores y, since f_y = 0 at the origin: L(0.1, 0.2) = 1.1. The true value is about 1.083; the gap comes from the second-order terms.",
    hints: ["Put x = 0.1 into L.", "L has no y term."],
    check: "1 + 0.1",
  }),
  written({
    id: "li-error-product",
    concept: "mv.linearisation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dl-linearisation",
    prompt:
      "$f(x, y) = xy$ has linearisation $L = 1 + (x - 1) + (y - 1)$ at $(1, 1)$. What is $f - L$ at $(1.1, 1.2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.2", "0.32", "-0.02"],
    explanation: "f = 1.32 and L = 1 + 0.1 + 0.2 = 1.3, so the error is 0.02: the product of the two steps, 0.1 × 0.2.",
    hints: ["Work out f and L at the point.", "Subtract."],
    check: "round(1.1 * 1.2 - (1 + 0.1 + 0.2), 9)",
  }),
  written({
    id: "li-root",
    concept: "mv.linearisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dl-linearisation",
    prompt: "Estimate $\\sqrt{3.02^2 + 3.97^2}$ by linearising $f(x, y) = \\sqrt{x^2 + y^2}$ at $(3, 4)$.",
    question: { kind: "number" },
    key: { kind: "number", value: 4.988 },
    explanation:
      "f(3, 4) = 5 and ∇f = (x, y)/√(x² + y²) = (0.6, 0.8). The step is (0.02, −0.03), so the estimate is 5 + 0.012 − 0.024 = 4.988.",
    hints: ["∇f = (x, y)/√(x² + y²).", "The step from (3, 4) is (0.02, −0.03)."],
    check: mvpy(
      "round(5 + sum(g * s for g, s in zip(grad(lambda x, y: math.sqrt(x ** 2 + y ** 2), [3, 4]), [0.02, -0.03])), 9)",
    ),
  }),
  written({
    id: "li-cylinder",
    concept: "mv.linearisation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dl-linearisation",
    prompt:
      "A cylinder has radius $r = 2$ and height $h = 5$, so its volume is $V = \\pi r^2h$. If $r$ and $h$ each grow by 0.1, the linear estimate of the growth in $V$ is $k\\pi$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.4 },
    explanation: "∂V/∂r = 2πrh = 20π and ∂V/∂h = πr² = 4π, so the growth is about 20π × 0.1 + 4π × 0.1 = 2.4π.",
    hints: ["Find ∂V/∂r and ∂V/∂h at r = 2, h = 5.", "Dot the gradient with the step (0.1, 0.1)."],
    check: mvpy("round(sum(g * s for g, s in zip(grad(lambda r, h: r ** 2 * h, [2, 5]), [0.1, 0.1])), 9)"),
  }),
  written({
    id: "li-three",
    concept: "mv.linearisation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "dl-linearisation",
    prompt: "$f(x, y, z) = xyz$. What is the linear estimate of $f(1.1, 1.9, 3.1)$ from the point $(1, 2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.5 },
    explanation:
      "f(1, 2, 3) = 6 and ∇f = (yz, xz, xy) = (6, 3, 2). The step is (0.1, −0.1, 0.1), so the estimate is 6 + 0.6 − 0.3 + 0.2 = 6.5.",
    hints: ["Find the gradient at (1, 2, 3).", "The step is (0.1, −0.1, 0.1)."],
    check: mvpy(
      "6 + sum(g * s for g, s in zip(grad(lambda x, y, z: x * y * z, [1, 2, 3]), [F(1, 10), F(-1, 10), F(1, 10)]))",
    ),
  }),
  written({
    id: "li-axis",
    concept: "mv.linearisation",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "dl-linearisation",
    prompt: "At what height does the tangent plane to $z = x^2 + y^2$ at $(1, 1)$ meet the $z$-axis?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    explanation:
      "The plane is z = 2 + 2(x − 1) + 2(y − 1) = 2x + 2y − 2, which meets the z-axis, where x = y = 0, at z = −2.",
    hints: ["Write the tangent plane at (1, 1).", "Put x = 0 and y = 0."],
    check: mvpy("2 - sum(g * p for g, p in zip(grad(lambda x, y: x ** 2 + y ** 2, [1, 1]), [1, 1]))"),
  }),
  written({
    id: "li-prove",
    concept: "mv.linearisation",
    mode: "reasoning",
    difficulty: 1,
    slot: "dl-prove",
    ...proof(
      "Prove that for $f(x, y) = xy$, the error of the linearisation at any point $a$, $f(a + h) - f(a) - \\nabla f(a) \\cdot h$, equals $h_1h_2$, and deduce that its size is at most $\\frac{1}{2}|h|^2$.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Works out ∇f(a) = (a₂, a₁) and expands (a₁ + h₁)(a₂ + h₂) − a₁a₂ − (a₂h₁ + a₁h₂) to h₁h₂ with every step shown.",
            concepts: ["mv.linearisation", "mv.gradient"],
          },
          {
            criterion: "strategy",
            guide: "Bounds |h₁h₂| by (h₁² + h₂²)/2, for instance from (|h₁| − |h₂|)² ≥ 0.",
            concepts: ["alg.inequalities"],
          },
          {
            criterion: "cases",
            guide: "Handles signs, by working with |h₁| and |h₂| or by noting the bound holds whatever their signs.",
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the error is h₁h₂ and at most |h|²/2 in size, at every point a.",
          },
        ],
        solution: [
          "$\\nabla f = (y, x)$, so at $a$ it is $(a_2, a_1)$ and $\\nabla f(a) \\cdot h = a_2h_1 + a_1h_2$.",
          "$f(a + h) = (a_1 + h_1)(a_2 + h_2) = a_1a_2 + a_1h_2 + a_2h_1 + h_1h_2$.",
          "Subtracting $f(a) = a_1a_2$ and the linear part leaves the error $h_1h_2$.",
          "Since $(|h_1| - |h_2|)^2 \\ge 0$, $2|h_1||h_2| \\le h_1^2 + h_2^2 = |h|^2$.",
          "So $|h_1h_2| \\le \\frac{1}{2}|h|^2$, at every point $a$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "∇f(a) = (a₂, a₁), so the linear part is a₂h₁ + a₁h₂.",
              "(a₁ + h₁)(a₂ + h₂) − a₁a₂ − a₂h₁ − a₁h₂ = h₁h₂.",
              "(|h₁| − |h₂|)² ≥ 0 gives 2|h₁h₂| ≤ h₁² + h₂².",
              "So |error| = |h₁h₂| ≤ |h|²/2.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "gradient the wrong way round",
            answer: [
              "∇f(a) = (a₁, a₂), so the linear part is a₁h₁ + a₂h₂.",
              "The error is (a₁ + h₁)(a₂ + h₂) − a₁a₂ − a₁h₁ − a₂h₂ = h₁h₂.",
              "And |h₁h₂| ≤ |h|²/2.",
            ].join("\n"),
            scores: { justified: 0, strategy: 1, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "bound by example",
            answer: [
              "The linear part is a₂h₁ + a₁h₂, and expanding (a₁ + h₁)(a₂ + h₂) the error is h₁h₂.",
              "For h = (1, 1), h₁h₂ = 1 and |h|²/2 = 1, so the bound holds.",
            ].join("\n"),
            scores: { justified: 2, strategy: 0, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "quantifier-slip",
          },
          {
            label: "by AM–GM",
            answer: [
              "f_x = y and f_y = x, so ∇f(a) · h = a₂h₁ + a₁h₂.",
              "f(a + h) − f(a) = a₁h₂ + a₂h₁ + h₁h₂, so the error is h₁h₂.",
              "By AM–GM on h₁² and h₂², √(h₁²h₂²) ≤ (h₁² + h₂²)/2, that is |h₁h₂| ≤ |h|²/2, whatever the signs.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: ["Expand f(a + h) and subtract f(a) and ∇f(a) · h.", "Which square is never negative?"],
      },
    ),
  }),

  // The Jacobian.
  written({
    id: "jb-entry",
    concept: "mv.jacobian",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dl-jacobian",
    prompt: "$f(x, y) = (x^2y, x + 3y)$. What is the entry in row 1, column 2 of its Jacobian at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["4", "3", "2"],
    explanation: "Row 1 is the gradient of x²y, and column 2 the y-derivative: x², which is 1 at (1, 2).",
    hints: ["Rows are outputs, columns are inputs.", "Differentiate x²y in y."],
    check: mvpy("jac(lambda x, y: [x ** 2 * y, x + 3 * y], [1, 2])[0][1]"),
  }),
  written({
    id: "jb-rows",
    concept: "mv.jacobian",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "dl-jacobian",
    prompt: "How many rows does the Jacobian of a map $f : \\mathbb{R}^3 \\to \\mathbb{R}^2$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["3", "6", "1"],
    explanation: "One row for each output: 2 rows, each the gradient of one component, with 3 entries.",
    hints: ["Each row is the gradient of one output.", "How many outputs are there?"],
    check: mvpy("len(jac(lambda x, y, z: [x * y, y + z], [1, 2, 3]))"),
  }),
  written({
    id: "jb-linear-det",
    concept: "mv.jacobian",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-jacobian",
    prompt: "$f(x, y) = (2x - y, x + 4y)$. What is $\\det J$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["7", "8", "-9"],
    explanation: "J = (2, −1; 1, 4) at every point, with determinant 2 × 4 − (−1) × 1 = 9.",
    hints: ["The Jacobian of a linear map is its matrix.", "ad − bc."],
    check: mvpy("det(jac(lambda x, y: [2 * x - y, x + 4 * y], [0, 0]))"),
  }),
  written({
    id: "jb-squaring-det",
    concept: "mv.jacobian",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dl-jacobian",
    prompt: "$f(x, y) = (x^2 - y^2, 2xy)$. What is $\\det J$ at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["-12", "10", "5"],
    explanation:
      "J = (2x, −2y; 2y, 2x) = (2, −4; 4, 2) at (1, 2), with determinant 4 + 16 = 20. In general it is 4(x² + y²).",
    hints: ["Find all four partial derivatives.", "Mind the minus sign in ad − bc."],
    check: mvpy("det(jac(lambda x, y: [x ** 2 - y ** 2, 2 * x * y], [1, 2]))"),
  }),
  written({
    id: "jb-three-inputs",
    concept: "mv.jacobian",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dl-jacobian",
    prompt: "$f(x, y, z) = (xyz, x + y + z)$. What is the entry in row 1, column 3 of its Jacobian at $(1, 2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["6", "3", "1"],
    explanation: "Row 1 is ∇(xyz) = (yz, xz, xy) = (6, 3, 2) at (1, 2, 3), and its third entry is 2.",
    hints: ["Row 1 belongs to the first output, xyz.", "Column 3 is the z-derivative."],
    check: mvpy("jac(lambda x, y, z: [x * y * z, x + y + z], [1, 2, 3])[0][2]"),
  }),
  written({
    id: "jb-estimate",
    concept: "mv.jacobian",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dl-jacobian",
    prompt:
      "$f(x, y) = (xy, x + y^2)$. Use its Jacobian at $(1, 2)$ to estimate how much the second output changes when $(x, y)$ moves by $(0.1, -0.1)$.",
    question: { kind: "number" },
    key: { kind: "number", value: -0.3 },
    explanation: "Row 2 of J is ∇(x + y²) = (1, 2y) = (1, 4), so the change is about 0.1 − 0.4 = −0.3.",
    hints: ["Only row 2 of J matters for the second output.", "Dot it with the step."],
    check: mvpy(
      "round(float(sum(g * s for g, s in zip(jac(lambda x, y: [x * y, x + y ** 2], [1, 2])[1], [F(1, 10), F(-1, 10)]))), 9)",
    ),
  }),
  written({
    id: "jb-exp-det",
    concept: "mv.jacobian",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dl-jacobian",
    prompt: "$f(x, y) = (e^x\\cos y, e^x\\sin y)$. What is $\\det J$ at $(\\ln 2, 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "J = eˣ(cos y, −sin y; sin y, cos y), whose determinant is e²ˣ(cos² y + sin² y) = e²ˣ. At x = ln 2 that is 4.",
    hints: ["Factor eˣ out of every entry.", "cos² y + sin² y = 1."],
    check: mvpy(
      "round(float(det(jac(lambda x, y: [math.exp(x) * math.cos(y), math.exp(x) * math.sin(y)], [math.log(2), 0.0]))), 9)",
    ),
  }),
  written({
    id: "jb-area",
    concept: "mv.jacobian",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dl-jacobian",
    prompt:
      "$f(x, y) = (x^2 - y^2, 2xy)$. A tiny square of area 0.01 at $(1, 1)$ is sent to a region of area about what?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.08 },
    explanation: "det J = 4(x² + y²) = 8 at (1, 1), so areas there are scaled by about 8: 8 × 0.01 = 0.08.",
    hints: ["Small areas are scaled by |det J|.", "Work out det J at (1, 1)."],
    check: mvpy("det(jac(lambda x, y: [x ** 2 - y ** 2, 2 * x * y], [1, 1])) * F(1, 100)"),
  }),
  written({
    id: "jb-rank",
    concept: "mv.jacobian",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "dl-jacobian",
    prompt: "$f(u, v) = (u, v, u^2 + v^2)$. What is the rank of its Jacobian at $(1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "J is 3 by 2 with columns (1, 0, 2) and (0, 1, 4), which are independent, so its rank is 2: the map's image near (1, 2) is a genuine surface.",
    hints: ["Write J: one row for each of the three outputs.", "Are its two columns independent?"],
    check: mvpy("rank(jac(lambda u, v: [u, v, u ** 2 + v ** 2], [1, 2]))"),
  }),
  written({
    id: "jb-write",
    concept: "mv.jacobian",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-jacobian",
    prompt:
      "Define `jacobian(f, point, h=1e-6)`, where `f` takes the coordinates as separate arguments and returns a list of outputs. Return the Jacobian as a list of rows, one for each output, each entry estimated by the central difference $\\frac{f_i(\\dots, x_j + h, \\dots) - f_i(\\dots, x_j - h, \\dots)}{2h}$. Then print `[[round(v, 6) for v in row] for row in jacobian(lambda x, y: [x * x * y, x + 3 * y], [1.0, 2.0])]`.",
    question: {
      kind: "code",
      fileName: "jacobian.py",
      starterCode: `def jacobian(f, point, h=1e-6):
    return [[]]
`,
      tests: `def test_a_linear_map_gives_its_matrix():
    got = jacobian(lambda x, y: [2 * x - y, x + 4 * y], [3.0, -1.0])
    want = [[2, -1], [1, 4]]
    for row, wanted in zip(got, want):
        for v, w in zip(row, wanted):
            expect_close(v, w, tol=1e-6)


def test_its_shape_is_outputs_by_inputs():
    got = jacobian(lambda x, y, z: [x * y * z, x + y + z], [1.0, 2.0, 3.0])
    expect_equal(len(got), 2)
    expect_equal([len(row) for row in got], [3, 3])
    for v, w in zip(got[0], [6, 3, 2]):
        expect_close(v, w, tol=1e-5)


def test_the_point_is_not_changed():
    point = [1.0, 2.0]
    jacobian(lambda x, y: [x * y], point)
    expect_equal(point, [1.0, 2.0])


def test_program():
    expect_equal(output(), "[[4.0, 1.0], [1.0, 3.0]]\\n")
`,
    },
    solution: `def jacobian(f, point, h=1e-6):
    columns = []
    for j in range(len(point)):
        up = list(point)
        down = list(point)
        up[j] += h
        down[j] -= h
        columns.append([(a - b) / (2 * h) for a, b in zip(f(*up), f(*down))])
    return [list(row) for row in zip(*columns)]


print([[round(v, 6) for v in row] for row in jacobian(lambda x, y: [x * x * y, x + 3 * y], [1.0, 2.0])])
`,
    hints: [
      "Moving coordinate j gives a whole column of J at once: every output's change.",
      "Collect the columns, then turn them into rows with zip(*columns).",
    ],
  }),
];
