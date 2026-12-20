import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Taking text apart: indexing and slicing, each served as written. */
export const questions = [
  written({
    id: "ix-index",
    concept: "py.indexing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ix-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "python"
print(word[0], word[3], word[-1])
print(len(word), word[len(word) - 1])
`,
    },
    key: {
      kind: "output",
      expected: `p h n
6 n`,
    },
    wrong: ["p t n\n6 n", "p h o\n6 n", "p h n\n5 n"],
    explanation:
      "Positions count from 0: p is 0, y is 1, t is 2, h is 3. Index −1 is the last character, n. The string has 6 characters, so the last is at 6 − 1 = 5, which is n again.",
    hints: ["Count from 0: p is at 0.", "Index −1 is the last character."],
  }),
  written({
    id: "ix-error",
    concept: "py.indexing",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ix-error",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: ["It prints `a`", "It prints `d`", "It stops with `IndexError`", "It stops with `ValueError`"],
      code: `word = "data"
print(word[4])
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "data has 4 characters, at positions 0 to 3. There is no position 4, so Python stops with IndexError: string index out of range. The last character is word[3], or word[-1].",
    hints: ["How many characters does data have?", "What are their indexes?"],
    run: "error",
  }),
  written({
    id: "ix-slice",
    concept: "py.slicing",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ix-slice",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `s = "bedrock"
print(s[0:3])
print(s[3:])
print(s[:-4])
print(s[::2])
`,
    },
    key: {
      kind: "output",
      expected: `bed
rock
bed
bdok`,
    },
    wrong: ["bedr\nrock\nbed\nbdok", "bed\nrock\nbedr\nbdok", "bed\nrock\nbed\nedrc"],
    explanation:
      "s[0:3] runs from 0 up to but not including 3: bed. s[3:] runs from 3 to the end: rock. s[:-4] stops 4 from the end, at position 3: bed again. s[::2] takes every second character: b, d, o, k.",
    hints: ["The stop index is not included.", "−4 means 4 from the end; a step of 2 takes every second character."],
  }),
  written({
    id: "ix-reverse",
    concept: "py.slicing",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ix-reverse",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`desserts`", "`stressed`", "`dessert`", "`sdessert`"],
      code: `print("stressed"[::-1])
`,
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "A step of −1 walks backwards from the end to the start, so [::-1] reverses a string. stressed backwards is desserts.",
    hints: ["Read the word from the last letter to the first."],
    run: "stdout",
  }),
  written({
    id: "ix-binary",
    concept: "py.slicing",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "ix-binary",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `code = bin(13)
print(code)
print(code[2:])
print(int(code[2:], 2))
`,
    },
    key: {
      kind: "output",
      expected: `0b1101
1101
13`,
    },
    explanation:
      "bin(13) is the text 0b1101, since 13 = 8 + 4 + 1. Slicing from position 2 drops the 0b. int reads the digits that are left as base 2, giving 13 back.",
    hints: ["Write 13 in binary.", "code[2:] drops the first two characters."],
  }),
  written({
    id: "ix-wrap",
    concept: "py.slicing",
    mode: "reasoning",
    seconds: 105,
    difficulty: 1,
    slot: "ix-wrap",
    version: "2",
    prompt: "The string holds the first letter of each day, Monday first. What does this print?",
    question: {
      kind: "output",
      code: `days = "MTWTFSS"
start = 5
print(days[(start + 10) % 7])
`,
    },
    key: { kind: "output", expected: "T" },
    explanation:
      "Position 5 is Saturday. Ten days later is position 15, past the end, and 15 % 7 = 1 wraps it round to position 1, which is T for Tuesday.",
    hints: ["Work out (5 + 10) % 7.", "Which letter is at that index?"],
  }),
  written({
    id: "ix-check",
    concept: "py.indexing",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "ix-wrap",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `filename = "model_v2.pt"
print(filename[-3:] == ".pt")
print(filename[:5] == "model" and filename[6] == "v")
`,
    },
    key: {
      kind: "output",
      expected: `True
True`,
    },
    explanation:
      "The last 3 characters are .pt, so the first line is True. The first 5 are model, and position 6, after the underscore at 5, is v, so both parts of the and hold.",
    hints: ["filename[-3:] is the last three characters.", "Which character is at index 6?"],
  }),
  written({
    id: "ix-immutable",
    concept: "py.immutability",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ix-immutable",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `Bedrock`",
        "It prints `bedrock`",
        "It stops with `TypeError`",
        "It stops with `IndexError`",
      ],
      code: `name = "bedrock"
name[0] = "B"
print(name)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Strings are immutable: no character of a string can be changed. Assigning to name[0] stops with TypeError: 'str' object does not support item assignment. Build a new string instead: name = \"B\" + name[1:].",
    hints: [
      "Can a character of a string be replaced?",
      "What kind of error is it when an operation does not suit a type?",
    ],
    run: "error",
  }),
  written({
    id: "ix-write-initials",
    concept: "py.indexing",
    mode: "reasoning",
    difficulty: -0.5,
    slot: "ix-write-initials",
    prompt:
      "Set `initials` to the first letter of each name, each followed by a full stop, then print it. Use indexing, so other names work too.",
    question: {
      kind: "code",
      fileName: "initials.py",
      starterCode: `# Print the initials, like A.L.
first = "Ada"
last = "Lovelace"
`,
      tests: withTries(
        `def test_names_unchanged():
    expect_equal((first, last), ("Ada", "Lovelace"))


def test_initials():
    expect_equal(initials, "A.L.")


def test_line():
    expect_equal(output(), "A.L.\\n")
`,
        [
          { set: { first: '"Alan"', last: '"Turing"' }, names: { initials: "'A.T.'" }, prints: "A.T.\n" },
          { set: { first: '"grace"', last: '"Hopper"' }, names: { initials: "'g.H.'" }, prints: "g.H.\n" },
        ],
      ),
    },
    solution: `# Print the initials, like A.L.
first = "Ada"
last = "Lovelace"
initials = first[0] + "." + last[0] + "."
print(initials)
`,
    hints: ["first[0] is the first letter of first.", "Join the letters and the full stops with +."],
  }),
  written({
    id: "ix-write-date",
    concept: "py.slicing",
    mode: "reasoning",
    difficulty: 0,
    slot: "ix-write-initials",
    prompt:
      'Slice the date into `year`, `month` and `day` as ints, then print `Day 2 of month 12, 2026` from them. Converting `"02"` with `int` gives 2.',
    question: {
      kind: "code",
      fileName: "date.py",
      starterCode: `# A date written year-month-day.
date = "2026-12-02"
`,
      tests: withTries(
        `def test_parts():
    expect_equal((year, month, day), (2026, 12, 2))


def test_parts_are_ints():
    expect_equal((type(year), type(month), type(day)), (int, int, int))


def test_line():
    expect_equal(output(), "Day 2 of month 12, 2026\\n")
`,
        [
          {
            set: { date: '"1999-01-31"' },
            names: { year: "1999", month: "1", day: "31" },
            prints: "Day 31 of month 1, 1999\n",
          },
          {
            set: { date: '"2031-07-04"' },
            names: { year: "2031", month: "7", day: "4" },
            prints: "Day 4 of month 7, 2031\n",
          },
        ],
      ),
    },
    solution: `# A date written year-month-day.
date = "2026-12-02"
year = int(date[0:4])
month = int(date[5:7])
day = int(date[8:10])
print(f"Day {day} of month {month}, {year}")
`,
    hints: [
      "The year is the first four characters, indexes 0 to 3.",
      "Count the indexes of the month and the day, past each dash.",
      "int turns each slice into a number.",
    ],
  }),
  written({
    id: "ix-write-mask",
    concept: "py.immutability",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ix-write-initials",
    prompt:
      "Set `masked` to the card number with every digit but the last four replaced by `*`, then print it. Work out how many stars from the length, so a card of any length works.",
    question: {
      kind: "code",
      fileName: "mask.py",
      starterCode: `# Show only the last four digits of a card number.
card = "4111222233334444"
`,
      tests: withTries(
        `def test_card_unchanged():
    expect_equal(card, "4111222233334444")


def test_masked():
    expect_equal(masked, "************4444")


def test_line():
    expect_equal(output(), "************4444\\n")
`,
        [
          {
            set: { card: '"5500000000000004"' },
            names: { masked: "'************0004'" },
            prints: "************0004\n",
          },
          { set: { card: '"378282246310005"' }, names: { masked: "'***********0005'" }, prints: "***********0005\n" },
        ],
      ),
    },
    solution: `# Show only the last four digits of a card number.
card = "4111222233334444"
masked = "*" * (len(card) - 4) + card[-4:]
print(masked)
`,
    hints: [
      "card[-4:] is the last four characters.",
      'A string times a number repeats it: "*" * 3 is "***".',
      "How many stars are needed? Use len.",
    ],
  }),
];
