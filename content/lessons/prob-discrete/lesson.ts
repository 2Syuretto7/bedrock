import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-discrete",
  title: "Discrete random variables",
  dek: "Record a number on each outcome, and the outcome's randomness passes to the number: a random variable. Sum up its distribution by its mass function and its CDF, then meet the four families that most counts follow: Bernoulli, binomial, geometric, which forgets how long it has waited, and Poisson, the limit of many trials each with a small chance.",
  minutes: 50,
  teaches: [
    {
      id: "prob.random-variables",
      title:
        "Random variables as functions on the sample space, their probability mass functions, and CDFs, with P(a < X ≤ b) = F(b) − F(a)",
    },
    {
      id: "prob.discrete-families",
      title:
        "Bernoulli, binomial, geometric and Poisson distributions, the geometric's lack of memory, and the Poisson as the limit of binomials with np = λ",
    },
  ],
  requires: ["prob.axioms", "prob.consequences", "prob.binomial-trials", "prob.independence"],
  revisits: [
    "dm.functions",
    "count.combinations",
    "calc.power-series",
    "ex.exponential-functions",
    "seq.geometric-sum",
    "prob.expected-value",
    "prob.conditional",
  ],
  links: [
    {
      type: "applies",
      from: "dm.functions",
      to: "prob.random-variables",
      note: "A random variable is a function from the sample space to the real numbers; the event X = x is the set of outcomes the function sends to x.",
    },
    {
      type: "formalises",
      from: "prob.binomial-trials",
      to: "prob.discrete-families",
      note: "The chance of exactly k successes in n trials becomes the mass function of one random variable, the binomial, with its CDF and its limits.",
    },
    {
      type: "applies",
      from: "calc.power-series",
      to: "prob.discrete-families",
      note: "The Poisson probabilities add up to 1 because e^λ = Σ λᵏ/k!, the power series of the exponential.",
    },
    {
      type: "applies",
      from: "prob.independence",
      to: "prob.discrete-families",
      note: "The geometric distribution waits for a first success in independent trials, so its tail P(X > k) is the chance of k failures in a row, (1 − p)ᵏ.",
    },
  ],
});
