import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mean-of-a-list",
  title: "Describing data",
  dek: "Summarise a list of numbers by its centre and its spread. The mean is the fair share, the balance point and the constant with the least squared error, and it can be kept up to date one value at a time, or as a moving average that forgets. The median and quantiles read the sorted list and shrug off a wild value; the variance, the standard deviation and z-scores measure how far the values sit from their mean.",
  minutes: 50,
  teaches: [
    {
      id: "stats.mean",
      title:
        "The mean x̄ = (1/n)Σxᵢ as the fair share, the balance point where deviations sum to zero, and the constant c that makes Σ(xᵢ − c)² least, with the means of groups pooled by their sizes, and its pull towards a single far value",
    },
    {
      id: "stats.running-mean",
      title:
        "The running mean updated one value at a time, mₖ = mₖ₋₁ + (xₖ − mₖ₋₁)/k, and the exponential moving average eₖ = βeₖ₋₁ + (1 − β)xₖ, its geometric weights, its window of about 1/(1 − β) values and its bias correction eₖ/(1 − βᵏ)",
    },
    {
      id: "stats.quantiles",
      title:
        "The median and the q-quantile of a sorted list, at position (n − 1)q between neighbours, quartiles and the interquartile range with the 1.5 × IQR rule, the median as the constant with the least absolute error, and why one wild value cannot move it far",
    },
    {
      id: "stats.spread",
      title:
        "The variance of a data set as its mean squared deviation, the shortcut mean of squares minus square of the mean, the standard deviation, how shifting and scaling the data change them, and z-scores, which have mean 0 and standard deviation 1",
    },
  ],
  requires: ["prob.expectation", "prob.variance"],
  revisits: ["prob.linearity", "prob.lln", "seq.geometric-sum", "calc.extrema"],
  links: [
    {
      type: "contrasts",
      from: "prob.expectation",
      to: "stats.mean",
      note: "E[X] is the mean of a law, one fixed number; x̄ is the mean of data drawn from it, which changes from sample to sample. The law of large numbers says x̄ settles at E[X] as the data grow.",
    },
    {
      type: "contrasts",
      from: "stats.mean",
      to: "stats.quantiles",
      note: "One far value can drag the mean anywhere, while the median moves only when about half the data do; the mean makes squared errors least, the median absolute ones.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "stats.running-mean",
      note: "An exponential moving average weighs the value j steps back by (1 − β)βʲ, and the geometric series says the first k weights add up to 1 − βᵏ, which is the bias the correction divides away.",
    },
    {
      type: "formalises",
      from: "stats.spread",
      to: "la2.covariance-matrix",
      note: "The variance of one list becomes, for data with many features, the covariance matrix: the variance of each feature on its diagonal, and how pairs of features vary together off it.",
    },
  ],
});
