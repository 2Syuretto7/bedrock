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
  questions: [
    {
      id: "err-recall",
      kind: "output",
      code: 'print(f"{2 / 3:.2f}")\nprint("2 / 3")\n',
    },
    {
      id: "err-traceback-line",
      kind: "number",
      code: 'Traceback (most recent call last):\n  File "train.py", line 7, in <module>\n    print("Epoch " + epoch)\nTypeError: can only concatenate str (not "int") to str\n',
    },
    {
      id: "err-partial",
      kind: "output",
      code: 'print("start")\nx = int("7")\nprint(x * 2)\ny = int("seven")\nprint("end")\n',
    },
    {
      id: "err-syntax",
      kind: "choice",
      options: [
        "It prints `total 7`",
        "It stops with `SyntaxError`",
        "It stops with `TypeError`",
        "It stops with `NameError`",
      ],
      code: 'print("total", (3 + 4)\n',
    },
    {
      id: "err-type",
      kind: "choice",
      options: [
        "It prints `5`",
        "It prints `1`",
        "It stops with `TypeError`",
        "It stops with `ValueError`",
      ],
      code: "print(len(5))\n",
    },
    {
      id: "err-line",
      kind: "number",
      code: 'price = 250\nqty = 4\ntotal = price * qty\nprint("Total: " + total)\n',
    },
    {
      id: "err-cause",
      kind: "number",
      code: 'distance = "42"\ntime = 2\nspeed = distance / time\nprint(speed)\n',
    },
    {
      id: "err-logic",
      kind: "output",
      code: "a = 60\nb = 90\nc = 30\nmean = a + b + c / 3\nprint(mean)\n",
    },
    {
      id: "err-fix-temperature",
      kind: "code",
      fileName: "temperature.py",
      starterCode:
        '# Should print: 25 C is 77.0 F\ncelsius = "25"\nfahrenheit = celsius * 9 / 5 + 32\nprint(f"{celsius} C is {fahrenheit} F")\n',
      tests: `def test_fahrenheit():
    expect_close(fahrenheit, 77.0)


def test_line():
    expect_equal(output(), "25 C is 77.0 F\\n")
`,
    },
    {
      id: "err-fix-average",
      kind: "code",
      fileName: "average.py",
      starterCode:
        '# Should print: Average: 81.7\ntotal = 245\ncount = 3\naverage = total / Count\nprint(f"Average: {average:.1f}")\n',
      tests: `def test_average():
    expect_close(average, 245 / 3)


def test_line():
    expect_equal(output(), "Average: 81.7\\n")
`,
    },
    {
      id: "err-fix-receipt",
      kind: "code",
      fileName: "receipt.py",
      starterCode:
        '# Should print: Total: 50.00\nprice = "12.50"\nquantity = 4\ntotal = int(price) * quantity\nprint(f"Total: {total:.2f}")\n',
      tests: `def test_price_left_as_text():
    expect_equal(price, "12.50")


def test_total():
    expect_close(total, 50.0)


def test_line():
    expect_equal(output(), "Total: 50.00\\n")
`,
    },
    {
      id: "err-fix-minutes",
      kind: "code",
      fileName: "minutes.py",
      starterCode:
        '# Should print: 3 min 20 s\nseconds = 200\nminutes = seconds % 60\nrest = seconds // 60\nprint(f"{minutes} min {rest} s")\n',
      tests: `def test_values():
    expect_equal((minutes, rest), (3, 20))


def test_line():
    expect_equal(output(), "3 min 20 s\\n")
`,
    },
  ],
});
