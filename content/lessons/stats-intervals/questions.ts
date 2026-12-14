import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** Every ordered bootstrap sample of a list, as Python, for the checks. */
const resamples = (xs: readonly number[]) => `list(itertools.product([${xs.join(", ")}], repeat=${xs.length}))`;

/** The questions written for Confidence intervals. */
export const questions = [
  // Confidence intervals.
  written({
    id: "ci-z-upper",
    concept: "stats.confidence-intervals",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "ci-intervals",
    prompt:
      "A sample of 25 has mean 80, and $\\sigma = 15$ is known. What is the upper end of the 95 per cent z-interval for $\\mu$?",
    question: { kind: "number" },
    key: { kind: "number", value: 85.88 },
    wrong: ["109.4", "81.176", "84.935"],
    explanation: "The standard error is 15/√25 = 3, so the upper end is 80 + 1.96 × 3 = 85.88.",
    hints: ["Find the standard error σ/√n first.", "Add 1.96 standard errors."],
    check: statpyr("80 + round(zq(0.975), 2) * 15 / math.sqrt(25)", 3),
  }),
  written({
    id: "ci-poll-half-width",
    concept: "stats.confidence-intervals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "ci-intervals",
    prompt:
      "A poll of 400 finds 160 in favour. What is the half-width of the 95 per cent Wald interval for the proportion, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.048, tolerance: 0.0005 },
    wrong: ["0.024", "0.04", "0.096"],
    explanation:
      "p̂ = 0.4 and the standard error is √(0.4 × 0.6/400) ≈ 0.0245, so the half-width is 1.96 × 0.0245 ≈ 0.048.",
    hints: ["The standard error of a proportion is √(p̂(1 − p̂)/n).", "Multiply it by 1.96."],
    check: statpyr("round(zq(0.975), 2) * math.sqrt(F(160, 400) * (1 - F(160, 400)) / 400)", 3),
  }),
  written({
    id: "ci-level-z",
    concept: "stats.confidence-intervals",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ci-intervals",
    prompt:
      "What multiple of the standard error does a two-sided 99 per cent normal interval use, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.576, tolerance: 0.0005 },
    wrong: ["1.96", "2.326", "1.645"],
    explanation: "Two-sided at 99 per cent leaves 0.5 per cent in each tail, so z = z₀.₉₉₅ ≈ 2.576.",
    hints: ["Split the 1 per cent left over between the two tails.", "Find the normal quantile at 0.995."],
    check: statpyr("zq(0.995)", 3),
  }),
  written({
    id: "ci-width-n",
    concept: "stats.confidence-intervals",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ci-intervals",
    prompt: "A 95 per cent interval from 100 observations has width 4. About how wide is the interval from 400?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "8"],
    explanation: "The width shrinks like 1/√n, and four times the data halves it: 4/2 = 2.",
    hints: ["How does the standard error depend on n?", "√400 is twice √100."],
    check: statpy("4 * math.sqrt(F(100, 400))"),
  }),
  written({
    id: "ci-many-studies",
    concept: "stats.confidence-intervals",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ci-intervals",
    prompt:
      "200 independent studies each report a 95 per cent confidence interval, made by a recipe with exact coverage. How many of the intervals do you expect to miss their true values?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "190", "0"],
    explanation: "Each misses with chance 0.05, so on average 200 × 0.05 = 10 of them do.",
    hints: ["What is the chance that one interval misses?", "Multiply by the number of studies."],
    check: statpy("200 * (1 - F(95, 100))"),
  }),
  written({
    id: "ci-t-lower",
    concept: "stats.confidence-intervals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ci-intervals",
    prompt:
      "Ten observations from a normal law have mean 20 and sample standard deviation 4. The t quantile with 9 degrees of freedom at 0.975 is 2.262. What is the lower end of the 95 per cent t-interval, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 17.139, tolerance: 0.0005 },
    explanation: "20 − 2.262 × 4/√10 = 20 − 2.861 ≈ 17.139.",
    hints: ["The standard error is s/√n.", "Subtract 2.262 standard errors from the mean."],
    check: statpyr("20 - tq(0.975, 9) * 4 / math.sqrt(10)", 3),
  }),
  written({
    id: "ci-size",
    concept: "stats.confidence-intervals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ci-intervals",
    prompt:
      "Draws have standard deviation 6. How many are needed for the 95 per cent z-interval for their mean to have half-width at most 0.5?",
    question: { kind: "number" },
    key: { kind: "number", value: 554 },
    explanation: "1.96 × 6/√n ≤ 0.5 needs √n ≥ 23.52, so n ≥ 553.2, and n = 554.",
    hints: ["Set 1.96σ/√n equal to 0.5 and solve for √n.", "Square, and round up."],
    check: statpy("next(n for n in itertools.count(1) if 1.96 * 6 / math.sqrt(n) <= 0.5)"),
  }),
  written({
    id: "ci-transform",
    concept: "stats.confidence-intervals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ci-intervals",
    prompt:
      "A 95 per cent interval for an exponential rate $\\lambda$ runs from 0.2 to 0.5 a minute. What is the upper end of the matching 95 per cent interval for the mean wait $1/\\lambda$, in minutes?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "1/λ is decreasing, so the ends swap: 0.2 ≤ λ ≤ 0.5 exactly when 2 ≤ 1/λ ≤ 5. The upper end is 1/0.2 = 5.",
    hints: [
      "The two events 0.2 ≤ λ ≤ 0.5 and 1/0.5 ≤ 1/λ ≤ 1/0.2 are the same.",
      "Which end of λ gives the larger 1/λ?",
    ],
    check: statpy('max(1 / F("0.2"), 1 / F("0.5"))'),
  }),
  written({
    id: "ci-code",
    concept: "stats.confidence-intervals",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ci-intervals",
    prompt:
      "Define `wald_coverage(n, p, z)`: the exact chance that the Wald interval $\\hat p \\pm z\\sqrt{\\hat p(1 - \\hat p)/n}$ from $n$ tosses holds the true $p$, by adding the binomial chance of every count of heads whose interval does.",
    question: {
      kind: "code",
      fileName: "coverage.py",
      starterCode: `import math


def wald_coverage(n, p, z):
    return 0.95
`,
      tests: `def test_a_fair_coin_tossed_ten_times():
    expect_close(wald_coverage(10, 0.5, 1.96), 0.890625)


def test_a_rare_event_is_badly_covered():
    expect_close(wald_coverage(10, 0.1, 1.96), 0.6496866225)


def test_larger_samples_come_closer():
    expect_close(wald_coverage(40, 0.5, 1.96), 0.9193095322480076)
    expect_close(wald_coverage(100, 0.3, 1.645), 0.8714236469096771)
`,
    },
    solution: `import math


def wald_coverage(n, p, z):
    total = 0.0
    for k in range(n + 1):
        estimate = k / n
        half = z * math.sqrt(estimate * (1 - estimate) / n)
        if estimate - half <= p <= estimate + half:
            total += math.comb(n, k) * p**k * (1 - p) ** (n - k)
    return total
`,
    hints: [
      "Loop over every possible count of heads k from 0 to n.",
      "For each, build the interval from k/n, and add the binomial chance of k if it holds p.",
    ],
  }),

  // The bootstrap.
  written({
    id: "bs-count",
    concept: "stats.bootstrap",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ci-bootstrap",
    prompt: "How many ordered bootstrap samples can be drawn from a data set of 4 values?",
    question: { kind: "number" },
    key: { kind: "number", value: 256 },
    wrong: ["24", "16", "35"],
    explanation: "Each of the 4 draws can be any of the 4 values: 4⁴ = 256.",
    hints: ["A bootstrap sample has as many draws as the data.", "Each draw has 4 choices, with replacement."],
    check: statpy("len(list(itertools.product(range(4), repeat=4)))"),
  }),
  written({
    id: "bs-all-different",
    concept: "stats.bootstrap",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ci-bootstrap",
    prompt: "What is the chance that a bootstrap sample from 5 distinct values contains every one of them?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{24}{625}" },
    wrong: ["\\frac{1}{5}", "\\frac{1}{3125}", "\\frac{1}{120}"],
    explanation: "The 5 draws must be the 5 values in some order: 5! = 120 of the 5⁵ = 3125 samples, which is 24/625.",
    hints: ["Count the ordered samples, then the ones that are orderings of the data.", "5!/5⁵."],
    check: statpyq("prob(lambda *w: len(set(w)) == 5, list(itertools.product(range(5), repeat=5)))"),
  }),
  written({
    id: "bs-mean-variance",
    concept: "stats.bootstrap",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "ci-bootstrap",
    prompt: "The data are 2, 4, 6 and 8. What is the variance of the bootstrap mean, over every bootstrap sample?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.25 },
    wrong: ["1.6667", "5", "6.6667"],
    explanation:
      "The data's variance dividing by n is (9 + 1 + 1 + 9)/4 = 5, and the bootstrap mean's variance is 5/4 = 1.25.",
    hints: [
      "One bootstrap draw has the data's variance, dividing by n.",
      "The mean of n independent draws divides it by n.",
    ],
    check: statpy(`Var(law(lambda *w: avg(w), ${resamples([2, 4, 6, 8])}))`),
  }),
  written({
    id: "bs-left-out",
    concept: "stats.bootstrap",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ci-bootstrap",
    prompt:
      "Data are 10 distinct values. What is the chance that one given value is left out of a bootstrap sample, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.349, tolerance: 0.0005 },
    wrong: ["0.1", "0.651", "0.368"],
    explanation: "Each of the 10 draws misses it with chance 0.9, so all do with chance 0.9¹⁰ ≈ 0.349.",
    hints: ["What is the chance one draw misses it?", "The 10 draws are independent."],
    check: statpyr("(1 - F(1, 10)) ** 10", 3),
  }),
  written({
    id: "bs-normal-interval",
    concept: "stats.bootstrap",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ci-bootstrap",
    prompt:
      "An estimate is 12, and its bootstrap estimates have standard deviation 0.8. What is the upper end of the interval 12 ± 1.96 bootstrap standard errors?",
    question: { kind: "number" },
    key: { kind: "number", value: 13.568 },
    wrong: ["12.8", "13.316", "12.0496"],
    explanation:
      "The bootstrap standard error is the standard deviation of the bootstrap estimates, 0.8: 12 + 1.96 × 0.8 = 13.568.",
    hints: ["The bootstrap standard error is the spread of the bootstrap estimates.", "Add 1.96 of them."],
    check: statpy('12 + F("1.96") * F("0.8")'),
  }),
  written({
    id: "bs-se-exact",
    concept: "stats.bootstrap",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ci-bootstrap",
    prompt:
      "The data are 2, 3 and 7. What is the exact bootstrap standard error of the mean, over all 27 bootstrap samples, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.247, tolerance: 0.0005 },
    explanation:
      "x̄ = 4 and σ̂² = (4 + 1 + 9)/3 = 14/3, so the bootstrap mean has variance 14/9 and standard error √(14/9) ≈ 1.247.",
    hints: [
      "Use the variance of the data dividing by n.",
      "Divide by n again for the mean, then take the square root.",
    ],
    check: statpyr(`math.sqrt(Var(law(lambda *w: avg(w), ${resamples([2, 3, 7])})))`, 3),
  }),
  written({
    id: "bs-median",
    concept: "stats.bootstrap",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ci-bootstrap",
    prompt: "The data are 1, 5 and 9. What is the chance that the median of a bootstrap sample is 5?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{13}{27}" },
    explanation:
      "The median is 5 with three 5s (1 sample), with two 5s and one other value (6 samples), or with one each of 1, 5 and 9 (6 samples): 13 of 27.",
    hints: ["Sort into cases by how many 5s the sample has.", "With one 5, the other two must be one 1 and one 9."],
    check: statpyq(`prob(lambda *w: sorted(w)[1] == 5, ${resamples([1, 5, 9])})`),
  }),
  written({
    id: "bs-maximum",
    concept: "stats.bootstrap",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ci-bootstrap",
    prompt:
      "The data are 20 distinct values. What is the chance that the largest value in a bootstrap sample equals the largest value in the data, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.642, tolerance: 0.0005 },
    explanation:
      "It does unless every draw misses the largest, which has chance (19/20)²⁰ ≈ 0.358, so 1 − 0.358 ≈ 0.642. A lump that large is why the bootstrap fails for the maximum.",
    hints: ["Work out the chance that the largest is never drawn.", "Take it from 1."],
    check: statpyr("1 - (1 - F(1, 20)) ** 20", 3),
  }),
  written({
    id: "bs-code",
    concept: "stats.bootstrap",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ci-bootstrap",
    prompt:
      "Define `exact_bootstrap(data, estimator)`: the law of `estimator` over every ordered bootstrap sample of `data`, as a dictionary from each value to its `Fraction` chance, and `bootstrap_se(law)`: the standard deviation of such a law, as a float.",
    question: {
      kind: "code",
      fileName: "bootstrap.py",
      starterCode: `import itertools
import math
from fractions import Fraction


def exact_bootstrap(data, estimator):
    return {}


def bootstrap_se(law):
    return 0.0
`,
      tests: `import statistics
from fractions import Fraction as F


def mean(sample):
    return F(sum(sample), len(sample))


def test_the_mean_of_three_values():
    law = exact_bootstrap([1, 3, 8], mean)
    expect_equal(sum(law.values()), 1)
    expect_equal(law[F(1)], F(1, 27))
    expect_equal(law[F(4)], F(6, 27))
    expect_close(bootstrap_se(law), (26 / 9) ** 0.5)


def test_the_median():
    law = exact_bootstrap([1, 5, 9], statistics.median)
    expect_equal(law[5], F(13, 27))
    expect_equal(law[1], F(7, 27))
`,
    },
    solution: `import itertools
import math
from fractions import Fraction


def exact_bootstrap(data, estimator):
    n = len(data)
    law = {}
    for sample in itertools.product(data, repeat=n):
        value = estimator(sample)
        law[value] = law.get(value, 0) + Fraction(1, n**n)
    return law


def bootstrap_se(law):
    mean = sum(v * p for v, p in law.items())
    variance = sum((v - mean) ** 2 * p for v, p in law.items())
    return math.sqrt(variance)
`,
    hints: [
      "`itertools.product(data, repeat=len(data))` gives every ordered bootstrap sample, each with chance 1/nⁿ.",
      "Work out the law's mean first, then the mean squared distance from it.",
    ],
  }),

  // The proof.
  written({
    id: "ci-transform-prove",
    concept: "stats.confidence-intervals",
    mode: "reasoning",
    difficulty: 1,
    slot: "ci-prove",
    ...proof(
      "$[L, U]$ is a confidence interval for $\\theta$ at level $1 - \\alpha$: $P_\\theta(L \\le \\theta \\le U) = 1 - \\alpha$ for every $\\theta$. Let $g$ be strictly increasing and $h$ strictly decreasing. Prove that $[g(L), g(U)]$ is a confidence interval for $g(\\theta)$ at level $1 - \\alpha$, and that $[h(U), h(L)]$ is one for $h(\\theta)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows that the event that the new interval holds the new parameter is the same event as L ≤ θ ≤ U, so it has the same chance for every θ.",
            concepts: ["stats.confidence-intervals"],
          },
          {
            criterion: "justified",
            guide:
              "Justifies both directions of each equivalence from strict monotonicity: for increasing g, a ≤ b if and only if g(a) ≤ g(b), the reverse direction needing strictness (or injectivity); for decreasing h, a ≤ b if and only if h(a) ≥ h(b).",
            concepts: ["stats.confidence-intervals"],
          },
          {
            criterion: "cases",
            guide:
              "Treats the decreasing case separately, with the ends swapped, and checks that h(U) ≤ h(L), so the new interval is a genuine interval.",
            concepts: ["stats.confidence-intervals"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that each new interval has coverage exactly 1 − α for every θ, which is what the definition asks.",
            concepts: ["stats.confidence-intervals"],
          },
        ],
        solution: [
          "Fix $\\theta$. Since $g$ is strictly increasing, $a \\le b$ if and only if $g(a) \\le g(b)$: one direction is that $g$ is increasing, and if $a > b$ then $g(a) > g(b)$.",
          "So $L \\le \\theta \\le U$ holds exactly when $g(L) \\le g(\\theta) \\le g(U)$; the two are the same event, and $g(L) \\le g(U)$ as $L \\le U$.",
          "Hence $P_\\theta(g(L) \\le g(\\theta) \\le g(U)) = P_\\theta(L \\le \\theta \\le U) = 1 - \\alpha$, for every $\\theta$.",
          "Since $h$ is strictly decreasing, $a \\le b$ if and only if $h(a) \\ge h(b)$, so $L \\le \\theta \\le U$ holds exactly when $h(U) \\le h(\\theta) \\le h(L)$, and $h(U) \\le h(L)$.",
          "So $P_\\theta(h(U) \\le h(\\theta) \\le h(L)) = 1 - \\alpha$ for every $\\theta$, and both are confidence intervals at level $1 - \\alpha$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "For strictly increasing g, x ≤ y exactly when g(x) ≤ g(y), the converse holding because x > y would give g(x) > g(y).",
              "So the event L ≤ θ ≤ U is the event g(L) ≤ g(θ) ≤ g(U), and its chance is 1 − α for each θ.",
              "For strictly decreasing h, x ≤ y exactly when h(x) ≥ h(y), so L ≤ θ ≤ U is the event h(U) ≤ h(θ) ≤ h(L).",
              "That also has chance 1 − α for every θ, so both are intervals at level 1 − α.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "only one direction of the equivalence",
            answer: [
              "If L ≤ θ ≤ U then g(L) ≤ g(θ) ≤ g(U), as g is increasing.",
              "So the new interval holds g(θ) with chance 1 − α.",
              "For decreasing h the inequalities flip, giving h(U) ≤ h(θ) ≤ h(L), with the same chance.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 2, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the decreasing case left out",
            answer: [
              "For strictly increasing g, a ≤ b if and only if g(a) ≤ g(b).",
              "So L ≤ θ ≤ U and g(L) ≤ g(θ) ≤ g(U) are the same event, with chance 1 − α for every θ.",
              "The same argument works for h.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "the chance put on θ",
            answer: [
              "Given the data, θ lies in [L, U] with probability 1 − α.",
              "Applying g, g(θ) lies in [g(L), g(U)] with probability 1 − α, and likewise for h with the ends swapped.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 1, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
        ],
        hints: [
          "Show that the new interval holds the new parameter in exactly the same samples as the old one holds θ.",
          "Strictly increasing means a ≤ b if and only if g(a) ≤ g(b). What does strictly decreasing give?",
        ],
      },
    ),
  }),
];
