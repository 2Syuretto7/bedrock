import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-ratios",
  title: "Ratios and proportion",
  dek: "Compare amounts with ratios, share a total in a given ratio, and use unit rates and proportion to scale anything, from a recipe to a training run.",
  minutes: 50,
  teaches: [
    { id: "num.ratios", title: "Ratios, and their simplest form" },
    { id: "num.sharing", title: "Sharing an amount in a given ratio" },
    { id: "num.proportion", title: "Direct proportion, unit rates and scale" },
  ],
  requires: ["num.fractions", "num.equivalent-fractions", "num.fraction-multiply"],
  revisits: ["num.recurring-to-fraction", "num.gcd", "num.fraction-divide", "num.fraction-decimal"],
  questions: [
    { id: "ra-recall", kind: "expression" },
    { id: "ra-simplify", kind: "choice", options: ["3 : 4", "9 : 12", "4 : 3", "6 : 8"] },
    { id: "ra-part-whole", kind: "expression" },
    { id: "ra-share", kind: "number" },
    { id: "ra-reverse", kind: "number" },
    { id: "ra-unit-ratio", kind: "number" },
    { id: "ra-rate", kind: "number" },
    { id: "ra-best-buy", kind: "choice", options: ["750 g for ₹180", "1.2 kg for ₹276", "They cost the same per gram"] },
    {
      id: "ra-proportional",
      kind: "choice",
      options: [
        "x is 2, 5 and 8; y is 7, 17.5 and 28",
        "x is 1, 2 and 3; y is 3, 5 and 7",
        "x is 2, 4 and 8; y is 4, 16 and 64",
        "x is 10, 20 and 30; y is 30, 20 and 10",
      ],
    },
    { id: "ra-inverse", kind: "number" },
    { id: "ra-scale", kind: "number" },
  ],
});
