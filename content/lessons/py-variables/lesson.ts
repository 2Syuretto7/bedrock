import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-variables",
  title: "Names and values",
  dek: "Giving values names, why x = x + 1 is an instruction and not an equation, and tracing a program by hand to see exactly what it holds.",
  minutes: 50,
  teaches: [
    { id: "py.variables", title: "Variables: names for values" },
    { id: "py.assignment", title: "Assignment and reassignment" },
    { id: "py.tracing", title: "Tracing a program by hand" },
  ],
  requires: ["py.program", "py.operators", "py.print"],
  revisits: ["num.integers", "py.int-float", "num.place-value"],
  tries: [
    {
      id: "var-try-names",
      fileName: "names.py",
      code: 'price = 120\nquantity = 3\nprint("Total:", price * quantity)\n',
    },
  ],
  questions: [
    { id: "var-recall", kind: "output", code: "print(-7 // 2, 7 % 3)\n" },
    {
      id: "var-update",
      kind: "number",
      code: "x = 5\nx = x + 1\nx = x * x\nx -= 6\n",
    },
    {
      id: "var-trace",
      kind: "output",
      code: "a = 3\nb = a * 2\na = 10\nprint(a, b)\n",
    },
    {
      id: "var-swap",
      kind: "output",
      code: "a = 1\nb = 2\na = b\nb = a\nprint(a, b)\n",
    },
    {
      id: "var-names",
      kind: "choice",
      options: ["`2nd_place`", "`total-cost`", "`learning_rate`", "`class`"],
    },
    {
      id: "var-name-error",
      kind: "choice",
      options: [
        "It prints `10`",
        "It prints `Total`",
        "It stops with `NameError`",
        "It stops with `SyntaxError`",
      ],
      code: "total = 10\nprint(Total)\n",
    },
    {
      id: "var-write-celsius",
      kind: "code",
      fileName: "fever.py",
      starterCode: "celsius = 37\nfahrenheit = 0\nprint(fahrenheit)\n",
      tests: `def test_fahrenheit():
    expect_close(fahrenheit, 98.6)


def test_celsius_unchanged():
    expect_equal(celsius, 37)


def test_prints_it():
    expect_equal(output(), str(fahrenheit) + "\\n")
`,
    },
    {
      id: "var-write-swap",
      kind: "code",
      fileName: "swap.py",
      starterCode:
        'a = "left"\nb = "right"\n# Swap a and b here.\n\nprint(a, b)\n',
      tests: `def test_a_holds_what_b_held():
    expect_equal(a, "right")


def test_b_holds_what_a_held():
    expect_equal(b, "left")
`,
    },
    {
      id: "var-write-steps",
      kind: "code",
      fileName: "steps.py",
      starterCode:
        "w = 2.0\ngrad = 0.5\nlr = 0.1\n# Take three steps, printing w after each.\n",
      tests: `def test_three_lines():
    expect_equal(output().count("\\n"), 3)


def test_after_three_steps():
    expect_close(w, 1.85)


def test_first_step():
    expect_close(float(output().split()[0]), 1.95)
`,
    },
    {
      id: "var-write-digits",
      kind: "code",
      fileName: "digits.py",
      starterCode:
        "n = 4725\nones = 0\ntens = 0\nhundreds = 0\nthousands = 0\nprint(thousands, hundreds, tens, ones)\n",
      tests: `def test_ones():
    expect_equal(ones, 5)


def test_tens():
    expect_equal(tens, 2)


def test_hundreds():
    expect_equal(hundreds, 7)


def test_thousands():
    expect_equal(thousands, 4)
`,
    },
  ],
});
