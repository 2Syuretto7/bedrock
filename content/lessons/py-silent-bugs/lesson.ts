import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-silent-bugs",
  title: "Bugs that raise no error",
  dek: "The bugs that stop nothing and print a wrong answer: numbers kept as text, print where return was meant, a return inside the loop, = where += was meant; then shared state, a default list kept between calls, two names for one list, and a list changed while a loop walks it.",
  minutes: 50,
  teaches: [
    {
      id: "py.silent-bugs",
      title:
        "Wrong answers with no error: numbers kept as text, print where return was meant, a return inside the loop, and = where += was meant",
    },
    {
      id: "py.shared-state",
      title:
        "Shared state: a default list made once and kept between calls, two names for one list, and a list changed while a loop walks it",
    },
  ],
  requires: ["py.default-args", "py.aliasing", "py.return", "py.print-debugging"],
  revisits: [
    "py.conversion",
    "py.comparisons",
    "py.early-return",
    "py.accumulator",
    "py.list-methods",
    "py.none",
    "py.assertions",
    "py.minimal-case",
    "py.float-comparison",
    "py.scope",
  ],
  links: [
    {
      type: "applies",
      from: "py.aliasing",
      to: "py.shared-state",
      note: "A default list is one list that every call without the argument is handed: two names for one list again, this time from call to call.",
    },
    {
      type: "contrasts",
      from: "py.error-types",
      to: "py.silent-bugs",
      note: "A bug that raises an error names its line; a silent one gives a wrong answer and names nothing, so it is found only by checking the answer.",
    },
    {
      type: "applies",
      from: "py.print-debugging",
      to: "py.silent-bugs",
      note: "A repr probe shows the quotes round a number kept as text, the commonest silent bug, where a plain print shows nothing wrong.",
    },
  ],
  tries: [
    {
      id: "sl-try-remove",
      fileName: "remove.py",
      code: "marks = [35, 72, 38, 39, 81, 20]\nfor m in marks:\n    if m < 40:\n        marks.remove(m)\nprint(marks)\n",
    },
  ],
});
