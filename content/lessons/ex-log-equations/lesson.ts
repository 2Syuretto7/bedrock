import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ex-log-equations",
  title: "Solving with logarithms",
  dek: "Find an unknown index: how long money takes to double, or how many steps until a rate decays to a tenth, by taking logarithms of both sides. Then meet e, the number that growth added ever more often settles on, and the natural logarithm ln, the one Python's math.log means.",
  minutes: 50,
  teaches: [
    {
      id: "ex.exponential-equations",
      title: "Exponential equations: an unknown index found with logarithms, doubling times and thresholds",
    },
    { id: "ex.natural-log", title: "The number e and the natural logarithm ln: continuous growth, eˣ and ln x" },
  ],
  requires: ["ex.logarithms", "ex.log-laws", "ex.growth-models", "alg.linear-equations", "alg.rearrange"],
  revisits: [
    "ex.exponential-functions",
    "ex.laws",
    "ex.roots",
    "ex.log-scales",
    "num.compound",
    "num.rounding",
    "num.percentages",
  ],
  links: [
    {
      type: "applies",
      from: "ex.log-laws",
      to: "ex.exponential-equations",
      note: "Taking logarithms of both sides of bˣ = c turns the unknown index into a factor, by the power law: x log b = log c.",
    },
    {
      type: "formalises",
      from: "num.compound",
      to: "ex.natural-log",
      note: "Interest of 100 per cent a year added n times a year multiplies by (1 + 1/n)ⁿ, which settles on e as the interest is added ever more often.",
    },
  ],
});
