import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-gram-schmidt",
  title: "Orthonormal bases and QR",
  dek: "With perpendicular unit vectors as a basis, coordinates are dot products, projections need no inverse and lengths never change. Gram–Schmidt makes such a basis from any other, and records how in A = QR.",
  minutes: 50,
  teaches: [
    {
      id: "la2.orthonormal",
      title:
        "Orthonormal vectors and orthogonal matrices: QᵀQ = I, Q⁻¹ = Qᵀ when Q is square, lengths and angles kept, coordinates as dot products, and projection P = QQᵀ",
    },
    {
      id: "la2.gram-schmidt",
      title:
        "Gram–Schmidt, subtracting from each vector its projections onto the ones before and dividing by the length, and A = QR with R upper triangular",
    },
  ],
  requires: ["la2.projection-matrices", "la2.orthogonal-subspaces", "la.length", "la.dot-product", "la.transpose"],
  revisits: ["la2.least-squares", "la2.basis", "la2.linear-transformations", "la.inverse", "la.lu"],
  links: [
    {
      type: "applies",
      from: "la.length",
      to: "la2.orthonormal",
      note: "An orthogonal matrix keeps every length, because ‖Qx‖² = xᵀQᵀQx = xᵀx.",
    },
    {
      type: "contrasts",
      from: "la.lu",
      to: "la2.gram-schmidt",
      note: "LU records elimination as A = LU with L lower triangular; Gram–Schmidt records making the columns orthonormal as A = QR with R upper triangular, and Q keeps lengths where L does not.",
    },
  ],
});
