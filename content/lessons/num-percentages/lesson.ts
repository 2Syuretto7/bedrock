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
  questions: [
    { id: "pc-recall", kind: "number" },
    { id: "pc-to-fraction", kind: "expression" },
    { id: "pc-left", kind: "number" },
    { id: "pc-sixth", kind: "number" },
    { id: "pc-of", kind: "number" },
    { id: "pc-change", kind: "number" },
    {
      id: "pc-points",
      kind: "choice",
      options: [
        "It rose by 12 percentage points, which is a 15 per cent rise",
        "It rose by 12 percentage points, which is a 12 per cent rise",
        "It rose by 15 percentage points, which is a 12 per cent rise",
        "It rose by 15 percentage points, which is a 15 per cent rise",
      ],
    },
    { id: "pc-multiplier", kind: "number" },
    { id: "pc-reverse", kind: "number" },
    {
      id: "pc-up-down",
      kind: "choice",
      options: [
        "1 per cent lower than at the start",
        "Back where it started",
        "1 per cent higher than at the start",
        "20 per cent lower than at the start",
      ],
    },
    { id: "pc-compound", kind: "number" },
    { id: "pc-times-four", kind: "number" },
    {
      id: "pc-python",
      kind: "output",
      code: "balance = 10000 * 1.08 ** 3\nprint(round(balance, 2))\nprint(f\"{0.375:.1%}\")\n",
    },
  ],
});
