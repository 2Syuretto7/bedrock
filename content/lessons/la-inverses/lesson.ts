import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-inverses",
  title: "Inverses",
  dek: "Some matrices can be undone and some cannot. Find the inverse of a 2 by 2 matrix by formula and of any square matrix by Gauss–Jordan elimination, see why programs solve rather than invert, and tell a singular matrix by its missing pivot and the vector it sends to zero.",
  minutes: 50,
  teaches: [
    {
      id: "la.inverse",
      title:
        "The inverse of a square matrix: A⁻¹A = AA⁻¹ = I, the 2 by 2 inverse from ad − bc, x = A⁻¹b as the one solution of Ax = b, and (AB)⁻¹ = B⁻¹A⁻¹",
    },
    {
      id: "la.gauss-jordan",
      title:
        "Gauss–Jordan elimination on [A | I] to find the inverse, each column of A⁻¹ solving Ax = eⱼ, and why solving beats inverting",
    },
    {
      id: "la.singular",
      title:
        "Singular matrices: a missing pivot, no inverse, columns in a smaller flat space, and some x ≠ 0 with Ax = 0",
    },
  ],
  requires: [
    "la.elimination",
    "la.linear-systems",
    "la.elementary-matrices",
    "la.matrix-multiply",
    "la.matrix-algebra",
    "fn.inverse",
  ],
  revisits: [
    "la.matrix-vector",
    "la.linear-combinations",
    "la.permutation-matrices",
    "la.matmul-cost",
    "dm.injective-surjective",
    "seq.geometric-sum",
    "calc.series-tests",
    "calc.power-series",
    "py.exact-fractions",
  ],
  links: [
    {
      type: "applies",
      from: "fn.inverse",
      to: "la.inverse",
      note: "A matrix's inverse is the inverse function of the map it stands for: it undoes the map, and exists only when no two vectors are sent to the same place.",
    },
    {
      type: "formalises",
      from: "dm.injective-surjective",
      to: "la.singular",
      note: "A square matrix is invertible exactly when its map is injective: a singular matrix sends some x ≠ 0 to the same place as 0.",
    },
    {
      type: "applies",
      from: "seq.geometric-sum",
      to: "la.inverse",
      note: "When the powers of A shrink to zero, (I − A)⁻¹ = I + A + A² + …, the geometric series with a matrix for its ratio.",
    },
  ],
});
