import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-readability",
  title: "Readable code",
  dek: "Code is read many more times than it is written, mostly by people in a hurry. Learn to choose names that say what a thing is, to keep functions small enough to do one job and be tested alone, and to write the comments the code cannot say for itself.",
  minutes: 55,
  teaches: [
    {
      id: "design.naming",
      title:
        "Names that say what a thing is: a variable's name says what its value means, with the unit where it has one, as timeout_seconds; a function's name says what it does or returns; a boolean reads as a question, is_ready or has_labels; the wider a name's scope the more it must say, so a loop index may be i and a module's constant may not; PEP 8 writes functions, variables and modules in snake_case, classes in CapWords, constants in UPPER_CASE, internal names with a leading underscore and a name that would clash with a keyword with a trailing one, as class_; a name that shadows a built-in, such as list, hides it; and a name that lies, a get_ that also changes something, costs more than a dull one",
    },
    {
      id: "design.functions",
      title:
        "Small functions with one job: a function does one thing at one level of detail, so its name can say all of it, and one that needs an and in its name is two; a flag argument that switches between two jobs is two functions; cyclomatic complexity, one plus each if, elif, for, while, except, conditional expression, and and or, counts a function's independent paths and so the tests it needs; guard clauses deal with the odd cases first and return, so the main path is not nested; extracting a function names a step and lets it be tested alone; and command-query separation: a function either changes something or answers a question, never both, since a question asked twice must give the same answer",
    },
    {
      id: "design.comments",
      title:
        "Comments that say why, not what: the code already says what it does, so a comment says why it is so, what a reader could not guess, or what must not be changed; a comment that restates its line adds nothing and goes stale, and a stale comment is believed over the code; a named constant or a well-named function often replaces a comment; commented-out code is deleted, since version control keeps it; a TODO names who or which issue owns it; and Python's tokenizer drops a comment as it reads the file, where a docstring is kept as __doc__",
    },
  ],
  requires: ["design.abstraction", "py.def", "py.comments"],
  revisits: ["design.coupling", "py.early-return", "py.builtins", "py.list-methods", "py.raise", "test.coverage"],
  links: [
    {
      type: "applies",
      from: "py.early-return",
      to: "design.functions",
      note: "Guard clauses are early returns put to work: the odd cases leave first, and the main path runs unnested to the end.",
    },
    {
      type: "applies",
      from: "test.coverage",
      to: "design.functions",
      note: "Cyclomatic complexity counts a function's independent paths, which is about how many tests it takes to cover all its branches.",
    },
    {
      type: "applies",
      from: "py.comments",
      to: "design.comments",
      note: "Python throws a comment away as it reads the file, so what a comment should hold is decided by its readers alone.",
    },
    {
      type: "contrasts",
      from: "design.naming",
      to: "design.comments",
      note: "A name travels with the value everywhere it is used; a comment stays where it was written, so a good name often makes a comment unnecessary.",
    },
  ],
  tries: [
    {
      id: "rd-try-tokens",
      fileName: "comments.py",
      code: "import io\nimport tokenize\n\nsource = '''\nrate = 0.25  # a quarter of the batch\nlabel = \"item #4\"\n# rows are 1-based in the file\n'''\n\ntokens = tokenize.generate_tokens(io.StringIO(source).readline)\nfor t in tokens:\n    if t.type == tokenize.COMMENT:\n        print(t.start[0], t.string)\n",
    },
  ],
});
