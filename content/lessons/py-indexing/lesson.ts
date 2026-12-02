import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-indexing",
  title: "Taking text apart: indexing and slicing",
  dek: "A string is a sequence of characters, each at a numbered position. Pick out one character, cut out a piece, read text backwards, and learn why a string can never be changed in place.",
  minutes: 50,
  teaches: [
    { id: "py.indexing", title: "Indexing a string from the front and from the back" },
    { id: "py.slicing", title: "Slicing: s[start:stop:step]" },
    { id: "py.immutability", title: "Strings cannot be changed, only replaced" },
  ],
  requires: ["py.strings", "py.operators", "num.integers"],
  revisits: [
    "py.exact-fractions",
    "py.float-representation",
    "py.bases",
    "py.comparisons",
    "py.boolean-logic",
    "py.conversion",
    "py.error-types",
    "num.modular",
  ],
  tries: [
    {
      id: "ix-try-index",
      fileName: "index.py",
      code: 'word = "python"\nprint(word[0], word[1], word[-1])\nprint(word[1:4])\nprint(len(word))\n',
    },
  ],
  questions: [
    {
      id: "ix-recall",
      kind: "output",
      code: "from fractions import Fraction\n\nprint(Fraction(6, 8) + Fraction(1, 4))\nprint(1e3 + 0.5)\n",
    },
    {
      id: "ix-index",
      kind: "output",
      code: 'word = "python"\nprint(word[0], word[3], word[-1])\nprint(len(word), word[len(word) - 1])\n',
    },
    {
      id: "ix-error",
      kind: "choice",
      options: ["It prints `a`", "It prints `d`", "It stops with `IndexError`", "It stops with `ValueError`"],
      code: 'word = "data"\nprint(word[4])\n',
    },
    {
      id: "ix-slice",
      kind: "output",
      code: 's = "bedrock"\nprint(s[0:3])\nprint(s[3:])\nprint(s[:-4])\nprint(s[::2])\n',
    },
    {
      id: "ix-reverse",
      kind: "choice",
      options: ["`desserts`", "`stressed`", "`dessert`", "`sdessert`"],
      code: 'print("stressed"[::-1])\n',
    },
    {
      id: "ix-binary",
      kind: "output",
      code: "code = bin(13)\nprint(code)\nprint(code[2:])\nprint(int(code[2:], 2))\n",
    },
    {
      id: "ix-wrap",
      kind: "choice",
      options: ["`T`", "`W`", "`S`", "`F`"],
      code: 'days = "MTWTFSS"\nstart = 5\nprint(days[(start + 10) % 7])\n',
    },
    {
      id: "ix-check",
      kind: "output",
      code: 'filename = "model_v2.pt"\nprint(filename[-3:] == ".pt")\nprint(filename[:5] == "model" and filename[6] == "v")\n',
    },
    {
      id: "ix-immutable",
      kind: "choice",
      options: ["It prints `Bedrock`", "It prints `bedrock`", "It stops with `TypeError`", "It stops with `IndexError`"],
      code: 'name = "bedrock"\nname[0] = "B"\nprint(name)\n',
    },
    {
      id: "ix-write-initials",
      kind: "code",
      fileName: "initials.py",
      starterCode: '# Print the initials, like A.L.\nfirst = "Ada"\nlast = "Lovelace"\n',
      tests: `def test_names_unchanged():
    expect_equal((first, last), ("Ada", "Lovelace"))


def test_initials():
    expect_equal(initials, "A.L.")


def test_line():
    expect_equal(output(), "A.L.\\n")
`,
    },
    {
      id: "ix-write-date",
      kind: "code",
      fileName: "date.py",
      starterCode: '# A date written year-month-day.\ndate = "2026-12-02"\n',
      tests: `def test_parts():
    expect_equal((year, month, day), (2026, 12, 2))


def test_parts_are_ints():
    expect_equal((type(year), type(month), type(day)), (int, int, int))


def test_line():
    expect_equal(output(), "Day 2 of month 12, 2026\\n")
`,
    },
    {
      id: "ix-write-mask",
      kind: "code",
      fileName: "mask.py",
      starterCode: '# Show only the last four digits of a card number.\ncard = "4111222233334444"\n',
      tests: `def test_card_unchanged():
    expect_equal(card, "4111222233334444")


def test_masked():
    expect_equal(masked, "************4444")


def test_line():
    expect_equal(output(), "************4444\\n")
`,
    },
  ],
});
