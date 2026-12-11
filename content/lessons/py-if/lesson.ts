import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-if",
  title: "Choosing a path: if, elif and else",
  dek: "Let a program decide. Run a block only when a condition holds, choose between two paths with else, and pick one of many with elif, where the first true condition wins.",
  minutes: 50,
  teaches: [
    { id: "py.if", title: "Running a block only when a condition holds: if, else and indentation" },
    { id: "py.elif", title: "Choosing one path of many with elif" },
  ],
  requires: ["py.comparisons", "py.boolean-logic", "py.truthiness"],
  revisits: [
    "py.variables",
    "py.f-strings",
    "py.operators",
    "py.membership",
    "py.string-methods",
    "py.none",
    "py.types",
    "py.short-circuit",
    "py.indexing",
    "py.error-types",
    "num.divisibility",
    "num.absolute-value",
  ],
  tries: [
    {
      id: "if-try-indent",
      fileName: "indent.py",
      code: 'x = 5\nif x > 3:\nprint("big")\n',
    },
  ],
});
