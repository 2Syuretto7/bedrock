import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-comprehensions",
  title: "Words and comprehensions",
  dek: "Cut text into a list of words with split and glue a list of strings back into text with join. Then build a new list from an old one in a single line, a list comprehension, keeping only the items a test lets through.",
  minutes: 45,
  teaches: [
    { id: "py.split-join", title: "Text to a list and back: split and join" },
    { id: "py.comprehensions", title: "List comprehensions: a new list from an old one, with a filter" },
  ],
  requires: ["py.lists", "py.list-loops", "py.string-methods", "py.conversion"],
  revisits: ["py.for", "py.range", "py.membership", "py.indexing", "py.slicing", "py.error-types", "py.if"],
  links: [
    {
      type: "applies",
      from: "py.list-loops",
      to: "py.comprehensions",
      note: "A comprehension is the loop that starts with an empty list and appends one item on each pass, written in a single line.",
    },
    {
      type: "applies",
      from: "py.string-methods",
      to: "py.split-join",
      note: "Like upper and strip, split and join are string methods, but they pass between a string and a list of strings.",
    },
  ],
  tries: [
    {
      id: "co-try-words",
      fileName: "words.py",
      code: 'sentence = "the quick brown fox jumps over the lazy dog"\nwords = sentence.split()\nlong = [w for w in words if len(w) > 4]\nprint(len(words), "words")\nprint(" ".join(long))\n',
    },
  ],
});
