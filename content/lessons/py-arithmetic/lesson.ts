import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-arithmetic",
  title: "Arithmetic in Python",
  dek: "The seven arithmetic operators, the two kinds of number they produce, the order Python works in, and where its sums go wrong.",
  minutes: 50,
  teaches: [
    {
      id: "py.operators",
      title: "The arithmetic operators, including // and %",
    },
    { id: "py.int-float", title: "Whole numbers and decimals: int and float" },
    { id: "py.precedence", title: "Which operation Python does first" },
  ],
  requires: ["py.print", "py.program", "py.literals"],
  revisits: ["num.place-value"],
  tries: [
    {
      id: "ar-try-float",
      fileName: "float.py",
      code: "print(0.1 + 0.2)\nprint(2 ** 100)\n",
    },
  ],
  questions: [
    { id: "ar-recall", kind: "output", code: 'print("3 + 4 =", 3 + 4)\n' },
    {
      id: "ar-division",
      kind: "output",
      code: "print(7 / 2)\nprint(6 / 3)\nprint(7 // 2)\nprint(7 % 2)\n",
    },
    {
      id: "ar-type",
      kind: "choice",
      options: ["`<class 'int'>`", "`<class 'float'>`", "`2`", "`2.0`"],
      code: "print(type(6 / 3))\n",
    },
    { id: "ar-batches", kind: "number" },
    {
      id: "ar-precedence",
      kind: "output",
      code: "print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 3 ** 2)\nprint(-2 ** 2)\n",
    },
    {
      id: "ar-zero",
      kind: "choice",
      options: [
        "It prints `0`",
        "It prints `10`",
        "It prints `nan`",
        "It stops with `ZeroDivisionError`",
      ],
      code: "print(10 % 0)\n",
    },
    {
      id: "ar-write-batches",
      kind: "code",
      fileName: "batches.py",
      starterCode: "# 1000 examples, in batches of 64.\nprint(1000)\n",
      tests: `def test_two_lines():
    expect_equal(output().count("\\n"), 2)


def test_full_batches_then_leftover():
    expect_equal(output(), "15\\n40\\n")
`,
    },
    {
      id: "ar-write-speed",
      kind: "code",
      fileName: "speed.py",
      starterCode:
        "# 150 km in 2.5 hours. Print the average speed in km per hour.\n",
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_speed():
    expect_equal(output(), "60.0\\n")
`,
    },
    {
      id: "ar-write-minutes",
      kind: "code",
      fileName: "minutes.py",
      starterCode:
        '# 200 minutes, as hours and minutes.\nprint("hours", "minutes")\n',
      tests: `def test_mentions_hours_and_minutes():
    expect_equal(output().split()[1::2], ["hours", "minutes"])


def test_hours_and_minutes():
    expect_equal(output(), "3 hours 20 minutes\\n")
`,
    },
    {
      id: "ar-write-interest",
      kind: "code",
      fileName: "interest.py",
      starterCode:
        "# 10000 rupees at 8 per cent a year, for 3 years.\nprint(10000)\n",
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_amount_to_the_paisa():
    expect_equal(output(), "12597.12\\n")
`,
    },
  ],
});
