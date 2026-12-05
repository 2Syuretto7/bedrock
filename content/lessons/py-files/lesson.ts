import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-files",
  title: "Reading and writing files",
  dek: "Keep what a program makes after it stops, and read it back: open a file to write, to add to or to read, let a with block close it, and take its text apart a line at a time, newlines and all.",
  minutes: 50,
  teaches: [
    {
      id: "py.files-write",
      title: 'Writing files: open with "w" or "a", write, the newline at the end of each line, and with',
    },
    {
      id: "py.files-read",
      title: "Reading files: read, readlines and a loop over the lines, strip, and FileNotFoundError",
    },
  ],
  requires: ["py.strings", "py.f-strings", "py.for", "py.list-loops"],
  revisits: ["py.string-methods", "py.split-join", "py.conversion", "py.accumulator", "py.error-types", "py.print"],
  links: [
    {
      type: "contrasts",
      from: "py.print",
      to: "py.files-write",
      note: "A print ends what it shows with a newline of its own; a file's write writes exactly the string it is given, so each line's newline must be written too.",
    },
    {
      type: "applies",
      from: "py.string-methods",
      to: "py.files-read",
      note: "Each line read from a file ends in its newline, and strip() is what takes it off before the line is used.",
    },
  ],
  tries: [
    {
      id: "fl-try-notes",
      fileName: "notes.py",
      code: 'with open("notes.txt", "w") as f:\n    f.write("tea\\n")\n    f.write("milk\\n")\n\nwith open("notes.txt") as f:\n    for line in f:\n        print(line)\n',
    },
  ],
});
