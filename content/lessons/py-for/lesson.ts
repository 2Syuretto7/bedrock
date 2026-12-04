import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-for",
  title: "Counting with for and range",
  dek: "Let Python keep the count. Visit every character of a string with for, count with range from a start, up to a stop and by a step, and see why the stop is never reached.",
  minutes: 50,
  teaches: [
    { id: "py.for", title: "for: one pass for each character of a string" },
    { id: "py.range", title: "range(start, stop, step): the numbers a loop counts through" },
  ],
  requires: ["py.while", "py.accumulator", "py.indexing"],
  revisits: [
    "py.if",
    "py.slicing",
    "py.string-methods",
    "py.membership",
    "py.conversion",
    "py.f-strings",
    "py.print",
    "num.divisibility",
    "num.number-line",
  ],
  tries: [
    {
      id: "for-try-range",
      fileName: "counting.py",
      code: 'for i in range(2, 11, 2):\n    print(i, end=" ")\nprint()\nfor ch in "loop":\n    print(ch.upper(), end="")\nprint()\n',
    },
  ],
});
