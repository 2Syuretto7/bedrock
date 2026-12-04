import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Names and values, each served as written. */
export const questions = [
  written({
    id: "var-update",
    concept: "py.assignment",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "var-update",
    prompt: "What is the value of `x` after this program runs?",
    question: {
      kind: "number",
      code: `x = 5
x = x + 1
x = x * x
x -= 6
`,
    },
    key: { kind: "number", value: 30 },
    wrong: ["36", "19", "6"],
    explanation: "x starts at 5, becomes 5 + 1 = 6, then 6 × 6 = 36, and `x -= 6` takes 6 away, leaving 30.",
    hints: ["Follow x line by line, writing its value after each.", "x -= 6 means x = x - 6."],
    run: { value: "x" },
  }),
  written({
    id: "var-trace",
    concept: "py.tracing",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "var-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = 3
b = a * 2
a = 10
print(a, b)
`,
    },
    key: { kind: "output", expected: "10 6" },
    wrong: ["10 20", "3 6", "a b"],
    explanation: "b = a * 2 works out a * 2 when that line runs, while a is 3, and gives b the value 6. Giving a a new value later does not reach back and change b.",
    hints: ["Write down a and b after every line.", "Does b change when a is given a new value?"],
  }),
  written({
    id: "var-swap",
    concept: "py.tracing",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "var-trace",
    prompt: "This program tries to swap a and b. What does it actually print?",
    question: {
      kind: "output",
      code: `a = 1
b = 2
a = b
b = a
print(a, b)
`,
    },
    key: { kind: "output", expected: "2 2" },
    explanation: "After `a = b`, a is 2 and the 1 is gone: nothing refers to it any more. So `b = a` gives b the 2 as well. A swap needs somewhere to keep the old value first.",
    hints: ["Trace it: what are a and b after the third line?", "Where did the 1 go?"],
  }),
  written({
    id: "var-names",
    concept: "py.variables",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "var-names",
    prompt: "Which of these can be used as a variable name?",
    question: { kind: "choice", options: ["`2nd_place`", "`total-cost`", "`learning_rate`", "`class`"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "A name can hold letters, digits and underscores but cannot start with a digit, so `2nd_place` fails. `total-cost` reads as total minus cost. `class` is one of Python's reserved words. `learning_rate` is fine.",
    hints: [
      "Can a name start with a digit?",
      "What would Python make of a minus sign in the middle of a name?",
    ],
  }),
  written({
    id: "var-name-error",
    concept: "py.variables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "var-names",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `10`", "It prints `Total`", "It stops with `NameError`", "It stops with `SyntaxError`"],
      code: `total = 10
print(Total)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Names are case-sensitive: total and Total are different names, and Total was never given a value, so Python stops with NameError.",
    hints: ["Look closely at the capital letters."],
    run: "error",
  }),
  written({
    id: "var-write-celsius",
    concept: "py.variables",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "var-write-celsius",
    prompt: "A body temperature of 37 degrees Celsius. Set `fahrenheit` from `celsius`, using F = C × 9 / 5 + 32, and print it. Do not type the answer in: if `celsius` changed, your program should still be right.",
    question: {
      kind: "code",
      fileName: "fever.py",
      starterCode: `celsius = 37
fahrenheit = 0
print(fahrenheit)
`,
      tests: `def test_fahrenheit():
    expect_close(fahrenheit, 98.6)


def test_celsius_unchanged():
    expect_equal(celsius, 37)


def test_prints_it():
    expect_equal(output(), str(fahrenheit) + "\\n")
`,
    },
    solution: `celsius = 37
fahrenheit = celsius * 9 / 5 + 32
print(fahrenheit)
`,
    hints: [
      "Use the name celsius on the right side, not the number 37.",
      "The formula is celsius times 9, divided by 5, plus 32.",
    ],
  }),
  written({
    id: "var-write-swap",
    concept: "py.assignment",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "var-write-celsius",
    prompt: "Swap the values of `a` and `b`, so a ends up holding `\"right\"` and b holds `\"left\"`. Use assignment, and no new text.",
    question: {
      kind: "code",
      fileName: "swap.py",
      starterCode: `a = "left"
b = "right"
# Swap a and b here.

print(a, b)
`,
      tests: `def test_a_holds_what_b_held():
    expect_equal(a, "right")


def test_b_holds_what_a_held():
    expect_equal(b, "left")
`,
    },
    solution: `a = "left"
b = "right"
# Swap a and b here.
old_a = a
a = b
b = old_a
print(a, b)
`,
    hints: [
      "Once a is given b's value, a's old value is gone unless another name refers to it.",
      "Keep a's value under a new name first.",
    ],
  }),
  written({
    id: "var-write-steps",
    concept: "py.tracing",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "var-write-steps",
    prompt: "A weight `w` starts at 2.0. Apply the update `w = w - lr * grad` three times, printing w after each step. The gradient stays at 0.5 throughout. Look closely at the last number printed, and remember what you learnt about floats.",
    question: {
      kind: "code",
      fileName: "steps.py",
      starterCode: `w = 2.0
grad = 0.5
lr = 0.1
# Take three steps, printing w after each.
`,
      tests: `def test_three_lines():
    expect_equal(output().count("\\n"), 3)


def test_after_three_steps():
    expect_close(w, 1.85)


def test_first_step():
    expect_close(float(output().split()[0]), 1.95)
`,
    },
    solution: `w = 2.0
grad = 0.5
lr = 0.1
w = w - lr * grad
print(w)
w = w - lr * grad
print(w)
w = w - lr * grad
print(w)
`,
    hints: [
      "Each step is the same line: w = w - lr * grad.",
      "Print w after each step, not only at the end.",
    ],
  }),
  written({
    id: "var-write-digits",
    concept: "py.assignment",
    mode: "reasoning",
    difficulty: 1,
    slot: "var-write-steps",
    prompt: "Set `ones`, `tens`, `hundreds` and `thousands` to the digits of `n`, using `//` and `%` on n rather than typing the digits. Dividing by 10 shifts every digit one place to the right, and `% 10` keeps only the last one.",
    question: {
      kind: "code",
      fileName: "digits.py",
      starterCode: `n = 4725
ones = 0
tens = 0
hundreds = 0
thousands = 0
print(thousands, hundreds, tens, ones)
`,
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
    solution: `n = 4725
ones = n % 10
tens = n // 10 % 10
hundreds = n // 100 % 10
thousands = n // 1000 % 10
print(thousands, hundreds, tens, ones)
`,
    hints: [
      "n % 10 is the last digit of n.",
      "n // 10 drops the last digit; then % 10 gives the tens digit.",
    ],
  }),
];
