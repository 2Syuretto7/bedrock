import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The one-sided permutation p-value of group a against group b, as Python, for the checks. */
const permutation = (a: readonly number[], b: readonly number[]) =>
  `(lambda a, b: (lambda pool: (lambda d: F(sum(1 for c in itertools.combinations(range(len(pool)), len(a)) if d([pool[i] for i in c]) >= d(a)), math.comb(len(pool), len(a))))(lambda g: F(sum(g), len(a)) - F(sum(pool) - sum(g), len(b))))(a + b))([${a.join(", ")}], [${b.join(", ")}])`;

/** The number of rejections Benjamini–Hochberg makes, as Python, for the checks. */
const bh = (ps: readonly string[], q: string) =>
  `(lambda ps, q: max([k for k in range(1, len(ps) + 1) if sorted(ps)[k - 1] <= k * q / len(ps)], default=0))([${ps.map((p) => `F("${p}")`).join(", ")}], F("${q}"))`;

/** The questions written for Comparing groups. */
export const questions = [
  // Two groups.
  written({
    id: "cg-se-diff",
    concept: "stats.t-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 55,
    slot: "cg-tests",
    prompt:
      "Two independent groups have 50 and 80 members, with standard deviations 10 and 8. What is the standard error of the difference of their means, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.673, tolerance: 0.0005 },
    wrong: ["2.8", "2.309", "1.095"],
    explanation: "√(10²/50 + 8²/80) = √(2 + 0.8) = √2.8 ≈ 1.673. The variances add; the standard errors do not.",
    hints: ["Work out each mean's variance, σ²/n.", "Add them, then take the square root."],
    check: statpyr("math.sqrt(F(10 ** 2, 50) + F(8 ** 2, 80))", 3),
  }),
  written({
    id: "cg-t-two",
    concept: "stats.t-tests",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cg-tests",
    prompt:
      "Two groups have means 30 and 27, and the standard error of their difference is 1.2. What is the two-sample t statistic?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    wrong: ["3", "0.4", "3.6"],
    explanation: "T = (30 − 27)/1.2 = 2.5.",
    hints: ["Divide the difference by its standard error.", "The difference is 3."],
    check: statpy('(30 - 27) / F("1.2")'),
  }),
  written({
    id: "cg-paired-t",
    concept: "stats.t-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cg-tests",
    prompt: "16 paired differences have mean 1.5 and standard deviation 3. What is the paired t statistic?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.5", "8", "0.125"],
    explanation: "T = d̄/(s_d/√n) = 1.5/(3/4) = 2.",
    hints: ["The standard error of the mean difference is s_d/√n.", "√16 = 4."],
    check: statpy('F("1.5") / (F(3) / math.isqrt(16))'),
  }),
  written({
    id: "cg-splits",
    concept: "stats.t-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cg-tests",
    prompt:
      "A permutation test pools 8 values and splits them into a group A of 4 and a group B of 4. How many splits does it compare?",
    question: { kind: "number" },
    key: { kind: "number", value: 70 },
    wrong: ["16", "40320", "35"],
    explanation: "Choosing which 4 of the 8 go to group A: 8 choose 4 = 70.",
    hints: ["A split is fixed by which values go to group A.", "Count the ways to choose 4 of 8."],
    check: statpy("len(list(itertools.combinations(range(8), 4)))"),
  }),
  written({
    id: "cg-pair-variance",
    concept: "stats.t-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cg-tests",
    prompt:
      "Two scores on the same question each have variance 4, and their covariance is 3. What is the variance of their difference?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["8", "14", "5"],
    explanation: "Var(X − Y) = 4 + 4 − 2 × 3 = 2, a quarter of the 8 two independent scores would give.",
    hints: ["Var(X − Y) = Var X + Var Y − 2 Cov(X, Y).", "The covariance is subtracted twice."],
    check: statpy("Var(law(lambda x, y: x - y, [(2, 2)] * 7 + [(-2, -2)] * 7 + [(2, -2), (-2, 2)]))"),
  }),
  written({
    id: "cg-perm-small",
    concept: "stats.t-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cg-tests",
    prompt:
      "Group A is 5 and 8; group B is 1 and 2. What is the one-sided permutation p-value for A's mean being higher?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    explanation:
      "There are 4 choose 2 = 6 splits. A's mean is 5 higher in the observed split, and no other split puts A that far ahead, so the p-value is 1/6.",
    hints: [
      "List the 6 ways to choose two of the four values for A.",
      "Which splits put A's mean at least 5 above B's?",
    ],
    check: statpyq(permutation([5, 8], [1, 2])),
  }),
  written({
    id: "cg-proportions",
    concept: "stats.t-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "cg-tests",
    prompt:
      "Version A of a page converts 120 of 1000 visitors and version B 100 of 1000 others. What is the z statistic for the difference, with each group's own standard error, to two decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.43, tolerance: 0.005 },
    explanation: "SE = √(0.12 × 0.88/1000 + 0.1 × 0.9/1000) ≈ 0.0140, so z ≈ 0.02/0.0140 ≈ 1.43.",
    hints: [
      "Each proportion has variance p̂(1 − p̂)/n.",
      "Add the two variances, take the root, and divide the gap by it.",
    ],
    check: statpyr("F(2, 100) / math.sqrt(F(12, 100) * F(88, 100) / 1000 + F(1, 10) * F(9, 10) / 1000)", 2),
  }),
  written({
    id: "cg-paired-se",
    concept: "stats.t-tests",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "cg-tests",
    prompt:
      "Two models answer the same 1000 questions. Each model's score on a question has variance 0.25, and the two scores on a question have covariance 0.2. What is the standard error of the mean per-question difference?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.01 },
    explanation:
      "One question's difference has variance 0.25 + 0.25 − 2 × 0.2 = 0.1, so the mean of 1000 has standard error √(0.1/1000) = 0.01. Unpaired, it would be √(0.5/1000) ≈ 0.022.",
    hints: ["Find the variance of one question's difference first.", "Then the standard error of a mean of 1000."],
    check: statpy('math.sqrt((F("0.25") + F("0.25") - 2 * F("0.2")) / 1000)'),
  }),
  written({
    id: "cg-code",
    concept: "stats.t-tests",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cg-tests",
    prompt:
      "Define `permutation_p_value(a, b)`: the exact one-sided permutation p-value, as a `Fraction`, for group `a`'s mean exceeding group `b`'s, over every way of choosing `len(a)` of the pooled values for group A. Work in `Fraction`s so that ties count exactly.",
    question: {
      kind: "code",
      fileName: "permutation.py",
      starterCode: `import itertools
from fractions import Fraction


def permutation_p_value(a, b):
    return Fraction(1, 20)
`,
      tests: `from fractions import Fraction as F


def test_three_against_three():
    expect_equal(permutation_p_value([12, 14, 15], [9, 10, 13]), F(1, 10))


def test_two_against_two():
    expect_equal(permutation_p_value([5, 8], [1, 2]), F(1, 6))


def test_ties_count():
    expect_equal(permutation_p_value([1, 2], [1, 2]), F(5, 6))
`,
    },
    solution: `import itertools
from fractions import Fraction


def permutation_p_value(a, b):
    pool = list(a) + list(b)

    def difference(group, rest):
        return Fraction(sum(group), len(group)) - Fraction(sum(rest), len(rest))

    observed = difference(a, b)
    splits = list(itertools.combinations(range(len(pool)), len(a)))
    extreme = 0
    for chosen in splits:
        group = [pool[i] for i in chosen]
        rest = [pool[i] for i in range(len(pool)) if i not in chosen]
        if difference(group, rest) >= observed:
            extreme += 1
    return Fraction(extreme, len(splits))
`,
    hints: [
      "`itertools.combinations(range(len(pool)), len(a))` chooses group A's positions.",
      "Count the splits whose difference is at least the observed one.",
    ],
  }),

  // Multiple comparisons.
  written({
    id: "mc-fwer",
    concept: "stats.multiple-comparisons",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cg-multiple",
    prompt:
      "Ten independent tests of true null hypotheses are each run at level 0.05. What is the chance of at least one false alarm, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.401, tolerance: 0.0005 },
    wrong: ["0.5", "0.05", "0.599"],
    explanation: "All ten fail to reject with chance 0.95¹⁰ ≈ 0.599, so at least one rejects with chance about 0.401.",
    hints: ["Find the chance that none rejects.", "Take it from 1."],
    check: statpyr("1 - (1 - F(5, 100)) ** 10", 3),
  }),
  written({
    id: "mc-bonferroni",
    concept: "stats.multiple-comparisons",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cg-multiple",
    prompt:
      "Bonferroni's correction is used for 25 tests with a family-wise level of 0.05. What level does each test use?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.002 },
    wrong: ["0.05", "0.0125", "1.25"],
    explanation: "Each test uses α/m = 0.05/25 = 0.002.",
    hints: ["Bonferroni divides the level among the tests.", "Each test uses α/m."],
    check: statpy('F("0.05") / 25'),
  }),
  written({
    id: "mc-aa-test",
    concept: "stats.multiple-comparisons",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cg-multiple",
    prompt:
      "An experiment changes nothing, but its dashboard tests 60 metrics, each at level 0.05. How many metrics do you expect to be flagged as significant?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["0", "1", "57"],
    explanation: "Every null is true, and each is rejected with chance 0.05: 60 × 0.05 = 3 metrics on average.",
    hints: ["Every flag here is a false alarm.", "Each has chance α."],
    check: statpy('60 * F("0.05")'),
  }),
  written({
    id: "mc-bh-threshold",
    concept: "stats.multiple-comparisons",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cg-multiple",
    prompt:
      "Benjamini–Hochberg is run on 20 p-values with $q = 0.1$. What threshold does it compare the fourth smallest p-value with?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.005", "0.1", "0.4"],
    explanation: "The k-th smallest is compared with kq/m = 4 × 0.1/20 = 0.02.",
    hints: ["The threshold for the k-th smallest is kq/m.", "Here k = 4, q = 0.1 and m = 20."],
    check: statpy('4 * F("0.1") / 20'),
  }),
  written({
    id: "mc-sidak",
    concept: "stats.multiple-comparisons",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "cg-multiple",
    prompt:
      "Five independent tests should have a family-wise error rate of exactly 0.05. What level should each use, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0102, tolerance: 0.00005 },
    wrong: ["0.01", "0.05", "0.0098"],
    explanation: "Solve 1 − (1 − α)⁵ = 0.05: α = 1 − 0.95^(1/5) ≈ 0.0102, a little above Bonferroni's 0.01.",
    hints: ["Set 1 − (1 − α)⁵ equal to 0.05.", "Solve for 1 − α with a fifth root."],
    check: statpyr("1 - 0.95 ** (1 / 5)", 4),
  }),
  written({
    id: "mc-bh-count",
    concept: "stats.multiple-comparisons",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cg-multiple",
    prompt:
      "Six tests give p-values 0.004, 0.012, 0.019, 0.03, 0.2 and 0.5. How many hypotheses does Benjamini–Hochberg reject at $q = 0.05$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "The thresholds are k × 0.05/6: 0.0083, 0.0167, 0.025, 0.0333, 0.0417 and 0.05. The fourth smallest, 0.03, is below 0.0333, and the fifth, 0.2, is not, so four are rejected.",
    hints: ["Work out kq/m for k = 1 to 6.", "Find the largest k whose p-value is under its threshold."],
    check: statpy(bh(["0.004", "0.012", "0.019", "0.03", "0.2", "0.5"], "0.05")),
  }),
  written({
    id: "mc-critical",
    concept: "stats.multiple-comparisons",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cg-multiple",
    prompt:
      "Twenty one-sided z-tests are corrected by Bonferroni for a family-wise level of 0.05. Above what value must each z statistic be, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.807, tolerance: 0.0005 },
    explanation:
      "Each test runs at 0.05/20 = 0.0025, so z must exceed z₀.₉₉₇₅ ≈ 2.807, against 1.645 for a single test.",
    hints: ["Find each test's level first.", "Then the normal quantile at 1 minus it."],
    check: statpyr("zq(1 - 0.05 / 20)", 3),
  }),
  written({
    id: "mc-half",
    concept: "stats.multiple-comparisons",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cg-multiple",
    prompt:
      "What is the least number of independent tests of true nulls, each at level 0.05, for which a false alarm somewhere is more likely than not?",
    question: { kind: "number" },
    key: { kind: "number", value: 14 },
    explanation: "1 − 0.95ᵐ > 0.5 needs 0.95ᵐ < 0.5. 0.95¹³ ≈ 0.513 and 0.95¹⁴ ≈ 0.488, so 14.",
    hints: ["Find when 0.95ᵐ drops below one half.", "m > log 0.5/log 0.95 ≈ 13.5."],
    check: statpy("next(m for m in itertools.count(1) if 1 - F(95, 100) ** m > F(1, 2))"),
  }),
  written({
    id: "mc-fdr-code",
    concept: "stats.multiple-comparisons",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cg-multiple",
    prompt:
      "Define `benjamini_hochberg(p_values, q)`: the positions in `p_values` of the hypotheses the procedure rejects, in increasing order of position.",
    question: {
      kind: "code",
      fileName: "fdr.py",
      starterCode: `def benjamini_hochberg(p_values, q):
    return [i for i, p in enumerate(p_values) if p <= q]
`,
      tests: `def test_ten_p_values():
    ps = [0.001, 0.008, 0.039, 0.041, 0.042, 0.06, 0.074, 0.205, 0.212, 0.216]
    expect_equal(benjamini_hochberg(ps, 0.05), [0, 1])


def test_out_of_order():
    expect_equal(benjamini_hochberg([0.2, 0.03, 0.002, 0.01], 0.05), [1, 2, 3])


def test_a_later_p_value_can_carry_earlier_ones():
    expect_equal(benjamini_hochberg([0.04, 0.045, 0.05], 0.05), [0, 1, 2])


def test_nothing_rejected():
    expect_equal(benjamini_hochberg([0.3, 0.6], 0.05), [])
`,
    },
    solution: `def benjamini_hochberg(p_values, q):
    m = len(p_values)
    order = sorted(range(m), key=lambda i: p_values[i])
    k = 0
    for rank, i in enumerate(order, start=1):
        if p_values[i] <= rank * q / m:
            k = rank
    return sorted(order[:k])
`,
    hints: [
      "Sort the positions by p-value, and find the largest rank k whose p-value is at most kq/m.",
      "Reject every hypothesis ranked k or better, even one whose own p-value missed its threshold.",
    ],
  }),

  // The proof.
  written({
    id: "mc-bonferroni-prove",
    concept: "stats.multiple-comparisons",
    mode: "reasoning",
    difficulty: 1,
    slot: "cg-prove",
    ...proof(
      "$m$ hypotheses are tested, each at level $\\alpha/m$: if $H_i$ is true, the test of $H_i$ rejects it with chance at most $\\alpha/m$. The tests may depend on one another in any way. Prove that the chance of rejecting at least one true hypothesis is at most $\\alpha$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes the event of a false alarm as the union, over the true hypotheses, of the events that each is rejected, and bounds its chance by the union bound.",
            concepts: ["stats.multiple-comparisons", "prob.union"],
          },
          {
            criterion: "justified",
            guide:
              "States the union bound P(A₁ ∪ … ∪ A_k) ≤ P(A₁) + … + P(A_k), which needs no independence, and uses P(reject Hᵢ) ≤ α/m for each true Hᵢ.",
            concepts: ["prob.union", "stats.multiple-comparisons"],
          },
          {
            criterion: "cases",
            guide:
              "Handles the number of true hypotheses, m₀ ≤ m, which is unknown: the sum is at most m₀α/m ≤ α; and the case m₀ = 0, where the chance is 0.",
            concepts: ["stats.multiple-comparisons"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the family-wise error rate is at most α, whatever the dependence between the tests.",
            concepts: ["stats.multiple-comparisons"],
          },
        ],
        solution: [
          "Let $T$ be the set of true hypotheses, with $m_0 = |T| \\le m$, and let $A_i$ be the event that $H_i$ is rejected.",
          "At least one true hypothesis is rejected exactly when $\\bigcup_{i \\in T} A_i$ happens. If $T$ is empty this event is empty and has chance 0.",
          "Otherwise, by the union bound, which holds for any events, $P\\big(\\bigcup_{i \\in T} A_i\\big) \\le \\sum_{i \\in T} P(A_i)$.",
          "Each $H_i$ with $i \\in T$ is true, so $P(A_i) \\le \\alpha/m$, and the sum is at most $m_0\\alpha/m \\le \\alpha$ since $m_0 \\le m$.",
          "So the family-wise error rate is at most $\\alpha$, with no assumption about how the tests depend on one another. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let T be the true hypotheses and Aᵢ the event that Hᵢ is rejected.",
              "A false alarm is the event ⋃ Aᵢ over i in T; with no true hypotheses it cannot happen.",
              "By the union bound, which needs no independence, its chance is at most Σ P(Aᵢ) ≤ |T| α/m.",
              "As |T| ≤ m this is at most α.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "every hypothesis assumed true",
            answer: [
              "The chance of rejecting at least one is P(A₁ ∪ … ∪ A_m).",
              "By the union bound this is at most m × α/m = α.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
          {
            label: "independence assumed",
            answer: [
              "Each true hypothesis is kept with chance at least 1 − α/m.",
              "The tests are independent, so all are kept with chance at least (1 − α/m)ᵐ ≥ 1 − α by Bernoulli's inequality.",
              "So the chance of any false rejection is at most α.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the bound turned the wrong way",
            answer: [
              "P(A₁ ∪ … ∪ A_m) ≥ P(A₁) + … + P(A_m), since the union contains each event.",
              "Each is at most α/m, so the union is at most α.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write a false alarm as a union of events, one for each true hypothesis.",
          "Which inequality bounds the chance of a union without any independence?",
        ],
      },
    ),
  }),
];
