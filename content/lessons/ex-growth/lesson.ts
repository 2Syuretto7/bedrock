import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ex-growth",
  title: "Exponential growth and decay",
  dek: "Let the index be the variable: the function bˣ multiplies by the same factor at every step, so it grows or decays, and its graph moves and turns over by the rules for any graph. Then model a quantity that doubles, halves or changes by a fixed percentage over time.",
  minutes: 50,
  teaches: [
    {
      id: "ex.exponential-functions",
      title: "The exponential function bˣ: its graph, growth and decay, and its graph moved and reflected",
    },
    { id: "ex.growth-models", title: "Growth and decay models: A = A₀bᵗ, growth factors, doubling time and half-life" },
  ],
  requires: ["ex.fractional", "ex.zero-negative", "fn.graph", "fn.translation", "fn.reflection", "num.compound"],
  revisits: ["ex.laws", "num.percentage-change", "num.percentages", "fn.function"],
  links: [
    {
      type: "formalises",
      from: "num.compound",
      to: "ex.growth-models",
      note: "Compound growth of r per cent a year is the model A = A₀ × (1 + r/100)ᵗ, an exponential function of the number of years.",
    },
    {
      type: "contrasts",
      from: "fn.line-equation",
      to: "ex.exponential-functions",
      note: "A straight line adds the same amount at every step of 1 in x; an exponential function multiplies by the same factor.",
    },
  ],
});
