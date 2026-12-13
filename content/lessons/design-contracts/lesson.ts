import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-contracts",
  title: "Errors and contracts",
  dek: "Every function asks something of its callers and promises something back, whether or not anyone wrote it down. Learn to write those contracts down and check them, to keep a class's data true between calls, and to check input where it enters, raising at once with a message that names the problem, and catching only the errors you can handle.",
  minutes: 50,
  teaches: [
    {
      id: "design.contracts",
      title:
        "Preconditions, postconditions and invariants: a precondition is what a caller must make true before a call, a postcondition what the function promises when it returns, and a class invariant what is true of an object between any two calls of its public methods; together they are the contract, written in the docstring and checked with assert while developing, the invariant in a private method called at the end of each public one; a method that overrides another may weaken the precondition, accepting more, and strengthen the postcondition, promising more, and never the reverse, so every caller of the original still works; and python -O removes every assert, so an assert checks the programmer's own reasoning, never a user's input",
    },
    {
      id: "design.error-design",
      title:
        "Errors at the boundary: failing fast, and which errors to catch: input from a file, a network or a user is checked where it enters, at the boundary, and bad input raises at once, with a message naming the value and what was expected, so the traceback points at the cause; inside the boundary, checked data is trusted; an error is caught only where something useful can be done with it, as narrowly as possible, and never with a bare except, which also catches KeyboardInterrupt and SystemExit; raise ... from keeps the original error as __cause__; an exception class of your own, deriving from the closest built-in, lets callers catch your errors and only yours; and an expected outcome, such as a missing key, may be a return value instead, as dict.get does",
    },
  ],
  requires: ["design.functions", "py.assertions", "py.raise", "py.custom-exceptions"],
  revisits: [
    "py.invariants",
    "py.try-except",
    "py.propagation",
    "py.inheritance",
    "py.decorators",
    "test.logging",
    "test.doubles",
    "design.naming",
  ],
  links: [
    {
      type: "applies",
      from: "py.invariants",
      to: "design.contracts",
      note: "A loop invariant is true before and after every pass; a class invariant is true before and after every public call, and is checked the same way.",
    },
    {
      type: "applies",
      from: "py.inheritance",
      to: "design.contracts",
      note: "An override may accept more and promise more than the method it replaces, never less, so that it can stand anywhere the parent class is used.",
    },
    {
      type: "applies",
      from: "test.logging",
      to: "design.error-design",
      note: "Where an error is caught and handled, logging it with logger.exception keeps the traceback that the handling would otherwise throw away.",
    },
    {
      type: "contrasts",
      from: "design.contracts",
      to: "design.error-design",
      note: "An assert checks a promise the code made to itself, and may be turned off; a raised error checks input the program was given, and never is.",
    },
  ],
  tries: [
    {
      id: "ct-try-cause",
      fileName: "cause.py",
      code: 'class SettingsError(ValueError):\n    pass\n\n\ndef read_port(text):\n    try:\n        return int(text)\n    except ValueError as err:\n        raise SettingsError(f"port must be a whole number, got {text!r}") from err\n\n\ntry:\n    read_port("80a")\nexcept SettingsError as error:\n    print(error)\n    print(type(error.__cause__).__name__)\n',
    },
  ],
});
