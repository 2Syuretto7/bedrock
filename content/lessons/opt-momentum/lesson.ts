import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "opt-momentum",
  title: "Momentum",
  dek: "Descent zigzags across a narrow valley because it forgets every step it has taken. Give the point a velocity, and the sideways steps cancel while the steady pull along the floor builds up. On a quadratic that cuts the steps needed from about the condition number to about its square root, and Nesterov's version earns the same on every smooth convex function.",
  minutes: 50,
  teaches: [
    {
      id: "opt.momentum",
      title:
        "Heavy-ball momentum: a velocity that is a fading sum of past gradients, why it damps zigzags and speeds up steady progress, and its best settings on a quadratic, which replace κ by its square root",
    },
    {
      id: "opt.nesterov",
      title:
        "Nesterov's accelerated gradient, which takes the gradient after coasting: its extra damping where the function is steep, and its rates on smooth convex functions",
    },
  ],
  requires: ["opt.linear-convergence", "mv.conditioning", "dm.linear-recurrences"],
  revisits: [
    "opt.smoothness",
    "opt.convergence-rates",
    "mv.gradient-descent",
    "la2.eigenvectors",
    "dm.induction",
    "geo.addition-formulas",
    "seq.geometric-sum",
    "seq.infinite-sum",
  ],
  links: [
    {
      type: "applies",
      from: "dm.linear-recurrences",
      to: "opt.momentum",
      note: "Along an eigenvector, momentum's error is a linear recurrence of second order. When its characteristic equation has no real root, the error swings as it shrinks.",
    },
    {
      type: "contrasts",
      from: "opt.momentum",
      to: "opt.nesterov",
      note: "Heavy ball measures the slope and then coasts; Nesterov's method coasts and then measures, so an overshoot is corrected in the same step.",
    },
  ],
});
