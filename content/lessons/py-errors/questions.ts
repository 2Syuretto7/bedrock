import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Reading error messages, each served as written. */
export const questions = [
  written({
    id: "err-traceback-line",
    concept: "py.tracebacks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "err-traceback-line",
    prompt: "A training script stopped with this traceback. Which line of train.py should you open first?",
    question: {
      kind: "number",
      code: `Traceback (most recent call last):
  File "train.py", line 7, in <module>
    print("Epoch " + epoch)
TypeError: can only concatenate str (not "int") to str
`,
    },
    key: { kind: "number", value: 7 },
    wrong: ["1", "4", "6"],
    explanation:
      "The line just above the error names the file and the line: line 7 of train.py. Below it, Python shows that line of code, and the last line says what went wrong there.",
    hints: ["Look just above the code line in the traceback.", "It names a file and a line number."],
  }),
  written({
    id: "err-partial",
    concept: "py.tracebacks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "err-partial",
    prompt: "What does this program print before it stops?",
    question: {
      kind: "output",
      code: `print("start")
x = int("7")
print(x * 2)
y = int("seven")
print("end")
`,
    },
    key: {
      kind: "output",
      expected: `start
14`,
    },
    wrong: ["start\n14\nend", "start", "start\n7"],
    explanation:
      'Python runs line by line. The first three lines run and print start and 14. Line 4 cannot read "seven" as a number and stops the program with ValueError, so the last line never runs.',
    hints: [
      "Trace it line by line, as Python does.",
      "What happens on the line that cannot read its text as a number?",
    ],
  }),
  written({
    id: "err-syntax",
    concept: "py.error-types",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "err-syntax",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `total 7`",
        "It stops with `SyntaxError`",
        "It stops with `TypeError`",
        "It stops with `NameError`",
      ],
      code: `print("total", (3 + 4)
`,
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The bracket opened before 3 is never closed. Python checks the whole file before running any of it, so it stops with SyntaxError and prints nothing at all.",
    hints: ["Count the opening and closing brackets.", "Does Python run anything when the file is not valid Python?"],
    run: "error",
  }),
  written({
    id: "err-type",
    concept: "py.error-types",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "err-type",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `5`", "It prints `1`", "It stops with `TypeError`", "It stops with `ValueError`"],
      code: `print(len(5))
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "len counts the characters of a string. A number has no length, so Python stops with TypeError: the type of the value does not fit the operation.",
    hints: ["What does len count?", "Does a number have characters to count?"],
    run: "error",
  }),
  written({
    id: "err-line",
    concept: "py.tracebacks",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "err-type",
    prompt: "This program stops with an error. On which line?",
    question: {
      kind: "number",
      code: `price = 250
qty = 4
total = price * qty
print("Total: " + total)
`,
    },
    key: { kind: "number", value: 4 },
    wrong: ["3", "1", "2"],
    explanation:
      "Lines 1 to 3 are fine: total becomes 1000, an int. Line 4 tries to join a string and an int with +, and stops with TypeError.",
    hints: ["Trace the type of total after line 3.", "Can + join text and an int?"],
    run: "line",
  }),
  written({
    id: "err-cause",
    concept: "py.debugging",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "err-cause",
    prompt: "Python stops on line 3 with `TypeError`. On which line is the mistake that you should fix?",
    question: {
      kind: "number",
      code: `distance = "42"
time = 2
speed = distance / time
print(speed)
`,
    },
    key: { kind: "number", value: 1 },
    explanation:
      'Python stops on line 3, where it tries to divide text by a number. But the mistake is on line 1: the quotes make distance the text "42" rather than the number 42. Remove them and the program works.',
    hints: [
      "Find the line Python stops on, then ask where its values came from.",
      "Which line made distance the wrong type?",
    ],
  }),
  written({
    id: "err-logic",
    concept: "py.debugging",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "err-logic",
    prompt: "This program is meant to print the mean of three marks, which is 60. What does it actually print?",
    question: {
      kind: "output",
      code: `a = 60
b = 90
c = 30
mean = a + b + c / 3
print(mean)
`,
    },
    key: { kind: "output", expected: "160.0" },
    explanation:
      "Division comes before addition, so only c is divided by 3: 60 + 90 + 10.0 = 160.0. There is no error, just a wrong answer. The fix is brackets: (a + b + c) / 3.",
    hints: ["Which comes first, division or addition?", "Work out the right side with the order of operations."],
  }),
  written({
    id: "err-fix-temperature",
    concept: "py.debugging",
    mode: "reasoning",
    difficulty: 0,
    slot: "err-fix-temperature",
    prompt: "This program crashes. Read the traceback, then find where the bad value came from.",
    question: {
      kind: "code",
      fileName: "temperature.py",
      starterCode: `# Should print: 25 C is 77.0 F
celsius = "25"
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius} C is {fahrenheit} F")
`,
      tests: `def test_fahrenheit():
    expect_close(fahrenheit, 77.0)


def test_line():
    expect_equal(output(), "25 C is 77.0 F\\n")
`,
    },
    solution: `# Should print: 25 C is 77.0 F
celsius = 25
fahrenheit = celsius * 9 / 5 + 32
print(f"{celsius} C is {fahrenheit} F")
`,
    hints: [
      "The traceback points to the line that uses celsius; where was celsius made?",
      "Is celsius a number or text?",
    ],
  }),
  written({
    id: "err-fix-average",
    concept: "py.error-types",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "err-fix-temperature",
    prompt: "This one crashes too. The message names the problem exactly.",
    question: {
      kind: "code",
      fileName: "average.py",
      starterCode: `# Should print: Average: 81.7
total = 245
count = 3
average = total / Count
print(f"Average: {average:.1f}")
`,
      tests: withTries(
        `def test_average():
    expect_close(average, 245 / 3)


def test_line():
    expect_equal(output(), "Average: 81.7\\n")
`,
        [
          { set: { total: "10", count: "4" }, close: { average: "2.5" }, prints: "Average: 2.5\n" },
          { set: { total: "300", count: "3" }, close: { average: "100.0" }, prints: "Average: 100.0\n" },
        ],
      ),
    },
    solution: `# Should print: Average: 81.7
total = 245
count = 3
average = total / count
print(f"Average: {average:.1f}")
`,
    hints: ["Read the last line of the traceback: which name has no value?", "Capitals count."],
  }),
  written({
    id: "err-fix-receipt",
    concept: "py.error-types",
    mode: "reasoning",
    difficulty: 0,
    slot: "err-fix-temperature",
    prompt: "The price arrives as text, as it would from a file, so leave `price` as it is and fix the conversion.",
    question: {
      kind: "code",
      fileName: "receipt.py",
      starterCode: `# Should print: Total: 50.00
price = "12.50"
quantity = 4
total = int(price) * quantity
print(f"Total: {total:.2f}")
`,
      tests: withTries(
        `def test_price_left_as_text():
    expect_equal(price, "12.50")


def test_total():
    expect_close(total, 50.0)


def test_line():
    expect_equal(output(), "Total: 50.00\\n")
`,
        [
          { set: { price: '"9.99"', quantity: "3" }, close: { total: "29.97" }, prints: "Total: 29.97\n" },
          { set: { price: '"100"', quantity: "1" }, close: { total: "100.0" }, prints: "Total: 100.00\n" },
        ],
      ),
    },
    solution: `# Should print: Total: 50.00
price = "12.50"
quantity = 4
total = float(price) * quantity
print(f"Total: {total:.2f}")
`,
    hints: ["Can int read text with a point in it?", "float reads any number written as text."],
  }),
  written({
    id: "err-fix-minutes",
    concept: "py.debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "err-fix-temperature",
    prompt:
      "No error this time: it runs and prints the wrong thing. 200 seconds is some whole minutes and a remainder, and // and % give one each.",
    question: {
      kind: "code",
      fileName: "minutes.py",
      starterCode: `# Should print: 3 min 20 s
seconds = 200
minutes = seconds % 60
rest = seconds // 60
print(f"{minutes} min {rest} s")
`,
      tests: withTries(
        `def test_values():
    expect_equal((minutes, rest), (3, 20))


def test_line():
    expect_equal(output(), "3 min 20 s\\n")
`,
        [
          { set: { seconds: "59" }, names: { minutes: "0", rest: "59" }, prints: "0 min 59 s\n" },
          { set: { seconds: "60" }, names: { minutes: "1", rest: "0" }, prints: "1 min 0 s\n" },
          { set: { seconds: "3725" }, names: { minutes: "62", rest: "5" }, prints: "62 min 5 s\n" },
        ],
      ),
    },
    solution: `# Should print: 3 min 20 s
seconds = 200
minutes = seconds // 60
rest = seconds % 60
print(f"{minutes} min {rest} s")
`,
    hints: [
      "Which operator gives whole minutes, and which the seconds left over?",
      "Trace it by hand: what do minutes and rest come out as?",
    ],
  }),
];
