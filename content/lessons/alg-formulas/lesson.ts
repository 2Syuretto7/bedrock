import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-formulas",
  title: "Formulas and algebraic fractions",
  dek: "Rearrange a formula to make any of its letters the subject, then work with fractions that have letters in them: simplify them by cancelling factors, add, multiply and divide them, and solve equations with them, checking every answer against the values they leave out.",
  minutes: 50,
  teaches: [
    { id: "alg.rearrange", title: "Changing the subject of a formula" },
    {
      id: "alg.algebraic-fractions",
      title: "Algebraic fractions: simplifying, adding and solving equations with them",
    },
  ],
  requires: ["alg.linear-equations", "alg.factorise", "num.equivalent-fractions", "num.fraction-add"],
  revisits: [
    "alg.expand",
    "alg.forming-equations",
    "num.negative-multiplication",
    "num.fraction-multiply",
    "num.fraction-divide",
    "num.lcm",
    "py.for",
    "py.range",
    "py.int-float",
  ],
  links: [
    {
      type: "applies",
      from: "num.fraction-add",
      to: "alg.algebraic-fractions",
      note: "Algebraic fractions are added exactly as number fractions are, over a common denominator, because the letters are numbers.",
    },
  ],
});
