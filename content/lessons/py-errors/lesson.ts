import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-errors",
  title: "Reading error messages",
  dek: "A crash is Python telling you exactly what went wrong and where. Learn to read a traceback from the bottom up, know the common errors on sight, and find the bugs that give no error at all.",
  minutes: 50,
  teaches: [
    {
      id: "py.tracebacks",
      title: "Reading a traceback: the error, the message and the line",
    },
    {
      id: "py.error-types",
      title:
        "The common errors: SyntaxError, NameError, TypeError, ValueError, ZeroDivisionError",
    },
    {
      id: "py.debugging",
      title: "Debugging: from the crash to the cause, and bugs with no error",
    },
  ],
  requires: ["py.strings", "py.conversion", "py.variables"],
  revisits: [
    "py.comments",
    "py.tracing",
    "py.f-strings",
    "num.division-algorithm",
  ],
  tries: [
    {
      id: "err-try-crash",
      fileName: "crash.py",
      code: '# This program crashes on purpose.\nprint("before")\ntotal = 10 / 0\nprint("after")\n',
    },
  ],
});
