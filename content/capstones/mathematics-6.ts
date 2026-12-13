import type { CapstoneSpec, WrittenPart } from "./types";

const FOUNDATIONS: WrittenPart = {
  id: "axioms-expectation",
  title: "Axioms, indicators and expectation",
  prompt:
    "(i) From the axioms of probability alone, prove that $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$ for any events $A$ and $B$, and deduce the union bound $P(A \\cup B) \\le P(A) + P(B)$. (ii) $n$ letters are put at random into $n$ addressed envelopes, one to each, every arrangement equally likely. Using indicators and linearity of expectation, find the expected number of letters in the right envelope, and say why it does not matter that the indicators are dependent. (iii) $X \\sim \\text{Geometric}(p)$, with $0 < p \\le 1$, counts the trials up to and including the first success. Find $P(X > k)$ for $k = 0, 1, 2, \\dots$, and use $E[X] = \\sum_{k \\ge 0} P(X > k)$ to show that $E[X] = 1/p$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the axioms as stated: P(E) ≥ 0, P(Ω) = 1, and additivity for disjoint events; an indicator I as 1 on its event and 0 off it, with E[I] = P(event); and the geometric law as the number of independent trials, each a success with chance p, up to the first success.",
        concepts: ["prob.axioms", "prob.random-variables", "prob.discrete-families"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Splits A ∪ B into the disjoint A and B \\ A, and B into the disjoint B \\ A and A ∩ B, applies additivity to each and subtracts; the union bound follows as P(A ∩ B) ≥ 0. (ii) P(letter k is in its envelope) = (n − 1)!/n! = 1/n, so the expected number is n × 1/n = 1. (iii) X > k exactly when the first k trials fail, which by independence has chance (1 − p)^k, and the geometric series gives Σ(1 − p)^k = 1/p. Score 1 for one step asserted without its reason.",
        concepts: ["prob.consequences", "prob.linearity", "prob.expectation"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) works from disjoint pieces rather than quoting inclusion–exclusion, which is what is to be proved. (ii) writes the count as a sum of indicators and uses linearity, which holds whether or not they are independent, rather than finding the law of the count. (iii) uses the tail sum rather than summing k p(1 − p)^(k − 1) term by term, though that route, done correctly, also earns full marks.",
        concepts: ["prob.linearity", "prob.consequences"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the formula and the union bound; that the expected number of letters in the right envelope is 1, whatever n is; and that P(X > k) = (1 − p)^k and E[X] = 1/p.",
        concepts: ["prob.consequences", "prob.expectation", "prob.discrete-families"],
      },
    ],
  },
  solution: [
    "(i) $A \\cup B$ is the union of the disjoint events $A$ and $B \\setminus A$, so by additivity $P(A \\cup B) = P(A) + P(B \\setminus A)$.",
    "$B$ is the union of the disjoint events $B \\setminus A$ and $A \\cap B$, so $P(B) = P(B \\setminus A) + P(A \\cap B)$, that is $P(B \\setminus A) = P(B) - P(A \\cap B)$.",
    "Substituting, $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. As $P(A \\cap B) \\ge 0$ by the first axiom, $P(A \\cup B) \\le P(A) + P(B)$.",
    "(ii) Let $I_k = 1$ if letter $k$ is in its own envelope and 0 otherwise. Of the $n!$ equally likely arrangements, $(n - 1)!$ put letter $k$ in its envelope, so $E[I_k] = P(I_k = 1) = 1/n$.",
    "The number of letters in the right envelope is $N = I_1 + \\dots + I_n$, so by linearity $E[N] = n \\cdot \\frac1n = 1$.",
    "Linearity of expectation holds for any random variables, dependent or not: $E[X + Y] = E[X] + E[Y]$ follows from the definition of expectation as a sum over outcomes, with no independence used. So the dependence of the $I_k$ does not matter.",
    "(iii) $X > k$ exactly when the first $k$ trials are all failures. The trials are independent, so $P(X > k) = (1 - p)^k$ for $k = 0, 1, 2, \\dots$.",
    "So $E[X] = \\sum_{k \\ge 0} (1 - p)^k$, a geometric series with ratio $1 - p$ in $[0, 1)$, whose sum is $\\frac{1}{1 - (1 - p)} = \\frac1p$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) A ∪ B is the disjoint union of A and B \\ A, so P(A ∪ B) = P(A) + P(B \\ A). B is the disjoint union of B \\ A and A ∩ B, so P(B \\ A) = P(B) − P(A ∩ B).",
        "So P(A ∪ B) = P(A) + P(B) − P(A ∩ B), and since P(A ∩ B) ≥ 0, P(A ∪ B) ≤ P(A) + P(B).",
        "(ii) Let I_k indicate that letter k is in its envelope. (n − 1)! of the n! arrangements do that, so E[I_k] = 1/n.",
        "N = ΣI_k, so E[N] = n × 1/n = 1. Linearity needs no independence, so the dependence does not matter.",
        "(iii) X > k means the first k trials fail, which has chance (1 − p)^k by independence.",
        "E[X] = Σ_{k ≥ 0} (1 − p)^k = 1/(1 − (1 − p)) = 1/p.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the union bound left out",
      answer: [
        "(i) Write A ∪ B = A ∪ (B \\ A) and B = (B \\ A) ∪ (A ∩ B), both disjoint. Additivity gives P(A ∪ B) = P(A) + P(B \\ A) and P(B) = P(B \\ A) + P(A ∩ B); subtracting, P(A ∪ B) = P(A) + P(B) − P(A ∩ B).",
        "(ii) Each letter is in its envelope with chance 1/n, as its envelope is one of n equally likely. With indicators, the expected number is n × 1/n = 1, by linearity, which holds for dependent variables too.",
        "(iii) P(X > k) = (1 − p)^k, since the first k trials must fail, so E[X] = Σ(1 − p)^k = 1/p.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "inclusion–exclusion quoted",
      answer: [
        "(i) By inclusion–exclusion, P(A ∪ B) = P(A) + P(B) − P(A ∩ B), and so P(A ∪ B) ≤ P(A) + P(B).",
        "(ii) With indicators I_k, E[I_k] = 1/n, and by linearity the expected number is 1.",
        "(iii) P(X > k) = (1 − p)^k, so E[X] = Σ(1 − p)^k = 1/p.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 1,
      failure: "circular-step",
    },
    {
      label: "linearity said to need independence",
      answer: [
        "(i) A ∪ B splits into the disjoint A and B \\ A, and B into B \\ A and A ∩ B; additivity and subtraction give P(A ∪ B) = P(A) + P(B) − P(A ∩ B) ≤ P(A) + P(B).",
        "(ii) Each indicator has expectation 1/n. But the indicators are dependent, so their expectations cannot be added.",
        "Instead, for large n the number of matches is about Poisson(1), so its expectation is about 1.",
        "(iii) P(X > k) = (1 − p)^k, so E[X] = 1/p by the geometric series.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
  ],
};

const MOMENTS: WrittenPart = {
  id: "covariance-conditioning",
  title: "Covariance, joint densities and conditioning",
  prompt:
    "(i) Prove that $\\operatorname{Var}(X + Y) = \\operatorname{Var} X + \\operatorname{Var} Y + 2\\operatorname{Cov}(X, Y)$, and that independent $X$ and $Y$ have $\\operatorname{Cov}(X, Y) = 0$. Give an example of dependent $X$ and $Y$ with covariance 0. (ii) $(X, Y)$ has joint density $f(x, y) = x + y$ on the unit square $[0, 1]^2$. Find the marginal density of $X$, $E[X]$ and $\\operatorname{Cov}(X, Y)$, and decide whether $X$ and $Y$ are independent. (iii) A fair die is thrown, showing $N$, and then $N$ fair coins are tossed; $H$ is the number of heads. Use the laws of total expectation and total variance to find $E[H]$ and $\\operatorname{Var} H$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses Var X = E[(X − μ_X)²], Cov(X, Y) = E[(X − μ_X)(Y − μ_Y)] = E[XY] − E[X]E[Y]; the marginal density by integrating out the other variable; independence as the joint density factorising; and E[H | N] and Var(H | N) as functions of N.",
        concepts: ["prob.variance", "prob.covariance", "prob.joint", "prob.densities"],
      },
      {
        criterion: "justified",
        guide:
          "(i) Expands the square of (X − μ_X) + (Y − μ_Y) and uses linearity; independence gives E[XY] = E[X]E[Y]. A valid example, such as X uniform on {−1, 0, 1} and Y = X², with Cov = E[X³] − E[X]E[X²] = 0. (ii) f_X(x) = x + 1/2, E[X] = 7/12, E[XY] = 1/3, so Cov = 1/3 − 49/144 = −1/144; not independent, as f(0, 0) = 0 ≠ f_X(0)f_Y(0) = 1/4 (or as the covariance is not 0). (iii) Given N, H ~ Binomial(N, 1/2), so E[H | N] = N/2 and Var(H | N) = N/4; E[H] = E[N]/2 = 7/4 and Var H = E[N]/4 + Var(N)/4 = 7/8 + 35/48 = 77/48. Score 1 for one step asserted without its working, or one slip in the arithmetic.",
        concepts: ["prob.covariance", "prob.conditional-distributions", "prob.total-expectation"],
      },
      {
        criterion: "strategy",
        guide:
          "(iii) conditions on N and uses both laws, E[H] = E[E[H | N]] and Var H = E[Var(H | N)] + Var(E[H | N]), rather than working out the law of H. (ii) tests independence by factorising the density or by the covariance, never by covariance 0 alone being taken to prove independence.",
        concepts: ["prob.conditional-expectation", "prob.total-expectation", "prob.conditional-distributions"],
      },
      {
        criterion: "conclusion",
        guide:
          "States the variance identity, zero covariance under independence and an example; f_X(x) = x + 1/2, E[X] = 7/12, Cov(X, Y) = −1/144 and that X and Y are dependent; and E[H] = 7/4, Var H = 77/48.",
        concepts: ["prob.covariance", "prob.total-expectation", "prob.continuous-families"],
      },
    ],
  },
  solution: [
    "(i) With $\\mu_X = E[X]$ and $\\mu_Y = E[Y]$, $\\operatorname{Var}(X + Y) = E\\big[((X - \\mu_X) + (Y - \\mu_Y))^2\\big]$. Expanding and using linearity, this is $\\operatorname{Var} X + \\operatorname{Var} Y + 2E[(X - \\mu_X)(Y - \\mu_Y)] = \\operatorname{Var} X + \\operatorname{Var} Y + 2\\operatorname{Cov}(X, Y)$.",
    "If $X$ and $Y$ are independent, $E[XY] = E[X]E[Y]$, so $\\operatorname{Cov}(X, Y) = E[XY] - E[X]E[Y] = 0$.",
    "Let $X$ be uniform on $\\{-1, 0, 1\\}$ and $Y = X^2$. Then $\\operatorname{Cov}(X, Y) = E[X^3] - E[X]E[X^2] = 0 - 0 = 0$, but $Y$ is a function of $X$: $P(Y = 0 \\mid X = 0) = 1 \\ne P(Y = 0) = \\frac13$.",
    "(ii) $f_X(x) = \\int_0^1 (x + y)\\,dy = x + \\frac12$ for $0 \\le x \\le 1$, and by symmetry $f_Y(y) = y + \\frac12$.",
    "$E[X] = \\int_0^1 x(x + \\frac12)\\,dx = \\frac13 + \\frac14 = \\frac{7}{12}$, and $E[Y] = \\frac{7}{12}$ too.",
    "$E[XY] = \\int_0^1\\!\\int_0^1 xy(x + y)\\,dy\\,dx = \\int_0^1\\!\\int_0^1 (x^2 y + x y^2)\\,dy\\,dx = \\frac16 + \\frac16 = \\frac13$, so $\\operatorname{Cov}(X, Y) = \\frac13 - \\frac{49}{144} = -\\frac{1}{144}$.",
    "The covariance is not 0, so $X$ and $Y$ are not independent; directly, $f(0, 0) = 0$ while $f_X(0) f_Y(0) = \\frac14$.",
    "(iii) Given $N$, $H$ is Binomial$(N, \\frac12)$, so $E[H \\mid N] = N/2$ and $\\operatorname{Var}(H \\mid N) = N/4$.",
    "By total expectation, $E[H] = E[N]/2 = \\frac{7}{2} \\cdot \\frac12 = \\frac74$.",
    "By total variance, $\\operatorname{Var} H = E[\\operatorname{Var}(H \\mid N)] + \\operatorname{Var}(E[H \\mid N]) = \\frac{E[N]}{4} + \\frac{\\operatorname{Var} N}{4} = \\frac78 + \\frac{35}{48} = \\frac{77}{48}$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Var(X + Y) = E[((X − μ_X) + (Y − μ_Y))²] = Var X + Var Y + 2E[(X − μ_X)(Y − μ_Y)] = Var X + Var Y + 2Cov(X, Y).",
        "Independence gives E[XY] = E[X]E[Y], so Cov = 0. Example: X uniform on {−1, 0, 1}, Y = X²: Cov = E[X³] − E[X]E[X²] = 0, yet Y is determined by X.",
        "(ii) f_X(x) = ∫₀¹ (x + y) dy = x + 1/2. E[X] = ∫₀¹ x(x + 1/2) dx = 7/12, and E[Y] = 7/12.",
        "E[XY] = ∬ (x²y + xy²) = 1/6 + 1/6 = 1/3, so Cov = 1/3 − 49/144 = −1/144 ≠ 0: X and Y are dependent.",
        "(iii) Given N, H ~ Bin(N, 1/2): E[H | N] = N/2, Var(H | N) = N/4.",
        "E[H] = E[N]/2 = 7/4, and Var H = E[N/4] + Var(N/2) = 7/8 + (35/12)/4 = 77/48.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "no example given",
      answer: [
        "(i) Expanding E[((X − μ_X) + (Y − μ_Y))²] gives Var X + Var Y + 2Cov(X, Y). If X and Y are independent, E[XY] = E[X]E[Y], so Cov(X, Y) = 0.",
        "(ii) f_X(x) = x + 1/2 on [0, 1], E[X] = 1/3 + 1/4 = 7/12, E[XY] = 1/3, and Cov(X, Y) = 1/3 − (7/12)² = −1/144. Since f(0, 0) = 0 but f_X(0)f_Y(0) = 1/4, they are not independent.",
        "(iii) E[H | N] = N/2 and Var(H | N) = N/4, so E[H] = 3.5/2 = 7/4 and Var H = E[N]/4 + Var(N)/4 = 7/8 + 35/48 = 77/48.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "half of the total variance",
      answer: [
        "(i) Var(X + Y) = Var X + Var Y + 2Cov(X, Y) by expanding the square, and independence makes E[XY] = E[X]E[Y], so Cov = 0. X uniform on {−1, 0, 1} with Y = X² has Cov 0 but is dependent.",
        "(ii) f_X(x) = x + 1/2, E[X] = 7/12, Cov(X, Y) = 1/3 − 49/144 = −1/144, so they are dependent.",
        "(iii) E[H | N] = N/2, so E[H] = 7/4.",
        "Var(H | N) = N/4, so Var H = E[Var(H | N)] = E[N]/4 = 7/8.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 1, conclusion: 1 },
      failsAt: 4,
      failure: "unjustified-step",
    },
    {
      label: "dependence read from the wrong example",
      answer: [
        "(i) Var(X + Y) = Var X + Var Y + 2Cov(X, Y), by expanding. Independent variables have E[XY] = E[X]E[Y], so Cov = 0.",
        "For an example, take Y = −X: they are dependent, and Cov(X, Y) = 0 because the two cancel.",
        "(ii) f_X(x) = x + 1/2, E[X] = 7/12, Cov = −1/144, so not independent.",
        "(iii) E[H] = 7/4 and Var H = 7/8 + 35/48 = 77/48 by the laws of total expectation and variance.",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
  ],
};

const TRANSFORMS: WrittenPart = {
  id: "transformations-mgf",
  title: "Transformations, convolution and generating functions",
  prompt:
    "(i) $U$ is uniform on $(0, 1)$ and $\\lambda > 0$. Find the density of $X = -\\ln(U)/\\lambda$, and say how this turns uniform draws into exponential ones. (ii) $X$ and $Y$ are independent Exponential$(\\lambda)$. Find the density of $X + Y$ by convolution. (iii) Find the moment generating function of Exponential$(\\lambda)$, saying for which $t$ it exists, and use it to confirm the answer to (ii). Then use moment generating functions to prove that the sum of independent Poisson$(\\alpha)$ and Poisson$(\\beta)$ variables is Poisson$(\\alpha + \\beta)$.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Finds a density through the CDF of the new variable; writes the convolution f_{X+Y}(s) = ∫ f_X(x) f_Y(s − x) dx; and the MGF as M(t) = E[e^(tX)].",
        concepts: ["prob.transformations", "prob.sums", "prob.mgf"],
      },
      {
        criterion: "justified",
        guide:
          "(i) P(X ≤ x) = P(U ≥ e^(−λx)) = 1 − e^(−λx) for x ≥ 0, so f_X(x) = λe^(−λx). (ii) The integrand is non-zero only for 0 ≤ x ≤ s, giving λ²s e^(−λs) for s ≥ 0. (iii) M(t) = λ/(λ − t) for t < λ, the integral diverging otherwise; independence makes the MGF of a sum the product, (λ/(λ − t))², which is also the MGF of the density in (ii); the Poisson MGF is e^(α(e^t − 1)); and an MGF finite near 0 fixes the law, so the sums are identified. Score 1 for one step asserted without its reason.",
        concepts: ["prob.transformations", "prob.sums", "prob.mgf", "prob.discrete-families"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) works through the CDF, minding that −ln is decreasing, rather than putting e^(−λx) into the uniform density without the derivative. (iii) identifies each sum's law by its MGF and the uniqueness of MGFs, not by its mean and variance alone.",
        concepts: ["prob.transformations", "prob.mgf"],
      },
      {
        criterion: "conclusion",
        guide:
          "States that X is Exponential(λ), so −ln(U)/λ draws exponentials; that X + Y has density λ²s e^(−λs) on s ≥ 0; that M(t) = λ/(λ − t) for t < λ; and that the Poisson sum is Poisson(α + β).",
        concepts: ["prob.sums", "prob.mgf", "prob.continuous-families"],
      },
    ],
  },
  solution: [
    "(i) For $x \\ge 0$, $P(X \\le x) = P(-\\ln U \\le \\lambda x) = P(U \\ge e^{-\\lambda x}) = 1 - e^{-\\lambda x}$, since $-\\ln$ is decreasing and $U$ is uniform. For $x < 0$ it is 0.",
    "Differentiating, $f_X(x) = \\lambda e^{-\\lambda x}$ for $x \\ge 0$: $X$ is Exponential$(\\lambda)$. So each uniform draw $u$ gives an exponential draw $-\\ln(u)/\\lambda$, the inverse of the CDF applied to $1 - u$.",
    "(ii) $f_{X+Y}(s) = \\int f_X(x) f_Y(s - x)\\,dx$. Both densities vanish below 0, so only $0 \\le x \\le s$ counts, and for $s \\ge 0$, $f_{X+Y}(s) = \\int_0^s \\lambda e^{-\\lambda x}\\, \\lambda e^{-\\lambda (s - x)}\\,dx = \\lambda^2 e^{-\\lambda s} \\int_0^s dx = \\lambda^2 s\\, e^{-\\lambda s}$.",
    "(iii) $M(t) = \\int_0^\\infty e^{tx} \\lambda e^{-\\lambda x}\\,dx = \\lambda \\int_0^\\infty e^{-(\\lambda - t)x}\\,dx = \\frac{\\lambda}{\\lambda - t}$ for $t < \\lambda$; for $t \\ge \\lambda$ the integral diverges.",
    "By independence, $M_{X+Y}(t) = M_X(t) M_Y(t) = \\big(\\frac{\\lambda}{\\lambda - t}\\big)^2$. The density in (ii) has $\\int_0^\\infty e^{ts} \\lambda^2 s e^{-\\lambda s}\\,ds = \\frac{\\lambda^2}{(\\lambda - t)^2}$, the same, as it must.",
    "For $X \\sim$ Poisson$(\\alpha)$, $M(t) = \\sum_k e^{tk} e^{-\\alpha} \\frac{\\alpha^k}{k!} = e^{-\\alpha} e^{\\alpha e^t} = e^{\\alpha(e^t - 1)}$, for every $t$.",
    "For independent Poisson$(\\alpha)$ and Poisson$(\\beta)$, the MGF of the sum is $e^{\\alpha(e^t - 1)} e^{\\beta(e^t - 1)} = e^{(\\alpha + \\beta)(e^t - 1)}$, the MGF of Poisson$(\\alpha + \\beta)$. An MGF finite on an interval around 0 determines the law, so the sum is Poisson$(\\alpha + \\beta)$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) For x ≥ 0, P(X ≤ x) = P(U ≥ e^(−λx)) = 1 − e^(−λx), so f_X(x) = λe^(−λx): X is Exponential(λ), and −ln(u)/λ turns a uniform draw into an exponential one.",
        "(ii) f_{X+Y}(s) = ∫₀^s λe^(−λx) λe^(−λ(s − x)) dx = λ²s e^(−λs) for s ≥ 0, as both densities vanish below 0.",
        "(iii) M(t) = ∫₀^∞ λe^(−(λ − t)x) dx = λ/(λ − t) for t < λ, and infinite otherwise.",
        "By independence M_{X+Y} = (λ/(λ − t))², and ∫₀^∞ e^(ts) λ²s e^(−λs) ds = λ²/(λ − t)², which agrees.",
        "The Poisson(α) MGF is e^(α(e^t − 1)), so the sum has e^((α + β)(e^t − 1)), the Poisson(α + β) MGF; MGFs determine the law, so the sum is Poisson(α + β).",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "where the MGF exists left out",
      answer: [
        "(i) P(X ≤ x) = P(U ≥ e^(−λx)) = 1 − e^(−λx) for x ≥ 0, so X is Exponential(λ).",
        "(ii) Convolving over 0 ≤ x ≤ s: ∫₀^s λ²e^(−λs) dx = λ²s e^(−λs).",
        "(iii) M(t) = λ/(λ − t). The product for the sum is λ²/(λ − t)², which is the MGF of λ²s e^(−λs), confirming (ii).",
        "Poisson MGFs are e^(α(e^t − 1)); their product is e^((α + β)(e^t − 1)), so by uniqueness of MGFs the sum is Poisson(α + β).",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the convolution over every x",
      answer: [
        "(i) P(X ≤ x) = 1 − e^(−λx) for x ≥ 0, so X is Exponential(λ).",
        "(ii) f_{X+Y}(s) = ∫₀^∞ λe^(−λx) λe^(−λ(s − x)) dx = λ²e^(−λs) ∫₀^∞ dx, which is infinite, so X + Y has no density.",
        "(iii) M(t) = λ/(λ − t) for t < λ, and the Poisson sum has MGF e^((α + β)(e^t − 1)), so it is Poisson(α + β).",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "the density without the derivative",
      answer: [
        "(i) U = e^(−λX), and U has density 1, so X has density 1 on x ≥ 0.",
        "(ii) Convolving, ∫₀^s λe^(−λx) λe^(−λ(s − x)) dx = λ²s e^(−λs).",
        "(iii) M(t) = λ/(λ − t), the sum's MGF is its square, and the Poisson sum has MGF e^((α + β)(e^t − 1)), so it is Poisson(α + β).",
      ].join("\n"),
      scores: { definitions: 0, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 1,
      failure: "unjustified-step",
    },
  ],
};

const LIMITS: WrittenPart = {
  id: "inequalities-limits",
  title: "Inequalities, the law of large numbers and the normal approximation",
  prompt:
    "(i) Prove Markov's inequality, $P(X \\ge a) \\le E[X]/a$ for a non-negative $X$ and $a > 0$, and deduce Chebyshev's, $P(|X - \\mu| \\ge k) \\le \\sigma^2/k^2$. (ii) Prove the weak law of large numbers: if $X_1, X_2, \\dots$ are independent with mean $\\mu$ and finite variance $\\sigma^2$, then $P(|\\bar X_n - \\mu| \\ge \\varepsilon) \\to 0$ for every $\\varepsilon > 0$. (iii) A fair coin is tossed 400 times. Bound the chance of 220 heads or more with Chebyshev's inequality, approximate it with the central limit theorem and a continuity correction, and explain why the two differ so much.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "States the inequalities and the law with their conditions: X ≥ 0 and a > 0 for Markov's, a finite variance for Chebyshev's and the law of large numbers; X̄_n as the mean of the first n draws; and the number of heads as Binomial(400, 1/2), with mean 200 and standard deviation 10.",
        concepts: ["prob.markov-chebyshev", "prob.lln", "prob.discrete-families"],
      },
      {
        criterion: "justified",
        guide:
          "(i) X ≥ a·1{X ≥ a} because X ≥ 0, and taking expectations gives Markov's; Chebyshev's applies it to (X − μ)² ≥ 0 with a = k². (ii) E[X̄_n] = μ and, by independence, Var X̄_n = σ²/n, so Chebyshev gives at most σ²/(nε²) → 0. (iii) P(H ≥ 220) ≤ P(|H − 200| ≥ 20) ≤ 100/400 = 0.25; the approximation is 1 − Φ((219.5 − 200)/10) = 1 − Φ(1.95) ≈ 0.026, against an exact 0.0255. Score 1 for one step asserted without its reason, or a missing continuity correction.",
        concepts: ["prob.markov-chebyshev", "prob.lln", "prob.normal-approximation"],
      },
      {
        criterion: "strategy",
        guide:
          "(ii) bounds the chance with Chebyshev's inequality applied to the sample mean; appealing to the central limit theorem instead proves nothing, as it gives an approximation, not a bound. (iii) explains the gap: Chebyshev's bound holds for every law with that mean and variance, so must allow for the worst, while the normal approximation uses the binomial's actual shape and light tails.",
        concepts: ["prob.lln", "prob.clt", "prob.normal-approximation"],
      },
      {
        criterion: "conclusion",
        guide:
          "States both inequalities, that P(|X̄_n − μ| ≥ ε) → 0, the bound 0.25 (or 0.125, with the symmetry of the binomial said), the approximation of about 0.026, and the reason they differ.",
        concepts: ["prob.markov-chebyshev", "prob.clt"],
      },
    ],
  },
  solution: [
    "(i) As $X \\ge 0$, $X \\ge a\\,\\mathbf 1\\{X \\ge a\\}$ at every outcome: if $X \\ge a$ the right side is $a \\le X$, and otherwise it is $0 \\le X$. Taking expectations, $E[X] \\ge a\\,P(X \\ge a)$, which is Markov's inequality.",
    "$(X - \\mu)^2$ is non-negative with mean $\\sigma^2$, and $|X - \\mu| \\ge k$ exactly when $(X - \\mu)^2 \\ge k^2$. Markov's inequality with $a = k^2$ gives $P(|X - \\mu| \\ge k) \\le \\sigma^2/k^2$.",
    "(ii) By linearity $E[\\bar X_n] = \\mu$, and as the $X_i$ are independent their variances add: $\\operatorname{Var} \\bar X_n = n\\sigma^2/n^2 = \\sigma^2/n$.",
    "Chebyshev's inequality gives $P(|\\bar X_n - \\mu| \\ge \\varepsilon) \\le \\frac{\\sigma^2}{n\\varepsilon^2}$, which tends to 0 as $n \\to \\infty$ for each fixed $\\varepsilon > 0$.",
    "(iii) The number of heads $H$ is Binomial$(400, \\frac12)$, with mean 200 and variance 100. As $H \\ge 220$ implies $|H - 200| \\ge 20$, Chebyshev gives $P(H \\ge 220) \\le 100/20^2 = 0.25$ (or 0.125, as the binomial is symmetric about 200).",
    "With the continuity correction, $P(H \\ge 220) \\approx 1 - \\Phi\\big(\\frac{219.5 - 200}{10}\\big) = 1 - \\Phi(1.95) \\approx 0.026$; the exact chance is about 0.0255.",
    "Chebyshev's bound must hold for every law with mean 200 and variance 100, including laws that put a lot of mass two standard deviations out, so it is loose. The normal approximation uses the actual shape of the binomial, whose tails fall off like the normal's, so it is close.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Since X ≥ 0, X ≥ a·1{X ≥ a}; taking expectations, E[X] ≥ aP(X ≥ a). Apply this to (X − μ)² ≥ 0 with a = k²: P(|X − μ| ≥ k) = P((X − μ)² ≥ k²) ≤ σ²/k².",
        "(ii) E[X̄_n] = μ, and by independence Var X̄_n = σ²/n. By Chebyshev, P(|X̄_n − μ| ≥ ε) ≤ σ²/(nε²) → 0.",
        "(iii) H ~ Bin(400, 1/2) has mean 200 and sd 10. P(H ≥ 220) ≤ P(|H − 200| ≥ 20) ≤ 100/400 = 0.25.",
        "The normal approximation gives 1 − Φ((219.5 − 200)/10) = 1 − Φ(1.95) ≈ 0.026.",
        "Chebyshev holds for every law with this variance, so it must cover the worst case; the normal approximation uses the binomial's own shape, so it is far sharper.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "no continuity correction",
      answer: [
        "(i) X ≥ a1{X ≥ a} as X is non-negative, so E[X] ≥ aP(X ≥ a). Applying it to (X − μ)² with a = k² gives Chebyshev's inequality.",
        "(ii) X̄_n has mean μ and variance σ²/n by independence, so Chebyshev gives P(|X̄_n − μ| ≥ ε) ≤ σ²/(nε²), which tends to 0.",
        "(iii) Chebyshev: P(H ≥ 220) ≤ P(|H − 200| ≥ 20) ≤ 100/400 = 1/4. The normal approximation: 1 − Φ(20/10) = 1 − Φ(2) ≈ 0.023.",
        "They differ because Chebyshev is a worst case over all laws with that variance, while the normal uses the binomial's shape.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the law from the central limit theorem",
      answer: [
        "(i) X ≥ a1{X ≥ a}, so E[X] ≥ aP(X ≥ a); with (X − μ)² and a = k² this gives Chebyshev's inequality.",
        "(ii) By the central limit theorem, X̄_n is about N(μ, σ²/n).",
        "Its standard deviation σ/√n tends to 0, so the chance that it is ε or more from μ tends to 0.",
        "(iii) Chebyshev bounds P(H ≥ 220) by 0.25; the normal approximation with correction gives about 0.026. Chebyshev is a worst case, so it is much larger.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 0, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
    {
      label: "the mean's variance taken as σ²",
      answer: [
        "(i) Markov's inequality follows from X ≥ a1{X ≥ a}, and Chebyshev's from applying it to (X − μ)².",
        "(ii) X̄_n has mean μ and variance σ², so P(|X̄_n − μ| ≥ ε) ≤ σ²/ε², which tends to 0.",
        "(iii) P(H ≥ 220) ≤ 0.25 by Chebyshev, and about 0.026 by the normal approximation with the continuity correction.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
  ],
};

const GAUSSIAN: WrittenPart = {
  id: "multivariate-normal",
  title: "The multivariate normal and its conditionals",
  prompt:
    "(i) $(X, Y)$ is bivariate normal with means 0, $\\operatorname{Var} X = 1$, $\\operatorname{Var} Y = 4$ and $\\operatorname{Cov}(X, Y) = 1.2$. Find $\\beta$ such that $W = X - \\beta Y$ is independent of $Y$, proving that it is, and deduce the law of $X$ given $Y = y$. (ii) Hence find $E[X \\mid Y = 2]$, $\\operatorname{Var}(X \\mid Y = 2)$ and $P(X > 1 \\mid Y = 2)$, and explain why the best predictor of $X$ from $Y$ is a straight line. (iii) $Z \\sim N(0, \\Sigma)$ with $\\Sigma = \\begin{pmatrix} 2 & 1 \\\\ 1 & 2 \\end{pmatrix}$. Find the directions and half-lengths of the axes of the ellipse $z^\\top \\Sigma^{-1} z = 1$, and the chance that $Z$ lies inside it.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses the facts of the lesson as stated: a linear map of a jointly normal vector is jointly normal, with covariance BΣBᵀ; for jointly normal variables zero covariance means independence; and the density's level sets are where zᵀΣ⁻¹z is constant.",
        concepts: ["prob.multivariate-normal"],
      },
      {
        criterion: "justified",
        guide:
          "(i) β = Cov(X, Y)/Var Y = 0.3; (W, Y) is a linear map of (X, Y), so jointly normal, and Cov(W, Y) = 1.2 − 0.3 × 4 = 0, so W and Y are independent; Var W = 1 − 2(0.3)(1.2) + 0.09 × 4 = 0.64; given Y = y, X = W + 0.3y is N(0.3y, 0.64). (ii) E = 0.6, Var = 0.64, P = 1 − Φ(0.4/0.8) = 1 − Φ(0.5) ≈ 0.309. (iii) Σ has eigenvalues 3 and 1, with eigenvectors (1, 1)/√2 and (1, −1)/√2; the half-axes are √3 and 1 along them; the quadratic form is a sum of two squared independent standard normals, so the chance is 1 − e^(−1/2) ≈ 0.393. Score 1 for one step asserted without its reason, or one slip in the arithmetic.",
        concepts: ["prob.multivariate-normal", "prob.gaussian-conditioning"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) proves independence of W and Y by joint normality and zero covariance, not by zero covariance alone. (ii) says the best predictor in mean square is E[X | Y], which here is linear in Y, so no curve does better than the regression line. (iii) reads the axes off the eigenvectors and eigenvalues of Σ, through the spectral theorem.",
        concepts: ["prob.gaussian-conditioning", "prob.multivariate-normal"],
      },
      {
        criterion: "conclusion",
        guide:
          "States β = 0.3, X given Y = y as N(0.3y, 0.64), the values 0.6, 0.64 and about 0.309, the reason the predictor is linear, and the axes √3 along (1, 1) and 1 along (1, −1) with chance about 0.393.",
        concepts: ["prob.gaussian-conditioning", "prob.multivariate-normal"],
      },
    ],
  },
  solution: [
    "(i) Take $\\beta = \\operatorname{Cov}(X, Y)/\\operatorname{Var} Y = 1.2/4 = 0.3$. The pair $(W, Y) = (X - 0.3Y, Y)$ is a linear map of the jointly normal $(X, Y)$, so it is jointly normal.",
    "$\\operatorname{Cov}(W, Y) = \\operatorname{Cov}(X, Y) - 0.3 \\operatorname{Var} Y = 1.2 - 1.2 = 0$. Jointly normal variables with covariance 0 are independent, so $W$ is independent of $Y$.",
    "$W$ is normal with mean 0 and $\\operatorname{Var} W = 1 - 2(0.3)(1.2) + 0.3^2 \\cdot 4 = 1 - 0.72 + 0.36 = 0.64$. Given $Y = y$, $X = W + 0.3y$ with $W$ keeping its own law, so $X \\mid Y = y \\sim N(0.3y, 0.64)$.",
    "(ii) At $y = 2$: $E[X \\mid Y = 2] = 0.6$ and $\\operatorname{Var}(X \\mid Y = 2) = 0.64$, a standard deviation of 0.8, so $P(X > 1 \\mid Y = 2) = 1 - \\Phi\\big(\\frac{1 - 0.6}{0.8}\\big) = 1 - \\Phi(0.5) \\approx 0.309$.",
    "The predictor $g(Y)$ with the least mean squared error is $E[X \\mid Y]$, and here $E[X \\mid Y] = 0.3Y$ is linear, so the best predictor of any shape is the regression line, with error $E[\\operatorname{Var}(X \\mid Y)] = 0.64$.",
    "(iii) $\\Sigma(1, 1)^\\top = 3(1, 1)^\\top$ and $\\Sigma(1, -1)^\\top = (1, -1)^\\top$, so the eigenvalues are 3 and 1 with orthonormal eigenvectors $(1, 1)/\\sqrt2$ and $(1, -1)/\\sqrt2$. In those coordinates, $z^\\top \\Sigma^{-1} z = u_1^2/3 + u_2^2/1$.",
    "So the ellipse $z^\\top \\Sigma^{-1} z = 1$ has half-axes $\\sqrt3$ along $(1, 1)$ and 1 along $(1, -1)$.",
    "$u_1/\\sqrt3$ and $u_2$ are independent standard normals, so $Z^\\top \\Sigma^{-1} Z$ is a sum of two squared standard normals, and the chance of the ellipse is $P(R^2 \\le 1) = 1 - e^{-1/2} \\approx 0.393$.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) β = 1.2/4 = 0.3. (W, Y) is a linear map of (X, Y), so jointly normal, and Cov(W, Y) = 1.2 − 0.3 × 4 = 0, so W and Y are independent.",
        "Var W = 1 − 0.72 + 0.36 = 0.64, so given Y = y, X = W + 0.3y ~ N(0.3y, 0.64).",
        "(ii) E[X | Y = 2] = 0.6, Var = 0.64, and P(X > 1 | Y = 2) = 1 − Φ(0.4/0.8) = 1 − Φ(0.5) ≈ 0.309.",
        "The best predictor is E[X | Y] = 0.3Y, which is linear, so no curve beats the regression line.",
        "(iii) Σ has eigenvalues 3 and 1 with eigenvectors (1, 1)/√2 and (1, −1)/√2, so the half-axes are √3 along (1, 1) and 1 along (1, −1).",
        "ZᵀΣ⁻¹Z is a sum of two squared independent standard normals, so the chance is 1 − e^(−1/2) ≈ 0.393.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "the chance of the ellipse left out",
      answer: [
        "(i) With β = Cov(X, Y)/Var Y = 0.3, W = X − 0.3Y and Y are jointly normal, being a linear map of (X, Y), with Cov(W, Y) = 0, so independent. Var W = 0.64, so X | Y = y ~ N(0.3y, 0.64).",
        "(ii) Given Y = 2: mean 0.6, variance 0.64, and P(X > 1) = 1 − Φ(0.5) ≈ 0.309. E[X | Y] is the best predictor and it is a line, 0.3Y.",
        "(iii) The eigenvalues of Σ are 3 and 1, along (1, 1) and (1, −1), so the ellipse has half-axes √3 and 1 in those directions.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "independence from covariance alone",
      answer: [
        "(i) β = 0.3 makes Cov(X − 0.3Y, Y) = 0.",
        "Variables with zero covariance are independent, so W is independent of Y, and X | Y = y ~ N(0.3y, 0.64).",
        "(ii) Mean 0.6, variance 0.64, chance 1 − Φ(0.5) ≈ 0.309.",
        "(iii) The half-axes are √3 and 1, along (1, 1) and (1, −1), and the chance inside is 1 − e^(−1/2).",
      ].join("\n"),
      scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
    {
      label: "the conditional variance taken as Var X",
      answer: [
        "(i) β = 0.3, and W = X − 0.3Y is jointly normal with Y and uncorrelated with it, so independent of it.",
        "Given Y = y, X = W + 0.3y, so X | Y = y has mean 0.3y and variance Var X = 1.",
        "(ii) So P(X > 1 | Y = 2) = 1 − Φ(0.4) ≈ 0.345.",
        "(iii) Eigenvalues 3 and 1, so half-axes √3 and 1 along (1, 1) and (1, −1); the chance inside is 1 − e^(−1/2) ≈ 0.393.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 2,
      failure: "unjustified-step",
    },
  ],
};

const SAMPLING: WrittenPart = {
  id: "chains-sampling",
  title: "Markov chains, Monte Carlo and Metropolis",
  prompt:
    "(i) A chain on states 1, 2 and 3 has $P = \\begin{pmatrix} 0.6 & 0.4 & 0 \\\\ 0.2 & 0.6 & 0.2 \\\\ 0 & 0.4 & 0.6 \\end{pmatrix}$. Find its stationary distribution by detailed balance, explain why the chain converges to it from any start, give the mean return time to state 2, and find the expected number of steps to reach state 3 from state 1. (ii) $p = P(Z > 3) \\approx 0.00135$ for a standard normal $Z$. Find how many plain Monte Carlo draws give the estimate of $p$ a standard error of a tenth of $p$. Then show that drawing from $N(3, 1)$ and weighting by $e^{4.5 - 3y}$ gives an unbiased estimate of $p$. (iii) Metropolis targets $\\pi \\propto (1, 2, 1)$ on states 1, 2 and 3, proposing a step left or right with chance $\\tfrac12$ each and refusing a step off either end. Write its transition matrix, and check that $\\pi$ satisfies detailed balance with it.",
  answer: {
    kind: "written",
    genre: "proof",
    rubric: [
      {
        criterion: "definitions",
        guide:
          "Uses stationarity πP = π with entries adding to 1, detailed balance π_i p_ij = π_j p_ji, first-step analysis for expected hitting times, the standard error of a share √(p(1 − p)/n), importance weights p/q, and the Metropolis rule: a proposal from i to j accepted with chance min(1, π_j/π_i).",
        concepts: [
          "prob.stationary",
          "prob.markov-chains",
          "prob.monte-carlo",
          "prob.importance-sampling",
          "prob.mcmc",
        ],
      },
      {
        criterion: "justified",
        guide:
          "(i) π₁ × 0.4 = π₂ × 0.2 and π₂ × 0.2 = π₃ × 0.4 give π = (1/4, 1/2, 1/4), stationary because detailed balance implies it; the chain is irreducible and aperiodic (every p_ii > 0), so it converges; the mean return time to 2 is 1/π₂ = 2; k₁ = 1 + 0.6k₁ + 0.4k₂ and k₂ = 1 + 0.2k₁ + 0.6k₂ give k₂ = 7.5 and k₁ = 10. (ii) √(p(1 − p)/n) = p/10 needs n = 100(1 − p)/p ≈ 74,000; the weight φ(y)/φ(y − 3) = e^(4.5 − 3y), and E_q[1{Y > 3} w(Y)] = ∫_3^∞ φ(y) dy = p. (iii) P has rows (1/2, 1/2, 0), (1/4, 1/2, 1/4), (0, 1/2, 1/2), and π₁p₁₂ = π₂p₂₁ = 1/8 and π₂p₂₃ = π₃p₃₂ = 1/8. Score 1 for one step asserted without its working, or one slip in the arithmetic.",
        concepts: ["prob.stationary", "prob.markov-chains", "prob.importance-sampling", "prob.mcmc"],
      },
      {
        criterion: "strategy",
        guide:
          "(i) uses detailed balance, which the chain's moves between neighbours allow, rather than guessing π, and conditions on the first step for the hitting time. (ii) compares the error with p itself, since an absolute error of 0.001 would be useless for a chance of 0.00135, and proves unbiasedness by writing the expectation under q as an integral.",
        concepts: ["prob.stationary", "prob.monte-carlo", "prob.importance-sampling"],
      },
      {
        criterion: "conclusion",
        guide:
          "States π = (1/4, 1/2, 1/4) with the reason for convergence, the return time 2 and the hitting time 10; about 74,000 plain draws and that the weighted estimate is unbiased; and the Metropolis matrix with detailed balance confirmed.",
        concepts: ["prob.stationary", "prob.monte-carlo", "prob.mcmc"],
      },
    ],
  },
  solution: [
    "(i) The chain moves only between neighbours, so try detailed balance: $0.4\\pi_1 = 0.2\\pi_2$ and $0.2\\pi_2 = 0.4\\pi_3$, so $\\pi_2 = 2\\pi_1$ and $\\pi_3 = \\pi_1$. With the sum 1, $\\pi = (\\frac14, \\frac12, \\frac14)$, and as detailed balance holds, $\\pi$ is stationary.",
    "Every state reaches every other, so the chain is irreducible, and every $p_{ii} > 0$, so it is aperiodic. By the convergence theorem the law of $X_n$ tends to $\\pi$ from any start, and the mean return time to state 2 is $1/\\pi_2 = 2$.",
    "Let $k_i$ be the expected steps to reach 3 from $i$, with $k_3 = 0$. First-step analysis gives $k_1 = 1 + 0.6k_1 + 0.4k_2$ and $k_2 = 1 + 0.2k_1 + 0.6k_2$. The first gives $k_1 = 2.5 + k_2$; then $0.4k_2 = 1 + 0.2(2.5 + k_2)$, so $k_2 = 7.5$ and $k_1 = 10$.",
    "(ii) The share of $n$ draws past 3 has standard error $\\sqrt{p(1 - p)/n}$. Setting this to $p/10$ gives $n = 100(1 - p)/p \\approx 100 \\times 740 \\approx 74{,}000$ draws.",
    "With $\\varphi$ the standard normal density, the weight is $\\varphi(y)/\\varphi(y - 3) = e^{-y^2/2 + (y - 3)^2/2} = e^{4.5 - 3y}$.",
    "If $Y \\sim N(3, 1)$, $E[\\mathbf 1\\{Y > 3\\}\\, e^{4.5 - 3Y}] = \\int_3^\\infty \\frac{\\varphi(y)}{\\varphi(y - 3)} \\varphi(y - 3)\\,dy = \\int_3^\\infty \\varphi(y)\\,dy = p$, so the average of the weighted indicators is unbiased. (About 340 such draws give the same tenth-of-$p$ error.)",
    "(iii) From 1, a step to 2 is accepted with chance $\\min(1, 2/1) = 1$, so $p_{12} = \\frac12$ and $p_{11} = \\frac12$, the refused step included. From 2, a step to 1 or 3 is accepted with chance $\\frac12$, so $p_{21} = p_{23} = \\frac14$ and $p_{22} = \\frac12$. From 3, by symmetry, $p_{32} = p_{33} = \\frac12$.",
    "With $\\pi = (\\frac14, \\frac12, \\frac14)$: $\\pi_1 p_{12} = \\frac18 = \\pi_2 p_{21}$ and $\\pi_2 p_{23} = \\frac18 = \\pi_3 p_{32}$, and $p_{13} = p_{31} = 0$, so detailed balance holds, and $\\pi$ is stationary for the Metropolis chain.",
  ].join("\n"),
  anchors: [
    {
      label: "complete",
      answer: [
        "(i) Detailed balance: 0.4π₁ = 0.2π₂ and 0.2π₂ = 0.4π₃, so π = (1/4, 1/2, 1/4), which is therefore stationary.",
        "The chain is irreducible and, with every p_ii > 0, aperiodic, so it converges to π from any start. The mean return time to 2 is 1/π₂ = 2.",
        "k₁ = 1 + 0.6k₁ + 0.4k₂ and k₂ = 1 + 0.2k₁ + 0.6k₂ give k₂ = 7.5 and k₁ = 10.",
        "(ii) √(p(1 − p)/n) = p/10 gives n = 100(1 − p)/p ≈ 74,000.",
        "The weight is φ(y)/φ(y − 3) = e^(4.5 − 3y), and E_q[1{Y > 3}w(Y)] = ∫₃^∞ φ(y) dy = p, so the estimate is unbiased.",
        "(iii) P has rows (1/2, 1/2, 0), (1/4, 1/2, 1/4), (0, 1/2, 1/2). π₁p₁₂ = 1/8 = π₂p₂₁ and π₂p₂₃ = 1/8 = π₃p₃₂, so detailed balance holds.",
      ].join("\n"),
      scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
      failsAt: null,
    },
    {
      label: "convergence not explained",
      answer: [
        "(i) Balancing flows between neighbours, 0.4π₁ = 0.2π₂ and 0.2π₂ = 0.4π₃, so π = (1/4, 1/2, 1/4). The mean return time to 2 is 2.",
        "From 1, k₁ = 1 + 0.6k₁ + 0.4k₂ and k₂ = 1 + 0.2k₁ + 0.6k₂, so k₁ = 10.",
        "(ii) The standard error √(p(1 − p)/n) equals p/10 when n ≈ 74,000. The weight e^(4.5 − 3y) is φ(y)/φ(y − 3), so E_q[1{Y > 3}w] = ∫₃^∞ φ = p: unbiased.",
        "(iii) P = (1/2, 1/2, 0; 1/4, 1/2, 1/4; 0, 1/2, 1/2), and both flows between neighbours are 1/8, so detailed balance holds.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 2, conclusion: 1 },
      failsAt: null,
    },
    {
      label: "an absolute error for a tiny chance",
      answer: [
        "(i) π = (1/4, 1/2, 1/4) by detailed balance; the chain is irreducible and aperiodic, so it converges; the mean return time to 2 is 2, and k₁ = 10.",
        "(ii) To get within 0.001, we need √(p(1 − p)/n) ≤ 0.001, so n ≈ 1350 draws are enough.",
        "The weighted estimate is unbiased because E_q[1{Y > 3}e^(4.5 − 3Y)] = ∫₃^∞ φ(y) dy = p.",
        "(iii) P = (1/2, 1/2, 0; 1/4, 1/2, 1/4; 0, 1/2, 1/2), and π₁p₁₂ = π₂p₂₁, π₂p₂₃ = π₃p₃₂.",
      ].join("\n"),
      scores: { definitions: 2, justified: 1, strategy: 0, conclusion: 1 },
      failsAt: 2,
      failure: "equivocation",
    },
    {
      label: "the refused steps dropped",
      answer: [
        "(i) π = (1/4, 1/2, 1/4), stationary by detailed balance; it converges as the chain is irreducible and aperiodic; return time 2; k₁ = 10.",
        "(ii) About 74,000 plain draws; the weighted estimate is unbiased since the weights turn the q-expectation into the p-expectation.",
        "(iii) From 1 the only possible step is to 2, accepted with chance 1, so p₁₂ = 1; from 3, p₃₂ = 1; from 2, p₂₁ = p₂₃ = 1/2.",
        "Then π₁p₁₂ = 1/4 = π₂p₂₁, so detailed balance holds.",
      ].join("\n"),
      scores: { definitions: 1, justified: 0, strategy: 1, conclusion: 1 },
      failsAt: 3,
      failure: "unjustified-step",
    },
  ],
};

/**
 * Mini-capstone for Probability: six proofs and computations that gather
 * the module's twenty-eight ideas, from the axioms and expectation to the
 * multivariate normal, Markov chains and Monte Carlo.
 */
export const mathematics6: CapstoneSpec = {
  id: "mathematics-6",
  kind: "mini",
  title: "Probability, from the axioms to Monte Carlo",
  module: "mathematics-6",
  closes: [
    "prob.axioms",
    "prob.consequences",
    "prob.random-variables",
    "prob.discrete-families",
    "prob.expectation",
    "prob.linearity",
    "prob.variance",
    "prob.covariance",
    "prob.densities",
    "prob.continuous-families",
    "prob.joint",
    "prob.conditional-distributions",
    "prob.conditional-expectation",
    "prob.total-expectation",
    "prob.transformations",
    "prob.sums",
    "prob.mgf",
    "prob.markov-chebyshev",
    "prob.lln",
    "prob.clt",
    "prob.normal-approximation",
    "prob.multivariate-normal",
    "prob.gaussian-conditioning",
    "prob.markov-chains",
    "prob.stationary",
    "prob.monte-carlo",
    "prob.importance-sampling",
    "prob.mcmc",
  ],
  minutes: 150,
  dek: "Inclusion–exclusion from the axioms and matched letters by indicators, covariance and a die that decides how many coins to toss, exponentials made from uniforms and Poisson sums by generating functions, Chebyshev's bound against the normal approximation, a Gaussian conditioned on its partner, and a Markov chain, a rare event and a Metropolis sampler.",
  brief: [
    "This mini-capstone closes the Probability module. It asks you to do at length, and unaided, what the module's lessons taught one piece at a time: prove rules from the axioms, compute expectations, variances and covariances, condition on a random variable, find the law of a transformation or a sum, prove the law of large numbers and use the normal approximation, condition a multivariate normal, and analyse Markov chains and Monte Carlo methods.",
    "There are six parts:",
    [
      "1. **Axioms, indicators and expectation.** Inclusion–exclusion and the union bound from the axioms, matched letters by indicators, and the mean of a geometric variable by its tail sum.",
      "2. **Covariance, joint densities and conditioning.** The variance of a sum, a joint density's marginals and covariance, and the laws of total expectation and total variance.",
      "3. **Transformations, convolution and generating functions.** Exponentials from uniforms, the sum of two exponentials, and Poisson sums by moment generating functions.",
      "4. **Inequalities, the law of large numbers and the normal approximation.** Markov's and Chebyshev's inequalities, the weak law, and a bound set beside an approximation.",
      "5. **The multivariate normal and its conditionals.** A Gaussian conditioned on its partner, the best predictor, and the axes of an ellipse.",
      "6. **Markov chains, Monte Carlo and Metropolis.** A chain's stationary distribution and hitting time, a rare event by importance sampling, and a Metropolis chain checked by detailed balance.",
    ].join("\n"),
    "Set aside about two and a half hours. Your answers save as you write, so you can leave and come back. Write each proof in full sentences, with a reason for every step that is not routine, and show the working of each computation.",
    "**How it is graded.** Each part is graded against the rubric shown with it, each criterion 0, 1 or 2. To pass, every criterion needs at least 1, no step may fail, and the total must reach 75 per cent. Grading takes a few minutes, and you can leave the page meanwhile.",
    "**If it does not pass yet.** You see what fell short, and can submit twice more. After three tries it opens again three days later. The ideas behind a low mark come back in your reviews.",
    "**Help.** The tutor gives hints only, never answers.",
  ].join("\n\n"),
  parts: [FOUNDATIONS, MOMENTS, TRANSFORMS, LIMITS, GAUSSIAN, SAMPLING],
};
