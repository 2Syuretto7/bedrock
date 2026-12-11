import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-typing",
  title: "Type hints",
  dek: "Writing down what each name holds and what each function takes and gives: hints for containers, for values that may be None, for unions and for generic functions. Then a type checker, mypy, which reads the hints and the code together without running anything, and how to read what it reports and fix the cause.",
  minutes: 50,
  teaches: [
    {
      id: "py.type-hints",
      title: "Type hints: annotations, Optional, unions and generics",
    },
    {
      id: "py.static-checking",
      title: "Static checking: reading what a type checker reports, and fixing it",
    },
  ],
  requires: [
    "py.types",
    "py.none",
    "py.def",
    "py.return",
    "py.classes",
    "py.protocols",
    "py.generators",
    "py.first-class",
  ],
  revisits: [
    "py.dataclasses",
    "py.error-types",
    "py.comprehensions",
    "py.default-args",
    "py.dicts",
    "py.tuples",
    "py.itertools",
  ],
  links: [
    {
      type: "formalises",
      from: "py.types",
      to: "py.type-hints",
      note: "A type hint writes down, before the program runs, the type that type() would report for a value while it runs.",
    },
    {
      type: "contrasts",
      from: "py.error-types",
      to: "py.static-checking",
      note: "A TypeError is found only when its line runs; a type checker finds the same mistake by reading the code, before anything runs.",
    },
    {
      type: "applies",
      from: "py.protocols",
      to: "py.static-checking",
      note: "A type checker checks a protocol at every call, so a class missing a method is reported long before the method would be called.",
    },
  ],
  tries: [
    {
      id: "th-try-hints",
      fileName: "greet.py",
      code: 'def greet(name: str, times: int = 1) -> str:\n    return ("hello " + name + " ") * times\n\nprint(greet("Asha", 2))\nprint(greet.__annotations__)\n',
    },
  ],
});
