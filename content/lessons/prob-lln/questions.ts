import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for Markov's and Chebyshev's inequalities and the weak law of large numbers. */
export const questions = [
  // Markov's and Chebyshev's inequalities.
  written({
    id: "mc-markov",
    concept: "prob.markov-chebyshev",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "pl-inequalities",
    prompt: "$X \\ge 0$ has mean 4. What bound does Markov's inequality give on $P(X \\ge 20)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.8", "5", "0.04"],
    explanation: "P(X ≥ 20) ≤ E[X]/20 = 4/20 = 0.2.",
    hints: ["Markov divides the mean by the threshold.", "E[X]/a."],
    // The bound, attained by the law that is 0 or 20 with mean 4.
    check: probpy("(lambda d: sum(q for v, q in d.items() if v >= 20))({0: F(4, 5), 20: F(1, 5)})"),
  }),
  written({
    id: "mc-chebyshev",
    concept: "prob.markov-chebyshev",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pl-inequalities",
    prompt:
      "$X$ has mean 50 and standard deviation 5. What bound does Chebyshev's inequality give on $P(|X - 50| \\ge 15)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{9}" },
    wrong: ["\\frac{1}{3}", "\\frac{8}{9}", "\\frac{1}{45}"],
    explanation: "The variance is 25, so P(|X − 50| ≥ 15) ≤ 25/15² = 25/225 = 1/9.",
    hints: ["Chebyshev divides the variance, not the standard deviation.", "σ²/k²."],
    check: probpyq("F(5) ** 2 / F(15) ** 2"),
  }),
  written({
    id: "mc-within",
    concept: "prob.markov-chebyshev",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pl-inequalities",
    prompt:
      "By Chebyshev's inequality, at least what fraction of any law with a variance lies strictly within 3 standard deviations of its mean?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{9}" },
    wrong: ["\\frac{1}{9}", "\\frac{2}{3}", "\\frac{3}{4}"],
    explanation: "At most 1/3² = 1/9 lies 3 standard deviations or more away, so at least 1 − 1/9 = 8/9 lies within.",
    hints: ["Bound the chance of being far, then take the complement.", "Put k = 3σ."],
    check: probpyq("1 - F(1, 3 ** 2)"),
  }),
  written({
    id: "mc-die-markov",
    concept: "prob.markov-chebyshev",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pl-inequalities",
    prompt: "A fair die shows $X$. What bound does Markov's inequality give on $P(X \\ge 6)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{12}" },
    wrong: ["\\frac{1}{6}", "\\frac{5}{12}", "\\frac{6}{7}"],
    explanation: "E[X] = 3.5, so the bound is 3.5/6 = 7/12. The true chance is 1/6: Markov knows only the mean.",
    hints: ["Find the die's mean.", "Divide it by 6."],
    check: probpyq("E(law(lambda x: x, list(range(1, 7)))) / 6"),
  }),
  written({
    id: "mc-chebyshev-k",
    concept: "prob.markov-chebyshev",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pl-inequalities",
    prompt:
      "$X$ has variance 4. What is the smallest $k$ for which Chebyshev's inequality makes $P(|X - \\mu| \\ge k) \\le 0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["400", "2", "200"],
    explanation: "4/k² ≤ 0.01 needs k² ≥ 400, so k ≥ 20.",
    hints: ["Set σ²/k² equal to 0.01.", "Solve for k, not k²."],
    check: probpy("min(k for k in range(1, 1000) if F(4, k * k) <= F(1, 100))"),
  }),
  written({
    id: "mc-exp-chebyshev",
    concept: "prob.markov-chebyshev",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pl-inequalities",
    prompt:
      "$X$ is exponential with rate 1, so its mean and variance are both 1. Using $P(X \\ge 3) \\le P(|X - 1| \\ge 2)$, what bound does Chebyshev's inequality give on $P(X \\ge 3)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{4}" },
    explanation:
      "X ≥ 3 puts X at least 2 from its mean 1, so P(X ≥ 3) ≤ Var X/2² = 1/4. Markov gives only 1/3, and the true chance is e^(−3) ≈ 0.05.",
    hints: ["How far from the mean is 3?", "σ²/k² with k = 2."],
    // The variance integrated from the density, rounded to clear the quadrature's last digits.
    check: probpyq(
      "F(round(mean_of(lambda x: x * math.exp(-x), 0, 60) - mean_of(lambda x: math.exp(-x), 0, 60) ** 2, 9)) / 2 ** 2",
    ),
  }),
  written({
    id: "mc-chernoff",
    concept: "prob.markov-chebyshev",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pl-inequalities",
    prompt:
      "$X$ is standard normal, with $M(t) = e^{t^2/2}$. For each $t > 0$, Markov's inequality applied to $e^{tX}$ gives $P(X \\ge 3) \\le e^{-3t} M(t)$. What is the smallest value of this bound, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.011, tolerance: 0.0005 },
    explanation:
      "e^(−3t + t²/2) is least where its exponent is, at t = 3, giving e^(−9/2) ≈ 0.011. Chebyshev gives 1/9 for the two tails together, and the true chance is about 0.0013.",
    hints: ["Minimise the exponent −3t + t²/2.", "Set its derivative to 0."],
    check: probpyr("min(math.exp(-3 * t + t * t / 2) for t in [i / 1000 for i in range(1, 10000)])", 3),
  }),
  written({
    id: "mc-second-moment",
    concept: "prob.markov-chebyshev",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pl-inequalities",
    prompt: "$X$ can be negative, and $E[X^2] = 13$. Apply Markov's inequality to $X^2$ to bound $P(|X| \\ge 5)$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{13}{25}" },
    explanation: "|X| ≥ 5 exactly when X² ≥ 25, and X² ≥ 0, so P(|X| ≥ 5) ≤ E[X²]/25 = 13/25.",
    hints: ["Markov needs a variable that is never negative.", "Square both sides of |X| ≥ 5."],
    check: probpyq("F(13, 5 ** 2)"),
  }),
  written({
    id: "mc-sharp",
    concept: "prob.markov-chebyshev",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pl-inequalities",
    prompt:
      "$X$ takes only the values 0 and 10, and $E[X] = 3$. What is $P(X \\ge 10)$, and how does it compare with Markov's bound? Give the chance.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    explanation:
      "If P(X = 10) = p, then E[X] = 10p = 3, so p = 0.3: exactly Markov's bound 3/10. Markov's inequality cannot be improved using the mean alone.",
    hints: ["Write the mean in terms of P(X = 10).", "Compare with E[X]/10."],
    check: probpy("next(F(k, 100) for k in range(101) if 10 * F(k, 100) == 3)"),
  }),
  written({
    id: "mc-code",
    concept: "prob.markov-chebyshev",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pl-inequalities",
    prompt:
      "A law is a dictionary from each value to its `Fraction` chance. Define `tail(p, a)`, the true $P(X \\ge a)$; `markov(p, a)`, Markov's bound $E[X]/a$; and `chebyshev(p, k)`, Chebyshev's bound $\\sigma^2/k^2$ on $P(|X - \\mu| \\ge k)$.",
    question: {
      kind: "code",
      fileName: "bounds.py",
      starterCode: `from fractions import Fraction


def tail(p, a):
    return 0


def markov(p, a):
    return 0


def chebyshev(p, k):
    return 0
`,
      tests: `from fractions import Fraction as F


def die():
    return {x: F(1, 6) for x in range(1, 7)}


def test_the_tail_of_a_die():
    expect_equal(tail(die(), 5), F(1, 3))
    expect_equal(tail(die(), 7), 0)


def test_the_bounds_of_a_die():
    expect_equal(markov(die(), 6), F(7, 12))
    expect_equal(chebyshev(die(), 2), F(35, 48))


def test_markov_is_sharp_for_two_values():
    p = {0: F(7, 10), 10: F(3, 10)}
    expect_equal(markov(p, 10), tail(p, 10))


def test_the_bounds_hold():
    p = {0: F(1, 2), 1: F(1, 4), 4: F(1, 8), 9: F(1, 8)}
    for a in [1, 2, 4, 9]:
        expect_equal(tail(p, a) <= markov(p, a), True)
`,
    },
    solution: `from fractions import Fraction


def tail(p, a):
    return sum((q for x, q in p.items() if x >= a), Fraction(0))


def markov(p, a):
    return sum(x * q for x, q in p.items()) / a


def chebyshev(p, k):
    mean = sum(x * q for x, q in p.items())
    variance = sum((x - mean) ** 2 * q for x, q in p.items())
    return variance / k ** 2
`,
    hints: ["Each is a sum over the law's values.", "The variance is the mean squared distance from the mean."],
  }),

  // The weak law of large numbers.
  written({
    id: "lln-sd-mean",
    concept: "prob.lln",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "pl-lln",
    prompt:
      "$X_1, \\dots, X_{25}$ are independent, each with standard deviation 10. What is the standard deviation of their mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.4", "10", "4"],
    explanation: "Var X̄ = σ²/n = 100/25 = 4, so its standard deviation is σ/√n = 10/5 = 2.",
    hints: ["The variance of the mean is σ²/n.", "Take the square root."],
    check: probpy("math.sqrt(F(10) ** 2 / 25)"),
  }),
  written({
    id: "lln-die-var",
    concept: "prob.lln",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pl-lln",
    prompt: "A fair die is thrown 36 times. What is the variance of the mean of the throws?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{35}{432}" },
    wrong: ["\\frac{35}{12}", "\\frac{35}{72}", "\\frac{35}{36}"],
    explanation: "One throw has variance 35/12, so the mean of 36 has variance (35/12)/36 = 35/432.",
    hints: ["Find one throw's variance.", "Divide by n, not √n."],
    check: probpyq("Var(law(lambda x: x, list(range(1, 7)))) / 36"),
  }),
  written({
    id: "lln-chebyshev-mean",
    concept: "prob.lln",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pl-lln",
    prompt:
      "Independent draws each have variance 4. What bound does Chebyshev's inequality give on $P(|\\bar X_{100} - \\mu| \\ge 0.5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.16 },
    wrong: ["0.04", "0.08", "16"],
    explanation: "Var X̄₁₀₀ = 4/100 = 0.04, so the bound is 0.04/0.5² = 0.16.",
    hints: ["First find the variance of the mean.", "Then divide by ε²."],
    check: probpy("F(4, 100) / F(1, 2) ** 2"),
  }),
  written({
    id: "lln-proportion-var",
    concept: "prob.lln",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pl-lln",
    prompt: "A fair coin is tossed 400 times. What is the variance of the proportion of heads?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.000625 },
    wrong: ["0.25", "100", "0.0125"],
    explanation:
      "The proportion is the mean of 400 draws that are 1 or 0, each with variance 1/4, so its variance is 0.25/400 = 0.000625.",
    hints: ["One toss, as 1 or 0, has variance p(1 − p).", "Divide by the number of tosses."],
    check: probpy("Var(binom(400, F(1, 2))) / 400 ** 2"),
  }),
  written({
    id: "lln-sum-spread",
    concept: "prob.lln",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pl-lln",
    prompt:
      "$X_1, \\dots, X_{100}$ are independent, each with variance 1. What is the standard deviation of their sum?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["0.1", "100", "1"],
    explanation:
      "Variances of independent variables add, so the sum has variance 100 and standard deviation 10. The mean's is 0.1.",
    hints: ["Add the variances.", "Take the square root."],
    check: probpy("math.sqrt(sum(F(1) for _ in range(100)))"),
  }),
  written({
    id: "lln-tosses",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "pl-lln",
    prompt:
      "How many tosses of a fair coin does Chebyshev's inequality ask for, to make the chance that the proportion of heads is 0.05 or more from $\\tfrac12$ at most 0.1?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    explanation: "The bound is (1/4)/(n × 0.05²) = 100/n, and 100/n ≤ 0.1 needs n ≥ 1000.",
    hints: ["The proportion has variance (1/4)/n.", "Set σ²/(nε²) ≤ 0.1."],
    check: probpy("min(n for n in range(1, 5000) if F(1, 4) / (n * F(5, 100) ** 2) <= F(1, 10))"),
  }),
  written({
    id: "lln-die-throws",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pl-lln",
    prompt:
      "A fair die is thrown $n$ times. What is the least $n$ for which Chebyshev's inequality makes $P(|\\bar X_n - 3.5| \\ge 0.25) \\le 0.05$?",
    question: { kind: "number" },
    key: { kind: "number", value: 934 },
    explanation:
      "One throw has variance 35/12, so the bound is (35/12)/(n × 0.0625), and it is at most 0.05 when n ≥ 933.3, so n = 934.",
    hints: ["A die's variance is 35/12.", "Solve σ²/(nε²) ≤ 0.05 and round up."],
    check: probpy(
      "min(n for n in range(1, 5000) if Var(law(lambda x: x, list(range(1, 7)))) / (n * F(1, 4) ** 2) <= F(5, 100))",
    ),
  }),
  written({
    id: "lln-no-catching-up",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pl-lln",
    prompt:
      "A fair coin shows 60 heads in its first 100 tosses. It is tossed 900 more times. What is the expected proportion of heads in all 1000 tosses?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.51 },
    explanation:
      "The 900 tosses to come average 450 heads, as the coin has no memory, so the expected proportion is (60 + 450)/1000 = 0.51. The early excess is not cancelled, only diluted.",
    hints: ["The coin does not know about the first 100 tosses.", "Add the heads so far to the heads expected."],
    check: probpy("(60 + E(binom(900, F(1, 2)))) / 1000"),
  }),
  written({
    id: "lln-monte-carlo-sd",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pl-lln",
    prompt:
      "An event has chance 0.2, and it is estimated by the fraction of 10,000 independent trials in which it happens. What is the standard deviation of the estimate?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.004 },
    explanation:
      "Each trial is 1 or 0, with variance 0.2 × 0.8 = 0.16, so the fraction has variance 0.16/10,000 and standard deviation 0.4/100 = 0.004.",
    hints: ["A trial is a draw that is 1 or 0, with variance p(1 − p).", "The fraction's standard deviation is σ/√n."],
    check: probpy("math.sqrt(Var(binom(1, F(1, 5))) / 10000)"),
  }),
  written({
    id: "lln-code",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pl-lln",
    prompt:
      "Define `running_means(xs)`, the list of the means of the first 1, 2, …, n values of `xs`, and `chebyshev_draws(variance, eps, delta)`, the least $n$ for which $\\sigma^2/(n\\varepsilon^2) \\le \\delta$.",
    question: {
      kind: "code",
      fileName: "averages.py",
      starterCode: `def running_means(xs):
    return []


def chebyshev_draws(variance, eps, delta):
    return 1
`,
      tests: `from fractions import Fraction as F


def test_running_means():
    expect_equal(running_means([2, 4, 6, 0]), [2, 3, 4, 3])
    expect_equal(running_means([]), [])


def test_the_coin():
    expect_equal(chebyshev_draws(F(1, 4), F(1, 20), F(1, 10)), 1000)


def test_a_die_rounds_up():
    expect_equal(chebyshev_draws(F(35, 12), F(1, 4), F(1, 20)), 934)


def test_an_exact_fit_is_enough():
    expect_equal(chebyshev_draws(F(1), F(1), F(1, 5)), 5)
`,
    },
    solution: `import math


def running_means(xs):
    means = []
    total = 0
    for k, x in enumerate(xs, start=1):
        total += x
        means.append(total / k)
    return means


def chebyshev_draws(variance, eps, delta):
    return math.ceil(variance / (eps ** 2 * delta))
`,
    hints: ["Keep a running total as you go.", "Solve the inequality for n and round up."],
  }),
  written({
    id: "pl-wlln-prove",
    concept: "prob.lln",
    mode: "reasoning",
    difficulty: 1,
    slot: "pl-prove",
    ...proof(
      "$X_1, X_2, \\dots$ are independent, each with mean $\\mu$ and variance $\\sigma^2$, and $\\bar X_n = (X_1 + \\dots + X_n)/n$. Prove the weak law of large numbers: for every $\\varepsilon > 0$, $P(|\\bar X_n - \\mu| \\ge \\varepsilon) \\to 0$ as $n \\to \\infty$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Applies Chebyshev's inequality to the sample mean, with its mean and variance worked out first.",
            concepts: ["prob.lln", "prob.markov-chebyshev"],
          },
          {
            criterion: "justified",
            guide:
              "Gives the reasons: linearity for E[X̄_n] = μ; independence, so no covariances, for the variance of the sum being nσ²; and Var(cY) = c²Var Y for the factor 1/n².",
            concepts: ["prob.lln", "prob.covariance"],
          },
          {
            criterion: "definitions",
            guide:
              "States Chebyshev's inequality correctly, with the variance over ε², and uses ε fixed while n grows.",
            concepts: ["prob.markov-chebyshev"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that 0 ≤ P(|X̄_n − μ| ≥ ε) ≤ σ²/(nε²), which tends to 0, so the chance tends to 0 for every ε > 0.",
            concepts: ["prob.lln"],
          },
        ],
        solution: [
          "By linearity, $E[\\bar X_n] = \\frac1n \\sum E[X_i] = \\mu$.",
          "The $X_i$ are independent, so they have no covariances and $\\operatorname{Var}(X_1 + \\dots + X_n) = n\\sigma^2$; then $\\operatorname{Var} \\bar X_n = \\frac{1}{n^2} n\\sigma^2 = \\frac{\\sigma^2}{n}$.",
          "Fix $\\varepsilon > 0$. Chebyshev's inequality for $\\bar X_n$ gives $0 \\le P(|\\bar X_n - \\mu| \\ge \\varepsilon) \\le \\frac{\\sigma^2}{n\\varepsilon^2}$.",
          "As $n \\to \\infty$ the right-hand side tends to 0, so by the squeeze the chance tends to 0. As $\\varepsilon$ was any positive number, this holds for every $\\varepsilon > 0$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "E[X̄_n] = (1/n) Σ E[X_i] = μ by linearity.",
              "By independence the covariances vanish, so Var(ΣX_i) = nσ², and Var X̄_n = nσ²/n² = σ²/n.",
              "Chebyshev: P(|X̄_n − μ| ≥ ε) ≤ Var X̄_n/ε² = σ²/(nε²).",
              "For fixed ε this tends to 0 as n → ∞, and the chance is at least 0, so it tends to 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the variance not explained",
            answer: [
              "X̄_n has mean μ and variance σ²/n.",
              "By Chebyshev, P(|X̄_n − μ| ≥ ε) ≤ σ²/(nε²).",
              "This goes to 0 as n → ∞, which proves the weak law.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the variance divided by n, not n squared",
            answer: [
              "E[X̄_n] = μ by linearity.",
              "Var X̄_n = (1/n) Var(X_1 + … + X_n) = (1/n) · nσ² = σ².",
              "So by Chebyshev P(|X̄_n − μ| ≥ ε) ≤ σ²/ε², and this bound is small, so the chance tends to 0.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the conclusion assumed",
            answer: [
              "As n grows, X̄_n gets closer and closer to μ, since averages settle down.",
              "So eventually |X̄_n − μ| < ε, and P(|X̄_n − μ| ≥ ε) → 0.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: ["Work out the mean and variance of X̄_n first.", "Then apply Chebyshev's inequality to X̄_n with k = ε."],
      },
    ),
  }),
];
