import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-first-class",
  title: "Functions as values",
  dek: "A function is a value like any other: it can be named, kept in a list or a dictionary, passed to another function and returned from one. Sort and pick by a key with sorted, min and max, by several keys at once, write small functions with lambda, and take any number of arguments with *args and **kwargs.",
  minutes: 55,
  teaches: [
    {
      id: "py.first-class",
      title: "Functions as values: passed, stored and returned, and lambda",
    },
    {
      id: "py.key-functions",
      title: "key= for sorted, min and max, and stable sorting: several keys, descending keys and sorting twice",
    },
    {
      id: "py.star-args",
      title:
        "Any number of arguments: *args and **kwargs, unpacking a list or a dictionary into a call with * and **, and keyword-only parameters",
    },
  ],
  requires: ["py.def", "py.return", "py.list-loops", "py.keyword-args", "py.default-args", "py.tuples"],
  revisits: ["py.sets", "py.counters", "py.dicts", "py.builtins", "py.comprehensions", "py.scope"],
  links: [
    {
      type: "applies",
      from: "fn.function",
      to: "py.first-class",
      note: "A function in mathematics is a thing in its own right, which can be composed or inverted; in Python it is a value, which can be passed, stored and returned.",
    },
    {
      type: "applies",
      from: "py.first-class",
      to: "py.key-functions",
      note: "A key is a function handed to sorted, min or max as a value, which they call once on each item to learn what to compare.",
    },
    {
      type: "contrasts",
      from: "py.keyword-args",
      to: "py.star-args",
      note: "A keyword argument names one parameter the function declares; **kwargs gathers every keyword argument the function does not declare into a dictionary.",
    },
  ],
  tries: [
    {
      id: "fc-try-sort",
      fileName: "sorting.py",
      code: 'runs = [("lr-0.1", 2.31), ("lr-0.01", 1.87), ("lr-0.3", 2.95), ("lr-0.03", 1.87)]\n\ndef loss(run):\n    return run[1]\n\nprint(sorted(runs, key=loss))\nprint(min(runs, key=loss))\nprint(max(runs, key=lambda run: run[1]))\n',
    },
  ],
});
