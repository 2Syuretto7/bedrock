import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-try",
  title: "Catching errors",
  dek: "Deal with an error you expect instead of stopping: try a block, catch the error you name with except, keep its message with as, and run code only when nothing went wrong with else, or whatever happened with finally.",
  minutes: 50,
  teaches: [
    { id: "py.try-except", title: "try and except: catching an error by its name, and where the program goes on" },
    { id: "py.else-finally", title: "Several excepts, except ... as, else and finally" },
  ],
  requires: ["py.error-types", "py.conversion", "py.files-read", "py.while"],
  revisits: [
    "py.tracebacks",
    "py.dicts",
    "py.indexing",
    "ex.natural-log",
    "py.accumulator",
    "py.files-write",
    "py.list-loops",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.if",
      to: "py.try-except",
      note: "An if checks before a step that it will work; a try takes the step and deals with the error if one comes, which is the only way when the error cannot be foreseen, as with a line that is not a number.",
    },
    {
      type: "applies",
      from: "py.error-types",
      to: "py.try-except",
      note: "An except names the error it catches by the name its traceback gives, such as ValueError, so knowing which step raises which error says what to catch.",
    },
  ],
  tries: [
    {
      id: "te-try-ask",
      fileName: "ask.py",
      code: 'answers = ["twelve", "1 2", "12"]\nfor text in answers:\n    try:\n        n = int(text)\n    except ValueError:\n        print(repr(text), "is not a whole number")\n    else:\n        print("Thank you:", n)\n        break\n',
    },
  ],
});
