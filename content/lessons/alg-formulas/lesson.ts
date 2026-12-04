import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-formulas",
  title: "Formulas and inequalities",
  dek: "Rearrange a formula to make any of its letters the subject, then solve inequalities, which work like equations except for one rule: multiplying or dividing by a negative number turns the sign round.",
  minutes: 55,
  teaches: [
    { id: "alg.rearrange", title: "Changing the subject of a formula" },
    { id: "alg.inequalities", title: "Solving linear inequalities, and when the sign turns round" },
  ],
  requires: ["alg.linear-equations", "alg.factorise", "num.number-line"],
  revisits: [
    "alg.expand",
    "alg.forming-equations",
    "num.negative-multiplication",
    "num.fraction-divide",
    "py.for",
    "py.range",
    "py.break-continue",
    "py.search",
    "py.int-float",
  ],
});
