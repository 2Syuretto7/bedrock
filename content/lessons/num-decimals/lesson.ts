import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-decimals",
  title: "Fractions as decimals",
  dek: "Every fraction is a decimal that either stops or repeats for ever. Learn to tell which from the denominator alone, find the repeating block, and turn a repeating decimal back into a fraction.",
  minutes: 55,
  teaches: [
    { id: "num.fraction-decimal", title: "Fractions and decimals, converted both ways" },
    { id: "num.recurring-decimals", title: "Which fractions stop and which recur, and why" },
    { id: "num.recurring-to-fraction", title: "Turning a recurring decimal into a fraction" },
  ],
  requires: ["num.fractions", "num.prime-factorisation", "num.place-value", "num.division-algorithm"],
  revisits: [
    "num.equivalent-fractions",
    "num.fraction-divide",
    "num.rounding",
    "num.modular",
    "num.binary",
    "py.float-representation",
  ],
});
