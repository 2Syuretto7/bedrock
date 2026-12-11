import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-scope",
  title: "Where names live and how calls fill them",
  dek: "Each call gets names of its own, which vanish when it returns, so a function can be used without knowing what is inside it. Build programs from small functions that call one another, then give parameters values of their own and name arguments in a call.",
  minutes: 60,
  teaches: [
    { id: "py.scope", title: "Local names belong to one call; global names can be read inside a function" },
    { id: "py.composition", title: "Functions that call functions: a program built from small pieces" },
    { id: "py.default-args", title: "Default values for parameters" },
    { id: "py.keyword-args", title: "Keyword arguments: naming the parameter in the call" },
  ],
  requires: ["py.return", "py.parameters"],
  revisits: [
    "py.early-return",
    "py.tracing",
    "py.assignment",
    "py.error-types",
    "py.accumulator",
    "py.builtins",
    "py.f-strings",
    "num.divisibility",
    "num.percentages",
    "num.rounding",
  ],
  tries: [
    {
      id: "sc-try-vowels",
      fileName: "vowels.py",
      code: 'def is_vowel(ch):\n    return ch in "aeiouAEIOU"\n\n\ndef count_vowels(text):\n    count = 0\n    for ch in text:\n        if is_vowel(ch):\n            count = count + 1\n    return count\n\n\nprint(count_vowels("Bedrock teaches Python"))\n',
    },
    {
      id: "ar-try-receipt",
      fileName: "receipt.py",
      code: 'def line(item, rupees, qty=1):\n    return f"{item} x{qty}: Rs {rupees * qty}"\n\n\nprint(line("Idli", 30))\nprint(line("Dosa", 60, qty=2))\nprint("Total", 150, sep=": Rs ")\n',
    },
  ],
});
