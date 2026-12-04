import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Arithmetic in Python, each served as written. */
export const questions = [
  written({
    id: "ar-division",
    concept: "py.operators",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ar-division",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(7 / 2)
print(6 / 3)
print(7 // 2)
print(7 % 2)
`,
    },
    key: {
      kind: "output",
      expected: `3.5
2.0
3
1`,
    },
    wrong: ["3.5\n2\n3\n1", "3.5\n2.0\n3.5\n0.5", "3\n2\n3\n1"],
    explanation:
      "`/` always gives a float, even when the division is exact, so 6 / 3 is 2.0. `//` gives the whole number of times 2 goes into 7, which is 3, and `%` gives what is left over, 1.",
    hints: ["/ always gives a float.", "// is the whole number of times; % is what is left."],
  }),
  written({
    id: "ar-type",
    concept: "py.int-float",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ar-division",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`<class 'int'>`", "`<class 'float'>`", "`2`", "`2.0`"],
      code: `print(type(6 / 3))
`,
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "`/` always produces a float, so `6 / 3` is 2.0, and `type` reports the kind of value, not the value: <class 'float'>.",
    hints: ["Is the result of / ever an int?"],
    run: "stdout",
  }),
  written({
    id: "ar-batches",
    concept: "py.operators",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-division",
    prompt: "Back to the puzzle. With 1,000 examples in batches of 64, how many examples are left over?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    wrong: ["15", "24", "15.625"],
    explanation:
      "64 goes into 1000 fifteen times, using 15 × 64 = 960 examples. That leaves 1000 − 960 = 40, which is 1000 % 64.",
    hints: ["How many 64s fit in 1000? Try 15 × 64.", "What is left after taking those away?"],
  }),
  written({
    id: "ar-precedence",
    concept: "py.precedence",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "ar-precedence",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(2 + 3 * 4)
print((2 + 3) * 4)
print(2 ** 3 ** 2)
print(-2 ** 2)
`,
    },
    key: {
      kind: "output",
      expected: `14
20
512
-4`,
    },
    explanation:
      "`*` comes before `+`, so 2 + 12 = 14; brackets change that to 5 × 4 = 20. `**` works from the right, so 2 ** 3 ** 2 is 2 ** 9 = 512. And `**` binds more tightly than a minus sign in front, so -2 ** 2 is -(2 ** 2) = -4.",
    hints: [
      "Work line by line, applying the order above.",
      "** works from the right, and before a minus sign in front.",
    ],
  }),
  written({
    id: "ar-zero",
    concept: "py.operators",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ar-zero",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `0`", "It prints `10`", "It prints `nan`", "It stops with `ZeroDivisionError`"],
      code: `print(10 % 0)
`,
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "% gives the remainder after dividing, and there is no dividing by zero, so % by 0 stops with ZeroDivisionError, just as / and // do.",
    hints: ["% is the remainder after a division.", "Can anything be divided by zero?"],
    run: "error",
  }),
  written({
    id: "ar-write-batches",
    concept: "py.operators",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "ar-write-batches",
    prompt:
      "Print the number of full batches of 64 you can make from 1,000 examples on one line, and the number left over on the next. Use `//` and `%`.",
    question: {
      kind: "code",
      fileName: "batches.py",
      starterCode: `# 1000 examples, in batches of 64.
print(1000)
`,
      tests: `def test_two_lines():
    expect_equal(output().count("\\n"), 2)


def test_full_batches_then_leftover():
    expect_equal(output(), "15\\n40\\n")
`,
    },
    solution: `# 1000 examples, in batches of 64.
print(1000 // 64)
print(1000 % 64)
`,
    hints: [
      "Which operator counts the full batches, and which the examples left over?",
      "Each answer needs its own print to sit on its own line.",
    ],
  }),
  written({
    id: "ar-write-speed",
    concept: "py.int-float",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "ar-write-batches",
    prompt:
      "A car travels 150 km in 2.5 hours. Print its average speed in km per hour, as Python works it out. Notice what kind of number you get.",
    question: {
      kind: "code",
      fileName: "speed.py",
      starterCode: `# 150 km in 2.5 hours. Print the average speed in km per hour.
`,
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_speed():
    expect_equal(output(), "60.0\\n")
`,
    },
    solution: `print(150 / 2.5)
`,
    hints: ["Speed is distance divided by time.", "Which division operator keeps the part after the point?"],
  }),
  written({
    id: "ar-write-minutes",
    concept: "py.operators",
    mode: "reasoning",
    difficulty: 0,
    slot: "ar-write-batches",
    prompt:
      "A training run took 200 minutes. Print it as `3 hours 20 minutes`, letting Python work out the 3 and the 20.",
    question: {
      kind: "code",
      fileName: "minutes.py",
      starterCode: `# 200 minutes, as hours and minutes.
print("hours", "minutes")
`,
      tests: `def test_mentions_hours_and_minutes():
    expect_equal(output().split()[1::2], ["hours", "minutes"])


def test_hours_and_minutes():
    expect_equal(output(), "3 hours 20 minutes\\n")
`,
    },
    solution: `print(200 // 60, "hours", 200 % 60, "minutes")
`,
    hints: [
      "How many whole 60s fit into 200, and what is left?",
      "print can mix numbers and words when you put commas between them.",
    ],
  }),
  written({
    id: "ar-write-interest",
    concept: "py.precedence",
    mode: "reasoning",
    difficulty: 1,
    slot: "ar-write-batches",
    prompt:
      "You put 10,000 rupees in a deposit that pays 8 per cent a year, added to the balance at the end of each year. Each year the balance is multiplied by 1.08. Print the balance after 3 years, rounded to 2 places.",
    question: {
      kind: "code",
      fileName: "interest.py",
      starterCode: `# 10000 rupees at 8 per cent a year, for 3 years.
print(10000)
`,
      tests: `def test_one_line():
    expect_equal(output().count("\\n"), 1)


def test_amount_to_the_paisa():
    expect_equal(output(), "12597.12\\n")
`,
    },
    solution: `print(round(10000 * 1.08 ** 3, 2))
`,
    hints: [
      "Write the growth factor first, then raise it to the number of years.",
      "round(x, 2) keeps two places after the point.",
    ],
  }),
];
