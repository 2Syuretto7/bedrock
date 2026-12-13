import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-descent",
  title: "Descent in many dimensions",
  dek: "Training walks downhill on a loss of millions of weights. Step against the gradient, see why a small enough step must lower the loss, then find what decides how small: on a quadratic valley each eigen-direction of the Hessian shrinks by its own factor 1 − ηλ, so the steepest one caps the learning rate at 2/λmax and the flattest one sets the pace, slower the larger the condition number κ.",
  minutes: 50,
  teaches: [
    {
      id: "mv.gradient-descent",
      title:
        "Gradient descent in many dimensions: x ← x − η∇f(x), against the gradient, which lowers f by at least η(1 − Lη/2)‖∇f‖² when the Hessian's eigenvalues lie within ±L",
    },
    {
      id: "mv.conditioning",
      title:
        "Conditioning: on a quadratic each eigen-direction's error is multiplied by 1 − ηλ a step, so η < 2/λmax, and the best fixed rate 2/(λmin + λmax) shrinks it by (κ − 1)/(κ + 1), κ = λmax/λmin",
    },
  ],
  requires: ["mv.gradient", "mv.hessian", "mv.second-order-taylor", "calc.gradient-descent", "la2.spectral-theorem"],
  revisits: [
    "calc.gd-convergence",
    "mv.directional-derivative",
    "mv.critical-points",
    "mv.matrix-identities",
    "mv.reverse-mode",
    "mv.forward-mode",
    "mv.gradient-checking",
    "la2.eigenvectors",
    "la2.positive-definite",
    "la2.quadratic-forms",
    "calc.taylor-remainder",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.gd-convergence",
      to: "mv.conditioning",
      note: "The one-variable rule η < 2/f″ becomes η < 2/λmax, one bound for each eigenvalue of the Hessian, and the gap between the eigenvalues, which one variable cannot have, sets the pace.",
    },
    {
      type: "applies",
      from: "la2.spectral-theorem",
      to: "mv.conditioning",
      note: "Writing the error in the Hessian's orthonormal eigenvectors splits descent on a quadratic into independent one-variable descents, one along each eigenvector.",
    },
    {
      type: "applies",
      from: "mv.gradient",
      to: "mv.gradient-descent",
      note: "The gradient is the direction of steepest ascent, so a step against it is the steepest way down.",
    },
  ],
});
