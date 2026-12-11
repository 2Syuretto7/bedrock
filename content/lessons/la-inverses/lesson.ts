import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-inverses",
  title: "Inverses and determinants",
  dek: "Some matrices can be undone and some cannot. Find the inverse of a matrix, by formula for a 2 by 2 and by elimination for any size, and meet the determinant: one number, the factor by which a matrix scales areas, which is 0 exactly when the matrix flattens space and nothing can undo it.",
  minutes: 55,
  teaches: [
    {
      id: "la.inverse",
      title:
        "The inverse of a square matrix: A⁻¹A = AA⁻¹ = I, the 2 by 2 inverse from ad − bc, the inverse by elimination on [A | I], x = A⁻¹b as the one solution of Ax = b, (AB)⁻¹ = B⁻¹A⁻¹, and why programs solve systems rather than invert",
    },
    {
      id: "la.singular",
      title:
        "Determinants and singular matrices: ad − bc as the signed area of the parallelogram the columns span, the 3 by 3 determinant by cofactors and as the product of the pivots, how row operations change it, det(AB) = det A det B, and a singular matrix, with determinant 0, a column without a pivot, and some x ≠ 0 with Ax = 0",
    },
  ],
  requires: ["la.elimination", "la.linear-systems", "la.matrix-multiply", "fn.inverse", "geo.area"],
  revisits: [
    "la.matrix-vector",
    "la.vectors",
    "dm.functions",
    "py.exact-fractions",
    "ds.big-o",
    "geo.unit-circle",
    "geo.volume",
    "calc.series-tests",
    "calc.power-series",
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
      from: "geo.area",
      to: "la.singular",
      note: "The determinant is the area of the parallelogram a matrix's columns span, with a sign that says whether the map flips the plane over, so it says how the matrix scales every area.",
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
