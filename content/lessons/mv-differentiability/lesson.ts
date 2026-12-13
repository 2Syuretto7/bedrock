import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-differentiability",
  title: "The derivative as a linear map",
  dek: "In one variable the derivative is a number; in many it is a linear map, the one that matches f best near a point. Meet the total derivative and why partial derivatives alone do not make one, the tangent plane and the linear estimates it gives, and the Jacobian matrix of a map with many outputs, whose determinant says how it scales areas.",
  minutes: 50,
  teaches: [
    {
      id: "mv.total-derivative",
      title:
        "The total derivative Df(a): the linear map L with f(a + h) − f(a) − L(h) small compared with |h|, given by Df(a)h = ∇f(a) · h",
    },
    {
      id: "mv.linearisation",
      title:
        "Linearisation: the tangent plane z = f(a) + ∇f(a) · (x − a), and linear estimates f(a + h) ≈ f(a) + ∇f(a) · h",
    },
    {
      id: "mv.jacobian",
      title:
        "The Jacobian matrix of f : ℝⁿ → ℝᵐ, m by n with entries ∂fᵢ/∂xⱼ, so f(a + h) ≈ f(a) + Jh, and its determinant as an area scale",
    },
  ],
  requires: [
    "mv.partial-derivatives",
    "mv.gradient",
    "mv.directional-derivative",
    "calc.linear-approximation",
    "la.linear-maps",
    "la.matrix-vector",
  ],
  revisits: [
    "calc.differentiability",
    "calc.continuity",
    "calc.limits",
    "mv.multivariable-functions",
    "la.determinant",
    "la.length",
    "calc.elementary-derivatives",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.linear-approximation",
      to: "mv.linearisation",
      note: "The tangent line f(a) + f′(a)(x − a) is the linearisation of a function of one variable; with many, the slope becomes a gradient and the line a plane.",
    },
    {
      type: "contrasts",
      from: "calc.differentiability",
      to: "mv.total-derivative",
      note: "In one variable, a derivative that exists makes f differentiable; in several, every partial derivative can exist at a point where f is not differentiable, or not even continuous.",
    },
    {
      type: "applies",
      from: "la.determinant",
      to: "mv.jacobian",
      note: "A linear map scales every area by |det A|; a smooth map scales small areas near a by |det J(a)|, the determinant of its best linear approximation.",
    },
  ],
});
