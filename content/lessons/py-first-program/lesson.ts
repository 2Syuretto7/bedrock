import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-first-program",
  title: "Your first program",
  dek: "What a program is, how Python runs it one line at a time, and how to make it print exactly what you mean.",
  minutes: 45,
  teaches: [
    {
      id: "py.program",
      title: "A program runs top to bottom, one line at a time",
    },
    { id: "py.print", title: "print shows a value as output" },
    { id: "py.literals", title: "Numbers and text written into a program" },
    { id: "py.comments", title: "Comments, which Python ignores" },
  ],
  requires: [],
  tries: [
    {
      id: "fp-try-hello",
      fileName: "hello.py",
      code: 'print("Hello, world")\n',
    },
    {
      id: "fp-try-quotes",
      fileName: "quotes.py",
      code: 'print(2 + 3)\nprint("2 + 3")\n',
    },
    { id: "fp-try-broken", fileName: "broken.py", code: 'print("Hello)\n' },
  ],
  questions: [
    { id: "fp-quotes", kind: "output", code: 'print("7 * 6")\nprint(7 * 6)\n' },
    {
      id: "fp-two-values",
      kind: "output",
      code: 'print("Total:", 4 * 25)\nprint()\nprint("done")\n',
    },
    {
      id: "fp-order",
      kind: "output",
      code: 'print("one")\n# print("two")\nprint("three")  # print("four")\n',
    },
    {
      id: "fp-sep-end",
      kind: "output",
      code: 'print("2026", "12", "02", sep="-")\nprint("Loading", end="...")\nprint("done")\n',
    },
    {
      id: "fp-name-error",
      kind: "choice",
      options: [
        "It prints `Hello`",
        "It prints `hello`",
        "It stops with `NameError`",
        "It stops with `SyntaxError`",
      ],
      code: "print(Hello)\n",
    },
    {
      id: "fp-syntax-error",
      kind: "choice",
      options: [
        "It prints `Hello`",
        "It prints `Hello)`",
        "It stops with `NameError`",
        "It stops with `SyntaxError`",
      ],
      code: 'print("Hello)\n',
    },
    {
      id: "fp-write-lines",
      kind: "code",
      fileName: "lines.py",
      starterCode: "# Write your program below.\n",
      tests: `def test_first_line():
    expect_equal(output().split("\\n")[0], "Bedrock")


def test_all_three_lines():
    expect_equal(output(), "Bedrock\\nLesson 1\\nReady\\n")
`,
    },
    {
      id: "fp-write-seconds",
      kind: "code",
      fileName: "seconds.py",
      starterCode: "# Print the number of seconds in one day.\n",
      tests: `def test_prints_one_line():
    expect_equal(output().count("\\n"), 1)


def test_seconds_in_a_day():
    expect_equal(output(), "86400\\n")
`,
    },
    {
      id: "fp-fix",
      kind: "code",
      fileName: "shopping.py",
      starterCode: `print("Shopping list)
print(eggs)
print("Items:" 3)
`,
      tests: `def test_heading():
    expect_equal(output().split("\\n")[0], "Shopping list")


def test_whole_list():
    expect_equal(output(), "Shopping list\\neggs\\nItems: 3\\n")
`,
    },
  ],
});
