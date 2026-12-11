import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-svd",
  title: "The singular value decomposition",
  dek: "Every matrix, of any shape, is a turn, a stretch along the axes and another turn: A = UΣVᵀ. The stretches are the singular values, and the largest is the most A can lengthen any vector.",
  minutes: 50,
  teaches: [
    {
      id: "la2.svd",
      title:
        "The singular value decomposition A = UΣVᵀ for every matrix: singular values, the square roots of the eigenvalues of AᵀA, and singular vectors with Avᵢ = σᵢuᵢ",
    },
    {
      id: "la2.svd-geometry",
      title:
        "The SVD as rotate, stretch, rotate: the unit circle goes to an ellipse with half-axes σᵢuᵢ, and the matrix norm ‖A‖ is the largest singular value",
    },
  ],
  requires: ["la2.spectral-theorem", "la2.positive-definite", "la2.orthonormal", "la2.rank", "la.transpose"],
  revisits: [
    "la2.quadratic-forms",
    "la2.diagonalisation",
    "la2.column-null-space",
    "la2.orthogonal-complement",
    "la.determinant",
  ],
  links: [
    {
      type: "applies",
      from: "la2.spectral-theorem",
      to: "la2.svd",
      note: "The SVD is the spectral theorem put to work on AᵀA, which is symmetric for every matrix A, square or not.",
    },
    {
      type: "contrasts",
      from: "la2.diagonalisation",
      to: "la2.svd",
      note: "Diagonalisation uses one basis, needs a square matrix and can fail; the SVD uses two orthonormal bases and never fails.",
    },
  ],
});
