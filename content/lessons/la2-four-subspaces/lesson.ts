import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-four-subspaces",
  title: "The four fundamental subspaces",
  dek: "Every matrix carries four subspaces: the column space and the null space, and those of its transpose. Elimination finds a basis for each, and one number, the rank, fixes all four dimensions.",
  minutes: 50,
  teaches: [
    {
      id: "la2.column-null-space",
      title:
        "The column space, every Ax, with the pivot columns as a basis, and the null space, every solution of Ax = 0, with the special solutions as a basis",
    },
    {
      id: "la2.rank",
      title: "Rank: the number of pivots, the dimension of the column space, and row rank equal to column rank",
    },
    {
      id: "la2.rank-nullity",
      title:
        "Rank–nullity, r + (n − r) = n, and the four subspaces with their dimensions r, n − r, r and m − r",
    },
  ],
  requires: ["la2.dimension", "la2.basis", "la2.subspaces", "la.elimination", "la.transpose"],
  revisits: ["la2.independence", "la.linear-systems", "la.matrix-vector", "la.lu", "la.singular"],
  links: [
    {
      type: "formalises",
      from: "la.linear-systems",
      to: "la2.column-null-space",
      note: "Ax = b has a solution exactly when b is in the column space of A, and at most one exactly when the null space holds 0 alone.",
    },
    {
      type: "applies",
      from: "la.transpose",
      to: "la2.rank-nullity",
      note: "The row space of A is the column space of Aᵀ and the left null space is the null space of Aᵀ, so the transpose turns two of the four subspaces into the other two.",
    },
  ],
});
