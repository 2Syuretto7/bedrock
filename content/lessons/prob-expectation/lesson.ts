import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-expectation",
  title: "Expectation and variance",
  dek: "Define the expectation of a random variable and of any function of it, and add expectations of sums with no thought for independence, which turns hard counts into sums of indicators. Then measure spread by the variance and how two variables move together by their covariance, and find the variance of a sum.",
  minutes: 55,
  teaches: [
    {
      id: "prob.expectation",
      title:
        "The expectation E[X] = Σ x p(x), when the sum converges absolutely, E[g(X)] = Σ g(x) p(x), and E[X] = Σ P(X ≥ k) for a whole-number X ≥ 0",
    },
    {
      id: "prob.linearity",
      title:
        "Linearity, E[aX + bY + c] = aE[X] + bE[Y] + c for any random variables, dependent or not, and counting with indicators, E[1_A] = P(A)",
    },
    {
      id: "prob.variance",
      title: "Variance Var X = E[(X − μ)²] = E[X²] − μ², the standard deviation, and Var(aX + b) = a² Var X",
    },
    {
      id: "prob.covariance",
      title:
        "Covariance and correlation, 0 for independent variables but not only for them, |ρ| ≤ 1, and Var(X + Y) = Var X + Var Y + 2 Cov(X, Y)",
    },
  ],
  requires: ["prob.random-variables", "prob.discrete-families", "prob.expected-value"],
  revisits: [
    "prob.independence",
    "prob.binomial-trials",
    "prob.consequences",
    "seq.geometric-sum",
    "calc.power-series",
    "la.cauchy-schwarz",
    "la2.covariance-matrix",
    "count.factorial",
  ],
  links: [
    {
      type: "formalises",
      from: "prob.expected-value",
      to: "prob.expectation",
      note: "The long-run average Σ x P(x) of a game becomes the expectation of any random variable, defined when the sum converges absolutely, with E[g(X)] for any function of it.",
    },
    {
      type: "applies",
      from: "prob.discrete-families",
      to: "prob.linearity",
      note: "A binomial count is a sum of n Bernoulli indicators, so linearity gives its mean, np, without summing over C(n, k).",
    },
    {
      type: "applies",
      from: "la.cauchy-schwarz",
      to: "prob.covariance",
      note: "E[UV] is an inner product on random variables, so the Cauchy–Schwarz inequality bounds the covariance by the product of the standard deviations, and |ρ| ≤ 1.",
    },
    {
      type: "formalises",
      from: "la2.covariance-matrix",
      to: "prob.covariance",
      note: "The covariance matrix of centred data estimates, from a sample, the covariances E[(X − μ_X)(Y − μ_Y)] of the random variables the data were drawn from.",
    },
    {
      type: "contrasts",
      from: "prob.independence",
      to: "prob.covariance",
      note: "Independent variables have covariance 0, but covariance 0 does not make them independent: with X uniform on {−1, 0, 1}, Y = X² is fixed by X, yet Cov(X, Y) = 0.",
    },
  ],
});
