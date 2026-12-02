import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "num-integers",
  title: "The integers and the number line",
  dek: "Negative numbers as positions and moves, subtraction as adding the opposite, distance, and why a minus times a minus is forced to be a plus.",
  minutes: 50,
  teaches: [
    { id: "num.integers", title: "Negative numbers and the integers" },
    {
      id: "num.number-line",
      title: "Adding and subtracting as moves on the number line",
    },
    { id: "num.absolute-value", title: "Absolute value as distance" },
    {
      id: "num.negative-multiplication",
      title: "Multiplying with negative numbers",
    },
  ],
  requires: ["num.place-value", "py.operators"],
  revisits: ["num.binary", "py.print"],
  questions: [
    { id: "int-recall", kind: "number" },
    { id: "int-add", kind: "number" },
    { id: "int-subtract", kind: "number" },
    { id: "int-subtract-negative", kind: "number" },
    { id: "int-distance", kind: "number" },
    { id: "int-times", kind: "number" },
    { id: "int-cube", kind: "number" },
    {
      id: "int-always",
      kind: "choice",
      options: [
        "`a - b = b - a`",
        "`a - b = -(b - a)`",
        "`|a - b| = |a| - |b|`",
        "`-(-a) = -a`",
      ],
    },
    {
      id: "int-python",
      kind: "output",
      code: "print(abs(-3) + abs(4))\nprint(5 - -2)\nprint(-7 // 2)\n",
    },
  ],
});
