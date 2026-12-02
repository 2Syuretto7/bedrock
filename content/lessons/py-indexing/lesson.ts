import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-indexing",
  title: "Taking text apart: indexing and slicing",
  dek: "A string is a sequence of characters, each at a numbered position. Pick out one character, cut out a piece, read text backwards, and learn why a string can never be changed in place.",
  minutes: 50,
  teaches: [
    { id: "py.indexing", title: "Indexing a string from the front and from the back" },
    { id: "py.slicing", title: "Slicing: s[start:stop:step]" },
    { id: "py.immutability", title: "Strings cannot be changed, only replaced" },
  ],
  requires: ["py.strings", "py.operators", "num.integers"],
  revisits: [
    "py.exact-fractions",
    "py.float-representation",
    "py.bases",
    "py.comparisons",
    "py.boolean-logic",
    "py.conversion",
    "py.error-types",
    "num.modular",
  ],
  tries: [
    {
      id: "ix-try-index",
      fileName: "index.py",
      code: 'word = "python"\nprint(word[0], word[1], word[-1])\nprint(word[1:4])\nprint(len(word))\n',
    },
  ],
});
