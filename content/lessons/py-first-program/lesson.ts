import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-first-program",
  title: "Your first program",
  dek: "What a program is, how Python runs it one line at a time, and how to make it print exactly what you mean.",
  minutes: 45,
  teaches: [
    {
      id: "py.program",
      title: "A program runs top to bottom, one line at a time",
    },
    { id: "py.print", title: "print shows a value as output" },
    { id: "py.literals", title: "Numbers and text written into a program" },
    { id: "py.comments", title: "Comments, which Python ignores" },
  ],
  requires: [],
  tries: [
    {
      id: "fp-try-hello",
      fileName: "hello.py",
      code: 'print("Hello, world")\n',
    },
    {
      id: "fp-try-quotes",
      fileName: "quotes.py",
      code: 'print(2 + 3)\nprint("2 + 3")\n',
    },
    { id: "fp-try-broken", fileName: "broken.py", code: 'print("Hello)\n' },
  ],
});
