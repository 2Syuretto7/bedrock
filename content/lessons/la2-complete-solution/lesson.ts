import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-complete-solution",
  title: "The complete solution to Ax = b",
  dek: "Elimination taken all the way, to pivots of 1 with zeros above and below them, reads off every solution at a glance: one particular solution, plus anything in the null space.",
  minutes: 50,
  teaches: [
    {
      id: "la2.rref",
      title:
        "Reduced row echelon form: every pivot 1 and alone in its column, the pivot columns and free variables, and the special solutions read straight from it",
    },
    {
      id: "la2.complete-solution",
      title:
        "Every solution of Ax = b as one particular solution plus the null space, the condition on b for a solution, and the four cases by rank",
    },
  ],
  requires: ["la2.column-null-space", "la2.rank", "la.elimination", "la.gauss-jordan", "la.linear-systems"],
  revisits: ["la2.rank-nullity", "la2.subspaces", "la.inverse", "la.lu"],
  links: [
    {
      type: "contrasts",
      from: "la.lu",
      to: "la2.rref",
      note: "LU stops at the echelon form U and keeps the multipliers to solve again cheaply, while the reduced form clears above the pivots too and keeps nothing of how it got there.",
    },
    {
      type: "contrasts",
      from: "la.inverse",
      to: "la2.complete-solution",
      note: "An invertible matrix gives the one solution x = A⁻¹b, while a matrix with free variables gives a whole shifted copy of its null space, or nothing at all.",
    },
  ],
});
