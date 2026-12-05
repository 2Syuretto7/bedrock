import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-dicts",
  title: "Dictionaries",
  dek: "Look a value up by a key instead of a position: a word's count, a student's mark, a setting's value. Add and change pairs, ask before looking with in and get, then loop over a dictionary to count things and to remember answers already worked out.",
  minutes: 50,
  teaches: [
    { id: "py.dicts", title: "Dictionaries: keys and values, looking up, adding and changing, in, get and KeyError" },
    {
      id: "py.dict-loops",
      title: "Looping over a dictionary: keys, values and items, counting, and remembering answers",
    },
  ],
  requires: ["py.lists", "py.list-loops", "py.split-join", "py.membership", "py.recursion"],
  revisits: ["py.error-types", "py.for", "py.if", "py.return", "py.accumulator", "py.call-stack"],
  links: [
    {
      type: "contrasts",
      from: "py.indexing",
      to: "py.dicts",
      note: "A list finds a value by its position, a whole number from 0; a dictionary finds it by a key, such as a word, whatever order the pairs were added in.",
    },
    {
      type: "applies",
      from: "py.recursion",
      to: "py.dict-loops",
      note: "A dictionary of answers already worked out lets a recursive function such as Fibonacci's work each one out only once.",
    },
  ],
  tries: [
    {
      id: "dc-try-counts",
      fileName: "counts.py",
      code: 'text = "to be or not to be"\ntally = {}\nfor w in text.split():\n    tally[w] = tally.get(w, 0) + 1\nprint(tally)\nprint(tally["to"])\n',
    },
  ],
});
