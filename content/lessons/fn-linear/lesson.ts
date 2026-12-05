import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "fn-linear",
  title: "Straight-line graphs",
  dek: "A straight line climbs by the same amount for every step across. That amount is its gradient, and with the point where it crosses the y-axis it gives the line's equation, y = mx + c, which you can read, rearrange and find from two points.",
  minutes: 55,
  teaches: [
    { id: "fn.gradient", title: "The gradient of a line: rise over run, the same between any two of its points" },
    { id: "fn.line-equation", title: "The equation of a line, y = mx + c, read and found from a gradient and a point" },
  ],
  requires: ["fn.function", "fn.graph", "alg.linear-equations", "alg.rearrange"],
  revisits: [
    "alg.substitution",
    "alg.elimination",
    "alg.forming-equations",
    "num.ratios",
    "num.proportion",
    "num.fraction-divide",
    "num.negative-multiplication",
  ],
  links: [
    {
      type: "formalises",
      from: "num.proportion",
      to: "fn.gradient",
      note: "Two quantities in direct proportion lie on a straight line through the origin, and the constant of proportion is its gradient.",
    },
    {
      type: "applies",
      from: "alg.elimination",
      to: "fn.line-equation",
      note: "The line through two points comes from two simultaneous equations in m and c, and taking one from the other eliminates c.",
    },
  ],
});
