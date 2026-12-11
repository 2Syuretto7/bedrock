import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-low-rank",
  title: "Low-rank approximation",
  dek: "Keep the largest pieces of the SVD and drop the rest: no matrix of that rank comes closer. Invert only the singular values that are not zero: the pseudoinverse, which gives the shortest least-squares solution of any system.",
  minutes: 50,
  teaches: [
    {
      id: "la2.eckart-young",
      title:
        "The best rank-k approximation Aₖ = σ₁u₁v₁ᵀ + … + σₖuₖvₖᵀ, the Eckart–Young theorem, with error σₖ₊₁ in the norm and the dropped σ² summed in the Frobenius norm",
    },
    {
      id: "la2.pseudoinverse",
      title:
        "The pseudoinverse A⁺ = VΣ⁺Uᵀ, and x⁺ = A⁺b, the shortest least-squares solution, even when AᵀA is singular",
    },
  ],
  requires: [
    "la2.svd",
    "la2.svd-geometry",
    "la2.least-squares",
    "la2.projection-matrices",
    "la2.orthogonal-complement",
  ],
  revisits: ["la2.complete-solution", "la2.rank-nullity", "la2.orthonormal", "la2.orthogonal-subspaces", "la.inverse"],
  links: [
    {
      type: "applies",
      from: "la2.svd",
      to: "la2.eckart-young",
      note: "Eckart–Young puts the SVD to use: cutting its sum of rank-one pieces short gives the closest matrix of lower rank.",
    },
    {
      type: "contrasts",
      from: "la.inverse",
      to: "la2.pseudoinverse",
      note: "The inverse exists only for a square matrix with independent columns; the pseudoinverse exists for every matrix, and is the inverse when there is one.",
    },
  ],
});
