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
});
