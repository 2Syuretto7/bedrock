import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Describing data, each served as written. */
export const questions = [
  // The mean.
  written({
    id: "dd-mean-list",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 30,
    slot: "dd-mean",
    prompt: "What is the mean of 1, 9, 2, 6 and 17?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["35", "8.75", "6"],
    explanation: "The values add up to 35, and there are 5 of them, so the mean is 35/5 = 7. The median is 6.",
    hints: ["Add them up.", "Divide by how many there are."],
    check: statpy("avg([1, 9, 2, 6, 17])"),
  }),
  written({
    id: "dd-mean-pooled",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-mean",
    prompt:
      "A model is evaluated on two test sets: 300 examples with mean loss 0.40, and 100 examples with mean loss 0.80. What is its mean loss over all 400?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.6", "1.2", "0.7"],
    explanation:
      "The totals are 300 × 0.40 = 120 and 100 × 0.80 = 80, so the mean over all 400 is 200/400 = 0.5. The plain mean of the two means, 0.6, counts the small set as much as the large one.",
    hints: ["Turn each mean back into a total.", "Divide the grand total by 400."],
    check: statpy("avg([F('0.40')] * 300 + [F('0.80')] * 100)"),
  }),
  written({
    id: "dd-mean-balance",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dd-mean",
    prompt:
      "The values 3, 5, 8 and 12 have mean 7. What is $(3 - 7) + (5 - 7) + (8 - 7) + (12 - 7)$, the sum of their deviations from the mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["28", "14", "7"],
    explanation: "The deviations are −4, −2, 1 and 5, which add up to 0: the mean is the point the values balance on.",
    hints: ["Work out each deviation, with its sign.", "The mean balances the values."],
    check: statpy("sum(x - avg([3, 5, 8, 12]) for x in [3, 5, 8, 12])"),
  }),
  written({
    id: "dd-mean-least-squares",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-mean",
    prompt: "For the data 2, 4 and 9, which constant $c$ makes $\\sum (x_i - c)^2$ as small as possible?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "5.5", "15"],
    explanation:
      "The sum of squared deviations is least at the mean, (2 + 4 + 9)/3 = 5. The median, 4, makes the sum of absolute deviations least instead.",
    hints: ["Which summary makes squared errors least?", "Work out the mean."],
    check: statpy("min(range(0, 16), key=lambda c: sum((x - c) ** 2 for x in [2, 4, 9]))"),
  }),
  written({
    id: "dd-mean-shifted-squares",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dd-mean",
    prompt:
      "The data 2, 4 and 9 have mean 5 and $\\sum (x_i - 5)^2 = 26$. Using $\\sum (x_i - c)^2 = \\sum (x_i - \\bar x)^2 + n(\\bar x - c)^2$, what is $\\sum (x_i - 7)^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 38 },
    wrong: ["30", "28", "32"],
    explanation: "With n = 3 and x̄ − c = −2, the sum is 26 + 3 × 4 = 38. Directly: 25 + 9 + 4 = 38.",
    hints: ["Here n = 3 and x̄ − c = 5 − 7.", "The extra term is n times a square."],
    check: statpy("sum((x - 7) ** 2 for x in [2, 4, 9])"),
  }),
  written({
    id: "dd-mean-removed",
    concept: "stats.mean",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "dd-mean",
    prompt:
      "The mean of 8 numbers is 12. When one of them is removed, the mean of the other 7 is 11. What number was removed?",
    question: { kind: "number" },
    key: { kind: "number", value: 19 },
    explanation:
      "The 8 numbers add up to 8 × 12 = 96 and the other 7 to 7 × 11 = 77, so the one removed is 96 − 77 = 19.",
    hints: ["A mean times a count is a total.", "Compare the two totals."],
    check: statpy("8 * 12 - 7 * 11"),
  }),
  written({
    id: "dd-mean-fourth-seed",
    concept: "stats.mean",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-mean",
    prompt:
      "Three seeds of a training run reach a mean accuracy of 0.82. A fourth seed is run. What accuracy must it reach for the mean of all four to be 0.84?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.9 },
    explanation:
      "Four seeds with mean 0.84 add up to 3.36, and the first three add up to 2.46, so the fourth must reach 3.36 − 2.46 = 0.90.",
    hints: ["Work out the total you need and the total you have.", "The fourth seed makes up the difference."],
    check: statpy("4 * F('0.84') - 3 * F('0.82')"),
  }),
  written({
    id: "dd-mean-other-group",
    concept: "stats.mean",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-mean",
    prompt:
      "A batch of 30 examples has mean loss 0.64. The 12 examples from one source have mean loss 0.70. What is the mean loss of the other 18?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation:
      "The batch's total is 30 × 0.64 = 19.2 and the 12 add 12 × 0.70 = 8.4, so the other 18 add up to 10.8, a mean of 10.8/18 = 0.6.",
    hints: ["Turn the means into totals.", "Share what is left among the 18."],
    check: statpy("(30 * F('0.64') - 12 * F('0.70')) / 18"),
  }),
  written({
    id: "dd-mean-code",
    concept: "stats.mean",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-mean",
    prompt:
      "Define `mean(xs)`, the mean of a list, which raises `ValueError` for an empty list, and `pooled_mean(groups)`, the mean of all the values in groups given as a list of `(count, mean)` pairs, which raises `ValueError` when the counts add up to 0.",
    question: {
      kind: "code",
      fileName: "means.py",
      starterCode: `def mean(xs):
    return 0


def pooled_mean(groups):
    return 0
`,
      tests: `def test_a_mean():
    expect_equal(mean([1, 9, 2, 6, 17]), 7)
    expect_close(mean([0.1, 0.2, 0.3]), 0.2)


def test_an_empty_list_has_no_mean():
    with expect_raises(ValueError):
        mean([])


def test_groups_are_weighted_by_their_sizes():
    expect_close(pooled_mean([(300, 0.4), (100, 0.8)]), 0.5)
    expect_close(pooled_mean([(1, 10), (3, 2)]), 4)


def test_pooled_means_agree_with_the_mean_of_everything():
    a, b = [1, 2, 3, 10], [4, 6]
    expect_close(pooled_mean([(len(a), mean(a)), (len(b), mean(b))]), mean(a + b))


def test_no_values_at_all():
    with expect_raises(ValueError):
        pooled_mean([(0, 5)])
`,
    },
    solution: `def mean(xs):
    if not xs:
        raise ValueError("an empty list has no mean")
    return sum(xs) / len(xs)


def pooled_mean(groups):
    count = sum(n for n, _ in groups)
    if count == 0:
        raise ValueError("no values to take the mean of")
    return sum(n * m for n, m in groups) / count
`,
    hints: [
      "An empty list is falsy, so `if not xs:` catches it.",
      "A group of n values with mean m has total n × m.",
      "Divide the sum of the totals by the sum of the counts.",
    ],
  }),

  // The running mean.
  written({
    id: "dd-running-update",
    concept: "stats.running-mean",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-running",
    prompt: "After 9 values the running mean is 4. The 10th value is 14. What is the running mean now?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["9", "5.4", "18"],
    explanation: "m₁₀ = m₉ + (x₁₀ − m₉)/10 = 4 + 10/10 = 5. Equally, the total goes from 36 to 50, shared over 10.",
    hints: ["The new value moves the mean by a tenth of the gap.", "Or: 9 × 4 is the old total."],
    check: statpy("(9 * 4 + 14) / F(10)"),
  }),
  written({
    id: "dd-running-ema-step",
    concept: "stats.running-mean",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-running",
    prompt:
      "An exponential moving average with $\\beta = 0.9$ reads 2.0. The next value is 3.0. What does it read now?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.1 },
    wrong: ["2.9", "2.5", "3"],
    explanation: "e = 0.9 × 2.0 + 0.1 × 3.0 = 1.8 + 0.3 = 2.1. The old average keeps 90 per cent of the weight.",
    hints: ["eₖ = βeₖ₋₁ + (1 − β)xₖ.", "β multiplies the old average, not the new value."],
    check: statpy("F('0.9') * 2 + F('0.1') * 3"),
  }),
  written({
    id: "dd-running-ema-weight",
    concept: "stats.running-mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dd-running",
    prompt:
      "In an exponential moving average with $\\beta = 0.9$, the newest value has weight $1 - \\beta = 0.1$. What weight does the value from 3 steps before it carry?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0729 },
    wrong: ["0.729", "0.081", "0.06561"],
    explanation:
      "The value j steps back has weight (1 − β)βʲ, so 3 steps back it is 0.1 × 0.9³ = 0.1 × 0.729 = 0.0729.",
    hints: ["Each step back multiplies the weight by β.", "Start from 0.1 and multiply by 0.9 three times."],
    check: statpy("F('0.1') * F('0.9') ** 3"),
  }),
  written({
    id: "dd-running-ema-start",
    concept: "stats.running-mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dd-running",
    prompt:
      "An exponential moving average with $\\beta = 0.9$ starts at 0, and every value fed to it is 5. What does it read after 2 values?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.95 },
    wrong: ["5", "1", "0.5"],
    explanation:
      "e₁ = 0.1 × 5 = 0.5 and e₂ = 0.9 × 0.5 + 0.5 = 0.95, which is 5(1 − 0.9²). Starting at 0 biases it towards 0, and dividing by 1 − 0.9² = 0.19 would give 5.",
    hints: ["Apply the update twice, from e₀ = 0.", "e₁ = (1 − β) × 5."],
    check: statpy("(lambda e1: F('0.9') * e1 + F('0.1') * 5)(F('0.1') * 5)"),
  }),
  written({
    id: "dd-running-ema-correct",
    concept: "stats.running-mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dd-running",
    prompt:
      "An exponential moving average with $\\beta = 0.5$ started at 0 and reads 3 after 2 steps. What is its bias-corrected value $e_2/(1 - \\beta^2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "12"],
    explanation: "1 − 0.5² = 0.75, so the corrected value is 3/0.75 = 4.",
    hints: ["Work out 1 − β².", "Divide the reading by it."],
    check: statpy("3 / (1 - F(1, 2) ** 2)"),
  }),
  written({
    id: "dd-running-logged",
    concept: "stats.running-mean",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "dd-running",
    prompt: "The running means after steps 1 to 4 of a run are 3, 4, 5 and 5.5. What value was logged at step 4?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation: "After 4 steps the total is 4 × 5.5 = 22, and after 3 it was 3 × 5 = 15, so step 4 logged 7.",
    hints: ["A running mean times its step number is the total so far.", "Compare the last two totals."],
    check: statpy("4 * F('5.5') - 3 * 5"),
  }),
  written({
    id: "dd-running-needed",
    concept: "stats.running-mean",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-running",
    prompt:
      "After 99 steps the running mean of a loss is 2.40. What loss at step 100 would make the running mean exactly 2.39?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.4 },
    explanation:
      "The total must go from 99 × 2.40 = 237.6 to 100 × 2.39 = 239, so step 100 must log 1.4. Late in a run it takes a value far from the mean to move it at all.",
    hints: ["Work out the total now and the total needed.", "The new loss is the difference."],
    check: statpy("100 * F('2.39') - 99 * F('2.40')"),
  }),
  written({
    id: "dd-running-ema-three",
    concept: "stats.running-mean",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "dd-running",
    prompt:
      "An exponential moving average with $\\beta = 0.5$ starts at 0 and is fed 4, then 8, then 2. What is its bias-corrected value after the third?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "e₁ = 2, e₂ = 0.5 × 2 + 4 = 5 and e₃ = 0.5 × 5 + 1 = 3.5. Corrected, 3.5/(1 − 0.5³) = 3.5/0.875 = 4: the weights 1/7, 2/7 and 4/7 on 4, 8 and 2.",
    hints: ["Apply eₖ = βeₖ₋₁ + (1 − β)xₖ three times.", "Then divide by 1 − β³."],
    check: statpy(
      "(lambda b: (lambda e: e / (1 - b ** 3))(b * (b * ((1 - b) * 4) + (1 - b) * 8) + (1 - b) * 2))(F(1, 2))",
    ),
  }),
  written({
    id: "dd-running-code",
    concept: "stats.running-mean",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-running",
    prompt:
      "Define `running_means(xs)`, the list of means of the first 1, 2, …, n values, worked out with the update $m_k = m_{k-1} + (x_k - m_{k-1})/k$, and `ema(xs, beta)`, the list of bias-corrected exponential moving averages $e_k/(1 - \\beta^k)$, starting from $e_0 = 0$.",
    question: {
      kind: "code",
      fileName: "averages.py",
      starterCode: `def running_means(xs):
    return []


def ema(xs, beta):
    return []
`,
      tests: `def test_running_means():
    expect_equal(running_means([2, 4, 9]), [2, 3, 5])
    expect_equal(running_means([]), [])


def test_running_means_leave_the_list_alone():
    xs = [3, 1]
    running_means(xs)
    expect_equal(xs, [3, 1])


def test_ema_of_a_constant_is_the_constant():
    for value in ema([5, 5, 5, 5], 0.9):
        expect_close(value, 5)


def test_ema_weights_recent_values():
    got = ema([4, 8, 2], 0.5)
    expect_close(got[0], 4)
    expect_close(got[1], 20 / 3)
    expect_close(got[2], 4)
`,
    },
    solution: `def running_means(xs):
    out = []
    m = 0
    for k, x in enumerate(xs, start=1):
        m = m + (x - m) / k
        out.append(m)
    return out


def ema(xs, beta):
    out = []
    e = 0
    for k, x in enumerate(xs, start=1):
        e = beta * e + (1 - beta) * x
        out.append(e / (1 - beta ** k))
    return out
`,
    hints: [
      "Keep one number for the mean so far, and count the steps from 1.",
      "For the moving average, keep eₖ itself and correct only what you append.",
    ],
  }),

  // The median and quantiles.
  written({
    id: "dd-quantiles-median",
    concept: "stats.quantiles",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "dd-quantiles",
    prompt: "What is the median of 7, 3, 12, 5, 9 and 20?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["8.5", "7", "9"],
    explanation:
      "Sorted, the values are 3, 5, 7, 9, 12, 20. There are six, so the median is the mean of the middle two: (7 + 9)/2 = 8.",
    hints: ["Sort them first.", "With an even count, take the mean of the middle two."],
    check: statpy("st.median([7, 3, 12, 5, 9, 20])"),
  }),
  written({
    id: "dd-quantiles-quartile",
    concept: "stats.quantiles",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dd-quantiles",
    prompt:
      "The q-quantile sits at position $(n - 1)q$ of the sorted list, counting from 0, between neighbours. What is the lower quartile of 1, 3, 4, 8, 10, 11, 14?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    wrong: ["3", "4", "8"],
    explanation:
      "With n = 7, the position is 6 × 0.25 = 1.5, halfway between position 1, which holds 3, and position 2, which holds 4: 3.5.",
    hints: ["Work out (n − 1)q.", "Positions count from 0, and a half means halfway between."],
    check: statpy("st.quantiles([1, 3, 4, 8, 10, 11, 14], n=4, method='inclusive')[0]"),
  }),
  written({
    id: "dd-quantiles-fence",
    concept: "stats.quantiles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-quantiles",
    prompt:
      "The quartiles of a data set are 12 and 20. By the 1.5 × IQR rule, above what value is a point flagged as an outlier?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    wrong: ["28", "38", "24"],
    explanation: "The IQR is 20 − 12 = 8, so the upper fence is 20 + 1.5 × 8 = 32.",
    hints: ["The IQR is Q₃ − Q₁.", "Go 1.5 IQRs above the upper quartile."],
    check: statpy("20 + F(3, 2) * (20 - 12)"),
  }),
  written({
    id: "dd-quantiles-typo",
    concept: "stats.quantiles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-quantiles",
    prompt:
      "Nine values have median 50 and mean 50. The largest, 80, was mistyped as 8000. What is the median of the values as typed?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    wrong: ["930", "8000", "4025"],
    explanation:
      "The largest value stays the largest, so the middle of the sorted list is still 50. The mean jumps by 7920/9 = 880, to 930.",
    hints: ["Does the mistyped value change which value is in the middle?", "Sort the nine in your head."],
    check: statpy("st.median([20, 30, 40, 45, 50, 55, 60, 70, 8000])"),
  }),
  written({
    id: "dd-quantiles-p99",
    concept: "stats.quantiles",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dd-quantiles",
    prompt:
      "The response times of 101 requests are sorted from fastest to slowest. Counting the fastest as position 0, at which position is the 0.99-quantile, by the $(n - 1)q$ rule?",
    question: { kind: "number" },
    key: { kind: "number", value: 99 },
    wrong: ["100", "98", "99.99"],
    explanation:
      "(n − 1)q = 100 × 0.99 = 99, so the 99th percentile is the value at position 99, the second slowest; only one request is slower.",
    hints: ["Work out (n − 1)q with n = 101.", "Positions run from 0 to 100."],
    check: statpy("(101 - 1) * F(99, 100)"),
  }),
  written({
    id: "dd-quantiles-abs",
    concept: "stats.quantiles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-quantiles",
    prompt: "For the data 1, 2, 6, 7 and 20, what is the least value of $\\sum |x_i - c|$ over all numbers $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    explanation:
      "The sum of absolute deviations is least at the median, 6, where it is 5 + 4 + 0 + 1 + 14 = 24. At the mean, 7.2, it is larger.",
    hints: ["Which summary makes absolute errors least?", "Put c at the median and add up the distances."],
    check: statpy("min(sum(abs(x - F(c, 10)) for x in [1, 2, 6, 7, 20]) for c in range(0, 201))"),
  }),
  written({
    id: "dd-quantiles-added",
    concept: "stats.quantiles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-quantiles",
    prompt:
      "Seven sorted values are 12, 18, 25, 30, 35, 41 and 50. Two more values, both 100, are added. What is the median of the nine?",
    question: { kind: "number" },
    key: { kind: "number", value: 35 },
    explanation:
      "Nine values have their median at the 5th place. The two new values go at the top, so the 5th place is 35, one place above the old median, 30.",
    hints: ["Where does the middle of nine sorted values sit?", "The new values both go at the end."],
    check: statpy("st.median([12, 18, 25, 30, 35, 41, 50, 100, 100])"),
  }),
  written({
    id: "dd-quantiles-interpolate",
    concept: "stats.quantiles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-quantiles",
    prompt:
      "Using the $(n - 1)q$ rule, what is the 0.9-quantile of the ten values 10, 20, 30, 40, 50, 60, 70, 80, 90, 100?",
    question: { kind: "number" },
    key: { kind: "number", value: 91 },
    explanation:
      "The position is 9 × 0.9 = 8.1: a tenth of the way from position 8, which holds 90, to position 9, which holds 100, so 91.",
    hints: ["n − 1 = 9.", "Positions count from 0; go the fractional part of the way to the next value."],
    check: statpy("q7([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], F(9, 10))"),
  }),
  written({
    id: "dd-quantiles-code",
    concept: "stats.quantiles",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-quantiles",
    prompt:
      "Define `quantile(xs, q)`, the q-quantile at position $(n - 1)q$ of the sorted values, counting from 0 and going part of the way to the next value, and `outliers(xs)`, the values beyond the fences of the 1.5 × IQR rule, in their order in `xs`. Both raise `ValueError` for an empty list.",
    question: {
      kind: "code",
      fileName: "quantiles.py",
      starterCode: `def quantile(xs, q):
    return 0


def outliers(xs):
    return []
`,
      tests: `import statistics


def test_the_median_and_quartiles():
    xs = [1, 3, 4, 8, 10, 11, 14]
    expect_close(quantile(xs, 0.5), 8)
    expect_close(quantile(xs, 0.25), 3.5)
    expect_close(quantile(xs, 0.75), 10.5)


def test_unsorted_input_and_the_ends():
    xs = [100, 10, 50, 30]
    expect_close(quantile(xs, 0), 10)
    expect_close(quantile(xs, 1), 100)
    expect_close(quantile(xs, 0.5), 40)


def test_it_agrees_with_the_statistics_module():
    xs = [5, 1, 9, 2, 8, 3, 7, 4]
    for got, want in zip([quantile(xs, q) for q in (0.25, 0.5, 0.75)], statistics.quantiles(xs, n=4, method="inclusive")):
        expect_close(got, want)


def test_outliers():
    expect_equal(outliers([12, 15, 9, 14, 11, 13, 10, 90]), [90])
    expect_equal(outliers([1, 2, 3, 4]), [])


def test_empty_lists_are_refused():
    with expect_raises(ValueError):
        quantile([], 0.5)
    with expect_raises(ValueError):
        outliers([])
`,
    },
    solution: `def quantile(xs, q):
    if not xs:
        raise ValueError("an empty list has no quantiles")
    s = sorted(xs)
    h = (len(s) - 1) * q
    i = int(h)
    if i + 1 >= len(s):
        return s[i]
    return s[i] + (h - i) * (s[i + 1] - s[i])


def outliers(xs):
    q1, q3 = quantile(xs, 0.25), quantile(xs, 0.75)
    low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
    return [x for x in xs if x < low or x > high]
`,
    hints: [
      "Sort a copy, find the position h, and split it into a whole part and a fraction.",
      "At the very top there is no next value to move towards.",
      "The fences are 1.5 IQRs beyond the quartiles.",
    ],
  }),

  // Variance and standard deviation.
  written({
    id: "dd-spread-sd",
    concept: "stats.spread",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "dd-spread",
    prompt: "What is the standard deviation, dividing by $n$, of 2, 4, 4, 4, 5, 5, 7 and 9?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "2.138", "32"],
    explanation:
      "The mean is 40/8 = 5, and the squared deviations 9, 1, 1, 1, 0, 0, 4 and 16 add up to 32, so the variance is 32/8 = 4 and the standard deviation 2.",
    hints: ["Find the mean, then the squared deviations from it.", "Divide by 8, then take the square root."],
    check: statpy("math.sqrt(pvar([2, 4, 4, 4, 5, 5, 7, 9]))"),
  }),
  written({
    id: "dd-spread-shortcut",
    concept: "stats.spread",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-spread",
    prompt:
      "A data set has mean 6, and the mean of the squares of its values is 45. What is its variance, dividing by $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["39", "3", "51"],
    explanation: "The variance is the mean of the squares minus the square of the mean: 45 − 6² = 9.",
    hints: ["s² = (mean of squares) − (mean)².", "Square the mean before subtracting."],
    check: statpy("pvar([3, 3, 9, 9])"),
  }),
  written({
    id: "dd-spread-fahrenheit",
    concept: "stats.spread",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dd-spread",
    prompt:
      "Temperatures in degrees Celsius have standard deviation 5. What is their standard deviation in degrees Fahrenheit, where $F = 1.8C + 32$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["41", "81", "5"],
    explanation: "Shifting by 32 changes no deviation, and scaling by 1.8 multiplies the standard deviation by 1.8: 9.",
    hints: ["What does adding 32 do to the spread?", "s_y = |b| s_x."],
    check: statpy("math.sqrt(pvar([F(9, 5) * c + 32 for c in [10, 20]]))"),
  }),
  written({
    id: "dd-spread-z",
    concept: "stats.spread",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "dd-spread",
    prompt: "A class's marks have mean 70 and standard deviation 8. What is the z-score of a mark of 82?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["12", "10.25", "0.667"],
    explanation: "z = (82 − 70)/8 = 12/8 = 1.5: one and a half standard deviations above the mean.",
    hints: ["Subtract the mean.", "Divide by the standard deviation."],
    check: statpy("F(82 - 70, 8)"),
  }),
  written({
    id: "dd-spread-from-z",
    concept: "stats.spread",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dd-spread",
    prompt: "Data have mean 40 and standard deviation 10. One value has z-score −2. What is it?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["38", "60", "42"],
    explanation: "x = x̄ + z s = 40 − 2 × 10 = 20.",
    hints: ["A z-score counts standard deviations from the mean.", "x = x̄ + zs."],
    check: statpy("40 + (-2) * 10"),
  }),
  written({
    id: "dd-spread-combined",
    concept: "stats.spread",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dd-spread",
    prompt:
      "Two data sets of 10 values each both have variance 1, dividing by $n$. The first has mean 4 and the second mean 8. What is the variance of all 20 values together, dividing by $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The 20 values have mean 6. Each set's values are spread 1 about its own mean, and each mean is 2 from 6, so the variance is 1 + 2² = 5. The spread within the sets adds to the spread between them.",
    hints: [
      "Use the shortcut: the mean of the squares in each set is its variance plus its mean squared.",
      "Find the mean of all the squares, then subtract the square of the overall mean.",
    ],
    check: statpy("pvar([3] * 5 + [5] * 5 + [7] * 5 + [9] * 5)"),
  }),
  written({
    id: "dd-spread-add-mean",
    concept: "stats.spread",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-spread",
    prompt:
      "Five values have mean 10 and variance 4, dividing by $n$. A sixth value, 10, is added. What is the variance of the six, dividing by $n$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{10}{3}" },
    explanation:
      "The squared deviations of the five add up to 5 × 4 = 20. The new value equals the mean, so the mean stays 10 and the sum stays 20, now shared over 6: 20/6 = 10/3.",
    hints: ["Turn the variance back into a sum of squared deviations.", "Does the new value move the mean?"],
    check: statpyq("pvar([7, 9, 10, 11, 13, 10])"),
  }),
  written({
    id: "dd-spread-sums",
    concept: "stats.spread",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dd-spread",
    prompt:
      "Four values have $\\sum x_i = 20$ and $\\sum x_i^2 = 116$. What is their standard deviation, dividing by $n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The mean is 5 and the mean of the squares is 29, so the variance is 29 − 25 = 4 and the standard deviation 2.",
    hints: ["Divide both sums by 4.", "Variance = mean of squares − square of mean."],
    check: statpy("math.sqrt(F(116, 4) - F(20, 4) ** 2)"),
  }),
  written({
    id: "dd-spread-code",
    concept: "stats.spread",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-spread",
    prompt:
      "Define `variance(xs)`, the mean squared deviation from the mean, dividing by $n$; `std(xs)`, its square root; and `zscores(xs)`, the list of z-scores. `variance` raises `ValueError` for an empty list, and `zscores` raises it when the standard deviation is 0.",
    question: {
      kind: "code",
      fileName: "spread.py",
      starterCode: `def variance(xs):
    return 0


def std(xs):
    return 0


def zscores(xs):
    return []
`,
      tests: `import statistics


def test_the_variance_divides_by_n():
    expect_close(variance([2, 4, 4, 4, 5, 5, 7, 9]), 4)
    expect_close(variance([1, 2, 3, 4]), statistics.pvariance([1, 2, 3, 4]))


def test_the_standard_deviation():
    expect_close(std([2, 4, 4, 4, 5, 5, 7, 9]), 2)


def test_z_scores_have_mean_0_and_sd_1():
    zs = zscores([3, 7, 8, 1, 6])
    expect_close(sum(zs) / len(zs), 0)
    expect_close(std(zs), 1)
    expect_close(zscores([2, 4, 4, 4, 5, 5, 7, 9])[-1], 2)


def test_what_is_refused():
    with expect_raises(ValueError):
        variance([])
    with expect_raises(ValueError):
        zscores([5, 5, 5])
`,
    },
    solution: `import math


def variance(xs):
    if not xs:
        raise ValueError("an empty list has no variance")
    m = sum(xs) / len(xs)
    return sum((x - m) ** 2 for x in xs) / len(xs)


def std(xs):
    return math.sqrt(variance(xs))


def zscores(xs):
    m, s = sum(xs) / len(xs), std(xs)
    if s == 0:
        raise ValueError("every value is the same, so no z-scores")
    return [(x - m) / s for x in xs]
`,
    hints: [
      "Work out the mean first, then the mean of the squared deviations.",
      "A z-score is (x − mean)/sd.",
      "Values that are all equal have standard deviation 0.",
    ],
  }),

  // The proof.
  written({
    id: "dd-median-prove",
    concept: "stats.quantiles",
    mode: "reasoning",
    difficulty: 1,
    slot: "dd-prove",
    ...proof(
      "Let $x_1 \\le x_2 \\le \\dots \\le x_n$ with $n = 2m + 1$ odd, so the median is $x_{m+1}$, and let $f(c) = \\sum_{i=1}^n |x_i - c|$. Prove that $f(c) \\ge f(x_{m+1})$ for every real $c$: the median makes the sum of absolute deviations least.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Pairs the values from the outside in, (x₁, xₙ), (x₂, xₙ₋₁), …, with the median left alone, or argues that f is piecewise linear with slope (number below c) − (number above c); either route works.",
            concepts: ["stats.quantiles"],
          },
          {
            criterion: "justified",
            guide:
              "For a pair a ≤ b, shows |a − c| + |b − c| ≥ b − a, with equality exactly when a ≤ c ≤ b (by the triangle inequality or by cases), and that every pair's interval contains the median, so the median attains every pair's least value; |x_{m+1} − c| ≥ 0 with equality at the median.",
            concepts: ["stats.quantiles"],
          },
          {
            criterion: "cases",
            guide: "Covers c below, inside and above each pair's interval, or c on either side of the median.",
            concepts: ["stats.quantiles"],
          },
          {
            criterion: "conclusion",
            guide: "Adds the m pairs and the middle term to get f(c) ≥ Σ(x_{n+1−i} − x_i) = f(x_{m+1}).",
            concepts: ["stats.quantiles"],
          },
        ],
        solution: [
          "Pair the values from the outside in: $(x_1, x_n), (x_2, x_{n-1}), \\dots, (x_m, x_{m+2})$, leaving $x_{m+1}$ alone.",
          "For a pair $a \\le b$ and any $c$: $|a - c| + |b - c| \\ge |(b - c) - (a - c)| = b - a$ by the triangle inequality, with equality when $a \\le c \\le b$.",
          "Each pair $(x_i, x_{n+1-i})$ has $x_i \\le x_{m+1} \\le x_{n+1-i}$, as the list is sorted, so at $c = x_{m+1}$ each pair contributes exactly $x_{n+1-i} - x_i$, its least possible value.",
          "The middle term $|x_{m+1} - c|$ is at least 0, and is 0 at $c = x_{m+1}$.",
          "Adding, $f(c) \\ge \\sum_{i=1}^m (x_{n+1-i} - x_i) + 0 = f(x_{m+1})$ for every $c$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "f is continuous and piecewise linear; between data points its slope is (number of xᵢ below c) − (number above c), which is negative for c < x_{m+1} and positive for c > x_{m+1}, so f decreases up to the median and increases after it.",
        ],
        anchors: [
          {
            label: "complete, by pairs",
            answer: [
              "Pair x_i with x_{n+1−i} for i = 1, …, m; x_{m+1} is left over.",
              "For a ≤ b, |a − c| + |b − c| ≥ |b − a| = b − a by the triangle inequality, and it equals b − a when c is between a and b.",
              "The list is sorted, so x_i ≤ x_{m+1} ≤ x_{n+1−i}: the median lies in every pair's interval, so each pair attains its minimum b − a at c = x_{m+1}.",
              "The leftover term |x_{m+1} − c| ≥ 0, with 0 at c = x_{m+1}.",
              "So f(c) ≥ Σ(x_{n+1−i} − x_i) = f(x_{m+1}) for all c.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "complete, by slopes",
            answer: [
              "f is continuous, and on any interval between data points each |x_i − c| has slope −1 if x_i > c and +1 if x_i < c.",
              "So the slope of f there is (number below c) − (number above c).",
              "For c < x_{m+1} at least m + 1 values are above c and at most m below, so the slope is negative and f decreases.",
              "For c > x_{m+1} at least m + 1 values are below, so the slope is positive and f increases.",
              "Hence f is least at c = x_{m+1}.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a derivative set to zero where none exists",
            answer: [
              "f'(c) = Σ sign(c − x_i), and setting this to 0 gives as many values below c as above.",
              "That is the median, so the median minimises f.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "the mean claimed instead",
            answer: [
              "f(c) is smallest when the deviations balance, which happens at the mean, since Σ(x_i − x̄) = 0.",
              "For symmetric data the mean is the median, so f is least at the median.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 1,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Pair the smallest with the largest, the second smallest with the second largest, and so on.",
          "For a ≤ b, when is |a − c| + |b − c| as small as it can be?",
        ],
      },
    ),
  }),
];
