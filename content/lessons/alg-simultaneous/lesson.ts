import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-simultaneous",
  title: "Simultaneous equations",
  dek: "Two unknowns need two equations, solved together. Solve a pair by substitution or by elimination, see why some pairs have no solution and others infinitely many, and turn two facts in words into a pair.",
  minutes: 55,
  teaches: [
    { id: "alg.substitution", title: "Solving a pair of linear equations by substitution" },
    { id: "alg.elimination", title: "Solving a pair by elimination, and pairs with no solution or many" },
  ],
  requires: ["alg.linear-equations", "alg.rearrange", "alg.forming-equations"],
  revisits: [
    "alg.expand",
    "alg.like-terms",
    "alg.inequalities",
    "num.ratios",
    "py.nested-loops",
    "py.loop-counting",
    "py.search",
    "py.break-continue",
  ],
});
