import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-closures",
  title: "Closures and decorators",
  dek: "A function made inside another keeps the names around it, even after the outer call has returned: a multiplier that remembers its factor, a counter that remembers its count. Then decorators, functions that take a function and hand back a new one wrapped around it, from a tracer to Python's own cache.",
  minutes: 50,
  teaches: [
    {
      id: "py.closures",
      title:
        "Closures: a function made inside another keeps the outer names, a fresh set for each call, nonlocal to change one, and functions made in a loop that share its name",
    },
    {
      id: "py.decorators",
      title:
        "Decorators: @d above a def means f = d(f), wrappers that pass on *args and **kwargs, the order of several, functools.wraps, and functools.cache",
    },
  ],
  requires: ["py.first-class", "py.star-args", "py.scope", "py.dicts", "py.hashing"],
  revisits: ["py.default-args", "py.recursion", "py.call-stack", "py.dict-loops"],
  links: [
    {
      type: "contrasts",
      from: "py.scope",
      to: "py.closures",
      note: "A function's local names usually vanish when its call returns; a closure keeps the names of the call it was made in for as long as the closure lives.",
    },
    {
      type: "applies",
      from: "py.dict-loops",
      to: "py.decorators",
      note: "The cache in functools is the dictionary of answers already worked out, written once as a decorator so that any function can have one.",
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
