import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Bayesian inference. */
export const questions = [
  // Priors and posteriors.
  written({
    id: "by-coins",
    concept: "stats.priors-posteriors",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "by-posterior",
    prompt:
      "Two coins look alike: one is fair, and the other lands heads with chance 3/4. One of them is picked at random and tossed once, landing heads. What is the posterior probability that it is the biased coin?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{5}" },
    wrong: ["\\frac{3}{4}", "\\frac{1}{2}", "\\frac{3}{8}"],
    explanation:
      "The priors are equal and cancel. Heads has likelihood 3/4 under the biased coin and 1/2 under the fair one, so the posterior is (3/4)/(3/4 + 1/2) = 3/5.",
    hints: ["Posterior is proportional to likelihood times prior.", "Divide by the total so the two add up to 1."],
    check: statpyq('post({F(1, 2): F(1, 2), F(3, 4): F(1, 2)}, tosses("H"))[F(3, 4)]'),
  }),
  written({
    id: "by-proportional",
    concept: "stats.priors-posteriors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "by-posterior",
    prompt:
      "A parameter is either $\\theta = 1$, with prior probability 0.4, or $\\theta = 2$, with prior probability 0.6. The data have likelihood 0.5 under $\\theta = 1$ and 0.25 under $\\theta = 2$. What is the posterior probability of $\\theta = 1$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{7}" },
    wrong: ["\\frac{2}{5}", "\\frac{2}{3}", "\\frac{1}{5}"],
    explanation:
      "Likelihood times prior is 0.5 × 0.4 = 0.2 for θ = 1 and 0.25 × 0.6 = 0.15 for θ = 2. Scaled to add up to 1, θ = 1 has 0.2/0.35 = 4/7.",
    hints: ["Multiply each prior by its likelihood.", "Then divide by the sum of the products."],
    check: statpyq("post({1: F(2, 5), 2: F(3, 5)}, lambda v: {1: F(1, 2), 2: F(1, 4)}[v])[1]"),
  }),
  written({
    id: "by-sequential",
    concept: "stats.priors-posteriors",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "by-posterior",
    prompt:
      "After yesterday's tosses, the posterior gives a coin that lands heads with chance 3/4 probability 3/5, and a fair coin probability 2/5. Today the coin is tossed once more and lands tails. What is the posterior probability of the 3/4 coin now?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{7}" },
    wrong: ["\\frac{3}{5}", "\\frac{1}{3}", "\\frac{3}{20}"],
    explanation:
      "Yesterday's posterior is today's prior. Tails has likelihood 1/4 under the 3/4 coin and 1/2 under the fair one, so the products are 3/20 and 1/5 = 4/20, and the 3/4 coin has 3/(3 + 4) = 3/7.",
    hints: ["Use yesterday's posterior as the prior.", "Tails has chance 1/4 under the 3/4 coin."],
    check: statpyq('post({F(3, 4): F(3, 5), F(1, 2): F(2, 5)}, tosses("T"))[F(3, 4)]'),
  }),
  written({
    id: "by-mean",
    concept: "stats.priors-posteriors",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "by-posterior",
    prompt:
      "A posterior gives $\\theta = 1$, 2 and 3 probabilities 0.2, 0.5 and 0.3. What is the posterior mean of $\\theta$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.1 },
    wrong: ["2", "3", "6"],
    explanation: "The posterior mean is the expectation under the posterior: 1 × 0.2 + 2 × 0.5 + 3 × 0.3 = 2.1.",
    hints: ["Weight each value by its posterior probability.", "Add up value times probability."],
    check: statpy('E({1: F("0.2"), 2: F("0.5"), 3: F("0.3")})'),
  }),
  written({
    id: "by-interval",
    concept: "stats.priors-posteriors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "by-posterior",
    prompt:
      "The posterior for $\\theta$ is uniform on $[2, 6]$. What is the upper end of its 90 per cent equal-tailed credible interval?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.8 },
    wrong: ["5.6", "6", "2.2"],
    explanation:
      "An equal-tailed 90 per cent interval leaves 5 per cent of the posterior above it, so its upper end is the 0.95 quantile: 2 + 0.95 × 4 = 5.8.",
    hints: ["Each tail holds half of the 10 per cent left out.", "Find the 0.95 quantile of the uniform posterior."],
    check: statpyr("quantile(lambda x: mass(lambda t: F(1, 4), 2, x, 3), 0.95, 2, 6)", 6),
  }),
  written({
    id: "by-machine",
    concept: "stats.priors-posteriors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "by-posterior",
    prompt:
      "A machine is working with prior probability 0.9, and then each item it makes is faulty with chance 0.05; otherwise it is broken, and each item is faulty with chance 0.3, independently. Two items are tested and both are faulty. What is the posterior probability that the machine is broken?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    explanation:
      "Two faulty items have likelihood 0.05² = 0.0025 if it works and 0.3² = 0.09 if it is broken. The products with the priors are 0.00225 and 0.009, so broken has 0.009/0.01125 = 0.8.",
    hints: ["The likelihood of two faulty items is the square of one's chance.", "Multiply by the priors and scale."],
    check: statpy(
      'post({"working": F("0.9"), "broken": F("0.1")}, lambda v: {"working": F("0.05"), "broken": F("0.3")}[v] ** 2)["broken"]',
    ),
  }),
  written({
    id: "by-predictive",
    concept: "stats.priors-posteriors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "by-posterior",
    prompt:
      "A coin's chance of heads is 1/4, 1/2 or 3/4, each with prior probability 1/3. One toss lands heads. What is the chance that the next toss lands heads too?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{12}" },
    explanation:
      "The posterior is proportional to 1/4, 1/2 and 3/4, so it is 1/6, 1/3 and 1/2. The next toss is heads with chance 1/6 × 1/4 + 1/3 × 1/2 + 1/2 × 3/4 = 1/24 + 4/24 + 9/24 = 7/12.",
    hints: ["Find the posterior of each chance after one head.", "Average the chance of heads over the posterior."],
    check: statpyq(
      '(lambda pr: sum(w * tosses("HH")(p) for p, w in pr.items()) / sum(w * tosses("H")(p) for p, w in pr.items()))({F(1, 4): F(1, 3), F(1, 2): F(1, 3), F(3, 4): F(1, 3)})',
    ),
  }),
  written({
    id: "by-median",
    concept: "stats.priors-posteriors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "by-posterior",
    prompt:
      "A posterior for $\\theta$ has density $2\\theta$ on $[0, 1]$. What is the posterior median, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.707, tolerance: 0.0005 },
    explanation:
      "The posterior CDF is the integral of 2t from 0 to m, which is m². Setting m² = 1/2 gives m = 1/√2 ≈ 0.707.",
    hints: ["Integrate the density to get the CDF.", "The median is where the CDF is 1/2."],
    check: statpyr("quantile(lambda x: mass(lambda t: 2 * t, 0, x, 4), 0.5, 0, 1)", 3),
  }),
  written({
    id: "by-code",
    concept: "stats.priors-posteriors",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "by-posterior",
    prompt:
      "Define `posterior(prior, tosses)`. `prior` maps each possible chance of heads, a `Fraction`, to its prior probability, a `Fraction`, and `tosses` is a string of `H` and `T`. Return a dict mapping each chance to its posterior probability given the tosses, as `Fraction`s.",
    question: {
      kind: "code",
      fileName: "posterior.py",
      starterCode: `from fractions import Fraction


def posterior(prior, tosses):
    return dict(prior)
`,
      tests: `from fractions import Fraction as F


def test_three_coins():
    got = posterior({F(1, 5): F(1, 3), F(1, 2): F(1, 3), F(4, 5): F(1, 3)}, "HHT")
    expect_equal(got, {F(1, 5): F(32, 285), F(1, 2): F(125, 285), F(4, 5): F(128, 285)})


def test_no_tosses():
    prior = {F(1, 4): F(1, 2), F(3, 4): F(1, 2)}
    expect_equal(posterior(prior, ""), prior)


def test_a_zero_prior_stays_zero():
    expect_equal(posterior({F(1, 2): F(1), F(1): F(0)}, "HHHH"), {F(1, 2): F(1), F(1): F(0)})


def test_order_does_not_matter():
    prior = {F(1, 3): F(1, 4), F(2, 3): F(3, 4)}
    expect_equal(posterior(prior, "HTH"), posterior(prior, "HHT"))
    expect_equal(posterior(prior, "HTH")[F(2, 3)], F(6, 7))
`,
    },
    solution: `from fractions import Fraction


def posterior(prior, tosses):
    weights = {}
    for p, q in prior.items():
        like = Fraction(1)
        for toss in tosses:
            like *= p if toss == "H" else 1 - p
        weights[p] = q * like
    total = sum(weights.values())
    return {p: w / total for p, w in weights.items()}
`,
    hints: [
      "For each chance, multiply its prior by the chance of every toss.",
      "Divide each product by their sum, so the posterior adds up to 1.",
    ],
  }),

  // Conjugate priors.
  written({
    id: "cj-update",
    concept: "stats.conjugacy",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "by-conjugacy",
    prompt:
      "A coin's chance of heads has a uniform prior, Beta(1, 1). It lands heads 4 times in 7 tosses. What is the posterior mean of its chance of heads?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{9}" },
    wrong: ["\\frac{4}{7}", "\\frac{1}{2}", "\\frac{4}{9}"],
    explanation: "The posterior is Beta(1 + 4, 1 + 3) = Beta(5, 4), whose mean is 5/(5 + 4) = 5/9.",
    hints: ["Add the heads to a and the tails to b.", "Beta(a, b) has mean a/(a + b)."],
    check: statpyq("pmean(bpost(1, 1, 4, 7))"),
  }),
  written({
    id: "cj-map",
    concept: "stats.conjugacy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "by-conjugacy",
    prompt:
      "A coin's chance of heads has prior Beta(2, 2), and it lands heads 4 times in 5 tosses. What is the MAP estimate of its chance of heads?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{7}" },
    wrong: ["\\frac{2}{3}", "\\frac{4}{5}", "\\frac{6}{7}"],
    explanation: "The posterior is Beta(6, 3), whose mode is (6 − 1)/(6 + 3 − 2) = 5/7.",
    hints: ["Find the posterior first.", "Beta(a, b) has its mode at (a − 1)/(a + b − 2)."],
    check: statpyq("F(argmax(lambda p: peval(bpost(2, 2, 4, 5), p), 0, 1)).limit_denominator(1000)"),
  }),
  written({
    id: "cj-prior-mean",
    concept: "stats.conjugacy",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "by-conjugacy",
    prompt: "What is the mean of the Beta(2, 6) distribution?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    wrong: ["\\frac{1}{3}", "\\frac{3}{4}", "\\frac{1}{6}"],
    explanation: "Beta(a, b) has mean a/(a + b) = 2/8 = 1/4.",
    hints: ["The mean is a/(a + b).", "Think of 2 heads and 6 tails."],
    check: statpyq("pmean(bern(1, 5))"),
  }),
  written({
    id: "cj-gamma",
    concept: "stats.conjugacy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "by-conjugacy",
    prompt:
      "The rate $\\lambda$ of a Poisson count has prior Gamma(2, 1), with shape 2 and rate 1. Counts of 3, 5 and 4 are seen. What is the posterior mean of $\\lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    wrong: ["4", "14", "2"],
    explanation:
      "The posterior is Gamma(2 + 12, 1 + 3) = Gamma(14, 4): the counts' total adds to the shape and their number to the rate. Its mean is 14/4 = 3.5.",
    hints: ["Add the total count to the shape, and the number of counts to the rate.", "Gamma(α, β) has mean α/β."],
    check: statpyr(
      "(lambda f: mean_of(f, 0, 60, 12) / mass(f, 0, 60, 12))(lambda l: l * math.exp(-l) * math.prod(math.exp(-l) * l ** x / math.factorial(x) for x in [3, 5, 4]))",
      6,
    ),
  }),
  written({
    id: "cj-pseudo",
    concept: "stats.conjugacy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "by-conjugacy",
    prompt:
      "A coin's chance of heads has prior Beta(8, 12). After how many tosses do the prior mean and the proportion of heads get equal weight in the posterior mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["8", "12", "10"],
    explanation:
      "The prior's weight is (a + b)/(a + b + n) = 20/(20 + n), which is 1/2 when n = 20: the prior is worth 20 tosses.",
    hints: ["Beta(a, b) acts like a + b earlier tosses.", "Equal weight means the data match the prior's count."],
    check: statpy("next(n for n in range(1, 60) if pmean(bpost(8, 12, n, n)) == (F(2, 5) + 1) / 2)"),
  }),
  written({
    id: "cj-normal",
    concept: "stats.conjugacy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "by-conjugacy",
    prompt:
      "A mean $\\mu$ has prior $N(10, 4)$, with variance 4. Four observations from $N(\\mu, 4)$, with variance 4, are 13, 14, 16 and 17. What is the posterior mean of $\\mu$?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation:
      "The prior's precision is 1/4 and the data's is 4/4 = 1, with mean 15. The posterior mean weights each mean by its precision: (10 × 1/4 + 15 × 1)/(1/4 + 1) = 17.5/1.25 = 14.",
    hints: ["Precisions, one over a variance, add.", "The posterior mean is a precision-weighted average."],
    check: statpyr(
      "(lambda f: mean_of(f, -30, 50, 12) / mass(f, -30, 50, 12))(lambda m: math.exp(-(m - 10) ** 2 / 8 - sum((x - m) ** 2 for x in [13, 14, 16, 17]) / 8))",
      6,
    ),
  }),
  written({
    id: "cj-weight-decay",
    concept: "stats.conjugacy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "by-conjugacy",
    prompt:
      "A weight $w$ has prior $N(0, 1/2)$. One observation $x = 3$ is drawn from $N(w, 1)$. What is the MAP estimate of $w$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "The log-posterior is −(3 − w)²/2 − w² plus a constant: the log-likelihood with a penalty on large w. Its derivative 3 − w − 2w is 0 at w = 1, pulled from the maximum likelihood estimate 3 towards 0.",
    hints: ["Add the log-likelihood and the log-prior.", "Set the derivative in w to 0."],
    check: statpyr("argmax(lambda w: -(3 - w) ** 2 / 2 - w ** 2 / (2 * 0.5), -10, 10)", 6),
  }),
  written({
    id: "cj-succession",
    concept: "stats.conjugacy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "by-conjugacy",
    prompt:
      "A coin's chance of heads has a uniform prior. It lands heads on each of its first 3 tosses. What is the chance that the 4th toss lands heads?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{5}" },
    explanation:
      "The posterior is Beta(4, 1), and the chance of heads next is its mean, 4/5. Laplace's rule of succession: (k + 1)/(n + 2).",
    hints: ["Find the posterior after three heads.", "The chance of heads next is the posterior mean."],
    check: statpyq("pint(bern(4, 0), 0, 1) / pint(bern(3, 0), 0, 1)"),
  }),
  written({
    id: "cj-code",
    concept: "stats.conjugacy",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "by-conjugacy",
    prompt:
      "Define `beta_update(a, b, tosses)`, the posterior's parameters as a tuple after a Beta(a, b) prior sees `tosses`, a string of `H` and `T`; and `beta_summary(a, b)`, the mean and mode of Beta(a, b) as a tuple of `Fraction`s, with `None` for the mode unless both a and b are greater than 1.",
    question: {
      kind: "code",
      fileName: "beta.py",
      starterCode: `from fractions import Fraction


def beta_update(a, b, tosses):
    return a, b


def beta_summary(a, b):
    return Fraction(0), None
`,
      tests: `from fractions import Fraction as F


def test_update():
    expect_equal(beta_update(1, 1, "HHTH"), (4, 2))
    expect_equal(beta_update(2, 5, ""), (2, 5))


def test_summary():
    expect_equal(beta_summary(4, 2), (F(2, 3), F(3, 4)))
    expect_equal(beta_summary(2, 6), (F(1, 4), F(1, 6)))


def test_no_mode():
    expect_equal(beta_summary(1, 1), (F(1, 2), None))
    expect_equal(beta_summary(1, 3), (F(1, 4), None))


def test_one_at_a_time():
    a, b = beta_update(2, 2, "HHT")
    expect_equal(beta_update(a, b, "TH"), beta_update(2, 2, "HHTTH"))
`,
    },
    solution: `from fractions import Fraction


def beta_update(a, b, tosses):
    heads = tosses.count("H")
    return a + heads, b + len(tosses) - heads


def beta_summary(a, b):
    mean = Fraction(a, a + b)
    mode = Fraction(a - 1, a + b - 2) if a > 1 and b > 1 else None
    return mean, mode
`,
    hints: ["Each head adds 1 to a and each tail adds 1 to b.", "The mode is (a − 1)/(a + b − 2) when a, b > 1."],
  }),

  // The proof.
  written({
    id: "cj-normal-prove",
    concept: "stats.conjugacy",
    mode: "reasoning",
    difficulty: 1,
    slot: "by-prove",
    ...proof(
      "A mean $\\mu$ has prior $N(m, \\tau^2)$, and one observation $X$ given $\\mu$ is $N(\\mu, \\sigma^2)$, where $m$, $\\tau > 0$ and $\\sigma > 0$ are known. Prove that the posterior of $\\mu$ given $X = x$ is normal, with variance $v$ given by $1/v = 1/\\tau^2 + 1/\\sigma^2$ and mean $v(m/\\tau^2 + x/\\sigma^2)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the posterior density, as a function of μ, as proportional to likelihood times prior, and completes the square in μ in the exponent.",
            concepts: ["stats.priors-posteriors", "stats.conjugacy"],
          },
          {
            criterion: "justified",
            guide:
              "Expands −(μ − m)²/(2τ²) − (x − μ)²/(2σ²) correctly as −μ²/(2v) + (m/τ² + x/σ²)μ plus a constant, and completes the square to −(μ − b)²/(2v) plus a constant, with b = v(m/τ² + x/σ²).",
            concepts: ["stats.conjugacy", "prob.continuous-families"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the normal densities, drops only factors free of μ, and says why the normalising constant then comes out right: both densities integrate to 1.",
            concepts: ["stats.priors-posteriors", "prob.continuous-families"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the posterior is N(b, v), with 1/v = 1/τ² + 1/σ² and b = v(m/τ² + x/σ²).",
            concepts: ["stats.conjugacy"],
          },
        ],
        solution: [
          "By Bayes' theorem, as a function of $\\mu$ the posterior density is proportional to $\\exp\\big(-(x-\\mu)^2/(2\\sigma^2)\\big)\\exp\\big(-(\\mu-m)^2/(2\\tau^2)\\big)$, every other factor being free of $\\mu$.",
          "Expanding, the exponent is $-\\tfrac12\\big(\\tfrac{1}{\\tau^2} + \\tfrac{1}{\\sigma^2}\\big)\\mu^2 + \\big(\\tfrac{m}{\\tau^2} + \\tfrac{x}{\\sigma^2}\\big)\\mu + c = -\\tfrac{\\mu^2}{2v} + \\tfrac{b}{v}\\mu + c$, where $b = v(m/\\tau^2 + x/\\sigma^2)$ and $c$ is free of $\\mu$.",
          "Completing the square, it equals $-\\tfrac{(\\mu - b)^2}{2v} + c + \\tfrac{b^2}{2v}$, so the posterior density is proportional to $\\exp\\big(-(\\mu - b)^2/(2v)\\big)$.",
          "That is the $N(b, v)$ density up to its constant, and both integrate to 1, so the constants agree: the posterior is $N(b, v)$, with $1/v = 1/\\tau^2 + 1/\\sigma^2$ and mean $b = v(m/\\tau^2 + x/\\sigma^2)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Posterior ∝ likelihood × prior ∝ exp(−(x − μ)²/(2σ²) − (μ − m)²/(2τ²)), dropping the factors free of μ.",
              "The exponent is −(1/τ² + 1/σ²)μ²/2 + (m/τ² + x/σ²)μ + const = −μ²/(2v) + (b/v)μ + const, with b = v(m/τ² + x/σ²).",
              "Completing the square gives −(μ − b)²/(2v) + const.",
              "So the posterior is proportional to the N(b, v) density, and since both integrate to 1 it is N(b, v).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the square not completed",
            answer: [
              "The posterior is proportional to exp(−(x − μ)²/(2σ²)) exp(−(μ − m)²/(2τ²)).",
              "The exponent is quadratic in μ with μ² coefficient −(1/τ² + 1/σ²)/2, so the posterior is normal with variance v, where 1/v = 1/τ² + 1/σ².",
              "Its mean is where the exponent is largest: its derivative (x − μ)/σ² − (μ − m)/τ² is 0 at μ = v(m/τ² + x/σ²).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the variances added",
            answer: [
              "The posterior is proportional to exp(−(x − μ)²/(2σ²)) exp(−(μ − m)²/(2τ²)).",
              "A product of two normal densities is normal, and variances add, so the posterior variance is τ² + σ².",
              "Its mean is the average (m + x)/2.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the answer assumed",
            answer: [
              "Suppose the posterior is N(b, v).",
              "Its density is proportional to exp(−(μ − b)²/(2v)), which with b = v(m/τ² + x/σ²) and 1/v = 1/τ² + 1/σ² matches the formula given.",
              "So the posterior is N(b, v).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Write the posterior as likelihood times prior, keeping only the factors that depend on μ.",
          "Collect the μ² and μ terms in the exponent and complete the square.",
        ],
      },
    ),
  }),
];
