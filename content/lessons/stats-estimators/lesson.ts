import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-estimators",
  title: "Estimators and their sampling distributions",
  dek: "Treat data as a sample from a law, and every summary of it becomes a random variable with a sampling distribution of its own. Its standard deviation, the standard error, says how far an estimate typically lands from the truth, and falls like 1/√n; its bias and variance add up to its mean squared error; and a consistent estimator closes in on the truth as the data grow. Along the way, why the sample variance divides by n − 1.",
  minutes: 55,
  teaches: [
    {
      id: "stats.sampling-distribution",
      title:
        "Statistics and estimators as functions of a random sample, and the sampling distribution of a statistic over repeated samples, worked out exactly for small samples, by counting or by convolution, and approximately by the central limit theorem",
    },
    {
      id: "stats.standard-error",
      title:
        "The standard error of an estimator, the standard deviation of its sampling distribution: σ/√n for a mean, estimated by s/√n, and √(p(1 − p)/n) for a proportion, with four times the data needed to halve it",
    },
    {
      id: "stats.bias-variance",
      title:
        "An estimator's bias E[θ̂] − θ, its variance, and its mean squared error E[(θ̂ − θ)²] = Var θ̂ + bias², with unbiased estimators beaten on mean squared error by biased ones that vary less",
    },
    {
      id: "stats.consistency",
      title:
        "Consistent estimators, which land within any ε of the truth with chance tending to 1, as they do when bias and variance both tend to 0, and E[Σ(Xᵢ − X̄)²] = (n − 1)σ², so the sample variance divides by n − 1 to be unbiased",
    },
  ],
  requires: ["stats.mean", "stats.spread", "prob.lln", "prob.clt"],
  revisits: ["prob.expectation", "prob.variance", "prob.covariance", "prob.sums", "prob.markov-chebyshev"],
  links: [
    {
      type: "applies",
      from: "prob.lln",
      to: "stats.consistency",
      note: "The weak law of large numbers says exactly that the sample mean is a consistent estimator of the law's mean.",
    },
    {
      type: "contrasts",
      from: "stats.bias-variance",
      to: "stats.standard-error",
      note: "The standard error measures only how an estimate scatters around its own mean; the mean squared error also counts how far that mean sits from the truth.",
    },
    {
      type: "applies",
      from: "stats.sampling-distribution",
      to: "prob.monte-carlo",
      note: "A Monte Carlo estimate is a sample mean, so its error is read off its sampling distribution: centred on the truth, with standard error σ/√n.",
    },
  ],
});
