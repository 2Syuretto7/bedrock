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
});
