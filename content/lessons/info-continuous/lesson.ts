import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "info-continuous",
  title: "Entropy of continuous variables",
  dek: "A measured number has endless digits, so naming it exactly takes endless bits. Take those away, and what is left is a number for the density alone. See why it can be negative, why the normal has the most of it, and work out the divergence between two normals, which sits inside the losses of many generative models.",
  minutes: 50,
  teaches: [
    {
      id: "info.differential-entropy",
      title: "Differential entropy: what a density leaves of the average surprise",
    },
    {
      id: "info.normal-entropy",
      title: "Why the normal has the most entropy for its variance",
    },
    {
      id: "info.normal-kl",
      title: "The KL divergence between two normals",
    },
  ],
  requires: [
    "info.entropy",
    "info.kl",
    "info.cross-entropy",
    "prob.densities",
    "prob.continuous-families",
    "prob.variance",
  ],
  revisits: [
    "info.kl-direction",
    "calc.substitution",
    "calc.improper-integrals",
    "prob.transformations",
    "prob.clt",
    "mv.constrained-examples",
  ],
  links: [
    {
      type: "contrasts",
      from: "info.entropy",
      to: "info.differential-entropy",
      note: "The entropy of a list of chances is never negative and does not care what the values are. A density's can be negative, and changes with the unit of measurement.",
    },
    {
      type: "applies",
      from: "prob.transformations",
      to: "info.differential-entropy",
      note: "Scaling a variable by a divides its density by |a| and stretches it by the same factor, which is why its differential entropy moves by ln |a|.",
    },
    {
      type: "applies",
      from: "info.kl",
      to: "info.normal-entropy",
      note: "Compare any density with the normal of the same mean and variance. The divergence is the gap between their entropies, and it is never negative.",
    },
  ],
});
