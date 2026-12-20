import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for True or false: comparisons and logic, each served as written. */
export const questions = [
  written({
    id: "bo-compare",
    concept: "py.comparisons",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "bo-compare",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(3 < 5)
print(7 == 7.0)
print(10 != 2 * 5)
print(type(3 > 2))
`,
    },
    key: {
      kind: "output",
      expected: `True
True
False
<class 'bool'>`,
    },
    wrong: ["True\nFalse\nFalse\n<class 'bool'>", "True\nTrue\nTrue\n<class 'bool'>", "True\nTrue\nFalse\nbool"],
    explanation:
      "3 is less than 5. 7 and 7.0 are the same number, so == is True even though one is an int and one a float. 2 * 5 is 10, so 10 != 10 is False. Every comparison gives a value of type bool.",
    hints: ["== compares numbers by value, whatever their type.", "Work out 2 * 5 before comparing."],
  }),
  written({
    id: "bo-even",
    concept: "py.comparisons",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bo-even",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`False True`", "`True False`", "`1 0`", "`0 1`"],
      code: `n = 17
print(n % 2 == 0, n % 2 == 1)
`,
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "17 % 2 is the remainder on dividing 17 by 2, which is 1. So n % 2 == 0 is False and n % 2 == 1 is True: 17 is odd. A comparison prints as True or False, never as 1 or 0.",
    hints: ["Work out 17 % 2 first.", "Then compare it with 0, and with 1."],
    run: "stdout",
  }),
  written({
    id: "bo-strings",
    concept: "py.comparisons",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "bo-strings",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("apple" < "banana")
print("Zebra" < "apple")
print("10" < "9")
print("cat" == "Cat")
`,
    },
    key: {
      kind: "output",
      expected: `True
True
True
False`,
    },
    explanation:
      'Strings compare character by character, by code point. a comes before b. Every capital comes before every small letter, so "Zebra" < "apple". As text, "10" starts with 1, which comes before 9. And a capital C is a different character from c.',
    hints: [
      "Compare the first characters; move on only if they are the same.",
      "Capitals come before small letters, and digits before both.",
    ],
  }),
  written({
    id: "bo-mixed",
    concept: "py.comparisons",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bo-mixed",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `True`", "It prints `False`", "It stops with `TypeError`", "It stops with `ValueError`"],
      code: `age = "17"
print(age < 18)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      'age holds the text "17", not a number, and Python will not order text against a number: < between a str and an int stops with TypeError. Convert first, with int(age) < 18.',
    hints: ['What type is the value "17"?', "Can text be ordered against a number?"],
    run: "error",
  }),
  written({
    id: "bo-logic",
    concept: "py.boolean-logic",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "bo-logic",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `ready = True
checked = False
print(ready and checked)
print(ready or checked)
print(not ready)
print(not (ready and checked))
`,
    },
    key: {
      kind: "output",
      expected: `False
True
False
True`,
    },
    wrong: ["True\nTrue\nFalse\nFalse", "False\nTrue\nFalse\nFalse", "False\nFalse\nFalse\nTrue"],
    explanation:
      "and is True only when both sides are. or is True when at least one side is. not flips a value. ready and checked is False, so not of it is True.",
    hints: ["and needs both; or needs one.", "Work out the bracket before the not."],
  }),
  written({
    id: "bo-range",
    concept: "py.boolean-logic",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bo-range",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 15
print(10 <= x < 20)
print(x < 10 or x > 20)
print(10 <= x < 20 and x % 4 == 0)
`,
    },
    key: {
      kind: "output",
      expected: `True
False
False`,
    },
    wrong: ["True\nTrue\nFalse", "True\nFalse\nTrue", "False\nFalse\nFalse"],
    explanation:
      "10 <= x < 20 means 10 <= x and x < 20, both true for 15. 15 is neither below 10 nor above 20, so the or is False. 15 % 4 is 3, not 0, so the last and is False.",
    hints: ["A chain of comparisons is true only if every link is.", "Work out 15 % 4."],
  }),
  written({
    id: "bo-precedence",
    concept: "py.boolean-logic",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "bo-precedence",
    version: "2",
    prompt: "What does this print?",
    question: {
      kind: "output",
      code: `print(True or False and False)
`,
    },
    key: { kind: "output", expected: "True" },
    explanation:
      "and is done before or, as × is done before +. So this is True or (False and False), which is True or False, which is True. Reading left to right would give (True or False) and False, which is False: brackets make your meaning plain.",
    hints: ["Which is done first, and or or?", "Put brackets round the part done first."],
  }),
  written({
    id: "bo-short-circuit",
    concept: "py.boolean-logic",
    mode: "reasoning",
    seconds: 90,
    difficulty: 1,
    slot: "bo-short-circuit",
    version: "2",
    prompt: "What happens when this runs? Type what it prints, or the name of the error it stops with.",
    question: {
      kind: "word",
      code: `count = 0
print(count != 0 and 100 / count > 5)
`,
    },
    key: { kind: "word", expected: "False" },
    explanation:
      "count != 0 is False, and False and anything is False, so Python never works out the right-hand side. The division by zero never happens. Putting the guard first is a common, deliberate pattern.",
    hints: ["What is count != 0?", "Does Python need to look at the right-hand side?"],
    run: "stdout",
  }),
  written({
    id: "bo-count",
    concept: "py.boolean-logic",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "bo-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(int(True), int(False))
print((3 > 2) + (5 > 1) + (2 > 9))
`,
    },
    key: {
      kind: "output",
      expected: `1 0
2`,
    },
    explanation:
      "A bool is a kind of int: True counts as 1 and False as 0. Adding three comparisons counts how many are true, here 3 > 2 and 5 > 1, so 2.",
    hints: ["True counts as 1 and False as 0.", "Work out each comparison, then add."],
  }),
  written({
    id: "bo-fix-vote",
    concept: "py.comparisons",
    mode: "reasoning",
    difficulty: -1,
    slot: "bo-fix-vote",
    prompt: "This program says an 18-year-old cannot vote. Fix the comparison.",
    question: {
      kind: "code",
      fileName: "vote.py",
      starterCode: `# In India, you can vote once you are 18.
age = 18
can_vote = age > 18
print(can_vote)
`,
      tests: withTries(
        `def test_age_unchanged():
    expect_equal(age, 18)


def test_can_vote():
    expect_equal(can_vote, True)


def test_line():
    expect_equal(output(), "True\\n")
`,
        [
          { set: { age: "17" }, names: { can_vote: "False" }, prints: "False\n" },
          { set: { age: "19" }, names: { can_vote: "True" }, prints: "True\n" },
          { set: { age: "45" }, names: { can_vote: "True" }, prints: "True\n" },
        ],
      ),
    },
    solution: `# In India, you can vote once you are 18.
age = 18
can_vote = age >= 18
print(can_vote)
`,
    hints: ["Is 18 greater than 18?", "Which comparison also allows the two sides to be equal?"],
  }),
  written({
    id: "bo-write-leap",
    concept: "py.boolean-logic",
    mode: "reasoning",
    difficulty: 1,
    slot: "bo-fix-vote",
    prompt: `Set \`is_leap\` to whether \`year\` is a leap year, as a bool, then print \`1900 is a leap year: False\` from it. Your rule should work for any year: 2024 and 2000 are leap years, and 1900 and 2023 are not.

\`\`\`python
# You might start from these three questions:
year % 4 == 0      # divides by 4?
year % 100 != 0    # not a century?
year % 400 == 0    # divides by 400?
\`\`\``,
    question: {
      kind: "code",
      fileName: "leap.py",
      starterCode: `# A year is a leap year if it divides by 4,
# except years that divide by 100 but not by 400.
year = 1900
`,
      tests: withTries(
        `def test_year_unchanged():
    expect_equal(year, 1900)


def test_is_leap_is_a_bool():
    expect_equal(type(is_leap), bool)


def test_1900_is_not_leap():
    expect_equal(is_leap, False)


def test_line():
    expect_equal(output(), "1900 is a leap year: False\\n")
`,
        [
          { set: { year: "2024" }, names: { is_leap: "True" }, prints: "2024 is a leap year: True\n" },
          { set: { year: "2000" }, names: { is_leap: "True" }, prints: "2000 is a leap year: True\n" },
          { set: { year: "2023" }, names: { is_leap: "False" }, prints: "2023 is a leap year: False\n" },
          { set: { year: "2100" }, names: { is_leap: "False" }, prints: "2100 is a leap year: False\n" },
          { set: { year: "1600" }, names: { is_leap: "True" }, prints: "1600 is a leap year: True\n" },
          { set: { year: "2026" }, names: { is_leap: "False" }, prints: "2026 is a leap year: False\n" },
        ],
      ),
    },
    solution: `# A year is a leap year if it divides by 4,
# except years that divide by 100 but not by 400.
year = 1900
is_leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
print(f"{year} is a leap year: {is_leap}")
`,
    hints: [
      "A leap year must divide by 4, and then pass one of the other two questions.",
      "and is done before or, so put brackets round the or.",
      "Print the line with an f-string.",
    ],
  }),
  written({
    id: "bo-write-ready",
    concept: "py.boolean-logic",
    mode: "reasoning",
    difficulty: 0,
    slot: "bo-fix-vote",
    prompt: "Set `ready` to whether all three conditions hold, then print `Ready: True` from it.",
    question: {
      kind: "code",
      fileName: "ready.py",
      starterCode: `# A model is ready to ship when its accuracy is at least 0.9,
# its loss is below 0.5, and it has trained for at least 10,000 steps.
accuracy = 0.91
loss = 0.42
steps = 12000
`,
      tests: withTries(
        `def test_values_unchanged():
    expect_equal((accuracy, loss, steps), (0.91, 0.42, 12000))


def test_ready():
    expect_equal(ready, True)


def test_line():
    expect_equal(output(), "Ready: True\\n")
`,
        [
          {
            set: { accuracy: "0.89", loss: "0.42", steps: "12000" },
            names: { ready: "False" },
            prints: "Ready: False\n",
          },
          {
            set: { accuracy: "0.95", loss: "0.5", steps: "12000" },
            names: { ready: "False" },
            prints: "Ready: False\n",
          },
          {
            set: { accuracy: "0.95", loss: "0.3", steps: "9999" },
            names: { ready: "False" },
            prints: "Ready: False\n",
          },
          { set: { accuracy: "0.9", loss: "0.49", steps: "10000" }, names: { ready: "True" }, prints: "Ready: True\n" },
        ],
      ),
    },
    solution: `# A model is ready to ship when its accuracy is at least 0.9,
# its loss is below 0.5, and it has trained for at least 10,000 steps.
accuracy = 0.91
loss = 0.42
steps = 12000
ready = accuracy >= 0.9 and loss < 0.5 and steps >= 10000
print(f"Ready: {ready}")
`,
    hints: [
      "Write one comparison for each condition.",
      "All three must hold, so join them with and.",
      "At least means >=, and below means <.",
    ],
  }),
];
