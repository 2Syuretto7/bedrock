import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The density of N(mu, s2) in Python, as a lambda. */
const normal = (mu: number, s2: number) =>
  `(lambda x: math.exp(-(x - ${mu}) ** 2 / (2 * ${s2})) / math.sqrt(2 * math.pi * ${s2}))`;

/** The questions written for transformations, sums of independent variables and moment generating functions. */
export const questions = [
  // The law of a function of a random variable.
  written({
    id: "tr-die-distance",
    concept: "prob.transformations",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "pt-functions",
    prompt: "A fair die shows $X$, and $Y = |X - 4|$. What is $P(Y = 2)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    wrong: ["\\frac{1}{6}", "\\frac{1}{2}", "\\frac{2}{3}"],
    explanation: "Y = 2 when X is 2 or 6: two faces of six, so P(Y = 2) = 2/6 = 1/3.",
    hints: ["List the faces that give Y = 2.", "Add their chances."],
    check: probpyq("law(lambda x: abs(x - 4), list(range(1, 7)))[2]"),
  }),
  written({
    id: "tr-square-cdf",
    concept: "prob.transformations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-functions",
    prompt: "$X$ is uniform on $[0, 1]$ and $Y = X^2$. What is $P(Y \\le 0.36)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["0.36", "0.1296", "0.4"],
    explanation:
      "X² ≤ 0.36 exactly when X ≤ 0.6, as X is not negative, and a uniform on [0, 1] lies below 0.6 with chance 0.6.",
    hints: ["Rewrite the event as an event about X.", "Undo the square."],
    check: probpy("pint([1], 0, next(F(a, 100) for a in range(101) if F(a, 100) ** 2 == F(36, 100)))"),
  }),
  written({
    id: "tr-linear-normal",
    concept: "prob.transformations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-functions",
    prompt: "$X \\sim N(2, 9)$ and $Y = 3 - 2X$. $Y$ is normal: what is its variance?",
    question: { kind: "number" },
    key: { kind: "number", value: 36 },
    wrong: ["18", "81", "6"],
    explanation:
      "A linear function of a normal variable is normal, and Var(aX + b) = a² Var X, so Var Y = 4 × 9 = 36. The shift by 3 changes the mean only.",
    hints: ["The constant 3 does not spread anything.", "The factor −2 is squared."],
    check: probpy(
      `(lambda f: mass(lambda x: (3 - 2 * x) ** 2 * f(x), -40, 44) - mass(lambda x: (3 - 2 * x) * f(x), -40, 44) ** 2)(${normal(2, 9)})`,
    ),
  }),
  written({
    id: "tr-exp-scale",
    concept: "prob.transformations",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pt-functions",
    prompt: "$X$ is exponential with rate 3, and $Y = 3X$. What is $P(Y > 2)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.135, tolerance: 0.0005 },
    wrong: ["0.002", "0.513", "0.865"],
    explanation:
      "Y > 2 exactly when X > 2/3, which has chance e^(−3 × 2/3) = e^(−2) ≈ 0.135. So Y is exponential with rate 1.",
    hints: ["Rewrite Y > 2 as an event about X.", "P(X > x) = e^(−3x)."],
    check: probpyr("1 - mass(lambda x: 3 * math.exp(-3 * x), 0, F(2, 3))", 3),
  }),
  written({
    id: "tr-inverse-cdf",
    concept: "prob.transformations",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-functions",
    prompt: "$U$ is uniform on $(0, 1)$, and $X = -\\ln(1 - U)/4$. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["4", "0.5", "0.0625"],
    explanation:
      "The exponential with rate 4 has F(x) = 1 − e^(−4x), whose inverse is −ln(1 − u)/4. So X = F⁻¹(U) is exponential with rate 4, and its mean is 1/4.",
    hints: ["Which CDF has −ln(1 − u)/4 as its inverse?", "An exponential with rate λ has mean 1/λ."],
    // E[X] over U, with u = 1 − e^(−s) so that the integrand is smooth.
    check: probpy("mass(lambda s: s / 4 * math.exp(-s), 0, 60)"),
  }),
  written({
    id: "tr-cdf-method",
    concept: "prob.transformations",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "pt-functions",
    prompt: "$X$ is uniform on $[0, 1]$ and $Y = -\\ln X$. What is $P(Y > 1.5)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.223, tolerance: 0.0005 },
    explanation:
      "−ln X > 1.5 exactly when X < e^(−1.5), which a uniform does with chance e^(−1.5) ≈ 0.223. In fact Y is exponential with rate 1.",
    hints: ["−ln is decreasing, so the inequality turns round.", "Solve −ln x > 1.5 for x."],
    check: probpyr("pint([1], 0, math.exp(-1.5))", 3),
  }),
  written({
    id: "tr-density-power",
    concept: "prob.transformations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-functions",
    prompt: "$X$ has density $2x$ on $[0, 1]$, and $Y = X^2$. What is the density of $Y$ at $y = 0.3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "Here h(y) = √y and h′(y) = 1/(2√y), so f_Y(y) = 2√y × 1/(2√y) = 1 on (0, 1]. Y is uniform, so its density is 1 at every y in (0, 1].",
    hints: ["Find the inverse h and its derivative.", "f_Y(y) = f_X(h(y)) |h′(y)|."],
    // The CDF of Y, P(X ≤ √y), differentiated numerically at 0.3.
    check: probpy("(pint([0, 2], 0, math.sqrt(0.3 + 1e-6)) - pint([0, 2], 0, math.sqrt(0.3 - 1e-6))) / 2e-6"),
  }),
  written({
    id: "tr-two-branch",
    concept: "prob.transformations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "pt-functions",
    prompt: "$X$ is uniform on $[-1, 2]$ and $Y = X^2$. What is the density of $Y$ at $y = \\tfrac14$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    explanation:
      "Both x = 1/2 and x = −1/2 lie in [−1, 2] and square to 1/4. Each adds f_X(x)/|2x| = (1/3)/1 = 1/3, so the density at 1/4 is 2/3.",
    hints: ["Squaring is not one-to-one on [−1, 2].", "Add a term for each x with x² = 1/4."],
    check: probpyq("sum(F(1, 3) / abs(2 * x) for x in [F(1, 2), F(-1, 2)] if -1 <= x <= 2)"),
  }),
  written({
    id: "tr-polar",
    concept: "prob.transformations",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pt-functions",
    prompt:
      "$X$ and $Y$ are independent standard normals, and $R = \\sqrt{X^2 + Y^2}$. What is $P(R \\le 1)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.393, tolerance: 0.0005 },
    explanation:
      "In polar coordinates the joint density becomes (1/2π) r e^(−r²/2), so R has density r e^(−r²/2) and P(R ≤ 1) = 1 − e^(−1/2) ≈ 0.393.",
    hints: ["Change to polar coordinates; the Jacobian is r.", "Integrate the density of R from 0 to 1."],
    // The joint density over the unit disc, with x = sin θ so that the integrand is smooth.
    check: probpyr(
      "mass(lambda th: math.exp(-math.sin(th) ** 2 / 2) / math.sqrt(2 * math.pi) * (2 * Phi(math.cos(th)) - 1) * math.cos(th), -math.pi / 2, math.pi / 2)",
      3,
    ),
  }),
  written({
    id: "tr-code",
    concept: "prob.transformations",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pt-functions",
    prompt:
      "A law is a dictionary from each value to its `Fraction` chance. Define `law_of(p, g)`, the law of $g(X)$ when $X$ has law `p`, and `inverse_exponential(u, rate)`, which turns a uniform draw $u$ into an exponential draw with that rate by the inverse CDF.",
    question: {
      kind: "code",
      fileName: "transform.py",
      starterCode: `import math


def law_of(p, g):
    return {}


def inverse_exponential(u, rate):
    return u
`,
      tests: `import math
from fractions import Fraction as F


def die():
    return {x: F(1, 6) for x in range(1, 7)}


def test_the_square_of_the_distance_from_3():
    expect_equal(law_of(die(), lambda x: (x - 3) ** 2), {0: F(1, 6), 1: F(1, 3), 4: F(1, 3), 9: F(1, 6)})


def test_a_one_to_one_function_moves_the_chances():
    expect_equal(law_of(die(), lambda x: 2 * x + 1), {2 * x + 1: F(1, 6) for x in range(1, 7)})


def test_a_constant_gathers_everything():
    expect_equal(law_of(die(), lambda x: 0), {0: F(1)})


def test_the_inverse_cdf_gives_an_exponential():
    expect_close(inverse_exponential(0, 2), 0, 1e-12)
    expect_close(inverse_exponential(1 - math.exp(-1), 2), 0.5, 1e-12)
    for q in [0.1, 0.5, 0.9]:
        x = inverse_exponential(q, 3)
        expect_close(1 - math.exp(-3 * x), q, 1e-12)
`,
    },
    solution: `import math


def law_of(p, g):
    out = {}
    for x, q in p.items():
        y = g(x)
        out[y] = out.get(y, 0) + q
    return out


def inverse_exponential(u, rate):
    return -math.log(1 - u) / rate
`,
    hints: ["Add each value's chance to the entry for g of that value.", "Solve u = 1 − e^(−rate × x) for x."],
  }),

  // Sums of independent variables.
  written({
    id: "su-dice",
    concept: "prob.sums",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "pt-sums",
    prompt: "A fair four-sided die and a fair six-sided die are thrown. What is the chance that their total is 5?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    wrong: ["\\frac{1}{4}", "\\frac{1}{9}", "\\frac{5}{24}"],
    explanation:
      "The total is 5 for (1, 4), (2, 3), (3, 2) and (4, 1): four of the 24 equally likely throws, so the chance is 4/24 = 1/6.",
    hints: ["Run k over the first die's faces.", "Each way has chance 1/4 × 1/6."],
    check: probpyq("conv(law(lambda v: v, list(range(1, 5))), law(lambda v: v, list(range(1, 7))))[5]"),
  }),
  written({
    id: "su-poisson",
    concept: "prob.sums",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pt-sums",
    prompt:
      "$X \\sim \\text{Poisson}(2)$ and $Y \\sim \\text{Poisson}(3)$ are independent. What is $P(X + Y = 2)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.084, tolerance: 0.0005 },
    wrong: ["0.061", "0.04", "0.495"],
    explanation: "X + Y is Poisson with mean 5, so P(X + Y = 2) = e^(−5) × 5²/2! ≈ 0.084.",
    hints: ["Independent Poissons add.", "Add the means."],
    check: probpyr("sum(pois(2, k) * pois(3, 2 - k) for k in range(3))", 3),
  }),
  written({
    id: "su-binomial",
    concept: "prob.sums",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pt-sums",
    prompt:
      "$X \\sim \\text{Binomial}(3, \\tfrac12)$ and $Y \\sim \\text{Binomial}(5, \\tfrac12)$ are independent. What is $P(X + Y = 4)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{35}{128}" },
    wrong: ["\\frac{15}{128}", "\\frac{5}{16}", "\\frac{1}{2}"],
    explanation:
      "X + Y counts the heads in 8 tosses of a fair coin, so it is Binomial(8, 1/2), and P(X + Y = 4) = C(8, 4)/2⁸ = 70/256 = 35/128.",
    hints: ["Both count heads with the same chance.", "How many tosses are there in all?"],
    check: probpyq("conv(binom(3, F(1, 2)), binom(5, F(1, 2)))[4]"),
  }),
  written({
    id: "su-triangle",
    concept: "prob.sums",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-sums",
    prompt: "$U$ and $V$ are independent and uniform on $[0, 1]$. What is the density of $U + V$ at $1.5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["1", "1.5", "2"],
    explanation:
      "The density of U + V is a tent: s on [0, 1] and 2 − s on [1, 2]. At 1.5 it is 2 − 1.5 = 0.5, the length of the u with both u and 1.5 − u in [0, 1].",
    hints: ["Convolve: f(s) = ∫ f_U(u) f_V(s − u) du.", "For which u are both u and 1.5 − u in [0, 1]?"],
    check: probpy("mass(lambda u: 1, max(0, F(3, 2) - 1), min(1, F(3, 2)))"),
  }),
  written({
    id: "su-normal",
    concept: "prob.sums",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pt-sums",
    prompt: "$X \\sim N(1, 4)$ and $Y \\sim N(2, 5)$ are independent. What is $P(X + Y \\le 6)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.841, tolerance: 0.0005 },
    wrong: ["0.761", "0.159", "0.5"],
    explanation:
      "X + Y is normal with mean 3 and variance 4 + 5 = 9, so standard deviation 3, and P(X + Y ≤ 6) = Φ((6 − 3)/3) = Φ(1) ≈ 0.841.",
    hints: ["Independent normals add: add the means and the variances.", "Standardise."],
    // Over X, the chance that Y ≤ 6 − X.
    check: probpyr(`mass(lambda x: ${normal(1, 4)}(x) * Phi((6 - x - 2) / math.sqrt(5)), -27, 29)`, 3),
  }),
  written({
    id: "su-exp-sum",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-sums",
    prompt: "$X$ and $Y$ are independent and exponential with rate 1. What is $P(X + Y \\le 1)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.264, tolerance: 0.0005 },
    explanation:
      "X + Y has the gamma density s e^(−s), and integrating by parts from 0 to 1 gives 1 − 2e^(−1) ≈ 0.264.",
    hints: ["Convolve the two densities, or condition on X.", "∫ s e^(−s) ds comes by parts."],
    check: probpyr("mass(lambda x: math.exp(-x) * (1 - math.exp(-(1 - x))), 0, 1)", 3),
  }),
  written({
    id: "su-convolve-density",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-sums",
    prompt:
      "$X$ has density $2x$ on $[0, 1]$, and $Y$, independent of it, is uniform on $[0, 1]$. What is the density of $X + Y$ at $s = \\tfrac12$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    explanation:
      "f(1/2) = ∫ f_X(x) f_Y(1/2 − x) dx, and f_Y(1/2 − x) = 1 just when 0 ≤ x ≤ 1/2, so it is ∫ 2x dx from 0 to 1/2 = 1/4.",
    hints: ["Write the convolution integral.", "For which x is 1/2 − x in [0, 1]?"],
    check: probpyq("pint([0, 2], 0, F(1, 2))"),
  }),
  written({
    id: "su-three-dice",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-sums",
    prompt: "Three fair dice are thrown. What is the chance that their total is 10?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{8}" },
    explanation:
      "Convolve twice: the first two dice total t with chance (6 − |t − 7|)/36, and the third must show 10 − t, from 1 to 6, so t runs from 4 to 9. The counts 3, 4, 5, 6, 5, 4 add to 27, and 27/216 = 1/8.",
    hints: ["Find the law of the first two dice's total first.", "Then add the third die by convolution."],
    check: probpyq("law(lambda a, b, c: a + b + c, dice(3))[10]"),
  }),
  written({
    id: "su-geometric",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "pt-sums",
    prompt:
      "$X$ and $Y$ are independent, each the number of tosses of a fair coin up to and including the first head. What is $P(X + Y = 4)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{16}" },
    explanation:
      "X + Y = 4 for (1, 3), (2, 2) and (3, 1), and each has chance (1/2)^k (1/2)^(4 − k) = 1/16, so the chance is 3/16.",
    hints: ["P(X = k) = (1/2)^k.", "List the pairs that add up to 4."],
    check: probpyq("conv(geom_upto(F(1, 2), 10), geom_upto(F(1, 2), 10))[4]"),
  }),
  written({
    id: "su-code",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pt-sums",
    prompt:
      "A law is a dictionary from each whole-number value to its `Fraction` chance. Define `convolve(p, q)`, the law of $X + Y$ when $X$ has law `p`, $Y$ has law `q`, and they are independent.",
    question: {
      kind: "code",
      fileName: "convolve.py",
      starterCode: `def convolve(p, q):
    return {}
`,
      tests: `import math
from fractions import Fraction as F


def test_two_dice():
    d = {x: F(1, 6) for x in range(1, 7)}
    s = convolve(d, d)
    expect_equal(sorted(s), list(range(2, 13)))
    expect_equal(s[7], F(1, 6))
    expect_equal(s[2], F(1, 36))


def test_binomials_with_one_p_add():
    b = lambda n: {k: F(math.comb(n, k), 2 ** n) for k in range(n + 1)}
    expect_equal(convolve(b(3), b(5)), b(8))


def test_the_chances_add_up_to_1():
    p = {0: F(1, 2), 3: F(1, 3), 10: F(1, 6)}
    q = {-1: F(1, 4), 1: F(3, 4)}
    s = convolve(p, q)
    expect_equal(sum(s.values()), 1)
    expect_equal(s[2], F(1, 12))
`,
    },
    solution: `def convolve(p, q):
    out = {}
    for x, a in p.items():
        for y, b in q.items():
            out[x + y] = out.get(x + y, 0) + a * b
    return out
`,
    hints: ["Every pair of values adds a term.", "The pair (x, y) adds p[x] × q[y] to the entry for x + y."],
  }),
  written({
    id: "pt-poisson-sum-prove",
    concept: "prob.sums",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-prove",
    ...proof(
      "$X \\sim \\text{Poisson}(\\lambda)$ and $Y \\sim \\text{Poisson}(\\mu)$ are independent. Prove that $X + Y \\sim \\text{Poisson}(\\lambda + \\mu)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Finds P(X + Y = n) for each whole number n by convolution, a sum over k from 0 to n; or multiplies the two moment generating functions and names the result's law by uniqueness.",
            concepts: ["prob.sums"],
          },
          {
            criterion: "justified",
            guide:
              "Says that independence lets P(X = k, Y = n − k) be multiplied out, and that the events for different k cannot happen together; names the binomial theorem for Σ C(n, k) λ^k μ^(n−k) = (λ + μ)^n, or uniqueness of MGFs.",
            concepts: ["prob.sums", "prob.conditional-distributions"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the Poisson mass function e^(−λ) λ^k/k! correctly, with k from 0, and collects the factorials into C(n, k)/n!.",
            concepts: ["prob.discrete-families"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes P(X + Y = n) = e^(−(λ + μ)) (λ + μ)^n/n! for every n ≥ 0, which is the Poisson(λ + μ) mass function.",
            concepts: ["prob.sums"],
          },
        ],
        solution: [
          "$X + Y$ takes whole-number values. Fix $n \\ge 0$. The event $X + Y = n$ is the union over $k = 0, \\dots, n$ of the events $\\{X = k,\\ Y = n - k\\}$, which cannot happen together, and by independence each has chance $P(X = k) P(Y = n - k)$.",
          "So $P(X + Y = n) = \\sum_{k=0}^{n} e^{-\\lambda} \\frac{\\lambda^k}{k!} e^{-\\mu} \\frac{\\mu^{n-k}}{(n-k)!} = \\frac{e^{-(\\lambda + \\mu)}}{n!} \\sum_{k=0}^{n} \\binom{n}{k} \\lambda^k \\mu^{n-k}$.",
          "By the binomial theorem the sum is $(\\lambda + \\mu)^n$, so $P(X + Y = n) = e^{-(\\lambda + \\mu)} \\frac{(\\lambda + \\mu)^n}{n!}$ for every $n \\ge 0$: the mass function of $\\text{Poisson}(\\lambda + \\mu)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "For n ≥ 0, X + Y = n means X = k and Y = n − k for one k from 0 to n, and these cases are disjoint.",
              "By independence, P(X + Y = n) = Σ_{k=0}^{n} e^(−λ) λ^k/k! · e^(−μ) μ^(n−k)/(n−k)!.",
              "That is e^(−(λ+μ))/n! · Σ C(n, k) λ^k μ^(n−k), and by the binomial theorem the sum is (λ + μ)^n.",
              "So P(X + Y = n) = e^(−(λ+μ)) (λ + μ)^n/n!, the Poisson(λ + μ) mass function.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by moment generating functions",
            answer: [
              "A Poisson(λ) variable has MGF e^(λ(e^t − 1)).",
              "X and Y are independent, so M_{X+Y}(t) = M_X(t) M_Y(t) = e^(λ(e^t − 1)) e^(μ(e^t − 1)) = e^((λ+μ)(e^t − 1)).",
              "That is the MGF of Poisson(λ + μ), finite for every t, and an MGF finite near 0 settles the law, so X + Y ~ Poisson(λ + μ).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the reasons left out",
            answer: [
              "P(X + Y = n) = Σ_{k=0}^{n} P(X = k) P(Y = n − k)",
              "= Σ e^(−λ) λ^k/k! · e^(−μ) μ^(n−k)/(n−k)! = e^(−(λ+μ))/n! · Σ C(n, k) λ^k μ^(n−k)",
              "= e^(−(λ+μ)) (λ + μ)^n/n!, so X + Y is Poisson(λ + μ).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the mean taken for the law",
            answer: [
              "E[X + Y] = E[X] + E[Y] = λ + μ by linearity.",
              "A variable with mean λ + μ is Poisson(λ + μ), so X + Y ~ Poisson(λ + μ).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Split the event X + Y = n by the value of X.",
          "After multiplying out, look for the binomial theorem.",
        ],
      },
    ),
  }),

  // Moment generating functions.
  written({
    id: "mgf-value",
    concept: "prob.mgf",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "pt-mgf",
    prompt:
      "$X$ is 0, 1 or 2, with chances $\\tfrac12$, $\\tfrac14$ and $\\tfrac14$. What is its moment generating function at $t = \\ln 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.75", "1.5", "4"],
    explanation: "M(ln 2) = E[e^(X ln 2)] = E[2^X] = 1/2 × 1 + 1/4 × 2 + 1/4 × 4 = 2.",
    hints: ["e^(t x) with t = ln 2 is 2^x.", "Average 2^X over the law."],
    check: probpy("E({0: F(1, 2), 1: F(1, 4), 2: F(1, 4)}, lambda v: math.exp(math.log(2) * v))"),
  }),
  written({
    id: "mgf-binomial-mean",
    concept: "prob.mgf",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-mgf",
    prompt: "$X$ has moment generating function $M(t) = (0.2 + 0.8e^t)^{10}$. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["0.8", "10", "1.6"],
    explanation:
      "This is the MGF of Binomial(10, 0.8), whose mean is 10 × 0.8 = 8. Directly, M′(0) = 10 × 0.8 × 1⁹ = 8.",
    hints: ["Which family has an MGF of this form?", "Or differentiate once and put t = 0."],
    check: probpy("E(binom(10, F(8, 10)))"),
  }),
  written({
    id: "mgf-poisson-var",
    concept: "prob.mgf",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-mgf",
    prompt: "$X$ has moment generating function $M(t) = e^{3(e^t - 1)}$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["9", "6", "1.732"],
    explanation: "This is the MGF of a Poisson with mean 3, and a Poisson's variance equals its mean: 3.",
    hints: ["Which family has MGF e^(λ(e^t − 1))?", "Its mean and variance are equal."],
    check: probpy("sum(k * k * pois(3, k) for k in range(80)) - sum(k * pois(3, k) for k in range(80)) ** 2"),
  }),
  written({
    id: "mgf-normal-sd",
    concept: "prob.mgf",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-mgf",
    prompt: "$X$ has moment generating function $M(t) = e^{2t + 8t^2}$. What is the standard deviation of $X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["8", "16", "2.828"],
    explanation: "A normal's MGF is e^(μt + σ²t²/2), so σ²/2 = 8, σ² = 16 and σ = 4.",
    hints: ["Match the exponent to μt + σ²t²/2.", "Mind the half."],
    // ln M is quadratic, so its second difference at 0 is its second derivative, the variance.
    check: probpy("math.sqrt((lambda L: L(1) + L(-1) - 2 * L(0))(lambda t: math.log(math.exp(2 * t + 8 * t * t))))"),
  }),
  written({
    id: "mgf-exp-second",
    concept: "prob.mgf",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pt-mgf",
    prompt:
      "$X$ is exponential with rate 2, with moment generating function $M(t) = 2/(2 - t)$ for $t < 2$. What is $E[X^2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.25", "1", "4"],
    explanation: "M″(t) = 4/(2 − t)³, so E[X²] = M″(0) = 4/8 = 0.5.",
    hints: ["Differentiate M twice.", "Then put t = 0."],
    check: probpy("mean_of(lambda x: x * 2 * math.exp(-2 * x), 0, 40)"),
  }),
  written({
    id: "mgf-linear",
    concept: "prob.mgf",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pt-mgf",
    prompt: "$X$ has moment generating function $M_X(t) = e^{t^2/2}$, and $Y = 3X + 1$. What is $\\ln M_Y(1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.5 },
    explanation: "M_Y(t) = e^t M_X(3t) = e^(t + 9t²/2), so ln M_Y(1) = 1 + 4.5 = 5.5.",
    hints: ["M_{aX + b}(t) = e^(bt) M_X(at).", "Take the logarithm of the exponential."],
    check: probpy(`math.log(mass(lambda x: math.exp(3 * x + 1) * ${normal(0, 1)}(x), -20, 26))`),
  }),
  written({
    id: "mgf-binomial-sum",
    concept: "prob.mgf",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-mgf",
    prompt:
      "$X \\sim \\text{Binomial}(4, \\tfrac13)$ and $Y \\sim \\text{Binomial}(5, \\tfrac13)$ are independent. Name the law of $X + Y$ from its moment generating function, and find $P(X + Y = 2)$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{512}{2187}" },
    explanation:
      "M_X(t) M_Y(t) = (2/3 + e^t/3)⁴ (2/3 + e^t/3)⁵ = (2/3 + e^t/3)⁹, the MGF of Binomial(9, 1/3). So P(X + Y = 2) = C(9, 2) (1/3)² (2/3)⁷ = 36 × 128/19683 = 512/2187.",
    hints: ["Multiply the two MGFs.", "Read off n and p, then use the binomial mass function."],
    check: probpyq("conv(binom(4, F(1, 3)), binom(5, F(1, 3)))[2]"),
  }),
  written({
    id: "mgf-uniform-moment",
    concept: "prob.mgf",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pt-mgf",
    prompt:
      "$X$ is uniform on $[0, 1]$, with moment generating function $M(t) = (e^t - 1)/t$. Expand $M$ as a power series in $t$, and read off $E[X^4]$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{5}" },
    explanation: "(e^t − 1)/t = Σ t^n/(n + 1)!, and the coefficient of t⁴ is E[X⁴]/4!. So E[X⁴] = 4!/5! = 1/5.",
    hints: ["Write e^t − 1 as a series and divide by t.", "M(t) = Σ E[X^n] t^n/n!."],
    check: probpyq("pint([0, 0, 0, 0, 1], 0, 1)"),
  }),
  written({
    id: "mgf-copies",
    concept: "prob.mgf",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "pt-mgf",
    prompt:
      "$X$ has moment generating function $\\tfrac12(e^t + e^{2t})$, and $S$ is the sum of three independent copies of $X$. Expand the MGF of $S$ to find $P(S = 4)$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{8}" },
    explanation:
      "M_S(t) = (e^t + e^(2t))³/8 = e^(3t) (1 + e^t)³/8 = (e^(3t) + 3e^(4t) + 3e^(5t) + e^(6t))/8. The coefficient of e^(4t) is P(S = 4) = 3/8.",
    hints: ["The MGF of the sum is the cube.", "The weight on e^(kt) is P(S = k)."],
    check: probpyq("(lambda B: conv(conv(B, B), B))({1: F(1, 2), 2: F(1, 2)})[4]"),
  }),
  written({
    id: "mgf-code",
    concept: "prob.mgf",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pt-mgf",
    prompt:
      "Define `mgf(p)`, which returns the moment generating function of the law `p` (a dictionary from values to chances) as a function of $t$, and `mean_and_variance(M, h=1e-4)`, which estimates $E[X]$ and $\\operatorname{Var} X$ from an MGF `M` by differences at $t = 0$: $M'(0) \\approx (M(h) - M(-h))/2h$ and $M''(0) \\approx (M(h) - 2M(0) + M(-h))/h^2$.",
    question: {
      kind: "code",
      fileName: "mgf.py",
      starterCode: `import math


def mgf(p):
    return lambda t: 1


def mean_and_variance(M, h=1e-4):
    return 0, 0
`,
      tests: `import math
from fractions import Fraction as F


def die():
    return {x: F(1, 6) for x in range(1, 7)}


def test_the_mgf_of_a_die():
    M = mgf(die())
    expect_close(M(0), 1, 1e-12)
    expect_close(M(math.log(2)), 21, 1e-9)


def test_the_exponential():
    m, v = mean_and_variance(lambda t: 2 / (2 - t))
    expect_close(m, 0.5, 1e-5)
    expect_close(v, 0.25, 1e-5)


def test_a_poisson():
    m, v = mean_and_variance(lambda t: math.exp(3 * (math.exp(t) - 1)))
    expect_close(m, 3, 1e-5)
    expect_close(v, 3, 1e-5)


def test_two_dice_from_the_product():
    M = mgf(die())
    m, v = mean_and_variance(lambda t: M(t) ** 2)
    expect_close(m, 7, 1e-4)
    expect_close(v, 35 / 6, 1e-4)
`,
    },
    solution: `import math


def mgf(p):
    return lambda t: sum(q * math.exp(t * x) for x, q in p.items())


def mean_and_variance(M, h=1e-4):
    mean = (M(h) - M(-h)) / (2 * h)
    second = (M(h) - 2 * M(0) + M(-h)) / h ** 2
    return mean, second - mean ** 2
`,
    hints: ["M(t) averages e^(t x) over the law.", "The variance is the second moment less the square of the first."],
  }),
];
