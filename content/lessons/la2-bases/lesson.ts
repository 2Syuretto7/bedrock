import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-bases",
  title: "Independence, bases and dimension",
  dek: "Vectors are independent when none is a combination of the others. Independent vectors that span a space are a basis, and give every vector its coordinates. Every basis of a space has the same number of vectors: its dimension.",
  minutes: 50,
  teaches: [
    {
      id: "la2.independence",
      title:
        "Linear independence: only the zero combination gives 0, so no vector is a combination of the others, tested by a pivot in every column",
    },
    {
      id: "la2.basis",
      title: "A basis: independent vectors that span, and the coordinates of a vector in it, which are unique",
    },
    {
      id: "la2.dimension",
      title: "Dimension: every basis of a space has the same number of vectors, and the dimensions of familiar spaces",
    },
  ],
  requires: ["la2.subspaces", "la.elimination", "la.singular"],
  revisits: ["la2.vector-spaces", "la.linear-combinations", "la.inverse", "la.determinant", "la.symmetric"],
  links: [
    {
      type: "formalises",
      from: "la.singular",
      to: "la2.independence",
      note: "A square matrix is singular exactly when its columns are dependent: a solution of Ax = 0 with x ≠ 0 is a relation among them.",
    },
    {
      type: "applies",
      from: "la.inverse",
      to: "la2.basis",
      note: "When the columns of an invertible matrix M are a basis, the coordinates of b in that basis are M⁻¹b.",
    },
  ],
});
