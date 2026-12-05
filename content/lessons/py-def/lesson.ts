import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-def",
  title: "Your own functions",
  dek: "Name a piece of code with def and run it whenever you call it. Give it parameters, so each call can hand it different values to work with.",
  minutes: 50,
  teaches: [
    { id: "py.def", title: "Defining a function with def, and calling it" },
    { id: "py.parameters", title: "Parameters and arguments: each call gives the parameters their values" },
  ],
  requires: ["py.if", "py.for", "py.accumulator"],
  revisits: ["py.print", "py.f-strings", "py.builtins", "py.error-types", "py.range", "py.nested-loops"],
  tries: [
    {
      id: "df-try-banner",
      fileName: "banner.py",
      code: 'def banner():\n    print("~" * 12)\n\n\nbanner()\nprint("Monday")\nbanner()\n',
    },
  ],
});
