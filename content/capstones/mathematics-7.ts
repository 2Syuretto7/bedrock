import type { CapstoneSpec, WrittenPart } from "./types";

const DESCRIBING: WrittenPart = {
  id: "data-estimators",
  title: "Describing data and judging estimators",
  prompt:
    "(i) For numbers $x_1, \\dots, x_n$ with mean $\\bar x$ and any constant $c$, prove that $\\sum_i (x_i - c)^2 = \\sum_i (x_i - \\bar x)^2 + n(\\bar x - c)^2$, and deduce that the mean is the constant with the least sum of squared errors. Then show that the running mean $m_k = m_{k-1} + (x_k - m_{k-1})/k$, started from $m_1 = x_1$, is the mean of the first $k$ values. (ii) For the data 2, 4, 4, 5, 7, 9, 30, find the mean, the median, the quartiles (with the $q$-quantile at position $(n - 1)q$ of the sorted list, counting from 0), the interquartile range, any outliers by the $1.5 \\times \\text{IQR}$ rule, and the variance as the mean of squares minus the square of the mean. Then find the mean and the median of the data without 30. (iii) $X_1, \\dots, X_n$ are independent, each with mean $\\mu$ and variance $\\sigma^2$, and $n \\ge 2$. Prove that $\\bar X$ has standard error $\\sigma/\\sqrt n$, that $S^2 = \\frac{1}{n-1}\\sum_i (X_i - \\bar X)^2$ is unbiased for $\\sigma^2$, and, with Chebyshev's inequality, that $\\bar X$ is consistent for $\\mu$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the mean, the q-quantile at position (n − 1)q with interpolation between neighbours, the 1.5 × IQR fences, the variance of a data set as a mean squared deviation, the standard error as the standard deviation of the estimator's sampling distribution, unbiasedness as E[estimator] = target, and consistency as convergence in probability.",
        concepts: ["stats.mean", "stats.quantiles", "stats.spread", "stats.sampling-distribution", "stats.consistency"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Expands (xᵢ − x̄ + x̄ − c)² and uses Σ(xᵢ − x̄) = 0 so the cross term vanishes; proves the running mean by induction, k·mₖ = (k − 1)mₖ₋₁ + xₖ. (ii) Gets mean 61/7 ≈ 8.71, median 5, quartiles 4 and 8, IQR 4, fences −2 and 14 so 30 is an outlier, variance 1091/7 − (61/7)² = 3916/49 ≈ 79.9, and without 30 a mean of 31/6 ≈ 5.17 and a median of 4.5. (iii) Var X̄ = σ²/n by independence; E[ΣXᵢ²] − nE[X̄²] = n(σ² + μ²) − n(σ²/n + μ²) = (n − 1)σ²; Chebyshev gives P(|X̄ − μ| ≥ ε) ≤ σ²/(nε²) → 0. Score 1 for one step asserted without its reason.",
        concepts: [
          "stats.mean",
          "stats.running-mean",
          "stats.standard-error",
          "stats.bias-variance",
          "stats.consistency",
        ],
      },
      {
        criterion: "strategy",
        guide:
          "Splits each deviation about c into a deviation about the mean plus a constant; works the running mean as an induction; in (iii) writes Σ(Xᵢ − X̄)² as ΣXᵢ² − nX̄² before taking expectations, rather than assuming the deviations independent.",
        concepts: ["stats.mean", "stats.bias-variance"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the mean minimises the sum of squared errors and that the running mean is the mean; gives every number asked for in (ii) and says the one wild value moved the mean by about 3.5 and the median by only 0.5; concludes Var X̄ = σ²/n, E[S²] = σ² and that X̄ is consistent.",
        concepts: ["stats.quantiles", "stats.spread", "stats.standard-error", "stats.bias-variance"],
      },
    ],
  },
  solution: [
    "(i) $\\sum_i (x_i - c)^2 = \\sum_i \\big((x_i - \\bar x) + (\\bar x - c)\\big)^2 = \\sum_i (x_i - \\bar x)^2 + 2(\\bar x - c)\\sum_i (x_i - \\bar x) + n(\\bar x - c)^2$, and $\\sum_i (x_i - \\bar x) = n\\bar x - n\\bar x = 0$, which gives the identity.",
    "The first term does not depend on $c$ and the second is at least 0, with equality exactly when $c = \\bar x$, so the mean has the least sum of squared errors.",
    "Running mean: $m_1 = x_1$ is the mean of one value. If $m_{k-1} = \\frac{1}{k-1}\\sum_{i<k} x_i$, then $k m_k = k m_{k-1} + x_k - m_{k-1} = (k-1)m_{k-1} + x_k = \\sum_{i \\le k} x_i$, so $m_k$ is the mean of the first $k$ values, by induction.",
    "(ii) The sum is 61, so the mean is $61/7 \\approx 8.71$. Sorted, the values are 2, 4, 4, 5, 7, 9, 30, and the median, at position 3, is 5.",
    "$Q_1$ is at position $6 \\times 0.25 = 1.5$, between 4 and 4, so 4; $Q_3$ at position 4.5, between 7 and 9, so 8. The IQR is 4, the fences are $4 - 6 = -2$ and $8 + 6 = 14$, and 30 is an outlier.",
    "The mean of squares is $1091/7$, so the variance is $1091/7 - (61/7)^2 = 3916/49 \\approx 79.9$.",
    "Without 30, the mean is $31/6 \\approx 5.17$ and the median, between 4 and 5, is 4.5: the wild value moved the mean by about 3.5 and the median by 0.5.",
    "(iii) By independence $\\operatorname{Var}\\bar X = \\frac{1}{n^2}\\sum_i \\operatorname{Var}X_i = \\sigma^2/n$, so the standard error is $\\sigma/\\sqrt n$.",
    "$\\sum_i (X_i - \\bar X)^2 = \\sum_i X_i^2 - n\\bar X^2$. Since $E[X_i^2] = \\sigma^2 + \\mu^2$ and $E[\\bar X^2] = \\sigma^2/n + \\mu^2$, its expectation is $n(\\sigma^2 + \\mu^2) - (\\sigma^2 + n\\mu^2) = (n-1)\\sigma^2$, so $E[S^2] = \\sigma^2$.",
    "By Chebyshev, $P(|\\bar X - \\mu| \\ge \\varepsilon) \\le \\frac{\\sigma^2}{n\\varepsilon^2} \\to 0$ for every $\\varepsilon > 0$, so $\\bar X$ is consistent for $\\mu$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Σ(xᵢ − c)² = Σ((xᵢ − x̄) + (x̄ − c))² = Σ(xᵢ − x̄)² + 2(x̄ − c)Σ(xᵢ − x̄) + n(x̄ − c)², and Σ(xᵢ − x̄) = 0.",
        "So Σ(xᵢ − c)² ≥ Σ(xᵢ − x̄)², with equality only at c = x̄: the mean minimises the squared error.",
        "m₁ = x₁. If m_{k−1} is the mean of the first k − 1, then k·mₖ = (k − 1)m_{k−1} + xₖ is the sum of the first k, so mₖ is their mean, by induction.",
        "(ii) Mean 61/7 ≈ 8.71; median 5; Q1 = 4 (position 1.5), Q3 = 8 (position 4.5, between 7 and 9); IQR 4; fences −2 and 14, so 30 is an outlier.",
        "Variance = 1091/7 − (61/7)² = 3916/49 ≈ 79.9. Without 30: mean 31/6 ≈ 5.17, median 4.5. The mean moved by about 3.5, the median by 0.5.",
        "(iii) Var X̄ = (1/n²)·nσ² = σ²/n by independence, so SE = σ/√n.",
        "E[Σ(Xᵢ − X̄)²] = E[ΣXᵢ²] − nE[X̄²] = n(σ² + μ²) − n(σ²/n + μ²) = (n − 1)σ², so E[S²] = σ².",
        "Chebyshev: P(|X̄ − μ| ≥ ε) ≤ σ²/(nε²) → 0, so X̄ is consistent.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the induction and Chebyshev's bound asserted",
      answer: [
        "(i) Expanding with xᵢ − c = (xᵢ − x̄) + (x̄ − c), the cross term is 2(x̄ − c)Σ(xᵢ − x̄) = 0, so Σ(xᵢ − c)² = Σ(xᵢ − x̄)² + n(x̄ − c)², least at c = x̄.",
        "The running mean adds (xₖ − mₖ₋₁)/k each time, which keeps it the mean of the values so far.",
        "(ii) Mean ≈ 8.71, median 5, quartiles 4 and 8, IQR 4, fences −2 and 14, so 30 is an outlier; variance ≈ 79.9. Without 30 the mean is about 5.17 and the median 4.5.",
        "(iii) Var X̄ = σ²/n since the Xᵢ are independent. E[Σ(Xᵢ − X̄)²] = n(σ² + μ²) − n(σ²/n + μ²) = (n − 1)σ², so S² is unbiased.",
        "And X̄ is consistent, because its variance σ²/n goes to 0.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "the deviations taken as independent",
      answer: [
        "(i) Σ(xᵢ − c)² is a quadratic in c with derivative −2Σ(xᵢ − c), zero at c = x̄, so the mean minimises it.",
        "(ii) Mean 8.71, median 5, quartiles 4 and 8, 30 an outlier.",
        "(iii) Var X̄ = σ²/n. Each deviation Xᵢ − X̄ has variance σ², and they are independent, so E[Σ(Xᵢ − X̄)²] = nσ².",
        "So S² = Σ(Xᵢ − X̄)²/(n − 1) has expectation nσ²/(n − 1), and it is the plug-in variance that is unbiased.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "the median moved as far as the mean",
      answer: [
        "(i) The cross term vanishes because Σ(xᵢ − x̄) = 0, which gives the identity, and the mean minimises the squared error.",
        "By induction, k·mₖ = (k − 1)mₖ₋₁ + xₖ, so mₖ is the mean of the first k values.",
        "(ii) Mean 61/7, median 5, Q1 = 4, Q3 = 9, IQR 5, so the upper fence is 16.5 and 30 is an outlier.",
        "Without 30 the mean is 31/6 and the median is 5, so the wild value moved the median as much as the mean.",
        "(iii) Var X̄ = σ²/n; E[S²] = σ² by expanding ΣXᵢ² − nX̄²; Chebyshev gives consistency.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 0 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

const LIKELIHOOD: WrittenPart = {
  id: "likelihood-intervals",
  title: "Likelihood, information and intervals",
  prompt:
    "$X_1, \\dots, X_n$ are independent draws from the exponential distribution with rate $\\lambda > 0$, whose density is $\\lambda e^{-\\lambda x}$ for $x \\ge 0$. (i) Write down the log-likelihood $\\ell(\\lambda)$, find the maximum likelihood estimate $\\hat\\lambda$, and show that it is a maximum. (ii) Find the Fisher information $I(\\lambda)$ of one observation, and the approximate standard error of $\\hat\\lambda$ it gives. (iii) A sample of $n = 25$ waiting times has mean 0.5. Give $\\hat\\lambda$, its approximate standard error, and an approximate 95 per cent confidence interval for $\\lambda$, and say what the 95 per cent refers to. (iv) Find the maximum likelihood estimate of the mean waiting time $1/\\lambda$, and say why it needs no new maximisation.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the likelihood as the product of the densities read as a function of λ, Fisher information as −E[ℓ''] for one observation (or the variance of the score), and a 95 per cent confidence interval as a procedure that covers the fixed λ in 95 per cent of samples.",
        concepts: ["stats.likelihood", "stats.fisher-information", "stats.confidence-intervals"],
      },
      {
        criterion: "justified",
        guide:
          "ℓ(λ) = n log λ − λΣxᵢ; ℓ'(λ) = n/λ − Σxᵢ = 0 at λ̂ = 1/x̄, and ℓ''(λ) = −n/λ² < 0, so it is a maximum. For one observation ℓ'' = −1/λ², so I(λ) = 1/λ² and SE(λ̂) ≈ 1/√(nI(λ̂)) = λ̂/√n. With n = 25 and x̄ = 0.5: λ̂ = 2, SE ≈ 0.4, interval 2 ± 1.96 × 0.4 = (1.216, 2.784). Score 1 for one step asserted without its reason.",
        concepts: ["stats.mle", "stats.fisher-information", "stats.confidence-intervals"],
      },
      {
        criterion: "strategy",
        guide:
          "Maximises the log-likelihood rather than the likelihood, checks the second derivative (or the sign of ℓ' either side), and uses the invariance of maximum likelihood for 1/λ rather than maximising again.",
        concepts: ["stats.likelihood", "stats.mle"],
      },
      {
        criterion: "conclusion",
        guide:
          "States λ̂ = 1/x̄ with I(λ) = 1/λ², the numbers 2, 0.4 and (1.216, 2.784), that the 95 per cent is the long-run coverage of the procedure, not a probability about this λ, and that the estimate of the mean is x̄ = 0.5 by invariance.",
        concepts: ["stats.mle", "stats.confidence-intervals"],
      },
    ],
  },
  solution: [
    "(i) The likelihood is $L(\\lambda) = \\prod_i \\lambda e^{-\\lambda x_i} = \\lambda^n e^{-\\lambda\\sum_i x_i}$, so $\\ell(\\lambda) = n\\log\\lambda - \\lambda\\sum_i x_i$.",
    "$\\ell'(\\lambda) = n/\\lambda - \\sum_i x_i$, which is 0 at $\\hat\\lambda = n/\\sum_i x_i = 1/\\bar x$; and $\\ell''(\\lambda) = -n/\\lambda^2 < 0$ for every $\\lambda > 0$, so $\\ell$ is concave and $\\hat\\lambda$ is its maximum.",
    "(ii) For one observation $\\ell(\\lambda) = \\log\\lambda - \\lambda x$ and $\\ell''(\\lambda) = -1/\\lambda^2$, which does not depend on $x$, so $I(\\lambda) = -E[\\ell''] = 1/\\lambda^2$.",
    "The maximum likelihood estimate is approximately normal with variance $1/(nI(\\lambda))$, so its standard error is approximately $1/\\sqrt{nI(\\hat\\lambda)} = \\hat\\lambda/\\sqrt n$.",
    "(iii) $\\hat\\lambda = 1/0.5 = 2$, with standard error $2/\\sqrt{25} = 0.4$, and the Wald interval is $2 \\pm 1.96 \\times 0.4$, that is $(1.216, 2.784)$.",
    "The 95 per cent describes the procedure: over repeated samples, intervals made this way cover the fixed $\\lambda$ about 95 per cent of the time. It is not a probability that $\\lambda$ lies in this one interval.",
    "(iv) The mean waiting time is $g(\\lambda) = 1/\\lambda$, a one-to-one function, so by invariance its maximum likelihood estimate is $g(\\hat\\lambda) = \\bar x = 0.5$: the likelihood as a function of the mean is the same function relabelled, so its maximum is at the relabelled point.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) L(λ) = λⁿe^(−λΣxᵢ), so ℓ(λ) = n log λ − λΣxᵢ.",
        "ℓ'(λ) = n/λ − Σxᵢ = 0 gives λ̂ = 1/x̄, and ℓ''(λ) = −n/λ² < 0, so it is a maximum.",
        "(ii) One observation: ℓ'' = −1/λ², so I(λ) = 1/λ², and SE(λ̂) ≈ 1/√(nI(λ̂)) = λ̂/√n.",
        "(iii) λ̂ = 2, SE = 2/5 = 0.4, 95% interval 2 ± 0.784 = (1.216, 2.784).",
        "95 per cent of intervals made this way cover the true λ; it is not the chance that λ is in this one.",
        "(iv) By invariance the MLE of 1/λ is 1/λ̂ = x̄ = 0.5, as reparametrising does not move the peak of the likelihood.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the maximum not checked",
      answer: [
        "(i) ℓ(λ) = n log λ − λΣxᵢ, and ℓ'(λ) = n/λ − Σxᵢ = 0 at λ̂ = 1/x̄.",
        "(ii) I(λ) = 1/λ², from the second derivative −1/λ² of one observation's log-likelihood, so SE(λ̂) ≈ λ̂/√n.",
        "(iii) λ̂ = 2, SE 0.4, interval (1.216, 2.784): in repeated samples 95 per cent of such intervals contain λ.",
        "(iv) The MLE of the mean is 1/λ̂ = 0.5, by invariance.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the information from the wrong sign",
      answer: [
        "(i) ℓ(λ) = n log λ − λΣxᵢ, maximised at λ̂ = 1/x̄ since ℓ'' < 0.",
        "(ii) ℓ'' = −1/λ², so I(λ) = −1/λ², and the standard error is 1/√(nI), which is λ̂/√n up to sign.",
        "(iii) λ̂ = 2 and the interval is 2 ± 1.96 × 0.4.",
        "There is a 95 per cent chance that λ lies between 1.216 and 2.784.",
      ].join("\n"),
      scores: { definitions: 0, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "the mean maximised as if it were the rate",
      answer: [
        "(i) λ̂ = 1/x̄ from ℓ'(λ) = n/λ − Σxᵢ = 0, a maximum as ℓ'' = −n/λ² < 0.",
        "(ii) I(λ) = 1/λ², so SE ≈ λ̂/√n. (iii) λ̂ = 2, SE 0.4, interval (1.216, 2.784), covering λ in 95 per cent of samples.",
        "(iv) The MLE of the mean 1/λ is 1/x̄ = 2, the same as for λ, since the same data give the same estimate.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 3,
      failure: "equivocation",
    },
  ],
};

const TESTS: WrittenPart = {
  id: "tests-power-bootstrap",
  title: "Tests, power and the bootstrap",
  prompt:
    "(i) A coin is tossed 100 times to test $H_0: p = 1/2$ against $p \\ne 1/2$ at the 5 per cent level, using the normal approximation to the count $X$ of heads without a continuity correction. Find the rejection region for $X$, and the power of the test when in fact $p = 0.6$, using $\\Phi$. Say what a type I and a type II error are here, and what the power you found means for a coin that really is biased this much. (ii) Prove that a two-sided z-test at level $\\alpha$ rejects $H_0: \\mu = \\mu_0$ exactly when $\\mu_0$ lies outside the $1 - \\alpha$ confidence interval $\\bar x \\pm z_{1-\\alpha/2}\\,\\sigma/\\sqrt n$. (iii) The data are 1, 2 and 6. A bootstrap resample draws 3 values from them with replacement, each of the 27 ordered resamples equally likely. Find the mean and the variance of the resample's mean over all 27, compare the variance with the plug-in variance of the data divided by 3, and find the chance that a resample leaves out the value 6.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the test statistic's distribution under the null to set the region, a type I error as rejecting a true null and a type II error as keeping a false one, power as the chance of rejecting when the alternative holds, the 1 − α interval as written, and the bootstrap as resampling the data with replacement.",
        concepts: ["stats.hypothesis-tests", "stats.errors-power", "stats.bootstrap"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Under H₀, X ≈ N(50, 25), so it rejects when |X − 50| ≥ 1.96 × 5 = 9.8: X ≤ 40.2 or X ≥ 59.8, that is X ≤ 40 or X ≥ 60. At p = 0.6, X ≈ N(60, 24), and the power is about 1 − Φ(−0.04) + Φ(−4.04) ≈ 0.52. (ii) |x̄ − μ₀| > z σ/√n is the same inequality read both ways. (iii) The resample's mean has mean x̄ = 3 and variance (plug-in variance 14/3)/3 = 14/9, and a resample leaves out 6 with chance (2/3)³ = 8/27. Score 1 for one step asserted without its reason.",
        concepts: ["stats.hypothesis-tests", "stats.errors-power", "stats.bootstrap"],
      },
      {
        criterion: "strategy",
        guide:
          "Standardises under the null for the region and under the alternative for the power; proves (ii) by rearranging one inequality, not with an example; counts or uses linearity over the 27 resamples rather than guessing the bootstrap's spread.",
        concepts: ["stats.errors-power", "stats.bootstrap"],
      },
      {
        criterion: "conclusion",
        guide:
          "Gives the region X ≤ 40 or X ≥ 60, power about 0.52, so a coin biased to 0.6 is missed about half the time with 100 tosses; states the duality of tests and intervals; and gives 3, 14/9, its agreement with (14/3)/3, and 8/27.",
        concepts: ["stats.hypothesis-tests", "stats.errors-power", "stats.bootstrap"],
      },
    ],
  },
  solution: [
    "(i) Under $H_0$, $X$ is approximately $N(50, 25)$, with standard deviation 5. The test rejects when $|X - 50|/5 \\ge 1.96$, that is when $X \\le 40.2$ or $X \\ge 59.8$; for a whole number of heads, $X \\le 40$ or $X \\ge 60$.",
    "A type I error is declaring the coin biased when it is fair, with chance about 0.05; a type II error is calling it fair when it is biased.",
    "When $p = 0.6$, $X$ is approximately $N(60, 24)$, with standard deviation $\\sqrt{24} \\approx 4.90$. The power is $P(X \\ge 59.8) + P(X \\le 40.2) \\approx 1 - \\Phi(-0.041) + \\Phi(-4.04) \\approx 0.516 + 0.000 \\approx 0.52$.",
    "So with 100 tosses a coin that lands heads 60 per cent of the time is missed almost half the time: a type II error has chance about 0.48.",
    "(ii) The test rejects when $|\\bar x - \\mu_0| > z_{1-\\alpha/2}\\sigma/\\sqrt n$. The interval contains $\\mu_0$ exactly when $\\bar x - z_{1-\\alpha/2}\\sigma/\\sqrt n \\le \\mu_0 \\le \\bar x + z_{1-\\alpha/2}\\sigma/\\sqrt n$, that is when $|\\bar x - \\mu_0| \\le z_{1-\\alpha/2}\\sigma/\\sqrt n$. One condition is the negation of the other, so the test rejects exactly when $\\mu_0$ is outside the interval.",
    "(iii) Each draw of a resample is 1, 2 or 6 with chance 1/3, so it has mean 3 and variance $\\frac{(1-3)^2 + (2-3)^2 + (6-3)^2}{3} = 14/3$, the plug-in variance of the data.",
    "The three draws are independent, so the resample's mean has mean 3 and variance $(14/3)/3 = 14/9$, the plug-in variance divided by 3.",
    "A resample leaves out 6 when all three draws are 1 or 2, which has chance $(2/3)^3 = 8/27$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Under H₀, X ≈ N(50, 25), SD 5, so reject when |X − 50| ≥ 9.8: X ≤ 40 or X ≥ 60.",
        "Type I: calling a fair coin biased (chance 0.05). Type II: calling a biased coin fair.",
        "At p = 0.6, X ≈ N(60, 24), SD 4.90: power = P(X ≥ 59.8) + P(X ≤ 40.2) ≈ 1 − Φ(−0.04) + Φ(−4.04) ≈ 0.52.",
        "So a coin this biased is missed about half the time with 100 tosses.",
        "(ii) Rejecting means |x̄ − μ₀| > zσ/√n, and μ₀ in the interval means |x̄ − μ₀| ≤ zσ/√n, so one happens exactly when the other does not.",
        "(iii) Each draw has mean 3 and variance (4 + 1 + 9)/3 = 14/3; the draws are independent, so the resample mean has mean 3 and variance 14/9, the plug-in variance over 3.",
        "6 is left out with chance (2/3)³ = 8/27.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the bootstrap's variance asserted",
      answer: [
        "(i) Reject H₀ when |X − 50| ≥ 1.96 × 5, so when X ≤ 40 or X ≥ 60.",
        "A type I error rejects a fair coin, a type II error keeps a biased one. At p = 0.6, X ≈ N(60, 24), so the power is about P(Z ≥ −0.04) ≈ 0.52: the biased coin is missed nearly half the time.",
        "(ii) |x̄ − μ₀| > zσ/√n is the rejection rule, and its negation is exactly μ₀ ∈ x̄ ± zσ/√n.",
        "(iii) The resample mean has mean 3 and variance 14/9, which is the plug-in variance 14/3 over 3; 6 is missed with chance 8/27.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the power under the null",
      answer: [
        "(i) Reject when X ≤ 40 or X ≥ 60, since under H₀ X ≈ N(50, 25).",
        "The power is the chance of rejecting, which is 0.05 by the choice of the region.",
        "(ii) If μ₀ is outside the interval then |x̄ − μ₀| > zσ/√n, so the test rejects.",
        "(iii) The resample mean has mean 3; 6 is left out with chance 1/3.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 1, conclusion: 0 },
      failsAt: 2,
      failure: "equivocation",
    },
    {
      label: "the resamples counted without order",
      answer: [
        "(i) Region X ≤ 40 or X ≥ 60; power at p = 0.6 about 0.52, from X ≈ N(60, 24).",
        "Type I rejects a true null and type II keeps a false one.",
        "(ii) The two conditions are negations of each other, so the test rejects exactly when μ₀ is outside the interval.",
        "(iii) There are 10 resamples as multisets, such as {1, 1, 6}, and treating them as equally likely, 6 appears in 6 of them, so it is left out with chance 4/10.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
  ],
};

const COMPARING: WrittenPart = {
  id: "comparing-many-tests",
  title: "Comparing groups and testing many things",
  prompt:
    "(i) Eight users each try an old and a new design, and the differences in their times have mean 1.5 seconds and standard deviation 2 seconds. Carry out a paired t-test of no difference at the 5 per cent level, given $t_{7, 0.975} \\approx 2.365$, and say why pairing the users is better than comparing two groups of eight different users. (ii) Twenty independent tests are run at the 5 per cent level, and every null hypothesis is true. Find the chance of at least one false positive. Prove that testing each of $m$ hypotheses at level $\\alpha/m$ keeps the chance of any false positive at most $\\alpha$, whether or not the tests are independent. (iii) Five tests give p-values 0.001, 0.008, 0.012, 0.04 and 0.2. Say which the Bonferroni correction at $\\alpha = 0.05$ rejects, and which the Benjamini–Hochberg procedure at $q = 0.05$ rejects, and what each controls.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the paired t statistic d̄/(s_d/√n) with n − 1 degrees of freedom, the family-wise error rate as the chance of at least one false positive, and the false discovery rate as the expected share of rejections that are false.",
        concepts: ["stats.t-tests", "stats.multiple-comparisons"],
      },
      {
        criterion: "justified",
        guide:
          "(i) t = 1.5/(2/√8) ≈ 2.12 < 2.365, so no difference is shown at 5 per cent. (ii) 1 − 0.95²⁰ ≈ 0.64; P(∪Aᵢ) ≤ ΣP(Aᵢ) = m × α/m = α by the union bound, which needs no independence. (iii) Bonferroni's level is 0.01, so it rejects 0.001 and 0.008; BH compares the sorted p-values with 0.01, 0.02, 0.03, 0.04, 0.05, finds the largest k = 4 with p₍ₖ₎ ≤ kq/m, and rejects the first four. Score 1 for one step asserted without its reason.",
        concepts: ["stats.t-tests", "stats.multiple-comparisons"],
      },
      {
        criterion: "strategy",
        guide:
          "Works with the differences as one sample, says that pairing removes the variation between users from the comparison, uses the complement for at least one false positive, and the union bound for the proof.",
        concepts: ["stats.t-tests", "stats.multiple-comparisons"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that the paired test does not reject at 5 per cent, that the chance of a false positive among twenty is about 0.64, that Bonferroni controls the family-wise error rate and rejects two, and that BH controls the false discovery rate and rejects four.",
        concepts: ["stats.t-tests", "stats.multiple-comparisons"],
      },
    ],
  },
  solution: [
    "(i) The differences are one sample of 8, so $t = \\bar d/(s_d/\\sqrt 8) = 1.5/(2/\\sqrt 8) \\approx 2.12$ with 7 degrees of freedom. As $2.12 < 2.365$, the test does not reject: no difference is shown at the 5 per cent level.",
    "Pairing compares each user with themselves, so the large differences between users, fast and slow, drop out of the differences; two separate groups of eight would carry that variation in their standard error and need more users for the same power.",
    "(ii) Each true null escapes a false positive with chance 0.95, independently, so the chance of at least one is $1 - 0.95^{20} \\approx 0.64$.",
    "Let $A_i$ be the event that test $i$ rejects its true null, so $P(A_i) \\le \\alpha/m$. By the union bound, $P(A_1 \\cup \\dots \\cup A_m) \\le \\sum_i P(A_i) \\le m \\cdot \\alpha/m = \\alpha$. The union bound holds for any events, so no independence is needed.",
    "(iii) Bonferroni tests each at $0.05/5 = 0.01$, so it rejects 0.001 and 0.008: it controls the chance of any false positive.",
    "Benjamini–Hochberg sorts the p-values and compares the $k$th with $kq/m = 0.01k$: $0.001 \\le 0.01$, $0.008 \\le 0.02$, $0.012 \\le 0.03$, $0.04 \\le 0.04$, $0.2 > 0.05$. The largest $k$ that passes is 4, so it rejects the four smallest: it controls the expected share of false discoveries among the rejections.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) t = 1.5/(2/√8) ≈ 2.12 with 7 df, below 2.365, so no significant difference at 5 per cent.",
        "Pairing takes out the differences between users, which would otherwise swell the standard error of a two-group comparison.",
        "(ii) P(at least one) = 1 − 0.95²⁰ ≈ 0.64.",
        "With Aᵢ the false rejection of test i, P(∪Aᵢ) ≤ ΣP(Aᵢ) ≤ m·α/m = α, by the union bound, which holds for dependent events too.",
        "(iii) Bonferroni at 0.01 rejects 0.001 and 0.008, controlling the family-wise error rate.",
        "BH: thresholds 0.01, 0.02, 0.03, 0.04, 0.05; the largest k with p₍ₖ₎ ≤ 0.01k is 4, so it rejects the four smallest, controlling the false discovery rate.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "BH's rule stated loosely",
      answer: [
        "(i) The paired t is 1.5/(2/√8) ≈ 2.12 < 2.365, so it is not significant; pairing removes between-user variation.",
        "(ii) 1 − 0.95²⁰ ≈ 0.64. Union bound: P(any false rejection) ≤ m × α/m = α, with no independence needed.",
        "(iii) Bonferroni rejects 0.001 and 0.008 (family-wise error). BH rejects 0.001, 0.008, 0.012 and 0.04, because those are under their thresholds (false discovery rate).",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the groups taken as independent",
      answer: [
        "(i) Treat the old and new times as two groups of 8 and use a two-sample t-test, since each design was tried by 8 users.",
        "Without the groups' own standard deviations the test cannot be done, so nothing can be concluded.",
        "(ii) 20 × 0.05 = 1, so a false positive is certain. Bonferroni divides α by m, which is enough.",
        "(iii) Bonferroni rejects 0.001 and 0.008; BH rejects those below 0.05, the first four.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
    {
      label: "the bound proved for independent tests only",
      answer: [
        "(i) t ≈ 2.12 < 2.365: not significant at 5 per cent. Pairing removes the users' own speed from the comparison.",
        "(ii) 1 − 0.95²⁰ ≈ 0.64.",
        "With each test at α/m and the tests independent, P(no false positive) = (1 − α/m)^m ≥ 1 − α, so the chance of any false positive is at most α for every set of tests.",
        "(iii) Bonferroni rejects two; BH, with thresholds 0.01k, rejects four.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 3,
      failure: "quantifier-slip",
    },
  ],
};

const REGRESSION: WrittenPart = {
  id: "regression",
  title: "Regression and its slope",
  prompt:
    "The points are (1, 2), (2, 3), (3, 5), (4, 4) and (5, 6). (i) Fit the least-squares line $\\hat y = \\hat a + \\hat b x$, find the residuals and $R^2$. (ii) Assuming $Y_i = a + bx_i + \\varepsilon_i$ with independent normal errors of variance $\\sigma^2$, estimate $\\sigma^2$ by $s^2 = \\text{SSE}/(n - 2)$, find the standard error of $\\hat b$, test $b = 0$ at the 5 per cent level, and give a 95 per cent confidence interval for $b$, using $t_{3, 0.975} \\approx 3.182$. (iii) Prove that under this model the least-squares line is the maximum likelihood estimate of $a$ and $b$. (iv) Name two things the residuals could show that would make the test in (ii) untrustworthy, and say why a significant slope here would not show that $x$ causes $y$ if the data were only observed.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses b̂ = Sxy/Sxx and â = ȳ − b̂x̄, residuals as observed minus fitted, R² = 1 − SSE/SST, s² = SSE/(n − 2), SE(b̂) = s/√Sxx, and the t statistic with n − 2 degrees of freedom.",
        concepts: ["stats.linear-regression", "stats.regression-inference"],
      },
      {
        criterion: "justified",
        guide:
          "Gets x̄ = 3, ȳ = 4, Sxx = 10, Sxy = 9, b̂ = 0.9, â = 1.3; residuals −0.2, −0.1, 1, −0.9, 0.2; SSE = 1.9, SST = 10, R² = 0.81; s² ≈ 0.633, SE ≈ 0.252, t ≈ 3.58 > 3.182, interval 0.9 ± 0.80 ≈ (0.10, 1.70). For (iii), writes the log-likelihood as a constant minus Σ(yᵢ − a − bxᵢ)²/(2σ²), so maximising it in a and b minimises the squared residuals. Score 1 for one step asserted without its reason.",
        concepts: ["stats.linear-regression", "stats.regression-inference", "stats.mle"],
      },
      {
        criterion: "strategy",
        guide:
          "Centres the data to find Sxx and Sxy, works the inference from the residual variance rather than the variance of y, and proves (iii) from the normal density rather than asserting it.",
        concepts: ["stats.linear-regression", "stats.regression-inference"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the line ŷ = 1.3 + 0.9x with R² = 0.81, that the slope is significant at 5 per cent with interval about (0.10, 1.70); names residual checks such as a curve, a fan of growing spread, a heavy tail or an outlier, or dependence in order; and says an observed slope can come from a confounder.",
        concepts: ["stats.linear-regression", "stats.regression-inference", "stats.confounding"],
      },
    ],
  },
  solution: [
    "(i) $\\bar x = 3$ and $\\bar y = 4$. The centred values are $x - \\bar x = -2, -1, 0, 1, 2$ and $y - \\bar y = -2, -1, 1, 0, 2$, so $S_{xx} = 10$ and $S_{xy} = 4 + 1 + 0 + 0 + 4 = 9$.",
    "So $\\hat b = 9/10 = 0.9$ and $\\hat a = 4 - 0.9 \\times 3 = 1.3$. The fitted values are 2.2, 3.1, 4.0, 4.9 and 5.8, and the residuals $-0.2, -0.1, 1, -0.9, 0.2$.",
    "$\\text{SSE} = 0.04 + 0.01 + 1 + 0.81 + 0.04 = 1.9$ and $\\text{SST} = 4 + 1 + 1 + 0 + 4 = 10$, so $R^2 = 1 - 1.9/10 = 0.81$.",
    "(ii) $s^2 = 1.9/3 \\approx 0.633$, so $s \\approx 0.796$ and $\\text{SE}(\\hat b) = s/\\sqrt{10} \\approx 0.252$.",
    "$t = 0.9/0.252 \\approx 3.58$ on 3 degrees of freedom, beyond 3.182, so the test rejects $b = 0$ at the 5 per cent level. The interval is $0.9 \\pm 3.182 \\times 0.252 \\approx 0.9 \\pm 0.80$, about $(0.10, 1.70)$.",
    "(iii) The density of $y_i$ is $\\frac{1}{\\sqrt{2\\pi}\\sigma}\\exp\\big(-(y_i - a - bx_i)^2/(2\\sigma^2)\\big)$, so the log-likelihood is $-n\\log(\\sqrt{2\\pi}\\sigma) - \\frac{1}{2\\sigma^2}\\sum_i (y_i - a - bx_i)^2$.",
    "For any fixed $\\sigma$, the first term does not depend on $a$ and $b$, and the second is a negative multiple of the sum of squared residuals, so the $a$ and $b$ that maximise the likelihood are exactly those that minimise the sum of squares: the least-squares line.",
    "(iv) The test assumes a straight line and independent normal errors of constant variance. Residuals that curve with $x$, that fan out as $x$ grows, that have a heavy tail or one far point, or that follow each other in time would each undermine it.",
    "If the data were only observed, something else could drive both $x$ and $y$, a confounder, and produce the slope with no effect of $x$ at all; only randomising $x$ would rule that out.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) x̄ = 3, ȳ = 4, Sxx = 10, Sxy = 9, so b̂ = 0.9 and â = 1.3.",
        "Fitted 2.2, 3.1, 4.0, 4.9, 5.8; residuals −0.2, −0.1, 1, −0.9, 0.2; SSE = 1.9, SST = 10, R² = 0.81.",
        "(ii) s² = 1.9/3 ≈ 0.633, SE(b̂) = 0.796/√10 ≈ 0.252, t ≈ 3.58 > 3.182, so the slope is significant; 95% interval 0.9 ± 0.80 = (0.10, 1.70).",
        "(iii) log L = −n log(√(2π)σ) − Σ(yᵢ − a − bxᵢ)²/(2σ²); for fixed σ, maximising over a and b means minimising Σ(yᵢ − a − bxᵢ)², so the MLE is the least-squares line.",
        "(iv) A curved pattern in the residuals, or a spread that grows with x, would break the model's assumptions.",
        "Observed data could have a confounder driving both x and y, so a slope shows association, not cause.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the likelihood step asserted",
      answer: [
        "(i) b̂ = Sxy/Sxx = 9/10 = 0.9, â = 4 − 2.7 = 1.3; residuals −0.2, −0.1, 1, −0.9, 0.2; R² = 1 − 1.9/10 = 0.81.",
        "(ii) s ≈ 0.796, SE ≈ 0.252, t ≈ 3.58 beyond 3.182: reject b = 0. Interval about (0.10, 1.70).",
        "(iii) With normal errors the likelihood is largest when the squared errors are smallest, so it is least squares.",
        "(iv) Check the residuals for a curve and for a fan shape. An observed slope can come from a confounder.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the spread of y used for the slope",
      answer: [
        "(i) b̂ = 0.9 and â = 1.3, with R² = 0.81.",
        "(ii) The standard deviation of y is √(10/4) ≈ 1.58, so SE(b̂) = 1.58/√10 ≈ 0.5 and t ≈ 1.8 < 3.182: not significant.",
        "(iii) Least squares minimises the errors, and so does maximum likelihood.",
        "(iv) The residuals should be checked for outliers.",
      ].join("\n"),
      scores: { definitions: 0, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "significance read as cause",
      answer: [
        "(i) ŷ = 1.3 + 0.9x, residuals −0.2, −0.1, 1, −0.9, 0.2, R² = 0.81.",
        "(ii) s² ≈ 0.633, SE ≈ 0.252, t ≈ 3.58, significant; interval (0.10, 1.70).",
        "(iii) The log-likelihood is a constant minus Σ(yᵢ − a − bxᵢ)²/(2σ²), so maximising it minimises the squared residuals.",
        "(iv) The slope is significant, so x does cause y: chance has been ruled out, and so the association must be causal.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 0 },
      failsAt: 4,
      failure: "non-sequitur",
    },
  ],
};

const BAYES: WrittenPart = {
  id: "bayes-experiments",
  title: "Bayesian updating, experiments and confounding",
  prompt:
    "(i) A coin's chance of heads $p$ has prior Beta(2, 2). Prove that after $k$ heads in $n$ tosses the posterior is Beta$(2 + k, 2 + n - k)$. With 7 heads in 10 tosses, give the posterior mean, the MAP estimate and the maximum likelihood estimate, and say why the posterior mean lies between the prior mean and the proportion of heads. (ii) An A/B test sends 2500 users to each version: 200 buy on version A and 250 on version B. Test for a difference at the 5 per cent level with the unpooled standard error, and find how many users per group a test needs to find a rise from 8 to 9 per cent with 80 per cent power at the 5 per cent level, using $z$ values 1.96 and 0.842. (iii) Treatment X saves 180 of 200 mild cases and 120 of 300 severe ones; treatment Y saves 340 of 400 mild cases and 30 of 100 severe ones. Find each treatment's overall rate and its rate standardised to all 1000 patients' mix of mild and severe cases, say which treatment the data favour and why the overall rates mislead, and say what assignment of patients would have made the overall rates trustworthy.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses posterior ∝ likelihood × prior, the Beta density p^(a−1)(1 − p)^(b−1)/B(a, b), the posterior mean, the MAP estimate as the posterior mode, the unpooled standard error for a difference in rates, and standardising as averaging within-group rates with the same population weights for both treatments.",
        concepts: ["stats.priors-posteriors", "stats.conjugacy", "stats.experiments", "stats.confounding"],
      },
      {
        criterion: "justified",
        guide:
          "(i) p^k(1 − p)^(n−k) × p(1 − p) = p^(k+1)(1 − p)^(n−k+1), the Beta(2 + k, 2 + n − k) kernel, and both integrate to 1; Beta(9, 5) has mean 9/14 ≈ 0.643 and mode 8/12 = 2/3, against 0.7. (ii) Rates 0.08 and 0.10, SE ≈ 0.00809, z ≈ 2.47 > 1.96, significant (p ≈ 0.013); n = 7.851 × (0.0736 + 0.0819)/0.0001 ≈ 12,209 per group. (iii) X 300/500 = 60%, Y 370/500 = 74% overall; with weights 0.6 mild and 0.4 severe, X 0.7 and Y 0.63. Score 1 for one step asserted without its reason.",
        concepts: ["stats.conjugacy", "stats.experiments", "stats.confounding"],
      },
      {
        criterion: "strategy",
        guide:
          "Works with the posterior up to its constant; writes the posterior mean as a weighted average of the prior mean and k/n; standardises with weights from the whole population, the same for both treatments; and names random assignment as what balances severity, seen and unseen.",
        concepts: ["stats.priors-posteriors", "stats.conjugacy", "stats.confounding"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the posterior, the three estimates and the weighted-average reason; that B's rise is significant and about 12,209 users per group are needed; that X is better within each severity and standardised, Y only overall, because Y saw far more mild cases; and that random assignment would have balanced the mix.",
        concepts: ["stats.priors-posteriors", "stats.experiments", "stats.confounding"],
      },
    ],
  },
  solution: [
    "(i) The likelihood of $k$ heads in $n$ tosses is $\\binom nk p^k(1-p)^{n-k}$ and the prior density is proportional to $p(1-p)$, so the posterior density is proportional to $p^{k+1}(1-p)^{n-k+1}$, dropping every factor free of $p$.",
    "That is the Beta$(2 + k, 2 + n - k)$ density up to its constant, and both integrate to 1 over $[0, 1]$, so they are equal.",
    "With 7 heads in 10 the posterior is Beta(9, 5): its mean is $9/14 \\approx 0.643$, its mode, the MAP estimate, is $8/12 = 2/3$, and the maximum likelihood estimate is $0.7$.",
    "The posterior mean is $\\frac{2 + k}{4 + n} = \\frac{4}{14}\\cdot\\frac12 + \\frac{10}{14}\\cdot\\frac{7}{10}$, a weighted average of the prior mean 1/2 and the proportion 0.7, with weights 4/14 and 10/14: the prior counts as 4 tosses.",
    "(ii) The rates are 0.08 and 0.10. The standard error of the difference is $\\sqrt{0.08 \\times 0.92/2500 + 0.1 \\times 0.9/2500} \\approx 0.00809$, so $z \\approx 0.02/0.00809 \\approx 2.47 > 1.96$: the rise is significant at 5 per cent, with two-sided p-value about 0.013.",
    "For a rise from 0.08 to 0.09, $n = (1.96 + 0.842)^2(0.08 \\times 0.92 + 0.09 \\times 0.91)/0.01^2 \\approx 7.851 \\times 0.1555/0.0001 \\approx 12{,}209$ users per group.",
    "(iii) Overall, X saves $300/500 = 60$ per cent and Y $370/500 = 74$ per cent. Within groups, X saves 90 per cent of mild and 40 per cent of severe cases, Y 85 and 30 per cent.",
    "All 1000 patients are 600 mild and 400 severe, so standardised X saves $0.6 \\times 0.9 + 0.4 \\times 0.4 = 0.70$ and Y $0.6 \\times 0.85 + 0.4 \\times 0.3 = 0.63$.",
    "X is better within each severity and after standardising; Y looks better overall only because 80 per cent of its patients were mild against 40 per cent of X's. Severity is a confounder: it affected which treatment patients got and whether they survived.",
    "Assigning patients to X or Y at random would have balanced severity, and every other cause, between the two groups in expectation, so that the overall rates would compare like with like.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Posterior ∝ p^k(1 − p)^(n−k) · p(1 − p) = p^(k+1)(1 − p)^(n−k+1), the Beta(2 + k, 2 + n − k) kernel; both densities integrate to 1, so they are equal.",
        "7 of 10: Beta(9, 5), mean 9/14 ≈ 0.643, MAP 8/12 = 2/3, MLE 0.7.",
        "The mean (2 + k)/(4 + n) = (4/14)(1/2) + (10/14)(0.7) weights the prior mean and k/n, the prior counting as 4 tosses.",
        "(ii) SE = √(0.08·0.92/2500 + 0.1·0.9/2500) ≈ 0.00809, z ≈ 2.47 > 1.96: significant. n = 7.851 × 0.1555/0.0001 ≈ 12,209 per group.",
        "(iii) Overall X 60%, Y 74%. Within: X 90% and 40%, Y 85% and 30%. Standardised to 60% mild: X 0.70, Y 0.63.",
        "X is better in each group; Y only looks better because most of its patients were mild. Severity confounds the comparison, and random assignment would have balanced it.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the weighted average not shown",
      answer: [
        "(i) Prior × likelihood ∝ p^(k+1)(1 − p)^(n−k+1), which is Beta(2 + k, 2 + n − k). With 7 of 10, Beta(9, 5): mean 9/14, MAP 2/3, MLE 0.7. The mean is pulled from 0.7 towards the prior's 1/2.",
        "(ii) z ≈ 2.47, so B is significantly better. About 12,200 users per group are needed for 8 to 9 per cent.",
        "(iii) Overall 60% for X and 74% for Y, but standardised to the 60/40 mix X saves 70% and Y 63%. Severity is a confounder; randomising patients would have removed it.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the overall rates trusted",
      answer: [
        "(i) The posterior is Beta(9, 5), with mean 9/14.",
        "(ii) z ≈ 2.47, significant.",
        "(iii) Y saves 74% overall against X's 60%, so Y is the better treatment.",
        "The within-group rates are smaller samples and so less reliable than the overall ones.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 0 },
      failsAt: 3,
      failure: "non-sequitur",
    },
    {
      label: "the prior's weight on the wrong side",
      answer: [
        "(i) Posterior ∝ p^(k+1)(1 − p)^(n−k+1), Beta(2 + k, 2 + n − k); 7 of 10 gives Beta(9, 5).",
        "Its mean 9/14 is above 0.7, since the prior adds two heads.",
        "(ii) z ≈ 2.47 > 1.96, significant; about 12,209 per group for 8 to 9 per cent.",
        "(iii) Standardised, X 0.70 and Y 0.63, so X is better; severity confounds the overall rates, and random assignment would fix it.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
  ],
};

/**
 * Mini-capstone for Statistics: six parts that gather the module's
 * twenty-three ideas, from describing data and judging estimators to
 * Bayesian updating, experiments and confounding.
 */
export const mathematics7: CapstoneSpec = {
  id: "mathematics-7",
  kind: "mini",
  title: "Statistics, from data to decisions",
  module: "mathematics-7",
  closes: [
    "stats.mean",
    "stats.running-mean",
    "stats.quantiles",
    "stats.spread",
    "stats.sampling-distribution",
    "stats.standard-error",
    "stats.bias-variance",
    "stats.consistency",
    "stats.likelihood",
    "stats.mle",
    "stats.fisher-information",
    "stats.confidence-intervals",
    "stats.bootstrap",
    "stats.hypothesis-tests",
    "stats.errors-power",
    "stats.t-tests",
    "stats.multiple-comparisons",
    "stats.linear-regression",
    "stats.regression-inference",
    "stats.priors-posteriors",
    "stats.conjugacy",
    "stats.experiments",
    "stats.confounding",
  ],
  minutes: 150,
  dek: "The mean as least squares and a summary that one wild value cannot fool, an unbiased variance, an exponential rate by maximum likelihood with its interval, a coin's test and its power, a paired test and twenty tests at once, a regression and its slope, and a Beta posterior, an A/B test and a confounded comparison.",
  brief: [
    "This mini-capstone closes the Statistics module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: summarise data, judge an estimator, fit a model by maximum likelihood, build intervals and tests and work out their power, compare groups and correct for many tests, fit and test a regression, update a prior, plan and read an experiment, and see through a confounder.",
    "There are six parts:",
    [
      "1. **Describing data and judging estimators.** The mean as least squares and the running mean, a data set's summaries with an outlier, and the sample mean and variance as estimators.",
      "2. **Likelihood, information and intervals.** An exponential rate by maximum likelihood, its Fisher information and standard error, a Wald interval, and invariance.",
      "3. **Tests, power and the bootstrap.** A coin's test and its power, tests and intervals as one idea, and a bootstrap counted out in full.",
      "4. **Comparing groups and testing many things.** A paired t-test, the union bound behind Bonferroni, and Bonferroni set beside Benjamini–Hochberg.",
      "5. **Regression and its slope.** A fitted line, its residuals and R², a test and interval for the slope, least squares as maximum likelihood, and what a slope cannot show.",
      "6. **Bayesian updating, experiments and confounding.** A Beta posterior, an A/B test and its sample size, and Simpson's paradox in two hospitals' data.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [DESCRIBING, LIKELIHOOD, TESTS, COMPARING, REGRESSION, BAYES],
};
