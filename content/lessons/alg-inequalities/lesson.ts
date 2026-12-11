import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "alg-inequalities",
  title: "Inequalities",
  dek: "Solve inequalities as you solve equations, turning the sign round when you multiply or divide by a negative number. Write their solutions as intervals, and read |x − a| < b as every number within b of a, the way limits are written later on.",
  minutes: 55,
  teaches: [
    { id: "alg.inequalities", title: "Solving linear inequalities, and when the sign turns round" },
    { id: "alg.interval-notation", title: "Sets of solutions on the number line and in interval notation" },
    {
      id: "alg.absolute-inequalities",
      title: "Inequalities with absolute values: |x − a| < b as a distance from a",
    },
  ],
  requires: ["alg.linear-equations", "num.number-line", "num.absolute-value"],
  revisits: [
    "alg.rearrange",
    "alg.forming-equations",
    "num.negative-multiplication",
    "num.integers",
    "py.for",
    "py.range",
    "py.break-continue",
    "py.search",
    "py.boolean-logic",
  ],
  links: [
    {
      type: "applies",
      from: "alg.absolute-inequalities",
      to: "seq.limits",
      note: "A sequence tends to L when, for every tolerance ε, its terms end up within ε of L: |uₙ − L| < ε is an inequality of this kind.",
    },
    {
      type: "contrasts",
      from: "alg.linear-equations",
      to: "alg.inequalities",
      note: "An equation's moves all work on an inequality, except that multiplying or dividing by a negative number turns its sign round.",
    },
  ],
});
