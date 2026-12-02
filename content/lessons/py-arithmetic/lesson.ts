import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-arithmetic",
  title: "Arithmetic in Python",
  dek: "The seven arithmetic operators, the two kinds of number they produce, the order Python works in, and where its sums go wrong.",
  minutes: 50,
  teaches: [
    {
      id: "py.operators",
      title: "The arithmetic operators, including // and %",
    },
    { id: "py.int-float", title: "Whole numbers and decimals: int and float" },
    { id: "py.precedence", title: "Which operation Python does first" },
  ],
  requires: ["py.print", "py.program", "py.literals"],
  revisits: ["num.place-value"],
  tries: [
    {
      id: "ar-try-float",
      fileName: "float.py",
      code: "print(0.1 + 0.2)\nprint(2 ** 100)\n",
    },
  ],
});
