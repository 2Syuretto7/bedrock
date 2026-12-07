import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-cli",
  title: "Programs with a command line",
  dek: "Give a Python program what to work on when you start it: the words of its command line in sys.argv, then argparse, which reads positional arguments, options with types and defaults, and on-off flags, writes the help, and stops the program with a clear message when the command line is wrong.",
  minutes: 50,
  teaches: [
    {
      id: "py.argv",
      title:
        "sys.argv: the list of words a program was started with, the program's own path first, each a string, as the shell split them at spaces, quotes keeping words together",
    },
    {
      id: "py.argparse",
      title:
        "argparse: positional arguments and --options with a type and a default, store_true flags, -h written for you, dashes in names read as underscores, and usage errors that end the program with status 2",
    },
  ],
  requires: ["py.shell-streams", "py.imports", "py.indexing", "py.conversion"],
  revisits: [
    "py.shell-paths",
    "py.shell-pipes",
    "py.tdd",
    "py.mutants",
    "py.builtin-fixtures",
    "py.pytest-raises",
    "py.files-read",
  ],
  links: [
    {
      type: "applies",
      from: "py.conversion",
      to: "py.argv",
      note: "Every word in sys.argv is a string, even 3, so a number from the command line has to be turned into one with int or float before any arithmetic.",
    },
    {
      type: "applies",
      from: "py.pytest-raises",
      to: "py.argparse",
      note: "When the command line is wrong, argparse ends the program by raising SystemExit, so a test of a main(argv) function checks a bad command line with pytest.raises(SystemExit).",
    },
    {
      type: "applies",
      from: "py.shell-streams",
      to: "py.argparse",
      note: "A usage error goes to standard error with exit status 2, so a pipeline or an && after the program sees the failure, and nothing wrong goes down the pipe.",
    },
  ],
  tries: [
    {
      id: "cl-try-main",
      fileName: "repeat.py",
      code: 'import argparse\n\n\ndef main(argv):\n    parser = argparse.ArgumentParser(prog="repeat.py")\n    parser.add_argument("word")\n    parser.add_argument("--times", type=int, default=2)\n    args = parser.parse_args(argv)\n    print(" ".join([args.word] * args.times))\n\n\nmain(["echo"])\nmain(["hi", "--times", "4"])\n',
    },
  ],
});
