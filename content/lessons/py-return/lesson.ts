import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-return",
  title: "Return values",
  dek: "Hand a value back with return, so a call can sit inside a calculation or a test. Leave a function the moment its answer is known, and meet None, the value of a function that returns nothing.",
  minutes: 50,
  teaches: [
    { id: "py.return", title: "return hands a value back to the call, unlike print" },
    { id: "py.early-return", title: "return ends the call at once, and a function without one returns None" },
  ],
  requires: ["py.def", "py.parameters"],
  revisits: ["py.none", "py.search", "py.break-continue", "py.comparisons", "py.elif", "py.membership", "num.primes"],
  links: [
    {
      type: "contrasts",
      from: "py.print",
      to: "py.return",
      note: "A print shows a value to the person running the program; a return hands it to the program itself, which can keep it, test it or calculate with it.",
    },
  ],
  tries: [
    {
      id: "rt-try-area",
      fileName: "rooms.py",
      code: 'def floor_area(length, width):\n    return length * width\n\n\nbedroom = floor_area(4, 3)\nhall = floor_area(6, 2)\nprint("Total:", bedroom + hall, "square metres")\n',
    },
  ],
});
