import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "nm-linear-systems",
  title: "Solving linear systems directly",
  dek: "Plain elimination can lose every digit on a matrix that is perfectly easy. See one exchange of rows put it right, get the solve at half price when the matrix is positive definite, and fit a line without squaring the trouble.",
  minutes: 50,
  teaches: [
    {
      id: "nm.pivoting",
      title: "Partial pivoting, and why it keeps elimination stable",
    },
    {
      id: "nm.cholesky",
      title: "Cholesky factorisation for positive definite systems",
    },
    {
      id: "nm.qr-least-squares",
      title: "Least squares by QR, and why the normal equations square the condition number",
    },
  ],
  requires: [
    "la.elimination",
    "la.lu",
    "la2.positive-definite",
    "la2.least-squares",
    "la2.gram-schmidt",
    "nm.stability",
    "nm.matrix-condition",
  ],
  revisits: [
    "la.lu-solve",
    "la.permutation-matrices",
    "prob.multivariate-normal",
    "nm.cancellation",
    "nm.rounding",
    "nm.formats",
  ],
  links: [
    {
      type: "applies",
      from: "nm.stability",
      to: "nm.pivoting",
      note: "The matrix is easy and the answer is wrong, so the method is to blame. Exchanging rows mends the method and leaves the question alone.",
    },
    {
      type: "applies",
      from: "nm.cholesky",
      to: "prob.multivariate-normal",
      note: "Multiply independent standard normals by the Cholesky factor of a covariance matrix, and they have that covariance.",
    },
    {
      type: "formalises",
      from: "la2.positive-definite",
      to: "nm.cholesky",
      note: "A symmetric matrix is positive definite exactly when it has a Cholesky factor, so trying to make one is the test.",
    },
  ],
  tries: [
    {
      id: "ds-try-normal",
      fileName: "two_ways.py",
      code: 'import math\n\n\ndef dot(u, v):\n    return sum(p * q for p, q in zip(u, v))\n\n\ndef by_normal_equations(first, second, target):\n    a, b, d = dot(first, first), dot(first, second), dot(second, second)\n    e, f = dot(first, target), dot(second, target)\n    det = a * d - b * b\n    if det == 0:\n        return "the matrix is singular"\n    return (e * d - b * f) / det, (a * f - b * e) / det\n\n\ndef by_qr(first, second, target):\n    r11 = math.sqrt(dot(first, first))\n    q1 = [p / r11 for p in first]\n    r12, c1 = dot(q1, second), dot(q1, target)\n    # Take the q1 part out of the second column, and out of the target too.\n    second = [p - r12 * q for p, q in zip(second, q1)]\n    target = [p - c1 * q for p, q in zip(target, q1)]\n    r22 = math.sqrt(dot(second, second))\n    c2 = dot(second, target) / r22\n    x2 = c2 / r22\n    return (c1 - r12 * x2) / r11, x2\n\n\n# Two columns that nearly point the same way, and a target made from 0.3 of one and 0.7 of the other.\nfor e in (1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8):\n    first, second = [1.0, e, 0.0], [1.3, 0.0, e]\n    target = [0.3 * p + 0.7 * q for p, q in zip(first, second)]\n    print("e =", e)\n    print("  normal equations", by_normal_equations(first, second, target))\n    print("  QR              ", by_qr(first, second, target))\n',
    },
  ],
});
