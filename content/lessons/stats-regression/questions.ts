import "server-only";
import { proof } from "@/content/make";
import { statpy, statpyq, statpyr } from "@/content/statistics";
import { written } from "@/engine/learn/items";

/** The questions written for Regression as a model. */
export const questions = [
  // The model and its fit.
  written({
    id: "rg-slope",
    concept: "stats.linear-regression",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 55,
    slot: "rg-fit",
    prompt: "What is the slope of the least-squares line through (1, 2), (2, 3) and (3, 7)?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    wrong: ["2", "1.6667", "5"],
    explanation: "x̄ = 2 and ȳ = 4, so Sxx = 2 and Sxy = (−1)(−2) + 0 + (1)(3) = 5, and the slope is 5/2 = 2.5.",
    hints: ["Work out the means first.", "The slope is Sxy/Sxx."],
    check: statpy("ols([1, 2, 3], [2, 3, 7])[1]"),
  }),
  written({
    id: "rg-intercept",
    concept: "stats.linear-regression",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "rg-fit",
    prompt:
      "A least-squares line has slope 1.5, and the data have $\\bar x = 4$ and $\\bar y = 9$. What is its intercept?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["15", "6", "-3"],
    explanation: "The line passes through (x̄, ȳ), so â = ȳ − b̂x̄ = 9 − 1.5 × 4 = 3.",
    hints: ["The least-squares line passes through the point of means.", "â = ȳ − b̂x̄."],
    check: statpy('(lambda c: c[0])(ols([2, 6], [9 - 2 * F("1.5"), 9 + 2 * F("1.5")]))'),
  }),
  written({
    id: "rg-residual",
    concept: "stats.linear-regression",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rg-fit",
    prompt: "A fitted line is $\\hat y = 1.5 + 0.8x$. What is the residual of the point (5, 4.7)?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.8 },
    wrong: ["0.8", "5.5", "-5.5"],
    explanation: "The fitted value is 1.5 + 0.8 × 5 = 5.5, and the residual is observed less fitted: 4.7 − 5.5 = −0.8.",
    hints: ["Work out the fitted value at x = 5.", "A residual is y − ŷ."],
    check: statpy('F("4.7") - (F("1.5") + F("0.8") * 5)'),
  }),
  written({
    id: "rg-r2",
    concept: "stats.linear-regression",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "rg-fit",
    prompt: "A regression has a sum of squared residuals of 12 and a total sum of squares of 48. What is $R^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    wrong: ["0.25", "4", "0.5"],
    explanation: "R² = 1 − SSE/SST = 1 − 12/48 = 0.75.",
    hints: ["R² = 1 − SSE/SST.", "SSE/SST is the share left unexplained."],
    check: statpy("1 - F(12, 48)"),
  }),
  written({
    id: "rg-r2-from-r",
    concept: "stats.linear-regression",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rg-fit",
    prompt: "In a simple regression, $x$ and $y$ have correlation $-0.6$. What is $R^2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.36 },
    wrong: ["-0.6", "0.6", "-0.36"],
    explanation:
      "In simple regression R² is the squared correlation: (−0.6)² = 0.36. The sign only says which way the line slopes.",
    hints: ["R² = r² in simple regression.", "A square is never negative."],
    check: statpy('F("-0.6") ** 2'),
  }),
  written({
    id: "rg-predict",
    concept: "stats.linear-regression",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "rg-fit",
    prompt: "A least-squares line is fitted to (0, 1), (2, 4), (4, 4) and (6, 7). What does it predict at $x = 5$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.8 },
    explanation:
      "x̄ = 3, ȳ = 4, Sxx = 20 and Sxy = 18, so b̂ = 0.9 and â = 4 − 2.7 = 1.3. At x = 5, ŷ = 1.3 + 4.5 = 5.8.",
    hints: ["Find the slope Sxy/Sxx and the intercept ȳ − b̂x̄.", "Then put x = 5 into the line."],
    check: statpy("(lambda c: c[0] + c[1] * 5)(ols([0, 2, 4, 6], [1, 4, 4, 7]))"),
  }),
  written({
    id: "rg-r2-data",
    concept: "stats.linear-regression",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 110,
    slot: "rg-fit",
    prompt: "What is $R^2$ for the least-squares line through (1, 2), (2, 3) and (3, 7), to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.893, tolerance: 0.0005 },
    explanation:
      "The line is ŷ = −1 + 2.5x, with fitted values 1.5, 4 and 6.5 and residuals 0.5, −1 and 0.5, so SSE = 1.5. SST = 4 + 1 + 9 = 14, and R² = 1 − 1.5/14 ≈ 0.893.",
    hints: ["Fit the line, then add up the squared residuals.", "SST is the sum of squared deviations of y from ȳ."],
    check: statpyr("1 - sse([1, 2, 3], [2, 3, 7]) / sum((F(y) - avg([2, 3, 7])) ** 2 for y in [2, 3, 7])", 3),
  }),
  written({
    id: "rg-to-the-mean",
    concept: "stats.linear-regression",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "rg-fit",
    prompt:
      "Fathers' and sons' heights both have mean 175 cm and standard deviation 7 cm, with correlation 0.5. What height does the regression line predict for the son of a father of 189 cm?",
    question: { kind: "number" },
    key: { kind: "number", value: 182 },
    explanation:
      "The father is (189 − 175)/7 = 2 standard deviations above the mean, so the son is predicted r × 2 = 1 above it: 175 + 7 = 182 cm.",
    hints: ["Work in standard units.", "The prediction is r times as many standard deviations from the mean."],
    check: statpy("175 + F(1, 2) * F(7, 7) * (189 - 175)"),
  }),
  written({
    id: "rg-code",
    concept: "stats.linear-regression",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rg-fit",
    prompt:
      "Define `fit_line(xs, ys)`: the least-squares intercept, slope and $R^2$ of the data, as a tuple of `Fraction`s. The `xs` are not all equal.",
    question: {
      kind: "code",
      fileName: "regression.py",
      starterCode: `from fractions import Fraction


def fit_line(xs, ys):
    return Fraction(0), Fraction(0), Fraction(0)
`,
      tests: `from fractions import Fraction as F


def test_five_points():
    expect_equal(fit_line([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]), (F(11, 5), F(3, 5), F(3, 5)))


def test_three_points():
    expect_equal(fit_line([0, 1, 2], [2, 3, 7]), (F(3, 2), F(5, 2), F(25, 28)))


def test_a_perfect_line():
    expect_equal(fit_line([1, 2, 4], [5, 7, 11]), (F(3), F(2), F(1)))
`,
    },
    solution: `from fractions import Fraction


def fit_line(xs, ys):
    n = len(xs)
    mx = Fraction(sum(xs), n)
    my = Fraction(sum(ys), n)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    slope = sxy / sxx
    intercept = my - slope * mx
    sse = sum((y - intercept - slope * x) ** 2 for x, y in zip(xs, ys))
    sst = sum((y - my) ** 2 for y in ys)
    return intercept, slope, 1 - sse / sst
`,
    hints: [
      "Work out the means as Fractions, then Sxx and Sxy.",
      "R² = 1 − SSE/SST, with the residuals from the fitted line.",
    ],
  }),

  // Inference for the slope.
  written({
    id: "ri-se-slope",
    concept: "stats.regression-inference",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "rg-inference",
    prompt:
      "A regression has residual standard deviation $s = 2$ and $S_{xx} = 25$. What is the standard error of its slope?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    wrong: ["0.08", "0.16", "2.5"],
    explanation: "SE(b̂) = s/√Sxx = 2/5 = 0.4.",
    hints: ["SE(b̂) = s/√Sxx.", "√25 = 5."],
    check: statpy("2 / math.sqrt(25)"),
  }),
  written({
    id: "ri-t",
    concept: "stats.regression-inference",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "rg-inference",
    prompt: "A slope estimate is 1.8 with standard error 0.6. What is the t statistic for $H_0: b = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1.08", "0.333", "1.2"],
    explanation: "T = b̂/SE(b̂) = 1.8/0.6 = 3.",
    hints: ["Divide the estimate less 0 by its standard error.", "1.8/0.6."],
    check: statpy('F("1.8") / F("0.6")'),
  }),
  written({
    id: "ri-df",
    concept: "stats.regression-inference",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rg-inference",
    prompt: "A simple regression is fitted to 15 points. How many degrees of freedom has the t law of its slope?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["14", "15", "12"],
    explanation: "Two parameters, the intercept and the slope, were fitted, so n − 2 = 13.",
    hints: ["Count the parameters the line fits.", "Subtract them from n."],
    check: statpy("15 - len(ols([0, 1], [0, 1]))"),
  }),
  written({
    id: "ri-s2",
    concept: "stats.regression-inference",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rg-inference",
    prompt:
      "A line fitted to 20 points leaves a sum of squared residuals of 36. What is the estimate $s^2$ of the error variance?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1.8", "1.8947", "36"],
    explanation: "s² = SSE/(n − 2) = 36/18 = 2.",
    hints: ["Divide SSE by the residual degrees of freedom.", "That is n − 2."],
    check: statpy("F(36, 20 - 2)"),
  }),
  written({
    id: "ri-interval",
    concept: "stats.regression-inference",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rg-inference",
    prompt:
      "A slope estimate is 4 with standard error 0.5, and the t quantile for its 95 per cent interval is 2.1. What is the interval's upper end?",
    question: { kind: "number" },
    key: { kind: "number", value: 5.05 },
    wrong: ["4.5", "6.1", "4.98"],
    explanation: "b̂ + t × SE = 4 + 2.1 × 0.5 = 5.05.",
    hints: ["The interval is b̂ ± t × SE(b̂).", "Use the t quantile, not 1.96."],
    check: statpy('4 + F("2.1") * F("0.5")'),
  }),
  written({
    id: "ri-t-data",
    concept: "stats.regression-inference",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "rg-inference",
    prompt:
      "A line is fitted to (1, 1), (2, 3), (3, 2), (4, 5) and (5, 4). What is the t statistic for its slope against $b = 0$, to two decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.31, tolerance: 0.005 },
    explanation:
      "Sxx = 10 and Sxy = 8, so b̂ = 0.8 and â = 0.6. The residuals −0.4, 0.8, −1, 1.2 and −0.6 give SSE = 3.6, s² = 3.6/3 = 1.2 and SE = √(1.2/10) ≈ 0.346, so T ≈ 0.8/0.346 ≈ 2.31.",
    hints: ["Fit the line and find the residuals.", "s² = SSE/(n − 2), then SE = s/√Sxx."],
    check: statpyr(
      "(lambda xs, ys: ols(xs, ys)[1] / math.sqrt(sse(xs, ys) / (len(xs) - 2) / sum((x - avg(xs)) ** 2 for x in xs)))([1, 2, 3, 4, 5], [1, 3, 2, 5, 4])",
      2,
    ),
  }),
  written({
    id: "ri-spread",
    concept: "stats.regression-inference",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "rg-inference",
    prompt:
      "An experiment chooses its inputs $x_i$. Doubling every input's distance from $\\bar x$, with the same number of points and the same noise, multiplies the slope's standard error by what?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    explanation: "Sxx is a sum of squared distances, so it grows four times, and σ/√Sxx halves.",
    hints: ["Var b̂ = σ²/Sxx.", "What happens to Sxx when every distance doubles?"],
    check: statpy("math.sqrt(F(sum((x - 2) ** 2 for x in range(5)), sum((2 * (x - 2)) ** 2 for x in range(5))))"),
  }),
  written({
    id: "ri-variance",
    concept: "stats.regression-inference",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "rg-inference",
    prompt:
      "Inputs are $x = 0, 1, 2, 3, 4$, and the errors have known standard deviation 2. What is the variance of the slope estimate $\\hat b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation: "Sxx = 4 + 1 + 0 + 1 + 4 = 10, so Var b̂ = σ²/Sxx = 4/10 = 0.4.",
    hints: ["Var b̂ = σ²/Sxx.", "Work out Sxx about x̄ = 2."],
    check: statpy("F(2 ** 2) / sum((x - avg(range(5))) ** 2 for x in range(5))"),
  }),
  written({
    id: "ri-code",
    concept: "stats.regression-inference",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rg-inference",
    prompt:
      "Define `slope_test(xs, ys)`: the slope estimate, its standard error $s/\\sqrt{S_{xx}}$ with $s^2 = \\text{SSE}/(n - 2)$, and the t statistic for a slope of 0, as a tuple of floats.",
    question: {
      kind: "code",
      fileName: "slope.py",
      starterCode: `import math


def slope_test(xs, ys):
    return 0.0, 1.0, 0.0
`,
      tests: `import math


def test_five_points():
    b, se, t = slope_test([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])
    expect_close(b, 0.6)
    expect_close(se, math.sqrt(0.08))
    expect_close(t, 0.6 / math.sqrt(0.08))


def test_another_five():
    b, se, t = slope_test([1, 2, 3, 4, 5], [1, 3, 2, 5, 4])
    expect_close(b, 0.8)
    expect_close(se, math.sqrt(0.12))
    expect_close(t, 0.8 / math.sqrt(0.12))
`,
    },
    solution: `import math


def slope_test(xs, ys):
    n = len(xs)
    mx = sum(xs) / n
    my = sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    a = my - b * mx
    sse = sum((y - a - b * x) ** 2 for x, y in zip(xs, ys))
    se = math.sqrt(sse / (n - 2)) / math.sqrt(sxx)
    return b, se, b / se
`,
    hints: ["Fit the line first, then add up the squared residuals.", "Divide SSE by n − 2, not n."],
  }),

  // The proof.
  written({
    id: "ri-slope-prove",
    concept: "stats.regression-inference",
    mode: "reasoning",
    difficulty: 1,
    slot: "rg-prove",
    ...proof(
      "In the model $Y_i = a + bx_i + \\varepsilon_i$, the $x_i$ are fixed and not all equal, and the errors are independent with mean 0 and variance $\\sigma^2$. Prove that the least-squares slope $\\hat b = \\sum_i (x_i - \\bar x)(Y_i - \\bar Y)/S_{xx}$ has $E[\\hat b] = b$ and $\\operatorname{Var}\\hat b = \\sigma^2/S_{xx}$, where $S_{xx} = \\sum_i (x_i - \\bar x)^2$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes b̂ as a fixed linear combination Σ cᵢYᵢ with cᵢ = (xᵢ − x̄)/Sxx, using Σ(xᵢ − x̄)Ȳ = 0, then takes its mean and variance.",
            concepts: ["stats.regression-inference", "prob.linearity"],
          },
          {
            criterion: "justified",
            guide:
              "Shows Σcᵢ = 0 and Σcᵢxᵢ = 1, so E[b̂] = Σcᵢ(a + bxᵢ) = b; and uses independence of the errors for Var Σ cᵢYᵢ = σ²Σcᵢ² = σ²/Sxx.",
            concepts: ["stats.regression-inference", "prob.variance"],
          },
          {
            criterion: "definitions",
            guide:
              "Treats the xᵢ as constants and only the Yᵢ (through the errors) as random, and uses Sxx > 0 when dividing.",
            concepts: ["stats.linear-regression"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes E[b̂] = b, so b̂ is unbiased, and Var b̂ = σ²/Sxx.",
            concepts: ["stats.regression-inference"],
          },
        ],
        solution: [
          "Since $\\sum_i (x_i - \\bar x) = 0$, the term in $\\bar Y$ vanishes, and $\\hat b = \\sum_i c_i Y_i$ with $c_i = (x_i - \\bar x)/S_{xx}$, constants because the $x_i$ are fixed and $S_{xx} > 0$.",
          "These weights have $\\sum_i c_i = 0$ and $\\sum_i c_i x_i = \\sum_i c_i(x_i - \\bar x) = S_{xx}/S_{xx} = 1$.",
          "By linearity, $E[\\hat b] = \\sum_i c_i(a + bx_i) = a\\sum_i c_i + b\\sum_i c_i x_i = b$, so $\\hat b$ is unbiased.",
          "The $Y_i$ are independent, each with variance $\\sigma^2$, so $\\operatorname{Var}\\hat b = \\sum_i c_i^2\\sigma^2 = \\sigma^2\\sum_i (x_i - \\bar x)^2/S_{xx}^2 = \\sigma^2/S_{xx}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Σ(xᵢ − x̄)Ȳ = 0, so b̂ = Σ cᵢYᵢ with cᵢ = (xᵢ − x̄)/Sxx, which are constants.",
              "Σcᵢ = 0 and Σcᵢxᵢ = Σ(xᵢ − x̄)xᵢ/Sxx = Sxx/Sxx = 1.",
              "So E[b̂] = Σcᵢ(a + bxᵢ) = 0 × a + 1 × b = b.",
              "The Yᵢ are independent with variance σ², so Var b̂ = σ²Σcᵢ² = σ²Sxx/Sxx² = σ²/Sxx.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the weights' sums asserted",
            answer: [
              "b̂ = Σ(xᵢ − x̄)Yᵢ/Sxx, a linear combination of the Yᵢ.",
              "Its mean is Σ(xᵢ − x̄)(a + bxᵢ)/Sxx = b.",
              "Its variance is σ²Σ(xᵢ − x̄)²/Sxx² = σ²/Sxx, since the Yᵢ are independent.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the variances not squared",
            answer: [
              "b̂ = Σ cᵢYᵢ with cᵢ = (xᵢ − x̄)/Sxx, and E[b̂] = b since Σcᵢ = 0 and Σcᵢxᵢ = 1.",
              "Var b̂ = Σ cᵢ Var Yᵢ = σ²Σcᵢ = 0.",
              "So the slope has no variance.",
            ].join("\n"),
            scores: { strategy: 2, justified: 0, definitions: 1, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the x treated as random",
            answer: [
              "b̂ = Cov(x, Y)/Var(x), and Cov(x, Y) = b Var(x) since the errors are uncorrelated with x.",
              "So E[b̂] = b, and Var b̂ = σ²/Var(x) by the same reasoning.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 1 },
            failsAt: 1,
            failure: "equivocation",
          },
        ],
        hints: [
          "Write b̂ as Σ cᵢYᵢ with weights that depend only on the x values.",
          "Work out Σcᵢ and Σcᵢxᵢ, then use linearity and independence.",
        ],
      },
    ),
  }),
];
