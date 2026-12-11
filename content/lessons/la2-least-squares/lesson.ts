import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-least-squares",
  title: "Projections and least squares",
  dek: "When Ax = b has no solution, the next best thing is the x that brings Ax closest to b. That point is the projection of b onto the column space, found by making the error perpendicular to it: the normal equations AᵀAx̂ = Aᵀb.",
  minutes: 50,
  teaches: [
    {
      id: "la2.projection-matrices",
      title:
        "Projection onto the column space of A: p = Ax̂ with P = A(AᵀA)⁻¹Aᵀ, the error b − p perpendicular to the column space, and P² = P = Pᵀ",
    },
    {
      id: "la2.least-squares",
      title:
        "Least squares: when Ax = b has no solution, the x̂ solving AᵀAx̂ = Aᵀb makes the length of b − Ax smallest, and fitting a straight line to data",
    },
  ],
  requires: ["la2.orthogonal-complement", "la2.orthogonal-subspaces", "la.projection", "la.inverse", "la.transpose"],
  revisits: ["la2.complete-solution", "la2.rank", "la2.column-null-space", "la2.change-of-basis", "la.symmetric"],
  links: [
    {
      type: "formalises",
      from: "la.projection",
      to: "la2.projection-matrices",
      note: "Projection onto the line through a, p = (aᵀb / aᵀa)a, is the case of a single column: P = aaᵀ / aᵀa.",
    },
    {
      type: "contrasts",
      from: "la2.complete-solution",
      to: "la2.least-squares",
      note: "The complete solution exists only when b is in the column space; least squares always gives an answer, the exact one when b is in the column space and the closest one when it is not.",
    },
  ],
});
