import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-booleans",
  title: "True or false: comparisons and logic",
  dek: "Ask Python questions it answers with True or False. Compare numbers and text, combine the answers with and, or and not, and get ready for programs that decide.",
  minutes: 50,
  teaches: [
    { id: "py.comparisons", title: "Comparisons, and the bool type: True and False" },
    { id: "py.boolean-logic", title: "Combining conditions with and, or and not" },
  ],
  requires: ["py.operators", "py.variables", "py.strings"],
  revisits: ["py.builtins", "py.bases", "py.error-types", "num.modular", "num.divisibility", "num.absolute-value"],
  tries: [
    {
      id: "bo-try-letters",
      fileName: "letters.py",
      code: 'print("a" < "b")\nprint("B" < "a")\nprint(ord("A"), ord("B"), ord("a"))\n',
    },
  ],
});
