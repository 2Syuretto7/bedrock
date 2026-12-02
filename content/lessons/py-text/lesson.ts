import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-text",
  title: "Text and f-strings",
  dek: "Strings in depth: joining and repeating them, turning text into numbers and back, and printing numbers exactly the way you want with f-strings.",
  minutes: 50,
  teaches: [
    {
      id: "py.strings",
      title: "Strings: quotes, escapes, joining, repeating and len",
    },
    { id: "py.conversion", title: "Converting between text and numbers" },
    { id: "py.f-strings", title: "f-strings and number formats" },
  ],
  requires: ["py.variables", "py.assignment", "py.int-float"],
  revisits: ["py.tracing", "num.integers"],
  tries: [
    {
      id: "tx-try-log",
      fileName: "log.py",
      code: 'step = 1200\nloss = 2.314159\nprint(f"step {step} | loss {loss:.3f}")\n',
    },
  ],
});
