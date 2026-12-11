import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-matrix-multiply",
  title: "Matrix multiplication",
  dek: "Multiplying matrices is doing one map after another. Work out a product by rows and columns, learn the laws matrices obey and the one they break, AB ≠ BA, and count what a product costs, so that a chain of products is multiplied in the order that takes the least work.",
  minutes: 50,
  teaches: [
    {
      id: "la.matrix-multiply",
      title:
        "Matrix multiplication: entry (i, j) of AB as row i of A dotted with column j of B, defined only when A's columns match B's rows, and AB as doing B then A",
    },
    {
      id: "la.matrix-algebra",
      title:
        "The laws of matrix algebra: (AB)C = A(BC), A(B + C) = AB + AC, the identity and powers, AB and BA usually different, no cancelling, and multiplying in blocks",
    },
    {
      id: "la.matmul-cost",
      title:
        "The cost of a product, mnp multiplications for an m by n times an n by p matrix and n³ for square ones, and the cheapest order for a chain",
    },
  ],
  requires: ["la.matrix-vector", "la.linear-maps", "la.dot-product", "fn.composition", "ds.big-o"],
  revisits: ["geo.unit-circle", "ds.running-time", "dm.linear-recurrences", "alg.expand", "py.nested", "py.raise"],
  links: [
    {
      type: "formalises",
      from: "fn.composition",
      to: "la.matrix-multiply",
      note: "Multiplying matrices is composing the maps they stand for: (AB)x = A(Bx), so AB does B first and then A, as f(g(x)) does g first.",
    },
    {
      type: "contrasts",
      from: "alg.expand",
      to: "la.matrix-algebra",
      note: "Expanding (a + b)² gives a² + 2ab + b² for numbers, but (A + B)² = A² + AB + BA + B² for matrices, and the middle terms join only when AB = BA.",
    },
    {
      type: "applies",
      from: "ds.big-o",
      to: "la.matmul-cost",
      note: "The usual product of two n by n matrices takes n³ multiplications, O(n³): eight times the work each time n doubles.",
    },
    {
      type: "applies",
      from: "la.matrix-algebra",
      to: "dm.linear-recurrences",
      note: "A linear recurrence is one matrix applied again and again: the Fibonacci pairs (Fₙ₊₁, Fₙ) are powers of a 2 by 2 matrix times (1, 0), so repeated squaring finds a far term in a handful of products.",
    },
  ],
  tries: [
    {
      id: "mx-try-order",
      fileName: "order.py",
      code: 'def multiply(a, b):\n    """The product of two matrices given as lists of rows, and how many multiplications it took."""\n    count = 0\n    product = [[0] * len(b[0]) for _ in a]\n    for i in range(len(a)):\n        for j in range(len(b[0])):\n            for k in range(len(b)):\n                product[i][j] += a[i][k] * b[k][j]\n                count += 1\n    return product, count\n\n\nn = 50\na = [[(i + j) % 3 for j in range(n)] for i in range(n)]\nb = [[(i * j) % 5 for j in range(n)] for i in range(n)]\nx = [[1] for _ in range(n)]\n\nab, first = multiply(a, b)\nleft, second = multiply(ab, x)\nprint("(AB)x took", first + second, "multiplications")\n\nbx, first = multiply(b, x)\nright, second = multiply(a, bx)\nprint("A(Bx) took", first + second, "multiplications")\nprint("Same answer:", left == right)\n',
    },
  ],
});
