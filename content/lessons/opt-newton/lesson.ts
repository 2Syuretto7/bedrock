import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-newton",
  title: "Newton's method and quasi-Newton",
  dek: "The slope says which way is down, and the curvature says how far. Newton's method uses the whole Hessian to jump to the bottom of a local model, and its correct digits double at every step. A line search makes any direction safe without knowing the curvature in advance, and BFGS learns the curvature from the gradients it was given anyway.",
  minutes: 50,
  teaches: [
    {
      id: "opt.newton",
      title:
        "Newton's method in many dimensions: the step that minimises the second-order model, quadratic convergence near a minimiser, what goes wrong where the Hessian is not positive definite, and the cost of a step",
    },
    {
      id: "opt.line-search",
      title:
        "Descent directions and backtracking line search: the Armijo condition, why falling is not enough, and a step length found without knowing L",
    },
    {
      id: "opt.quasi-newton",
      title:
        "Quasi-Newton methods: the secant condition, the BFGS update of an inverse Hessian, and L-BFGS, which keeps only the last few steps",
    },
  ],
  requires: [
    "opt.smoothness",
    "opt.linear-convergence",
    "mv.second-order-taylor",
    "la2.positive-definite",
    "calc.newton",
  ],
  revisits: [
    "opt.convexity-tests",
    "opt.adagrad-rmsprop",
    "opt.adam",
    "mv.hessian",
    "mv.critical-points",
    "mv.conditioning",
    "la.lu-solve",
    "la.inverse",
    "la.transpose",
    "calc.ftc",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.newton",
      to: "opt.newton",
      note: "Newton's method for a root, applied to the gradient: the derivative becomes the Hessian, and the doubling of digits is proved.",
    },
    {
      type: "contrasts",
      from: "opt.adam",
      to: "opt.quasi-newton",
      note: "Adam learns one scale for each weight and copes with noise. BFGS learns how the directions mix as well, and needs exact gradients to do it.",
    },
  ],
});
