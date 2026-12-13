import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-hessian",
  title: "The Hessian and second order",
  dek: "The gradient says which way is up; the Hessian, the matrix of second partial derivatives, says how the surface bends. It gives the second-order Taylor expansion, a quadratic form that fits f near a point far better than the tangent plane, and it tells a minimum from a maximum or a saddle by the signs of its eigenvalues.",
  minutes: 50,
  teaches: [
    {
      id: "mv.hessian",
      title:
        "The Hessian H, the matrix of second partial derivatives ∂²f/∂xᵢ∂xⱼ, the Jacobian of the gradient, symmetric when they are continuous",
    },
    {
      id: "mv.second-order-taylor",
      title:
        "The second-order Taylor expansion f(a + h) ≈ f(a) + ∇f(a) · h + ½ hᵀH(a)h, with an error small compared with |h|²",
    },
    {
      id: "mv.critical-points",
      title:
        "Critical points, where ∇f = 0, classified by the Hessian: positive definite a minimum, negative definite a maximum, indefinite a saddle",
    },
  ],
  requires: [
    "mv.gradient",
    "mv.jacobian",
    "mv.multivariable-chain-rule",
    "calc.taylor-remainder",
    "la2.positive-definite",
    "la2.quadratic-forms",
  ],
  revisits: [
    "calc.higher-derivatives",
    "calc.extrema",
    "calc.mvt",
    "mv.partial-derivatives",
    "mv.linearisation",
    "la2.spectral-theorem",
    "la.symmetric",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.extrema",
      to: "mv.critical-points",
      note: "In one variable a point where f′ = 0 is a minimum when f″ > 0; in many, the second derivative is a matrix, and the sign of a number becomes the definiteness of the Hessian.",
    },
    {
      type: "applies",
      from: "la2.quadratic-forms",
      to: "mv.second-order-taylor",
      note: "Near any point a smooth function is its tangent plane plus a quadratic form, ½ hᵀHh, so the ellipses and saddles of quadratic forms are what every smooth surface looks like up close.",
    },
    {
      type: "applies",
      from: "la2.positive-definite",
      to: "mv.critical-points",
      note: "The second derivative test is a test of definiteness: the eigenvalues, the pivots or the leading determinants of the Hessian decide between a minimum, a maximum and a saddle.",
    },
  ],
});
