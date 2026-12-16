import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for random variables and the discrete families, each served as written. */
export const questions = [
  // Random variables, mass functions and CDFs.
  written({
    id: "rv-total-nine",
    concept: "prob.random-variables",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "dv-variables",
    prompt: "Two fair dice are thrown and $T$ is their total. What is $p_T(9)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{9}" },
    wrong: ["\\frac{1}{6}", "\\frac{5}{36}", "\\frac{1}{12}"],
    explanation: "T = 9 for the throws (3, 6), (4, 5), (5, 4) and (6, 3): 4 of 36, which is 1/9.",
    hints: ["List the throws with total 9.", "Count them out of 36."],
    check: probpyq("law(lambda a, b: a + b, dice())[9]"),
  }),
  written({
    id: "rv-cdf-between",
    concept: "prob.random-variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dv-variables",
    prompt: "$X$ takes the values 1, 2, 3 and 4 with probabilities 0.1, 0.3, 0.4 and 0.2. What is $F_X(2.7)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["0.8", "0.3", "0.7"],
    explanation: "F(2.7) = P(X ≤ 2.7) = P(X = 1) + P(X = 2) = 0.1 + 0.3 = 0.4. The CDF is flat between 2 and 3.",
    hints: ["Which values are at most 2.7?", "Add their probabilities."],
    check: probpy("cdf({1: F(1, 10), 2: F(3, 10), 3: F(4, 10), 4: F(2, 10)}, F(27, 10))"),
  }),
  written({
    id: "rv-interval",
    concept: "prob.random-variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dv-variables",
    prompt: "A random variable has $F_X(1) = 0.2$ and $F_X(3) = 0.65$. What is $P(1 < X \\le 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.45 },
    wrong: ["0.85", "0.65", "0.2"],
    explanation: "P(1 < X ≤ 3) = F(3) − F(1) = 0.65 − 0.2 = 0.45.",
    hints: ["{X ≤ 3} splits into {X ≤ 1} and {1 < X ≤ 3}.", "Subtract."],
    check: probpy("F(65, 100) - F(2, 10)"),
  }),
  written({
    id: "rv-jump",
    concept: "prob.random-variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dv-variables",
    prompt: "$X$ takes whole-number values, with $F_X(4) = 0.7$ and $F_X(5) = 0.9$. What is $P(X = 5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.9", "0.7", "0.1"],
    explanation: "The CDF jumps at 5 by P(X = 5): F(5) − F(4) = 0.9 − 0.7 = 0.2.",
    hints: ["A whole-number variable's CDF jumps at each value.", "The jump is the value's probability."],
    check: probpy("F(9, 10) - F(7, 10)"),
  }),
  written({
    id: "rv-square",
    concept: "prob.random-variables",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dv-variables",
    prompt: "$X$ is uniform on $\\{-3, -2, -1, 0, 1, 2, 3\\}$ and $Y = X^2$. What is $P(Y = 4)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{7}" },
    wrong: ["\\frac{1}{7}", "\\frac{4}{7}", "\\frac{1}{4}"],
    explanation: "Y = 4 when X = 2 or X = −2, two of the seven values, so P(Y = 4) = 2/7.",
    hints: ["Which values of X have square 4?", "Add their chances."],
    check: probpyq("law(lambda x: x * x, list(range(-3, 4)))[4]"),
  }),
  written({
    id: "rv-min-two",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "dv-variables",
    prompt: "Two fair dice are thrown and $L$ is the smaller number. What is $P(L = 2)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    explanation:
      "L ≥ k when both dice show at least k: (7 − k)² of 36 throws. So P(L = 2) = P(L ≥ 2) − P(L ≥ 3) = (25 − 16)/36 = 9/36 = 1/4.",
    hints: ["Work out P(L ≥ k) first: both dice at least k.", "Then take P(L ≥ 2) − P(L ≥ 3)."],
    check: probpyq("law(lambda a, b: min(a, b), dice())[2]"),
  }),
  written({
    id: "rv-max-three",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "dv-variables",
    prompt: "Three fair dice are thrown and $M$ is the largest number. What is $P(M = 4)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{37}{216}" },
    explanation: "F_M(m) = (m/6)³, as all three dice must be at most m. So P(M = 4) = (64 − 27)/216 = 37/216.",
    hints: ["M ≤ m when every die shows at most m.", "Take F(4) − F(3)."],
    check: probpyq("law(lambda a, b, c: max(a, b, c), dice(3))[4]"),
  }),
  written({
    id: "rv-cdf-formula",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-variables",
    prompt:
      "$X$ has CDF $F_X(x) = 1 - 2^{-\\lfloor x \\rfloor}$ for $x \\ge 0$, and 0 for $x < 0$. What is $P(X = 3)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{8}" },
    explanation: "The CDF jumps only at whole numbers. P(X = 3) = F(3) − F(2) = (1 − 1/8) − (1 − 1/4) = 1/8.",
    hints: ["Where does the CDF jump?", "P(X = 3) = F(3) − F(2)."],
    check: probpyq("(1 - F(1, 2 ** 3)) - (1 - F(1, 2 ** 2))"),
  }),
  written({
    id: "rv-heads-minus-tails",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-variables",
    prompt:
      "A fair coin is tossed 4 times, and $D$ is the number of heads minus the number of tails. What is $P(D = 2)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    explanation: "With H heads, D = H − (4 − H) = 2H − 4, so D = 2 means H = 3: C(4, 3)/16 = 4/16 = 1/4.",
    hints: ["Write D in terms of the number of heads H.", "D = 2H − 4."],
    check: probpyq("law(lambda *t: 2 * sum(t) - 4, list(itertools.product([0, 1], repeat=4)))[2]"),
  }),
  written({
    id: "rv-shifted-square",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0,
    seconds: 70,
    slot: "dv-variables",
    prompt: "$X$ is the score of a fair die and $Y = (X - 3)^2$. What is $P(Y = 4)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    explanation: "Y = 4 when X − 3 = ±2, that is X = 1 or X = 5: two faces of six, so 1/3.",
    hints: ["Solve (x − 3)² = 4 for x.", "Keep only the solutions that are faces of a die."],
    check: probpyq("law(lambda x: (x - 3) ** 2, list(range(1, 7)))[4]"),
  }),
  written({
    id: "rv-pmf-code",
    concept: "prob.random-variables",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dv-variables",
    prompt:
      "Define `pmf(f, outcomes)`: the mass function of the random variable `f` on a list of equally likely outcomes, as a dictionary from each value to its `Fraction` probability. Then define `cdf(p, x)`, the CDF of a mass function `p` at any number `x`.",
    question: {
      kind: "code",
      fileName: "mass.py",
      starterCode: `from fractions import Fraction


def pmf(f, outcomes):
    return {}


def cdf(p, x):
    return 0
`,
      tests: `from fractions import Fraction as F
from itertools import product

DICE = list(product(range(1, 7), repeat=2))


def test_the_total_of_two_dice():
    p = pmf(lambda w: w[0] + w[1], DICE)
    expect_equal(p[7], F(1, 6))
    expect_equal(p[2], F(1, 36))
    expect_equal(sum(p.values()), 1)


def test_the_larger_of_two_dice():
    p = pmf(lambda w: max(w), DICE)
    expect_equal([p[m] for m in range(1, 7)], [F(2 * m - 1, 36) for m in range(1, 7)])


def test_the_cdf_between_and_beyond_the_values():
    p = pmf(lambda w: max(w), DICE)
    expect_equal(cdf(p, 2.5), F(4, 36))
    expect_equal(cdf(p, 0), 0)
    expect_equal(cdf(p, 6), 1)
`,
    },
    solution: `from fractions import Fraction


def pmf(f, outcomes):
    p = {}
    for w in outcomes:
        v = f(w)
        p[v] = p.get(v, Fraction(0)) + Fraction(1, len(outcomes))
    return p


def cdf(p, x):
    return sum((q for v, q in p.items() if v <= x), Fraction(0))
`,
    hints: [
      "Each outcome adds 1/len(outcomes) to the probability of its value.",
      "F(x) adds the probabilities of every value at most x.",
    ],
  }),

  // The four families.
  written({
    id: "fam-binomial-two",
    concept: "prob.discrete-families",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "dv-families",
    prompt: "$X \\sim \\text{Binomial}(5, \\tfrac12)$. What is $P(X = 2)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{16}" },
    wrong: ["\\frac{2}{5}", "\\frac{1}{4}", "\\frac{1}{32}"],
    explanation: "C(5, 2) (1/2)⁵ = 10/32 = 5/16.",
    hints: ["Use C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ.", "C(5, 2) = 10."],
    check: probpyq("binom(5, F(1, 2))[2]"),
  }),
  written({
    id: "fam-geometric-tail",
    concept: "prob.discrete-families",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dv-families",
    prompt: "$X \\sim \\text{Geometric}(\\tfrac14)$ counts the trials up to the first success. What is $P(X > 3)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{27}{64}" },
    wrong: ["\\frac{9}{16}", "\\frac{37}{64}", "\\frac{1}{64}"],
    explanation: "X > 3 means the first three trials all fail: (3/4)³ = 27/64.",
    hints: ["What must happen in the first three trials?", "Each fails with chance 3/4."],
    check: probpyq("1 - sum(geom_upto(F(1, 4), 3).values())"),
  }),
  written({
    id: "fam-poisson-zero",
    concept: "prob.discrete-families",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dv-families",
    prompt: "$X \\sim \\text{Poisson}(2)$. What is $P(X = 0)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.135, tolerance: 0.0005 },
    wrong: ["0.271", "0.865", "0.5"],
    explanation: "P(X = 0) = e^(−2) × 2⁰/0! = e^(−2) ≈ 0.135. 0.271 is P(X = 1).",
    hints: ["Put k = 0 into e^(−λ) λᵏ/k!.", "0! = 1."],
    check: probpyr("pois(2, 0)"),
  }),
  written({
    id: "fam-which-arrivals",
    concept: "prob.discrete-families",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dv-families",
    prompt:
      "Requests reach a server independently at a steady average of 40 a minute. Which family models the number of requests in one minute?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Poisson", accept: ["Poisson distribution"] },
    wrong: ["binomial", "geometric", "Bernoulli"],
    explanation:
      "Events at a steady rate, independently, in a stretch of time: a Poisson count, with λ = 40, the expected number.",
    hints: ["Is there a fixed number of trials?", "Events at a steady rate in time."],
  }),
  written({
    id: "fam-which-waiting",
    concept: "prob.discrete-families",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dv-families",
    prompt: "A die is thrown until it shows a six. Which family models the number of throws?",
    question: { kind: "word" },
    key: { kind: "word", expected: "geometric", accept: ["geometric distribution"] },
    wrong: ["binomial", "Poisson", "Bernoulli"],
    explanation: "Independent trials until the first success, each a success with chance 1/6: Geometric(1/6).",
    hints: ["Is the number of throws fixed in advance?", "It waits for a first success."],
  }),
  written({
    id: "fam-chips",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "dv-families",
    prompt:
      "A batch holds 1,000 chips, each faulty with chance 0.002, independently. Using the Poisson approximation, what is the probability that at most one chip is faulty, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.406, tolerance: 0.0005 },
    explanation:
      "The count is Binomial(1000, 0.002), close to Poisson(2). P(at most 1) ≈ e^(−2)(1 + 2) = 3e^(−2) ≈ 0.406.",
    hints: ["λ = np.", "Add P(X = 0) and P(X = 1)."],
    check: probpyr("pois(2, 0) + pois(2, 1)"),
  }),
  written({
    id: "fam-memoryless",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-families",
    prompt:
      "$X \\sim \\text{Geometric}(\\tfrac13)$. Given that $X > 4$, what is the probability that $X > 6$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{9}" },
    explanation:
      "P(X > 6 | X > 4) = P(X > 6)/P(X > 4) = (2/3)⁶/(2/3)⁴ = (2/3)² = 4/9: the same as P(X > 2), as if the wait began again.",
    hints: ["X > 6 is inside X > 4, so divide.", "P(X > k) = (1 − p)ᵏ."],
    check: probpyq("(1 - sum(geom_upto(F(1, 3), 6).values())) / (1 - sum(geom_upto(F(1, 3), 4).values()))"),
  }),
  written({
    id: "fam-geometric-even",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dv-families",
    prompt:
      "$X \\sim \\text{Geometric}(\\tfrac14)$ counts the trials up to the first success. What is the probability that $X$ is even? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{7}" },
    explanation: "P(X even) = Σ (3/4)^(2j − 1)(1/4) over j ≥ 1 = (1/4)(3/4)/(1 − 9/16) = (3/16)/(7/16) = 3/7.",
    hints: ["Add (1 − p)^(k − 1) p over even k.", "It is a geometric series with ratio (3/4)²."],
    // The law is worked out once and then summed: built afresh for each term, it took a second.
    check: probpyq(
      "(lambda law: F(sum(law[k] for k in range(2, 601, 2))).limit_denominator(1000))(geom_upto(F(1, 4), 600))",
    ),
  }),
  written({
    id: "fam-binomial-mode",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "dv-families",
    prompt: "$X \\sim \\text{Binomial}(10, 0.3)$. For which $k$ is $P(X = k)$ largest?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The ratio P(X = k + 1)/P(X = k) = (10 − k)/(k + 1) × 0.3/0.7 is above 1 for k ≤ 2 and below 1 for k ≥ 3, so the chances rise to k = 3 and fall after it.",
    hints: ["Compare P(X = k + 1) with P(X = k) by their ratio.", "The ratio is (n − k)p / ((k + 1)(1 − p))."],
    check: probpy("max(range(11), key=lambda k: binom(10, F(3, 10))[k])"),
  }),
  written({
    id: "fam-poisson-equal",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "dv-families",
    prompt: "$X \\sim \\text{Poisson}(\\lambda)$ with $P(X = 2) = P(X = 3)$. What is $\\lambda$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "e^(−λ) λ²/2 = e^(−λ) λ³/6, and λ > 0, so 1/2 = λ/6 and λ = 3.",
    hints: ["Write out both probabilities and cancel e^(−λ) λ².", "λ²/2! = λ³/3!."],
    check: probpy("next(l for l in range(1, 20) if abs(pois(l, 2) - pois(l, 3)) < 1e-12)"),
  }),
  written({
    id: "fam-enough-trials",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "dv-families",
    prompt:
      "Each attempt succeeds with chance 0.1, independently. What is the least number of attempts that gives at least a 0.9 chance of one success or more?",
    question: { kind: "number" },
    key: { kind: "number", value: 22 },
    explanation:
      "The first success comes after more than n attempts with chance 0.9ⁿ. We need 0.9ⁿ ≤ 0.1, so n ≥ ln 0.1/ln 0.9 ≈ 21.9: 22 attempts.",
    hints: ["The chance of no success in n attempts is 0.9ⁿ.", "Solve 0.9ⁿ ≤ 0.1 with logarithms."],
    check: probpy("next(n for n in range(1, 100) if 1 - F(9, 10) ** n >= F(9, 10))"),
  }),
  written({
    id: "dv-memoryless-prove",
    concept: "prob.discrete-families",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dv-prove",
    ...proof(
      "$X$ takes values in $\\{1, 2, 3, \\dots\\}$, with $P(X > n) > 0$ for every $n$. Write $G(n) = P(X > n)$. (i) Prove that if $X \\sim \\text{Geometric}(p)$, then $P(X > m + n \\mid X > m) = P(X > n)$ for all whole $m, n \\ge 0$. (ii) Prove conversely that if this holds for all whole $m, n \\ge 0$, then $X$ is geometric, with $p = P(X = 1)$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses P(B | A) = P(A ∩ B)/P(A), notes {X > m + n} ⊆ {X > m} so the intersection is {X > m + n}, and uses the geometric tail P(X > k) = (1 − p)ᵏ: the first k trials fail.",
            concepts: ["prob.discrete-families", "prob.conditional"],
          },
          {
            criterion: "justified",
            guide:
              "(i) (1 − p)^(m + n)/(1 − p)^m = (1 − p)ⁿ. (ii) The condition gives G(m + n) = G(m)G(n); with G(0) = 1 and q = G(1), induction gives G(n) = qⁿ; then P(X = k) = G(k − 1) − G(k) = q^(k − 1)(1 − q), the geometric mass function with p = 1 − q = P(X = 1).",
            concepts: ["prob.discrete-families", "prob.random-variables"],
          },
          {
            criterion: "cases",
            guide:
              "Shows 0 < q < 1, so p is a real chance strictly between 0 and 1: q > 0 because G(1) > 0 is given, and q < 1 because G(n) = qⁿ must tend to 0 as n grows (the events X > n shrink to the empty event, by countable additivity), which fails for q = 1.",
            concepts: ["prob.axioms"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that X is Geometric(p) with p = P(X = 1) = 1 − G(1).",
            concepts: ["prob.discrete-families"],
          },
        ],
        solution: [
          "(i) Since $\\{X > m + n\\} \\subseteq \\{X > m\\}$, $P(X > m + n \\mid X > m) = P(X > m + n)/P(X > m)$. For a geometric variable, $X > k$ exactly when the first $k$ trials fail, so $G(k) = (1 - p)^k$, and the ratio is $(1 - p)^{m + n}/(1 - p)^m = (1 - p)^n = P(X > n)$.",
          "(ii) The condition says $G(m + n)/G(m) = G(n)$, that is $G(m + n) = G(m)G(n)$ for all $m, n \\ge 0$.",
          "$G(0) = P(X > 0) = 1$, as $X \\ge 1$. Let $q = G(1)$. If $G(n) = q^n$, then $G(n + 1) = G(n)G(1) = q^{n + 1}$, so by induction $G(n) = q^n$ for every $n \\ge 0$.",
          "$q > 0$, since $G(1) > 0$ is given. The events $\\{X > n\\}$ shrink to the empty event, as $X$ is finite, so $G(n) \\to 0$ by countable additivity; with $G(n) = q^n$ this forces $q < 1$.",
          "For $k \\ge 1$, $P(X = k) = G(k - 1) - G(k) = q^{k - 1}(1 - q)$. With $p = 1 - q \\in (0, 1)$, this is $(1 - p)^{k - 1} p$: $X$ is geometric, and $p = P(X = 1) = 1 - G(1)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "(i) X > m + n lies inside X > m, so the conditional probability is G(m + n)/G(m) = (1 − p)^(m + n)/(1 − p)^m = (1 − p)ⁿ = P(X > n), since X > k means the first k trials fail.",
              "(ii) The condition gives G(m + n) = G(m)G(n). G(0) = 1, so with q = G(1), induction gives G(n) = qⁿ.",
              "q > 0 because G(1) > 0. And P(X > n) → 0 as n → ∞ by countable additivity, which needs q < 1.",
              "So P(X = k) = G(k − 1) − G(k) = q^(k − 1)(1 − q): geometric with p = 1 − q = P(X = 1).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "q never pinned between 0 and 1",
            answer: [
              "(i) P(X > m + n | X > m) = (1 − p)^(m + n)/(1 − p)^m = (1 − p)ⁿ = P(X > n).",
              "(ii) Memorylessness says G(m + n) = G(m)G(n), so G(n) = G(1)ⁿ by induction from G(0) = 1.",
              "Then P(X = k) = G(k − 1) − G(k) = G(1)^(k − 1)(1 − G(1)), which is geometric with p = 1 − G(1) = P(X = 1).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, cases: 0, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "the converse assumed",
            answer: [
              "(i) G(k) = (1 − p)ᵏ, so the ratio G(m + n)/G(m) is (1 − p)ⁿ = G(n).",
              "(ii) The geometric distribution satisfies the condition, by (i).",
              "So any X that satisfies it is geometric, with p = P(X = 1).",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, cases: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
          {
            label: "the conditional probability inverted",
            answer: [
              "(i) P(X > m + n | X > m) = P(X > m)/P(X > m + n) = (1 − p)^m/(1 − p)^(m + n) = (1 − p)^(−n), which is P(X > n).",
              "(ii) So G(m + n) = G(m)G(n), and G(n) = qⁿ with q = G(1) ∈ (0, 1), as G(n) → 0.",
              "P(X = k) = q^(k − 1)(1 − q), the geometric with p = 1 − q.",
            ].join("\n"),
            scores: { definitions: 0, justified: 1, cases: 2, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write the condition as an equation for G alone.",
          "Show G(n) = G(1)ⁿ, then take differences to get the mass function.",
        ],
      },
    ),
  }),
];
