import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-arguments",
  title: "Defaults and keywords",
  dek: "Give a parameter a value it takes when a call leaves it out, and name parameters in a call so it says what each value is for. Then see exactly how Python matches a call to a definition.",
  minutes: 45,
  teaches: [
    { id: "py.default-args", title: "Default values for parameters" },
    { id: "py.keyword-args", title: "Keyword arguments: naming the parameter in the call" },
  ],
  requires: ["py.parameters", "py.return", "py.scope"],
  revisits: ["py.composition", "py.builtins", "py.f-strings", "py.error-types", "num.percentages", "num.rounding"],
  tries: [
    {
      id: "ar-try-receipt",
      fileName: "receipt.py",
      code: 'def line(item, rupees, qty=1):\n    return f"{item} x{qty}: Rs {rupees * qty}"\n\n\nprint(line("Idli", 30))\nprint(line("Dosa", 60, qty=2))\nprint("Total", 150, sep=": Rs ")\n',
    },
  ],
});
