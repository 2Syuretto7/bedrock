import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-lagrange",
  title: "Constrained optimisation",
  dek: "The best point on a curve or a surface is not where the gradient is 0 but where it is parallel to the constraint's gradient: ∇f = λ∇g. Prove it with the implicit function, use it to find the nearest point of a plane, the distribution of greatest entropy and the first principal component, and see what the multiplier λ measures: how fast the best value moves as the constraint is loosened.",
  minutes: 50,
  teaches: [
    {
      id: "mv.lagrange",
      title:
        "Lagrange multipliers: at a best point of f on g = c with ∇g ≠ 0, ∇f = λ∇g, so the candidates solve ∇f = λ∇g and g = c together",
    },
    {
      id: "mv.constrained-examples",
      title:
        "Constrained problems solved: the nearest point of a hyperplane, the uniform distribution as the one of greatest entropy, and the top eigenvector as the unit vector of greatest variance",
    },
    {
      id: "mv.multiplier-meaning",
      title:
        "What the multiplier measures: if V(c) is the best value with constraint g = c, then V′(c) = λ, the rate the best value moves as the constraint moves",
    },
  ],
  requires: ["mv.gradient", "mv.implicit-differentiation", "mv.multivariable-chain-rule", "mv.critical-points"],
  revisits: [
    "mv.gradient-descent",
    "mv.conditioning",
    "mv.matrix-identities",
    "la2.pca",
    "la2.covariance-matrix",
    "la2.spectral-theorem",
    "la2.projection-matrices",
    "calc.optimisation",
  ],
  links: [
    {
      type: "contrasts",
      from: "mv.critical-points",
      to: "mv.lagrange",
      note: "Without a constraint a best point has ∇f = 0; on a constraint only the part of ∇f along the constraint must vanish, so ∇f may be any multiple of ∇g.",
    },
    {
      type: "formalises",
      from: "la2.pca",
      to: "mv.constrained-examples",
      note: "The first principal component is the unit vector u that maximises the variance uᵀΣu; Lagrange's condition 2Σu = 2λu says it is an eigenvector, and the best value λ says it is the top one.",
    },
    {
      type: "applies",
      from: "mv.implicit-differentiation",
      to: "mv.lagrange",
      note: "Near a point where ∇g ≠ 0 the constraint is the graph of a function whose slope implicit differentiation gives, and setting the derivative of f along it to 0 is Lagrange's condition.",
    },
  ],
});
