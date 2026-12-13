import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-chain-rule",
  title: "The chain rule in many variables",
  dek: "Big functions are built by composing small ones, and the derivative of a composition is the product of the derivatives: in many variables, a product of Jacobians. Work it along paths, through changes of variables, sums, products and affine maps, and use it on a level curve to find its slope without solving for y.",
  minutes: 50,
  teaches: [
    {
      id: "mv.multivariable-chain-rule",
      title:
        "The chain rule as a product of Jacobians, D(f ∘ g)(a) = Df(g(a)) Dg(a), and along a path, d/dt f(x(t), y(t)) = f_x x′ + f_y y′",
    },
    {
      id: "mv.chain-rule-practice",
      title:
        "The chain rule through changes of variables, sums, products and affine maps: ∂z/∂s = f_x x_s + f_y y_s, and ∇ of f(Ax + b) is Aᵀ∇f(Ax + b)",
    },
    {
      id: "mv.implicit-differentiation",
      title:
        "Implicit differentiation: on a level curve F(x, y) = c, dy/dx = −F_x / F_y wherever F_y ≠ 0, and ∂z/∂x = −F_x / F_z on a level surface",
    },
  ],
  requires: ["mv.total-derivative", "mv.jacobian", "mv.gradient", "calc.chain-rule", "la.matrix-multiply"],
  revisits: [
    "calc.implicit",
    "mv.partial-derivatives",
    "mv.linearisation",
    "mv.directional-derivative",
    "la.transpose",
    "la.dot-product",
    "calc.product-quotient",
  ],
  links: [
    {
      type: "formalises",
      from: "calc.chain-rule",
      to: "mv.multivariable-chain-rule",
      note: "The one-variable chain rule multiplies two slopes; in many variables the slopes become Jacobians and the product a matrix product, of which (f ∘ g)′ = f′(g) g′ is the 1 by 1 case.",
    },
    {
      type: "applies",
      from: "la.matrix-multiply",
      to: "mv.multivariable-chain-rule",
      note: "Composing linear maps multiplies their matrices; composing smooth maps composes their best linear approximations, so the Jacobian of f ∘ g is the product of the Jacobians.",
    },
    {
      type: "formalises",
      from: "calc.implicit",
      to: "mv.implicit-differentiation",
      note: "Differentiating both sides of an equation by hand finds one slope at a time; dy/dx = −F_x / F_y does it for every level curve at once, and says where it works: wherever F_y ≠ 0.",
    },
  ],
});
