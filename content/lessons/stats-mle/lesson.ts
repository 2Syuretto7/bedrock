import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-mle",
  title: "Maximum likelihood",
  dek: "Fix the data and read the model's chance of them as a function of the parameter: the likelihood. The parameter that makes the data most likely is the maximum likelihood estimate, found by setting the derivative of the log-likelihood to zero. How sharply the log-likelihood peaks, its Fisher information, then says how precise that estimate is.",
  minutes: 50,
  teaches: [
    {
      id: "stats.likelihood",
      title:
        "The likelihood L(θ) = ∏ f(xᵢ; θ) of independent data as a function of the parameter with the data fixed, its logarithm, a sum, and likelihood ratios, which compare parameter values and ignore factors free of θ",
    },
    {
      id: "stats.mle",
      title:
        "Maximum likelihood estimates, found by solving ℓ′(θ) = 0 and checking a maximum, or at a boundary when the support depends on θ: k/n for a coin, x̄ for a Poisson mean, 1/x̄ for an exponential rate, and g(θ̂) for g(θ)",
    },
    {
      id: "stats.fisher-information",
      title:
        "The score ℓ′(θ), with mean 0, and the Fisher information I(θ) = Var ℓ′ = −E ℓ″ of one draw, which adds over independent draws and gives a maximum likelihood estimate the standard error 1/√(n I(θ̂))",
    },
  ],
  requires: ["stats.sampling-distribution", "stats.standard-error", "prob.discrete-families", "calc.extrema"],
  revisits: [
    "stats.bias-variance",
    "stats.consistency",
    "stats.spread",
    "prob.continuous-families",
    "prob.independence",
    "ex.log-laws",
    "calc.derivative-rules",
  ],
  links: [
    {
      type: "applies",
      from: "calc.extrema",
      to: "stats.mle",
      note: "A maximum likelihood estimate is an extremum: a stationary point of the log-likelihood, checked by the second derivative, or an end point when the likelihood keeps rising.",
    },
    {
      type: "formalises",
      from: "stats.standard-error",
      to: "stats.fisher-information",
      note: "Fisher information turns the curvature of the log-likelihood into a standard error, 1/√(n I(θ)), which for a coin is the √(p(1 − p)/n) of a proportion.",
    },
    {
      type: "contrasts",
      from: "stats.likelihood",
      to: "prob.densities",
      note: "A density is a function of the data with the parameter fixed and integrates to 1 over the data; the likelihood is the same formula read as a function of the parameter, and need not integrate to 1 over it.",
    },
  ],
});
