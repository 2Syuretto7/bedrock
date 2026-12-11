import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-generators",
  title: "Iterators and generators",
  dek: "What a for loop asks of the thing it loops over, and why some things can be looped over only once. Then generators, functions that pause at each yield and hand out their values one at a time, only as they are wanted: endless sequences and pipelines that never hold a whole file. Then itertools, the standard tools for counting, slicing, chaining, grouping and combining them.",
  minutes: 55,
  teaches: [
    {
      id: "py.iterators",
      title:
        "Iterators: iter and next, StopIteration, what a for loop does underneath, iterators used up after one pass, and the lazy iterators that zip, map, filter and enumerate return",
    },
    {
      id: "py.generators",
      title:
        "Generators: functions with yield that pause and resume, generator expressions, and pipelines of generators",
    },
    {
      id: "py.itertools",
      title: "itertools: count, islice, chain, groupby, product, accumulate and takewhile",
    },
  ],
  requires: ["py.classes", "py.special-methods", "py.container-protocol", "py.comprehensions", "py.for"],
  revisits: [
    "py.closures",
    "py.first-class",
    "py.files-read",
    "py.try-except",
    "py.sets",
    "py.protocols",
    "py.key-functions",
  ],
  links: [
    {
      type: "applies",
      from: "py.container-protocol",
      to: "py.iterators",
      note: "A for loop calls two special methods: __iter__ once, for an iterator, and then __next__ until StopIteration, so any class with both can be looped over.",
    },
    {
      type: "contrasts",
      from: "py.comprehensions",
      to: "py.generators",
      note: "A list comprehension makes every item at once and keeps them all; the same words in round brackets make a generator, which makes each item only when asked and keeps none.",
    },
    {
      type: "applies",
      from: "py.key-functions",
      to: "py.itertools",
      note: "The groupby function takes a key function as sorted does, and only groups neighbours, so sorting by the same key first gives one group for each key.",
    },
    {
      type: "contrasts",
      from: "py.closures",
      to: "py.generators",
      note: "Both keep a function's local names alive after it hands back a value; a closure starts afresh on each call, while a generator carries on from the yield where it paused.",
    },
  ],
  tries: [
    {
      id: "gn-try-fibonacci",
      fileName: "fibonacci.py",
      code: "from itertools import islice\n\n\ndef fibonacci():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n\n\nprint(list(islice(fibonacci(), 10)))\n",
    },
  ],
});
