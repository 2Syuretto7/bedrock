import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-methods",
  title: "Methods: the tools a value carries",
  dek: "Every string comes with its own tools for changing case, trimming, replacing, counting and searching. Call them with a dot, chain them together, and test whether one piece of text is inside another.",
  minutes: 50,
  teaches: [
    { id: "py.methods", title: "Methods: functions that belong to a value, called with a dot" },
    { id: "py.string-methods", title: "Everyday string methods: upper, strip, replace, count, find and more" },
    { id: "py.membership", title: "Testing whether text contains a piece with in" },
  ],
  requires: ["py.indexing", "py.comparisons", "py.strings"],
  revisits: [
    "py.slicing",
    "py.immutability",
    "py.boolean-logic",
    "py.imports",
    "py.conversion",
    "py.f-strings",
  ],
  tries: [
    {
      id: "me-try-methods",
      fileName: "methods.py",
      code: 'title = "attention is all you need"\nprint(title.upper())\nprint(title.title())\nprint(title.replace(" ", "_"))\nprint(title.count(" ") + 1)\n',
    },
  ],
});
