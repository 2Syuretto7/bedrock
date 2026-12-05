import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-quadratics",
  title: "Quadratic graphs",
  dek: "The graph of x² + bx + c is a parabola. Factorise it to find its roots, where it meets the x-axis, and complete the square to find its vertex, its lowest point, with the line of symmetry through it.",
  minutes: 60,
  teaches: [
    { id: "fn.roots", title: "Roots: factorising x² + bx + c, and where the graph meets the x-axis" },
    { id: "fn.vertex", title: "The vertex: completing the square, the least value and the line of symmetry" },
  ],
  requires: ["fn.graph", "alg.expand", "alg.factorise", "alg.linear-equations"],
  revisits: ["fn.function", "alg.like-terms", "alg.substitution", "num.negative-multiplication", "num.identities"],
  links: [
    {
      type: "applies",
      from: "alg.expand",
      to: "fn.vertex",
      note: "Completing the square is expanding (x + p)² read backwards, so every completed square is checked by expanding it again.",
    },
  ],
});
