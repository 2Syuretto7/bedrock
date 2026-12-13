import "server-only";
import { proof } from "@/content/make";
import { mvpy } from "@/content/multivariable";
import { written } from "@/engine/learn/items";

/** A Python search round a circle of radius r, for checking the largest or smallest value of f on it. */
const onCircle = (f: string, r: string, best: "max" | "min") =>
  mvpy(
    `round(${best}((${f})(${r} * math.cos(2 * math.pi * k / 200000), ${r} * math.sin(2 * math.pi * k / 200000)) for k in range(200000)), 6)`,
  );

/** The questions written for Lagrange multipliers, the problems they solve, and what the multiplier means. */
export const questions = [
  // Lagrange's condition.
  written({
    id: "lx-parallel",
    concept: "mv.lagrange",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-lagrange",
    prompt:
      "At a constrained maximum of $f$ on $g = c$, $\\nabla g = (2, 4)$ and $\\nabla f = (3, 6)$. What is the multiplier $\\lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["0.5", "3", "2"],
    explanation: "∇f = λ∇g: (3, 6) = 1.5 × (2, 4).",
    hints: ["∇f = λ∇g.", "Divide an entry of ∇f by the same entry of ∇g."],
    check: "3 / 2",
  }),
  written({
    id: "lx-unknowns",
    concept: "mv.lagrange",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-lagrange",
    prompt:
      "Lagrange's method for $f(x, y, z)$ with one constraint $g(x, y, z) = c$ solves equations in how many unknowns?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "5", "6"],
    explanation: "x, y, z and λ: four unknowns, with three equations from ∇f = λ∇g and one from g = c.",
    hints: ["The multiplier is an unknown too.", "∇f = λ∇g gives one equation for each variable."],
    check: "len(['x', 'y', 'z', 'lambda'])",
  }),
  written({
    id: "lx-sum-circle",
    concept: "mv.lagrange",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "lm-lagrange",
    prompt: "What is the largest value of $x + y$ on the circle $x^2 + y^2 = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "1.4142"],
    explanation: "(1, 1) = λ(2x, 2y) gives x = y, so 2x² = 2 and x = ±1. At (1, 1), x + y = 2; at (−1, −1), −2.",
    hints: ["∇(x + y) = (1, 1) must be λ(2x, 2y).", "So x = y. Put that into the constraint."],
    check: onCircle("lambda x, y: x + y", "math.sqrt(2)", "max"),
  }),
  written({
    id: "lx-angle",
    concept: "mv.lagrange",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lm-lagrange",
    prompt:
      "At a constrained maximum of $f$ on a curve $g = c$, with $\\nabla g \\ne 0$, what angle in degrees does $\\nabla f$ make with the curve's tangent?",
    question: { kind: "number" },
    key: { kind: "number", value: 90 },
    wrong: ["0", "45", "180"],
    explanation: "∇f = λ∇g, and ∇g is at right angles to the curve, so ∇f is too: the rate of f along the curve is 0.",
    hints: ["Which way does ∇g point relative to its level curve?", "∇f is a multiple of ∇g."],
    check: "180 // 2",
  }),
  written({
    id: "lx-budget",
    concept: "mv.lagrange",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "lm-lagrange",
    prompt: "What is the largest value of $xy$ subject to $x + 2y = 8$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["16", "4", "6"],
    explanation: "(y, x) = λ(1, 2) gives y = λ and x = 2λ; then 4λ = 8, so λ = 2, the point is (4, 2), and xy = 8.",
    hints: ["∇(xy) = (y, x) must be λ(1, 2).", "Write x and y in terms of λ and use the constraint."],
    check: "max(x * (8 - x) / 2 for x in [k / 1000 for k in range(8001)])",
  }),
  written({
    id: "lx-square-times",
    concept: "mv.lagrange",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "lm-lagrange",
    prompt: "What is the largest value of $x^2 y$ on the circle $x^2 + y^2 = 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "(2xy, x²) = λ(2x, 2y). If x ≠ 0, the first gives y = λ, and the second x² = 2λy = 2y². Then 3y² = 3, so y = ±1 and x² = 2; x²y is 2 at y = 1 and −2 at y = −1. Where x = 0, x²y = 0. The largest is 2.",
    hints: ["Divide the first equation by x, treating x = 0 apart.", "You should find x² = 2y²."],
    check: onCircle("lambda x, y: x * x * y", "math.sqrt(3)", "max"),
  }),
  written({
    id: "lx-multiplier",
    concept: "mv.lagrange",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "lm-lagrange",
    prompt: "Maximise $2x + y$ on the circle $x^2 + y^2 = 5$. What is the multiplier $\\lambda$ at the maximum?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "(2, 1) = λ(2x, 2y) gives x = 1/λ and y = 1/(2λ). Then 5/(4λ²) = 5, so λ = ±1/2. The maximum is at λ = 1/2, the point (2, 1), where 2x + y = 5.",
    hints: ["Write x and y in terms of λ.", "Which sign of λ gives the larger value?"],
    check: mvpy("math.sqrt(2 ** 2 + 1 ** 2) / (2 * math.sqrt(5))"),
  }),
  written({
    id: "lx-product-min",
    concept: "mv.lagrange",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "lm-lagrange",
    prompt: "What is the smallest value of $xy$ on the circle $x^2 + y^2 = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "(y, x) = λ(2x, 2y) gives y = 2λx and x = 2λy, so x² = y². With x² + y² = 2 the candidates are (±1, ±1): xy is 1 where the signs agree and −1 where they differ.",
    hints: ["Show x² = y² from the two equations.", "List the four candidates and compare."],
    check: onCircle("lambda x, y: x * y", "math.sqrt(2)", "min"),
  }),
  written({
    id: "lx-sphere",
    concept: "mv.lagrange",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-lagrange",
    prompt: "What is the largest value of $x + y + z$ on the sphere $x^2 + y^2 + z^2 = 12$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "(1, 1, 1) = λ(2x, 2y, 2z) gives x = y = z, so 3x² = 12 and x = ±2. At (2, 2, 2) the sum is 6, the largest.",
    hints: ["∇f = λ∇g forces x = y = z.", "Put x = y = z into the constraint."],
    check: "(3 * 12) ** 0.5",
  }),
  written({
    id: "lx-sphere-write",
    concept: "mv.lagrange",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-lagrange",
    prompt:
      "On the sphere $\\|x\\| = r$, Lagrange's condition for the largest value of $c \\cdot x$, with $c \\ne 0$, is $c = 2\\lambda x$. Define `best_on_sphere(c, r)` to return the maximiser as a list and the multiplier, as a pair `(point, lam)`. Print `best_on_sphere([3, 4], 1)`.",
    question: {
      kind: "code",
      fileName: "sphere.py",
      starterCode: `def best_on_sphere(c, r):
    return [0] * len(c), 0
`,
      tests: `import math


def test_the_point_is_on_the_sphere_and_parallel_to_c():
    point, lam = best_on_sphere([1, 2, 2], 6)
    expect_close(point[0], 2, tol=1e-12)
    expect_close(point[1], 4, tol=1e-12)
    expect_close(point[2], 4, tol=1e-12)


def test_the_multiplier():
    point, lam = best_on_sphere([1, 2, 2], 6)
    expect_close(lam, 0.25, tol=1e-12)
    for ci, xi in zip([1, 2, 2], point):
        expect_close(ci, 2 * lam * xi, tol=1e-12)


def test_it_is_the_largest_not_the_smallest():
    point, lam = best_on_sphere([0, -5], 2)
    expect_close(point[1], -2, tol=1e-12)
    expect_equal(lam > 0, True)


def test_program():
    expect_equal(output(), "([0.6, 0.8], 2.5)\\n")
`,
    },
    solution: `import math


def best_on_sphere(c, r):
    size = math.sqrt(sum(v * v for v in c))
    point = [r * v / size for v in c]
    lam = size / (2 * r)
    return point, lam


print(best_on_sphere([3, 4], 1))
`,
    hints: ["c = 2λx says x points along c. Scale c to length r.", "Then ‖c‖ = 2λr gives λ; the maximum has λ > 0."],
  }),

  // Three problems solved.
  written({
    id: "cx-uniform",
    concept: "mv.constrained-examples",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-examples",
    prompt: "Of all probability vectors over 4 outcomes, which has the greatest entropy? Give its first entry.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["1", "0.5", "0"],
    explanation: "−ln pᵢ − 1 = λ for every i forces every pᵢ to be equal: 1/4 = 0.25 each.",
    hints: ["Lagrange's condition gives the same equation for every pᵢ.", "The entries add up to 1."],
    check: "1 / 4",
  }),
  written({
    id: "cx-entropy-bits",
    concept: "mv.constrained-examples",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lm-examples",
    prompt:
      "Measured with logarithms to base 2 instead of $\\ln$, what is the greatest entropy of a probability vector over 8 outcomes?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["8", "1", "2.0794"],
    explanation:
      "The uniform vector is best, with entropy log₂ 8 = 3. In natural logarithms it would be ln 8 ≈ 2.0794.",
    hints: ["Which vector has the greatest entropy?", "−Σ (1/8) log₂(1/8) = log₂ 8."],
    check: "-sum(1 / 8 * __import__('math').log2(1 / 8) for _ in range(8))",
  }),
  written({
    id: "cx-line",
    concept: "mv.constrained-examples",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "lm-examples",
    prompt: "Which point of the line $x + y = 4$ is nearest the origin? Give its first coordinate.",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "1", "2.8284"],
    explanation: "The nearest point is (b/‖a‖²)a = (4/2)(1, 1) = (2, 2).",
    hints: ["The nearest point lies along the normal a = (1, 1).", "x = (b/‖a‖²) a."],
    check: "4 / (1 ** 2 + 1 ** 2) * 1",
  }),
  written({
    id: "cx-plane-distance",
    concept: "mv.constrained-examples",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lm-examples",
    prompt: "How far is the origin from the plane $x + 2y + 2z = 9$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["9", "1", "4.5"],
    explanation: "The distance is |b|/‖a‖ = 9/‖(1, 2, 2)‖ = 9/3 = 3.",
    hints: ["The distance is |b − aᵀp|/‖a‖, here with p = 0.", "‖(1, 2, 2)‖ = 3."],
    check: "9 / (1 + 4 + 4) ** 0.5",
  }),
  written({
    id: "cx-variance",
    concept: "mv.constrained-examples",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "lm-examples",
    prompt:
      "What is the largest value of $u^{\\mathsf T}\\Sigma u$ over unit vectors $u$, for $\\Sigma = \\operatorname{diag}(5, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["2", "7", "25"],
    explanation:
      "Lagrange's condition makes u an eigenvector, where uᵀΣu is its eigenvalue. The largest eigenvalue is 5.",
    hints: ["Σu = λu at the best u.", "The value there is λ."],
    check: mvpy("max(eig2([[5, 0], [0, 2]]))"),
  }),
  written({
    id: "cx-plane-point",
    concept: "mv.constrained-examples",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "lm-examples",
    prompt: "What is the squared distance from $(1, 2, 0)$ to the plane $x + y + z = 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The nearest point is p + ((b − aᵀp)/‖a‖²)a = (1, 2, 0) + (3/3)(1, 1, 1) = (2, 3, 1), and the squared distance is ‖(1, 1, 1)‖² = 3, which is (b − aᵀp)²/‖a‖² = 9/3.",
    hints: ["Move from p along the normal a = (1, 1, 1).", "aᵀp = 3, so b − aᵀp = 3."],
    check: "(6 - (1 + 2 + 0)) ** 2 / 3",
  }),
  written({
    id: "cx-variance-tilted",
    concept: "mv.constrained-examples",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "lm-examples",
    prompt:
      "Data has covariance matrix $\\Sigma = \\begin{pmatrix} 3 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is the greatest variance $u^{\\mathsf T}\\Sigma u$ along a unit vector $u$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The best u is an eigenvector of the largest eigenvalue. Σ's eigenvalues are 3 ± 1; along (1, 1)/√2 the variance is 4.",
    hints: ["At the best u, Σu = λu and the variance is λ.", "For rows (a, b) and (b, a) the eigenvalues are a ± b."],
    check: mvpy("max(eig2([[3, 1], [1, 3]]))"),
  }),
  written({
    id: "cx-exponential",
    concept: "mv.constrained-examples",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "lm-examples",
    prompt:
      "The distribution of greatest entropy on the values 0, 1, 2 with a fixed average has $p_k$ proportional to $e^{-\\beta k}$. With $e^{-\\beta} = \\tfrac12$, what is $p_0$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{7}" },
    explanation: "The weights are 1, 1/2 and 1/4, which add up to 7/4. So p₀ = 1 ÷ 7/4 = 4/7.",
    hints: ["Work out e^(−βk) for k = 0, 1, 2.", "Divide by their sum so the chances add up to 1."],
    check: "str((lambda F: F(1) / (F(1) + F(1, 2) + F(1, 4)))(__import__('fractions').Fraction))",
  }),
  written({
    id: "cx-least-norm",
    concept: "mv.constrained-examples",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-examples",
    prompt: "What is the smallest value of $x^2 + y^2$ subject to $x + 3y = 10$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "(2x, 2y) = λ(1, 3) gives y = 3x, so 10x = 10: the point (1, 3), where x² + y² = 10. This is b²/‖a‖² = 100/10.",
    hints: ["The nearest point to the origin lies along the normal (1, 3).", "Put y = 3x into the constraint."],
    check: "10 ** 2 / (1 + 9)",
  }),

  // What the multiplier measures.
  written({
    id: "mm-change",
    concept: "mv.multiplier-meaning",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "lm-meaning",
    prompt: "At the best point, $\\lambda = 3$. If $c$ rises by 0.1, about how much does the best value rise?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["3", "0.03", "30"],
    explanation: "V′(c) = λ, so V changes by about λΔc = 3 × 0.1 = 0.3.",
    hints: ["The multiplier is the rate V′(c).", "Multiply by the change in c."],
    check: "3 * 0.1",
  }),
  written({
    id: "mm-product",
    concept: "mv.multiplier-meaning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lm-meaning",
    prompt: "The best $xy$ subject to $x + y = c$ is $V(c) = c^2/4$. What is the multiplier at $c = 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["9", "6", "1.5"],
    explanation: "λ = V′(c) = c/2 = 3. Directly: (y, x) = λ(1, 1) at (3, 3) gives λ = 3.",
    hints: ["λ = V′(c).", "Differentiate c²/4."],
    check: mvpy("d(lambda c: c ** 2 / 4, [6], 0)"),
  }),
  written({
    id: "mm-negative",
    concept: "mv.multiplier-meaning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "lm-meaning",
    prompt:
      "At a constrained maximum, $\\lambda = -2$. If $c$ rises by 0.5, about how much does the best value change?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-4", "-0.25"],
    explanation: "V changes by about λΔc = −2 × 0.5 = −1: loosening this constraint costs.",
    hints: ["V(c + Δc) ≈ V(c) + λΔc.", "Mind the sign of λ."],
    check: "-2 * 0.5",
  }),
  written({
    id: "mm-eigenvalue",
    concept: "mv.multiplier-meaning",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lm-meaning",
    prompt:
      "Maximise $u^{\\mathsf T}\\Sigma u$ subject to $u^{\\mathsf T}u = 1$, with $\\Sigma = \\operatorname{diag}(7, 3)$. What is the multiplier at the maximum?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["3", "10", "1"],
    explanation: "Σu = λu at the best u, and the best value uᵀΣu is λ itself: the largest eigenvalue, 7.",
    hints: ["Lagrange's condition is Σu = λu.", "Which eigenvalue gives the maximum?"],
    check: mvpy("max(eig2([[7, 0], [0, 3]]))"),
  }),
  written({
    id: "mm-units",
    concept: "mv.multiplier-meaning",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lm-meaning",
    prompt:
      "A best profit in rupees has multiplier $\\lambda = 40$ rupees per kilogram for its constraint on kilograms of stock. About how many more rupees do 2.5 more kilograms bring?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["40", "16", "42.5"],
    explanation: "λΔc = 40 rupees per kilogram × 2.5 kilograms = 100 rupees.",
    hints: ["λ is a price per unit of c.", "Multiply by the change in c."],
    check: "40 * 2.5",
  }),
  written({
    id: "mm-circle",
    concept: "mv.multiplier-meaning",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "lm-meaning",
    prompt: "Maximise $x + y$ subject to $x^2 + y^2 = c$. What is the multiplier at the maximum when $c = 8$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "(1, 1) = λ(2x, 2y) gives x = y = 1/(2λ), and 2/(4λ²) = 8 gives λ = 1/4. As a check, V(c) = √(2c), and V′(8) = 1/√16 = 1/4.",
    hints: ["Write x and y in terms of λ, then use the constraint.", "Or find V(c) and differentiate it."],
    check: mvpy("d(lambda c: math.sqrt(2 * c), [8], 0)"),
  }),
  written({
    id: "mm-estimate",
    concept: "mv.multiplier-meaning",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "lm-meaning",
    prompt:
      "With $x + y = 10$, the best $xy$ is 25, with $\\lambda = 5$. Use the multiplier to estimate the best $xy$ with $x + y = 10.4$.",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    explanation: "V(10.4) ≈ V(10) + λ × 0.4 = 25 + 2 = 27. The exact value, 10.4²/4 = 27.04, is close.",
    hints: ["V(c + Δc) ≈ V(c) + λΔc.", "Here Δc = 0.4."],
    check: "25 + 5 * 0.4",
  }),
  written({
    id: "mm-least-norm",
    concept: "mv.multiplier-meaning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "lm-meaning",
    prompt: "Minimise $x^2 + y^2$ subject to $x + y = c$. What is the multiplier when $c = 4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "(2x, 2y) = λ(1, 1) gives x = y = λ/2, and x + y = λ = c, so λ = 4. Indeed V(c) = c²/2 and V′(4) = 4.",
    hints: ["Solve 2x = λ and 2y = λ with the constraint.", "Check against V(c) = c²/2."],
    check: mvpy("d(lambda c: c ** 2 / 2, [4], 0)"),
  }),
  written({
    id: "mm-three",
    concept: "mv.multiplier-meaning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "lm-meaning",
    prompt: "Maximise $xyz$ subject to $x + y + z = c$, with $x, y, z > 0$. What is the multiplier when $c = 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "(yz, xz, xy) = λ(1, 1, 1) forces x = y = z = c/3 = 2, so λ = yz = 4. As a check, V(c) = (c/3)³ and V′(6) = (6/3)² = 4.",
    hints: ["yz = xz = xy forces x = y = z.", "λ is any one of the products, such as yz."],
    check: mvpy("d(lambda c: (c / 3) ** 3, [6], 0)"),
  }),
  written({
    id: "mm-write",
    concept: "mv.multiplier-meaning",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-meaning",
    prompt:
      "Define `best_product(c)`, the largest $xy$ with $x + y = c$, and `rate(c, h=1e-4)`, the central difference $(V(c + h) - V(c - h))/2h$ of `best_product` at `c`. Print `round(rate(10), 6)`, which should match the multiplier at $c = 10$.",
    question: {
      kind: "code",
      fileName: "multiplier.py",
      starterCode: `def best_product(c):
    return 0


def rate(c, h=1e-4):
    return 0
`,
      tests: `def test_the_best_value():
    expect_close(best_product(4), 4, tol=1e-12)
    expect_close(best_product(10), 25, tol=1e-12)


def test_the_rate_is_the_multiplier():
    expect_close(rate(6), 3, tol=1e-6)
    expect_close(rate(1), 0.5, tol=1e-6)


def test_program():
    expect_equal(output(), "5.0\\n")
`,
    },
    solution: `def best_product(c):
    return (c / 2) * (c / 2)


def rate(c, h=1e-4):
    return (best_product(c + h) - best_product(c - h)) / (2 * h)


print(round(rate(10), 6))
`,
    hints: ["Lagrange's condition gives x = y = c/2.", "The rate should come out as c/2, the multiplier."],
  }),

  // Prove it.
  written({
    id: "lx-nearest-prove",
    concept: "mv.constrained-examples",
    mode: "reasoning",
    difficulty: 1,
    slot: "lm-prove",
    ...proof(
      "Let $a \\ne 0$ in $\\mathbb{R}^n$ and let $b$ be a real number. Prove that if a point $x^*$ of the hyperplane $a^{\\mathsf T}x = b$ minimises $\\|x\\|^2$ on it, then $x^* = \\frac{b}{\\|a\\|^2}\\,a$, and that the least value of $\\|x\\|^2$ is $\\frac{b^2}{\\|a\\|^2}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Applies Lagrange's condition with f(x) = ‖x‖² and g(x) = aᵀx, noting ∇g = a ≠ 0 so the theorem applies.",
            concepts: ["mv.lagrange"],
          },
          {
            criterion: "justified",
            guide:
              "From 2x* = λa, writes x* = (λ/2)a, puts it into the constraint to get (λ/2)‖a‖² = b, and solves for λ, using ‖a‖ ≠ 0.",
            concepts: ["mv.constrained-examples", "mv.matrix-identities"],
          },
          {
            criterion: "conclusion",
            guide: "Gives x* = (b/‖a‖²)a and ‖x*‖² = b²‖a‖²/‖a‖⁴ = b²/‖a‖².",
            concepts: ["mv.constrained-examples"],
          },
        ],
        solution: [
          "Let $f(x) = \\|x\\|^2$ and $g(x) = a^{\\mathsf T}x$. Then $\\nabla f = 2x$ and $\\nabla g = a$, which is never 0.",
          "So Lagrange's condition holds at the minimiser: $2x^* = \\lambda a$ for some $\\lambda$, that is $x^* = \\tfrac{\\lambda}{2} a$.",
          "Since $x^*$ is on the hyperplane, $b = a^{\\mathsf T}x^* = \\tfrac{\\lambda}{2}\\|a\\|^2$, and as $a \\ne 0$, $\\tfrac{\\lambda}{2} = \\frac{b}{\\|a\\|^2}$.",
          "Hence $x^* = \\frac{b}{\\|a\\|^2}a$, and $\\|x^*\\|^2 = \\frac{b^2}{\\|a\\|^4}\\|a\\|^2 = \\frac{b^2}{\\|a\\|^2}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f(x) = ‖x‖² has ∇f = 2x; g(x) = aᵀx has ∇g = a ≠ 0, so Lagrange applies.",
              "At the minimiser, 2x* = λa, so x* = (λ/2)a.",
              "aᵀx* = b gives (λ/2)‖a‖² = b, so λ/2 = b/‖a‖² since a ≠ 0.",
              "So x* = (b/‖a‖²)a and ‖x*‖² = b²/‖a‖⁴ × ‖a‖² = b²/‖a‖².",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "gradient set to 0",
            answer: [
              "At a minimum the gradient of ‖x‖² is 0.",
              "So 2x* = 0 and x* = 0.",
              "So the least value is 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the form guessed",
            answer: [
              "The nearest point should point along a, so take x* = ta.",
              "Then aᵀx* = t‖a‖² = b, so t = b/‖a‖².",
              "So x* = (b/‖a‖²)a, with ‖x*‖² = b²/‖a‖².",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, conclusion: 2 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the Lagrangian",
            answer: [
              "Let L(x, λ) = ‖x‖² − λ(aᵀx − b); ∇g = a ≠ 0, so the minimiser is a critical point of L.",
              "∂L/∂x = 2x − λa = 0 gives x = (λ/2)a.",
              "∂L/∂λ = 0 is the constraint: (λ/2)aᵀa = b, so λ = 2b/‖a‖², as aᵀa = ‖a‖² > 0.",
              "So x* = (b/‖a‖²)a, and ‖x*‖² = (b/‖a‖²)²‖a‖² = b²/‖a‖².",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
        ],
        hints: [
          "Use Lagrange's condition with f = ‖x‖² and g = aᵀx.",
          "Put x* = (λ/2)a into the constraint to find λ.",
        ],
      },
    ),
  }),
];
