import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "mv-matrix-calculus",
  title: "Matrix calculus",
  dek: "Machine learning differentiates with respect to whole vectors and matrices at once. Learn the shapes the answers take, work out the gradients of aᵀx, xᵀAx and ‖Ax − b‖² by hand, and use differentials and the trace to differentiate inverses and determinants without writing a single index.",
  minutes: 50,
  teaches: [
    {
      id: "mv.vector-derivatives",
      title:
        "Derivatives with respect to vectors and matrices: ∂f/∂x and ∂f/∂X take the shape of x and X, the Jacobian ∂y/∂x is m by n, and books differ in layout",
    },
    {
      id: "mv.matrix-identities",
      title:
        "Gradients worked by hand: ∇(aᵀx) = a, ∇(xᵀAx) = (A + Aᵀ)x, ∇‖Ax − b‖² = 2Aᵀ(Ax − b), ∂(aᵀXb)/∂X = abᵀ and ∂ tr(AX)/∂X = Aᵀ",
    },
    {
      id: "mv.matrix-differentials",
      title:
        "Matrix differentials: df = tr(Gᵀ dX) gives ∂f/∂X = G, d(XY) = dX Y + X dY, d(X⁻¹) = −X⁻¹ dX X⁻¹ and d log det X = tr(X⁻¹ dX)",
    },
  ],
  requires: ["mv.gradient", "mv.jacobian", "mv.hessian", "la.transpose", "la.matrix-multiply", "la2.least-squares"],
  revisits: [
    "la.inverse",
    "la.determinant",
    "la.symmetric",
    "mv.total-derivative",
    "mv.multivariable-chain-rule",
    "mv.chain-rule-practice",
    "la2.quadratic-forms",
    "la2.covariance-matrix",
  ],
  links: [
    {
      type: "applies",
      from: "la2.least-squares",
      to: "mv.matrix-identities",
      note: "The normal equations AᵀAx = Aᵀb say exactly that the gradient 2Aᵀ(Ax − b) of the squared error is 0: least squares is calculus as well as projection.",
    },
    {
      type: "contrasts",
      from: "mv.jacobian",
      to: "mv.vector-derivatives",
      note: "The Jacobian of a function to ℝ is a single row, one entry per input; its gradient is the same numbers as a column, the shape of the input, which is the layout gradient descent needs.",
    },
    {
      type: "applies",
      from: "la.inverse",
      to: "mv.matrix-differentials",
      note: "Differentiating XX⁻¹ = I gives d(X⁻¹) = −X⁻¹ dX X⁻¹, the matrix form of d(1/x) = −dx/x², with the order of the factors kept.",
    },
  ],
});
