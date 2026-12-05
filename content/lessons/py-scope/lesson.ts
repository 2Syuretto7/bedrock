import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-scope",
  title: "Where names live",
  dek: "Each call gets names of its own, which vanish when it returns, so a function can be used without knowing what is inside it. Then build programs from small functions that call one another.",
  minutes: 55,
  teaches: [
    { id: "py.scope", title: "Local names belong to one call; global names can be read inside a function" },
    { id: "py.composition", title: "Functions that call functions: a program built from small pieces" },
  ],
  requires: ["py.return", "py.parameters"],
  revisits: ["py.early-return", "py.tracing", "py.assignment", "py.error-types", "py.accumulator", "num.divisibility"],
  tries: [
    {
      id: "sc-try-vowels",
      fileName: "vowels.py",
      code: 'def is_vowel(ch):\n    return ch in "aeiouAEIOU"\n\n\ndef count_vowels(text):\n    count = 0\n    for ch in text:\n        if is_vowel(ch):\n            count = count + 1\n    return count\n\n\nprint(count_vowels("Bedrock teaches Python"))\n',
    },
  ],
});
