import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Your first program, each served as written. */
export const questions = [
  written({
    id: "fp-quotes",
    concept: "py.literals",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fp-quotes",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("7 * 6")
print(7 * 6)
`,
    },
    key: {
      kind: "output",
      expected: `7 * 6
42`,
    },
    wrong: ["42\n42", "7 * 6\n7 * 6", "\"7 * 6\"\n42"],
    explanation: "Inside quotes, `7 * 6` is text, and print shows text exactly as written. Without quotes it is a calculation, which Python works out before printing, so the second line is 42.",
    hints: [
      "One of the two prints has quotes inside its brackets and one does not.",
      "Text between quotes is shown exactly as written; a calculation is worked out first.",
    ],
  }),
  written({
    id: "fp-two-values",
    concept: "py.print",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "fp-two-values",
    prompt: "What does this program print? Type an empty line where it prints one.",
    question: {
      kind: "output",
      code: `print("Total:", 4 * 25)
print()
print("done")
`,
    },
    key: {
      kind: "output",
      expected: `Total: 100

done`,
    },
    wrong: ["Total:100\n\ndone", "Total: 4 * 25\n\ndone", "Total: 100\ndone"],
    explanation: "print puts one space between the values it is given, so the first line is `Total: 100`. An empty `print()` prints an empty line. Then `done`.",
    hints: [
      "print puts one space between the values it is given.",
      "An empty print() still prints a line: an empty one.",
    ],
  }),
  written({
    id: "fp-order",
    concept: "py.comments",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fp-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("one")
# print("two")
print("three")  # print("four")
`,
    },
    key: {
      kind: "output",
      expected: `one
three`,
    },
    wrong: ["one\nthree\nfour", "one\ntwo\nthree\nfour", "one\ntwo\nthree"],
    explanation: "Everything from `#` to the end of its line is a comment, and Python skips it. The second line is all comment, and the third line's comment starts after its print, so only one and three appear.",
    hints: [
      "Find every # and cross out from there to the end of its line.",
      "Then read what is left, top to bottom.",
    ],
  }),
  written({
    id: "fp-sep-end",
    concept: "py.print",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "fp-sep-end",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("2026", "12", "02", sep="-")
print("Loading", end="...")
print("done")
`,
    },
    key: {
      kind: "output",
      expected: `2026-12-02
Loading...done`,
    },
    explanation: "`sep` replaces the space between values, giving `2026-12-02`. `end` replaces the new line print adds at the end, so the next print carries on along the same line: `Loading...done`.",
    hints: [
      "sep goes between the values; end goes after the last one.",
      "If end is not a new line, the next print continues on the same line.",
    ],
  }),
  written({
    id: "fp-name-error",
    concept: "py.literals",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "fp-name-error",
    prompt: "What happens when this program runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `Hello`",
        "It prints `hello`",
        "It stops with `NameError`",
        "It stops with `SyntaxError`",
      ],
      code: `print(Hello)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "Without quotes, Python reads Hello as a name for something defined earlier. Nothing called Hello exists, so it stops with NameError: name 'Hello' is not defined.",
    hints: ["Is Hello in quotes?", "Without quotes, Python looks for something already named Hello."],
    run: "error",
  }),
  written({
    id: "fp-syntax-error",
    concept: "py.program",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "fp-name-error",
    prompt: "And this one?",
    question: {
      kind: "choice",
      options: [
        "It prints `Hello`",
        "It prints `Hello)`",
        "It stops with `NameError`",
        "It stops with `SyntaxError`",
      ],
      code: `print("Hello)
`,
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "The text opens with a quote that never closes, so Python cannot even read the line as a program. Errors in how a program is written are SyntaxErrors, found before anything runs.",
    hints: ["Count the quotation marks.", "Can Python tell where the text ends?"],
    run: "error",
  }),
  written({
    id: "fp-write-lines",
    concept: "py.print",
    mode: "reasoning",
    difficulty: -1,
    slot: "fp-write-lines",
    prompt: `Write a program that prints exactly these three lines, and nothing else:

\`\`\`python
Bedrock
Lesson 1
Ready
\`\`\``,
    question: {
      kind: "code",
      fileName: "lines.py",
      starterCode: `# Write your program below.
`,
      tests: `def test_first_line():
    expect_equal(output().split("\\n")[0], "Bedrock")


def test_all_three_lines():
    expect_equal(output(), "Bedrock\\nLesson 1\\nReady\\n")
`,
    },
    solution: `print("Bedrock")
print("Lesson 1")
print("Ready")
`,
    hints: [
      "Each print shows one line, then moves to the next.",
      "Put each line of text in quotes, in its own print.",
    ],
  }),
  written({
    id: "fp-write-seconds",
    concept: "py.literals",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "fp-write-seconds",
    prompt: "Print the number of seconds in one day, as a number on a line of its own. Let Python do the multiplying: there are 60 seconds in a minute, 60 minutes in an hour and 24 hours in a day.",
    question: {
      kind: "code",
      fileName: "seconds.py",
      starterCode: `# Print the number of seconds in one day.
`,
      tests: `def test_prints_one_line():
    expect_equal(output().count("\\n"), 1)


def test_seconds_in_a_day():
    expect_equal(output(), "86400\\n")
`,
    },
    solution: `print(60 * 60 * 24)
`,
    hints: [
      "Multiply the seconds in a minute, the minutes in an hour and the hours in a day.",
      "Leave the quotes off, so Python works the product out.",
    ],
  }),
  written({
    id: "fp-fix",
    concept: "py.program",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fp-fix",
    prompt: `Fix the program so that it prints:

\`\`\`python
Shopping list
eggs
Items: 3
\`\`\``,
    question: {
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
    solution: `print("Shopping list")
print("eggs")
print("Items:", 3)
`,
    hints: [
      "Run it, fix the line the error points to, and run it again.",
      "Text needs quotes at both ends, and values in one print need a comma between them.",
    ],
  }),
];
