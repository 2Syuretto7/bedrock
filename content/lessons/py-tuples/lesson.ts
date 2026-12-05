import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-tuples",
  title: "Tuples and nested data",
  dek: "Keep a fixed group of values together in a tuple, unpack it into names, and return several values at once. Then put lists and dictionaries inside one another, to hold a table, a list of records or a tree, and read them with two indexes, a comprehension or a recursive function.",
  minutes: 50,
  teaches: [
    { id: "py.tuples", title: "Tuples: fixed groups of values, unpacking, several values returned, enumerate and zip" },
    { id: "py.nested", title: "Nested data: lists of lists, lists of dictionaries, and indexing twice" },
  ],
  requires: [
    "py.lists",
    "py.list-methods",
    "py.aliasing",
    "py.comprehensions",
    "py.split-join",
    "py.dicts",
    "py.dict-loops",
    "py.recursion",
    "py.types",
  ],
  revisits: [
    "py.immutability",
    "py.call-stack",
    "py.return",
    "py.error-types",
    "py.range",
    "py.slicing",
    "py.indexing",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.lists",
      to: "py.tuples",
      note: "A list can grow, shrink and change; a tuple is fixed once made, which suits a group whose size never changes, such as a point (x, y).",
    },
    {
      type: "applies",
      from: "py.aliasing",
      to: "py.nested",
      note: "A row of a table is a list, and [[0] * 3] * 3 makes three names for one row, so a change to one row shows in all three.",
    },
  ],
  tries: [
    {
      id: "tp-try-table",
      fileName: "table.py",
      code: 'lines = "Asha,91\\nRavi,78\\nMeera,85"\nrows = []\nfor line in lines.split("\\n"):\n    name, mark = line.split(",")\n    rows.append((name, int(mark)))\nprint(rows)\nfor name, mark in rows:\n    print(name, mark >= 80)\n',
    },
  ],
});
