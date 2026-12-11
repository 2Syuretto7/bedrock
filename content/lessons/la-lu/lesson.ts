import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-lu",
  title: "LU and the transpose",
  dek: "Elimination does its hard work once: keep its multipliers and the matrix becomes a product, A = LU, after which every new right-hand side is solved in a moment. Then the transpose, which turns rows into columns, moves a matrix across a dot product, and makes the symmetric matrices that statistics and machine learning are full of.",
  minutes: 55,
  teaches: [
    {
      id: "la.lu",
      title:
        "LU factorisation: elimination recorded as A = LU, the multipliers below the 1s on the diagonal of L and the pivots on the diagonal of U; solving Ax = b as Ly = b, top down, then Ux = y, bottom up; factoring once at about n³/3 and solving each new b in about n²; det A as the product of U's diagonal; and PA = LU when rows must be swapped",
    },
    {
      id: "la.transpose",
      title:
        "The transpose: rows turned into columns, (Aᵀ)ᵢⱼ = aⱼᵢ; the dot product as xᵀy; (AB)ᵀ = BᵀAᵀ and (Ax) · y = x · (Aᵀy); symmetric matrices; AᵀA, symmetric, with the dot products of A's columns as its entries; and det Aᵀ = det A",
    },
  ],
  requires: ["la.elimination", "la.inverse", "la.singular", "la.matrix-multiply", "la.dot-product"],
  revisits: ["la.linear-systems", "la.matrix-vector", "la.vectors", "ds.big-o", "py.nested", "py.exact-fractions"],
  links: [
    {
      type: "formalises",
      from: "la.elimination",
      to: "la.lu",
      note: "LU factorisation is elimination written down: U is the matrix elimination ends with, and L keeps the multipliers it used, so that A = LU.",
    },
    {
      type: "applies",
      from: "la.dot-product",
      to: "la.transpose",
      note: "The dot product of two vectors is xᵀy, a row times a column, and the transpose is what moves a matrix from one side of a dot product to the other: (Ax) · y = x · (Aᵀy).",
    },
  ],
  tries: [
    {
      id: "lu-try-reuse",
      fileName: "reuse.py",
      code: '# A = LU, found once by elimination.\nL = [[1, 0, 0], [2, 1, 0], [4, 3, 1]]\nU = [[2, 1, 1], [0, 1, 1], [0, 0, 2]]\nA = [[sum(L[i][k] * U[k][j] for k in range(3)) for j in range(3)] for i in range(3)]\nprint("L times U is", A)\n\n# Each new right-hand side: Ly = b from the top down, then Ux = y from the bottom up.\nfor b in ([4, 10, 24], [1, 0, 0], [0, 2, 8]):\n    y = [0, 0, 0]\n    for i in range(3):\n        y[i] = b[i] - sum(L[i][k] * y[k] for k in range(i))\n    x = [0, 0, 0]\n    for i in (2, 1, 0):\n        x[i] = (y[i] - sum(U[i][k] * x[k] for k in range(i + 1, 3))) / U[i][i]\n    print("b =", b, "y =", y, "x =", x)\n',
    },
  ],
});
