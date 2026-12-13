import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "prob-monte-carlo",
  title: "Monte Carlo",
  dek: "Estimate an expectation, a chance or an integral by the average of many random draws, and say how far off the estimate is likely to be: its standard error shrinks like 1/√n in any number of dimensions. Then draw from the wrong law on purpose and reweight, which makes rare events cheap, or accept and reject draws to sample from a density. Finally build a Markov chain whose stationary distribution is the law you want, with the Metropolis algorithm, and prove that it works.",
  minutes: 55,
  teaches: [
    {
      id: "prob.monte-carlo",
      title:
        "Monte Carlo estimates: the mean of n independent draws of g(X) estimates E[g(X)] without bias, with standard error σ/√n estimated from the draws, a 95 per cent interval of 1.96 standard errors, integrals as expectations of a uniform draw, and an error that falls like 1/√n whatever the dimension",
    },
    {
      id: "prob.importance-sampling",
      title:
        "Importance sampling, E_p[g(X)] = E_q[g(Y)p(Y)/q(Y)] with weights p/q, its variance and rare events, the self-normalised estimate, and rejection sampling: accept a draw from q with chance p/(Mq), so that accepted draws have density p and a share 1/M is accepted",
    },
    {
      id: "prob.mcmc",
      title:
        "Markov chain Monte Carlo: detailed balance π_i p_ij = π_j p_ji makes π stationary, the Metropolis algorithm accepts a symmetric proposal with chance min(1, π_j/π_i) and needs π only up to a constant, Gibbs sampling from conditionals, and the cost of correlated draws",
    },
  ],
  requires: [
    "prob.lln",
    "prob.clt",
    "prob.normal-approximation",
    "prob.markov-chains",
    "prob.stationary",
    "prob.densities",
  ],
  revisits: [
    "prob.expectation",
    "prob.variance",
    "prob.continuous-families",
    "prob.transformations",
    "prob.multivariate-normal",
    "prob.gaussian-conditioning",
    "prob.markov-chebyshev",
    "prob.conditional-distributions",
    "mv.double-integrals",
  ],
  links: [
    {
      type: "applies",
      from: "prob.clt",
      to: "prob.monte-carlo",
      note: "A Monte Carlo estimate is a sample mean, so the central limit theorem makes it about normal with standard deviation σ/√n, and that is where its error bar of 1.96 standard errors comes from.",
    },
    {
      type: "applies",
      from: "prob.stationary",
      to: "prob.mcmc",
      note: "Markov chain Monte Carlo runs the convergence theorem backwards: it starts from the distribution wanted and builds an irreducible, aperiodic chain that has it as its stationary distribution, so long-run averages along the chain estimate expectations under it.",
    },
    {
      type: "contrasts",
      from: "prob.monte-carlo",
      to: "prob.mcmc",
      note: "Plain Monte Carlo averages independent draws, with error σ/√n; a Markov chain's draws are correlated, so the same number of them carries less information, as if there were fewer, the effective sample size.",
    },
    {
      type: "applies",
      from: "prob.gaussian-conditioning",
      to: "prob.mcmc",
      note: "Gibbs sampling draws each coordinate from its conditional law given the others; for a multivariate normal each of those is a normal with the mean and variance of the conditioning formula.",
    },
  ],
});
