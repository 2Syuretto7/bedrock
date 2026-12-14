import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Hypothesis tests. */
export const questions = [
  // Null hypotheses and p-values.
  written({
    id: "ht-coin-p",
    concept: "stats.hypothesis-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ht-tests",
    prompt:
      "A coin lands heads 8 times in 9 tosses. What is the one-sided p-value for $H_0: p = 1/2$ against $p > 1/2$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{256}" },
    wrong: ["\\frac{1}{512}", "\\frac{9}{512}", "\\frac{5}{128}"],
    explanation: "P(8 or 9 heads) = (9 + 1)/512 = 10/512 = 5/256, counting every result at least as extreme.",
    hints: ["Count results at least as extreme: 8 heads or 9.", "Each sequence of 9 tosses has chance 1/512."],
    check: statpyq("sum(binom(9, F(1, 2))[k] for k in range(8, 10))"),
  }),
  written({
    id: "ht-z-stat",
    concept: "stats.hypothesis-tests",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "ht-tests",
    prompt: "64 draws with known $\\sigma = 8$ average 52. What is the z statistic for $H_0: \\mu = 50$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.25", "16", "0.5"],
    explanation: "The standard error is 8/√64 = 1, so Z = (52 − 50)/1 = 2.",
    hints: ["Divide the gap from μ₀ by the standard error.", "The standard error is σ/√n."],
    check: statpy("(52 - 50) / (F(8) / math.isqrt(64))"),
  }),
  written({
    id: "ht-two-sided",
    concept: "stats.hypothesis-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ht-tests",
    prompt: "A z statistic is 1.5. What is the two-sided p-value, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.134, tolerance: 0.0005 },
    wrong: ["0.067", "0.933", "0.866"],
    explanation: "P(|Z| ≥ 1.5) = 2(1 − Φ(1.5)) = 2 × 0.0668 ≈ 0.134.",
    hints: ["Find the chance beyond 1.5 in one tail.", "Two-sided counts both tails."],
    check: statpyr("2 * (1 - Phi(1.5))", 3),
  }),
  written({
    id: "ht-reject",
    concept: "stats.hypothesis-tests",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ht-tests",
    prompt:
      "Four studies report p-values of 0.08, 0.051, 0.03 and 0.2. Which of them rejects its null hypothesis at level 0.05?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.03 },
    wrong: ["0.08", "0.051", "0.2"],
    explanation: "A test at level 0.05 rejects when p ≤ 0.05, and only 0.03 is. 0.051 is close, but not below.",
    hints: ["Reject when the p-value is at most the level.", "Compare each with 0.05."],
    check: statpy('[p for p in [F("0.08"), F("0.051"), F("0.03"), F("0.2")] if p <= F("0.05")][0]'),
  }),
  written({
    id: "ht-critical",
    concept: "stats.hypothesis-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ht-tests",
    prompt: "A one-sided z-test at level 0.01 rejects when $Z$ exceeds what value, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.326, tolerance: 0.0005 },
    wrong: ["2.576", "1.645", "1.96"],
    explanation: "It rejects in the top 1 per cent of the standard normal: above z₀.₉₉ ≈ 2.326.",
    hints: ["One-sided puts all of α in one tail.", "Find the normal quantile at 0.99."],
    check: statpyr("zq(0.99)", 3),
  }),
  written({
    id: "ht-poisson",
    concept: "stats.hypothesis-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ht-tests",
    prompt:
      "Under $H_0$ a server's errors a day are Poisson with mean 2. One day has 6. What is the one-sided p-value $P(X \\ge 6)$, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0166, tolerance: 0.00005 },
    explanation: "P(X ≥ 6) = 1 − P(X ≤ 5) = 1 − e⁻²(1 + 2 + 2 + 4/3 + 2/3 + 4/15) ≈ 0.0166.",
    hints: ["Work out P(X ≤ 5) and take it from 1.", "P(X = k) = e⁻²2ᵏ/k!."],
    check: statpyr("1 - sum(pois(2, k) for k in range(6))", 4),
  }),
  written({
    id: "ht-duality",
    concept: "stats.hypothesis-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ht-tests",
    prompt:
      "A sample mean is 10 with standard error 2. The two-sided z-test at the 5 per cent level rejects $H_0: \\mu = \\mu_0$ for every $\\mu_0$ above what value?",
    question: { kind: "number" },
    key: { kind: "number", value: 13.92 },
    explanation:
      "It rejects exactly the values outside the 95 per cent interval 10 ± 1.96 × 2, whose upper end is 13.92.",
    hints: ["Which values does the matching confidence interval leave out?", "Find the interval's upper end."],
    check: statpy('10 + F("1.96") * 2'),
  }),
  written({
    id: "ht-tiny-effect",
    concept: "stats.hypothesis-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ht-tests",
    prompt:
      "A true effect is a hundredth of a standard deviation. How many draws make the expected z statistic, $\\delta\\sqrt n/\\sigma$, reach 1.96?",
    question: { kind: "number" },
    key: { kind: "number", value: 38416 },
    explanation:
      "0.01√n = 1.96 needs √n = 196, so n = 38416. With that much data a negligible effect is significant, which is why a p-value is not a measure of importance.",
    hints: ["Solve 0.01√n = 1.96 for √n.", "Square it."],
    check: statpy('next(n for n in itertools.count(1) if F(1, 100) ** 2 * n >= F("1.96") ** 2)'),
  }),
  written({
    id: "ht-code",
    concept: "stats.hypothesis-tests",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ht-tests",
    prompt:
      'Define `binomial_p_value(k, n, p0, alternative)`: the exact p-value, as a `Fraction`, for $k$ successes in $n$ trials under $H_0: p = p_0$, where `p0` is a `Fraction`. `alternative` is `"greater"` (results of $k$ or more), `"less"` ($k$ or fewer), or `"two-sided"`, which adds the chance of every result no more likely than $k$.',
    question: {
      kind: "code",
      fileName: "binomial_test.py",
      starterCode: `import math
from fractions import Fraction


def binomial_p_value(k, n, p0, alternative):
    return Fraction(1, 20)
`,
      tests: `from fractions import Fraction as F


def test_nine_heads_in_ten():
    expect_equal(binomial_p_value(9, 10, F(1, 2), "greater"), F(11, 1024))
    expect_equal(binomial_p_value(9, 10, F(1, 2), "two-sided"), F(11, 512))


def test_the_lower_tail():
    expect_equal(binomial_p_value(1, 10, F(1, 2), "less"), F(11, 1024))


def test_an_unfair_null():
    expect_equal(binomial_p_value(5, 10, F(1, 5), "greater"), F(320249, 9765625))
    expect_equal(binomial_p_value(0, 10, F(1, 5), "two-sided"), F(445797, 1953125))
`,
    },
    solution: `import math
from fractions import Fraction


def binomial_p_value(k, n, p0, alternative):
    def chance(j):
        return math.comb(n, j) * p0**j * (1 - p0) ** (n - j)

    if alternative == "greater":
        return sum(chance(j) for j in range(k, n + 1))
    if alternative == "less":
        return sum(chance(j) for j in range(0, k + 1))
    observed = chance(k)
    return sum(chance(j) for j in range(n + 1) if chance(j) <= observed)
`,
    hints: [
      "Write a helper for the binomial chance of j successes; with Fractions it is exact.",
      "For two-sided, compare each result's chance with the chance of k.",
    ],
  }),

  // Errors and power.
  written({
    id: "ep-false-alarms",
    concept: "stats.errors-power",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ht-power",
    prompt:
      "400 tests at level 0.01 are run, and every one of their null hypotheses is true. How many rejections do you expect?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["40", "0.04", "396"],
    explanation: "Each true null is rejected with chance α = 0.01: 400 × 0.01 = 4 false alarms on average.",
    hints: ["Rejecting a true null is a type I error.", "Its chance is the level."],
    check: statpy('400 * F("0.01")'),
  }),
  written({
    id: "ep-power-from-beta",
    concept: "stats.errors-power",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ht-power",
    prompt: "At some alternative, a test makes a type II error with chance 0.3. What is its power there?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    wrong: ["0.3", "0.05", "0.95"],
    explanation: "Power is the chance of rejecting when the alternative is true: 1 − β = 1 − 0.3 = 0.7.",
    hints: ["A type II error is a miss.", "Power is the chance of not missing."],
    check: statpy('1 - F("0.3")'),
  }),
  written({
    id: "ep-half",
    concept: "stats.errors-power",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ht-power",
    prompt:
      "A one-sided z-test at level 0.05 rejects when $Z > 1.645$. Under some alternative, $Z$ is normal with mean 1.645 and variance 1. What is the power there?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.05", "0.95", "0.8"],
    explanation: "Z exceeds its own mean with chance 1/2, so the power is 0.5.",
    hints: ["Power is P(Z > 1.645) under the alternative.", "Where is 1.645 in Z's new law?"],
    check: statpy('1 - Phi(F("1.645") - F("1.645"))'),
  }),
  written({
    id: "ep-power-value",
    concept: "stats.errors-power",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ht-power",
    prompt:
      "A one-sided z-test at level 0.05 faces an effect with $\\delta\\sqrt n/\\sigma = 2.5$. What is its power, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.804, tolerance: 0.0005 },
    wrong: ["0.196", "0.5", "0.95"],
    explanation: "1 − Φ(1.645 − 2.5) = Φ(0.855) ≈ 0.804.",
    hints: ["Power = 1 − Φ(z₀.₉₅ − δ√n/σ).", "1 − Φ(−x) = Φ(x)."],
    check: statpyr("1 - Phi(1.645 - 2.5)", 3),
  }),
  written({
    id: "ep-double",
    concept: "stats.errors-power",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ht-power",
    prompt:
      "By what factor must $n$ grow to double $\\delta\\sqrt n/\\sigma$, the expected z statistic under an alternative?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "8", "1.414"],
    explanation: "It grows like √n, and doubling √n takes four times n.",
    hints: ["How does it depend on n?", "√(4n) = 2√n."],
    check: statpy("next(k for k in itertools.count(1) if math.sqrt(k * 9) >= 2 * math.sqrt(9))"),
  }),
  written({
    id: "ep-sample-size",
    concept: "stats.errors-power",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ht-power",
    prompt:
      "A one-sided z-test at level 0.05 should have power 0.8 against an effect of a quarter of a standard deviation. How many draws does it need?",
    question: { kind: "number" },
    key: { kind: "number", value: 99 },
    explanation: "n = ((1.645 + 0.842)/0.25)² ≈ 98.9, so 99 draws.",
    hints: ["n = ((z₁₋α + z₁₋β)σ/δ)².", "Use z₀.₉₅ ≈ 1.645 and z₀.₈ ≈ 0.842, and round up."],
    check: statpy("next(n for n in itertools.count(1) if 1 - Phi(zq(0.95) - 0.25 * math.sqrt(n)) >= 0.8)"),
  }),
  written({
    id: "ep-false-share",
    concept: "stats.errors-power",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ht-power",
    prompt:
      "Of 1000 hypotheses tested at level 0.05, 800 nulls are true and 200 are false, and the tests have power 0.6 against the false ones. What share of the rejections are false alarms?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "False alarms: 800 × 0.05 = 40. Real finds: 200 × 0.6 = 120. So 40 of the 160 rejections, 0.25, are false.",
    hints: [
      "Expected type I errors come from the true nulls.",
      "Expected real finds come from the false nulls and the power.",
    ],
    check: statpy('(800 * F("0.05")) / (800 * F("0.05") + 200 * F("0.6"))'),
  }),
  written({
    id: "ep-two-sided",
    concept: "stats.errors-power",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ht-power",
    prompt:
      "A two-sided z-test at level 0.05 rejects when $|Z| > 1.96$. Under an alternative, $Z$ is normal with mean 3 and variance 1. What is the power, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.851, tolerance: 0.0005 },
    explanation: "P(Z > 1.96) + P(Z < −1.96) = Φ(3 − 1.96) + Φ(−1.96 − 3) ≈ 0.8508 + 0.0000004 ≈ 0.851.",
    hints: ["Add the chances of the two tails under the alternative.", "The far tail is tiny."],
    check: statpyr("1 - Phi(1.96 - 3) + Phi(-1.96 - 3)", 3),
  }),
  written({
    id: "ep-code",
    concept: "stats.errors-power",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ht-power",
    prompt:
      "Using `statistics.NormalDist`, define `power(delta, sigma, n, alpha)`: the power of the one-sided z-test at level `alpha` against an effect `delta`, and `sample_size(delta, sigma, alpha, wanted)`: the least $n$ whose power is at least `wanted`.",
    question: {
      kind: "code",
      fileName: "power.py",
      starterCode: `from statistics import NormalDist


def power(delta, sigma, n, alpha):
    return 0.5


def sample_size(delta, sigma, alpha, wanted):
    return 1
`,
      tests: `def test_power():
    expect_close(power(0.5, 1, 25, 0.05), 0.803764940015494, 1e-9)
    expect_close(power(0.3, 1, 50, 0.01), 0.4187753078440144, 1e-9)


def test_no_effect_gives_the_level():
    expect_close(power(0, 2, 30, 0.05), 0.05, 1e-9)


def test_sample_size():
    expect_equal(sample_size(0.5, 1, 0.05, 0.8), 25)
    expect_equal(sample_size(0.25, 1, 0.05, 0.8), 99)
    expect_equal(sample_size(1, 2, 0.01, 0.9), 53)
`,
    },
    solution: `from statistics import NormalDist


def power(delta, sigma, n, alpha):
    z = NormalDist().inv_cdf(1 - alpha)
    return 1 - NormalDist().cdf(z - delta * n**0.5 / sigma)


def sample_size(delta, sigma, alpha, wanted):
    n = 1
    while power(delta, sigma, n, alpha) < wanted:
        n += 1
    return n
`,
    hints: [
      "The test rejects when Z > z₁₋α; under the effect, Z is normal with mean δ√n/σ.",
      "For the sample size, raise n one at a time until the power is enough.",
    ],
  }),

  // The proof.
  written({
    id: "ht-uniform-prove",
    concept: "stats.hypothesis-tests",
    mode: "reasoning",
    difficulty: 1,
    slot: "ht-prove",
    ...proof(
      "A test statistic $T$ has, under $H_0$, a continuous CDF $G$ that is strictly increasing on the values $T$ can take, and the p-value of an observed $t$ is $1 - G(t)$. Prove that under $H_0$ the p-value is uniform on $[0, 1]$: $P(1 - G(T) \\le \\alpha) = \\alpha$ for every $\\alpha$ in $[0, 1]$. Conclude that rejecting when $p \\le \\alpha$ has type I error chance exactly $\\alpha$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Rewrites the event 1 − G(T) ≤ α as G(T) ≥ 1 − α, then as T ≥ c for the point c with G(c) = 1 − α, and reads its chance off G.",
            concepts: ["stats.hypothesis-tests", "prob.transformations"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies each step: G strictly increasing makes G(T) ≥ G(c) equivalent to T ≥ c; continuity gives a c with G(c) = 1 − α (intermediate values) and P(T = c) = 0, so P(T ≥ c) = 1 − G(c).",
            concepts: ["stats.hypothesis-tests", "prob.densities"],
          },
          {
            criterion: "cases",
            guide:
              "Handles the ends α = 0 and α = 1, or notes that they follow directly, so the claim holds on all of [0, 1].",
            concepts: ["stats.hypothesis-tests"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes P(p ≤ α) = α, so the p-value is uniform and the test rejects a true null with chance exactly α.",
            concepts: ["stats.errors-power", "stats.hypothesis-tests"],
          },
        ],
        solution: [
          "Let $0 < \\alpha < 1$. Since $G$ is continuous and runs from 0 to 1, there is a $c$ with $G(c) = 1 - \\alpha$, by the intermediate value theorem.",
          "$1 - G(T) \\le \\alpha$ means $G(T) \\ge G(c)$, and since $G$ is strictly increasing on the values of $T$, that holds exactly when $T \\ge c$.",
          "So $P(1 - G(T) \\le \\alpha) = P(T \\ge c) = 1 - P(T < c) = 1 - G(c) = \\alpha$, using $P(T = c) = 0$ as $G$ is continuous.",
          "At $\\alpha = 0$ the event is $G(T) = 1$, which has chance 0 for a continuous law strictly increasing on $T$'s values, and at $\\alpha = 1$ the event is certain.",
          "So the p-value is uniform on $[0, 1]$, and rejecting when $p \\le \\alpha$ rejects a true $H_0$ with chance exactly $\\alpha$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Show first that U = G(T) is uniform: P(G(T) ≤ u) = P(T ≤ G⁻¹(u)) = G(G⁻¹(u)) = u for 0 < u < 1, with G⁻¹ existing because G is continuous and strictly increasing. Then 1 − U is uniform too, since P(1 − U ≤ α) = P(U ≥ 1 − α) = α.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "For 0 < α < 1, take c with G(c) = 1 − α; it exists since G is continuous from 0 to 1.",
              "As G is strictly increasing, G(T) ≥ 1 − α holds exactly when T ≥ c.",
              "So P(p ≤ α) = P(T ≥ c) = 1 − G(c) = α, as P(T = c) = 0 for a continuous G.",
              "α = 0 and α = 1 are immediate, so p is uniform and the type I error chance is α.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "continuity used without saying",
            answer: [
              "p ≤ α means G(T) ≥ 1 − α, which means T ≥ G⁻¹(1 − α).",
              "So P(p ≤ α) = 1 − G(G⁻¹(1 − α)) = α.",
              "Hence p is uniform and the test has size α.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the chance of H0 confused with the chance of the data",
            answer: [
              "The p-value is the probability that H₀ is true given the data.",
              "If H₀ is true, this probability is at most α only an α fraction of the time.",
              "So P(p ≤ α) = α.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "the inequality turned the wrong way",
            answer: [
              "p ≤ α means 1 − G(T) ≤ α, so G(T) ≤ 1 − α, so T ≤ c where G(c) = 1 − α.",
              "So P(p ≤ α) = G(c) = 1 − α.",
              "So the test rejects with chance 1 − α.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Rewrite 1 − G(T) ≤ α as an event about T alone.",
          "Find the point c with G(c) = 1 − α, and use that G is strictly increasing and continuous.",
        ],
      },
    ),
  }),
];
