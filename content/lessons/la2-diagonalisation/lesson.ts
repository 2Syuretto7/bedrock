import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la2-diagonalisation",
  title: "Diagonalisation",
  dek: "With a full set of independent eigenvectors as its basis, a matrix becomes diagonal: A = XΛX⁻¹. Then its powers are powers of numbers, and the long run of any process it drives, from Fibonacci numbers to people moving between cities, can be read off its eigenvalues.",
  minutes: 50,
  teaches: [
    {
      id: "la2.diagonalisation",
      title:
        "Diagonalisation, A = XΛX⁻¹ when A has n independent eigenvectors, distinct eigenvalues as enough to guarantee them, and matrices that cannot be diagonalised",
    },
    {
      id: "la2.matrix-powers",
      title:
        "Powers Aᵏ = XΛᵏX⁻¹, the difference equation uₖ₊₁ = Auₖ solved as a sum of cᵢλᵢᵏxᵢ, Fibonacci numbers, and Markov matrices with their steady state",
    },
  ],
  requires: [
    "la2.eigenvectors",
    "la2.characteristic-polynomial",
    "la2.change-of-basis",
    "la.inverse",
    "la.matrix-multiply",
  ],
  revisits: ["la2.independence", "la2.basis", "la2.rank-nullity", "dm.linear-recurrences", "seq.geometric"],
  links: [
    {
      type: "formalises",
      from: "dm.linear-recurrences",
      to: "la2.matrix-powers",
      note: "A recurrence like Fibonacci's is uₖ₊₁ = Auₖ for a 2 by 2 matrix, and the roots of its characteristic equation are that matrix's eigenvalues.",
    },
    {
      type: "applies",
      from: "seq.geometric",
      to: "la2.matrix-powers",
      note: "Along each eigenvector a power of a matrix is a geometric sequence, λ, λ², λ³, …, so uₖ is a sum of geometric sequences.",
    },
  ],
});
