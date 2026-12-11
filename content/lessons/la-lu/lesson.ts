import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-lu",
  title: "LU factorisation",
  dek: "Elimination does its hard work once: keep its multipliers and the matrix becomes a product, A = LU, after which every new right-hand side is solved in a moment. When a row exchange is needed, the same holds for PA.",
  minutes: 45,
  teaches: [
    {
      id: "la.lu",
      title:
        "A = LU: the multipliers below the 1s of L, the pivots on the diagonal of U, L as the inverse of the elimination steps, and PA = LU when rows must be swapped",
    },
    {
      id: "la.lu-solve",
      title:
        "Solving with L and U: Ly = b from the top down, then Ux = y from the bottom up, factoring once in about n³/3 and each new b in about n²",
    },
  ],
  requires: ["la.elimination", "la.elementary-matrices", "la.permutation-matrices", "la.inverse", "la.matrix-multiply"],
  revisits: [
    "la.linear-systems",
    "la.gauss-jordan",
    "la.singular",
    "la.matmul-cost",
    "ds.big-o",
    "py.nested",
    "py.exact-fractions",
  ],
  links: [
    {
      type: "formalises",
      from: "la.elimination",
      to: "la.lu",
      note: "LU factorisation is elimination written down: U is the matrix elimination ends with, and L keeps the multipliers it used, so that A = LU.",
    },
    {
      type: "applies",
      from: "la.elementary-matrices",
      to: "la.lu",
      note: "L is the product of the inverses of the elimination steps, and in that order the multipliers drop into place with no arithmetic at all.",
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
