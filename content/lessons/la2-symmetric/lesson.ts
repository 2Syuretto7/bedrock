import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-symmetric",
  title: "Symmetric and positive definite matrices",
  dek: "Symmetric matrices are the best behaved of all: real eigenvalues, perpendicular eigenvectors, A = QΛQᵀ. Those with positive eigenvalues, the positive definite ones, are the bowls of mathematics, and their quadratic forms draw ellipses.",
  minutes: 55,
  teaches: [
    {
      id: "la2.spectral-theorem",
      title:
        "The spectral theorem: a real symmetric matrix has real eigenvalues and perpendicular eigenvectors, so A = QΛQᵀ = λ₁q₁q₁ᵀ + … + λₙqₙqₙᵀ",
    },
    {
      id: "la2.positive-definite",
      title:
        "Positive definite matrices, xᵀAx > 0 for every x ≠ 0, tested by positive eigenvalues, positive pivots, positive leading determinants, or A = RᵀR with independent columns; and semidefinite ones",
    },
    {
      id: "la2.quadratic-forms",
      title:
        "Quadratic forms xᵀAx: the ellipses, saddles and valleys their level curves draw, with axes along the eigenvectors, and a minimum at 0 exactly when A is positive definite",
    },
  ],
  requires: ["la2.eigenvectors", "la2.diagonalisation", "la2.orthonormal", "la.symmetric", "la.lu"],
  revisits: [
    "la2.characteristic-polynomial",
    "la2.gram-schmidt",
    "la2.orthogonal-subspaces",
    "la.determinant",
    "calc.convexity",
  ],
  links: [
    {
      type: "formalises",
      from: "la.symmetric",
      to: "la2.spectral-theorem",
      note: "A symmetric matrix equals its transpose; the spectral theorem says what that buys: real eigenvalues and an orthonormal basis of eigenvectors.",
    },
    {
      type: "applies",
      from: "calc.convexity",
      to: "la2.positive-definite",
      note: "A quadratic form is convex exactly when its matrix is positive semidefinite, the many-variable form of a second derivative that is never negative.",
    },
  ],
});
