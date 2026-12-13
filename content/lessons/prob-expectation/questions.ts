import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for expectation, linearity, variance and covariance, each served as written. */
export const questions = [
  // Expectation.
  written({
    id: "exp-table",
    concept: "prob.expectation",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "ex-expectation",
    prompt: "$X$ takes the values 0, 1, 2 and 3 with probabilities 0.1, 0.4, 0.3 and 0.2. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.6 },
    wrong: ["1.5", "2", "1"],
    explanation:
      "E[X] = 0 × 0.1 + 1 × 0.4 + 2 × 0.3 + 3 × 0.2 = 1.6. 1.5 is the plain average of the values, which ignores their chances.",
    hints: ["Multiply each value by its chance.", "Add the products."],
    check: probpy("E({0: F(1, 10), 1: F(4, 10), 2: F(3, 10), 3: F(2, 10)})"),
  }),
  written({
    id: "exp-square",
    concept: "prob.expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ex-expectation",
    prompt: "$X$ is uniform on $\\{1, 2, 3, 4\\}$. What is $E[X^2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7.5 },
    wrong: ["6.25", "2.5", "10"],
    explanation:
      "E[X²] = (1 + 4 + 9 + 16)/4 = 30/4 = 7.5. 6.25 is E[X]², which is smaller: squaring the mean is not the mean of the squares.",
    hints: ["Use E[g(X)] = Σ g(x) p(x) with g(x) = x².", "Each value has chance 1/4."],
    check: probpy("E(law(lambda x: x, [1, 2, 3, 4]), lambda v: v * v)"),
  }),
  written({
    id: "exp-geometric-mean",
    concept: "prob.expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-expectation",
    prompt:
      "A coin lands heads with chance 0.2. What is the expected number of tosses up to and including the first head?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "0.2", "6"],
    explanation:
      "The number of tosses is Geometric(0.2), whose mean is 1/p = 5. 4 is the expected number of tails before the head.",
    hints: ["Which family counts tosses up to a first success?", "Its mean is 1/p."],
    check: probpy("sum(k * F(4, 5) ** (k - 1) * F(1, 5) for k in range(1, 3000))"),
  }),
  written({
    id: "exp-poisson-mean",
    concept: "prob.expectation",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ex-expectation",
    prompt: "$X \\sim \\text{Poisson}(3.5)$. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.5 },
    wrong: ["1.871", "7", "3"],
    explanation: "A Poisson variable's mean is its rate, λ = 3.5. It need not be a value X can take.",
    hints: ["What does λ count on average?", "Shift the sum Σ k e^(−λ) λᵏ/k! by one."],
    check: probpy("sum(k * pois(3.5, k) for k in range(200))"),
  }),
  written({
    id: "exp-reciprocal",
    concept: "prob.expectation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ex-expectation",
    prompt: "$X$ is uniform on $\\{1, 2, 4\\}$. What is $E[1/X]$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{12}" },
    wrong: ["\\frac{3}{7}", "\\frac{1}{3}", "\\frac{7}{4}"],
    explanation: "E[1/X] = (1 + 1/2 + 1/4)/3 = (7/4)/3 = 7/12. 3/7 is 1/E[X], which is not the same.",
    hints: ["Average 1/x over the three values.", "E[g(X)] ≠ g(E[X]) in general."],
    check: probpyq("E(law(lambda x: x, [1, 2, 4]), lambda v: F(1, v))"),
  }),
  written({
    id: "exp-tail",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-expectation",
    prompt:
      "$X$ takes values in $\\{0, 1, 2, \\dots\\}$, with $P(X \\ge k) = (2/3)^k$ for every $k \\ge 0$. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "By the tail sum, E[X] = Σ_{k ≥ 1} (2/3)ᵏ = (2/3)/(1 − 2/3) = 2.",
    hints: ["Use E[X] = Σ P(X ≥ k) over k ≥ 1.", "A geometric series."],
    check: probpy("sum(k * (F(2, 3) ** k - F(2, 3) ** (k + 1)) for k in range(3000))"),
  }),
  written({
    id: "exp-max-two",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "ex-expectation",
    prompt: "Two fair dice are thrown. What is the expected value of the larger number? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{161}{36}" },
    explanation: "P(M = m) = (2m − 1)/36, so E[M] = Σ m(2m − 1)/36 = (1 + 6 + 15 + 28 + 45 + 66)/36 = 161/36 ≈ 4.47.",
    hints: ["Find the mass function of the larger number from its CDF, (m/6)².", "Then add m × P(M = m)."],
    check: probpyq("E(law(lambda a, b: max(a, b), dice()))"),
  }),
  written({
    id: "exp-game",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-expectation",
    prompt:
      "A game costs 2 rupees. You throw a fair die and are paid the square of the number shown, in rupees, if it is 5 or 6, and nothing otherwise. What is your expected net gain? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{49}{6}" },
    explanation: "The expected pay is (25 + 36)/6 = 61/6, so the net gain is 61/6 − 2 = 49/6 rupees.",
    hints: ["Use E[g(X)] with g(x) = x² for x ≥ 5 and 0 otherwise.", "Take the cost away."],
    check: probpyq("E(law(lambda x: x, list(range(1, 7))), lambda v: v * v if v >= 5 else 0) - 2"),
  }),
  written({
    id: "exp-capped-wait",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-expectation",
    prompt:
      "A die is thrown until it shows a six, or until it has been thrown 3 times, whichever comes first. What is the expected number of throws? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{91}{36}" },
    explanation:
      "By the tail sum: P(N ≥ 1) = 1, P(N ≥ 2) = 5/6 (no six first) and P(N ≥ 3) = 25/36, so E[N] = 1 + 5/6 + 25/36 = 91/36.",
    hints: ["N ≥ k + 1 when the first k throws show no six, for k < 3.", "Use E[N] = Σ P(N ≥ k)."],
    check: probpyq("E(law(lambda a, b, c: 1 if a == 6 else 2 if b == 6 else 3, dice(3)))"),
  }),
  written({
    id: "exp-two-to-the",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-expectation",
    prompt: "$X \\sim \\text{Poisson}(2)$. What is $E[2^X]$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 7.389, tolerance: 0.0005 },
    explanation: "E[2^X] = Σ 2ᵏ e^(−2) 2ᵏ/k! = e^(−2) Σ 4ᵏ/k! = e^(−2) e⁴ = e² ≈ 7.389.",
    hints: ["Write E[2^X] = Σ 2ᵏ P(X = k).", "Σ 4ᵏ/k! = e⁴."],
    check: probpyr("sum(2 ** k * pois(2, k) for k in range(200))"),
  }),
  written({
    id: "exp-code",
    concept: "prob.expectation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-expectation",
    prompt:
      "A mass function is a dictionary from values to `Fraction` chances. Define `expectation(p, g)`, the expectation of `g(X)`, with `g` the identity when it is left out, and `tail_mean(p)`, the mean of a whole-number $X \\ge 0$ worked out by the tail sum $\\sum_{k \\ge 1} P(X \\ge k)$.",
    question: {
      kind: "code",
      fileName: "means.py",
      starterCode: `from fractions import Fraction


def expectation(p, g=lambda x: x):
    return 0


def tail_mean(p):
    return 0
`,
      tests: `from fractions import Fraction as F


def test_a_fair_die():
    die = {k: F(1, 6) for k in range(1, 7)}
    expect_equal(expectation(die), F(7, 2))
    expect_equal(expectation(die, lambda x: x * x), F(91, 6))


def test_the_tail_sum_agrees():
    p = {0: F(1, 10), 1: F(4, 10), 2: F(3, 10), 3: F(2, 10)}
    expect_equal(tail_mean(p), F(8, 5))
    expect_equal(tail_mean(p), expectation(p))


def test_a_variable_that_is_always_zero():
    expect_equal(tail_mean({0: F(1)}), 0)
`,
    },
    solution: `from fractions import Fraction


def expectation(p, g=lambda x: x):
    return sum((g(x) * q for x, q in p.items()), Fraction(0))


def tail_mean(p):
    top = max(p)
    return sum((sum((q for x, q in p.items() if x >= k), Fraction(0)) for k in range(1, top + 1)), Fraction(0))
`,
    hints: [
      "E[g(X)] adds g(x) times the chance of x.",
      "P(X ≥ k) adds the chances of the values at least k; add those for k = 1 up to the largest value.",
    ],
  }),

  // Linearity and indicators.
  written({
    id: "lin-combination",
    concept: "prob.linearity",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ex-linearity",
    prompt: "$E[X] = 4$ and $E[Y] = -1$. What is $E[X + 2Y - 3]$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-3", "5"],
    explanation: "By linearity, E[X + 2Y − 3] = 4 + 2(−1) − 3 = −1, whether or not X and Y are independent.",
    hints: ["Expectation passes through sums and constants.", "E[2Y] = 2E[Y]."],
    check: probpy("4 + 2 * (-1) - 3"),
  }),
  written({
    id: "lin-ten-dice",
    concept: "prob.linearity",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ex-linearity",
    prompt: "Ten fair dice are thrown. What is the expected total?",
    question: { kind: "number" },
    key: { kind: "number", value: 35 },
    wrong: ["3.5", "60", "30"],
    explanation: "Each die has mean 3.5, and by linearity the total has mean 10 × 3.5 = 35.",
    hints: ["What is the mean of one die?", "Add ten of them."],
    check: probpy("10 * E(law(lambda x: x, list(range(1, 7))))"),
  }),
  written({
    id: "lin-fixed-points",
    concept: "prob.linearity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ex-linearity",
    prompt:
      "Eight people leave their coats and take one each back at random. What is the expected number who get their own coat?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.125", "8", "0"],
    explanation: "Each person gets their own coat with chance 1/8. By linearity, the expected count is 8 × 1/8 = 1.",
    hints: ["Write the count as a sum of one indicator for each person.", "Each indicator has mean 1/8."],
    check: probpy("E(law(lambda *s: sum(s[i] == i for i in range(5)), list(itertools.permutations(range(5)))))"),
  }),
  written({
    id: "lin-empty-boxes",
    concept: "prob.linearity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ex-linearity",
    prompt: "Four balls are each thrown into one of four boxes at random. What is the expected number of empty boxes?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{81}{64}" },
    wrong: ["\\frac{27}{64}", "1", "\\frac{3}{4}"],
    explanation:
      "A box is missed by all four balls with chance (3/4)⁴ = 81/256. By linearity over the four boxes, 4 × 81/256 = 81/64.",
    hints: ["Use one indicator for each box being empty.", "A box stays empty with chance (3/4)⁴."],
    check: probpyq("E(law(lambda *b: 4 - len(set(b)), list(itertools.product(range(4), repeat=4))))"),
  }),
  written({
    id: "lin-heads",
    concept: "prob.linearity",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ex-linearity",
    prompt: "A coin that lands heads with chance 0.3 is tossed 20 times. What is the expected number of heads?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["3", "14", "10"],
    explanation: "The count is a sum of 20 indicators, each with mean 0.3, so its mean is 20 × 0.3 = 6.",
    hints: ["A binomial count is a sum of indicators.", "The mean of one indicator is its chance."],
    check: probpy("E(binom(20, F(3, 10)))"),
  }),
  written({
    id: "lin-birthday-pairs",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "ex-linearity",
    prompt:
      "Thirty people each have a birthday on one of 365 days, chosen uniformly and independently. What is the expected number of pairs of people who share a birthday? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{87}{73}" },
    explanation:
      "There are C(30, 2) = 435 pairs, each sharing with chance 1/365. By linearity, 435/365 = 87/73 ≈ 1.19.",
    hints: ["Use one indicator for each pair of people.", "How many pairs are there?"],
    check: probpyq("F(math.comb(30, 2), 365)"),
  }),
  written({
    id: "lin-distinct-faces",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-linearity",
    prompt: "A fair die is thrown 6 times. What is the expected number of different faces seen, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.991, tolerance: 0.0005 },
    explanation:
      "Face j is seen unless all 6 throws miss it, which has chance (5/6)⁶. By linearity over the six faces, 6(1 − (5/6)⁶) ≈ 3.991.",
    hints: ["Use one indicator for each face being seen.", "A face is missed by every throw with chance (5/6)⁶."],
    check: probpyr("E(law(lambda *t: len(set(t)), dice(6)))"),
  }),
  written({
    id: "lin-records",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-linearity",
    prompt:
      "Five different numbers are put in a random order. A number is a record if it is larger than every number before it; the first is always one. What is the expected number of records? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{137}{60}" },
    explanation:
      "The k-th number is a record when it is the largest of the first k, which has chance 1/k. By linearity, 1 + 1/2 + 1/3 + 1/4 + 1/5 = 137/60.",
    hints: ["Use one indicator for each position.", "The k-th number is the largest of the first k with chance 1/k."],
    check: probpyq(
      "E(law(lambda *s: sum(all(s[k] > s[j] for j in range(k)) for k in range(5)), list(itertools.permutations(range(5)))))",
    ),
  }),
  written({
    id: "lin-runs",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-linearity",
    prompt:
      "A fair coin is tossed 10 times. A run is a longest block of equal tosses, so HHTHH has three runs. What is the expected number of runs?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.5 },
    explanation:
      "The number of runs is 1 plus the number of places where a toss differs from the one before. There are 9 such places, each a change with chance 1/2, so 1 + 4.5 = 5.5.",
    hints: ["A new run starts wherever a toss differs from the previous one.", "Count those places with indicators."],
    check: probpy(
      "E(law(lambda *t: 1 + sum(t[i] != t[i - 1] for i in range(1, 10)), list(itertools.product([0, 1], repeat=10))))",
    ),
  }),
  written({
    id: "lin-all-faces",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-linearity",
    prompt: "A fair die is thrown until every face has appeared. What is the expected number of throws?",
    question: { kind: "number" },
    key: { kind: "number", value: 14.7 },
    explanation:
      "Once k faces have been seen, the wait for a new one is Geometric((6 − k)/6), with mean 6/(6 − k). By linearity, 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7.",
    hints: ["Split the throws into waits, one for each new face.", "Each wait is geometric."],
    check: probpy("sum(F(6, 6 - k) for k in range(6))"),
  }),
  written({
    id: "lin-empty-code",
    concept: "prob.linearity",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-linearity",
    prompt:
      "$n$ balls are thrown independently into $m$ boxes, each box equally likely. Define `expected_empty(n, m)`, the exact expected number of empty boxes as a `Fraction`, by linearity over the boxes. The tests compare it with a count over every way the balls can land.",
    question: {
      kind: "code",
      fileName: "boxes.py",
      starterCode: `from fractions import Fraction


def expected_empty(n, m):
    return Fraction(0)
`,
      tests: `from fractions import Fraction as F
from itertools import product


def by_counting(n, m):
    ways = list(product(range(m), repeat=n))
    return F(sum(m - len(set(w)) for w in ways), len(ways))


def test_small_cases_against_a_count():
    for n, m in [(1, 2), (3, 3), (4, 4), (5, 3), (2, 6)]:
        expect_equal(expected_empty(n, m), by_counting(n, m))


def test_no_balls_leaves_every_box_empty():
    expect_equal(expected_empty(0, 5), 5)
`,
    },
    solution: `from fractions import Fraction


def expected_empty(n, m):
    return m * (1 - Fraction(1, m)) ** n
`,
    hints: ["Use one indicator for each box.", "A box is missed by every ball with chance (1 − 1/m)ⁿ."],
  }),

  // Variance.
  written({
    id: "var-moments",
    concept: "prob.variance",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ex-variance",
    prompt: "$E[X] = 3$ and $E[X^2] = 13$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["10", "16", "2"],
    explanation:
      "Var X = E[X²] − E[X]² = 13 − 9 = 4. 10 subtracts the mean, not its square; 2 is the standard deviation.",
    hints: ["Var X = E[X²] − (E[X])².", "Square the mean first."],
    check: probpy("13 - 3 ** 2"),
  }),
  written({
    id: "var-scale",
    concept: "prob.variance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-variance",
    prompt: "$\\operatorname{Var} X = 5$. What is $\\operatorname{Var}(3X - 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 45 },
    wrong: ["15", "13", "43"],
    explanation: "Var(aX + b) = a² Var X = 9 × 5 = 45. The shift by −2 changes nothing.",
    hints: ["A shift does not change the spread.", "Scaling by a scales the variance by a²."],
    check: probpy("3 ** 2 * 5"),
  }),
  written({
    id: "var-bernoulli",
    concept: "prob.variance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-variance",
    prompt: "$X \\sim \\text{Bernoulli}(0.2)$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.16 },
    wrong: ["0.2", "0.04", "0.4"],
    explanation: "X² = X, so E[X²] = 0.2, and Var X = 0.2 − 0.04 = 0.16 = p(1 − p).",
    hints: ["X only takes 0 and 1, so X² = X.", "p(1 − p)."],
    check: probpy("Var({0: F(8, 10), 1: F(2, 10)})"),
  }),
  written({
    id: "var-poisson-sd",
    concept: "prob.variance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-variance",
    prompt: "$X \\sim \\text{Poisson}(9)$. What is the standard deviation of $X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["9", "81", "4.5"],
    explanation: "A Poisson variable's variance equals its mean, 9, so its standard deviation is √9 = 3.",
    hints: ["What is the variance of a Poisson(λ)?", "Take the square root."],
    check: probpy(
      "math.sqrt(sum(k * k * pois(9, k) for k in range(200)) - sum(k * pois(9, k) for k in range(200)) ** 2)",
    ),
  }),
  written({
    id: "var-binomial",
    concept: "prob.variance",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ex-variance",
    prompt: "$X \\sim \\text{Binomial}(20, 0.25)$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.75 },
    wrong: ["5", "15", "0.1875"],
    explanation: "Var X = np(1 − p) = 20 × 0.25 × 0.75 = 3.75. 5 is the mean.",
    hints: ["np(1 − p).", "Do not stop at the mean."],
    check: probpy("Var(binom(20, F(1, 4)))"),
  }),
  written({
    id: "var-four-sided",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 0,
    seconds: 80,
    slot: "ex-variance",
    prompt:
      "$X$ is the score of a fair four-sided die, numbered 1 to 4. What is $\\operatorname{Var} X$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{4}" },
    explanation: "E[X] = 5/2 and E[X²] = 30/4 = 15/2, so Var X = 15/2 − 25/4 = 5/4.",
    hints: ["Work out E[X] and E[X²].", "Var X = E[X²] − E[X]²."],
    check: probpyq("Var(law(lambda x: x, [1, 2, 3, 4]))"),
  }),
  written({
    id: "var-uniform-ten",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-variance",
    prompt: "$X$ is uniform on $\\{1, 2, \\dots, 10\\}$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8.25 },
    explanation:
      "E[X] = 5.5 and E[X²] = 385/10 = 38.5, so Var X = 38.5 − 30.25 = 8.25, which is (n² − 1)/12 with n = 10.",
    hints: ["1² + 2² + ⋯ + 10² = 385.", "Var X = E[X²] − E[X]²."],
    check: probpy("Var(law(lambda x: x, list(range(1, 11))))"),
  }),
  written({
    id: "var-two-point",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-variance",
    prompt: "$X = 5$ with chance $\\tfrac13$ and $X = -1$ otherwise. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "E[X] = 5/3 − 2/3 = 1 and E[X²] = 25/3 + 2/3 = 9, so Var X = 9 − 1 = 8, which is p(1 − p)(a − b)² = (1/3)(2/3)(36).",
    hints: ["Work out E[X] and E[X²].", "Or: a two-point variable is a + (b − a) times a Bernoulli."],
    check: probpy("Var({5: F(1, 3), -1: F(2, 3)})"),
  }),
  written({
    id: "var-poisson-second",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ex-variance",
    prompt: "$X \\sim \\text{Poisson}(4)$. What is $E[X^2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation: "Var X = λ = 4 and E[X] = 4, so E[X²] = Var X + E[X]² = 4 + 16 = 20.",
    hints: ["Rearrange Var X = E[X²] − E[X]².", "A Poisson's variance is λ."],
    check: probpy("sum(k * k * pois(4, k) for k in range(200))"),
  }),
  written({
    id: "var-geometric",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 150,
    slot: "ex-variance",
    prompt:
      "$X \\sim \\text{Geometric}(\\tfrac12)$, the tosses of a fair coin up to the first head. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "E[X] = 2. Differentiating Σ xᵏ = 1/(1 − x) twice gives Σ k(k − 1) x^(k − 2) = 2/(1 − x)³, so E[X(X − 1)] = p(1 − p) × 2/p³ = 2(1 − p)/p² = 4. Then E[X²] = 6 and Var X = 6 − 4 = 2, which is (1 − p)/p².",
    hints: ["Work out E[X(X − 1)] first.", "Differentiate the geometric series twice."],
    check: probpy(
      "sum(k * k * F(1, 2) ** k for k in range(1, 400)) - sum(k * F(1, 2) ** k for k in range(1, 400)) ** 2",
    ),
  }),
  written({
    id: "var-code",
    concept: "prob.variance",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ex-variance",
    prompt:
      "Define `variance(p)` for a mass function `p` with `Fraction` chances, as $E[(X - \\mu)^2]$, and `standardised(p)`, the mass function of $(X - \\mu)/\\sigma$ as floats, which must have mean 0 and variance 1.",
    question: {
      kind: "code",
      fileName: "spread.py",
      starterCode: `import math
from fractions import Fraction


def variance(p):
    return 0


def standardised(p):
    return dict(p)
`,
      tests: `import math
from fractions import Fraction as F


def test_a_fair_die():
    expect_equal(variance({k: F(1, 6) for k in range(1, 7)}), F(35, 12))


def test_a_bernoulli():
    expect_equal(variance({0: F(3, 4), 1: F(1, 4)}), F(3, 16))


def test_standardising_gives_mean_0_and_variance_1():
    z = standardised({0: F(1, 10), 1: F(4, 10), 2: F(3, 10), 5: F(2, 10)})
    expect_close(sum(v * q for v, q in z.items()), 0, tol=1e-12)
    expect_close(sum(v * v * q for v, q in z.items()), 1, tol=1e-12)
`,
    },
    solution: `import math
from fractions import Fraction


def variance(p):
    mu = sum(x * q for x, q in p.items())
    return sum((x - mu) ** 2 * q for x, q in p.items())


def standardised(p):
    mu = sum(x * q for x, q in p.items())
    sigma = math.sqrt(variance(p))
    return {(x - mu) / sigma: float(q) for x, q in p.items()}
`,
    hints: [
      "Find the mean first, then average the squared distances from it.",
      "Each value x moves to (x − μ)/σ, keeping its chance.",
    ],
  }),

  // Covariance and correlation.
  written({
    id: "cov-moments",
    concept: "prob.covariance",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ex-covariance",
    prompt: "$E[X] = 2$, $E[Y] = 3$ and $E[XY] = 7$. What is $\\operatorname{Cov}(X, Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["7", "6", "13"],
    explanation: "Cov(X, Y) = E[XY] − E[X]E[Y] = 7 − 6 = 1.",
    hints: ["Cov(X, Y) = E[XY] − E[X]E[Y].", "E[X]E[Y] = 6."],
    check: probpy("7 - 2 * 3"),
  }),
  written({
    id: "cov-sum",
    concept: "prob.covariance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-covariance",
    prompt:
      "$\\operatorname{Var} X = 4$, $\\operatorname{Var} Y = 1$ and $\\operatorname{Cov}(X, Y) = 1.5$. What is $\\operatorname{Var}(X + Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["5", "6.5", "11"],
    explanation: "Var(X + Y) = 4 + 1 + 2 × 1.5 = 8. Leaving out the covariance gives 5; counting it once gives 6.5.",
    hints: ["Var(X + Y) = Var X + Var Y + 2 Cov(X, Y).", "Remember the 2."],
    check: probpy("4 + 1 + 2 * F(3, 2)"),
  }),
  written({
    id: "cov-correlation",
    concept: "prob.covariance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ex-covariance",
    prompt:
      "$\\operatorname{Var} X = 9$, $\\operatorname{Var} Y = 16$ and $\\operatorname{Cov}(X, Y) = 6$. What is the correlation $\\rho$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.042", "0.24", "2"],
    explanation: "ρ = Cov/(σ_X σ_Y) = 6/(3 × 4) = 0.5. Divide by the standard deviations, not the variances.",
    hints: ["σ_X = 3 and σ_Y = 4.", "ρ = Cov(X, Y)/(σ_X σ_Y)."],
    check: probpy("6 / (math.sqrt(9) * math.sqrt(16))"),
  }),
  written({
    id: "cov-difference",
    concept: "prob.covariance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ex-covariance",
    prompt:
      "$X$ and $Y$ are independent, with $\\operatorname{Var} X = 3$ and $\\operatorname{Var} Y = 5$. What is $\\operatorname{Var}(X - Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["-2", "2", "15"],
    explanation:
      "Var(X − Y) = Var X + (−1)² Var Y = 3 + 5 = 8: variances of independent variables add, even for a difference.",
    hints: ["Var(−Y) = Var Y.", "The covariance is 0."],
    check: probpy("3 + (-1) ** 2 * 5"),
  }),
  written({
    id: "cov-scaled",
    concept: "prob.covariance",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ex-covariance",
    prompt: "$\\operatorname{Cov}(X, Y) = 2$. What is $\\operatorname{Cov}(3X, 4 - Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["6", "-2", "2"],
    explanation: "Covariance is linear in each argument and ignores constants: Cov(3X, 4 − Y) = 3 × (−1) × 2 = −6.",
    hints: ["Constants added change nothing.", "Factors come out of each side."],
    check: probpy("3 * (-1) * 2"),
  }),
  written({
    id: "cov-two-dice-total",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "ex-covariance",
    prompt: "Two fair dice are thrown. What is the variance of their total? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{35}{6}" },
    explanation:
      "Each die has variance 35/12, and they are independent, so the total has variance 35/12 + 35/12 = 35/6.",
    hints: ["What is one die's variance?", "The dice are independent, so the variances add."],
    check: probpyq("Var(law(lambda a, b: a + b, dice()))"),
  }),
  written({
    id: "cov-sum-difference",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ex-covariance",
    prompt: "Two fair dice show $X$ and $Y$. What is $\\operatorname{Cov}(X + Y, X - Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "Cov(X + Y, X − Y) = Var X − Cov(X, Y) + Cov(Y, X) − Var Y = Var X − Var Y = 0. Yet the two are dependent: if the total is 12, the difference must be 0.",
    hints: ["Expand by linearity in each argument.", "The two dice have the same variance."],
    check: probpy(
      "(lambda d: E(d, lambda v: v[0] * v[1]) - E(d, lambda v: v[0]) * E(d, lambda v: v[1]))(law(lambda a, b: (a + b, a - b), dice()))",
    ),
  }),
  written({
    id: "cov-cards",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ex-covariance",
    prompt:
      "Two cards are drawn without replacement from 4 red and 6 black. $X$ is 1 if the first is red and $Y$ is 1 if the second is red, each 0 otherwise. What is $\\operatorname{Cov}(X, Y)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{2}{75}" },
    explanation:
      "E[XY] = P(both red) = (4/10)(3/9) = 2/15, and E[X] = E[Y] = 2/5. So Cov(X, Y) = 2/15 − 4/25 = −2/75: a red first card leaves fewer reds.",
    hints: ["E[XY] is the chance that both are red.", "By symmetry the second card is red with chance 2/5 too."],
    check: probpyq(
      "(lambda d: E(d, lambda v: v[0] * v[1]) - E(d, lambda v: v[0]) * E(d, lambda v: v[1]))(law(lambda a, b: (int(a < 4), int(b < 4)), [(a, b) for a in range(10) for b in range(10) if a != b]))",
    ),
  }),
  written({
    id: "cov-complement",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ex-covariance",
    prompt:
      "$X \\sim \\text{Binomial}(10, 0.5)$ counts heads in 10 tosses, and $Y = 10 - X$ counts tails. What is $\\operatorname{Cov}(X, Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -2.5 },
    explanation:
      "Cov(X, 10 − X) = −Var X = −np(1 − p) = −2.5, and the correlation is −1, as Y is a falling straight-line function of X.",
    hints: ["Constants drop out of a covariance.", "Cov(X, −X) = −Var X."],
    check: probpy("-Var(binom(10, F(1, 2)))"),
  }),
  written({
    id: "cov-mean-of-many",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ex-covariance",
    prompt:
      "$X_1, \\dots, X_{25}$ are independent, each with variance 4. What is the variance of their mean, $\\bar X = (X_1 + \\dots + X_{25})/25$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.16 },
    explanation:
      "The sum has variance 25 × 4 = 100, as the covariances are 0, and dividing by 25 divides the variance by 625: 100/625 = 0.16 = σ²/n.",
    hints: ["Find the variance of the sum first.", "Var(X/25) = Var(X)/625."],
    check: probpy("25 * 4 / F(25) ** 2"),
  }),
  written({
    id: "ex-fixed-points-prove",
    concept: "prob.covariance",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ex-prove",
    ...proof(
      "A uniformly random order of $n \\ge 2$ items is chosen, and $N$ is the number of items left in their own place. Prove that $E[N] = 1$ and $\\operatorname{Var} N = 1$, for every $n \\ge 2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes N = I₁ + ⋯ + Iₙ, with Iᵢ the indicator that item i is in its own place, and uses linearity for the mean and the variance of a sum, with its covariances, for the variance.",
            concepts: ["prob.linearity", "prob.covariance"],
          },
          {
            criterion: "justified",
            guide:
              "E[Iᵢ] = 1/n, as each place is equally likely for item i; for i ≠ j, E[IᵢIⱼ] = P(both fixed) = (n − 2)!/n! = 1/(n(n − 1)); Var Iᵢ = 1/n − 1/n²; Cov(Iᵢ, Iⱼ) = 1/(n(n − 1)) − 1/n² = 1/(n²(n − 1)). Each is worked out, not asserted.",
            concepts: ["prob.covariance", "prob.variance", "count.factorial"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses E[1_A] = P(A), Var I = E[I²] − E[I]² with I² = I, and Var(Σ Iᵢ) = Σ Var Iᵢ + 2 Σ_{i<j} Cov(Iᵢ, Iⱼ), the indicators being dependent, so the covariances cannot be dropped.",
            concepts: ["prob.linearity", "prob.variance"],
          },
          {
            criterion: "conclusion",
            guide:
              "Adds up: E[N] = n × 1/n = 1, and Var N = n(1/n − 1/n²) + n(n − 1) × 1/(n²(n − 1)) = 1 − 1/n + 1/n = 1.",
            concepts: ["prob.covariance"],
          },
        ],
        solution: [
          "Let $I_i$ be the indicator that item $i$ is in its own place, so $N = I_1 + \\dots + I_n$.",
          "Item $i$ is equally likely to be in any of the $n$ places, so $E[I_i] = P(I_i = 1) = 1/n$, and by linearity $E[N] = n \\cdot 1/n = 1$.",
          "Since $I_i^2 = I_i$, $\\operatorname{Var} I_i = 1/n - 1/n^2$.",
          "For $i \\ne j$, both items are in place in $(n - 2)!$ of the $n!$ orders, so $E[I_i I_j] = 1/(n(n - 1))$ and $\\operatorname{Cov}(I_i, I_j) = \\frac{1}{n(n - 1)} - \\frac{1}{n^2} = \\frac{1}{n^2(n - 1)}$.",
          "The indicators are not independent, so the covariances stay: $\\operatorname{Var} N = \\sum_i \\operatorname{Var} I_i + 2\\sum_{i < j} \\operatorname{Cov}(I_i, I_j)$.",
          "There are $n$ variances and $\\binom{n}{2}$ pairs, so $\\operatorname{Var} N = n\\left(\\frac1n - \\frac1{n^2}\\right) + n(n - 1) \\cdot \\frac{1}{n^2(n - 1)} = 1 - \\frac1n + \\frac1n = 1$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Write N as the sum of indicators Iᵢ that item i is in its own place.",
              "P(Iᵢ = 1) = 1/n, so E[N] = 1 by linearity.",
              "Var Iᵢ = 1/n − 1/n², since Iᵢ² = Iᵢ. For i ≠ j, P(Iᵢ = Iⱼ = 1) = (n − 2)!/n! = 1/(n(n − 1)), so Cov(Iᵢ, Iⱼ) = 1/(n(n − 1)) − 1/n² = 1/(n²(n − 1)).",
              "Var N = n(1/n − 1/n²) + 2 C(n, 2)/(n²(n − 1)) = 1 − 1/n + 1/n = 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "covariances dropped",
            answer: [
              "N = I₁ + ⋯ + Iₙ with E[Iᵢ] = 1/n, so E[N] = 1.",
              "Var N = Σ Var Iᵢ = n(1/n − 1/n²) = 1 − 1/n.",
              "So Var N = 1 − 1/n, which tends to 1.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, definitions: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a covariance asserted",
            answer: [
              "Let Iᵢ indicate that item i stays in place; N = Σ Iᵢ and E[Iᵢ] = 1/n, so E[N] = 1.",
              "Var Iᵢ = 1/n − 1/n². The covariance of two different indicators is 1/(n²(n − 1)).",
              "So Var N = n(1/n − 1/n²) + n(n − 1)/(n²(n − 1)) = 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "treated as binomial",
            answer: [
              "Each item stays in place with chance 1/n, so N ~ Binomial(n, 1/n).",
              "So E[N] = n × 1/n = 1 and Var N = n(1/n)(1 − 1/n) = 1 − 1/n.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write N as a sum of indicators, one for each item.",
          "The indicators are dependent: work out E[IᵢIⱼ] for i ≠ j.",
        ],
      },
    ),
  }),
];
