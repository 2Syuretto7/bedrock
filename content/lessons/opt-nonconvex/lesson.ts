import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-nonconvex",
  title: "Non-convex landscapes",
  dek: "The loss of a neural network is not convex, and descent finds good weights all the same. See why: in many dimensions nearly every place where the gradient vanishes is a saddle that descent leaves, the minima join up into valleys, and the learning rate decides how sharp a minimum it can rest in. Then ask, carefully, whether flat minima are the good ones.",
  minutes: 50,
  teaches: [
    {
      id: "opt.saddle-points",
      title:
        "Saddle points and local minima in high dimensions: why saddles far outnumber bad minima, how descent leaves them, and why it can take long",
    },
    {
      id: "opt.loss-landscapes",
      title:
        "The loss landscapes of neural networks: symmetries and connected valleys, sharpness and the rate that can settle there, the edge of stability, and what flat minima do and do not explain",
    },
  ],
  requires: [
    "opt.convexity-tests",
    "opt.linear-convergence",
    "opt.newton",
    "opt.sgd-noise",
    "mv.critical-points",
    "mv.layer-gradients",
  ],
  revisits: [
    "opt.quasi-newton",
    "opt.line-search",
    "opt.momentum",
    "opt.adam",
    "opt.lr-schedules",
    "opt.regularisation",
    "opt.proximal",
    "la2.eigenvectors",
    "ex.natural-log",
    "prob.independence",
    "stats.experiments",
    "stats.confounding",
  ],
  links: [
    {
      type: "contrasts",
      from: "opt.convex-functions",
      to: "opt.saddle-points",
      note: "On a convex function a gradient of 0 settles the matter. On a network's loss it usually marks a saddle, and only the Hessian's signs can say.",
    },
    {
      type: "applies",
      from: "stats.confounding",
      to: "opt.loss-landscapes",
      note: "Flat minima and good generalisation go together partly because the same settings bring both, so the claim needs an experiment, not a correlation.",
    },
  ],
});
