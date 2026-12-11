import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-subspaces",
  title: "Vector spaces and subspaces",
  dek: "Anything that can be added and scaled by the same eight rules as arrows is a vector space: matrices, polynomials, functions. Inside each sit subspaces, closed under both operations, and every span is one. Linear algebra II is about these spaces and the maps between them.",
  minutes: 45,
  teaches: [
    {
      id: "la2.vector-spaces",
      title:
        "Vector spaces beyond ℝⁿ: the eight rules for adding and scaling, and matrices, polynomials and functions as vectors",
    },
    {
      id: "la2.subspaces",
      title:
        "Subspaces: holding 0 and closed under addition and scaling, the solutions of Ax = 0, and the span of a set as the smallest subspace holding it",
    },
  ],
  requires: ["la.linear-combinations", "la.matrix-algebra", "la.linear-systems"],
  revisits: ["la.vectors", "la.symmetric", "la.matrix-vector", "fn.polynomials", "dm.sets"],
  links: [
    {
      type: "formalises",
      from: "la.vectors",
      to: "la2.vector-spaces",
      note: "A vector space keeps only the rules that lists of numbers obey when they are added and scaled, so polynomials, matrices and functions become vectors too.",
    },
    {
      type: "applies",
      from: "la.linear-systems",
      to: "la2.subspaces",
      note: "The solutions of Ax = 0 always form a subspace, while those of Ax = b with b ≠ 0 never do, since 0 is not among them.",
    },
  ],
});
