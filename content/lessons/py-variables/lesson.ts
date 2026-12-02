import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-variables",
  title: "Names and values",
  dek: "Giving values names, why x = x + 1 is an instruction and not an equation, and tracing a program by hand to see exactly what it holds.",
  minutes: 50,
  teaches: [
    { id: "py.variables", title: "Variables: names for values" },
    { id: "py.assignment", title: "Assignment and reassignment" },
    { id: "py.tracing", title: "Tracing a program by hand" },
  ],
  requires: ["py.program", "py.operators", "py.print"],
  revisits: ["num.integers", "py.int-float", "num.place-value"],
  tries: [
    {
      id: "var-try-names",
      fileName: "names.py",
      code: 'price = 120\nquantity = 3\nprint("Total:", price * quantity)\n',
    },
  ],
});
