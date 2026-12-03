import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-types",
  title: "Types, None and truth",
  dek: "Every value has a type that decides what it can do. Ask Python for it, meet None, the value that means nothing, and learn which values Python counts as true or false.",
  minutes: 50,
  teaches: [
    { id: "py.types", title: "Every value has a type: type and isinstance" },
    { id: "py.none", title: "None, the value that means nothing" },
    { id: "py.truthiness", title: "Truthiness: which values count as false" },
  ],
  requires: ["py.comparisons", "py.boolean-logic", "py.methods"],
  revisits: [
    "py.string-methods",
    "py.membership",
    "py.exact-fractions",
    "py.float-comparison",
    "py.int-float",
    "py.conversion",
    "py.error-types",
    "py.assignment",
  ],
  tries: [
    {
      id: "ty-try-types",
      fileName: "types.py",
      code: 'print(type(42))\nprint(type(4.2))\nprint(type("42"))\nprint(type(None))\nprint(type(print))\n',
    },
  ],
});
