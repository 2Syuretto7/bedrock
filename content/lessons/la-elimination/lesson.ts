import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-elimination",
  title: "Systems of equations and elimination",
  dek: "Many equations in many unknowns are one equation, Ax = b. See what a system asks in two pictures, why it has one solution, none or infinitely many and never two, and then solve any system by elimination: the method every computer uses, a row operation at a time.",
  minutes: 55,
  teaches: [
    {
      id: "la.linear-systems",
      title:
        "Systems of linear equations: m equations in n unknowns written Ax = b, the row picture of lines and planes meeting and the column picture of b as a combination of the columns, and the three possibilities, exactly one solution, none or infinitely many, since two solutions give a whole line of them",
    },
    {
      id: "la.elimination",
      title:
        "Gaussian elimination: row operations, which keep the solutions; the augmented matrix [A | b]; pivots and forward elimination to an upper triangular form; back substitution; a row swap for a zero pivot; reading off a contradiction or a free unknown; and the cost, about n³/3 multiplications",
    },
  ],
  requires: ["la.matrix-vector", "la.linear-combinations", "alg.elimination", "alg.substitution"],
  revisits: [
    "alg.linear-equations",
    "la.vectors",
    "la.matrix-multiply",
    "la.matmul-cost",
    "la.dot-product",
    "ds.big-o",
    "py.exact-fractions",
    "py.float-comparison",
  ],
  links: [
    {
      type: "formalises",
      from: "alg.elimination",
      to: "la.elimination",
      note: "Gaussian elimination is the elimination method for a pair of equations made systematic, for any number of equations and unknowns, so that a computer can carry it out.",
    },
    {
      type: "applies",
      from: "la.matrix-vector",
      to: "la.linear-systems",
      note: "A system of linear equations is the single equation Ax = b, so asking whether it has a solution asks whether b is a combination of the columns of A.",
    },
  ],
  tries: [
    {
      id: "el-try-exact",
      fileName: "exact.py",
      code: 'from fractions import Fraction\n\n\ndef solve(a, b):\n    """Elimination and back substitution on a square system, with no row swaps."""\n    n = len(a)\n    rows = [row[:] + [v] for row, v in zip(a, b)]\n    for c in range(n):\n        for r in range(c + 1, n):\n            m = rows[r][c] / rows[c][c]\n            rows[r] = [x - m * y for x, y in zip(rows[r], rows[c])]\n    x = [0] * n\n    for r in reversed(range(n)):\n        x[r] = (rows[r][n] - sum(rows[r][k] * x[k] for k in range(r + 1, n))) / rows[r][r]\n    return x\n\n\n# Each b is the sum of its row, so the solution is every unknown equal to 1.\nn = 12\nfloats = [[1 / (i + j + 1) for j in range(n)] for i in range(n)]\nprint([round(v, 6) for v in solve(floats, [sum(row) for row in floats])])\nexact = [[Fraction(1, i + j + 1) for j in range(n)] for i in range(n)]\nprint([str(v) for v in solve(exact, [sum(row) for row in exact])])\n',
    },
  ],
});
