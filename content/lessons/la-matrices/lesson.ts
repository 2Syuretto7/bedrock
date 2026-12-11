import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-matrices",
  title: "Matrices and their products",
  dek: "A matrix is a grid of numbers that turns one vector into another: stretching, turning or flattening the plane, or taking the derivative of a polynomial. See a matrix act on a vector in two ways, by rows and by columns, then multiply matrices, which is doing one map after another, and count what a product costs.",
  minutes: 55,
  teaches: [
    {
      id: "la.matrix-vector",
      title:
        "A matrix acting on a vector: an m by n matrix, Ax as the dot products of the rows with x and as a combination of the columns, the columns as where (1, 0, …) and the others land, matrices as maps of the plane, and linearity, A(au + bv) = aAu + bAv, with differentiation and integration of polynomials as matrices",
    },
    {
      id: "la.matrix-multiply",
      title:
        "Matrix multiplication: the entry in row i and column j of AB as row i of A dotted with column j of B, defined only when A's columns match B's rows; AB as doing B and then A; the identity; AB and BA usually different; the associative law; and the cost of a product, mnp multiplications, and the cheaper order for a chain",
    },
  ],
  requires: ["la.vectors", "la.dot-product", "fn.composition", "py.nested"],
  revisits: [
    "calc.derivative-rules",
    "calc.integral",
    "calc.ftc",
    "geo.unit-circle",
    "ds.running-time",
    "ds.big-o",
    "alg.elimination",
  ],
  links: [
    {
      type: "formalises",
      from: "fn.composition",
      to: "la.matrix-multiply",
      note: "Multiplying matrices is composing the maps they stand for: (AB)x = A(Bx), so AB does B first and then A, as f(g(x)) does g first.",
    },
    {
      type: "applies",
      from: "calc.derivative-rules",
      to: "la.matrix-vector",
      note: "Differentiation takes sums to sums and constant multiples to constant multiples, so on polynomials up to a given degree it is a matrix acting on the vector of coefficients.",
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
