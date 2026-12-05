import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-mutation",
  title: "Changing a list",
  dek: "Unlike a string, a list can be changed where it stands: replace an item, insert one, pop one off, remove one, sort them all. And because a name only points at a list, two names, or a function's parameter, can share one list, so a change through either shows through both.",
  minutes: 50,
  teaches: [
    {
      id: "py.list-methods",
      title: "Changing a list where it stands: item assignment, insert, pop, remove and sort",
    },
    { id: "py.aliasing", title: "Two names for one list: lists passed to functions, and copies" },
  ],
  requires: ["py.lists", "py.list-loops", "py.parameters", "py.return"],
  revisits: ["py.immutability", "py.string-methods", "py.none", "py.scope", "py.error-types", "py.assignment"],
  links: [
    {
      type: "contrasts",
      from: "py.immutability",
      to: "py.list-methods",
      note: "A string cannot be changed, so its methods hand back a new string; a list's methods change the list itself and mostly hand back None.",
    },
    {
      type: "applies",
      from: "py.parameters",
      to: "py.aliasing",
      note: "A parameter is given the very list its argument names, not a copy, so a function that changes it changes the caller's list.",
    },
  ],
  tries: [
    {
      id: "mu-try-queue",
      fileName: "queue.py",
      code: 'queue = ["Asha", "Ravi", "Meera"]\nqueue.append("Kabir")\nfirst = queue.pop(0)\nprint("Serving", first)\nprint("Still waiting:", queue)\n',
    },
  ],
});
