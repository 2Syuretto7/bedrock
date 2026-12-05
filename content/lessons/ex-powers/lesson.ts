import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "ex-powers",
  title: "Powers and their laws",
  dek: "Write repeated multiplication as a power, and combine powers of one base by adding, taking away and multiplying their indices. Then let the laws decide what a zero or a negative index must mean.",
  minutes: 50,
  teaches: [
    { id: "ex.laws", title: "The laws of indices: multiplying, dividing and raising powers of one base" },
    { id: "ex.zero-negative", title: "Zero and negative indices: a⁰ = 1 and a⁻ⁿ = 1/aⁿ" },
  ],
  requires: ["alg.expressions", "num.scientific-notation", "num.fraction-divide"],
  revisits: [
    "num.prime-factorisation",
    "num.place-value",
    "num.fraction-multiply",
    "num.negative-multiplication",
    "num.order-of-operations",
    "alg.like-terms",
  ],
  links: [
    {
      type: "formalises",
      from: "num.scientific-notation",
      to: "ex.zero-negative",
      note: "Writing 0.001 as 10⁻³ in scientific notation is the rule a⁻ⁿ = 1/aⁿ with a = 10, and 10⁰ = 1 is the rule a⁰ = 1.",
    },
  ],
});
