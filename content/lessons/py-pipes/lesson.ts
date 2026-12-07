import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-pipes",
  title: "Pipes and redirection",
  dek: "Send what a command prints into a file or straight into another command: standard output and standard error kept apart, input from a file, the exit status that && and || act on, and pipelines of small filters that sort, count and pick out lines.",
  minutes: 50,
  teaches: [
    {
      id: "py.shell-streams",
      title:
        "Where a program's text goes: standard output, which > and >> send to a file; standard error, kept apart for errors, which 2> sends elsewhere; standard input, which < fills from a file; and the exit status, 0 for success, which && and || act on",
    },
    {
      id: "py.shell-pipes",
      title:
        "Pipes: | sends one command's output into the next command's input, so a line of small filters (grep, sort, uniq, wc -l, head, tail and cut) picks out, orders and counts lines of text",
    },
  ],
  requires: ["py.shell-files", "py.shell-paths", "py.print"],
  revisits: ["py.parse-lines", "py.dicts", "py.try-except", "py.raise", "py.tdd", "py.mutants", "py.split-join"],
  links: [
    {
      type: "applies",
      from: "py.print",
      to: "py.shell-streams",
      note: "Python's print writes to standard output, so whatever a Python program prints can be sent to a file with > or into another command with |; print(..., file=sys.stderr) writes to standard error instead.",
    },
    {
      type: "contrasts",
      from: "py.raise",
      to: "py.shell-streams",
      note: "Inside Python a failure is an exception that travels up the calls; between programs it is a message on standard error and an exit status that is not 0, which is all the shell sees.",
    },
    {
      type: "applies",
      from: "py.dicts",
      to: "py.shell-pipes",
      note: "The pipeline sort | uniq -c counts how often each line comes up, as a dictionary of counts does in Python: the pipeline sorts so that equal lines sit together, and uniq counts each run.",
    },
  ],
  tries: [
    {
      id: "pp-try-filter",
      fileName: "filter.py",
      code: 'import io\nimport sys\n\n\ndef shout(src, dst):\n    for line in src:\n        dst.write(line.upper())\n\n\nlog = io.StringIO("start\\nwarning: disk\\nstop\\n")\nshout(log, sys.stdout)\n',
    },
  ],
});
