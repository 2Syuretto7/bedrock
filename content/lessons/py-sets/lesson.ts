import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-sets",
  title: "Sets and hashing",
  dek: "Keep each value once, whatever order it came in: the different words of a text, the users who logged in, the files two runs share. Combine sets with union, intersection and difference, then see the hashing that lets a set or a dictionary find a value at once, and why a list cannot be a key.",
  minutes: 50,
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
      from: "py.hashing",
      to: "py.dicts",
      note: "A dictionary finds a key's value at once for the reason a set finds a member: it goes to the slot the key's hash picks.",
    },
  ],
  tries: [
    {
      id: "se-try-shared",
      fileName: "shared.py",
      code: 'first = "the cat sat on the mat".split()\nsecond = "the dog sat by the door".split()\na = set(first)\nb = set(second)\nprint(sorted(a & b))\nprint(sorted(a - b))\nprint(len(a | b))\n',
    },
  ],
});
