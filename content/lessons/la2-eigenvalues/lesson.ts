import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-eigenvalues",
  title: "Eigenvalues and eigenvectors",
  dek: "Most vectors change direction when a matrix acts on them. A few only stretch: Ax = λx. Those directions and their stretch factors say what the matrix does, and one determinant, det(A − λI), finds every factor at once.",
  minutes: 50,
  teaches: [
    {
      id: "la2.eigenvectors",
      title:
        "Eigenvectors and eigenvalues, Ax = λx: directions a matrix only stretches, the eigenspace as the null space of A − λI, and the eigenvalues of powers, inverses, shifts and triangular matrices",
    },
    {
      id: "la2.characteristic-polynomial",
      title:
        "The characteristic polynomial det(A − λI), whose roots are the eigenvalues, with the trace as their sum and the determinant as their product, and matrices with no real eigenvalues",
    },
  ],
  requires: ["la.determinant", "la.determinant-rules", "la.singular", "la2.column-null-space", "la2.change-of-basis"],
  revisits: [
    "la.cofactors",
    "la2.rref",
    "la2.linear-transformations",
    "la2.projection-matrices",
    "fn.quadratic-formula",
  ],
  links: [
    {
      type: "applies",
      from: "la.singular",
      to: "la2.characteristic-polynomial",
      note: "A number λ is an eigenvalue exactly when A − λI is singular, so the test for a singular matrix, a zero determinant, becomes an equation for λ.",
    },
    {
      type: "applies",
      from: "la2.change-of-basis",
      to: "la2.eigenvectors",
      note: "In a basis of eigenvectors a matrix becomes diagonal, so eigenvectors are the basis that makes a map simplest.",
    },
  ],
});
