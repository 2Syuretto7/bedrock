import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-json",
  title: "Saving data as JSON",
  dek: "Save lists and dictionaries to a file and get them back as they were, with the json module: what JSON can hold, what comes back changed, and logs that keep one JSON record a line.",
  minutes: 50,
  teaches: [
    {
      id: "py.json",
      title: "json.dumps and json.loads, json.dump and json.load: what JSON holds, and what comes back changed",
    },
    {
      id: "py.json-lines",
      title: "JSON lines: a log of one JSON record a line, appended as it goes and read back a line at a time",
    },
  ],
  requires: ["py.parse-lines", "py.dicts", "py.files-write", "py.nested"],
  revisits: [
    "py.csv",
    "py.bad-lines",
    "py.tuples",
    "py.dict-loops",
    "py.none",
    "py.try-except",
    "py.files-read",
    "py.raise",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.parse-lines",
      to: "py.json",
      note: "A CSV line holds only text, to be split and converted a field at a time; JSON keeps numbers, True, None, lists and dictionaries as they were.",
    },
    {
      type: "applies",
      from: "py.files-write",
      to: "py.json-lines",
      note: 'Opening a log with "a" and writing one JSON record and a newline at each step adds a line and leaves the lines before it as they were.',
    },
  ],
  tries: [
    {
      id: "js-try-log",
      fileName: "log.py",
      code: 'import json\n\nwith open("log.jsonl", "w") as f:\n    for step, loss in [(1, 2.5), (2, 1.9), (3, 1.4)]:\n        f.write(json.dumps({"step": step, "loss": loss}) + "\\n")\n    f.write(\'{"step": 4, "lo\')\n\nwith open("log.jsonl") as f:\n    for line in f:\n        try:\n            print(json.loads(line))\n        except json.JSONDecodeError:\n            print("broken:", repr(line))\n',
    },
  ],
});
