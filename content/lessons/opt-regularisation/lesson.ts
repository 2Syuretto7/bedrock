import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-regularisation",
  title: "Regularisation and proximal methods",
  dek: "Charge a model for the size of its weights and it stops chasing noise. An L2 penalty shrinks every weight, and an L1 penalty sets many of them exactly to 0, because its pull does not fade near 0. That corner has no gradient, so learn the step that handles it: descend on the smooth part, then solve for the penalty exactly.",
  minutes: 50,
  teaches: [
    {
      id: "opt.regularisation",
      title:
        "L2 and L1 penalties as optimisation: ridge's shrinking along singular directions, the lasso's exact zeros through subgradients, and penalties as priors",
    },
    {
      id: "opt.proximal",
      title:
        "Proximal operators and proximal gradient descent: soft thresholding, projections, ISTA, and why the points a step leaves alone are the minimisers",
    },
  ],
  requires: ["opt.kkt", "opt.convexity-tests", "opt.linear-convergence", "la2.least-squares", "la2.svd"],
  revisits: [
    "opt.duality",
    "opt.adamw",
    "opt.nesterov",
    "opt.convex-sets",
    "stats.linear-regression",
    "stats.priors-posteriors",
    "stats.bias-variance",
    "la2.orthonormal",
    "la2.positive-definite",
  ],
  links: [
    {
      type: "formalises",
      from: "stats.priors-posteriors",
      to: "opt.regularisation",
      note: "The most probable weights under a normal prior are ridge's, and under a Laplace prior the lasso's: the penalty is minus the logarithm of the prior.",
    },
    {
      type: "applies",
      from: "opt.convex-sets",
      to: "opt.proximal",
      note: "Projecting onto a convex set is the proximal step of a penalty that is 0 on the set and infinite off it.",
    },
  ],
});
