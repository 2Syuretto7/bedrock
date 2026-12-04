import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-nested-loops",
  title: "Loops inside loops",
  dek: "Put one loop inside another to go through every row and column and every pair, and count how many times the inner body runs, which is how fast the work grows.",
  minutes: 50,
  teaches: [
    { id: "py.nested-loops", title: "Nested loops: the inner loop runs in full for each pass of the outer" },
    { id: "py.loop-counting", title: "Counting how many times a loop body runs" },
  ],
  requires: ["py.for", "py.range", "py.break-continue"],
  revisits: [
    "py.accumulator",
    "py.search",
    "py.while",
    "py.strings",
    "py.f-strings",
    "num.laws",
    "num.scientific-notation",
    "num.estimation",
  ],
  links: [
    {
      type: "applies",
      from: "num.bit-patterns",
      to: "py.loop-counting",
      note: "Two nested loops over b values each run their body b × b times, as there are b × b two-digit patterns in base b: the outer loop picks the first digit, and the inner loop runs through every second one.",
    },
  ],
  tries: [
    {
      id: "nl-try-grid",
      fileName: "grid.py",
      code: 'for row in range(3):\n    line = ""\n    for col in range(5):\n        line = line + str(row * col) + " "\n    print(line)\n',
    },
  ],
});
