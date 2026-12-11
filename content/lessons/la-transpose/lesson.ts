import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-transpose",
  title: "The transpose and symmetric matrices",
  dek: "The transpose turns rows into columns. It moves a matrix from one side of a dot product to the other, undoes a permutation, and makes the symmetric matrices that statistics and machine learning are full of, AᵀA above all.",
  minutes: 45,
  teaches: [
    {
      id: "la.transpose",
      title:
        "The transpose: (Aᵀ)ᵢⱼ = aⱼᵢ, x · y = xᵀy, (AB)ᵀ = BᵀAᵀ, (Ax) · y = x · (Aᵀy), and P⁻¹ = Pᵀ for a permutation",
    },
    {
      id: "la.symmetric",
      title:
        "Symmetric matrices, and AᵀA as the dot products of A's columns: symmetric, with the squared lengths of the columns on its diagonal",
    },
  ],
  requires: ["la.matrix-multiply", "la.dot-product", "la.inverse", "la.permutation-matrices"],
  revisits: [
    "la.matrix-vector",
    "la.lu",
    "la.lu-solve",
    "la.projection",
    "la.cauchy-schwarz",
    "la.length",
    "py.nested",
  ],
  links: [
    {
      type: "applies",
      from: "la.dot-product",
      to: "la.transpose",
      note: "The dot product of two vectors is xᵀy, a row times a column, and the transpose is what moves a matrix from one side of a dot product to the other: (Ax) · y = x · (Aᵀy).",
    },
    {
      type: "applies",
      from: "la.cauchy-schwarz",
      to: "la.symmetric",
      note: "Each entry of AᵀA off its diagonal is a dot product of two columns, so by Cauchy–Schwarz its square is at most the product of the two diagonal entries in its row and column.",
    },
    {
      type: "applies",
      from: "la.projection",
      to: "la.symmetric",
      note: "Projecting onto a vector u is multiplying by uuᵀ/(uᵀu), a symmetric matrix.",
    },
  ],
});
