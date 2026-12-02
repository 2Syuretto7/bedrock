import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-types",
  title: "Types, None and truth",
  dek: "Every value has a type that decides what it can do. Ask Python for it, meet None, the value that means nothing, and learn which values Python counts as true or false.",
  minutes: 50,
  teaches: [
    { id: "py.types", title: "Every value has a type: type and isinstance" },
    { id: "py.none", title: "None, the value that means nothing" },
    { id: "py.truthiness", title: "Truthiness: which values count as false" },
  ],
  requires: ["py.comparisons", "py.boolean-logic", "py.methods"],
  revisits: [
    "py.string-methods",
    "py.membership",
    "py.exact-fractions",
    "py.float-comparison",
    "py.int-float",
    "py.conversion",
    "py.error-types",
    "py.assignment",
  ],
  tries: [
    {
      id: "ty-try-types",
      fileName: "types.py",
      code: 'print(type(42))\nprint(type(4.2))\nprint(type("42"))\nprint(type(None))\nprint(type(print))\n',
    },
  ],
  questions: [
    {
      id: "ty-recall",
      kind: "output",
      code: 's = "  Learning Rate  "\nprint(s.strip().lower().replace(" ", "_"))\nprint("rate" in s, "Rate" in s)\n',
    },
    {
      id: "ty-types",
      kind: "output",
      code: 'from fractions import Fraction\n\nprint(type(7), type(7.0))\nprint(type("7"), type(7 > 2))\nprint(type(Fraction(7, 2)))\n',
    },
    {
      id: "ty-names",
      kind: "output",
      code: 'x = 5\nprint(type(x))\nx = "five"\nprint(type(x))\n',
    },
    {
      id: "ty-isinstance",
      kind: "output",
      code: 'print(isinstance(3, int), isinstance(3.0, int))\nprint(isinstance(True, int))\nprint(isinstance("3", str))\n',
    },
    {
      id: "ty-float-check",
      kind: "output",
      code: "import math\n\nratio = 0.1 * 3\nprint(type(ratio), ratio == 0.3)\nprint(math.isclose(ratio, 0.3) and isinstance(ratio, float))\n",
    },
    {
      id: "ty-print-none",
      kind: "output",
      code: 'result = print("hi")\nprint(result)\n',
    },
    {
      id: "ty-none-error",
      kind: "choice",
      options: [
        "It prints `ADA`, then `ada`",
        "It stops with `AttributeError`, after printing ADA",
        "It stops with `NameError`, after printing ADA",
        "It prints `ADA`, then `None`",
      ],
      code: 'name = "Ada"\nshout = print(name.upper())\nprint(shout.lower())\n',
    },
    {
      id: "ty-is-none",
      kind: "choice",
      options: ["`True False`", "`True True`", "`False False`", "`None None`"],
      code: "best = None\nprint(best is None, best == 0)\n",
    },
    {
      id: "ty-truthy",
      kind: "output",
      code: 'print(bool(0), bool(7), bool(-1))\nprint(bool(""), bool(" "), bool("0"))\nprint(bool(None), bool(0.0))\n',
    },
    {
      id: "ty-or-default",
      kind: "output",
      code: 'name = ""\nprint(name or "Anonymous")\ncount = 0\nprint(count or 10)\n',
    },
    {
      id: "ty-fix-print",
      kind: "code",
      fileName: "title.py",
      starterCode: '# Should print the tidy title, then its length.\ntitle = "  Bedrock  "\nclean = print(title.strip())\nprint(len(clean))\n',
      tests: `def test_clean():
    expect_equal(clean, "Bedrock")


def test_lines():
    expect_equal(output(), "Bedrock\\n7\\n")
`,
    },
    {
      id: "ty-write-default",
      kind: "code",
      fileName: "signed_in.py",
      starterCode:
        '# Show the nickname if there is one, and the full name if it is empty.\nnickname = ""\nfull_name = "Ada Lovelace"\n',
      tests: `def test_names_unchanged():
    expect_equal((nickname, full_name), ("", "Ada Lovelace"))


def test_shown():
    expect_equal(shown, "Ada Lovelace")


def test_line():
    expect_equal(output(), "Signed in as Ada Lovelace\\n")
`,
    },
    {
      id: "ty-write-convert",
      kind: "code",
      fileName: "convert.py",
      starterCode: '# Text that should hold a whole number.\ntext = "2048"\n',
      tests: `def test_text_unchanged():
    expect_equal(text, "2048")


def test_checked():
    expect_equal(looks_whole, True)


def test_value():
    expect_equal(value, 2048)
    expect_equal(type(value), int)


def test_line():
    expect_equal(output(), "2048 is an int: True\\n")
`,
    },
  ],
});
