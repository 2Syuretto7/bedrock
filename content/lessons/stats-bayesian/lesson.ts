import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "stats-bayesian",
  title: "Bayesian inference",
  dek: "Treat the unknown parameter as uncertain too. A prior says what is believed before the data, Bayes' theorem turns it and the likelihood into a posterior, and the posterior's mean, mode and credible intervals summarise what is believed after. For the right pairs of prior and likelihood the update is a matter of adding counts, the MAP estimate turns out to be maximum likelihood with a penalty, and where no such pair exists, Monte Carlo samples the posterior instead.",
  minutes: 50,
  teaches: [
    {
      id: "stats.priors-posteriors",
      title:
        "A prior on the parameter, the posterior proportional to likelihood times prior and divided by the chance of the data, its mean, median and mode, credible intervals and how they differ from confidence intervals, the predictive chance of the next observation, updating one observation at a time, and why a prior of zero can never be raised",
    },
    {
      id: "stats.conjugacy",
      title:
        "Conjugate priors: the Beta–binomial, Gamma–Poisson and normal–normal updates, a prior as pseudo-counts and the posterior mean as a weighted average, the MAP estimate as maximum likelihood with a penalty (a normal prior is weight decay), and sampling the posterior when no conjugate prior exists",
    },
  ],
  requires: ["stats.likelihood", "prob.bayes", "prob.continuous-families", "stats.mle"],
  revisits: [
    "prob.total-probability",
    "prob.expectation",
    "stats.confidence-intervals",
    "stats.fisher-information",
    "stats.running-mean",
    "prob.importance-sampling",
    "prob.mcmc",
  ],
  links: [
    {
      type: "applies",
      from: "prob.bayes",
      to: "stats.priors-posteriors",
      note: "Bayesian inference is Bayes' theorem with the parameter as the unknown: the posterior is the prior times the likelihood, divided by the chance of the data.",
    },
    {
      type: "contrasts",
      from: "stats.confidence-intervals",
      to: "stats.priors-posteriors",
      note: "A 95 per cent confidence interval covers the fixed parameter in 95 per cent of samples; a 95 per cent credible interval holds the parameter with posterior probability 0.95, given the one sample seen.",
    },
    {
      type: "contrasts",
      from: "stats.mle",
      to: "stats.conjugacy",
      note: "The MAP estimate maximises the likelihood times the prior: with a flat prior it is the maximum likelihood estimate, and any other prior adds a penalty to the log-likelihood.",
    },
    {
      type: "contrasts",
      from: "prob.mcmc",
      to: "stats.conjugacy",
      note: "A conjugate prior gives the posterior in closed form; without one, the Metropolis algorithm samples a posterior known only up to its constant.",
    },
  ],
});
