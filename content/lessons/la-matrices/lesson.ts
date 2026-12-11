import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "la-matrices",
  title: "Matrices as maps",
  dek: "A matrix is a grid of numbers that turns one vector into another: stretching, turning or flattening the plane, or taking the derivative of a polynomial. See a matrix act on a vector in two ways, by rows and by columns, and see why every map that keeps sums and multiples is a matrix.",
  minutes: 45,
  teaches: [
    {
      id: "la.matrix-vector",
      title:
        "A matrix times a vector: an m by n matrix, and Ax as the dot products of the rows with x and as a combination of the columns",
    },
    {
      id: "la.linear-maps",
      title:
        "Matrices as linear maps: A(au + bv) = aAu + bAv, the columns as where the unit vectors land, every linear map a matrix, and turns, reflections, stretches and differentiation as matrices",
    },
  ],
  requires: ["la.vectors", "la.linear-combinations", "la.dot-product", "py.nested"],
  revisits: [
    "la.length",
    "geo.unit-circle",
    "calc.derivative-rules",
    "calc.integral",
    "calc.ftc",
    "fn.composition",
    "fn.reflection",
    "alg.elimination",
  ],
  links: [
    {
      type: "applies",
      from: "la.linear-combinations",
      to: "la.matrix-vector",
      note: "Ax is the combination of A's columns with the entries of x as its numbers, so the vectors Ax can reach are exactly the combinations of the columns.",
    },
    {
      type: "applies",
      from: "calc.derivative-rules",
      to: "la.linear-maps",
      note: "Differentiation takes sums to sums and constant multiples to constant multiples, so on polynomials up to a given degree it is a matrix acting on the vector of coefficients.",
    },
    {
      type: "formalises",
      from: "fn.reflection",
      to: "la.linear-maps",
      note: "Reflecting a graph in an axis changes the sign of one coordinate, which is the linear map whose matrix has a −1 on its diagonal where the coordinate flips.",
    },
  ],
});
