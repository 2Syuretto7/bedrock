import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-equations",
  title: "Linear equations",
  dek: "An equation asks which numbers make two expressions equal. Solve linear ones by doing the same to both sides, see when there is one solution, none or every number, and turn problems in words into equations.",
  minutes: 55,
  teaches: [
    { id: "alg.linear-equations", title: "Solving linear equations by doing the same to both sides" },
    { id: "alg.forming-equations", title: "Forming an equation from a problem, then solving it" },
  ],
  requires: ["alg.expand", "alg.like-terms", "alg.expressions"],
  revisits: [
    "alg.factorise",
    "num.fraction-add",
    "num.lcm",
    "num.percentages",
    "num.percentage-change",
    "num.sharing",
    "py.while",
    "py.for",
    "py.range",
    "py.if",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.search",
      to: "alg.linear-equations",
      note: "A loop can find a whole-number solution by trying values one at a time; solving the equation finds the solution exactly, whole number or not, in a few steps.",
    },
  ],
});
