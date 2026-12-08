import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for First programs: four short programs written
 * from a blank file or a broken one, each marked by its tests, as a
 * lesson's code questions are.
 */
export const python1: CapstoneSpec = {
  id: "python-1",
  kind: "mini",
  title: "Programs that pay their way",
  module: "python-1",
  closes: [
    "py.program",
    "py.print",
    "py.literals",
    "py.comments",
    "py.operators",
    "py.int-float",
    "py.precedence",
    "py.variables",
    "py.assignment",
    "py.tracing",
    "py.strings",
    "py.conversion",
    "py.f-strings",
    "py.tracebacks",
    "py.error-types",
    "py.debugging",
    "py.builtins",
    "py.imports",
    "py.bases",
  ],
  minutes: 60,
  dek: "Split a bill to the paisa, mend a program that crashes and then lies, tell the time from a pile of seconds, and describe a number in every base you know.",
  brief: [
    "This mini-capstone closes the First programs module. It asks you to write, unaided, four small programs of the kind the module's lessons built one piece at a time: values named at the top, the working one idea to a line, and output that is exactly right.",
    "There are four parts:",
    [
      "1. **Split the bill.** Whole paise each, and what is left over, with `//` and `%`.",
      "2. **Mend the order line.** A program that crashes, and once it stops crashing, prints the wrong thing.",
      "3. **Hours, minutes and seconds.** A long run's time, as a clock shows it.",
      "4. **One number, three ways.** Binary, hex and a square root, from Python's toolbox.",
    ].join("\n"),
    "Set aside about an hour. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "bill",
      title: "Split the bill",
      prompt: [
        "Three friends share a bill of ₹47.30, kept in paise so that the sums stay whole. Each pays the same whole number of paise, as much as can be shared evenly, and the few paise that cannot be shared are left over.",
        "Set `each` to the paise each friend pays and `left` to the paise left over, then print exactly this line, with the rupees and paise worked out from `each`:",
        "```\nEach pays ₹15.76, with 2 paise left over.\n```",
        "Work everything out from `total_paise` and `people`: a different bill should give its own line.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "bill.py",
        starterCode: `# Three friends split a bill fairly, in whole paise.
total_paise = 4730
people = 3

# Work out each and left, then print the line.
`,
        tests: `def test_bill_unchanged():
    expect_equal((total_paise, people), (4730, 3))


def test_each():
    expect_equal(each, 1576)


def test_left():
    expect_equal(left, 2)


def test_line():
    expect_equal(output(), "Each pays ₹15.76, with 2 paise left over.\\n")
`,
        concepts: ["py.operators", "py.int-float", "py.variables", "py.f-strings"],
      },
      solution: `# Three friends split a bill fairly, in whole paise.
total_paise = 4730
people = 3

each = total_paise // people
left = total_paise % people
print(f"Each pays ₹{each // 100}.{each % 100:02d}, with {left} paise left over.")
`,
    },
    {
      id: "order",
      title: "Mend the order line",
      prompt: [
        "This program should print one line of a shop's order:",
        "```\n3 x Notebook at ₹42.50 = ₹127.50\n```",
        "Run it first and read the traceback. Mend what crashes, then run it again and compare what it prints with the line above, character by character: a program can run without an error and still be wrong.",
        "Keep `item`, `quantity` and `price` as they are, as text, the way an order form gives them, and set `total` to the cost as a number.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "order.py",
        starterCode: `# One line of an order. It should print exactly:
# 3 x Notebook at ₹42.50 = ₹127.50
item = "Notebook"
quantity = "3"
price = "42.50"

total = quantity * price
print(item + " x " + quantity + " at ₹" + price + " = ₹" + total)
`,
        tests: `def test_order_unchanged():
    expect_equal((item, quantity, price), ("Notebook", "3", "42.50"))


def test_total_is_a_number():
    expect_equal(type(total) in (int, float), True)
    expect_close(total, 127.5)


def test_line():
    expect_equal(output(), "3 x Notebook at ₹42.50 = ₹127.50\\n")
`,
        concepts: ["py.tracebacks", "py.error-types", "py.debugging", "py.conversion", "py.strings"],
      },
      solution: `# One line of an order. It should print exactly:
# 3 x Notebook at ₹42.50 = ₹127.50
item = "Notebook"
quantity = "3"
price = "42.50"

total = int(quantity) * float(price)
print(f"{quantity} x {item} at ₹{price} = ₹{total:.2f}")
`,
    },
    {
      id: "clock",
      title: "Hours, minutes and seconds",
      prompt: [
        "A long training run took `duration` seconds. Set `hours`, `minutes` and `seconds` to the time as a clock counts it, with `minutes` and `seconds` each below 60, then print it with two digits for the minutes and the seconds:",
        "```\n27:26:05\n```",
        "Work everything out from `duration`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "clock.py",
        starterCode: `# How long the run took, in seconds.
duration = 98765
`,
        tests: `def test_duration_unchanged():
    expect_equal(duration, 98765)


def test_parts():
    expect_equal((hours, minutes, seconds), (27, 26, 5))


def test_parts_add_up():
    expect_equal(hours * 3600 + minutes * 60 + seconds, duration)


def test_line():
    expect_equal(output(), "27:26:05\\n")
`,
        concepts: ["py.operators", "py.precedence", "py.assignment", "py.f-strings"],
      },
      solution: `# How long the run took, in seconds.
duration = 98765

hours = duration // 3600
minutes = duration % 3600 // 60
seconds = duration % 60
print(f"{hours}:{minutes:02d}:{seconds:02d}")
`,
    },
    {
      id: "number",
      title: "One number, three ways",
      prompt: [
        "Describe `n` in three lines, exactly like these:",
        "```\n2026 is 11111101010 in binary: 11 bits.\nIn hex it is 7ea, and 7ea read back is 2026.\nIts square root is about 45.01.\n```",
        "Set `bits` to the number of binary digits, counted by Python rather than by you, and `back` to the hex text read back into a number with `int`. The square root comes from the `math` module, to two decimal places.",
        "Work everything out from `n`: a different number should give its own three lines.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "number.py",
        starterCode: `# A number to describe.
n = 2026
`,
        tests: `def test_number_unchanged():
    expect_equal(n, 2026)


def test_bits():
    expect_equal(bits, 11)


def test_back():
    expect_equal(back, 2026)


def test_lines():
    expect_equal(
        output(),
        "2026 is 11111101010 in binary: 11 bits.\\n"
        "In hex it is 7ea, and 7ea read back is 2026.\\n"
        "Its square root is about 45.01.\\n",
    )
`,
        concepts: ["py.bases", "py.builtins", "py.imports", "py.strings"],
      },
      solution: `import math

# A number to describe.
n = 2026

binary = f"{n:b}"
bits = len(binary)
hex_text = f"{n:x}"
back = int(hex_text, 16)
print(f"{n} is {binary} in binary: {bits} bits.")
print(f"In hex it is {hex_text}, and {hex_text} read back is {back}.")
print(f"Its square root is about {math.sqrt(n):.2f}.")
`,
    },
  ],
};
