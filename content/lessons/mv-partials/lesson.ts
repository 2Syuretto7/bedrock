import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-partials",
  title: "Partial derivatives and the gradient",
  dek: "A model's loss depends on every one of its weights at once. Draw a function of two variables as a surface and as a map of level curves, take its slope one variable at a time, gather the slopes into the gradient, and see why the gradient points straight up the steepest way, across the level curves at right angles.",
  minutes: 50,
  teaches: [
    {
      id: "mv.multivariable-functions",
      title: "Functions of several variables: a value for each point, the graph as a surface, and level sets f = c",
    },
    {
      id: "mv.partial-derivatives",
      title: "Partial derivatives: the derivative in one variable with every other held still, written ∂f/∂x or fₓ",
    },
    {
      id: "mv.gradient",
      title: "The gradient ∇f, the vector of partial derivatives, perpendicular to the level sets",
    },
    {
      id: "mv.directional-derivative",
      title:
        "The directional derivative D_u f = ∇f · u for a unit vector u, and the gradient as the direction of steepest ascent, at rate |∇f|",
    },
  ],
  requires: ["calc.derivative", "calc.derivative-rules", "calc.chain-rule", "calc.mvt", "la.dot-product", "la.length"],
  revisits: [
    "calc.elementary-derivatives",
    "calc.product-quotient",
    "calc.continuity",
    "la.cauchy-schwarz",
    "la.vectors",
    "calc.gradient-descent",
    "fn.graph",
  ],
  links: [
    {
      type: "applies",
      from: "calc.derivative",
      to: "mv.partial-derivatives",
      note: "A partial derivative is the ordinary derivative of a slice of f: one variable moving along a line, every other held fixed.",
    },
    {
      type: "applies",
      from: "la.cauchy-schwarz",
      to: "mv.directional-derivative",
      note: "Cauchy–Schwarz bounds ∇f · u by |∇f| for every unit vector u, with equality only along ∇f itself, so no direction climbs faster than the gradient's.",
    },
    {
      type: "contrasts",
      from: "fn.gradient",
      to: "mv.gradient",
      note: "The gradient of a straight line is one number, its slope; the gradient of a function of several variables is a vector, one slope for each variable, and points the way the function rises fastest.",
    },
  ],
});
