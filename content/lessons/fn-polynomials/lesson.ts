import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-polynomials",
  title: "Quadratic graphs and polynomials",
  dek: "Complete the square to put a parabola in vertex form and read off its lowest or highest point and its line of symmetry. Then meet polynomials of any degree, whose ends follow their leading term, and the factor theorem: p(a) = 0 exactly when x − a is a factor.",
  minutes: 60,
  teaches: [
    { id: "fn.vertex", title: "The vertex form: the least or greatest value, and the line of symmetry" },
    { id: "fn.polynomials", title: "Polynomials: degree, the shape of the graph at the ends, and roots" },
    { id: "fn.factor-theorem", title: "The factor theorem: p(a) = 0 exactly when x − a is a factor" },
  ],
  requires: ["fn.graph", "fn.roots", "fn.quadratic-formula", "alg.expand", "alg.factorise"],
  revisits: [
    "fn.function",
    "fn.discriminant",
    "alg.like-terms",
    "alg.substitution",
    "alg.elimination",
    "num.negative-multiplication",
    "num.divisibility",
    "num.identities",
  ],
  links: [
    {
      type: "applies",
      from: "alg.expand",
      to: "fn.vertex",
      note: "Vertex form is a completed square, which is expanding (x − h)² read backwards, so every vertex form is checked by expanding it again.",
    },
    {
      type: "applies",
      from: "fn.roots",
      to: "fn.factor-theorem",
      note: "A quadratic with roots r and s is (x − r)(x − s); the factor theorem says the same of every polynomial, of any degree.",
    },
    {
      type: "applies",
      from: "num.divisibility",
      to: "fn.factor-theorem",
      note: "A whole-number root of a polynomial with whole-number coefficients and leading coefficient 1 divides its constant term, so only its divisors need trying.",
    },
  ],
});
