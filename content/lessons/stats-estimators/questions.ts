import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** Every sample of n throws of an s-sided die, as Python, for the checks. */
const throws = (n: number, s = 6) => `list(itertools.product(range(1, ${s + 1}), repeat=${n}))`;

/** The questions written for Estimators and their sampling distributions. */
export const questions = [
  // Sampling distributions.
  written({
    id: "se-sampling-mean-two",
    concept: "stats.sampling-distribution",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "se-sampling",
    prompt: "Two fair dice are thrown and $\\bar X$ is the mean of the two. What is $P(\\bar X = 4)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{36}" },
    wrong: ["\\frac{1}{6}", "\\frac{1}{36}", "\\frac{1}{12}"],
    explanation: "X̄ = 4 when the total is 8: (2, 6), (3, 5), (4, 4), (5, 3) and (6, 2), 5 of 36 outcomes. So 5/36.",
    hints: ["X̄ = 4 means the total is 8.", "Count the outcomes of two dice with total 8."],
    check: statpyq(`prob(lambda a, b: F(a + b, 2) == 4, ${throws(2)})`),
  }),
  written({
    id: "se-sampling-max",
    concept: "stats.sampling-distribution",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-sampling",
    prompt: "Three fair dice are thrown. What is the chance that the largest of the three is at most 4?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{27}" },
    wrong: ["\\frac{2}{3}", "\\frac{4}{9}", "\\frac{19}{27}"],
    explanation: "The largest is at most 4 exactly when all three are, which has chance (4/6)³ = 8/27.",
    hints: ["When is the largest at most 4?", "Every throw must be at most 4."],
    check: statpyq(`prob(lambda a, b, c: max(a, b, c) <= 4, ${throws(3)})`),
  }),
  written({
    id: "se-sampling-proportion",
    concept: "stats.sampling-distribution",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "se-sampling",
    prompt:
      "A coin with chance 0.3 of heads is tossed 4 times, and $\\hat p$ is the fraction of heads. What is $P(\\hat p = 0.5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2646 },
    wrong: ["0.5", "0.0441", "0.09"],
    explanation:
      "p̂ = 0.5 means 2 heads in 4 tosses, a binomial chance: C(4, 2) × 0.3² × 0.7² = 6 × 0.09 × 0.49 = 0.2646.",
    hints: ["p̂ = 0.5 means exactly 2 heads.", "Use the binomial mass function."],
    check: statpy("binom(4, F(3, 10))[2]"),
  }),
  written({
    id: "se-sampling-min",
    concept: "stats.sampling-distribution",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "se-sampling",
    prompt: "Two fair dice are thrown. What is the chance that the smaller of the two is 1?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{11}{36}" },
    wrong: ["\\frac{1}{6}", "\\frac{1}{36}", "\\frac{25}{36}"],
    explanation:
      "The smaller is 1 unless both dice avoid 1, which has chance (5/6)² = 25/36, so the chance is 1 − 25/36 = 11/36.",
    hints: ["Find the chance that the smaller is not 1.", "That needs both dice to avoid 1."],
    check: statpyq(`prob(lambda a, b: min(a, b) == 1, ${throws(2)})`),
  }),
  written({
    id: "se-sampling-clt",
    concept: "stats.sampling-distribution",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "se-sampling",
    prompt:
      "Draws have mean 50 and standard deviation 10. By the central limit theorem, about what chance has the mean of 100 draws of lying between 49 and 51? Give it to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.683, tolerance: 0.0005 },
    wrong: ["0.954", "0.997", "0.08"],
    explanation:
      "The mean of 100 draws is close to normal with mean 50 and standard deviation 10/√100 = 1, so the chance of landing within 1 of 50 is about P(|Z| < 1) = 0.683.",
    hints: ["Find the standard deviation of the mean first.", "How many standard deviations is 1 from 50?"],
    check: statpyr("2 * Phi(1) - 1", 3),
  }),
  written({
    id: "se-sampling-range",
    concept: "stats.sampling-distribution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "se-sampling",
    prompt:
      "Two fair dice are thrown. What is the expected value of the larger minus the smaller? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{35}{18}" },
    explanation:
      "The difference is 0 for 6 outcomes, and k for 2(6 − k) outcomes when k = 1, …, 5, so its mean is (10 + 16 + 18 + 16 + 10)/36 = 70/36 = 35/18.",
    hints: ["Count the outcomes with each difference from 0 to 5.", "A difference of k happens in 2(6 − k) ways."],
    check: statpyq(`E(law(lambda a, b: abs(a - b), ${throws(2)}))`),
  }),
  written({
    id: "se-sampling-max-exact",
    concept: "stats.sampling-distribution",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "se-sampling",
    prompt: "Four fair dice are thrown. What is the chance that the largest is exactly 5? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{41}{144}" },
    explanation: "P(M = 5) = P(M ≤ 5) − P(M ≤ 4) = (5/6)⁴ − (4/6)⁴ = (625 − 256)/1296 = 369/1296 = 41/144.",
    hints: ["P(M = k) = P(M ≤ k) − P(M ≤ k − 1).", "P(M ≤ k) = (k/6)⁴."],
    check: statpyq(`prob(lambda *w: max(w) == 5, ${throws(4)})`),
  }),
  written({
    id: "se-sampling-median",
    concept: "stats.sampling-distribution",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "se-sampling",
    prompt: "Three fair dice are thrown. What is the chance that the median of the three is 6? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{27}" },
    explanation:
      "The median of three is 6 when at least two show 6: exactly two in 3 × 5 = 15 ways, all three in 1 way, so 16/216 = 2/27.",
    hints: ["When is the middle of three values a 6?", "At least two of the dice must show 6."],
    check: statpyq(`prob(lambda *w: sorted(w)[1] == 6, ${throws(3)})`),
  }),
  written({
    id: "se-sampling-code",
    concept: "stats.sampling-distribution",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "se-sampling",
    prompt:
      "Define `sampling_distribution(values, n, statistic)`: the law of `statistic(sample)` over every sample of `n` draws, with replacement, from the equally likely `values`, as a dictionary from each value of the statistic to its `Fraction` chance. Use `itertools.product`.",
    question: {
      kind: "code",
      fileName: "sampling.py",
      starterCode: `import itertools
from fractions import Fraction


def sampling_distribution(values, n, statistic):
    return {}
`,
      tests: `from fractions import Fraction as F


def mean(xs):
    return F(sum(xs), len(xs))


def test_the_mean_of_two_dice():
    law = sampling_distribution(range(1, 7), 2, mean)
    expect_equal(law[F(7, 2)], F(1, 6))
    expect_equal(law[1], F(1, 36))
    expect_equal(sum(law.values()), 1)


def test_the_largest_of_three_dice():
    law = sampling_distribution(range(1, 7), 3, max)
    expect_equal(law[6], F(91, 216))
    expect_equal(len(law), 6)


def test_a_coin():
    law = sampling_distribution([0, 1], 4, sum)
    expect_equal(law, {0: F(1, 16), 1: F(1, 4), 2: F(3, 8), 3: F(1, 4), 4: F(1, 16)})
`,
    },
    solution: `import itertools
from fractions import Fraction


def sampling_distribution(values, n, statistic):
    values = list(values)
    samples = list(itertools.product(values, repeat=n))
    law = {}
    for sample in samples:
        t = statistic(sample)
        law[t] = law.get(t, 0) + Fraction(1, len(samples))
    return law
`,
    hints: [
      "`itertools.product(values, repeat=n)` gives every sample of n draws.",
      "Each sample has chance 1 over the number of samples.",
    ],
  }),

  // The standard error.
  written({
    id: "se-error-basic",
    concept: "stats.standard-error",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "se-error",
    prompt: "Draws have standard deviation 12. What is the standard error of the mean of 36 draws?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.333", "4", "72"],
    explanation: "SE = σ/√n = 12/√36 = 12/6 = 2.",
    hints: ["The standard error is σ/√n.", "Divide by the square root of n, not by n."],
    check: statpy("math.sqrt(F(12) ** 2 / 36)"),
  }),
  written({
    id: "se-error-more-data",
    concept: "stats.standard-error",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "se-error",
    prompt: "With 400 examples, a mean has standard error 0.02. What standard error would 1600 examples give?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.01 },
    wrong: ["0.005", "0.04", "0.08"],
    explanation: "Four times the data divides the standard error by √4 = 2: 0.01.",
    hints: ["The standard error falls like 1/√n.", "1600 is 4 × 400."],
    check: statpy("F(2, 100) * math.sqrt(F(400, 1600))"),
  }),
  written({
    id: "se-error-accuracy",
    concept: "stats.standard-error",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "se-error",
    prompt:
      "A model answers 800 of 1000 test questions correctly. What is the estimated standard error of its accuracy, $\\sqrt{\\hat p(1 - \\hat p)/n}$? Give it to 4 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0126, tolerance: 0.00005 },
    wrong: ["0.16", "0.0004", "0.0005"],
    explanation: "√(0.8 × 0.2/1000) = √0.00016 ≈ 0.0126, so the accuracy is 0.80 give or take about 0.013.",
    hints: ["p̂ = 0.8.", "Divide p̂(1 − p̂) by n before taking the square root."],
    check: statpyr("math.sqrt(F(8, 10) * F(2, 10) / 1000)", 4),
  }),
  written({
    id: "se-error-how-many",
    concept: "stats.standard-error",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-error",
    prompt: "Draws have standard deviation 5. How many are needed for the standard error of their mean to be 0.5?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["10", "20", "50"],
    explanation: "5/√n = 0.5 gives √n = 10, so n = 100.",
    hints: ["Solve σ/√n = 0.5 for √n first.", "Then square it."],
    check: statpy("min(n for n in range(1, 1000) if F(5) ** 2 / n <= F(1, 2) ** 2)"),
  }),
  written({
    id: "se-error-estimated",
    concept: "stats.standard-error",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "se-error",
    prompt:
      "A sample of 16 values has standard deviation $s = 8$, dividing by $n - 1$. What is the estimated standard error of its mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.5", "4", "128"],
    explanation: "s/√n = 8/√16 = 8/4 = 2.",
    hints: ["The estimated standard error is s/√n.", "√16 = 4."],
    check: statpy("8 / math.sqrt(16)"),
  }),
  written({
    id: "se-error-worst-case",
    concept: "stats.standard-error",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "se-error",
    prompt:
      "An accuracy is estimated from $n$ questions. Whatever the true accuracy, its standard error $\\sqrt{p(1 - p)/n}$ is at most $0.5/\\sqrt n$. What is the least $n$ that makes this at most 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 2500 },
    explanation: "0.5/√n ≤ 0.01 needs √n ≥ 50, so n ≥ 2500.",
    hints: ["p(1 − p) is largest at p = 1/2.", "Solve 0.5/√n ≤ 0.01."],
    check: statpy("min(n for n in range(1, 10000) if F(1, 4) / n <= F(1, 100) ** 2)"),
  }),
  written({
    id: "se-error-difference",
    concept: "stats.standard-error",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "se-error",
    prompt:
      "Two models are scored on separate test sets of 2500 questions each, with accuracies 0.80 and 0.82. The standard error of the difference of two independent estimates is $\\sqrt{\\text{SE}_1^2 + \\text{SE}_2^2}$. What is it here, to 4 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0111, tolerance: 0.00005 },
    explanation:
      "SE₁² = 0.8 × 0.2/2500 = 0.000064 and SE₂² = 0.82 × 0.18/2500 = 0.00005904, so the standard error of the difference is √0.00012304 ≈ 0.0111. The gap of 0.02 is under two of them.",
    hints: ["Work out each squared standard error, p(1 − p)/n.", "Variances of independent estimates add."],
    check: statpyr("math.sqrt(F(8, 10) * F(2, 10) / 2500 + F(82, 100) * F(18, 100) / 2500)", 4),
  }),
  written({
    id: "se-error-from-sample",
    concept: "stats.standard-error",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "se-error",
    prompt:
      "A sample is 2, 4, 6, 8 and 10. Using the sample standard deviation, dividing by $n - 1$, what is the estimated standard error of its mean, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.414, tolerance: 0.0005 },
    explanation:
      "The mean is 6 and the squared deviations add up to 40, so s² = 40/4 = 10, and the standard error is √(10/5) = √2 ≈ 1.414.",
    hints: ["Find s² = Σ(x − x̄)²/(n − 1).", "Then √(s²/n)."],
    check: statpyr("math.sqrt(svar([2, 4, 6, 8, 10]) / 5)", 3),
  }),
  written({
    id: "se-error-code",
    concept: "stats.standard-error",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "se-error",
    prompt:
      "Define `standard_error(xs)`, the estimated standard error $s/\\sqrt n$ of the mean, with $s$ dividing by $n - 1$, raising `ValueError` for fewer than 2 values; and `draws_needed(sd, target)`, the least whole $n$ with $\\text{sd}/\\sqrt n \\le \\text{target}$.",
    question: {
      kind: "code",
      fileName: "errors.py",
      starterCode: `def standard_error(xs):
    return 0


def draws_needed(sd, target):
    return 1
`,
      tests: `import math
import statistics


def test_the_standard_error():
    expect_close(standard_error([2, 4, 6, 8, 10]), math.sqrt(2))
    xs = [3.1, 2.7, 3.3, 2.9, 3.0, 3.4]
    expect_close(standard_error(xs), statistics.stdev(xs) / math.sqrt(len(xs)))


def test_too_few_values():
    with expect_raises(ValueError):
        standard_error([5])


def test_draws_needed():
    expect_equal(draws_needed(5, 0.5), 100)
    expect_equal(draws_needed(12, 2), 36)
    expect_equal(draws_needed(1, 0.3), 12)
`,
    },
    solution: `import math


def standard_error(xs):
    n = len(xs)
    if n < 2:
        raise ValueError("need at least two values")
    m = sum(xs) / n
    s2 = sum((x - m) ** 2 for x in xs) / (n - 1)
    return math.sqrt(s2 / n)


def draws_needed(sd, target):
    n = math.ceil((sd / target) ** 2 - 1e-9)
    while sd / math.sqrt(n) > target:
        n += 1
    return max(n, 1)
`,
    hints: [
      "Divide the sum of squared deviations by n − 1, then take √(s²/n).",
      "sd/√n ≤ target means n ≥ (sd/target)²; round up.",
    ],
  }),

  // Bias, variance and mean squared error.
  written({
    id: "se-bias-mse",
    concept: "stats.bias-variance",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "se-bias",
    prompt: "An estimator has bias 0.3 and variance 0.16. What is its mean squared error?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.46", "0.07", "0.5"],
    explanation: "MSE = variance + bias² = 0.16 + 0.09 = 0.25.",
    hints: ["MSE = Var + bias².", "Square the bias."],
    check: statpy("F(16, 100) + F(3, 10) ** 2"),
  }),
  written({
    id: "se-bias-two-of-n",
    concept: "stats.bias-variance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-bias",
    prompt: "Draws $X_1, X_2, \\dots$ have mean 6. What is the bias of $(X_1 + X_2)/3$ as an estimator of the mean?",
    question: { kind: "number" },
    key: { kind: "number", value: -2 },
    wrong: ["2", "0", "-4"],
    explanation: "E[(X₁ + X₂)/3] = (6 + 6)/3 = 4, so the bias is 4 − 6 = −2.",
    hints: ["Use linearity of expectation.", "Bias = E[estimator] − true value."],
    check: statpy("F(6 + 6, 3) - 6"),
  }),
  written({
    id: "se-bias-half",
    concept: "stats.bias-variance",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "se-bias",
    prompt:
      "$T$ is an unbiased estimator of $\\theta$ with variance 4. What is the mean squared error of $T/2$ as an estimator of $\\theta$, when $\\theta = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "3"],
    explanation: "T/2 has variance 4/4 = 1 and mean θ/2 = 1, a bias of −1, so its MSE is 1 + 1 = 2.",
    hints: ["Var(T/2) = Var(T)/4.", "E[T/2] = θ/2, so find the bias at θ = 2."],
    check: statpy("F(4, 4) + (F(2, 2) - 2) ** 2"),
  }),
  written({
    id: "se-bias-compare",
    concept: "stats.bias-variance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "se-bias",
    prompt:
      "Estimator A is unbiased with variance 0.5. Estimator B has bias 0.4 and variance 0.3. What is the smaller of their two mean squared errors?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.46 },
    wrong: ["0.5", "0.3", "0.7"],
    explanation: "A's MSE is 0.5; B's is 0.3 + 0.4² = 0.46. B, though biased, has the smaller one.",
    hints: ["MSE = Var + bias² for each.", "An unbiased estimator's MSE is its variance."],
    check: statpy("min(F(1, 2), F(3, 10) + F(4, 10) ** 2)"),
  }),
  written({
    id: "se-bias-faces",
    concept: "stats.bias-variance",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "se-bias",
    prompt:
      "A die has 10 faces numbered 1 to 10. Two throws are made. What is the expected value of the larger throw? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{143}{20}" },
    wrong: ["\\frac{11}{2}", "10", "\\frac{20}{3}"],
    explanation:
      "P(M ≥ k) = 1 − ((k − 1)/10)², and E[M] = Σ P(M ≥ k) for k = 1 to 10 = 10 − (0 + 1 + 4 + … + 81)/100 = 10 − 2.85 = 7.15 = 143/20: biased low as an estimate of 10.",
    hints: ["E[M] = Σ P(M ≥ k).", "P(M ≥ k) = 1 − P(both throws < k)."],
    check: statpyq(`E(law(lambda a, b: max(a, b), ${throws(2, 10)}))`),
  }),
  written({
    id: "se-bias-shrink",
    concept: "stats.bias-variance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "se-bias",
    prompt:
      "$\\bar X$ is the mean of 10 draws with variance 20, and the true mean is 3. What is the mean squared error of $0.8\\bar X$ as an estimator of the mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.64 },
    explanation:
      "Var X̄ = 20/10 = 2, so Var(0.8X̄) = 0.64 × 2 = 1.28. Its bias is 0.8 × 3 − 3 = −0.6, so its MSE is 1.28 + 0.36 = 1.64, less than X̄'s 2.",
    hints: ["Find Var X̄ first.", "Then the variance and bias of 0.8X̄."],
    check: statpy("F(8, 10) ** 2 * F(20, 10) + (F(8, 10) * 3 - 3) ** 2"),
  }),
  written({
    id: "se-bias-best-shrink",
    concept: "stats.bias-variance",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "se-bias",
    prompt:
      "For the estimator $c\\bar X$ of $\\mu$, with $\\operatorname{Var} \\bar X = 2$ and $\\mu = 3$, the mean squared error is $2c^2 + 9(c - 1)^2$. Which $c$ makes it least? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{9}{11}" },
    explanation: "The derivative 4c + 18(c − 1) is 0 when 22c = 18, so c = 9/11: shrink by a little under a fifth.",
    hints: ["Differentiate with respect to c.", "Set the derivative to 0."],
    check: statpyq("F(9, 9 + 2)"),
  }),
  written({
    id: "se-bias-uniform",
    concept: "stats.bias-variance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "se-bias",
    prompt:
      "$X_1, \\dots, X_{12}$ are uniform on $[0, \\theta]$, so each has mean $\\theta/2$ and variance $\\theta^2/12$. What is the mean squared error of $2\\bar X$ as an estimator of $\\theta$ when $\\theta = 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation: "2X̄ has mean θ, so it is unbiased, and its MSE is its variance: 4 × (θ²/12)/12 = 4 × 3/12 = 1.",
    hints: ["Is 2X̄ biased?", "Var(2X̄) = 4 Var(X)/n."],
    check: statpy("4 * (F(6) ** 2 / 12) / 12"),
  }),
  written({
    id: "se-bias-code",
    concept: "stats.bias-variance",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "se-bias",
    prompt:
      "A law is a dictionary from each value of one draw to its `Fraction` chance. Define `bias_and_mse(law, n, estimator, theta)`: the exact bias and mean squared error, as `Fraction`s, of `estimator(sample)` as an estimate of `theta`, over every sample of `n` independent draws.",
    question: {
      kind: "code",
      fileName: "estimators.py",
      starterCode: `import itertools
from fractions import Fraction


def bias_and_mse(law, n, estimator, theta):
    return Fraction(0), Fraction(0)
`,
      tests: `from fractions import Fraction as F


def die(faces):
    return {k: F(1, faces) for k in range(1, faces + 1)}


def test_twice_the_mean_less_one_is_unbiased():
    bias, mse = bias_and_mse(die(6), 2, lambda s: F(2 * sum(s), len(s)) - 1, 6)
    expect_equal(bias, 0)
    expect_equal(mse, F(35, 6))


def test_the_largest_is_biased_low():
    bias, mse = bias_and_mse(die(6), 2, max, 6)
    expect_equal(bias, F(161, 36) - 6)
    expect_equal(mse, F(155, 36))


def test_an_unfair_coin():
    bias, mse = bias_and_mse({0: F(3, 4), 1: F(1, 4)}, 3, lambda s: F(sum(s), 3), F(1, 4))
    expect_equal(bias, 0)
    expect_equal(mse, F(1, 16))
`,
    },
    solution: `import itertools
from fractions import Fraction


def bias_and_mse(law, n, estimator, theta):
    mean = Fraction(0)
    square = Fraction(0)
    for sample in itertools.product(law, repeat=n):
        p = Fraction(1)
        for x in sample:
            p *= law[x]
        t = estimator(sample)
        mean += p * t
        square += p * (t - theta) ** 2
    return mean - theta, square
`,
    hints: [
      "`itertools.product(law, repeat=n)` gives every sample; its chance is the product of its draws' chances.",
      "Accumulate E[T] and E[(T − θ)²] together.",
    ],
  }),

  // Consistency and the n − 1.
  written({
    id: "se-consistency-expected",
    concept: "stats.consistency",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-consistency",
    prompt:
      "Draws have variance 9. What is the expected value of the variance estimate that divides by $n$, for samples of 10?",
    question: { kind: "number" },
    key: { kind: "number", value: 8.1 },
    wrong: ["9", "10", "0.9"],
    explanation: "E[Σ(Xᵢ − X̄)²] = (n − 1)σ² = 81, and dividing by n = 10 gives 8.1, below the true 9.",
    hints: ["E[Σ(Xᵢ − X̄)²] = (n − 1)σ².", "Divide by n, not n − 1."],
    check: statpy("F(10 - 1, 10) * 9"),
  }),
  written({
    id: "se-consistency-bias",
    concept: "stats.consistency",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-consistency",
    prompt: "Draws have variance 20. What is the bias of the variance estimate that divides by $n$, for samples of 5?",
    question: { kind: "number" },
    key: { kind: "number", value: -4 },
    wrong: ["0", "4", "-5"],
    explanation: "Its mean is (n − 1)σ²/n = 16, so its bias is 16 − 20 = −4, which is −σ²/n.",
    hints: ["Its mean is (n − 1)σ²/n.", "Bias = mean − σ²."],
    check: statpy("F(5 - 1, 5) * 20 - 20"),
  }),
  written({
    id: "se-consistency-max-misses",
    concept: "stats.consistency",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "se-consistency",
    prompt:
      "A die with 6 faces is thrown 10 times. What is the chance that the largest throw is below 6, so the largest misses the number of faces? Give it to 4 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1615, tolerance: 0.00005 },
    wrong: ["0.8385", "0.8333", "0.0167"],
    explanation:
      "Every throw must avoid 6: (5/6)¹⁰ ≈ 0.1615. As n grows this tends to 0, which is why the largest is consistent.",
    hints: ["The largest is below 6 only if every throw is.", "Raise 5/6 to the 10th power."],
    check: statpyr("F(5, 6) ** 10", 4),
  }),
  written({
    id: "se-consistency-chebyshev",
    concept: "stats.consistency",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "se-consistency",
    prompt:
      "An unbiased estimator has variance $4/n$. What bound does Chebyshev's inequality give on $P(|\\hat\\theta - \\theta| \\ge 0.1)$ when $n = 10000$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.04 },
    wrong: ["0.0004", "0.4", "0.2"],
    explanation: "The variance is 4/10000 = 0.0004, and dividing by 0.1² = 0.01 gives 0.04.",
    hints: ["Chebyshev: variance/ε².", "ε² = 0.01."],
    check: statpy("F(4, 10000) / F(1, 10) ** 2"),
  }),
  written({
    id: "se-consistency-convert",
    concept: "stats.consistency",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "se-consistency",
    prompt:
      "From 5 values, the sample variance dividing by $n - 1$ is 12. What is the variance estimate dividing by $n$, from the same values?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.6 },
    wrong: ["15", "12", "10"],
    explanation: "The sum of squared deviations is 4 × 12 = 48, and 48/5 = 9.6.",
    hints: ["Recover Σ(x − x̄)² first.", "Then divide by n = 5."],
    check: statpy("4 * F(12) / 5"),
  }),
  written({
    id: "se-consistency-sum",
    concept: "stats.consistency",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "se-consistency",
    prompt: "Draws have variance 8. What is $E\\big[\\sum_{i=1}^5 (X_i - \\bar X)^2\\big]$ for samples of 5?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    explanation: "(n − 1)σ² = 4 × 8 = 32, not 5 × 8 = 40: one degree of freedom is spent on X̄.",
    hints: ["Not nσ².", "Use (n − 1)σ²."],
    check: statpy(
      `(lambda d: E(law(lambda *w: sum((x - F(sum(w), 5)) ** 2 for x in w), list(itertools.product(d, repeat=5)))))([-4, 0, 0, 4])`,
    ),
  }),
  written({
    id: "se-consistency-least-n",
    concept: "stats.consistency",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "se-consistency",
    prompt:
      "An estimator has bias $1/n$ and variance $2/n$. What is the least $n$ for which its mean squared error is at most 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 201 },
    explanation:
      "The MSE is 2/n + 1/n². At n = 200 it is 0.01 + 0.000025, just over; at n = 201 it is about 0.00997, under.",
    hints: ["MSE = Var + bias² = 2/n + 1/n².", "Try n near 200, where 2/n alone is 0.01."],
    check: statpy("min(n for n in range(1, 1000) if F(2, n) + F(1, n) ** 2 <= F(1, 100))"),
  }),
  written({
    id: "se-consistency-sd-biased",
    concept: "stats.consistency",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "se-consistency",
    prompt:
      "Two tosses of a fair coin are scored 1 for heads and 0 for tails, so each has standard deviation 0.5. $S$ is the sample standard deviation, dividing by $n - 1$. What is $E[S]$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.354, tolerance: 0.0005 },
    explanation:
      "With two values, S² = (X₁ − X₂)²/2, so S = |X₁ − X₂|/√2. The tosses differ with chance 1/2, so E[S] = 1/(2√2) ≈ 0.354, below σ = 0.5, although E[S²] = 1/4 exactly.",
    hints: ["With n = 2, S² = (X₁ − X₂)²/2.", "S is 1/√2 when the tosses differ, and 0 otherwise."],
    check: statpyr("E(law(lambda a, b: math.sqrt(svar([a, b])), list(itertools.product([0, 1], repeat=2))))", 3),
  }),
  written({
    id: "se-consistency-code",
    concept: "stats.consistency",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "se-consistency",
    prompt:
      "A law is a dictionary from each value of one draw to its `Fraction` chance. Define `expected_estimates(law, n)`: the exact expected values, as `Fraction`s, of the variance estimate dividing by $n$ and of the one dividing by $n - 1$, over every sample of `n` independent draws, returned as a pair.",
    question: {
      kind: "code",
      fileName: "variance.py",
      starterCode: `import itertools
from fractions import Fraction


def expected_estimates(law, n):
    return Fraction(0), Fraction(0)
`,
      tests: `from fractions import Fraction as F


def test_a_die():
    die = {k: F(1, 6) for k in range(1, 7)}
    by_n, by_n_less_1 = expected_estimates(die, 3)
    expect_equal(by_n_less_1, F(35, 12))
    expect_equal(by_n, F(35, 12) * F(2, 3))


def test_a_coin():
    by_n, by_n_less_1 = expected_estimates({0: F(1, 2), 1: F(1, 2)}, 2)
    expect_equal(by_n_less_1, F(1, 4))
    expect_equal(by_n, F(1, 8))
`,
    },
    solution: `import itertools
from fractions import Fraction


def expected_estimates(law, n):
    by_n = Fraction(0)
    by_n_less_1 = Fraction(0)
    for sample in itertools.product(law, repeat=n):
        p = Fraction(1)
        for x in sample:
            p *= law[x]
        m = Fraction(sum(sample), n)
        ss = sum((x - m) ** 2 for x in sample)
        by_n += p * ss / n
        by_n_less_1 += p * ss / (n - 1)
    return by_n, by_n_less_1
`,
    hints: [
      "Loop over every sample, with its chance the product of its draws' chances.",
      "Work out Σ(x − x̄)² once, and divide it by n and by n − 1.",
    ],
  }),

  // The proof.
  written({
    id: "se-sample-variance-prove",
    concept: "stats.consistency",
    mode: "reasoning",
    difficulty: 1,
    slot: "se-prove",
    ...proof(
      "$X_1, \\dots, X_n$ are independent, each with mean $\\mu$ and variance $\\sigma^2$, and $n \\ge 2$. Prove that $E\\big[\\sum_{i=1}^n (X_i - \\bar X)^2\\big] = (n - 1)\\sigma^2$, so that $S^2 = \\frac{1}{n-1}\\sum (X_i - \\bar X)^2$ is an unbiased estimator of $\\sigma^2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Rewrites the sum as Σ(Xᵢ − μ)² − n(X̄ − μ)², or as ΣXᵢ² − nX̄², and takes expectations of each part.",
            concepts: ["stats.consistency", "stats.spread"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reasons: E[(Xᵢ − μ)²] = σ²; E[(X̄ − μ)²] = Var X̄ = σ²/n by independence; and the identity from expanding (Xᵢ − μ) − (X̄ − μ) with Σ(Xᵢ − μ) = n(X̄ − μ). Or E[Xᵢ²] = σ² + μ² and E[X̄²] = σ²/n + μ².",
            concepts: ["stats.consistency", "stats.standard-error", "prob.variance"],
          },
          {
            criterion: "definitions",
            guide: "Uses unbiased as E[S²] = σ² for every μ and σ², and divides by n − 1, which needs n ≥ 2.",
            concepts: ["stats.bias-variance"],
          },
          {
            criterion: "conclusion",
            guide: "Gets nσ² − σ² = (n − 1)σ², and so E[S²] = σ².",
            concepts: ["stats.consistency"],
          },
        ],
        solution: [
          "Write $X_i - \\bar X = (X_i - \\mu) - (\\bar X - \\mu)$. Since $\\sum_i (X_i - \\mu) = n(\\bar X - \\mu)$,",
          "$\\sum (X_i - \\bar X)^2 = \\sum (X_i - \\mu)^2 - 2(\\bar X - \\mu)\\sum (X_i - \\mu) + n(\\bar X - \\mu)^2 = \\sum (X_i - \\mu)^2 - n(\\bar X - \\mu)^2$.",
          "Each $E[(X_i - \\mu)^2] = \\sigma^2$, so the first part has expectation $n\\sigma^2$.",
          "$E[\\bar X] = \\mu$, so $E[(\\bar X - \\mu)^2] = \\operatorname{Var} \\bar X = \\sigma^2/n$, the draws being independent; the second part has expectation $\\sigma^2$.",
          "So $E[\\sum (X_i - \\bar X)^2] = n\\sigma^2 - \\sigma^2 = (n - 1)\\sigma^2$, and dividing by $n - 1$, which is positive as $n \\ge 2$, gives $E[S^2] = \\sigma^2$: $S^2$ is unbiased. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Σ(Xᵢ − X̄)² = ΣXᵢ² − nX̄². E[Xᵢ²] = σ² + μ² and E[X̄²] = Var X̄ + μ² = σ²/n + μ², so the expectation is n(σ² + μ²) − n(σ²/n + μ²) = (n − 1)σ².",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Σ(Xᵢ − X̄)² = ΣXᵢ² − nX̄², expanding the square and using ΣXᵢ = nX̄.",
              "E[Xᵢ²] = Var Xᵢ + μ² = σ² + μ².",
              "E[X̄²] = Var X̄ + μ² = σ²/n + μ², as independent draws give Var X̄ = σ²/n.",
              "So E[Σ(Xᵢ − X̄)²] = n(σ² + μ²) − n(σ²/n + μ²) = (n − 1)σ².",
              "Hence E[S²] = σ², so S² is unbiased.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "Var X̄ not explained",
            answer: [
              "Σ(Xᵢ − X̄)² = Σ(Xᵢ − μ)² − n(X̄ − μ)².",
              "The first has mean nσ², and the second has mean n × σ²/n = σ².",
              "So the expectation is (n − 1)σ², and E[S²] = σ².",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the deviations from X̄ treated as deviations from μ",
            answer: [
              "Each (Xᵢ − X̄)² has expectation Var Xᵢ = σ².",
              "So E[Σ(Xᵢ − X̄)²] = nσ², and E[S²] = nσ²/(n − 1).",
              "This is close to σ² for large n.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the answer assumed",
            answer: [
              "We lose one degree of freedom estimating μ by X̄, so there are only n − 1 independent deviations.",
              "Each has expectation σ², so the sum has expectation (n − 1)σ², and E[S²] = σ².",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Expand the square, using ΣXᵢ = nX̄.",
          "You need E[Xᵢ²] and E[X̄²]; each is a variance plus a squared mean.",
        ],
      },
    ),
  }),
];
