import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-determinants",
  title: "Determinants",
  dek: "One number that says how a square matrix scales area and volume, and whether it can be undone. Find it as a signed area, as the product of the pivots and by expanding in cofactors; learn how row operations change it and why det(AB) = det A det B; and write down an inverse with cofactors.",
  minutes: 55,
  teaches: [
    {
      id: "la.determinant",
      title:
        "The determinant as the signed area or volume the columns span, the factor by which a matrix scales every area, and the product of the pivots",
    },
    {
      id: "la.determinant-rules",
      title:
        "How row operations change it, det(AB) = det A det B, det Aᵀ = det A, det A⁻¹ = 1/det A, and det A = 0 exactly when A is singular",
    },
    {
      id: "la.cofactors",
      title: "Cofactor expansion along any row or column, and the cofactor formula A⁻¹ = Cᵀ/det A",
    },
  ],
  requires: ["la.singular", "la.lu", "la.transpose", "la.elementary-matrices", "la.linear-maps", "geo.area"],
  revisits: [
    "la.inverse",
    "la.gauss-jordan",
    "la.permutation-matrices",
    "la.symmetric",
    "la.matrix-algebra",
    "geo.volume",
    "geo.triangle-area",
    "geo.unit-circle",
    "dm.induction",
    "ds.big-o",
    "py.exact-fractions",
  ],
  links: [
    {
      type: "formalises",
      from: "geo.area",
      to: "la.determinant",
      note: "The determinant is the area of the parallelogram a matrix's columns span, with a sign that says whether the map flips the plane over, so it says how the matrix scales every area.",
    },
    {
      type: "contrasts",
      from: "la.gauss-jordan",
      to: "la.cofactors",
      note: "The cofactor formula writes every entry of A⁻¹ at once, which suits a 2 by 2 matrix or a proof, but for a large matrix Gauss–Jordan takes about n³ multiplications where cofactors take more than n!.",
    },
    {
      type: "formalises",
      from: "la.singular",
      to: "la.determinant-rules",
      note: "Elimination multiplies the determinant by −1 at each swap and leaves it alone otherwise, so det A is ± the product of the pivots, and 0 exactly when a pivot is missing.",
    },
  ],
  tries: [
    {
      id: "det-try-cost",
      fileName: "determinants.py",
      code: 'from fractions import Fraction\n\n\ndef by_cofactors(a):\n    """Expansion along the first row, and how many multiplications it took."""\n    if len(a) == 1:\n        return a[0][0], 0\n    total, count = 0, 0\n    for j in range(len(a)):\n        minor = [row[:j] + row[j + 1:] for row in a[1:]]\n        d, c = by_cofactors(minor)\n        total += (-1) ** j * a[0][j] * d\n        count += c + 1\n    return total, count\n\n\ndef by_pivots(a):\n    """The product of the pivots, the sign changed at each row swap."""\n    m = [[Fraction(x) for x in row] for row in a]\n    n, sign, count = len(m), 1, 0\n    for c in range(n):\n        p = next((r for r in range(c, n) if m[r][c] != 0), None)\n        if p is None:\n            return 0, count\n        if p != c:\n            m[c], m[p] = m[p], m[c]\n            sign = -sign\n        for r in range(c + 1, n):\n            f = m[r][c] / m[c][c]\n            m[r] = [x - f * y for x, y in zip(m[r], m[c])]\n            count += n - c\n    product = sign\n    for c in range(n):\n        product *= m[c][c]\n    return product, count\n\n\nfor n in range(2, 9):\n    a = [[(i * i + 3 * j) % 7 - 3 for j in range(n)] for i in range(n)]\n    d1, c1 = by_cofactors(a)\n    d2, c2 = by_pivots(a)\n    print(n, "same:", d1 == d2, "cofactors:", c1, "pivots:", c2)\n',
    },
  ],
});
