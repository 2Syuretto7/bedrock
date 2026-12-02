import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-methods",
  title: "Methods: the tools a value carries",
  dek: "Every string comes with its own tools for changing case, trimming, replacing, counting and searching. Call them with a dot, chain them together, and test whether one piece of text is inside another.",
  minutes: 50,
  teaches: [
    { id: "py.methods", title: "Methods: functions that belong to a value, called with a dot" },
    { id: "py.string-methods", title: "Everyday string methods: upper, strip, replace, count, find and more" },
    { id: "py.membership", title: "Testing whether text contains a piece with in" },
  ],
  requires: ["py.indexing", "py.comparisons", "py.strings"],
  revisits: [
    "py.slicing",
    "py.immutability",
    "py.boolean-logic",
    "py.imports",
    "py.conversion",
    "py.f-strings",
  ],
  tries: [
    {
      id: "me-try-methods",
      fileName: "methods.py",
      code: 'title = "attention is all you need"\nprint(title.upper())\nprint(title.title())\nprint(title.replace(" ", "_"))\nprint(title.count(" ") + 1)\n',
    },
  ],
  questions: [
    {
      id: "me-recall",
      kind: "output",
      code: 's = "transformer"\nprint(s[:5], s[-4:])\nprint(s[::-1][:3])\n',
    },
    {
      id: "me-case",
      kind: "output",
      code: 's = "Hello, World"\nprint(s.upper())\nprint(s.lower())\nprint(s.replace("World", "Python"))\nprint(s)\n',
    },
    {
      id: "me-brackets",
      kind: "choice",
      options: [
        "It prints `ADA`",
        "It prints `ada`",
        "It prints a description of the method itself, not a result",
        "It stops with `SyntaxError`",
      ],
      code: 'name = "ada"\nprint(name.upper)\n',
    },
    {
      id: "me-strip",
      kind: "choice",
      options: ["`4`", "`5`", "`7`", "`8`"],
      code: 'print(len("  data \\n".strip()))\n',
    },
    {
      id: "me-search",
      kind: "output",
      code: 'text = "banana"\nprint(text.count("a"))\nprint(text.find("n"))\nprint(text.find("z"))\nprint(text.startswith("ban"), text.endswith("na"))\n',
    },
    {
      id: "me-unchanged",
      kind: "output",
      code: 'word = "draft"\nword.upper()\nprint(word)\nword = word.upper()\nprint(word)\n',
    },
    {
      id: "me-chain",
      kind: "output",
      code: 'print(" Model_V2.PT ".strip().lower().replace("_", "-"))\n',
    },
    {
      id: "me-in",
      kind: "output",
      code: 'email = "ada@example.com"\nprint("@" in email)\nprint("gmail" in email)\nprint("ADA" in email.upper())\nprint("z" not in email)\n',
    },
    {
      id: "me-digits",
      kind: "output",
      code: 'print("2026".isdigit(), "20.5".isdigit(), "".isdigit())\n',
    },
    {
      id: "me-write-greet",
      kind: "code",
      fileName: "greet.py",
      starterCode: '# Someone typed their name carelessly.\nname = "   aDA lovelace  "\n',
      tests: `def test_name_unchanged():
    expect_equal(name, "   aDA lovelace  ")


def test_clean():
    expect_equal(clean, "Ada Lovelace")


def test_line():
    expect_equal(output(), "Hello, Ada Lovelace!\\n")
`,
    },
    {
      id: "me-write-extension",
      kind: "code",
      fileName: "extension.py",
      starterCode: '# Find the part of a file name after the dot.\nfilename = "weights.safetensors"\n',
      tests: `def test_filename_unchanged():
    expect_equal(filename, "weights.safetensors")


def test_extension():
    expect_equal(extension, "safetensors")


def test_line():
    expect_equal(output(), "Extension: safetensors\\n")
`,
    },
    {
      id: "me-write-vowels",
      kind: "code",
      fileName: "vowels.py",
      starterCode: '# Count the vowels, capitals included.\ntitle = "Attention Is All You Need"\n',
      tests: `def test_title_unchanged():
    expect_equal(title, "Attention Is All You Need")


def test_vowels():
    expect_equal(vowels, 10)


def test_line():
    expect_equal(output(), "Vowels: 10\\n")
`,
    },
  ],
});
