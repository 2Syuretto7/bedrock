import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ex-logarithms",
  title: "Logarithms",
  dek: "Ask the question the other way round: which power of b gives x? That index is the logarithm, the inverse of the exponential function. Its laws are the laws of indices read backwards, and they turn multiplying into adding.",
  minutes: 50,
  teaches: [
    { id: "ex.logarithms", title: "Logarithms: log_b x is the power of b that gives x, the inverse of bˣ" },
    { id: "ex.log-laws", title: "The laws of logarithms: products, quotients, powers and change of base" },
  ],
  requires: ["ex.exponential-functions", "ex.laws", "ex.zero-negative", "ex.roots", "fn.inverse"],
  revisits: ["ex.fractional", "ex.growth-models", "num.scientific-notation", "num.primes", "alg.substitution"],
  links: [
    {
      type: "applies",
      from: "fn.inverse",
      to: "ex.logarithms",
      note: "The logarithm log_b is the inverse function of bˣ: each undoes the other, so its graph is the graph of bˣ reflected in the line y = x.",
    },
    {
      type: "formalises",
      from: "num.scientific-notation",
      to: "ex.logarithms",
      note: "The power of ten in a number's scientific notation is the whole-number part of its logarithm to base 10: 3.2 × 10⁵ has log₁₀ between 5 and 6.",
    },
  ],
});
