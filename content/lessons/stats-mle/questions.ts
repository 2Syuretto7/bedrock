import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Maximum likelihood. */
export const questions = [
  // The likelihood.
  written({
    id: "ml-lik-sequence",
    concept: "stats.likelihood",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "ml-likelihood",
    prompt:
      "Three tosses of a coin come out heads, heads, tails. What is the likelihood of $p = 2/3$, where $p$ is the chance of heads?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{27}" },
    wrong: ["\\frac{2}{3}", "\\frac{8}{27}", "\\frac{4}{9}"],
    explanation: "The likelihood is the chance of the sequence: p × p × (1 − p) = (2/3)² × 1/3 = 4/27.",
    hints: ["Multiply the chance of each toss.", "A tail has chance 1 − p."],
    check: statpyq("math.prod(F(2, 3) if x == 1 else F(1, 3) for x in [1, 1, 0])"),
  }),
  written({
    id: "ml-lik-ratio",
    concept: "stats.likelihood",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ml-likelihood",
    prompt: "Four heads in five tosses. How many times as likely are the data if $p = 0.8$ as if $p = 0.5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.62144 },
    wrong: ["1.6", "6.5536", "0.3815"],
    explanation:
      "The ratio is (0.8⁴ × 0.2)/0.5⁵ = 0.08192/0.03125 = 2.62144. The binomial coefficient is the same for both and cancels.",
    hints: ["Write the chance of the data under each value of p.", "Divide; anything free of p cancels."],
    check: statpy('binom(5, F("0.8"))[4] / binom(5, F("0.5"))[4]'),
  }),
  written({
    id: "ml-lik-log",
    concept: "stats.likelihood",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ml-likelihood",
    prompt:
      "Each of 50 independent observations has chance 0.1 under a model. What is the natural logarithm of the likelihood, to two decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: -115.13, tolerance: 0.005 },
    wrong: ["-2.3", "5", "-50"],
    explanation: "The log-likelihood is a sum: 50 × log 0.1 = 50 × (−2.3026) = −115.13.",
    hints: ["The log of a product is the sum of the logs.", "Each observation adds log 0.1."],
    check: statpyr("sum(math.log(0.1) for _ in range(50))", 2),
  }),
  written({
    id: "ml-lik-count",
    concept: "stats.likelihood",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ml-likelihood",
    prompt:
      "Three heads in five tosses. Recorded as a count, the likelihood carries the binomial coefficient 10; recorded as a sequence, it does not. What is $L(0.6)/L(0.4)$ when only the count is recorded?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["15", "0.15", "2.25"],
    explanation:
      "(0.6³ × 0.4²)/(0.4³ × 0.6²) = 0.6/0.4 = 1.5. The coefficient 10 is in both and cancels, so the count and the sequence give the same ratio.",
    hints: ["The factor 10 appears in both likelihoods.", "Cancel what you can before multiplying."],
    check: statpy('binom(5, F("0.6"))[3] / binom(5, F("0.4"))[3]'),
  }),
  written({
    id: "ml-lik-density",
    concept: "stats.likelihood",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "ml-likelihood",
    prompt:
      "Waiting times of 1 and 3 minutes are independent draws with density $\\lambda e^{-\\lambda x}$. What is their likelihood at $\\lambda = 0.5$, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0338, tolerance: 0.00005 },
    wrong: ["0.1353", "0.25", "0.0677"],
    explanation: "L(0.5) = 0.5e^(−0.5) × 0.5e^(−1.5) = 0.25e^(−2) ≈ 0.0338.",
    hints: ["Multiply the density at each waiting time.", "Both factors of λ count, as do both exponentials."],
    check: statpyr("math.prod(0.5 * math.exp(-0.5 * x) for x in [1, 3])", 4),
  }),
  written({
    id: "ml-lik-loaded",
    concept: "stats.likelihood",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ml-likelihood",
    prompt:
      "A die is either fair, or loaded so that a six has chance 1/2 and each other face 1/10. Three throws show 6, 6 and 2. How many times as likely are these throws under the loaded die as under the fair one?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.4 },
    explanation: "Loaded: 1/2 × 1/2 × 1/10 = 1/40. Fair: (1/6)³ = 1/216. The ratio is 216/40 = 5.4.",
    hints: ["Work out the chance of the three throws under each die.", "Divide the loaded die's by the fair die's."],
    check: statpy("(F(1, 2) * F(1, 2) * F(1, 10)) / F(1, 6) ** 3"),
  }),
  written({
    id: "ml-lik-power",
    concept: "stats.likelihood",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "ml-likelihood",
    prompt:
      "A model gives each of 2000 words of a text chance 0.001, independently. The likelihood of the text is 10 to what power?",
    question: { kind: "number" },
    key: { kind: "number", value: -6000 },
    explanation:
      "log₁₀ L = 2000 × log₁₀ 0.001 = 2000 × (−3) = −6000, far below the smallest positive double, which is why programs add logarithms.",
    hints: ["Take logs to base 10.", "Each word adds log₁₀ 0.001 = −3."],
    check: statpy("round(sum(math.log10(0.001) for _ in range(2000)))"),
  }),
  written({
    id: "ml-lik-normal",
    concept: "stats.likelihood",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ml-likelihood",
    prompt:
      "One observation $x = 3$ comes from $N(\\mu, 1)$. What is $\\ell(2) - \\ell(0)$, the log-likelihood at $\\mu = 2$ less that at $\\mu = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "ℓ(μ) = −(3 − μ)²/2 plus a constant, so ℓ(2) − ℓ(0) = −1/2 + 9/2 = 4. The constant cancels in the difference.",
    hints: ["Write log f(3; μ) for the normal density.", "Only −(x − μ)²/2 depends on μ."],
    check: statpy("math.log(st.NormalDist(2, 1).pdf(3)) - math.log(st.NormalDist(0, 1).pdf(3))"),
  }),
  written({
    id: "ml-lik-code",
    concept: "stats.likelihood",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ml-likelihood",
    prompt:
      "Coin tosses are a list of 1s for heads and 0s for tails. Define `log_likelihood(tosses, p)`: the natural log of the chance of the sequence when heads has chance `p`, added up toss by toss so that it stays finite for long sequences. Return `-math.inf` when the data are impossible, as a head is when `p` is 0.",
    question: {
      kind: "code",
      fileName: "likelihood.py",
      starterCode: `import math


def log_likelihood(tosses, p):
    return 0.0
`,
      tests: `import math


def test_three_tosses():
    expect_close(log_likelihood([1, 1, 0], 2 / 3), math.log(4 / 27))


def test_a_long_sequence_stays_finite():
    expect_close(log_likelihood([1, 0] * 2500, 0.5), 5000 * math.log(0.5))


def test_impossible_and_certain_data():
    expect_equal(log_likelihood([1, 0], 0), -math.inf)
    expect_equal(log_likelihood([1, 1], 1), 0.0)
`,
    },
    solution: `import math


def log_likelihood(tosses, p):
    total = 0.0
    for x in tosses:
        q = p if x == 1 else 1 - p
        if q == 0:
            return -math.inf
        total += math.log(q)
    return total
`,
    hints: [
      "Multiplying 5000 chances of 0.5 gives 0.0 in floating point; add their logs instead.",
      "`math.log(0)` raises an error, so check for a chance of 0 first.",
    ],
  }),

  // Maximum likelihood estimates.
  written({
    id: "ml-mle-coin",
    concept: "stats.mle",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ml-mle",
    prompt: "A coin shows 26 heads in 40 tosses. What is the maximum likelihood estimate of $p$, the chance of heads?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.65 },
    wrong: ["0.5", "26", "0.35"],
    explanation: "For a coin the estimate is the proportion of heads: 26/40 = 0.65.",
    hints: ["The likelihood is p²⁶(1 − p)¹⁴.", "Its peak is at the proportion of heads."],
    check: statpyr("argmax(lambda p: 26 * math.log(p) + 14 * math.log(1 - p), 0.001, 0.999)", 4),
  }),
  written({
    id: "ml-mle-poisson",
    concept: "stats.mle",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ml-mle",
    prompt: "Counts of 1, 5, 2 and 8 are modelled as Poisson. What is the maximum likelihood estimate of $\\lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["16", "3.5", "0.25"],
    explanation: "Setting ℓ′(λ) = Σx/λ − n to 0 gives λ = x̄ = 16/4 = 4.",
    hints: ["ℓ(λ) = Σx log λ − nλ, plus a constant.", "Set its derivative to 0."],
    check: statpyr("argmax(lambda l: sum(x * math.log(l) - l for x in [1, 5, 2, 8]), 0.01, 20)", 4),
  }),
  written({
    id: "ml-mle-exponential",
    concept: "stats.mle",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ml-mle",
    prompt:
      "Waiting times of 2, 4, 6 and 8 minutes are modelled as exponential with rate $\\lambda$. What is the maximum likelihood estimate of $\\lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["5", "0.25", "0.05"],
    explanation: "ℓ′(λ) = n/λ − Σx = 4/λ − 20 is 0 at λ = 4/20 = 0.2, one over the mean wait of 5 minutes.",
    hints: ["ℓ(λ) = n log λ − λΣx.", "The rate is one over the mean."],
    check: statpyr("argmax(lambda l: sum(math.log(l) - l * x for x in [2, 4, 6, 8]), 0.001, 5)", 4),
  }),
  written({
    id: "ml-mle-uniform",
    concept: "stats.mle",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ml-mle",
    prompt:
      "Draws uniform on $[0, \\theta]$ come out 3.1, 7.4, 5.2 and 0.8. What is the maximum likelihood estimate of $\\theta$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7.4 },
    wrong: ["4.125", "8.25", "9.25"],
    explanation:
      "L(θ) = θ⁻⁴ for θ at least 7.4 and 0 below it, since a smaller θ cannot produce 7.4. It falls as θ grows, so it peaks at θ = 7.4.",
    hints: ["Which values of θ make the data possible at all?", "Among those, L(θ) = θ⁻ⁿ is largest for the smallest."],
    check: statpy(
      'min(t for t in (F(k, 100) for k in range(1, 2000)) if all(F(x) <= t for x in ["3.1", "7.4", "5.2", "0.8"]))',
    ),
  }),
  written({
    id: "ml-mle-invariance",
    concept: "stats.mle",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ml-mle",
    prompt:
      "The maximum likelihood estimate of a Poisson mean is 1.5. What is the maximum likelihood estimate of the chance of a count of at least 1, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7769, tolerance: 0.00005 },
    wrong: ["0.2231", "0.6667", "0.3347"],
    explanation: "By invariance it is 1 − e^(−λ̂) = 1 − e^(−1.5) ≈ 0.7769.",
    hints: ["The chance of at least 1 is 1 − P(X = 0) = 1 − e^(−λ).", "Put the estimate in for λ."],
    check: statpyr("1 - pois(1.5, 0)", 4),
  }),
  written({
    id: "ml-mle-geometric",
    concept: "stats.mle",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ml-mle",
    prompt:
      "A geometric law counts the trials up to and including the first success: $P(X = k) = (1-p)^{k-1}p$. Observations are 3, 1, 4 and 2. What is the maximum likelihood estimate of $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "The observations add up to 10, so ℓ(p) = 4 log p + 6 log(1 − p). Setting 4/p − 6/(1 − p) = 0 gives p = 4/10 = 0.4: successes over trials.",
    hints: ["Add the logs of the four chances.", "Collect the terms in log p and in log(1 − p), then differentiate."],
    check: statpyr(
      "argmax(lambda p: sum((k - 1) * math.log(1 - p) + math.log(p) for k in [3, 1, 4, 2]), 0.001, 0.999)",
      4,
    ),
  }),
  written({
    id: "ml-mle-power",
    concept: "stats.mle",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ml-mle",
    prompt:
      "Observations 1/2, 1/4 and 1/8 come from the density $\\theta x^{\\theta - 1}$ on $[0, 1]$, with $\\theta > 0$. What is the maximum likelihood estimate of $\\theta$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.721, tolerance: 0.0005 },
    explanation:
      "ℓ(θ) = 3 log θ + (θ − 1)Σ log x, and Σ log x = −6 log 2. Setting 3/θ − 6 log 2 = 0 gives θ = 1/(2 log 2) ≈ 0.721.",
    hints: ["ℓ(θ) = n log θ + (θ − 1)Σ log xᵢ.", "log(1/2) + log(1/4) + log(1/8) = −6 log 2."],
    check: statpyr("argmax(lambda t: sum(math.log(t * x ** (t - 1)) for x in [0.5, 0.25, 0.125]), 0.01, 10)", 3),
  }),
  written({
    id: "ml-mle-pooled",
    concept: "stats.mle",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ml-mle",
    prompt:
      "Three batches of 5 trials have 2, 3 and 4 successes, every trial succeeding with the same chance $p$, independently. What is the maximum likelihood estimate of $p$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation:
      "The likelihood is a product of three binomial chances, which up to constants is p⁹(1 − p)⁶: 9 successes in 15 trials. The estimate is 9/15 = 0.6.",
    hints: ["Multiply the three binomial likelihoods.", "Collect the powers of p and of 1 − p."],
    check: statpyr(
      "argmax(lambda p: sum(math.log(math.comb(5, k) * p ** k * (1 - p) ** (5 - k)) for k in [2, 3, 4]), 0.001, 0.999)",
      4,
    ),
  }),
  written({
    id: "ml-mle-code",
    concept: "stats.mle",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ml-mle",
    prompt:
      "The score of a concave log-likelihood is decreasing, so a maximum likelihood estimate is where it crosses 0. Define `solve_score(score, lo, hi)`: that crossing, by bisection, to within $10^{-10}$, given that `score(lo) > 0 > score(hi)`.",
    question: {
      kind: "code",
      fileName: "mle.py",
      starterCode: `def solve_score(score, lo, hi):
    return (lo + hi) / 2
`,
      tests: `import math


def test_a_coin():
    expect_close(solve_score(lambda p: 7 / p - 3 / (1 - p), 0.001, 0.999), 0.7, 1e-8)


def test_waiting_times():
    waits = [1, 3, 5]
    expect_close(solve_score(lambda l: len(waits) / l - sum(waits), 0.01, 10), 1 / 3, 1e-8)


def test_a_power_law():
    xs = [0.5, 0.5, 0.25]
    root = solve_score(lambda t: len(xs) / t + sum(math.log(x) for x in xs), 0.01, 10)
    expect_close(root, 3 / (4 * math.log(2)), 1e-8)
`,
    },
    solution: `def solve_score(score, lo, hi):
    while hi - lo > 1e-10:
        mid = (lo + hi) / 2
        if score(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
`,
    hints: [
      "Keep an interval whose left end has a positive score and whose right end a negative one.",
      "Halve it at the midpoint until it is shorter than 1e-10.",
    ],
  }),

  // Fisher information.
  written({
    id: "ml-fisher-coin",
    concept: "stats.fisher-information",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ml-fisher",
    prompt: "What is the Fisher information of one toss of a coin with $p = 0.2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6.25 },
    wrong: ["0.16", "5", "1.25"],
    explanation: "I(p) = 1/(p(1 − p)) = 1/(0.2 × 0.8) = 1/0.16 = 6.25.",
    hints: ["I(p) = 1/p + 1/(1 − p).", "Put p = 0.2 in."],
    check: statpy('-E({1: F("0.2"), 0: F("0.8")}, lambda x: -x / F("0.2") ** 2 - (1 - x) / F("0.8") ** 2)'),
  }),
  written({
    id: "ml-fisher-se-n",
    concept: "stats.fisher-information",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ml-fisher",
    prompt:
      "One observation carries Fisher information 4. About what standard error has the maximum likelihood estimate from 25 observations?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    wrong: ["0.04", "0.2", "0.01"],
    explanation: "25 observations carry 25 × 4 = 100, and the standard error is 1/√100 = 0.1.",
    hints: ["Information adds over independent observations.", "The standard error is 1/√(nI)."],
    check: statpy("1 / math.sqrt(25 * 4)"),
  }),
  written({
    id: "ml-fisher-poisson",
    concept: "stats.fisher-information",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ml-fisher",
    prompt:
      "For a Poisson count, the second derivative of $\\log f(x; \\lambda)$ in $\\lambda$ is $-x/\\lambda^2$. What is the Fisher information $I(\\lambda)$ at $\\lambda = 4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["4", "0.0625", "2"],
    explanation: "I(λ) = −E[−X/λ²] = E[X]/λ² = λ/λ² = 1/λ, which is 0.25 at λ = 4.",
    hints: ["Take minus the mean of the second derivative.", "E[X] = λ for a Poisson count."],
    check: statpy("-sum(pois(4, k) * (-k / 16) for k in range(200))"),
  }),
  written({
    id: "ml-fisher-se-coin",
    concept: "stats.fisher-information",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ml-fisher",
    prompt:
      "In 300 tosses a coin shows 180 heads. What standard error does Fisher information give $\\hat p$, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0283, tolerance: 0.00005 },
    wrong: ["0.0008", "0.0346", "0.0447"],
    explanation: "p̂ = 0.6 and I(p̂) = 1/0.24, so the standard error is √(0.24/300) = √0.0008 ≈ 0.0283.",
    hints: ["Find p̂ first.", "The standard error is √(p̂(1 − p̂)/n)."],
    check: statpyr(
      "1 / math.sqrt(300 * -E({1: F(3, 5), 0: F(2, 5)}, lambda x: -x / F(3, 5) ** 2 - (1 - x) / F(2, 5) ** 2))",
      4,
    ),
  }),
  written({
    id: "ml-fisher-score",
    concept: "stats.fisher-information",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ml-fisher",
    prompt: "Two tosses give a head and a tail. What is the sample's score $\\ell'(p)$ at $p = 1/4$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{3}" },
    wrong: ["0", "4", "\\frac{16}{3}"],
    explanation:
      "ℓ(p) = log p + log(1 − p), so ℓ′(p) = 1/p − 1/(1 − p) = 4 − 4/3 = 8/3. It is positive, so the likelihood still rises towards the estimate 1/2.",
    hints: ["Add the log-chances of the two tosses.", "Differentiate in p."],
    check: statpyq("F(1) / F(1, 4) - F(1) / (1 - F(1, 4))"),
  }),
  written({
    id: "ml-fisher-curvature",
    concept: "stats.fisher-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ml-fisher",
    prompt:
      "Near its peak at $\\hat\\theta = 2$, a log-likelihood is $\\ell(\\theta) \\approx c - 8(\\theta - 2)^2$. What standard error does its curvature give $\\hat\\theta$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation: "The observed information is −ℓ″ = 16, so the standard error is 1/√16 = 0.25.",
    hints: ["Differentiate twice.", "The standard error is one over the square root of the observed information."],
    check: statpy("1 / math.sqrt(2 * 8)"),
  }),
  written({
    id: "ml-fisher-size",
    concept: "stats.fisher-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ml-fisher",
    prompt:
      "A Poisson rate is thought to be near 4. How many observations make the standard error of $\\hat\\lambda$ at most 0.1?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    explanation: "I(λ) = 1/λ, so the standard error is √(λ/n). √(4/n) ≤ 0.1 needs 4/n ≤ 0.01, so n ≥ 400.",
    hints: ["The standard error is 1/√(nI(λ)) with I(λ) = 1/λ.", "Square both sides."],
    check: statpy("next(n for n in itertools.count(1) if F(4, n) <= F(1, 100))"),
  }),
  written({
    id: "ml-fisher-normal",
    concept: "stats.fisher-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ml-fisher",
    prompt:
      "For one observation from $N(\\mu, 9)$, with the variance known, $\\log f(x; \\mu) = -(x - \\mu)^2/18 + c$. What standard error does Fisher information give $\\hat\\mu$ from 36 observations?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "The second derivative in μ is −1/9 whatever x is, so I(μ) = 1/9 and 36 observations carry 4. The standard error is 1/√4 = 0.5, which is σ/√n = 3/6.",
    hints: ["Differentiate twice in μ.", "Then 1/√(nI)."],
    check: statpy("1 / math.sqrt(36 * F(1, 9))"),
  }),
  written({
    id: "ml-fisher-code",
    concept: "stats.fisher-information",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ml-fisher",
    prompt:
      "A law is a function `pmf(x, theta)` on the values `xs`. Define `fisher_information(pmf, xs, theta)`: the mean of the squared score, with the score, the derivative of `log pmf(x, theta)` in `theta`, taken by a central difference with step $10^{-6}$. Skip values with chance 0.",
    question: {
      kind: "code",
      fileName: "fisher.py",
      starterCode: `import math


def fisher_information(pmf, xs, theta):
    return 0.0
`,
      tests: `import math


def bernoulli(x, p):
    return p if x == 1 else 1 - p


def poisson(k, lam):
    return math.exp(k * math.log(lam) - lam - math.lgamma(k + 1))


def binomial5(k, p):
    return math.comb(5, k) * p ** k * (1 - p) ** (5 - k)


def test_a_coin():
    expect_close(fisher_information(bernoulli, [0, 1], 0.2), 6.25, 1e-5)


def test_counts():
    expect_close(fisher_information(poisson, range(100), 4.0), 0.25, 1e-5)


def test_five_trials_carry_five_times_as_much():
    expect_close(fisher_information(binomial5, range(6), 0.3), 5 / 0.21, 1e-5)
`,
    },
    solution: `import math


def fisher_information(pmf, xs, theta):
    h = 1e-6
    total = 0.0
    for x in xs:
        p = pmf(x, theta)
        if p == 0:
            continue
        score = (math.log(pmf(x, theta + h)) - math.log(pmf(x, theta - h))) / (2 * h)
        total += p * score ** 2
    return total
`,
    hints: [
      "The score at x is about (log pmf(x, θ + h) − log pmf(x, θ − h))/(2h).",
      "Weight each squared score by its chance and add.",
    ],
  }),

  // The proof.
  written({
    id: "ml-normal-prove",
    concept: "stats.mle",
    mode: "reasoning",
    difficulty: 1,
    slot: "ml-prove",
    ...proof(
      "$x_1, \\dots, x_n$ are independent observations from $N(\\mu, \\sigma^2)$, with both parameters unknown, and the $x_i$ are not all equal. Prove that the maximum likelihood estimates are $\\hat\\mu = \\bar x$ and $\\hat\\sigma^2 = \\frac{1}{n}\\sum_{i=1}^n (x_i - \\bar x)^2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the log-likelihood −(n/2) log(2πσ²) − Σ(xᵢ − μ)²/(2σ²) and maximises it: over μ for each σ², then over σ²; or by setting both partial derivatives to 0 and showing the stationary point is the maximum.",
            concepts: ["stats.mle", "stats.likelihood"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that μ = x̄ makes Σ(xᵢ − μ)² least for every σ² (by the identity Σ(xᵢ − μ)² = Σ(xᵢ − x̄)² + n(x̄ − μ)², or the derivative with a second-derivative check), and that in σ² the derivative is positive below S/n and negative above it, so S/n is the maximum and not only a stationary point.",
            concepts: ["stats.mle", "stats.mean", "calc.extrema"],
          },
          {
            criterion: "cases",
            guide:
              "Uses that the xᵢ are not all equal, so S = Σ(xᵢ − x̄)² > 0 and the maximum is at a positive variance; with S = 0 the likelihood would grow without bound as σ² falls to 0.",
            concepts: ["stats.mle"],
          },
          {
            criterion: "conclusion",
            guide: "States μ̂ = x̄ and σ̂² = S/n, dividing by n and not by n − 1.",
            concepts: ["stats.mle", "stats.spread"],
          },
        ],
        solution: [
          "Write $v = \\sigma^2 > 0$. The log-likelihood is $\\ell(\\mu, v) = -\\frac{n}{2}\\log(2\\pi v) - \\frac{1}{2v}\\sum_i (x_i - \\mu)^2$.",
          "Since $\\sum_i (x_i - \\mu)^2 = \\sum_i (x_i - \\bar x)^2 + n(\\bar x - \\mu)^2$, for each fixed $v$ the log-likelihood is largest at $\\mu = \\bar x$, whatever $v$ is.",
          "So it remains to maximise $g(v) = \\ell(\\bar x, v) = -\\frac{n}{2}\\log(2\\pi v) - \\frac{S}{2v}$, where $S = \\sum_i (x_i - \\bar x)^2$, and $S > 0$ because the $x_i$ are not all equal.",
          "$g'(v) = -\\frac{n}{2v} + \\frac{S}{2v^2} = \\frac{S - nv}{2v^2}$, positive for $v < S/n$ and negative for $v > S/n$, so $g$ rises to its maximum at $v = S/n$ and falls after it.",
          "Hence $\\ell(\\mu, v) \\le \\ell(\\bar x, v) \\le \\ell(\\bar x, S/n)$ for every $\\mu$ and $v$, and the estimates are $\\hat\\mu = \\bar x$ and $\\hat\\sigma^2 = \\frac{1}{n}\\sum_i (x_i - \\bar x)^2$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Set ∂ℓ/∂μ = Σ(xᵢ − μ)/σ² = 0, so μ = x̄, and ∂ℓ/∂σ² = −n/(2σ²) + Σ(xᵢ − μ)²/(2σ⁴) = 0, so σ² = S/n. Then show the stationary point is the maximum: the Hessian there is negative definite, and ℓ tends to −∞ as σ² tends to 0 or ∞ or μ to ±∞ (using S > 0), so the one stationary point is the global maximum.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "ℓ(μ, σ²) = −(n/2) log(2πσ²) − Σ(xᵢ − μ)²/(2σ²).",
              "For any σ², Σ(xᵢ − μ)² = Σ(xᵢ − x̄)² + n(x̄ − μ)² is least at μ = x̄, so ℓ is largest there.",
              "Let S = Σ(xᵢ − x̄)². It is positive since the xᵢ are not all equal.",
              "With μ = x̄, the derivative in v = σ² is −n/(2v) + S/(2v²) = (S − nv)/(2v²): positive below S/n, negative above it.",
              "So ℓ is largest at μ̂ = x̄ and σ̂² = S/n.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the maximum not checked",
            answer: [
              "ℓ = −(n/2) log(2πσ²) − Σ(xᵢ − μ)²/(2σ²).",
              "∂ℓ/∂μ = Σ(xᵢ − μ)/σ² = 0 gives μ = x̄.",
              "∂ℓ/∂σ² = −n/(2σ²) + Σ(xᵢ − x̄)²/(2σ⁴) = 0 gives σ² = Σ(xᵢ − x̄)²/n, which is positive as the xᵢ are not all equal.",
              "So μ̂ = x̄ and σ̂² = Σ(xᵢ − x̄)²/n.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "divides by n − 1",
            answer: [
              "ℓ = −(n/2) log(2πσ²) − Σ(xᵢ − μ)²/(2σ²), which is largest in μ at μ = x̄.",
              "The variance should be estimated without bias, so σ̂² = Σ(xᵢ − x̄)²/(n − 1).",
              "So the estimates are x̄ and the sample variance.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "the answer assumed",
            answer: [
              "The maximum likelihood estimate of a mean is the sample mean, and of a variance the variance of the sample.",
              "So μ̂ = x̄ and σ̂² = Σ(xᵢ − x̄)²/n.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Write the log-likelihood, and maximise over μ first with σ² held fixed.",
          "Then maximise over σ²: where is the derivative positive, and where negative?",
        ],
      },
    ),
  }),
];
