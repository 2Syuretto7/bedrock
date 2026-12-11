import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-sets",
  title: "Sets, hashing and counters",
  dek: "Keep each value once, whatever order it came in: the different words of a text, the users who logged in, the files two runs share. Combine sets with union, intersection and difference, see the hashing that lets a set or a dictionary find a value at once, and why a list cannot be a key. Then count and group with Counter and defaultdict, without checking for a key first.",
  minutes: 55,
  teaches: [
    {
      id: "py.sets",
      title: "Sets: each value once and in no order, adding and removing, and union, intersection and difference",
    },
    {
      id: "py.hashing",
      title:
        "Hashing: which values can be set members and dictionary keys, equal values as one, and why looking up is fast",
    },
    {
      id: "py.counters",
      title: "Counter and defaultdict: counting and grouping without checking for a key first",
    },
  ],
  requires: ["py.dicts", "py.comprehensions", "py.tuples"],
  revisits: ["py.dict-loops", "py.split-join", "py.aliasing", "py.error-types"],
  links: [
    {
      type: "contrasts",
      from: "py.lists",
      to: "py.sets",
      note: "A list keeps its items in order, repeats and all, and finds one by comparing from the start; a set keeps each value once, in no order, and finds it by its hash.",
    },
    {
      type: "applies",
      from: "py.dict-loops",
      to: "py.counters",
      note: "Counting with a dictionary needs a check for each new key; a Counter starts every key at 0 and a defaultdict makes each missing value, so the check goes.",
    },
    {
      type: "applies",
      from: "py.hashing",
      to: "py.dicts",
      note: "A dictionary finds a key's value at once for the reason a set finds a member: it goes to the slot the key's hash picks.",
    },
  ],
  tries: [
    {
      id: "se-try-either",
      fileName: "either.py",
      code: 'a = {"loss", "lr", "step", "grad_norm"}\nb = {"loss", "step", "accuracy"}\nprint(sorted(a ^ b))\nprint(sorted((a - b) | (b - a)))\n',
    },
  ],
});
