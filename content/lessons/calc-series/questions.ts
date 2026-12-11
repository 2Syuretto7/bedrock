import "server-only";
import { FRACTION as F, MATH, simpsonPython as simpson } from "@/content/calculus";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Infinite series, each served as written. */
export const questions = [
  // Series and their sums.
  written({
    id: "st-geometric",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "st-sums",
    prompt: "What is $\\sum_{n=0}^{\\infty} \\left(\\frac{2}{3}\\right)^n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1.5", "0.6"],
    explanation:
      "It is geometric with first term 1 and ratio 2/3, which lies between −1 and 1, so it adds up to 1/(1 − 2/3) = 3.",
    hints: ["What are the first term and the ratio?", "Use a/(1 − r)."],
    check: `float(sum(${F}(2, 3) ** n for n in range(400)))`,
  }),
  written({
    id: "st-first-terms",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "st-sums",
    prompt: "What is the partial sum $S_3$ of $\\sum_{n=1}^{\\infty} \\frac{1}{n^2}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{49}{36}" },
    wrong: ["\\frac{1}{9}", "\\frac{11}{6}", "\\frac{3}{14}"],
    explanation: "S₃ adds the first three terms: 1 + 1/4 + 1/9 = 36/36 + 9/36 + 4/36 = 49/36.",
    hints: ["A partial sum adds the terms up to n = 3.", "Put the three fractions over 36."],
    check: `sum(${F}(1, n * n) for n in range(1, 4))`,
  }),
  written({
    id: "st-telescope",
    concept: "calc.series-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "st-sums",
    prompt: "What is $\\sum_{n=1}^{\\infty} \\frac{1}{n(n + 1)}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "1/(n(n + 1)) = 1/n − 1/(n + 1), so the partial sums telescope: S_N = 1 − 1/(N + 1), which tends to 1.",
    hints: ["Split 1/(n(n + 1)) into two fractions.", "Write out S_N and see what cancels."],
    check: `float(sum(${F}(1, n * (n + 1)) for n in range(1, 10 ** 5)) + ${F}(1, 10 ** 5))`,
  }),
  written({
    id: "st-harmonic-terms",
    concept: "calc.series-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "st-sums",
    prompt:
      "Grouping its terms in blocks shows that the harmonic series has $S_{2^k} \\ge 1 + \\frac{k}{2}$. What is the smallest $N = 2^k$ for which this bound guarantees $S_N \\ge 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    explanation: "1 + k/2 ≥ 6 needs k ≥ 10, so N = 2¹⁰ = 1024. The bound is generous: S_N first passes 6 at N = 227.",
    hints: ["Solve 1 + k/2 ≥ 6 for k.", "Then N = 2ᵏ."],
    check: "next(2 ** k for k in range(100) if 1 + k / 2 >= 6)",
  }),

  // Tests for convergence.
  written({
    id: "st-p-boundary",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "st-tests",
    prompt: "The p-series $\\sum \\frac{1}{n^p}$ converges exactly when $p$ is greater than what number?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "0.5"],
    explanation:
      "By the integral test it converges exactly when the integral of 1/xᵖ from 1 does, which is when p > 1. At p = 1 it is the harmonic series, which diverges.",
    hints: ["Compare with the integral of 1/xᵖ.", "What happens at p = 1?"],
  }),
  written({
    id: "st-ratio-value",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-tests",
    prompt: "For $\\sum \\frac{n}{2^n}$, what does the ratio $\\frac{a_{n+1}}{a_n}$ tend to?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "1", "0"],
    explanation:
      "a_{n+1}/a_n = ((n + 1)/2^(n+1)) × (2ⁿ/n) = (n + 1)/(2n), which tends to 1/2. That is less than 1, so the series converges.",
    hints: ["Divide the (n + 1)th term by the nth.", "What does (n + 1)/n tend to?"],
    check: `round(float((lambda a, n: a(n + 1) / a(n))(lambda n: ${F}(n, 2 ** n), 10 ** 4)), 3)`,
  }),
  written({
    id: "st-ratio-factorial",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-tests",
    prompt: "For $\\sum \\frac{3^n}{n!}$, what does the ratio $\\frac{a_{n+1}}{a_n}$ tend to?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["3", "1", "0.333"],
    explanation:
      "a_{n+1}/a_n = 3/(n + 1), which tends to 0. That is less than 1, so the series converges, whatever power stands on top: factorials outgrow powers.",
    hints: [
      "Divide the (n + 1)th term by the nth; most of the factorial cancels.",
      "What does 3/(n + 1) do as n grows?",
    ],
    check: `round(float((lambda a, n: a(n + 1) / a(n))(lambda n: ${F}(3 ** n, ${MATH}.factorial(n)), 10 ** 3)), 2)`,
  }),
  written({
    id: "st-integral-bound",
    concept: "calc.series-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-tests",
    prompt:
      "Each term of $\\sum_{n=2}^{\\infty} \\frac{1}{n^2}$ is at most the area under $\\frac{1}{x^2}$ over $[n - 1, n]$. What upper bound does that give for the sum?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0.5", "1.645"],
    explanation:
      "The sum is at most the integral of 1/x² from 1 to infinity, which is 1. Its true value is π²/6 − 1, about 0.645.",
    hints: ["Add the areas over [1, 2], [2, 3], and so on.", "Work out the integral of 1/x² from 1 to infinity."],
    // Substituting x = 1/t turns the integral into the integral of 1 from 0 to 1.
    check: simpson("lambda t: 1", 0, 1),
  }),
  written({
    id: "st-gd-distance",
    concept: "calc.series-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "st-tests",
    prompt:
      "Gradient descent on $f(x) = x^2$ with $\\eta = 0.25$ starts at $x_0 = 8$. Each step multiplies $x$ by $1 - 2\\eta = 0.5$. What is the total distance its steps cover, $\\sum_{k=0}^{\\infty} |x_{k+1} - x_k|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "The steps are 4, 2, 1, 0.5, and so on: a geometric series with first term 4 and ratio 1/2, which adds up to 4/(1 − 1/2) = 8. It never overshoots, so it covers exactly the distance to the minimum.",
    hints: ["Work out the first two or three steps.", "They form a geometric series."],
    check: `float(sum(abs(8 * ${F}(1, 2) ** (k + 1) - 8 * ${F}(1, 2) ** k) for k in range(200)))`,
  }),
  written({
    id: "st-tail",
    concept: "calc.series-tests",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "st-tests",
    prompt:
      "By the integral test's argument, the tail $\\sum_{n=N+1}^{\\infty} \\frac{1}{n^2}$ is at most $\\int_N^{\\infty} \\frac{1}{x^2} \\, dx = \\frac{1}{N}$. What is the smallest $N$ for which this bound is less than $0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 101 },
    explanation:
      "1/N < 0.01 needs N > 100, so N = 101. Adding the first 101 terms of the series then gets within 0.01 of π²/6.",
    hints: ["Solve 1/N < 0.01.", "Mind the strict inequality."],
    check: `next(N for N in range(1, 10 ** 4) if ${F}(1, N) < ${F}(1, 100))`,
  }),

  // Power series.
  written({
    id: "ps-radius-geometric",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ps-series",
    prompt: "What is the radius of convergence of $\\sum_{n=0}^{\\infty} \\left(\\frac{x}{4}\\right)^n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0.25", "1", "16"],
    explanation: "It is geometric with ratio x/4, so it converges exactly when |x/4| < 1, that is |x| < 4.",
    hints: ["What is the ratio of this geometric series?", "When is its size less than 1?"],
    check: `float((lambda c, n: c(n) / c(n + 1))(lambda n: ${F}(1, 4 ** n), 50))`,
  }),
  written({
    id: "ps-n-radius",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ps-series",
    prompt: "What is the radius of convergence of $\\sum_{n=1}^{\\infty} n x^n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "0.5"],
    explanation:
      "|c_n/c_{n+1}| = n/(n + 1), which tends to 1, so R = 1. The factor n changes nothing about the radius.",
    hints: ["Work out |c_n/c_{n+1}|.", "What does n/(n + 1) tend to?"],
    check: `round(float((lambda c, n: c(n) / c(n + 1))(lambda n: ${F}(n), 10 ** 12)), 9)`,
  }),
  written({
    id: "ps-sum-exp",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ps-series",
    prompt: "What is $\\sum_{n=0}^{\\infty} \\frac{2^n}{n!}$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "e^2" },
    wrong: ["2e", "e", "\\sqrt{e}"],
    explanation: "It is the series for eˣ at x = 2, which converges to e² ≈ 7.389.",
    hints: ["Which function has the series of xⁿ/n!?", "Which x gives 2ⁿ?"],
    check: `sum(${F}(2 ** n, ${MATH}.factorial(n)) for n in range(80))`,
  }),
  written({
    id: "ps-sum-ln",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ps-series",
    prompt:
      "What is $\\frac{1}{2} - \\frac{1}{2} \\cdot \\frac{1}{2^2} + \\frac{1}{3} \\cdot \\frac{1}{2^3} - \\frac{1}{4} \\cdot \\frac{1}{2^4} + \\dots$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\ln\\frac{3}{2}" },
    wrong: ["\\ln 2", "\\ln\\frac{1}{2}", "\\frac{1}{2}"],
    explanation: "It is x − x²/2 + x³/3 − … at x = 1/2, the series for ln(1 + x), so it adds up to ln(3/2) ≈ 0.405.",
    hints: ["Which series has terms xⁿ/n with signs taking turns?", "What is x here?"],
    check: `sum((-1) ** (n + 1) * ${F}(1, n * 2 ** n) for n in range(1, 120))`,
  }),
  written({
    id: "ps-sum-sin",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ps-series",
    prompt: "What is $\\pi - \\frac{\\pi^3}{3!} + \\frac{\\pi^5}{5!} - \\frac{\\pi^7}{7!} + \\dots$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "-1", "3.142"],
    explanation: "It is the series for sin x at x = π, so it adds up to sin π = 0.",
    hints: ["Which series has odd powers over odd factorials, with signs taking turns?", "Put x = π."],
    check: `round(sum((-1) ** k * ${MATH}.pi ** (2 * k + 1) / ${MATH}.factorial(2 * k + 1) for k in range(40)), 9)`,
  }),
  written({
    id: "ps-geometric-x",
    concept: "calc.power-series",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ps-series",
    prompt:
      "$\\sum_{n=0}^{\\infty} x^n = \\frac{1}{1 - x}$ for $|x| < 1$. What is $\\sum_{n=0}^{\\infty} (-1)^n x^{2n}$, for $|x| < 1$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{1+x^2}" },
    wrong: ["\\frac{1}{1-x^2}", "\\frac{1}{1+x}", "1+x^2"],
    explanation: "(−1)ⁿx²ⁿ = (−x²)ⁿ, so put −x² in place of x: 1/(1 − (−x²)) = 1/(1 + x²).",
    hints: ["Write (−1)ⁿx²ⁿ as one thing to the power n.", "Put that thing into 1/(1 − x)."],
    check: "1 / (1 + x * x)",
  }),
  written({
    id: "ps-endpoint",
    concept: "calc.power-series",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ps-series",
    prompt:
      "$\\sum_{n=1}^{\\infty} \\frac{x^n}{n^2}$ has radius of convergence 1. At how many of the two ends, $x = 1$ and $x = -1$, does it converge?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "At both ends the sizes of the terms are 1/n², and Σ 1/n² converges, so the series converges at x = 1 and, its sizes converging, at x = −1 too. So it converges on [−1, 1].",
    hints: ["What are the sizes of the terms at x = ±1?", "If the sizes converge, so does the series."],
    check: "sum(1 for x in [1, -1] if sum(abs(x ** n / n ** 2) for n in range(1, 10 ** 4)) < 2)",
  }),
  written({
    id: "ps-radius-factorial",
    concept: "calc.power-series",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ps-series",
    prompt: "What is the radius of convergence of $\\sum_{n=0}^{\\infty} n! \\, x^n$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "|c_n/c_{n+1}| = n!/(n + 1)! = 1/(n + 1), which tends to 0. So R = 0: the series converges only at x = 0, as for any other x the terms grow without bound.",
    hints: ["Work out |c_n/c_{n+1}|.", "What does 1/(n + 1) tend to?"],
    check: `round(float((lambda c, n: c(n) / c(n + 1))(lambda n: ${MATH}.factorial(n), 10 ** 3)), 2)`,
  }),
  written({
    id: "ps-radius-power",
    concept: "calc.power-series",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ps-series",
    prompt: "What is the radius of convergence of $\\sum_{n=1}^{\\infty} \\frac{x^n}{n \\, 2^n}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "|c_n/c_{n+1}| = ((n + 1) 2^(n+1))/(n 2ⁿ) = 2(n + 1)/n, which tends to 2. So R = 2.",
    hints: ["Work out |c_n/c_{n+1}|.", "The powers of 2 leave a factor of 2."],
    check: `round(float((lambda c, n: c(n) / c(n + 1))(lambda n: ${F}(1, n * 2 ** n), 10 ** 3)), 2)`,
  }),
  written({
    id: "ps-terms-needed",
    concept: "calc.power-series",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ps-series",
    prompt:
      "Adding the series for $e$ up to the term $\\frac{1}{N!}$ leaves an error of at most $\\frac{3}{(N + 1)!}$, by Taylor's theorem. What is the smallest $N$ for which this bound is less than $10^{-6}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "3/(N + 1)! < 10⁻⁶ needs (N + 1)! > 3 000 000. 9! = 362 880 is too small, but 10! = 3 628 800 is enough, so N + 1 = 10 and N = 9: ten terms, from 1/0! to 1/9!.",
    hints: ["Rewrite the condition as (N + 1)! > 3 000 000.", "Work out factorials until one is big enough."],
    check: `next(N for N in range(50) if ${F}(3, ${MATH}.factorial(N + 1)) < ${F}(1, 10 ** 6))`,
  }),
  written({
    id: "ps-write",
    concept: "calc.power-series",
    mode: "reasoning",
    difficulty: 1,
    slot: "ps-series",
    prompt:
      "Define `exp_series(x, tol)` that adds up the series $\\sum \\frac{x^n}{n!}$ from $n = 0$, making each term from the one before by multiplying by $\\frac{x}{n + 1}$, and stops once a term's size is less than `tol`, without adding that term. Return the sum and how many terms were added, as a pair. Then print `exp_series(1, 1e-6)`.",
    question: {
      kind: "code",
      fileName: "exp_series.py",
      starterCode: `def exp_series(x, tol):
    return 0.0, 0
`,
      tests: `import math


def test_values():
    total, _ = exp_series(1, 1e-15)
    expect_close(total, math.e, 1e-12)
    total, _ = exp_series(2, 1e-15)
    expect_close(total, math.exp(2), 1e-12)
    total, _ = exp_series(-1, 1e-15)
    expect_close(total, math.exp(-1), 1e-12)


def test_counts():
    expect_equal(exp_series(1, 1e-6), (2.7182815255731922, 10))
    expect_equal(exp_series(0, 1e-9)[1], 1)


def test_more_terms_for_bigger_x():
    expect_equal(exp_series(5, 1e-9)[1] > exp_series(1, 1e-9)[1], True)


def test_program():
    expect_equal(output(), "(2.7182815255731922, 10)\\n")
`,
    },
    solution: `def exp_series(x, tol):
    total, term, n = 0.0, 1.0, 0
    while abs(term) >= tol:
        total += term
        term *= x / (n + 1)
        n += 1
    return total, n


print(exp_series(1, 1e-6))
`,
    hints: [
      "Keep a running total, the current term and how many terms have been added.",
      "Test the term's size before adding it.",
    ],
  }),

  // Proofs.
  written({
    id: "st-prove",
    concept: "calc.series-tests",
    mode: "reasoning",
    difficulty: 1,
    slot: "se-prove",
    ...proof("Prove that $\\sum_{n=1}^{\\infty} \\frac{1}{n^2}$ converges, and that its sum is at most 2.", {
      rubric: [
        {
          criterion: "strategy",
          guide:
            "Bounds the partial sums above: by comparing 1/n² with 1/(n(n − 1)) = 1/(n − 1) − 1/n for n ≥ 2, whose sum telescopes, or by the integral test's comparison with the integral of 1/x² from 1.",
          concepts: ["calc.series-tests"],
        },
        {
          criterion: "justified",
          guide:
            "Each step holds: 1/n² < 1/(n(n − 1)) for n ≥ 2; the sum from 2 to N of 1/(n − 1) − 1/n is 1 − 1/N < 1 (or the integral bound 1 − 1/N < 1); so S_N < 2; and partial sums that never decrease and are bounded above converge.",
          concepts: ["calc.series-tests", "seq.limits"],
        },
        {
          criterion: "conclusion",
          guide: "Concludes that the series converges, with sum at most 2.",
        },
      ],
      solution: [
        "Let $S_N = \\sum_{n=1}^{N} \\frac{1}{n^2}$. For $n \\ge 2$, $n^2 > n(n - 1)$, so $\\frac{1}{n^2} < \\frac{1}{n(n - 1)} = \\frac{1}{n - 1} - \\frac{1}{n}$.",
        "Adding for $n = 2$ to $N$, the right sides telescope: $\\sum_{n=2}^{N} \\left(\\frac{1}{n - 1} - \\frac{1}{n}\\right) = 1 - \\frac{1}{N} < 1$.",
        "So $S_N < 1 + 1 = 2$ for every $N$.",
        "Every term is positive, so $S_N$ never decreases; a sequence that never decreases and is bounded above converges.",
        "So the series converges, and as every $S_N < 2$, its sum is at most 2. $\\blacksquare$",
      ].join("\n"),
      anchors: [
        {
          label: "complete",
          answer: [
            "For n ≥ 2, 1/n² < 1/(n(n − 1)) = 1/(n − 1) − 1/n.",
            "So S_N < 1 + (1 − 1/2) + (1/2 − 1/3) + … + (1/(N − 1) − 1/N) = 2 − 1/N < 2.",
            "The partial sums increase and are bounded by 2, so they converge, to at most 2.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "by the integral test",
          answer: [
            "1/x² is positive and decreasing, so 1/n² is at most the integral of 1/x² over [n − 1, n].",
            "So S_N ≤ 1 + the integral of 1/x² from 1 to N = 1 + 1 − 1/N < 2.",
            "The partial sums increase and are bounded, so the series converges, with sum at most 2.",
          ].join("\n"),
          scores: { strategy: 2, justified: 2, conclusion: 2 },
          failsAt: null,
        },
        {
          label: "terms that shrink",
          answer: [
            "The terms 1/n² tend to 0.",
            "So the series converges, and its first few partial sums, 1, 1.25, 1.36, stay below 2.",
          ].join("\n"),
          scores: { strategy: 0, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
        {
          label: "compared the wrong way",
          answer: [
            "For every n, 1/n² ≤ 1/n.",
            "So by comparison with the harmonic series, the series converges.",
            "Its sum is at most 2, since 1 + 1/4 + 1/9 + … is clearly small.",
          ].join("\n"),
          scores: { strategy: 1, justified: 0, conclusion: 1 },
          failsAt: 2,
          failure: "non-sequitur",
        },
      ],
      hints: [
        "Find a bigger series whose partial sums you can work out exactly.",
        "Try 1/(n(n − 1)) for n ≥ 2, and split it into two fractions.",
      ],
    }),
  }),
];
