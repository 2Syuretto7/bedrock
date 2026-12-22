import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-gd-analysis",
  title: "How fast gradient descent converges",
  dek: "Gradient descent works, but in how many steps? Two bounds on a function's curvature are enough to answer. One step is sure to gain a known amount, the error on a convex function falls like 1/k, and on a strongly convex one it falls by the same factor at every step. The ratio of the two bounds, the condition number, is the price of each digit.",
  minutes: 50,
  teaches: [
    {
      id: "opt.smoothness",
      title:
        "L-smooth and μ-strongly convex functions: the quadratic bounds above and below, their constants as bounds on the Hessian's eigenvalues, and what one step is sure to gain",
    },
    {
      id: "opt.convergence-rates",
      title:
        "Sublinear convergence on convex functions, proved by telescoping, what a rate of convergence is, and what descent finds without convexity",
    },
    {
      id: "opt.linear-convergence",
      title:
        "Linear convergence under strong convexity: the error falls by a fixed factor each step, and the steps needed grow with the condition number and the logarithm of the accuracy",
    },
  ],
  requires: ["opt.convex-functions", "opt.convexity-tests", "mv.gradient-descent", "mv.conditioning"],
  revisits: [
    "opt.problems",
    "mv.hessian",
    "mv.multivariable-chain-rule",
    "la.cauchy-schwarz",
    "calc.ftc",
    "calc.gd-convergence",
    "seq.sigma",
    "seq.geometric",
  ],
  links: [
    {
      type: "formalises",
      from: "mv.conditioning",
      to: "opt.linear-convergence",
      note: "The condition number set the pace on a quadratic valley. Here it does so, with a proof, for every smooth and strongly convex function.",
    },
    {
      type: "contrasts",
      from: "opt.convergence-rates",
      to: "opt.linear-convergence",
      note: "Without strong convexity each further digit costs ten times the steps of the last; with it, every digit costs the same.",
    },
  ],
});
