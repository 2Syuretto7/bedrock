import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-parsing",
  title: "Data from files",
  dek: "Turn the lines of a file into data you can work with: split each line into its fields, convert each field to its type, keep the records as tuples in a list, and deal with the lines that are wrong without losing the rest. Then let the csv module read and write the fields that hold commas of their own.",
  minutes: 60,
  teaches: [
    {
      id: "py.parse-lines",
      title: "Parsing lines: splitting a line into fields, converting them, skipping the header, and records as tuples",
    },
    {
      id: "py.bad-lines",
      title: "Bad lines: catching what a bad line raises, counting or numbering the bad lines, and carrying on",
    },
    { id: "py.csv", title: "The csv module: reader, DictReader and writer, and fields with commas in quotes" },
  ],
  requires: ["py.files-read", "py.try-except", "py.tuples", "py.split-join"],
  revisits: [
    "py.imports",
    "py.files-write",
    "py.dicts",
    "py.nested",
    "py.conversion",
    "py.raise",
    "py.propagation",
    "py.dict-loops",
    "py.comprehensions",
    "py.string-methods",
  ],
  links: [
    {
      type: "applies",
      from: "py.tuples",
      to: "py.parse-lines",
      note: "Each line of a table becomes one tuple, its fields in a fixed order, and unpacking gives them names: name, mark = record.",
    },
    {
      type: "applies",
      from: "py.propagation",
      to: "py.bad-lines",
      note: "A function that reads one line raises when the line is bad, and the loop over the lines catches it, so a bad line is counted and the rest are still read.",
    },
  ],
  tries: [
    {
      id: "pa-try-csv",
      fileName: "temps.py",
      code: 'with open("temps.csv", "w") as f:\n    f.write("day,high\\nMon,31\\nTue,33.5\\nWed,\\nThu,30\\n")\n\nwith open("temps.csv") as f:\n    rows = f.read().splitlines()\n\nhighs = []\nfor number, row in enumerate(rows, 1):\n    if number == 1:\n        continue\n    try:\n        day, high = row.split(",")\n        highs.append((day, float(high)))\n    except ValueError:\n        print("line", number, "is bad:", repr(row))\nprint(highs)\n',
    },
  ],
});
