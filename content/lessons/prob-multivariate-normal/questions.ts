import "server-only";
import { proof } from "@/content/make";
import { gaussPy, givenPy, probpy, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for the multivariate normal, and its marginals and conditionals. */
export const questions = [
  // The multivariate normal.
  written({
    id: "mvn-var-sum",
    concept: "prob.multivariate-normal",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mn-normal",
    prompt:
      "$(X_1, X_2)$ is bivariate normal with covariance matrix $\\Sigma = \\begin{pmatrix} 4 & 1 \\\\ 1 & 9 \\end{pmatrix}$. What is the variance of $X_1 + X_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["13", "14", "11"],
    explanation: "With a = (1, 1), aᵀΣa = 4 + 9 + 2 × 1 = 15: both variances, and the covariance twice.",
    hints: ["Var(aᵀX) = aᵀΣa.", "The off-diagonal entry counts twice."],
    check: probpy("dot([1, 1], mv(M([[4, 1], [1, 9]]), [1, 1]))"),
  }),
  written({
    id: "mvn-corr",
    concept: "prob.multivariate-normal",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mn-normal",
    prompt:
      "$(X_1, X_2) \\sim N(\\mu, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 4 & 3 \\\\ 3 & 9 \\end{pmatrix}$. What is the correlation of $X_1$ and $X_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["3", "0.0833", "0.75"],
    explanation: "The standard deviations are √4 = 2 and √9 = 3, so ρ = 3/(2 × 3) = 0.5.",
    hints: ["The diagonal holds the variances.", "Divide the covariance by both standard deviations."],
    check: probpy("(lambda S: S[0][1] / math.sqrt(S[0][0] * S[1][1]))(M([[4, 3], [3, 9]]))"),
  }),
  written({
    id: "mvn-linear",
    concept: "prob.multivariate-normal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mn-normal",
    prompt:
      "$X = (X_1, X_2)$ is multivariate normal with $\\Sigma = \\begin{pmatrix} 2 & 1 \\\\ 1 & 3 \\end{pmatrix}$. What is the variance of $2X_1 - X_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["11", "15", "3"],
    explanation:
      "With a = (2, −1), aᵀΣa = 4 × 2 + 1 × 3 + 2 × 2 × (−1) × 1 = 8 + 3 − 4 = 7. The covariance term is negative because the coefficients have opposite signs.",
    hints: ["Use a = (2, −1) in aᵀΣa.", "The coefficients are squared on the diagonal."],
    check: probpy("dot([2, -1], mv(M([[2, 1], [1, 3]]), [2, -1]))"),
  }),
  written({
    id: "mvn-independent",
    concept: "prob.multivariate-normal",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mn-normal",
    prompt:
      "$X$ and $Y$ are jointly normal with means 0 and $\\operatorname{Cov}(X, Y) = 0$. What is $P(X > 0 \\text{ and } Y > 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "0.75", "0"],
    explanation:
      "Jointly normal and uncorrelated means independent, so the chance is P(X > 0) × P(Y > 0) = 1/2 × 1/2 = 1/4.",
    hints: ["What does zero covariance give for jointly normal variables?", "Each is above its mean with chance 1/2."],
    check: probpyr(
      "iint(lambda x, y: math.exp(-(x * x + y * y) / 2) / (2 * math.pi), 0, 8, lambda x: 0, lambda x: 8, 7)",
      6,
    ),
  }),
  written({
    id: "mvn-ellipse-chance",
    concept: "prob.multivariate-normal",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mn-normal",
    prompt:
      "$X$ is bivariate normal with mean $\\mu$ and covariance $\\Sigma$. What is the chance that $(X - \\mu)^\\top \\Sigma^{-1} (X - \\mu) \\le 1.5^2$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.675, tolerance: 0.0005 },
    wrong: ["0.866", "0.325", "0.895"],
    explanation:
      "The quadratic form is a sum of two squared independent standard normals, so the ellipse at k holds 1 − e^(−k²/2): here 1 − e^(−1.125) ≈ 0.675. A single normal within 1.5 standard deviations would give 0.866.",
    hints: ["In two dimensions the ellipse at k holds 1 − e^(−k²/2).", "Here k² = 2.25."],
    check: probpyr("romberg(lambda r: r * math.exp(-r * r / 2), 0, 1.5, 8)", 3),
  }),
  written({
    id: "mvn-density-peak",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "mn-normal",
    prompt:
      "$X$ and $Y$ are jointly normal, each with mean 0 and variance 1, with correlation $0.6$. What is their joint density at $(0, 0)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.199, tolerance: 0.0005 },
    explanation:
      "det Σ = 1 − 0.36 = 0.64, so √det Σ = 0.8, and at the mean the exponential is 1: the density is 1/(2π × 0.8) ≈ 0.199. Correlation squeezes the same mass into a narrower ellipse, so the peak is higher than 1/(2π) ≈ 0.159.",
    hints: ["At the mean the quadratic form is 0.", "The constant is 1/(2π√det Σ) in two dimensions."],
    check: probpyr(`${gaussPy("[[1, '3/5'], ['3/5', 1]]", "[0, 0]")}(0, 0)`, 3),
  }),
  written({
    id: "mvn-eigen-axes",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mn-normal",
    prompt:
      "$X \\sim N(0, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 5 & 4 \\\\ 4 & 5 \\end{pmatrix}$. How long is the longest half-axis of the ellipse $x^\\top \\Sigma^{-1} x = 1$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Σ has eigenvalues 9 and 1, with eigenvectors (1, 1) and (1, −1). The ellipse at k = 1 has half-axes √9 = 3 along (1, 1) and √1 = 1 along (1, −1).",
    hints: ["The half-axes are k√λ for the eigenvalues λ of Σ.", "Try the vectors (1, 1) and (1, −1)."],
    check: probpy("math.sqrt(max(eig2(M([[5, 4], [4, 5]]))))"),
  }),
  written({
    id: "mvn-choose-a",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mn-normal",
    prompt:
      "$(X_1, X_2)$ is bivariate normal with $\\operatorname{Var} X_1 = 5$, $\\operatorname{Var} X_2 = 1$ and $\\operatorname{Cov}(X_1, X_2) = -2$. For which $a$ is $X_1 + aX_2$ independent of $X_2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "(X₁ + aX₂, X₂) is a linear map of a normal pair, so it is jointly normal, and independence needs only Cov(X₁ + aX₂, X₂) = −2 + a = 0, so a = 2.",
    hints: [
      "The new pair is jointly normal, so zero covariance is enough.",
      "Cov(X₁ + aX₂, X₂) = Cov(X₁, X₂) + a Var X₂.",
    ],
    check: probpy("next(a for a in range(-10, 11) if dot([1, a], mv(M([[5, -2], [-2, 1]]), [0, 1])) == 0)"),
  }),
  written({
    id: "mvn-sum-chance",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mn-normal",
    prompt:
      "$X$ and $Y$ are jointly normal with means 1 and 2, variances 4 and 9, and $\\operatorname{Cov}(X, Y) = -2$. What is $P(X + Y > 6)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.159, tolerance: 0.0005 },
    explanation:
      "X + Y is normal, with mean 3 and variance 4 + 9 + 2 × (−2) = 9, so standard deviation 3. Then P(X + Y > 6) = 1 − Φ(1) ≈ 0.159.",
    hints: ["A sum of jointly normal variables is normal.", "Find its mean and variance, then standardise."],
    check: probpyr(
      "(lambda a, m, S: 1 - Phi((6 - dot(a, m)) / math.sqrt(dot(a, mv(S, a)))))([1, 1], [1, 2], M([[4, -2], [-2, 9]]))",
      3,
    ),
  }),
  written({
    id: "mvn-not-joint",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "mn-normal",
    prompt:
      "$X$ is standard normal, $S$ is $+1$ or $-1$ with chance $\\tfrac12$ each, independent of $X$, and $Y = SX$. What is $P(X + Y = 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "X + Y = (1 + S)X, which is 0 whenever S = −1, a chance of 1/2 (and X = 0 has chance 0). A normal variable takes no single value with positive chance, so X + Y is not normal, though X and Y each are: the pair is not jointly normal.",
    hints: ["Write X + Y as (1 + S)X.", "When is 1 + S zero?"],
    check: probpy("prob(lambda s: 1 + s == 0, [1, -1])"),
  }),
  written({
    id: "mvn-code",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mn-normal",
    prompt:
      "Define `combo_var(a, S)`, the variance of $a^\\top X$ for a covariance matrix `S` given as a list of rows, and `density2(x, mu, S)`, the density of $N(\\mu, \\Sigma)$ in two dimensions at the point `x`, using only `math`.",
    question: {
      kind: "code",
      fileName: "gaussian.py",
      starterCode: `import math


def combo_var(a, S):
    return 0


def density2(x, mu, S):
    return 0
`,
      tests: `import math


def test_combo_var():
    expect_close(combo_var([3, 1], [[1, 0.5], [0.5, 2]]), 14, 1e-12)
    expect_close(combo_var([1, -1, 2], [[2, 1, 0], [1, 3, 1], [0, 1, 1]]), 3, 1e-12)


def test_the_standard_density():
    expect_close(density2([0, 0], [0, 0], [[1, 0], [0, 1]]), 1 / (2 * math.pi), 1e-12)


def test_a_correlated_density():
    expect_close(density2([1, 0], [0, 0], [[2, 1], [1, 2]]), 0.06584073599896272, 1e-12)
    expect_close(density2([3, -1], [1, 1], [[4, -1], [-1, 2]]), 0.019183796591262344, 1e-12)
`,
    },
    solution: `import math


def combo_var(a, S):
    n = len(a)
    return sum(a[i] * S[i][j] * a[j] for i in range(n) for j in range(n))


def density2(x, mu, S):
    (a, b), (c, d) = S
    det = a * d - b * c
    u, v = x[0] - mu[0], x[1] - mu[1]
    q = (d * u * u - (b + c) * u * v + a * v * v) / det
    return math.exp(-q / 2) / (2 * math.pi * math.sqrt(det))
`,
    hints: [
      "aᵀSa is the sum of a_i S_ij a_j over every i and j.",
      "The inverse of a 2 × 2 matrix swaps the diagonal, negates the rest and divides by the determinant.",
    ],
  }),
  written({
    id: "mn-rotation-prove",
    concept: "prob.multivariate-normal",
    mode: "reasoning",
    difficulty: 1,
    slot: "mn-prove",
    ...proof(
      "$X$ and $Y$ are independent standard normals, $U = (X + Y)/\\sqrt2$ and $V = (X - Y)/\\sqrt2$. Prove that $U$ and $V$ are independent standard normals. You may use the theorems of this lesson.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Either writes (U, V) as a linear map B of the jointly normal pair (X, Y) and shows its covariance BBᵀ is I, or finds the joint density of (U, V) by a change of variables and shows it is a product of two standard normal densities.",
            concepts: ["prob.multivariate-normal", "prob.transformations"],
          },
          {
            criterion: "justified",
            guide:
              "On the first route: says (X, Y) is N(0, I), so jointly normal, that a linear map keeps it jointly normal, and that zero covariance gives independence only because the pair is jointly normal. On the second: uses x² + y² = u² + v² and a Jacobian determinant of absolute value 1.",
            concepts: ["prob.multivariate-normal", "prob.independence"],
          },
          {
            criterion: "definitions",
            guide:
              "Computes Var U = Var V = (1 + 1)/2 = 1 and Cov(U, V) = (Var X − Var Y)/2 = 0 correctly, or the density (1/2π)e^(−(u² + v²)/2), with bilinearity or the inverse map x = (u + v)/√2, y = (u − v)/√2.",
            concepts: ["prob.covariance", "prob.multivariate-normal"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes both that U and V are independent and that each is N(0, 1).",
            concepts: ["prob.multivariate-normal"],
          },
        ],
        solution: [
          "As $X$ and $Y$ are independent standard normals, $(X, Y) = 0 + I\\,(X, Y)$ is $N(0, I)$ by the definition.",
          "$(U, V) = B(X, Y)$ with $B = \\tfrac{1}{\\sqrt2}\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}$, a linear map, so $(U, V)$ is multivariate normal with mean 0 and covariance $B I B^\\top = BB^\\top$.",
          "$BB^\\top = \\tfrac12\\begin{pmatrix} 2 & 0 \\\\ 0 & 2 \\end{pmatrix} = I$; that is, $\\operatorname{Var} U = \\operatorname{Var} V = 1$ and $\\operatorname{Cov}(U, V) = (\\operatorname{Var} X - \\operatorname{Var} Y)/2 = 0$.",
          "So $U$ and $V$ are each $N(0, 1)$, and, being jointly normal with covariance 0, they are independent. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "(X, Y) is N(0, I), as two independent standard normals.",
              "(U, V) = B(X, Y) with B = (1/√2)[[1, 1], [1, −1]], so (U, V) is jointly normal with mean 0 and covariance BBᵀ.",
              "BBᵀ = (1/2)[[2, 0], [0, 2]] = I.",
              "So U and V are each N(0, 1), and since they are jointly normal and uncorrelated, they are independent.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the densities",
            answer: [
              "(X, Y) has density (1/2π)e^(−(x² + y²)/2).",
              "The map (x, y) ↦ ((x + y)/√2, (x − y)/√2) has inverse x = (u + v)/√2, y = (u − v)/√2, with Jacobian determinant −1.",
              "Since x² + y² = u² + v², (U, V) has density (1/2π)e^(−(u² + v²)/2) × |−1| = φ(u)φ(v).",
              "The density is a product of two standard normal densities, so U and V are independent standard normals.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "uncorrelated taken as independent",
            answer: [
              "U and V are sums of independent normals, so each is normal, with variance (1 + 1)/2 = 1.",
              "Cov(U, V) = (Var X − Var Y)/2 = 0.",
              "Uncorrelated variables are independent, so U and V are independent standard normals.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 2, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "independence assumed",
            answer: [
              "U = (X + Y)/√2 is normal with variance 1/2 + 1/2 = 1, and so is V.",
              "So U and V are both standard normal.",
              "They are built from independent variables, so they are independent too.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: ["Write (U, V) as a matrix times (X, Y).", "For a jointly normal pair, what does zero covariance give?"],
      },
    ),
  }),

  // Marginals and conditionals.
  written({
    id: "gc-mean",
    concept: "prob.gaussian-conditioning",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "mn-conditioning",
    prompt:
      "$X$ and $Y$ are jointly normal, each with mean 0 and variance 1, and $\\rho = 0.6$. What is $E[X \\mid Y = 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    wrong: ["2", "0.72", "3.3333"],
    explanation: "E[X | Y = y] = ρ(σ_X/σ_Y)y = 0.6 × 2 = 1.2: X is expected to move only part of the way with Y.",
    hints: ["The conditional mean is μ_X + ρ(σ_X/σ_Y)(y − μ_Y).", "Here both standard deviations are 1."],
    check: probpyr(`${givenPy("[[1, '3/5'], ['3/5', 1]]", "[0, 0]", 2, -15, 15)}[0]`, 6),
  }),
  written({
    id: "gc-var",
    concept: "prob.gaussian-conditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mn-conditioning",
    prompt:
      "$X$ and $Y$ are jointly normal with $\\sigma_X = 5$, $\\sigma_Y = 2$ and $\\rho = 0.8$. What is $\\operatorname{Var}(X \\mid Y = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["16", "1.8", "5"],
    explanation: "Var(X | Y = y) = σ_X²(1 − ρ²) = 25 × 0.36 = 9, whatever y is.",
    hints: ["The conditional variance is σ_X²(1 − ρ²).", "It does not depend on y."],
    check: probpyr(`${givenPy("[[25, 8], [8, 4]]", "[0, 0]", 1, -75, 75)}[1]`, 6),
  }),
  written({
    id: "gc-heights",
    concept: "prob.gaussian-conditioning",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mn-conditioning",
    prompt:
      "Mothers' and daughters' heights are bivariate normal, each with mean 162 cm and standard deviation 6 cm, with correlation 0.4. What is the expected height of a daughter whose mother is 174 cm?",
    question: { kind: "number" },
    key: { kind: "number", value: 166.8 },
    wrong: ["174", "162", "164.4"],
    explanation:
      "The mother is 12 cm above the mean, so the daughter is expected 0.4 × 12 = 4.8 cm above it: 166.8 cm.",
    hints: ["Find how far the mother is above the mean.", "The daughter is expected ρ of that distance above it."],
    check: probpyr(`${givenPy("[[36, '72/5'], ['72/5', 36]]", "[162, 162]", 174, 72, 252)}[0]`, 6),
  }),
  written({
    id: "gc-marginal",
    concept: "prob.gaussian-conditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mn-conditioning",
    prompt:
      "$(X_1, X_2, X_3) \\sim N(0, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 4 & 1 & 2 \\\\ 1 & 3 & 0 \\\\ 2 & 0 & 5 \\end{pmatrix}$. What is $\\operatorname{Var}(X_1 \\mid X_3 = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.2 },
    wrong: ["4", "3.6", "2.4"],
    explanation:
      "(X₁, X₃) is normal with the block [[4, 2], [2, 5]], so Var(X₁ | X₃) = 4 − 2²/5 = 3.2. X₂ plays no part.",
    hints: ["Keep the rows and columns of X₁ and X₃.", "Then use Var X₁ − Cov²/Var X₃."],
    check: probpyr(
      `(lambda S: ${givenPy("[[S[0][0], S[0][2]], [S[2][0], S[2][2]]]", "[0, 0]", 1, -30, 30)}[1])(M([[4, 1, 2], [1, 3, 0], [2, 0, 5]]))`,
      6,
    ),
  }),
  written({
    id: "gc-slope",
    concept: "prob.gaussian-conditioning",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mn-conditioning",
    prompt:
      "$X$ and $Y$ are jointly normal with $\\sigma_X = 2$, $\\sigma_Y = 4$ and $\\rho = 0.5$. By how much does $E[X \\mid Y = y]$ rise when $y$ rises by 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["1", "0.5", "0.0625"],
    explanation: "The slope of the regression of X on Y is ρσ_X/σ_Y = 0.5 × 2/4 = 0.25.",
    hints: ["The conditional mean is a straight line in y.", "Its slope is ρσ_X/σ_Y."],
    check: probpyr(
      `${givenPy("[[4, 4], [4, 16]]", "[0, 0]", 1, -30, 30)}[0] - ${givenPy("[[4, 4], [4, 16]]", "[0, 0]", 0, -30, 30)}[0]`,
      6,
    ),
  }),
  written({
    id: "gc-prob",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mn-conditioning",
    prompt:
      "$X$ and $Y$ are jointly normal with means 10 and 20, standard deviations 5 and 2, and correlation 0.6. What is $P(X > 15 \\mid Y = 22)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.309, tolerance: 0.0005 },
    explanation:
      "Given Y = 22, X is normal with mean 10 + 0.6 × (5/2) × 2 = 13 and variance 25 × (1 − 0.36) = 16, so standard deviation 4. Then P(X > 15) = 1 − Φ(0.5) ≈ 0.309.",
    hints: ["Find the conditional mean and variance first.", "Then standardise 15 with them."],
    check: probpyr(
      `(lambda f: mass(lambda x: f(x, 22), 15, 85, 11) / mass(lambda x: f(x, 22), -65, 85, 11))(${gaussPy("[[25, 6], [6, 4]]", "[10, 20]")})`,
      3,
    ),
  }),
  written({
    id: "gc-general",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "mn-conditioning",
    prompt:
      "$(X_1, X_2, X_3) \\sim N(0, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 0 \\\\ 1 & 0 & 1 \\end{pmatrix}$. What is $E[X_1 \\mid X_2 = 2, X_3 = 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Here Σ_AB = (1, 1) and Σ_BB = diag(2, 1), so Σ_BB⁻¹b = (2/2, 2/1) = (1, 2), and the conditional mean is (1, 1) · (1, 2) = 3.",
    hints: ["Split Σ into the block for X₁ and the block for (X₂, X₃).", "The mean is Σ_AB Σ_BB⁻¹ b."],
    check: probpy("(lambda P: -(P[0][1] * 2 + P[0][2] * 2) / P[0][0])(inv(M([[2, 1, 1], [1, 2, 0], [1, 0, 1]])))"),
  }),
  written({
    id: "gc-three",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "mn-conditioning",
    prompt:
      "$(X_1, X_2, X_3) \\sim N(0, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 2 & 1 & 1 \\\\ 1 & 2 & 0 \\\\ 1 & 0 & 1 \\end{pmatrix}$. What is $\\operatorname{Var}(X_1 \\mid X_2 = 0, X_3 = 0)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "Σ_AA − Σ_AB Σ_BB⁻¹ Σ_BA = 2 − (1, 1) · (1/2, 1) = 2 − 3/2 = 1/2. Knowing X₂ alone would leave 2 − 1/2 = 3/2; X₃ as well takes it down to 1/2.",
    hints: ["Use the block formula for the covariance.", "Σ_BB is diagonal here, so its inverse is easy."],
    check: probpy("1 / inv(M([[2, 1, 1], [1, 2, 0], [1, 0, 1]]))[0][0]"),
  }),
  written({
    id: "gc-best-predictor",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mn-conditioning",
    prompt:
      "$X$ and $Y$ are jointly normal with $\\sigma_X = 3$, $\\sigma_Y = 10$ and $\\rho = -0.5$. What is the least mean squared error $E[(X - g(Y))^2]$ over all functions $g$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.75 },
    explanation:
      "The best g is E[X | Y], and its mean squared error is E[Var(X | Y)] = σ_X²(1 − ρ²) = 9 × 0.75 = 6.75. The sign of ρ does not matter, and nor does σ_Y.",
    hints: [
      "The best predictor is the conditional mean.",
      "Its error is the conditional variance, the same for every y.",
    ],
    check: probpyr(`${givenPy("[[9, -15], [-15, 100]]", "[0, 0]", 7, -45, 45)}[1]`, 6),
  }),
  written({
    id: "gc-regression-both",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mn-conditioning",
    prompt:
      "For jointly normal $X$ and $Y$, $E[X \\mid Y = y]$ has slope 1.6 in $y$ and $E[Y \\mid X = x]$ has slope 0.4 in $x$. What is their correlation?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    explanation:
      "The slopes are ρσ_X/σ_Y and ρσ_Y/σ_X, whose product is ρ² = 1.6 × 0.4 = 0.64. Both slopes are positive, so ρ = 0.8.",
    hints: ["Write both slopes with ρ and the standard deviations.", "Multiply them."],
    check: probpyr(
      `math.sqrt((${givenPy("[[16, '32/5'], ['32/5', 4]]", "[0, 0]", 1, -60, 60)}[0]) * (${givenPy("[[4, '32/5'], ['32/5', 16]]", "[0, 0]", 1, -30, 30)}[0]))`,
      6,
    ),
  }),
  written({
    id: "gc-code",
    concept: "prob.gaussian-conditioning",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mn-conditioning",
    prompt:
      "Define `condition(mu, S, y)`, which returns the mean and the variance of $X_1$ given $X_2 = y$, as a pair, for $(X_1, X_2) \\sim N(\\mu, \\Sigma)$ with `mu` a list and `S` a list of rows.",
    question: {
      kind: "code",
      fileName: "condition.py",
      starterCode: `def condition(mu, S, y):
    return 0, 0
`,
      tests: `def test_a_correlated_pair():
    m, v = condition([1, 2], [[4, 2], [2, 9]], 5)
    expect_close(m, 5 / 3, 1e-12)
    expect_close(v, 32 / 9, 1e-12)


def test_heights():
    m, v = condition([175, 175], [[49, 24.5], [24.5, 49]], 189)
    expect_close(m, 182, 1e-9)
    expect_close(v, 36.75, 1e-9)


def test_independent_coordinates():
    m, v = condition([3, 0], [[2, 0], [0, 5]], 7)
    expect_close(m, 3, 1e-12)
    expect_close(v, 2, 1e-12)


def test_negative_correlation():
    m, v = condition([0, 10], [[9, -3], [-3, 4]], 8)
    expect_close(m, 1.5, 1e-12)
    expect_close(v, 6.75, 1e-12)
`,
    },
    solution: `def condition(mu, S, y):
    beta = S[0][1] / S[1][1]
    return mu[0] + beta * (y - mu[1]), S[0][0] - beta * S[1][0]
`,
    hints: ["The slope of the conditional mean is Cov(X₁, X₂)/Var X₂.", "The variance loses Cov(X₁, X₂)²/Var X₂."],
  }),
];
