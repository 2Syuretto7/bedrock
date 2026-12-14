import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-regression",
  title: "Regression as a model",
  dek: "Linear algebra fitted a line by least squares. Statistics adds a model of the noise around it: the line is then the maximum likelihood estimate, its residuals measure how well it fits, R² says how much of the variation it explains, and its slope has a standard error, a t-test and an interval, all resting on assumptions that the residuals can check.",
  minutes: 50,
  teaches: [
    {
      id: "stats.linear-regression",
      title:
        "The model Yᵢ = a + bxᵢ + εᵢ with independent errors of mean 0 and variance σ², its least-squares estimates b̂ = Sxy/Sxx and â = ȳ − b̂x̄, maximum likelihood under normal errors, fitted values, residuals, R² and regression to the mean",
    },
    {
      id: "stats.regression-inference",
      title:
        "Inference for a slope: E[b̂] = b and Var b̂ = σ²/Sxx, the residual variance s² = SSE/(n − 2), the t-test and interval for b with n − 2 degrees of freedom, and the assumptions the residuals check",
    },
  ],
  requires: ["la2.least-squares", "stats.t-tests", "stats.standard-error", "stats.mle"],
  revisits: [
    "prob.covariance",
    "stats.spread",
    "stats.confidence-intervals",
    "stats.hypothesis-tests",
    "stats.bias-variance",
    "stats.multiple-comparisons",
    "prob.linearity",
  ],
  links: [
    {
      type: "applies",
      from: "la2.least-squares",
      to: "stats.linear-regression",
      note: "The regression line is the least-squares solution of the overdetermined system a + bxᵢ = yᵢ: the projection of y onto the span of the constant vector and x.",
    },
    {
      type: "applies",
      from: "stats.mle",
      to: "stats.linear-regression",
      note: "With normal errors the log-likelihood of a line is a constant less the sum of squared residuals over 2σ², so least squares is maximum likelihood.",
    },
    {
      type: "applies",
      from: "stats.t-tests",
      to: "stats.regression-inference",
      note: "The t-test of a slope generalises the two-sample t-test: a difference of two group means is the slope of a regression on an input that is 0 for one group and 1 for the other.",
    },
  ],
});
