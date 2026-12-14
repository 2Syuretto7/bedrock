import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Experiments and A/B tests. */
export const questions = [
  // Randomised experiments.
  written({
    id: "ex-potential",
    concept: "stats.experiments",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "ex-ab",
    prompt:
      "Four units have potential outcomes $(Y_i(0), Y_i(1))$ of (3, 5), (2, 2), (4, 7) and (1, 2). What is the average treatment effect?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["6", "4", "2.5"],
    explanation: "The units' effects are 2, 0, 3 and 1, and their average is 6/4 = 1.5.",
    hints: ["Each unit's effect is Y(1) − Y(0).", "Average the four effects."],
    check: statpy("avg([y1 - y0 for y0, y1 in [(3, 5), (2, 2), (4, 7), (1, 2)]])"),
  }),
  written({
    id: "ex-se-ab",
    concept: "stats.experiments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 60,
    slot: "ex-ab",
    prompt:
      "An A/B test has 1000 users in each group; A converts 10 per cent of them and B 12 per cent. What is the standard error of the difference in conversion rates, to four decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.014, tolerance: 0.00005 },
    wrong: ["0.0002", "0.0099", "0.0198"],
    explanation: "The variances of the two rates add: √(0.1 × 0.9/1000 + 0.12 × 0.88/1000) = √0.0001956 ≈ 0.0140.",
    hints: ["Each rate has variance p(1 − p)/n.", "Add the two variances, then take the square root."],
    check: statpyr("math.sqrt(F(1, 10) * F(9, 10) / 1000 + F(12, 100) * F(88, 100) / 1000)", 4),
  }),
  written({
    id: "ex-sample-size",
    concept: "stats.experiments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ex-ab",
    prompt:
      "An A/B test needs 4000 users in each group to find a lift of 2 percentage points with 80 per cent power. How many per group does it need to find a lift of 1 point, at the same level and power?",
    question: { kind: "number" },
    key: { kind: "number", value: 16000 },
    wrong: ["8000", "2000", "4000"],
    explanation: "The sample size grows as 1/δ², so halving the lift multiplies it by 4: 16000 per group.",
    hints: ["n is proportional to 1/δ².", "Halving δ multiplies 1/δ² by 4."],
    check: statpy("4000 * (F(2) / 1) ** 2"),
  }),
  written({
    id: "ex-looks",
    concept: "stats.experiments",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ex-ab",
    prompt:
      "An A/B test will be looked at 5 times. By the union bound, at what level should each look be tested so that the chance of any false positive is at most 0.05?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.01 },
    wrong: ["0.05", "0.25", "0.002"],
    explanation:
      "The chance of a false positive at some look is at most the sum of the five chances, so a level of 0.05/5 = 0.01 at each keeps it at most 0.05.",
    hints: ["The chance of a union is at most the sum of the chances.", "Split 0.05 among the looks."],
    check: statpy('F("0.05") / 5'),
  }),
  written({
    id: "ex-split",
    concept: "stats.experiments",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-ab",
    prompt:
      "An A/B test sends each of 10,000 users to version B by the toss of a fair coin. What is the standard deviation of the number sent to B?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    wrong: ["2500", "100", "25"],
    explanation:
      "The number sent to B is binomial with n = 10000 and p = 1/2, so its variance is np(1 − p) = 2500 and its standard deviation 50. A split far further than a few times 50 from 5000 means the randomisation is broken.",
    hints: ["The count is binomial.", "Its variance is np(1 − p); take the square root."],
    check: statpy("math.sqrt(Var(binom(400, F(1, 2))) * 10000 / 400)"),
  }),
  written({
    id: "ex-test",
    concept: "stats.experiments",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ex-ab",
    prompt:
      "An A/B test sends 2000 users to each version. 200 buy on version A and 250 on version B. What is the z statistic for B's rate minus A's, with the unpooled standard error, to two decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5, tolerance: 0.005 },
    explanation:
      "The rates are 0.1 and 0.125, so the difference is 0.025, with standard error √(0.1 × 0.9/2000 + 0.125 × 0.875/2000) ≈ 0.00998. Then z ≈ 0.025/0.00998 ≈ 2.50.",
    hints: ["Turn the counts into rates first.", "z is the difference over its standard error."],
    check: statpyr(
      "(lambda a, b, n: (b - a) / math.sqrt(a * (1 - a) / n + b * (1 - b) / n))(F(200, 2000), F(250, 2000), 2000)",
      2,
    ),
  }),
  written({
    id: "ex-n",
    concept: "stats.experiments",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "ex-ab",
    prompt:
      "A metric has standard deviation 20 in each group. How many users per group does a two-sided test at the 5 per cent level need, for 80 per cent power to find a difference of 2? Use $z$ values 1.96 and 0.842, and round up.",
    question: { kind: "number" },
    key: { kind: "number", value: 1571 },
    explanation: "n = (1.96 + 0.842)² × (20² + 20²)/2² = 7.851 × 800/4 ≈ 1570.2, which rounds up to 1571.",
    hints: ["Use n = (z₁ + z₂)²(σ_A² + σ_B²)/δ².", "Round up: a fraction of a user still has to be a whole one."],
    check: statpy('math.ceil((F("1.96") + F("0.842")) ** 2 * (20 ** 2 + 20 ** 2) / 2 ** 2)'),
  }),
  written({
    id: "ex-metrics",
    concept: "stats.experiments",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-ab",
    prompt:
      "An A/B test of two identical versions checks 4 independent metrics, each at the 5 per cent level. What is the chance that at least one shows a significant difference, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.185, tolerance: 0.0005 },
    explanation:
      "Each metric stays quiet with chance 0.95, and all four do with chance 0.95⁴ ≈ 0.815, so at least one fires with chance about 0.185.",
    hints: ["Find the chance that none is significant.", "Subtract it from 1."],
    check: statpyr("1 - F(95, 100) ** 4", 3),
  }),
  written({
    id: "ex-code",
    concept: "stats.experiments",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-ab",
    prompt:
      "Define `ab_test(buy_a, n_a, buy_b, n_b)`, the difference in conversion rates, B's minus A's, and its z statistic with the unpooled standard error, as a tuple of floats; and `users_needed(sd, delta, z_alpha=1.96, z_beta=0.842)`, the users each of two groups needs, rounded up, when the metric has standard deviation `sd` in both.",
    question: {
      kind: "code",
      fileName: "abtest.py",
      starterCode: `import math


def ab_test(buy_a, n_a, buy_b, n_b):
    return 0.0, 0.0


def users_needed(sd, delta, z_alpha=1.96, z_beta=0.842):
    return 0
`,
      tests: `import math


def test_checkout_page():
    diff, z = ab_test(100, 1000, 130, 1000)
    expect_close(diff, 0.03)
    expect_close(z, 0.03 / math.sqrt(0.1 * 0.9 / 1000 + 0.13 * 0.87 / 1000))


def test_no_difference():
    diff, z = ab_test(50, 500, 60, 600)
    expect_close(diff, 0.0)
    expect_close(z, 0.0)


def test_b_worse():
    diff, z = ab_test(250, 2000, 200, 2000)
    expect_close(diff, -0.025)
    expect_close(z, -2.504, tol=1e-3)


def test_users_needed():
    expect_equal(users_needed(20, 2), 1571)
    expect_equal(users_needed(1, 1, 1.96, 1.282), 22)
`,
    },
    solution: `import math


def ab_test(buy_a, n_a, buy_b, n_b):
    pa, pb = buy_a / n_a, buy_b / n_b
    se = math.sqrt(pa * (1 - pa) / n_a + pb * (1 - pb) / n_b)
    return pb - pa, (pb - pa) / se


def users_needed(sd, delta, z_alpha=1.96, z_beta=0.842):
    return math.ceil((z_alpha + z_beta) ** 2 * 2 * sd**2 / delta**2)
`,
    hints: [
      "Each rate's variance is p(1 − p)/n, and the two add.",
      "n = (z_alpha + z_beta)² × 2sd²/delta², rounded up with math.ceil.",
    ],
  }),

  // Confounding.
  written({
    id: "cf-overall",
    concept: "stats.confounding",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "ex-confounding",
    prompt:
      "A hospital treats 100 mild cases, of whom 95 survive, and 400 severe cases, of whom 240 survive. What is its overall survival rate?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.67 },
    wrong: ["0.775", "0.6", "0.95"],
    explanation:
      "335 of its 500 patients survive, 0.67: the average of 0.95 and 0.6 weighted by the 100 and 400 cases, not the plain average 0.775.",
    hints: ["Add up all the survivors and all the patients.", "The severe cases carry four times the weight."],
    check: statpy("F(95 + 240, 100 + 400)"),
  }),
  written({
    id: "cf-standardised",
    concept: "stats.confounding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-confounding",
    prompt:
      "A treatment cures 90 per cent of mild cases and 60 per cent of severe ones. Standardised to a population that is 70 per cent mild and 30 per cent severe, what is its cure rate?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.81 },
    wrong: ["0.75", "0.69", "0.9"],
    explanation: "Weight each group's rate by its share of the population: 0.7 × 0.9 + 0.3 × 0.6 = 0.81.",
    hints: ["Weight the rates by the population's shares.", "0.7 goes with the mild cases."],
    check: statpy('st.fmean([F("0.9"), F("0.6")], weights=[F("0.7"), F("0.3")])'),
  }),
  written({
    id: "cf-spurious",
    concept: "stats.confounding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-confounding",
    prompt:
      "Half of a population has a trait, and exactly those people take a pill. The pill does nothing, but the trait adds 2 to an outcome. What is the mean outcome of those who take the pill minus that of those who do not?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0", "1", "4"],
    explanation:
      "Everyone who takes the pill has the trait and no one else does, so the groups differ by the trait's 2. The pill's effect is 0; the difference of 2 is all confounding.",
    hints: ["Who takes the pill?", "The groups differ in the trait, which adds 2."],
    check: statpy("(lambda us: avg([2 * u for u in us if u == 1]) - avg([2 * u for u in us if u == 0]))([0, 1])"),
  }),
  written({
    id: "cf-adjusted",
    concept: "stats.confounding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ex-confounding",
    prompt:
      "Among mild cases, treatment A's recovery rate is 5 percentage points above B's; among severe cases it is 4 points above. Mild cases are 60 per cent of the population. What is the standardised difference, in points?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.6 },
    wrong: ["4.5", "4.4", "9"],
    explanation: "Average the differences within groups, weighted by the population's shares: 0.6 × 5 + 0.4 × 4 = 4.6.",
    hints: ["Weight each group's difference by its share.", "0.6 goes with the mild cases."],
    check: statpy('F("0.6") * 5 + F("0.4") * 4'),
  }),
  written({
    id: "cf-berkson",
    concept: "stats.confounding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ex-confounding",
    prompt:
      "Two illnesses strike independently, each with chance 1/2. A hospital admits everyone who has at least one of them. What fraction of its patients have the second illness?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    wrong: ["\\frac{1}{2}", "\\frac{1}{4}", "\\frac{3}{4}"],
    explanation:
      "Of the four equally likely cases, three have an illness and are admitted, and two of those have the second one: 2/3. Among those with the first illness it is only 1/2, so in hospital the two look linked though they are not.",
    hints: ["List the four equally likely cases.", "Keep only those admitted."],
    check: statpyq(
      "(lambda pts: F(sum(1 for a, b in pts if b), len(pts)))([(a, b) for a in (0, 1) for b in (0, 1) if a or b])",
    ),
  }),
  written({
    id: "cf-reversal",
    concept: "stats.confounding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ex-confounding",
    prompt:
      "Treatment A cures 90 per cent of mild cases and 60 per cent of severe ones; B cures 85 and 55 per cent. Of B's patients, 20 per cent are severe. Above what share of severe cases among A's patients is A's overall cure rate lower than B's? Give a fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{11}{30}" },
    explanation:
      "B's overall rate is 0.8 × 0.85 + 0.2 × 0.55 = 0.79. With a share s severe, A's is 0.9 − 0.3s, which falls below 0.79 once s > 0.11/0.3 = 11/30.",
    hints: ["Work out B's overall rate.", "Write A's overall rate in terms of its severe share s, and solve."],
    check: statpyq(
      '(lambda f: f(0) / (f(0) - f(1)))(lambda s: (1 - s) * F("0.9") + s * F("0.6") - (F("0.8") * F("0.85") + F("0.2") * F("0.55")))',
    ),
  }),
  written({
    id: "cf-naive",
    concept: "stats.confounding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ex-confounding",
    prompt:
      "Half of a population has a trait. Those with it take a treatment with chance 0.8, the rest with chance 0.2. The treatment adds 1 to an outcome and the trait adds 4. What is the mean outcome of the treated minus that of the untreated?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.4 },
    explanation:
      "By Bayes' theorem, 0.8 of the treated have the trait and 0.2 of the untreated do. So the difference is the treatment's 1 plus 4 × (0.8 − 0.2) = 2.4 from the trait: 3.4, though the effect is only 1.",
    hints: [
      "Find the share with the trait among the treated, and among the untreated.",
      "The difference is the treatment's effect plus 4 times the difference in those shares.",
    ],
    check: statpy(
      "(lambda w: (lambda m: m(1) - m(0))(lambda t: sum(p * (t + 4 * u) for (u, s), p in w.items() if s == t) / sum(p for (u, s), p in w.items() if s == t)))({(u, t): F(1, 2) * (F(4, 5) if u else F(1, 5)) ** t * (1 - (F(4, 5) if u else F(1, 5))) ** (1 - t) for u in (0, 1) for t in (0, 1)})",
    ),
  }),
  written({
    id: "cf-selected",
    concept: "stats.confounding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "ex-confounding",
    prompt:
      "Two illnesses strike independently, each with chance 1/3. A clinic sees everyone who has at least one. Among its patients, what is the chance of the second illness given the first, minus the chance of the second illness?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{4}{15}" },
    explanation:
      "The clinic sees 1 − (2/3)² = 5/9 of people, so among its patients the second illness has chance (1/3)/(5/9) = 3/5. Everyone with the first is seen, so given the first the chance is still 1/3. The difference is 1/3 − 3/5 = −4/15: selection made two independent illnesses look negatively linked.",
    hints: [
      "Find the chance of being seen, and of the second illness among those seen.",
      "Everyone with the first illness is seen, so given it, the second keeps its chance.",
    ],
    check: statpyq(
      "(lambda w: (lambda seen: sum(p for (a, b), p in seen.items() if a and b) / sum(p for (a, b), p in seen.items() if a) - sum(p for (a, b), p in seen.items() if b) / sum(seen.values()))({k: p for k, p in w.items() if k[0] or k[1]}))({(a, b): (F(1, 3) if a else F(2, 3)) * (F(1, 3) if b else F(2, 3)) for a in (0, 1) for b in (0, 1)})",
    ),
  }),
  written({
    id: "cf-code",
    concept: "stats.confounding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-confounding",
    prompt:
      "A table maps each group to a dict from each arm to a tuple of (successes, units). Define `overall(table, arm)`, the arm's success rate over all groups, and `standardised(table, arm)`, its rates within groups averaged with weights equal to each group's share of all units in the table, both as `Fraction`s.",
    question: {
      kind: "code",
      fileName: "simpson.py",
      starterCode: `from fractions import Fraction


def overall(table, arm):
    return Fraction(0)


def standardised(table, arm):
    return Fraction(0)
`,
      tests: `from fractions import Fraction as F

KIDNEY = {
    "small": {"A": (81, 87), "B": (234, 270)},
    "large": {"A": (192, 263), "B": (55, 80)},
}


def test_overall():
    expect_equal(overall(KIDNEY, "A"), F(273, 350))
    expect_equal(overall(KIDNEY, "B"), F(289, 350))


def test_standardised():
    expect_equal(standardised(KIDNEY, "A"), F(357, 700) * F(81, 87) + F(343, 700) * F(192, 263))
    expect_equal(standardised(KIDNEY, "B"), F(357, 700) * F(234, 270) + F(343, 700) * F(55, 80))


def test_the_paradox():
    expect_equal(overall(KIDNEY, "A") < overall(KIDNEY, "B"), True)
    expect_equal(standardised(KIDNEY, "A") > standardised(KIDNEY, "B"), True)


def test_one_group():
    table = {"all": {"A": (3, 4), "B": (1, 2)}}
    expect_equal(overall(table, "A"), F(3, 4))
    expect_equal(standardised(table, "A"), F(3, 4))
`,
    },
    solution: `from fractions import Fraction


def overall(table, arm):
    wins = sum(row[arm][0] for row in table.values())
    units = sum(row[arm][1] for row in table.values())
    return Fraction(wins, units)


def standardised(table, arm):
    sizes = {group: sum(n for _, n in row.values()) for group, row in table.items()}
    everyone = sum(sizes.values())
    return sum(Fraction(sizes[g], everyone) * Fraction(*table[g][arm]) for g in table)
`,
    hints: [
      "For the overall rate, add up the arm's successes and units across the groups.",
      "For the standardised rate, weight each group's rate by its units in both arms over all the units.",
    ],
  }),

  // The proof.
  written({
    id: "ex-ate-prove",
    concept: "stats.experiments",
    mode: "reasoning",
    difficulty: 1,
    slot: "ex-prove",
    ...proof(
      "An experiment has $N$ units with fixed potential outcomes $Y_i(1)$ and $Y_i(0)$. A set of $m$ of them, $0 < m < N$, is chosen for treatment, every such set equally likely, and unit $i$'s observed outcome is $Y_i(1)$ if it is treated and $Y_i(0)$ if not. Prove that the treated units' mean outcome minus the other units' is an unbiased estimator of the average treatment effect $\\tau = \\frac1N\\sum_i \\big(Y_i(1) - Y_i(0)\\big)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes each group's mean with treatment indicators Wᵢ, as (1/m)Σ WᵢYᵢ(1) and (1/(N − m))Σ(1 − Wᵢ)Yᵢ(0), and takes expectations by linearity.",
            concepts: ["stats.experiments", "prob.linearity"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that P(Wᵢ = 1) = m/N, by counting the sets of m that contain unit i or by symmetry, so E[Wᵢ] = m/N and E[1 − Wᵢ] = (N − m)/N.",
            concepts: ["stats.experiments", "prob.equally-likely"],
          },
          {
            criterion: "definitions",
            guide:
              "Treats the potential outcomes as fixed numbers and the assignment as the only randomness, and uses the observed outcome correctly: Yᵢ(1) for treated units, Yᵢ(0) for the rest.",
            concepts: ["stats.experiments"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the expected difference in means is (1/N)ΣYᵢ(1) − (1/N)ΣYᵢ(0) = τ.",
            concepts: ["stats.experiments"],
          },
        ],
        solution: [
          "Let $W_i = 1$ if unit $i$ is treated and 0 if not. A treated unit shows $Y_i(1)$ and the others $Y_i(0)$, so the treated mean is $\\bar Y_T = \\frac1m\\sum_i W_i Y_i(1)$ and the other mean is $\\bar Y_C = \\frac{1}{N-m}\\sum_i (1 - W_i) Y_i(0)$.",
          "Of the $\\binom{N}{m}$ equally likely sets, $\\binom{N-1}{m-1}$ contain unit $i$, so $E[W_i] = P(W_i = 1) = \\binom{N-1}{m-1}\\big/\\binom{N}{m} = m/N$.",
          "The potential outcomes are fixed, so by linearity $E[\\bar Y_T] = \\frac1m\\sum_i \\frac{m}{N} Y_i(1) = \\frac1N\\sum_i Y_i(1)$; likewise $E[1 - W_i] = (N-m)/N$ gives $E[\\bar Y_C] = \\frac1N\\sum_i Y_i(0)$.",
          "Hence $E[\\bar Y_T - \\bar Y_C] = \\frac1N\\sum_i \\big(Y_i(1) - Y_i(0)\\big) = \\tau$, and the difference in means is unbiased. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let Wᵢ be 1 if unit i is treated. Then the treated mean is (1/m)Σ WᵢYᵢ(1) and the control mean (1/(N − m))Σ(1 − Wᵢ)Yᵢ(0).",
              "C(N − 1, m − 1) of the C(N, m) equally likely sets contain i, so P(Wᵢ = 1) = m/N.",
              "The Yᵢ(1), Yᵢ(0) are constants, so E[treated mean] = (1/m)Σ(m/N)Yᵢ(1) = (1/N)ΣYᵢ(1), and E[control mean] = (1/(N − m))Σ((N − m)/N)Yᵢ(0) = (1/N)ΣYᵢ(0).",
              "So the expected difference is (1/N)Σ(Yᵢ(1) − Yᵢ(0)) = τ.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the inclusion chance asserted",
            answer: [
              "Write the treated mean as (1/m)Σ WᵢYᵢ(1) and the control mean as (1/(N − m))Σ(1 − Wᵢ)Yᵢ(0), where Wᵢ says whether i is treated; only the Wᵢ are random.",
              "Each unit is treated with chance m/N, since m of the N are treated at random.",
              "By linearity the treated mean has expectation (1/N)ΣYᵢ(1) and the control mean (1/N)ΣYᵢ(0), so the difference has expectation τ.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "every effect seen",
            answer: [
              "Each unit's observed outcome is its effect Yᵢ(1) − Yᵢ(0).",
              "So the difference in means is an average of effects, and its expectation is τ.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
          {
            label: "randomisation as a slogan",
            answer: [
              "Because the treatment is assigned at random, the treated and control groups are identical.",
              "So the treated mean equals the average of Yᵢ(1) over all units, and the control mean the average of Yᵢ(0).",
              "So the difference in means is τ.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write each group's mean with an indicator Wᵢ of whether unit i is treated.",
          "Work out P(Wᵢ = 1), then use linearity of expectation.",
        ],
      },
    ),
  }),
];
