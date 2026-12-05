import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Defaults and keywords, each served as written. */
export const questions = [
  // Default values.
  written({
    id: "dv-tip",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tip(bill, percent=10):
    return bill * percent // 100

print(tip(500), tip(500, 20))
`,
    },
    key: { kind: "output", expected: "50 100" },
    wrong: ["50 50", "100 100", "5000 10000"],
    explanation:
      "The first call leaves percent out, so it takes its default, 10, and the tip is 50. The second gives 20, so the tip is 100.",
    hints: ["Which call leaves percent out?", "A given argument overrides the default."],
  }),
  written({
    id: "dv-greeting",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

greet("Asha")
greet("Ravi", "Namaste")
`,
    },
    key: { kind: "output", expected: "Hello, Asha!\nNamaste, Ravi!" },
    wrong: ["Hello, Asha!\nHello, Ravi!", "Hello, Asha!\nRavi, Namaste!", "greeting, Asha!\nNamaste, Ravi!"],
    explanation:
      "The first call gives only name, so greeting takes its default, Hello. The second gives both, in order, so greeting is Namaste for that call.",
    hints: ["What is greeting in the first call?", "The second argument goes to the second parameter."],
  }),
  written({
    id: "dv-round",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-default-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(round(3.14159), round(3.14159, 2))
`,
    },
    key: { kind: "output", expected: "3 3.14" },
    wrong: ["3.0 3.14", "3 3.1", "3.14159 3.14"],
    explanation:
      "round's second parameter, the number of decimal places, has a default. Left out, round gives a whole number, 3, an int. Given 2, it rounds to two places: 3.14.",
    hints: ["What does round do with one argument?", "What does the second argument say?"],
  }),
  written({
    id: "dv-power",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def power(base, exponent=2):
    return base ** exponent

print(power(5) - power(2, 3))
`,
    },
    key: { kind: "output", expected: "17" },
    wrong: ["19", "-3", "33"],
    explanation: "power(5) uses the default exponent, 2, so it is 25. power(2, 3) is 2³ = 8. And 25 − 8 = 17.",
    hints: ["What is the exponent in power(5)?", "Work out each call, then subtract."],
  }),
  written({
    id: "dv-order",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ar-default-use",
    prompt: "This program stops before anything runs. What is the error's name?",
    question: {
      kind: "word",
      code: `def label(text="item", count):
    print(count, text)

label(3)
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    wrong: ["TypeError", "NameError", "ValueError"],
    explanation:
      "A parameter without a default may not come after one with a default, since a call fills parameters from the left. Python refuses to read the def line at all: SyntaxError: parameter without a default follows parameter with a default.",
    hints: ["Look at the order of the parameters.", "Which kind of error stops a program before it runs?"],
    run: "error",
  }),
  written({
    id: "dv-count-up",
    concept: "py.default-args",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def count_up(stop, start=0, step=1):
    total = 0
    for n in range(start, stop, step):
        total = total + n
    return total

print(count_up(5), count_up(10, 5), count_up(10, 1, 3))
`,
    },
    key: { kind: "output", expected: "10 35 12" },
    explanation:
      "count_up(5) adds 0 to 4: 10. count_up(10, 5) has start 5, so it adds 5 to 9: 35. count_up(10, 1, 3) adds 1, 4 and 7: 12.",
    hints: ["Fill the parameters from the left; the rest take their defaults.", "Write out each range, then add."],
  }),
  written({
    id: "dv-once",
    concept: "py.default-args",
    mode: "reasoning",
    seconds: 60,
    difficulty: 1,
    slot: "ar-default-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rate = 5

def charge(units, per=rate):
    return units * per

rate = 10
print(charge(3))
`,
    },
    key: { kind: "output", expected: "15" },
    explanation:
      "A default is worked out once, when the def line runs. rate was 5 then, so per defaults to 5 for good, even though rate later becomes 10. The call returns 3 × 5 = 15.",
    hints: ["When is the default per = rate worked out?", "What was rate at that moment?"],
  }),
  written({
    id: "dv-write-bill",
    concept: "py.default-args",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ar-write",
    prompt:
      "Define `bill(amount, gst=18, tip=0)` that returns `amount` with `gst` per cent added, worked out with `//`, and then `tip` rupees on top. Then print `bill(1200)` and `bill(1200, 5, 100)` on one line.",
    question: {
      kind: "code",
      fileName: "bill.py",
      starterCode: `def bill(amount, gst, tip):
    return amount + amount * gst // 100 + tip
`,
      tests: `def test_defaults():
    expect_equal((bill(100), bill(250)), (118, 295))


def test_given():
    expect_equal((bill(100, 5), bill(100, 0, 20), bill(200, tip=20)), (105, 120, 256))


def test_program():
    expect_equal(output(), "1416 1360\\n")
`,
    },
    solution: `def bill(amount, gst=18, tip=0):
    return amount + amount * gst // 100 + tip


print(bill(1200), bill(1200, 5, 100))
`,
    hints: ["Give gst and tip their defaults in the def line.", "The body does not need to change."],
  }),

  // Keyword arguments.
  written({
    id: "kw-describe",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def describe(name, age):
    print(f"{name} is {age}")

describe(age=30, name="Meera")
`,
    },
    key: { kind: "output", expected: "Meera is 30" },
    wrong: ["30 is Meera", "name is age", "Meera is age"],
    explanation:
      "Keyword arguments go to the parameters they name, whatever their order in the call: name is Meera and age is 30.",
    hints: ["Which parameter does each keyword name?", "Order does not matter for keywords."],
  }),
  written({
    id: "kw-sep",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("2026", "12", "04", sep="-")
`,
    },
    key: { kind: "output", expected: "2026-12-04" },
    wrong: ["2026 12 04", "2026-12-04-", "2026\n12\n04"],
    explanation:
      'sep is the text print puts between its values, a space by default. Given "-", it joins them with dashes.',
    hints: ["What does sep change?", "sep goes between the values, not after the last."],
  }),
  written({
    id: "kw-end",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for k in range(3):
    print(k, end=" ")
print("go")
`,
    },
    key: { kind: "output", expected: "0 1 2 go" },
    wrong: ["0\n1\n2\ngo", "0 1 2\ngo", "012go"],
    explanation:
      'end is what print puts after its values, a new line by default. With end=" ", the three numbers stay on one line, each followed by a space, and go is printed after them.',
    hints: ["What does end change?", "Where does the new line come?"],
  }),
  written({
    id: "kw-skip",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-mixed",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def volume(length, width=1, height=1):
    return length * width * height

print(volume(4, height=3))
`,
    },
    key: { kind: "output", expected: "12" },
    wrong: ["4", "3", "7"],
    explanation:
      "4 fills length by position, the keyword fills height with 3, and width, left empty, takes its default of 1. So the volume is 4 × 1 × 3 = 12.",
    hints: ["Which parameter does the keyword fill?", "What does width take?"],
  }),
  written({
    id: "kw-twice",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-errors",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def area(width, height):
    return width * height

print(area(3, width=4))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["SyntaxError", "NameError", "ValueError"],
    explanation:
      "3 fills width by position, and then the keyword tries to fill width again, while height gets nothing: TypeError: area() got multiple values for argument 'width'.",
    hints: ["Which parameter does 3 fill?", "Which parameter does the keyword name?"],
    run: "error",
  }),
  written({
    id: "kw-after",
    concept: "py.keyword-args",
    mode: "reasoning",
    seconds: 45,
    difficulty: 0.5,
    slot: "ar-errors",
    prompt: "This program stops before anything runs. What is the error's name?",
    question: {
      kind: "word",
      code: `def area(width, height):
    return width * height

print(area(width=3, 4))
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    explanation:
      "Once an argument is given by keyword, every argument after it must be too. A positional argument after a keyword cannot be read at all: SyntaxError: positional argument follows keyword argument.",
    hints: ["What comes after the keyword argument?", "Is this caught before the program runs?"],
    run: "error",
  }),
  written({
    id: "kw-prices",
    concept: "py.keyword-args",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "ar-mixed",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def price(base, gst=18, discount=0):
    return base + base * gst // 100 - discount

print(price(100), price(100, discount=10), price(gst=5, base=200))
`,
    },
    key: { kind: "output", expected: "118 108 210" },
    explanation:
      "price(100) uses both defaults: 100 + 18 − 0 = 118. The second keeps gst at 18 and takes 10 off: 108. The third gives base 200 and gst 5 by keyword, so 200 + 10 − 0 = 210.",
    hints: ["Work out each parameter's value for each call.", "Parameters left out take their defaults."],
  }),
  written({
    id: "kw-write-label",
    concept: "py.keyword-args",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ar-write",
    prompt:
      'Define `label(item, price, qty=1, unit="kg")` that returns text such as `Rice: 2 kg at Rs 60`. Then print `label("Rice", 60, qty=2)` and `label("Milk", 30, unit="litre")`, one per line.',
    question: {
      kind: "code",
      fileName: "label.py",
      starterCode: `def label(item, price):
    return item
`,
      tests: `def test_defaults():
    expect_equal(label("Dal", 120), "Dal: 1 kg at Rs 120")


def test_keywords():
    expect_equal(label(price=40, item="Atta", unit="packet"), "Atta: 1 packet at Rs 40")
    expect_equal(label("Sugar", 45, unit="kg", qty=3), "Sugar: 3 kg at Rs 45")


def test_program():
    expect_equal(output(), "Rice: 2 kg at Rs 60\\nMilk: 1 litre at Rs 30\\n")
`,
    },
    solution: `def label(item, price, qty=1, unit="kg"):
    return f"{item}: {qty} {unit} at Rs {price}"


print(label("Rice", 60, qty=2))
print(label("Milk", 30, unit="litre"))
`,
    hints: ["Add the two parameters with their defaults to the def line.", "Build the text with an f-string."],
  }),
];
