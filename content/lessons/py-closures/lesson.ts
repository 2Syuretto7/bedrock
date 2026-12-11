import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-closures",
  title: "Closures",
  dek: "A function made inside another keeps the names around it, even after the outer call has returned: a multiplier that remembers its factor, a counter that remembers its count. Then the trap every Python programmer meets once: functions made in a loop that all give the same answer, why they do, and three ways to fix them.",
  minutes: 50,
  teaches: [
    {
      id: "py.closures",
      title: "Closures: a function made inside another keeps the outer names, a fresh set for each call, and nonlocal",
    },
    {
      id: "py.late-binding",
      title: "Functions made in a loop share its variable, and how to fix them",
    },
  ],
  requires: ["py.first-class", "py.star-args", "py.scope", "py.dicts"],
  revisits: ["py.default-args", "py.key-functions", "py.call-stack", "py.dict-loops", "py.aliasing"],
  links: [
    {
      type: "contrasts",
      from: "py.scope",
      to: "py.closures",
      note: "A function's local names usually vanish when its call returns; a closure keeps the names of the call it was made in for as long as the closure lives.",
    },
    {
      type: "applies",
      from: "py.default-args",
      to: "py.late-binding",
      note: "A default value is worked out once, when the function is made, which is why i=i fixes functions made in a loop, and why a list as a default is shared by every call.",
    },
  ],
  tries: [
    {
      id: "cz-try-counter",
      fileName: "counter.py",
      code: "def make_counter():\n    count = 0\n    def tick():\n        nonlocal count\n        count += 1\n        return count\n    return tick\n\na = make_counter()\nb = make_counter()\nprint(a(), a(), a())\nprint(b())\n",
    },
  ],
});
