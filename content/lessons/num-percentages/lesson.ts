import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-percentages",
  title: "Percentages and growth",
  dek: "Percentages are fractions out of a hundred. Work with them as multipliers, undo a change, tell a percentage from a percentage point, and see how repeated growth compounds.",
  minutes: 55,
  teaches: [
    { id: "num.percentages", title: "Percentages: fractions out of a hundred" },
    { id: "num.percentage-change", title: "Percentage change with multipliers, and undoing it" },
    { id: "num.compound", title: "Repeated percentage change: compound growth" },
  ],
  requires: ["num.fractions", "num.fraction-multiply", "num.ratios", "num.fraction-decimal"],
  revisits: [
    "num.sharing",
    "num.proportion",
    "num.fraction-add",
    "num.recurring-decimals",
    "num.rounding",
    "num.estimation",
    "py.float-representation",
  ],
});
