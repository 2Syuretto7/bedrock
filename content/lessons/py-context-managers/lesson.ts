import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-context-managers",
  title: "Context managers and exceptions",
  dek: "with makes sure that what is opened is closed, whatever happens in between: a file, a lock, a change to put back. How it works, through __enter__ and __exit__, and how to write your own as a class or as a generator. Then exceptions of your own, in families a caller can catch at the right level, and raise ... from, which keeps the cause.",
  minutes: 50,
  teaches: [
    {
      id: "py.context-managers",
      title: "with: __enter__ and __exit__, and contextlib.contextmanager",
    },
    {
      id: "py.custom-exceptions",
      title: "Exception hierarchies of your own, and raise ... from",
    },
  ],
  requires: ["py.try-except", "py.else-finally", "py.raise", "py.generators", "py.inheritance", "py.classes"],
  revisits: ["py.protocols", "py.files-write", "py.error-types", "py.propagation", "py.decorators", "py.dicts"],
  links: [
    {
      type: "applies",
      from: "py.else-finally",
      to: "py.context-managers",
      note: "A with statement is a try and finally written once, in the manager: its __exit__ is the finally, run however the block ends.",
    },
    {
      type: "applies",
      from: "py.inheritance",
      to: "py.custom-exceptions",
      note: "An except clause catches the class it names and every subclass of it, so a family of exceptions lets a caller choose how much to catch.",
    },
  ],
  tries: [
    {
      id: "cm-try-file",
      fileName: "notes.py",
      code: 'with open("notes.txt", "w") as f:\n    f.write("first line\\n")\n    print("inside:", f.closed)\nprint("after:", f.closed)\n\nwith open("notes.txt") as f:\n    print(f.read())\n',
    },
  ],
});
