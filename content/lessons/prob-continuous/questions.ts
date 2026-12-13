import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for densities and the continuous families, each served as written. */
export const questions = [
  // Densities, CDFs and expectations as integrals.
  written({
    id: "dens-constant",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pc-densities",
    prompt: "$f(x) = cx$ on $[0, 2]$, and 0 elsewhere, is a density. What is $c$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    wrong: ["2", "\\frac{1}{4}", "1"],
    explanation: "The total area, the integral of cx from 0 to 2, is 2c. A density has area 1, so c = 1/2.",
    hints: ["A density's total area is 1.", "Integrate cx from 0 to 2."],
    check: probpyq("1 / pint([0, 1], 0, 2)"),
  }),
  written({
    id: "dens-interval",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "pc-densities",
    prompt: "$X$ has density $f(x) = 2x$ on $[0, 1]$, and 0 elsewhere. What is $P(X \\le 0.3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.09 },
    wrong: ["0.6", "0.3", "0.18"],
    explanation:
      "P(X ≤ 0.3) is the area under 2x from 0 to 0.3, which is 0.3² = 0.09. 0.6 is the height f(0.3), which is not a probability.",
    hints: ["A probability is an area under the density.", "An antiderivative of 2x is x²."],
    check: probpy("pint([0, 2], 0, F(3, 10))"),
  }),
  written({
    id: "dens-point",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pc-densities",
    prompt: "$X$ has density $f(x) = \\tfrac32 \\sqrt{x}$ on $[0, 1]$, and 0 elsewhere. What is $P(X = 0.25)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["0.75", "0.125", "0.25"],
    explanation:
      "A single point has no width, so the area above it is 0. 0.75 is the height f(0.25) and 0.125 is F(0.25), the chance of X ≤ 0.25.",
    hints: ["What is the area under a curve above a single point?"],
    check: probpy("mass(lambda x: 1.5 * math.sqrt(x), 0.25, 0.25)"),
  }),
  written({
    id: "dens-derivative",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pc-densities",
    prompt: "$X$ has CDF $F(x) = 1 - 1/x^2$ for $x \\ge 1$, and $F(x) = 0$ below 1. What is its density at $x = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.75", "0.125", "0.5"],
    explanation: "The density is the CDF's derivative: f(x) = 2/x³, so f(2) = 2/8 = 0.25. 0.75 is F(2) itself.",
    hints: ["f = F′.", "The derivative of −x⁻² is 2x⁻³."],
    check: probpy("diff1(lambda t: 1 - 1 / (2 + t) ** 2)"),
  }),
  written({
    id: "dens-mean",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pc-densities",
    prompt: "$X$ has density $f(x) = 4x^3$ on $[0, 1]$, and 0 elsewhere. What is $E[X]$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{5}" },
    wrong: ["\\frac{1}{2}", "1", "\\frac{3}{4}"],
    explanation:
      "E[X] is the integral of x times 4x³ from 0 to 1, which is 4/5. 1/2 is the middle of the interval, but the density piles up near 1.",
    hints: ["E[X] = ∫ x f(x) dx.", "Integrate 4x⁴ from 0 to 1."],
    check: probpyq("pint([0, 0, 0, 0, 4], 0, 1)"),
  }),
  written({
    id: "dens-median",
    concept: "prob.densities",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-densities",
    prompt: "$X$ has density $f(x) = 2x$ on $[0, 1]$, and 0 elsewhere. What is its median, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.707, tolerance: 0.0005 },
    wrong: ["0.5", "0.667", "0.25"],
    explanation:
      "The CDF is F(m) = m² on [0, 1]. The median solves m² = 1/2, so m = 1/√2 ≈ 0.707. 0.667 is the mean, 2/3.",
    hints: ["The median m has F(m) = 1/2.", "Find F by integrating 2x from 0 to m."],
    check: probpyr("quantile(lambda m: pint([0, 2], 0, F(m)), 0.5, 0, 1)"),
  }),
  written({
    id: "dens-variance",
    concept: "prob.densities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pc-densities",
    prompt:
      "$X$ has density $f(x) = 6x(1 - x)$ on $[0, 1]$, and 0 elsewhere. What is $\\operatorname{Var} X$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{20}" },
    explanation:
      "By symmetry about 1/2, E[X] = 1/2. E[X²] = ∫ 6x³ − 6x⁴ dx = 6/4 − 6/5 = 3/10. So Var X = 3/10 − 1/4 = 1/20.",
    hints: ["Find E[X] and E[X²] as integrals.", "Var X = E[X²] − E[X]²."],
    check: probpyq("pint([0, 0, 0, 6, -6], 0, 1) - pint([0, 0, 6, -6], 0, 1) ** 2"),
  }),
  written({
    id: "dens-heavy-mean",
    concept: "prob.densities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pc-densities",
    prompt: "$X$ has density $f(x) = 3/x^4$ for $x \\ge 1$, and 0 below 1. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    explanation:
      "E[X] = ∫ from 1 to ∞ of x × 3/x⁴ dx = ∫ 3x⁻³ dx = [−3/(2x²)] from 1 to ∞ = 3/2: the improper integral converges.",
    hints: ["E[X] = ∫ x f(x) dx, here from 1 to infinity.", "An antiderivative of 3x⁻³ is −(3/2)x⁻²."],
    // With x = e^t the integral of 3/x³ becomes that of 3e^(−2t) from 0 to infinity.
    check: probpy("mass(lambda t: 3 * math.exp(-2 * t), 0, 40)"),
  }),
  written({
    id: "dens-rayleigh",
    concept: "prob.densities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pc-densities",
    prompt:
      "$X$ has CDF $F(x) = 1 - e^{-x^2}$ for $x \\ge 0$, and 0 below. What is $P(1 \\le X \\le 2)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.35, tolerance: 0.0005 },
    explanation: "P(1 ≤ X ≤ 2) = F(2) − F(1) = (1 − e⁻⁴) − (1 − e⁻¹) = e⁻¹ − e⁻⁴ ≈ 0.368 − 0.018 = 0.350.",
    hints: ["A probability of an interval is a difference of the CDF.", "The end points carry no probability."],
    check: probpyr("mass(lambda x: 2 * x * math.exp(-x * x), 1, 2)"),
  }),
  written({
    id: "dens-quartile",
    concept: "prob.densities",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pc-densities",
    prompt:
      "$X$ has density $f(x) = \\tfrac38 x^2$ on $[0, 2]$, and 0 elsewhere. Find its upper quartile $q$, where $P(X \\le q) = 0.75$, to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.817, tolerance: 0.0005 },
    explanation: "F(q) = q³/8 for q in [0, 2]. Setting q³/8 = 3/4 gives q³ = 6, so q = 6^(1/3) ≈ 1.817.",
    hints: ["Find the CDF by integrating from 0 to q.", "Solve F(q) = 0.75."],
    check: probpyr("quantile(lambda q: pint([0, 0, F(3, 8)], 0, F(q)), 0.75, 0, 2)"),
  }),
  written({
    id: "dens-code",
    concept: "prob.densities",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pc-densities",
    prompt:
      "A density is a Python function `f`. Define `prob_between(f, a, b, n)`, the midpoint rule with `n` strips for $\\int_a^b f(x)\\, dx$, and `mean(f, a, b, n)`, the same rule for $\\int_a^b x f(x)\\, dx$: the mean of a variable whose density is 0 outside $[a, b]$.",
    question: {
      kind: "code",
      fileName: "densities.py",
      starterCode: `def prob_between(f, a, b, n):
    return 0


def mean(f, a, b, n):
    return 0
`,
      tests: `import math


def test_a_straight_density_is_exact():
    f = lambda x: 2 * x
    expect_close(prob_between(f, 0, 0.5, 10), 0.25, 1e-12)
    expect_close(prob_between(f, 0, 1, 7), 1, 1e-12)


def test_the_mean_of_three_x_squared():
    expect_close(mean(lambda x: 3 * x * x, 0, 1, 1000), 0.75, 1e-6)


def test_an_exponential_wait():
    f = lambda x: 0.5 * math.exp(-0.5 * x)
    expect_close(prob_between(f, 0, 2, 1000), 1 - math.exp(-1), 1e-6)
    expect_close(mean(f, 0, 80, 20000), 2, 1e-4)
`,
    },
    solution: `def prob_between(f, a, b, n):
    h = (b - a) / n
    return h * sum(f(a + (k + 0.5) * h) for k in range(n))


def mean(f, a, b, n):
    return prob_between(lambda x: x * f(x), a, b, n)
`,
    hints: [
      "Split [a, b] into n strips of width h = (b − a)/n, and add h times f at the middle of each.",
      "The mean is the same rule applied to x times f(x).",
    ],
  }),

  // The uniform and the exponential.
  written({
    id: "fam-uniform-tail",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pc-exponential",
    prompt: "$X \\sim \\text{Uniform}(2, 10)$. What is $P(X > 7)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.375 },
    wrong: ["0.7", "0.625", "0.3"],
    explanation:
      "The chance is the share of the interval's length: (10 − 7)/(10 − 2) = 3/8 = 0.375. 0.625 is P(X < 7).",
    hints: ["The density is 1/8 on [2, 10].", "Take the length from 7 to 10 as a share of 8."],
    check: probpy("pint([F(1, 8)], 7, 10)"),
  }),
  written({
    id: "fam-uniform-var",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pc-exponential",
    prompt: "$X \\sim \\text{Uniform}(0, 6)$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["0.5", "12", "9"],
    explanation:
      "Var X = (b − a)²/12 = 36/12 = 3. 12 is E[X²] = 36/3, before the square of the mean, 9, is taken away.",
    hints: ["A uniform on an interval of length L has variance L²/12."],
    check: probpy("pint([0, 0, F(1, 6)], 0, 6) - pint([0, F(1, 6)], 0, 6) ** 2"),
  }),
  written({
    id: "fam-exp-tail",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pc-exponential",
    prompt: "$X \\sim \\text{Exponential}(0.5)$. What is $P(X > 4)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.135, tolerance: 0.0005 },
    wrong: ["0.865", "0.018", "0.607"],
    explanation: "P(X > x) = e^(−λx) = e^(−0.5 × 4) = e⁻² ≈ 0.135. 0.865 is P(X ≤ 4).",
    hints: ["The exponential's tail is P(X > x) = e^(−λx)."],
    check: probpyr("mass(lambda x: 0.5 * math.exp(-0.5 * x), 4, 100)"),
  }),
  written({
    id: "fam-exp-mean",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pc-exponential",
    prompt:
      "Calls reach a help line at a rate of 3 an hour, so the wait for the next call is $\\text{Exponential}(3)$ in hours. What is the mean wait, in minutes?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["180", "3", "0.333"],
    explanation:
      "The mean of an Exponential(λ) is 1/λ = 1/3 of an hour, which is 20 minutes. 180 multiplies by the rate instead of dividing.",
    hints: ["E[X] = 1/λ for an exponential.", "Convert hours to minutes."],
    check: probpy("60 * mass(lambda x: x * 3 * math.exp(-3 * x), 0, 40)"),
  }),
  written({
    id: "fam-exp-memoryless",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-exponential",
    prompt: "$X \\sim \\text{Exponential}(0.2)$. What is $P(X > 8 \\mid X > 5)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.549, tolerance: 0.0005 },
    wrong: ["0.202", "0.368", "0.625"],
    explanation:
      "By memorylessness this is P(X > 3) = e^(−0.2 × 3) = e^(−0.6) ≈ 0.549. 0.202 is P(X > 8), which forgets the condition.",
    hints: ["The exponential forgets the time already waited.", "Only the extra 3 matters."],
    check: probpyr(
      "mass(lambda x: 0.2 * math.exp(-0.2 * x), 8, 300) / mass(lambda x: 0.2 * math.exp(-0.2 * x), 5, 300)",
    ),
  }),
  written({
    id: "fam-exp-from-tail",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pc-exponential",
    prompt: "$X$ is exponential, and $P(X > 1) = \\tfrac14$. What is $\\operatorname{Var} X$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.52, tolerance: 0.0005 },
    explanation: "e^(−λ) = 1/4 gives λ = ln 4 ≈ 1.386, and the variance is 1/λ² = 1/(ln 4)² ≈ 0.520.",
    hints: ["Solve e^(−λ) = 1/4 for the rate.", "Var X = 1/λ²."],
    check: probpyr(
      "(lambda lam: mass(lambda x: x * x * lam * math.exp(-lam * x), 0, 60) - mass(lambda x: x * lam * math.exp(-lam * x), 0, 60) ** 2)(math.log(4))",
    ),
  }),
  written({
    id: "fam-first-failure",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "pc-exponential",
    prompt:
      "Two machines fail after exponential times with means 2 years and 3 years, independently of each other. What is the mean time until the first of them fails, in years?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    explanation:
      "Both still work at time t with chance e^(−t/2) e^(−t/3) = e^(−5t/6), by independence. So the first failure is Exponential(5/6), with mean 6/5 = 1.2 years: sooner than either alone.",
    hints: [
      "The first failure comes after t when both machines last past t.",
      "Multiply the two tails, then read off the rate.",
    ],
    // The mean of a wait is the integral of its tail.
    check: probpy("mass(lambda t: math.exp(-t / 2) * math.exp(-t / 3), 0, 80)"),
  }),

  // The normal.
  written({
    id: "fam-z-score",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pc-normal",
    prompt: "$X \\sim N(50, 16)$. How many standard deviations above the mean is 58?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.5", "8", "4"],
    explanation:
      "N(50, 16) has variance 16, so σ = 4, and (58 − 50)/4 = 2. Dividing by 16 gives 0.5, which mistakes the variance for σ.",
    hints: ["The second number in N(μ, σ²) is the variance.", "z = (x − μ)/σ."],
    check: probpy("(58 - 50) / math.sqrt(16)"),
  }),
  written({
    id: "fam-normal-between",
    concept: "prob.continuous-families",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pc-normal",
    prompt: "$Z \\sim N(0, 1)$. What is $P(-1 \\le Z \\le 2)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.819, tolerance: 0.0005 },
    wrong: ["0.136", "0.683", "0.954"],
    explanation: "Φ(2) − Φ(−1) = 0.9772 − (1 − 0.8413) = 0.9772 − 0.1587 ≈ 0.819.",
    hints: ["P(a ≤ Z ≤ b) = Φ(b) − Φ(a).", "Φ(−1) = 1 − Φ(1)."],
    check: probpyr("mass(lambda z: math.exp(-z * z / 2) / math.sqrt(2 * math.pi), -1, 2)"),
  }),
  written({
    id: "fam-normal-cutoff",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pc-normal",
    prompt:
      "Marks are $N(65, 8^2)$, and the top 10 per cent get a distinction. Taking $\\Phi(1.2816) = 0.9$, what is the lowest mark that gets one, to 1 decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 75.3, tolerance: 0.05 },
    explanation: "The cut-off c has P(X > c) = 0.1, so (c − 65)/8 = 1.2816 and c = 65 + 8 × 1.2816 ≈ 75.3.",
    hints: ["Standardise: P(X > c) = 1 − Φ((c − 65)/8).", "Set that to 0.1 and solve for c."],
    check: probpyr("65 + 8 * quantile(Phi, 0.9, -10, 10)", 1),
  }),
  written({
    id: "fam-normal-sigma",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pc-normal",
    prompt:
      "$X \\sim N(\\mu, \\sigma^2)$, with $P(X \\le 4) = 0.5$ and $P(X \\le 10) = 0.9772$. Taking $\\Phi(2) = 0.9772$, what is $\\sigma$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3, tolerance: 0.05 },
    explanation: "Half the mass lies below the mean, so μ = 4. Then (10 − 4)/σ = 2, so σ = 3.",
    hints: ["Where is a normal's median?", "Standardise 10 and match it to Φ(2)."],
    check: probpyr("(10 - 4) / quantile(Phi, 0.9772, -10, 10)", 1),
  }),
  written({
    id: "fam-code",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pc-normal",
    prompt:
      "Define `phi(z)`, the standard normal CDF, with `math.erf` and $\\Phi(z) = \\tfrac12\\big(1 + \\operatorname{erf}(z/\\sqrt2)\\big)$, and `normal_between(mu, sigma, a, b)`, the chance that $X \\sim N(\\mu, \\sigma^2)$ lands between $a$ and $b$.",
    question: {
      kind: "code",
      fileName: "normal.py",
      starterCode: `import math


def phi(z):
    return 0


def normal_between(mu, sigma, a, b):
    return 0
`,
      tests: `def test_phi_at_known_points():
    expect_close(phi(0), 0.5)
    expect_close(phi(1.96), 0.9750021048517795, 1e-12)
    expect_close(phi(-1) + phi(1), 1, 1e-12)


def test_two_standard_deviations_either_side():
    expect_close(normal_between(170, 7, 156, 184), 0.9544997361036416, 1e-12)


def test_a_one_sided_chance():
    expect_close(normal_between(60, 10, 79.6, 1000), 1 - phi(1.96), 1e-12)
`,
    },
    solution: `import math


def phi(z):
    return (1 + math.erf(z / math.sqrt(2))) / 2


def normal_between(mu, sigma, a, b):
    return phi((b - mu) / sigma) - phi((a - mu) / sigma)
`,
    hints: ["Standardise both ends with z = (x − μ)/σ.", "The chance between them is a difference of Φ."],
  }),
  written({
    id: "pc-normal-moments-prove",
    concept: "prob.continuous-families",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pc-prove",
    ...proof(
      "Let $f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-(x - \\mu)^2/(2\\sigma^2)}$, with $\\sigma > 0$. Using the Gaussian integral $\\int_{-\\infty}^{\\infty} e^{-z^2/2}\\, dz = \\sqrt{2\\pi}$, prove that $f$ is a density, and that $X \\sim N(\\mu, \\sigma^2)$ has $E[X] = \\mu$ and $\\operatorname{Var} X = \\sigma^2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Substitutes z = (x − μ)/σ, with dx = σ dz, to turn all three integrals into integrals against e^(−z²/2), whose total the Gaussian integral gives.",
            concepts: ["prob.continuous-families", "calc.substitution"],
          },
          {
            criterion: "justified",
            guide:
              "Shows ∫ z e^(−z²/2) dz = 0 because the integrand is odd and the integral converges absolutely (∫ from 0 to ∞ of z e^(−z²/2) dz = 1), and integrates z² e^(−z²/2) by parts with u = z, noting the boundary term z e^(−z²/2) tends to 0 at both ends.",
            concepts: ["prob.densities", "calc.by-parts", "calc.improper-integrals"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses E[X] = ∫ x f(x) dx and Var X = E[(X − μ)²] = ∫ (x − μ)² f(x) dx, and checks f ≥ 0 with total area 1 for it to be a density.",
            concepts: ["prob.densities", "prob.variance"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the total area is 1, E[X] = μ and Var X = σ².",
            concepts: ["prob.continuous-families"],
          },
        ],
        solution: [
          "$f > 0$ everywhere. Substitute $z = (x - \\mu)/\\sigma$, so $x = \\mu + \\sigma z$ and $dx = \\sigma\\, dz$, with $z$ running over the whole line as $x$ does; then $f(x)\\, dx = \\varphi(z)\\, dz$ with $\\varphi(z) = e^{-z^2/2}/\\sqrt{2\\pi}$.",
          "Total area: $\\int f(x)\\, dx = \\frac{1}{\\sqrt{2\\pi}} \\int e^{-z^2/2}\\, dz = 1$ by the Gaussian integral, so $f$ is a density.",
          "Mean: $E[X] = \\int (\\mu + \\sigma z)\\varphi(z)\\, dz = \\mu + \\sigma \\int z \\varphi(z)\\, dz$. Since $\\int_0^\\infty z e^{-z^2/2}\\, dz = [-e^{-z^2/2}]_0^\\infty = 1$ is finite, $\\int z\\varphi(z)\\, dz$ converges absolutely, and as $z\\varphi(z)$ is odd its two halves cancel. So $E[X] = \\mu$.",
          "Variance: $\\operatorname{Var} X = \\int (x - \\mu)^2 f(x)\\, dx = \\sigma^2 \\int z^2 \\varphi(z)\\, dz$.",
          "By parts with $u = z$ and $dv = z e^{-z^2/2}\\, dz$, so $v = -e^{-z^2/2}$: $\\int_{-\\infty}^{\\infty} z^2 e^{-z^2/2}\\, dz = [-z e^{-z^2/2}]_{-\\infty}^{\\infty} + \\int_{-\\infty}^{\\infty} e^{-z^2/2}\\, dz = 0 + \\sqrt{2\\pi}$, as $z e^{-z^2/2} \\to 0$ at both ends.",
          "So $\\int z^2 \\varphi(z)\\, dz = 1$, and $\\operatorname{Var} X = \\sigma^2$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "f is positive. Put z = (x − μ)/σ, so dx = σ dz and f(x) dx = e^(−z²/2) dz/√(2π).",
              "So ∫ f = (1/√(2π)) ∫ e^(−z²/2) dz = 1 by the Gaussian integral.",
              "E[X] = ∫ (μ + σz) φ(z) dz = μ + σ ∫ z φ(z) dz. ∫ z φ(z) dz converges absolutely, since ∫ from 0 to ∞ of z e^(−z²/2) dz = 1, and z φ(z) is odd, so it is 0 and E[X] = μ.",
              "Var X = ∫ (x − μ)² f(x) dx = σ² ∫ z² φ(z) dz.",
              "By parts with u = z, dv = z e^(−z²/2) dz: ∫ z² e^(−z²/2) dz = [−z e^(−z²/2)] from −∞ to ∞ + ∫ e^(−z²/2) dz = 0 + √(2π).",
              "So ∫ z² φ = 1 and Var X = σ².",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "odd with no word on convergence",
            answer: [
              "With z = (x − μ)/σ, dx = σ dz and ∫ f = (1/√(2π)) ∫ e^(−z²/2) dz = 1.",
              "E[X] = μ + σ ∫ z φ(z) dz = μ, because z φ(z) is an odd function.",
              "Var X = E[(X − μ)²] = σ² ∫ z² φ(z) dz, and by parts ∫ z² e^(−z²/2) dz = ∫ e^(−z²/2) dz = √(2π).",
              "So Var X = σ².",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the mean's square dropped",
            answer: [
              "With z = (x − μ)/σ, ∫ f = (1/√(2π)) ∫ e^(−z²/2) dz = 1, and E[X] = μ + σ ∫ z φ(z) dz = μ as z φ(z) is odd.",
              "Var X = E[X²] = ∫ (μ + σz)² φ(z) dz = σ² ∫ z² φ(z) dz.",
              "By parts, ∫ z² φ(z) dz = 1, so Var X = σ².",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the answer assumed",
            answer: [
              "X has mean μ and variance σ², so Z = (X − μ)/σ has mean 0 and variance 1.",
              "So ∫ z φ(z) dz = 0 and ∫ z² φ(z) dz = 1.",
              "Substituting back, E[X] = μ + σ · 0 = μ and Var X = σ² · 1 = σ².",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Substitute z = (x − μ)/σ in each integral.",
          "For the variance, integrate z² e^(−z²/2) by parts with u = z.",
        ],
      },
    ),
  }),
];
