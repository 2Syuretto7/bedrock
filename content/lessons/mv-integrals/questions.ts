import "server-only";
import { integralPython as integral, MATH } from "@/content/calculus";
import { proof } from "@/content/make";
import { mvpy, mvpyq } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

const exp = `${MATH}.exp`;
const pi = `${MATH}.pi`;

/** The questions written for double integrals, change of variables and the Gaussian integral, each served as written. */
export const questions = [
  // Double integrals.
  written({
    id: "dbl-rectangle",
    concept: "mv.double-integrals",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mi-double",
    prompt: "What is $\\iint_R xy \\, dA$ over the rectangle $R = [0, 1] \\times [0, 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0.5", "4"],
    explanation: "The integrand is a product: ∫₀¹ x dx × ∫₀² y dy = ½ × 2 = 1.",
    hints: ["Integrate in y first, holding x still.", "∫₀² y dy = 2."],
    check: mvpy("iint(lambda x, y: x * y, 0, 1, lambda x: 0, lambda x: 2)"),
  }),
  written({
    id: "dbl-constant",
    concept: "mv.double-integrals",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mi-double",
    prompt: "What is $\\iint_R 5 \\, dA$ over the rectangle $R = [1, 4] \\times [0, 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    wrong: ["6", "15", "25"],
    explanation: "A constant integrates to itself times the area: 5 × (3 × 2) = 30.",
    hints: ["What is the rectangle's area?", "Multiply by 5."],
    check: mvpy("iint(lambda x, y: 5, 1, 4, lambda x: 0, lambda x: 2)"),
  }),
  written({
    id: "dbl-inner",
    concept: "mv.double-integrals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mi-double",
    prompt: "With $x$ held at 3, what is the inner integral $\\int_0^2 (x + y) \\, dy$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["6", "5", "10"],
    explanation: "∫₀² (x + y) dy = 2x + 2, which is 8 at x = 3.",
    hints: ["x is a constant in the inner integral.", "∫₀² y dy = 2."],
    check: mvpy("romberg(lambda y: 3 + y, 0, 2)"),
  }),
  written({
    id: "dbl-triangle",
    concept: "mv.double-integrals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mi-double",
    prompt: "What is $\\iint_D 1 \\, dA$ over the triangle $D$ where $0 \\le y \\le x \\le 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "1", "0.5"],
    explanation: "The integral of 1 is the area: ∫₀² ∫₀ˣ dy dx = ∫₀² x dx = 2.",
    hints: ["For each x, y runs from 0 to x.", "The integral of 1 over a region is its area."],
    check: mvpy("iint(lambda x, y: 1, 0, 2, lambda x: 0, lambda x: x)"),
  }),
  written({
    id: "dbl-cube",
    concept: "mv.double-integrals",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mi-double",
    prompt: "What is $\\iiint (x + y + z) \\, dV$ over the cube $[0, 1]^3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["3", "0.5", "1"],
    explanation:
      "Each of x, y and z integrates to ½ over the unit cube, whose volume is 1, so the total is 3 × ½ = 1.5.",
    hints: ["Split the integral into three.", "∭ x dV over the unit cube is ∫₀¹ x dx = ½."],
    check: mvpy("iiint(lambda x, y, z: x + y + z, 0, 1, lambda x: 0, lambda x: 1, lambda x, y: 0, lambda x, y: 1)"),
  }),
  written({
    id: "dbl-between",
    concept: "mv.double-integrals",
    mode: "reasoning",
    difficulty: 0,
    seconds: 100,
    slot: "mi-double",
    prompt:
      "$D$ is the region between $y = x^2$ and $y = x$ for $0 \\le x \\le 1$. What is $\\iint_D x \\, dA$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{12}" },
    explanation: "For each x, y runs from x² up to x. So ∫₀¹ x(x − x²) dx = ⅓ − ¼ = 1/12.",
    hints: ["Which curve is on top for 0 ≤ x ≤ 1?", "The inner integral of x dy from x² to x is x(x − x²)."],
    check: mvpyq("iint(lambda x, y: x, 0, 1, lambda x: x * x, lambda x: x)"),
  }),
  written({
    id: "dbl-swap",
    concept: "mv.double-integrals",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mi-double",
    prompt:
      "$e^{x^2}$ has no elementary antiderivative, so swap the order: what is $\\int_0^1 \\int_y^1 e^{x^2} \\, dx \\, dy$? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{e-1}{2}" },
    explanation:
      "The region is 0 ≤ y ≤ x ≤ 1. Integrating in y first, y runs from 0 to x: ∫₀¹ ∫₀ˣ e^(x²) dy dx = ∫₀¹ x e^(x²) dx = [½ e^(x²)]₀¹ = (e − 1)/2.",
    hints: ["Draw the region 0 ≤ y ≤ x ≤ 1.", "With y inside, the inner integral is x e^(x²)."],
    // The integral as written, inner integral first, with no swap.
    check: integral(`lambda y: ${integral(`lambda x: ${exp}(x * x)`, "y", 1, 400)}`, 0, 1, 400),
  }),
  written({
    id: "dbl-average",
    concept: "mv.double-integrals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "mi-double",
    prompt:
      "The average of $f$ over a region is $\\iint f \\, dA$ divided by the area. What is the average of $x^2 + y^2$ over the square $[0, 2] \\times [0, 2]$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{3}" },
    explanation:
      "∬ x² dA = 2 × 8/3 = 16/3, and ∬ y² dA is the same, so the integral is 32/3. Divided by the area 4 that is 8/3.",
    hints: ["Split into ∬ x² dA and ∬ y² dA.", "∫₀² x² dx = 8/3, and the other variable contributes its length, 2."],
    check: mvpyq("iint(lambda x, y: x * x + y * y, 0, 2, lambda x: 0, lambda x: 2) / 4"),
  }),
  written({
    id: "dbl-box",
    concept: "mv.double-integrals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mi-double",
    prompt: "What is $\\iiint xyz \\, dV$ over the box $[0, 1] \\times [0, 2] \\times [0, 3]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.5 },
    explanation: "A product of one-variable functions splits: ∫₀¹ x dx × ∫₀² y dy × ∫₀³ z dz = ½ × 2 × 9/2 = 4.5.",
    hints: ["The integrand is a product of one function of each variable.", "Multiply three one-variable integrals."],
    check: mvpy("iiint(lambda x, y, z: x * y * z, 0, 1, lambda x: 0, lambda x: 2, lambda x, y: 0, lambda x, y: 3)"),
  }),
  written({
    id: "dbl-midpoint-write",
    concept: "mv.double-integrals",
    mode: "reasoning",
    difficulty: 1,
    slot: "mi-double",
    prompt:
      "Define `double_midpoint(f, a, b, c, d, n)`: cut $[a, b] \\times [c, d]$ into $n$ by $n$ equal rectangles and add up $f$ at each rectangle's centre times its area. Print `round(double_midpoint(lambda x, y: x * y, 0, 1, 0, 2, 10), 6)`.",
    question: {
      kind: "code",
      fileName: "double.py",
      starterCode: `def double_midpoint(f, a, b, c, d, n):
    return 0.0
`,
      tests: `def test_a_constant_gives_the_area_times_it():
    expect_close(double_midpoint(lambda x, y: 3.0, 0, 2, 1, 4, 5), 18, tol=1e-12)


def test_it_closes_in_on_a_curved_integral():
    got = double_midpoint(lambda x, y: x * x + y * y, 0, 2, 0, 2, 200)
    expect_close(got, 32 / 3, tol=1e-4)


def test_unequal_sides():
    expect_close(double_midpoint(lambda x, y: x + y, 0, 1, 0, 3, 4), 6, tol=1e-12)


def test_program():
    expect_equal(output(), "1.0\\n")
`,
    },
    solution: `def double_midpoint(f, a, b, c, d, n):
    dx = (b - a) / n
    dy = (d - c) / n
    total = 0.0
    for i in range(n):
        for j in range(n):
            total += f(a + (i + 0.5) * dx, c + (j + 0.5) * dy)
    return total * dx * dy


print(round(double_midpoint(lambda x, y: x * y, 0, 1, 0, 2, 10), 6))
`,
    hints: [
      "The rectangles have sides (b − a)/n and (d − c)/n; the centre of rectangle (i, j) is half a side in from its corner.",
      "Add f at every centre, then multiply by one rectangle's area.",
    ],
  }),

  // Change of variables.
  written({
    id: "chv-polar-factor",
    concept: "mv.change-of-variables",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mi-change",
    prompt:
      "In polar coordinates, a small cell at radius $r = 3$ has area about how many times $\\Delta r \\, \\Delta\\theta$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "9", "6"],
    explanation: "dA = r dr dθ, as the Jacobian determinant of polar coordinates is r. At r = 3 that is 3.",
    hints: ["What is |det J| for polar coordinates?", "dA = r dr dθ."],
    check: mvpy("abs(det(jac(lambda r, t: [r * math.cos(t), r * math.sin(t)], [3, 0.7])))"),
  }),
  written({
    id: "chv-stretch",
    concept: "mv.change-of-variables",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mi-change",
    prompt: "The map $(u, v) \\mapsto (3u, 2v)$ takes the unit square to a rectangle. What is its area?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["5", "1", "36"],
    explanation: "|det J| = |3 × 2| = 6, and the unit square has area 1, so the image has area 6.",
    hints: ["The Jacobian has rows (3, 0) and (0, 2).", "Area scales by |det J|."],
    check: mvpy("abs(det([[3, 0], [0, 2]]))"),
  }),
  written({
    id: "chv-disc",
    concept: "mv.change-of-variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mi-change",
    prompt: "In polar coordinates, what is the area of the disc of radius 3?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "9\\pi" },
    wrong: ["3\\pi", "6\\pi", "18\\pi"],
    explanation: "∫₀^2π ∫₀³ r dr dθ = 2π × 9/2 = 9π.",
    hints: ["dA = r dr dθ.", "∫₀³ r dr = 9/2."],
    check: integral(`lambda r: 2 * ${pi} * r`, 0, 3),
  }),
  written({
    id: "chv-annulus",
    concept: "mv.change-of-variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mi-change",
    prompt: "What is the area of the ring $1 \\le r \\le 2$, worked out in polar coordinates?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "3\\pi" },
    wrong: ["\\pi", "4\\pi", "2\\pi"],
    explanation: "∫₀^2π ∫₁² r dr dθ = 2π × (4 − 1)/2 = 3π.",
    hints: ["dA = r dr dθ, with r from 1 to 2.", "∫₁² r dr = 3/2."],
    check: integral(`lambda r: 2 * ${pi} * r`, 1, 2),
  }),
  written({
    id: "chv-swap",
    concept: "mv.change-of-variables",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mi-change",
    prompt: "By what factor does the map $(u, v) \\mapsto (v, u)$ scale area in the change of variables formula?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["-1", "0", "2"],
    explanation:
      "det J = 0 × 0 − 1 × 1 = −1, but the formula uses |det J| = 1: a reflection keeps area and only turns the region over.",
    hints: ["The Jacobian has rows (0, 1) and (1, 0).", "The formula uses the absolute value."],
    check: mvpy("abs(det([[0, 1], [1, 0]]))"),
  }),
  written({
    id: "chv-moment",
    concept: "mv.change-of-variables",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "mi-change",
    prompt: "What is $\\iint (x^2 + y^2) \\, dA$ over the disc of radius 2? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "8\\pi" },
    explanation: "In polar coordinates, x² + y² = r² and dA = r dr dθ: ∫₀^2π ∫₀² r³ dr dθ = 2π × 16/4 = 8π.",
    hints: ["x² + y² = r².", "Do not forget the r in dA."],
    check: integral(`lambda r: 2 * ${pi} * r ** 3`, 0, 2),
  }),
  written({
    id: "chv-ellipse",
    concept: "mv.change-of-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mi-change",
    prompt:
      "Use the map $(u, v) \\mapsto (3u, 2v)$ from the unit disc to find the area of the ellipse $\\frac{x^2}{9} + \\frac{y^2}{4} \\le 1$. Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "6\\pi" },
    explanation:
      "The map takes the unit disc one to one onto the ellipse, with |det J| = 6, so the area is ∬ 6 du dv over the unit disc = 6π.",
    hints: ["Check that (3u, 2v) lands on the ellipse when u² + v² ≤ 1.", "Area = ∬ |det J| du dv."],
    // The ellipse's area by the substitution x = 3 sin t in one variable: ∫ 2 × 2 cos t × 3 cos t dt.
    check: integral(`lambda t: 12 * ${MATH}.cos(t) ** 2`, `-${pi} / 2`, `${pi} / 2`),
  }),
  written({
    id: "chv-gauss-disc",
    concept: "mv.change-of-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mi-change",
    prompt: "What is $\\iint e^{-(x^2 + y^2)} \\, dA$ over the unit disc? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\pi(1-e^{-1})" },
    explanation: "∫₀^2π ∫₀¹ e^(−r²) r dr dθ = 2π [−½ e^(−r²)]₀¹ = π(1 − e⁻¹).",
    hints: [
      "In polar coordinates the integrand is e^(−r²), with dA = r dr dθ.",
      "The antiderivative of r e^(−r²) is −½ e^(−r²).",
    ],
    check: integral(`lambda r: 2 * ${pi} * r * ${exp}(-r * r)`, 0, 1),
  }),
  written({
    id: "chv-diamond",
    concept: "mv.change-of-variables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "mi-change",
    prompt:
      "$D$ is the image of the unit square under $(u, v) \\mapsto (u + v,\\ u - v)$. What is $\\iint_D (x + y) \\, dA$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "x + y = 2u and |det J| = |(1)(−1) − (1)(1)| = 2, so the integral is ∫₀¹ ∫₀¹ 2u × 2 du dv = 4 × ½ = 2.",
    hints: ["Write x + y in u and v.", "The Jacobian has rows (1, 1) and (1, −1)."],
    // D is the square with corners (0, 0), (1, 1), (2, 0) and (1, −1), integrated directly in x and y.
    check: mvpy(
      "iint(lambda x, y: x + y, 0, 1, lambda x: -x, lambda x: x) + iint(lambda x, y: x + y, 1, 2, lambda x: x - 2, lambda x: 2 - x)",
    ),
  }),
  written({
    id: "mi-polar-prove",
    concept: "mv.change-of-variables",
    mode: "reasoning",
    difficulty: 1,
    slot: "mi-prove",
    ...proof(
      "Given that $\\iint_{\\mathbb{R}^2} e^{-(u^2 + v^2)} \\, du \\, dv = \\pi$, prove that $\\iint_{\\mathbb{R}^2} e^{-(x^2 + 4y^2)} \\, dx \\, dy = \\frac{\\pi}{2}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Chooses a change of variables that turns x² + 4y² into u² + v², such as x = u, y = v/2, or splits the integral into a product of two Gaussian integrals.",
            concepts: ["mv.change-of-variables"],
          },
          {
            criterion: "justified",
            guide:
              "Checks the map is one to one from ℝ² onto ℝ² and computes |det J| = ½ for (u, v) ↦ (u, v/2), using it in the right place: dx dy = ½ du dv.",
            concepts: ["mv.change-of-variables", "la.determinant"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes the integral is ½ × π = π/2.",
            concepts: ["mv.gaussian-integral"],
          },
        ],
        solution: [
          "Let $T(u, v) = (u, v/2)$. It maps $\\mathbb{R}^2$ one to one onto $\\mathbb{R}^2$, with inverse $(x, y) \\mapsto (x, 2y)$.",
          "Its Jacobian has rows $(1, 0)$ and $(0, \\tfrac12)$, so $|\\det J_T| = \\tfrac12$.",
          "Under $T$, $x^2 + 4y^2 = u^2 + 4(v/2)^2 = u^2 + v^2$.",
          "By the change of variables formula, $\\iint e^{-(x^2 + 4y^2)} \\, dx\\, dy = \\iint e^{-(u^2 + v^2)} \\cdot \\tfrac12 \\, du\\, dv = \\tfrac12 \\pi = \\tfrac{\\pi}{2}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Put x = u and y = v/2, a one to one map of ℝ² onto itself.",
              "Its Jacobian has rows (1, 0) and (0, ½), so |det J| = ½.",
              "x² + 4y² = u² + v², so the integral is ∬ e^(−(u² + v²)) × ½ du dv.",
              "That is ½ × π = π/2.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the Jacobian of the inverse",
            answer: [
              "Put u = x and v = 2y, so x² + 4y² = u² + v².",
              "The Jacobian of (x, y) ↦ (u, v) has rows (1, 0) and (0, 2), so dx dy = 2 du dv.",
              "So the integral is 2 × π = 2π.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the Jacobian left out",
            answer: [
              "With u = x and v = 2y, x² + 4y² = u² + v².",
              "So the integral is ∬ e^(−(u² + v²)) du dv = π.",
              "Hence it is π/2.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "as a product",
            answer: [
              "e^(−(x² + 4y²)) = e^(−x²) e^(−4y²), a product of a function of x and a function of y, so the integral is ∫ e^(−x²) dx × ∫ e^(−4y²) dy.",
              "From the given integral and the product rule for integrals, (∫ e^(−x²) dx)² = π, so ∫ e^(−x²) dx = √π, as it is positive.",
              "Substituting y = t/2, dy = dt/2, gives ∫ e^(−4y²) dy = ½ ∫ e^(−t²) dt = √π/2.",
              "So the integral is √π × √π/2 = π/2.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Which substitution turns 4y² into v²?",
          "Work out |det J| for the map from (u, v) to (x, y), not the other way.",
        ],
      },
    ),
  }),

  // The Gaussian integral.
  written({
    id: "gau-line",
    concept: "mv.gaussian-integral",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mi-gaussian",
    prompt: "What is $\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\sqrt{\\pi}" },
    wrong: ["\\pi", "1", "\\frac{\\sqrt{\\pi}}{2}"],
    explanation: "Its square is ∬ e^(−(x² + y²)) dA = π, worked out in polar coordinates, so it is √π.",
    hints: ["Square it and work in polar coordinates.", "The square is π."],
    check: integral(`lambda x: ${exp}(-x * x)`, -12, 12),
  }),
  written({
    id: "gau-plane",
    concept: "mv.gaussian-integral",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mi-gaussian",
    prompt: "What is $\\iint_{\\mathbb{R}^2} e^{-(x^2 + y^2)} \\, dA$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\pi" },
    wrong: ["\\sqrt{\\pi}", "2\\pi", "1"],
    explanation: "∫₀^2π ∫₀^∞ e^(−r²) r dr dθ = 2π × ½ = π.",
    hints: ["Use polar coordinates.", "∫₀^∞ r e^(−r²) dr = ½."],
    check: integral(`lambda r: 2 * ${pi} * r * ${exp}(-r * r)`, 0, 12),
  }),
  written({
    id: "gau-half-variance",
    concept: "mv.gaussian-integral",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mi-gaussian",
    prompt: "What is $\\int_{-\\infty}^{\\infty} e^{-x^2/2} \\, dx$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\sqrt{2\\pi}" },
    wrong: ["\\sqrt{\\pi}", "2\\pi", "\\sqrt{2}"],
    explanation: "Substitute x = √2 u, dx = √2 du: √2 × √π = √(2π). It is σ√(2π) with σ = 1.",
    hints: ["Substitute x = √2 u.", "Then the integral is √2 times ∫ e^(−u²) du."],
    check: integral(`lambda x: ${exp}(-x * x / 2)`, -14, 14),
  }),
  written({
    id: "gau-constant",
    concept: "mv.gaussian-integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mi-gaussian",
    prompt:
      "The density of the standard normal distribution is $c\\, e^{-x^2/2}$, with $c$ chosen so its integral over the line is 1. What is $c$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{\\sqrt{2\\pi}}" },
    wrong: ["\\frac{1}{2\\pi}", "\\sqrt{2\\pi}", "\\frac{1}{\\sqrt{\\pi}}"],
    explanation: "∫ e^(−x²/2) dx = √(2π), so c = 1/√(2π).",
    hints: ["What is ∫ e^(−x²/2) dx?", "c is one over it."],
    check: `1 / ${integral(`lambda x: ${exp}(-x * x / 2)`, -14, 14)}`,
  }),
  written({
    id: "gau-space",
    concept: "mv.gaussian-integral",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mi-gaussian",
    prompt: "What is $\\iiint_{\\mathbb{R}^3} e^{-(x^2 + y^2 + z^2)} \\, dV$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\pi^{\\frac{3}{2}}" },
    wrong: ["\\pi^3", "3\\pi", "\\pi"],
    explanation: "The integrand is e^(−x²) e^(−y²) e^(−z²), so the integral is (√π)³ = π^(3/2).",
    hints: ["The integrand is a product of three one-variable Gaussians.", "Each gives √π."],
    check: `${integral(`lambda x: ${exp}(-x * x)`, -12, 12)} ** 3`,
  }),
  written({
    id: "gau-narrow",
    concept: "mv.gaussian-integral",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "mi-gaussian",
    prompt: "What is $\\int_{-\\infty}^{\\infty} e^{-4x^2} \\, dx$? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{\\sqrt{\\pi}}{2}" },
    explanation: "Substitute u = 2x, dx = du/2: ½ ∫ e^(−u²) du = √π/2.",
    hints: ["Substitute u = 2x.", "dx = du/2."],
    check: integral(`lambda x: ${exp}(-4 * x * x)`, -8, 8),
  }),
  written({
    id: "gau-moment",
    concept: "mv.gaussian-integral",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mi-gaussian",
    prompt: "What is $\\int_{-\\infty}^{\\infty} x^2 e^{-x^2/2} \\, dx$? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\sqrt{2\\pi}" },
    explanation:
      "By parts with u = x and dv = x e^(−x²/2) dx, so v = −e^(−x²/2): the bracket [−x e^(−x²/2)] vanishes at both ends, leaving ∫ e^(−x²/2) dx = √(2π). So the standard normal has variance 1.",
    hints: ["Integrate by parts with u = x.", "x e^(−x²/2) has antiderivative −e^(−x²/2)."],
    check: integral(`lambda x: x * x * ${exp}(-x * x / 2)`, -14, 14),
  }),
  written({
    id: "gau-ninth",
    concept: "mv.gaussian-integral",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mi-gaussian",
    prompt: "What is $\\int_0^{\\infty} e^{-9x^2} \\, dx$? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{\\sqrt{\\pi}}{6}" },
    explanation: "Over the whole line, u = 3x gives √π/3. The integrand is even, so the half line carries half: √π/6.",
    hints: ["Substitute u = 3x.", "Then halve, as the integrand is even."],
    check: integral(`lambda x: ${exp}(-9 * x * x)`, 0, 6),
  }),
  written({
    id: "gau-complete-square",
    concept: "mv.gaussian-integral",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "mi-gaussian",
    prompt: "What is $\\int_{-\\infty}^{\\infty} e^{-x^2 + 2x} \\, dx$? Give it exactly.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "e\\sqrt{\\pi}" },
    explanation:
      "Complete the square: −x² + 2x = 1 − (x − 1)². So the integral is e¹ ∫ e^(−(x − 1)²) dx = e√π, since a shift does not change an integral over the whole line.",
    hints: ["Complete the square in the exponent.", "−x² + 2x = 1 − (x − 1)²."],
    check: integral(`lambda x: ${exp}(-x * x + 2 * x)`, -11, 13),
  }),
  written({
    id: "gau-write",
    concept: "mv.gaussian-integral",
    mode: "reasoning",
    difficulty: 1,
    slot: "mi-gaussian",
    prompt:
      "Define `gaussian(L, n)`, the midpoint rule with $n$ equal strips for $\\int_{-L}^{L} e^{-x^2} dx$. Its square should be close to $\\pi$. Print `round(gaussian(6, 1200) ** 2, 9)`.",
    question: {
      kind: "code",
      fileName: "gaussian.py",
      starterCode: `import math


def gaussian(L, n):
    return 0.0
`,
      tests: `import math


def test_it_is_close_to_root_pi():
    expect_close(gaussian(6, 1200), math.sqrt(math.pi), tol=1e-12)


def test_a_short_range_falls_short():
    expect_close(gaussian(1, 1000), 1.4936482656, tol=1e-6)


def test_program():
    expect_equal(output(), "3.141592654\\n")
`,
    },
    solution: `import math


def gaussian(L, n):
    h = 2 * L / n
    return h * sum(math.exp(-(-L + (k + 0.5) * h) ** 2) for k in range(n))


print(round(gaussian(6, 1200) ** 2, 9))
`,
    hints: [
      "The strips have width h = 2L/n, and strip k has its middle at −L + (k + ½)h.",
      "Add e^(−x²) at every middle and multiply by h.",
    ],
  }),
];
