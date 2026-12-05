import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-lists",
  title: "Lists",
  dek: "Keep many values in one, in order, and reach each by its position, exactly as you index and slice a string. Then build a list a value at a time with append, and sum it, sort it and find its smallest and largest.",
  minutes: 50,
  teaches: [
    { id: "py.lists", title: "A list holds values in order: indexing, slicing, len, + and in" },
    { id: "py.list-loops", title: "Building a list with append in a loop, and sum, min, max and sorted" },
  ],
  requires: ["py.for", "py.indexing", "py.slicing", "py.def"],
  revisits: ["py.range", "py.accumulator", "py.membership", "py.builtins", "py.return", "py.if", "py.error-types"],
  links: [
    {
      type: "applies",
      from: "py.slicing",
      to: "py.lists",
      note: "A list is indexed and sliced by exactly the rules a string is: from 0 at the front, from −1 at the back, and a slice stops before its stop.",
    },
  ],
  tries: [
    {
      id: "ls-try-marks",
      fileName: "marks.py",
      code: 'marks = [72, 85, 64, 90, 58]\n\nprint("First:", marks[0])\nprint("Last two:", marks[-2:])\nprint("Highest:", max(marks))\nprint("Mean:", sum(marks) / len(marks))\n',
    },
  ],
});
