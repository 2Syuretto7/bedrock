import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-quadratics",
  title: "Quadratic equations",
  dek: "Solve ax² + bx + c = 0 every way there is: factorise it when two numbers multiply and add as you need, complete the square when they do not, and use the formula that completing the square gives. Its discriminant, b² − 4ac, says beforehand whether there are two roots, one or none.",
  minutes: 60,
  teaches: [
    { id: "fn.roots", title: "Roots: factorising x² + bx + c, and where the graph meets the x-axis" },
    { id: "fn.quadratic-formula", title: "Completing the square, and the quadratic formula it gives" },
    { id: "fn.discriminant", title: "The discriminant b² − 4ac: two roots, one or none" },
  ],
  requires: ["fn.graph", "alg.expand", "alg.factorise", "alg.linear-equations"],
  revisits: [
    "fn.function",
    "alg.like-terms",
    "alg.substitution",
    "alg.rearrange",
    "alg.inequalities",
    "num.negative-multiplication",
    "num.identities",
    "num.fraction-add",
  ],
  links: [
    {
      type: "applies",
      from: "alg.expand",
      to: "fn.quadratic-formula",
      note: "Completing the square is expanding (x + p)² read backwards, so every completed square is checked by expanding it again.",
    },
    {
      type: "formalises",
      from: "fn.roots",
      to: "fn.quadratic-formula",
      note: "Factorising finds the roots only when the numbers are kind; the formula finds them for every quadratic, and agrees with factorising whenever both work.",
    },
  ],
});
