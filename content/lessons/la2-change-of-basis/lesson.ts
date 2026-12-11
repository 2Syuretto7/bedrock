import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-change-of-basis",
  title: "Linear maps and change of basis",
  dek: "A linear map between any two vector spaces becomes a matrix once a basis is chosen for each. Choose different bases and the matrix changes, to M⁻¹AM, while the map, and its determinant, trace and rank, stay the same.",
  minutes: 50,
  teaches: [
    {
      id: "la2.linear-transformations",
      title:
        "Linear transformations between any two vector spaces, their kernel and range, and the matrix of one in chosen bases, with composition as multiplication",
    },
    {
      id: "la2.change-of-basis",
      title:
        "Coordinates in a new basis, c = M⁻¹v, the matrix of a map in that basis, M⁻¹AM, and similar matrices, which share their determinant, trace and rank",
    },
  ],
  requires: ["la2.basis", "la2.vector-spaces", "la.linear-maps", "la.inverse", "la.matrix-multiply"],
  revisits: ["la2.column-null-space", "la2.rank", "la2.dimension", "la.determinant-rules", "calc.derivative-rules"],
  links: [
    {
      type: "formalises",
      from: "la.linear-maps",
      to: "la2.linear-transformations",
      note: "A matrix was a map from ℝⁿ to ℝᵐ; a linear transformation is any map between vector spaces that keeps sums and multiples, and it becomes a matrix only once bases are chosen.",
    },
    {
      type: "applies",
      from: "la.determinant-rules",
      to: "la2.change-of-basis",
      note: "det(M⁻¹AM) = det(M⁻¹) det(A) det(M) = det(A), by the product rule, so similar matrices share their determinant.",
    },
  ],
});
