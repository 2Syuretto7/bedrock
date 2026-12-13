import "server-only";
import { proof } from "@/content/make";
import { givenPy, probpy, probpyr } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The questions written for Monte Carlo, importance and rejection sampling, and Markov chain Monte Carlo. */
export const questions = [
  // Monte Carlo estimates.
  written({
    id: "mo-se",
    concept: "prob.monte-carlo",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mo-mc",
    prompt:
      "1600 independent draws of $g(X)$ have sample standard deviation 8. What is the standard error of their mean?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.005", "8", "0.04"],
    explanation: "The standard error is s/√n = 8/√1600 = 8/40 = 0.2.",
    hints: ["The standard error of a mean is s/√n.", "√1600 = 40."],
    check: probpy("8 / math.sqrt(1600)"),
  }),
  written({
    id: "mo-quadruple",
    concept: "prob.monte-carlo",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mo-mc",
    prompt:
      "A Monte Carlo estimate from $n$ draws has standard error 0.03. What will its standard error be with $4n$ draws?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.015 },
    wrong: ["0.0075", "0.03", "0.12"],
    explanation: "The standard error is σ/√n, and √(4n) = 2√n, so it halves: 0.015.",
    hints: ["The standard error falls like 1/√n.", "What is √4?"],
    check: probpy('F("0.03") / math.sqrt(4)'),
  }),
  written({
    id: "mo-upper-end",
    concept: "prob.monte-carlo",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mo-mc",
    prompt:
      "The mean of 2500 Monte Carlo draws is 3.2, and their sample standard deviation is 5. What is the upper end of the approximate 95 per cent interval?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.396 },
    wrong: ["13", "3.3", "3.2039"],
    explanation:
      "The standard error is 5/√2500 = 0.1, so the interval is 3.2 ± 1.96 × 0.1, and its upper end is 3.396.",
    hints: ["Find the standard error first.", "The interval is the estimate ± 1.96 standard errors."],
    check: probpy('F("3.2") + F("1.96") * 5 / F(50)'),
  }),
  written({
    id: "mo-integral",
    concept: "prob.monte-carlo",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mo-mc",
    prompt:
      "To estimate $\\int_0^4 h(x)\\,dx$, $h$ is evaluated at 200 points drawn uniformly from $[0, 4]$, and the 200 values average 2.5. What is the estimate of the integral?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["2.5", "0.625", "6.5"],
    explanation: "∫₀⁴ h = 4 × E[h(U)] for U uniform on [0, 4], so the estimate is 4 × 2.5 = 10.",
    hints: ["An integral over [a, b] is (b − a) times an average.", "Multiply the average by the length."],
    check: probpy('(4 - 0) * F("2.5")'),
  }),
  written({
    id: "mo-darts-var",
    concept: "prob.monte-carlo",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mo-mc",
    prompt:
      "A dart thrown uniformly at the unit square lands in a region with chance 0.2. What is the standard error of the share of hits among 400 darts?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.02 },
    wrong: ["0.0004", "0.4", "0.16"],
    explanation:
      "Each dart is a Bernoulli draw with variance 0.2 × 0.8 = 0.16, so the share has standard error √(0.16/400) = 0.02.",
    hints: ["A hit or a miss is a Bernoulli draw.", "Its variance is p(1 − p)."],
    check: probpy("math.sqrt(Var({0: F(4, 5), 1: F(1, 5)}) / 400)"),
  }),
  written({
    id: "mo-draws-needed",
    concept: "prob.monte-carlo",
    mode: "reasoning",
    difficulty: 0,
    seconds: 90,
    slot: "mo-mc",
    prompt:
      "Each draw of $g(X)$ has standard deviation 3. What is the least number of draws for which the Monte Carlo estimate has standard error at most 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 90000 },
    explanation: "Need 3/√n ≤ 0.01, so √n ≥ 300 and n ≥ 90,000.",
    hints: ["Set σ/√n ≤ 0.01.", "Solve for n."],
    check: probpy('math.ceil((3 / F("0.01")) ** 2)'),
  }),
  written({
    id: "mo-pi-se",
    concept: "prob.monte-carlo",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-mc",
    prompt:
      "$\\pi$ is estimated as 4 times the share of 2500 uniform darts in the unit square that land in the quarter circle $x^2 + y^2 \\le 1$. What is the standard error of the estimate, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.033, tolerance: 0.0005 },
    explanation:
      "A dart hits with chance π/4 ≈ 0.785, so the share has standard error √(0.785 × 0.215/2500) ≈ 0.00821, and four times the share has 4 × 0.00821 ≈ 0.033.",
    hints: ["Find the standard error of the share first.", "Multiplying by 4 multiplies the standard error by 4."],
    check: probpyr("4 * math.sqrt(Var({0: 1 - math.pi / 4, 1: math.pi / 4}) / 2500)", 3),
  }),
  written({
    id: "mo-ball",
    concept: "prob.monte-carlo",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-mc",
    prompt:
      "Points are drawn uniformly from the cube $[-1, 1]^3$, and the share that land within distance 1 of the centre is recorded. What does the share tend to, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.524, tolerance: 0.0005 },
    explanation:
      "The share tends to the chance of landing in the unit ball, its volume over the cube's: (4π/3)/8 = π/6 ≈ 0.524. In ten dimensions the same share is about 0.0025, and grids fare far worse.",
    hints: ["The share tends to a ratio of volumes.", "The unit ball has volume 4π/3, the cube 8."],
    check: probpyr("math.pi * pint([1, 0, -1], -1, 1) / 8", 3),
  }),
  written({
    id: "mo-tail-se",
    concept: "prob.monte-carlo",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mo-mc",
    prompt:
      "$P(X > 2)$ for $X \\sim \\text{Exponential}(1)$ is estimated by the share of 1000 draws that exceed 2. What is the standard error of the estimate, to 4 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0108, tolerance: 0.00005 },
    explanation:
      "Each draw exceeds 2 with chance p = e^(−2) ≈ 0.1353, so the share has standard error √(p(1 − p)/1000) = √(0.1353 × 0.8647/1000) ≈ 0.0108.",
    hints: ["Find p = P(X > 2) first.", "The share of n Bernoulli draws has standard error √(p(1 − p)/n)."],
    check: probpyr("(lambda p: math.sqrt(p * (1 - p) / 1000))(1 - mass(lambda x: math.exp(-x), 0, 2))", 4),
  }),
  written({
    id: "mo-code",
    concept: "prob.monte-carlo",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mo-mc",
    prompt:
      "Define `mc_estimate(values)`, which returns the mean of a list of Monte Carlo draws and its standard error, using the sample standard deviation with $n - 1$, as a pair, and `mc_interval(values)`, the approximate 95 per cent interval as a pair (low, high).",
    question: {
      kind: "code",
      fileName: "monte_carlo.py",
      starterCode: `import math


def mc_estimate(values):
    return 0, 0


def mc_interval(values):
    return 0, 0
`,
      tests: `def test_the_estimate():
    mean, se = mc_estimate([1, 2, 3, 4, 5])
    expect_close(mean, 3, 1e-12)
    expect_close(se, 0.7071067811865476, 1e-12)


def test_no_spread():
    mean, se = mc_estimate([2, 2, 2, 2])
    expect_close(mean, 2, 1e-12)
    expect_close(se, 0, 1e-12)


def test_hits_and_misses():
    mean, se = mc_estimate([0, 1, 0, 0, 1, 0, 0, 0])
    expect_close(mean, 0.25, 1e-12)
    expect_close(se, 0.16366341767699427, 1e-12)


def test_the_interval():
    low, high = mc_interval([1, 2, 3, 4, 5])
    expect_close(low, 1.6140707088743669, 1e-9)
    expect_close(high, 4.385929291125633, 1e-9)
`,
    },
    solution: `import math


def mc_estimate(values):
    n = len(values)
    mean = sum(values) / n
    s = math.sqrt(sum((v - mean) ** 2 for v in values) / (n - 1))
    return mean, s / math.sqrt(n)


def mc_interval(values):
    mean, se = mc_estimate(values)
    return mean - 1.96 * se, mean + 1.96 * se
`,
    hints: ["The sample variance divides by n − 1.", "The standard error is s/√n, and the interval ±1.96 of them."],
  }),

  // Importance and rejection sampling.
  written({
    id: "is-weight",
    concept: "prob.importance-sampling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mo-importance",
    prompt:
      "$X \\sim \\text{Exponential}(1)$, with density $e^{-x}$, and draws come instead from the exponential with mean 2, with density $\\tfrac12 e^{-x/2}$. What is the importance weight at 2, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.736, tolerance: 0.0005 },
    wrong: ["1.359", "0.135", "0.184"],
    explanation: "w(2) = p(2)/q(2) = e^(−2)/(½e^(−1)) = 2e^(−1) ≈ 0.736.",
    hints: ["The weight is p/q: the target's density over the proposal's.", "Evaluate both at 2."],
    check: probpyr("math.exp(-2) / (math.exp(-2 / 2) / 2)", 3),
  }),
  written({
    id: "is-estimate",
    concept: "prob.importance-sampling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "mo-importance",
    prompt:
      "Four draws from a proposal give values of $g$ of 4, 1, 2 and 6, with importance weights 0.5, 2, 1 and 1.5. What is the importance-sampling estimate of $E[g(X)]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.75 },
    wrong: ["3.25", "3", "15"],
    explanation: "Average g × w: (4 × 0.5 + 1 × 2 + 2 × 1 + 6 × 1.5)/4 = (2 + 2 + 2 + 9)/4 = 3.75.",
    hints: ["Multiply each value of g by its weight.", "Then divide by the number of draws."],
    check: probpy('sum(F(g) * F(w) for g, w in zip([4, 1, 2, 6], ["1/2", 2, 1, "3/2"])) / 4'),
  }),
  written({
    id: "is-accept",
    concept: "prob.importance-sampling",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mo-importance",
    prompt:
      "Rejection sampling uses a proposal $q$ with $p(x) \\le 2.5\\,q(x)$ for every $x$, and $M = 2.5$. What share of proposals is accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["2.5", "0.6", "0.25"],
    explanation: "Each proposal is accepted with chance 1/M = 1/2.5 = 0.4.",
    hints: ["The acceptance chance does not depend on p or q beyond M.", "It is 1/M."],
    check: probpy('1 / F("2.5")'),
  }),
  written({
    id: "is-m",
    concept: "prob.importance-sampling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mo-importance",
    prompt:
      "The density $p(x) = 6x(1 - x)$ on $[0, 1]$ is sampled by rejection from uniform proposals on $[0, 1]$. What is the smallest $M$ with $p \\le Mq$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["6", "1", "0.6667"],
    explanation: "q = 1 on [0, 1], so M must be the largest value of p, at x = ½: 6 × ½ × ½ = 1.5.",
    hints: ["q is 1 everywhere on [0, 1].", "Find where 6x(1 − x) is largest."],
    check: probpy("max(6 * F(k, 1000) * (1 - F(k, 1000)) for k in range(1001))"),
  }),
  written({
    id: "is-accept-chance",
    concept: "prob.importance-sampling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mo-importance",
    prompt:
      "Rejection sampling draws from $p(x) = 6x(1 - x)$ on $[0, 1]$ with uniform proposals and $M = 1.5$. With what chance is a proposal at $x = 0.2$ accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.64 },
    wrong: ["0.96", "0.2", "0.36"],
    explanation: "The chance is p(x)/(Mq(x)) = 6 × 0.2 × 0.8/(1.5 × 1) = 0.96/1.5 = 0.64.",
    hints: ["Accept with chance p(x)/(Mq(x)).", "Here q(x) = 1."],
    check: probpy('(lambda x: 6 * x * (1 - x) / (F(3, 2) * 1))(F("0.2"))'),
  }),
  written({
    id: "is-rare",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-importance",
    prompt:
      "To estimate $P(Z > 3)$ for a standard normal $Z$, draws come instead from $N(3, 1)$. What is the importance weight $p(y)/q(y)$ of a draw $y = 3.5$, to 5 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.00248, tolerance: 0.000005 },
    explanation:
      "p(y)/q(y) = e^(−y²/2)/e^(−(y − 3)²/2) = e^(4.5 − 3y), and at y = 3.5 that is e^(−6) ≈ 0.00248: the draw counts as a tiny fraction of a hit, as such a value is far rarer under p.",
    hints: ["The normal constants cancel.", "Simplify the exponent −y²/2 + (y − 3)²/2."],
    check: probpyr("math.exp(-(3.5 ** 2) / 2) / math.exp(-((3.5 - 3) ** 2) / 2)", 5),
  }),
  written({
    id: "is-variance",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "mo-importance",
    prompt:
      "To estimate $\\int_0^1 x^2\\,dx$, draws $Y$ come from $q(y) = 2y$ on $[0, 1]$ and are weighted against the uniform density. What is the variance of one weighted draw $g(Y)p(Y)/q(Y)$, to 4 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0139, tolerance: 0.00005 },
    explanation:
      "The weighted draw is Y²/(2Y) = Y/2. Under q, E[(Y/2)²] = ∫ (y²/4) 2y dy = 1/8 and E[Y/2] = ∫ y² dy = 1/3, so the variance is 1/8 − 1/9 = 1/72 ≈ 0.0139, against 4/45 ≈ 0.0889 for plain Monte Carlo.",
    hints: ["Simplify g(Y)p(Y)/q(Y) first.", "Take its moments under q, not under the uniform."],
    check: probpyr("pint([0, 0, 0, F(1, 2)], 0, 1) - pint([0, 0, 1], 0, 1) ** 2", 4),
  }),
  written({
    id: "is-proposals",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-importance",
    prompt:
      "The density $p(x) = 3x^2$ on $[0, 1]$ is sampled by rejection from uniform proposals, with the smallest $M$ that works. On average, how many proposals does it take to get 100 accepted draws?",
    question: { kind: "number" },
    key: { kind: "number", value: 300 },
    explanation:
      "p is largest at 1, where it is 3, so M = 3 and each proposal is accepted with chance 1/3. Each accepted draw takes 3 proposals on average, so 100 take 300.",
    hints: ["Find M as the largest value of p/q.", "The number of proposals per acceptance is geometric with mean M."],
    check: probpy("100 * max(3 * F(k, 100) ** 2 for k in range(101))"),
  }),
  written({
    id: "is-accepted-law",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-importance",
    prompt:
      "Rejection sampling with uniform proposals on $[0, 1]$, $p(x) = 2x$ and $M = 2$ keeps a proposal $y$ with chance $y$. What is the chance that a kept draw is at most 0.5?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "Kept draws have density p(x) = 2x, so the chance is ∫₀^0.5 2x dx = 0.25. Directly: P(Y ≤ 0.5 and kept) = ∫₀^0.5 y dy = 1/8, P(kept) = ∫₀¹ y dy = 1/2, and 1/8 ÷ 1/2 = 1/4.",
    hints: ["What density do the kept draws have?", "Or divide P(Y ≤ 0.5 and kept) by P(kept)."],
    check: probpy("pint([0, 1], 0, F(1, 2)) / pint([0, 1], 0, 1)"),
  }),
  written({
    id: "is-self-normalised",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-importance",
    prompt:
      "A target density is known only up to a constant. Four draws from a proposal give values of $g$ of 5, 1, 2 and 4, with unnormalised weights 1, 3, 2 and 2. What is the self-normalised importance-sampling estimate of $E[g(X)]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation:
      "Divide by the sum of the weights rather than by n: (5 × 1 + 1 × 3 + 2 × 2 + 4 × 2)/(1 + 3 + 2 + 2) = 20/8 = 2.5. The unknown constant multiplies every weight and cancels.",
    hints: ["Weight each value of g.", "Divide by the total weight."],
    check: probpy("sum(g * w for g, w in zip([5, 1, 2, 4], [1, 3, 2, 2])) / F(sum([1, 3, 2, 2]))"),
  }),
  written({
    id: "is-code",
    concept: "prob.importance-sampling",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mo-importance",
    prompt:
      "Define `importance(g, p, q, ys)`, the importance-sampling estimate of $E_p[g(X)]$ from a list `ys` of draws from `q`, where `g`, `p` and `q` are functions, and `rejection(p, M, ys, us)`, which keeps each proposal `ys[i]`, drawn uniformly from $[0, 1]$, when `us[i]` is at most $p(y)/M$, and returns the list of kept draws.",
    question: {
      kind: "code",
      fileName: "sampling.py",
      starterCode: `def importance(g, p, q, ys):
    return 0


def rejection(p, M, ys, us):
    return []
`,
      tests: `def test_importance_reweights():
    expect_close(importance(lambda x: x, lambda x: 2 * x, lambda x: 1, [0.5, 0.25, 1.0]), 0.875, 1e-12)


def test_importance_with_the_target_itself_is_plain_monte_carlo():
    expect_close(importance(lambda x: x * x, lambda x: 1, lambda x: 1, [0.1, 0.2, 0.3]), 0.04666666666666667, 1e-12)


def test_rejection_keeps_the_right_draws():
    expect_equal(rejection(lambda x: 2 * x, 2, [0.1, 0.5, 0.9, 0.3], [0.5, 0.4, 0.95, 0.2]), [0.5, 0.3])


def test_rejection_from_the_uniform_keeps_everything():
    expect_equal(rejection(lambda x: 1, 1, [0.2, 0.7], [0.99, 0.5]), [0.2, 0.7])
`,
    },
    solution: `def importance(g, p, q, ys):
    return sum(g(y) * p(y) / q(y) for y in ys) / len(ys)


def rejection(p, M, ys, us):
    return [y for y, u in zip(ys, us) if u <= p(y) / M]
`,
    hints: ["Average g(y) p(y)/q(y) over the draws.", "With uniform proposals, q(y) = 1, so keep y when u ≤ p(y)/M."],
  }),

  // Markov chain Monte Carlo.
  written({
    id: "mh-accept",
    concept: "prob.mcmc",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "mo-mcmc",
    prompt:
      "Metropolis targets $\\pi \\propto (1, 3, 6)$ on states 1, 2 and 3. From state 3 it proposes state 2. With what chance is the proposal accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "0.3333", "0.3"],
    explanation: "The chance is min(1, f₂/f₃) = min(1, 3/6) = 0.5.",
    hints: ["Accept with chance min(1, f_new/f_old).", "The constant in π cancels."],
    check: probpy("min(1, F(3, 6))"),
  }),
  written({
    id: "mh-up",
    concept: "prob.mcmc",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mo-mcmc",
    prompt:
      "Metropolis targets $\\pi \\propto (1, 3, 6)$ on states 1, 2 and 3. From state 1 it proposes state 2. With what chance is the proposal accepted?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["3", "0.3333", "0.5"],
    explanation: "f₂/f₁ = 3 is more than 1, so min(1, 3) = 1: a move to a likelier state is always accepted.",
    hints: ["Accept with chance min(1, f_new/f_old).", "A chance is never more than 1."],
    check: probpy("min(1, F(3, 1))"),
  }),
  written({
    id: "mh-balance",
    concept: "prob.mcmc",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mo-mcmc",
    prompt:
      "A chain on two states with $\\pi = (0.2, 0.8)$ has $p_{12} = 0.4$. What must $p_{21}$ be for detailed balance?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    wrong: ["0.4", "1.6", "0.32"],
    explanation: "π₁p₁₂ = π₂p₂₁ gives 0.2 × 0.4 = 0.8 × p₂₁, so p₂₁ = 0.08/0.8 = 0.1.",
    hints: ["Detailed balance is π_i p_ij = π_j p_ji.", "Solve for p₂₁."],
    check: probpy('F("0.2") * F("0.4") / F("0.8")'),
  }),
  written({
    id: "mh-ratio",
    concept: "prob.mcmc",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mo-mcmc",
    prompt:
      "Random-walk Metropolis targets a density proportional to $e^{-x^4}$, whose constant is unknown. From $x = 0.5$ it proposes $y = 1$. With what chance is the proposal accepted, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.392, tolerance: 0.0005 },
    wrong: ["2.554", "1", "0.368"],
    explanation:
      "The chance is min(1, e^(−1)/e^(−0.0625)) = e^(−0.9375) ≈ 0.392. The unknown constant cancels in the ratio.",
    hints: ["Only the ratio of the target at y and at x matters.", "0.5⁴ = 0.0625."],
    check: probpyr("min(1, math.exp(-(1 ** 4)) / math.exp(-(0.5 ** 4)))", 3),
  }),
  written({
    id: "mh-gibbs",
    concept: "prob.mcmc",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mo-mcmc",
    prompt:
      "Gibbs sampling targets a bivariate normal with means 0, variances 1 and correlation 0.8. Given the current $Y = 1.5$, the next $X$ is drawn from $N(m, v)$. What is $m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    wrong: ["1.5", "0.96", "1.875"],
    explanation: "Gibbs draws X from its conditional law given Y, whose mean is ρy = 0.8 × 1.5 = 1.2.",
    hints: ["Gibbs draws each coordinate from its conditional law.", "Use the conditional mean of a bivariate normal."],
    check: probpyr(`${givenPy("[[1, '4/5'], ['4/5', 1]]", "[0, 0]", 1.5, -15, 15)}[0]`, 6),
  }),
  written({
    id: "mh-stay",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-mcmc",
    prompt:
      "Metropolis targets $\\pi \\propto (1, 2, 4, 2, 1)$ on states 0 to 4, proposing a step left or right with chance $\\tfrac12$ each. From state 2, what is the chance that the chain is still at state 2 after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation:
      "A step to 1 is proposed with chance ½ and accepted with chance 2/4; a step to 3 the same. So the chain moves with chance ½ × ½ + ½ × ½ = ½, and stays with chance ½.",
    hints: ["Work out the chance of moving to each neighbour.", "The chance of staying is what is left."],
    check: probpy("(lambda f: 1 - sum(F(1, 2) * min(1, F(f[j], f[2])) for j in (1, 3)))([1, 2, 4, 2, 1])"),
  }),
  written({
    id: "mh-p22",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 150,
    slot: "mo-mcmc",
    prompt:
      "Metropolis targets $\\pi \\propto (1, 2, 3)$ on states 1, 2 and 3, and from each state proposes one of the other two with chance $\\tfrac12$ each. What is $p_{22}$, the chance of staying at state 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    explanation:
      "From 2, a proposal of 1 is accepted with chance min(1, 1/2) = ½, and a proposal of 3 with chance min(1, 3/2) = 1. The chain moves with chance ½ × ½ + ½ × 1 = ¾, so p₂₂ = ¼.",
    hints: ["Find the acceptance chance of each proposal from state 2.", "p₂₂ is 1 minus the chances of moving."],
    check: probpy("(lambda f: 1 - sum(F(1, 2) * min(1, F(f[j], f[1])) for j in (0, 2)))([1, 2, 3])"),
  }),
  written({
    id: "mh-autocorr",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mo-mcmc",
    prompt:
      "Gibbs sampling targets a standard bivariate normal with correlation 0.9, updating $X$ and then $Y$ in each sweep. What is the correlation between the $X$ of one sweep and the $X$ five sweeps later, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.349, tolerance: 0.0005 },
    explanation:
      "Each sweep makes the new X equal to ρ² times the old one plus independent noise, so the lag-k correlation is ρ^(2k) = 0.81⁵ ≈ 0.349: five sweeps still remember a third of where they started.",
    hints: ["X given Y has mean ρY, and Y given the old X has mean ρX.", "So one sweep multiplies by ρ²."],
    check: probpyr("(F(9, 10) ** 2) ** 5", 3),
  }),
  written({
    id: "mh-ess",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "mo-mcmc",
    prompt:
      "A Markov chain's draws have correlation $0.5^k$ at lag $k$. About how many independent draws are 10,000 of them worth, to the nearest whole number?",
    question: { kind: "number" },
    key: { kind: "number", value: 3333 },
    explanation: "The effective sample size is n/(1 + 2Σρ_k), and Σ 0.5^k over k ≥ 1 is 1, so it is 10,000/3 ≈ 3333.",
    hints: ["Use n/(1 + 2Σρ_k).", "Sum the geometric series 0.5 + 0.25 + …"],
    check: probpy("round(10000 / (1 + 2 * sum(F(1, 2) ** k for k in range(1, 200))))"),
  }),
  written({
    id: "mh-normal",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "mo-mcmc",
    prompt:
      "Random-walk Metropolis targets the standard normal. The chain is at $x = 1$ and proposes $y = 2$. With what chance is the proposal accepted, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.223, tolerance: 0.0005 },
    explanation: "The chance is min(1, e^(−2²/2)/e^(−1²/2)) = e^(−1.5) ≈ 0.223.",
    hints: ["The normal constant cancels.", "Take the ratio of e^(−y²/2) to e^(−x²/2)."],
    check: probpyr("min(1, math.exp(-(2 ** 2) / 2) / math.exp(-(1 ** 2) / 2))", 3),
  }),
  written({
    id: "mh-code",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mo-mcmc",
    prompt:
      "Define `accept(f, x, y, u)`, one Metropolis decision: return `y` if the uniform draw `u` is below $\\min(1, f(y)/f(x))$, and `x` otherwise. Then define `metropolis_matrix(f)`, the transition matrix of Metropolis on states 0 to $k - 1$ for the list of weights `f`, proposing a step left or right with chance $\\tfrac12$ each and refusing a step off either end.",
    question: {
      kind: "code",
      fileName: "metropolis.py",
      starterCode: `def accept(f, x, y, u):
    return x


def metropolis_matrix(f):
    k = len(f)
    return [[1 if i == j else 0 for j in range(k)] for i in range(k)]
`,
      tests: `import math


def test_accept():
    f = lambda x: math.exp(-x * x / 2)
    expect_equal(accept(f, 0, 1, 0.5), 1)
    expect_equal(accept(f, 0, 1, 0.7), 0)
    expect_equal(accept(f, 1, 0, 0.99), 0)


def test_rows_add_to_one():
    for row in metropolis_matrix([1, 2, 4, 2, 1]):
        expect_close(sum(row), 1, 1e-12)


def test_the_entries():
    P = metropolis_matrix([1, 2, 4, 2, 1])
    expect_close(P[0][1], 0.5, 1e-12)
    expect_close(P[0][0], 0.5, 1e-12)
    expect_close(P[2][1], 0.25, 1e-12)
    expect_close(P[2][2], 0.5, 1e-12)


def test_detailed_balance_and_stationarity():
    f = [3, 1, 5, 2]
    P = metropolis_matrix(f)
    total = sum(f)
    for i in range(4):
        for j in range(4):
            expect_close(f[i] * P[i][j], f[j] * P[j][i], 1e-12)
    for j in range(4):
        expect_close(sum(f[i] / total * P[i][j] for i in range(4)), f[j] / total, 1e-12)
`,
    },
    solution: `def accept(f, x, y, u):
    return y if u < min(1, f(y) / f(x)) else x


def metropolis_matrix(f):
    k = len(f)
    P = [[0.0] * k for _ in range(k)]
    for i in range(k):
        for j in (i - 1, i + 1):
            if 0 <= j < k:
                P[i][j] = 0.5 * min(1, f[j] / f[i])
        P[i][i] = 1 - sum(P[i])
    return P
`,
    hints: [
      "Each move to a neighbour j has chance ½ min(1, f[j]/f[i]).",
      "Whatever is left of the row is the chance of staying, refused steps included.",
    ],
  }),
  written({
    id: "mo-metropolis-prove",
    concept: "prob.mcmc",
    mode: "reasoning",
    difficulty: 1,
    slot: "mo-prove",
    ...proof(
      "A Metropolis chain on a finite set targets $\\pi$, with every $\\pi_i > 0$, and uses proposal chances with $q_{ij} = q_{ji}$. For $i \\ne j$ its transition chances are $p_{ij} = q_{ij}\\min(1, \\pi_j/\\pi_i)$, and $p_{ii} = 1 - \\sum_{j \\ne i} p_{ij}$. Prove that $\\pi_i p_{ij} = \\pi_j p_{ji}$ for all $i$ and $j$, and hence that $\\pi$ is stationary.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Shows that both π_i p_ij and π_j p_ji equal q_ij min(π_i, π_j), or splits on which of π_i and π_j is larger; then sums detailed balance over i to get πP = π.",
            concepts: ["prob.mcmc", "prob.stationary"],
          },
          {
            criterion: "justified",
            guide:
              "Uses π_i > 0 to take π_i inside the minimum, the symmetry q_ij = q_ji, and, for stationarity, that row j of P adds to 1, which the definition of p_jj ensures.",
            concepts: ["prob.mcmc", "prob.markov-chains"],
          },
          {
            criterion: "cases",
            guide:
              "Covers i = j, where the equation is trivially true, and, if it splits on the sizes of π_i and π_j, both of those cases (or one, with the other by swapping i and j).",
            concepts: ["prob.mcmc"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes detailed balance for every i and j, and that (πP)_j = π_j for every j.",
            concepts: ["prob.stationary"],
          },
        ],
        solution: [
          "For $i = j$ the two sides are the same, so take $i \\ne j$.",
          "As $\\pi_i > 0$, $\\pi_i p_{ij} = q_{ij}\\,\\pi_i \\min(1, \\pi_j/\\pi_i) = q_{ij}\\min(\\pi_i, \\pi_j)$.",
          "In the same way $\\pi_j p_{ji} = q_{ji}\\min(\\pi_j, \\pi_i)$, and since $q_{ji} = q_{ij}$ and the minimum does not depend on the order, the two are equal.",
          "Summing over $i$: $(\\pi P)_j = \\sum_i \\pi_i p_{ij} = \\sum_i \\pi_j p_{ji} = \\pi_j \\sum_i p_{ji} = \\pi_j$, because $p_{jj}$ is defined so that row $j$ adds to 1. So $\\pi P = \\pi$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "If i = j there is nothing to prove. Otherwise, since π_i > 0, π_i p_ij = q_ij π_i min(1, π_j/π_i) = q_ij min(π_i, π_j).",
              "Likewise π_j p_ji = q_ji min(π_j, π_i) = q_ij min(π_i, π_j), using q_ji = q_ij. So π_i p_ij = π_j p_ji.",
              "Then for each j, Σ_i π_i p_ij = Σ_i π_j p_ji = π_j Σ_i p_ji = π_j, as the row of j adds to 1. So π is stationary.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by cases",
            answer: [
              "Take i ≠ j (for i = j both sides agree). Suppose π_j ≥ π_i.",
              "Then p_ij = q_ij, and p_ji = q_ji π_i/π_j, so π_j p_ji = q_ji π_i = q_ij π_i = π_i p_ij.",
              "If instead π_j < π_i, swap the names i and j in the same argument.",
              "Summing π_i p_ij = π_j p_ji over i gives (πP)_j = π_j Σ_i p_ji = π_j, since rows of P add to 1.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the minimum dropped",
            answer: [
              "p_ij = q_ij π_j/π_i, so π_i p_ij = q_ij π_j.",
              "p_ji = q_ji π_i/π_j, so π_j p_ji = q_ji π_i.",
              "Since q_ij = q_ji, these are equal, so detailed balance holds and π is stationary.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "stationarity asserted",
            answer: [
              "For i ≠ j, π_i p_ij = q_ij min(π_i, π_j) = π_j p_ji, using π_i > 0 and q_ij = q_ji.",
              "So detailed balance holds.",
              "A chain that converges has a stationary distribution, so π is stationary.",
            ].join("\n"),
            scores: { strategy: 1, justified: 1, cases: 1, conclusion: 1 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: ["Move π_i inside the minimum.", "For stationarity, sum detailed balance over i."],
      },
    ),
  }),
];
