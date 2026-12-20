import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Counting with for and range, each served as written. */
export const questions = [
  written({
    id: "for-chars",
    concept: "py.for",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "for-chars",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for ch in "cat":
    print(ch.upper())
print("done")
`,
    },
    key: { kind: "output", expected: "C\nA\nT\ndone" },
    wrong: ["CAT\ndone", "C\ndone\nA\ndone\nT\ndone", "c\na\nt\ndone"],
    explanation:
      "The loop makes one pass per character, c, a and t, and each pass prints that character in capitals on its own line. done has no indent, so it prints once, after the loop.",
    hints: ["How many passes does the loop make?", "Is the last line inside the loop?"],
  }),
  written({
    id: "for-count-digits",
    concept: "py.for",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "for-count",
    prompt: "What number does `digits` hold after this runs?",
    question: {
      kind: "number",
      code: `text = "R2-D2 and C-3PO"
digits = 0
for ch in text:
    if ch.isdigit():
        digits = digits + 1
`,
    },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "15"],
    explanation:
      "The loop looks at every character, and the counter goes up for each digit: the 2 in R2, the 2 in D2 and the 3 in 3PO. That is 3.",
    hints: ["Which characters are digits?", "The counter goes up once for each."],
    run: { value: "digits" },
  }),
  written({
    id: "for-build",
    concept: "py.for",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "for-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "abc"
out = ""
for ch in word:
    out = out + ch * 2
print(out)
`,
    },
    key: { kind: "output", expected: "aabbcc" },
    explanation:
      "ch * 2 is the character twice, and each pass adds that to the end of out. So out grows aa, aabb, aabbcc.",
    hints: ["What is a string times 2?", "Does each pass add to the front or the end?"],
  }),
  written({
    id: "for-last",
    concept: "py.for",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "for-chars",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for ch in "relu":
    count = count + 1
print(ch, count)
`,
    },
    key: { kind: "output", expected: "u 4" },
    wrong: ["r 4", "u 3", "l 4"],
    explanation:
      "The loop variable keeps the value it had on the last pass, the last character, u. The counter went up once for each of the four characters.",
    hints: ["What is ch on the last pass?", "How many passes are there?"],
  }),
  written({
    id: "for-loopvar",
    concept: "py.for",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "for-loopvar",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(3):
    print(i)
    i = 10
print("after:", i)
`,
    },
    key: { kind: "output", expected: "0\n1\n2\nafter: 10" },
    explanation:
      "Python sets i afresh at the start of each pass, to 0, then 1, then 2, so setting it to 10 never changes which numbers are visited. But the last pass does leave i at 10, and that is what prints after the loop.",
    hints: ["Who sets i at the start of each pass?", "What is i once the last pass is over?"],
  }),
  written({
    id: "for-write-acronym",
    concept: "py.for",
    mode: "reasoning",
    difficulty: 0,
    slot: "for-write",
    prompt:
      "With a `for` loop, set `acronym` to the capital letters of `phrase`, in order, then print it. `ch.isupper()` says whether a character is a capital letter.",
    question: {
      kind: "code",
      fileName: "acronym.py",
      starterCode: `phrase = "Graphics Processing Unit"
`,
      tests: withTries(
        `def test_phrase_unchanged():
    expect_equal(phrase, "Graphics Processing Unit")


def test_acronym():
    expect_equal(acronym, "GPU")


def test_line():
    expect_equal(output(), "GPU\\n")
`,
        [
          { set: { phrase: '"Large Language Model"' }, names: { acronym: "'LLM'" }, prints: "LLM\n" },
          {
            set: { phrase: '"Reinforcement Learning from Human Feedback"' },
            names: { acronym: "'RLHF'" },
            prints: "RLHF\n",
          },
        ],
      ),
    },
    solution: `phrase = "Graphics Processing Unit"
acronym = ""
for ch in phrase:
    if ch.isupper():
        acronym = acronym + ch
print(acronym)
`,
    hints: ["Start acronym as empty text, before the loop.", "On each pass, add ch to it only when it is a capital."],
  }),
  written({
    id: "for-write-vowels",
    concept: "py.for",
    mode: "reasoning",
    difficulty: 0,
    slot: "for-write",
    prompt:
      "With a `for` loop, set `vowels` to how many vowels `title` holds, capitals included, then print `Vowels: 10` from it.",
    question: {
      kind: "code",
      fileName: "vowels.py",
      starterCode: `title = "Attention Is All You Need"
`,
      tests: withTries(
        `def test_title_unchanged():
    expect_equal(title, "Attention Is All You Need")


def test_vowels():
    expect_equal(vowels, 10)


def test_line():
    expect_equal(output(), "Vowels: 10\\n")
`,
        [
          { set: { title: '"Deep Residual Learning"' }, names: { vowels: "9" }, prints: "Vowels: 9\n" },
          { set: { title: '"AEIOU aeiou"' }, names: { vowels: "10" }, prints: "Vowels: 10\n" },
          { set: { title: '"Rhythm"' }, names: { vowels: "0" }, prints: "Vowels: 0\n" },
        ],
      ),
    },
    solution: `title = "Attention Is All You Need"
vowels = 0
for ch in title:
    if ch.lower() in "aeiou":
        vowels = vowels + 1
print(f"Vowels: {vowels}")
`,
    hints: [
      "Count with an accumulator that starts at 0.",
      "ch.lower() turns a capital vowel into a small one, so one test catches both.",
    ],
  }),
  written({
    id: "for-range",
    concept: "py.range",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "for-range",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(2, 11, 3):
    print(i)
`,
    },
    key: { kind: "output", expected: "2\n5\n8" },
    wrong: ["2\n5\n8\n11", "2\n4\n6\n8\n10", "3\n6\n9"],
    explanation:
      "range(2, 11, 3) starts at 2 and adds 3 each time: 2, 5, 8. The next would be 11, but stop is never given.",
    hints: ["Start at 2 and add 3 each time.", "Is 11 given?"],
  }),
  written({
    id: "for-down",
    concept: "py.range",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "for-down",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i in range(5, 0, -2):
    print(i)
print("done")
`,
    },
    key: { kind: "output", expected: "5\n3\n1\ndone" },
    wrong: ["5\n3\n1\n-1\ndone", "5\n3\ndone", "1\n3\n5\ndone"],
    explanation:
      "A negative step counts down: 5, 3, 1. The next would be -1, which is past the stop at 0, so the loop ends.",
    hints: ["Start at 5 and take off 2 each time.", "The loop stops before it gets to 0."],
  }),
  written({
    id: "for-len",
    concept: "py.range",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "for-range",
    prompt: "How many numbers does `range(10, 50, 5)` give?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["9", "40", "10"],
    explanation:
      "It gives 10, 15, 20, 25, 30, 35, 40 and 45: eight numbers. 50 would be next, but stop is never given. Without the step there would be 50 − 10 = 40; a step of 5 gives one in every five of those.",
    hints: ["List them, starting at 10.", "Is 50 one of them?"],
    check: "len(range(10, 50, 5))",
  }),
  written({
    id: "for-index",
    concept: "py.range",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "for-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "spam"
for i in range(len(word)):
    print(i, word[i])
`,
    },
    key: { kind: "output", expected: "0 s\n1 p\n2 a\n3 m" },
    explanation:
      "len(word) is 4, so range(4) gives the indexes 0 to 3, one for each character, and word[i] is the character at each.",
    hints: ["What is range(len(word))?", "What is word[i] at each index?"],
  }),
  written({
    id: "for-odd-sum",
    concept: "py.range",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "for-range",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `total = 0
for k in range(1, 100, 2):
    total = total + k
`,
    },
    key: { kind: "number", value: 2500 },
    explanation:
      "range(1, 100, 2) gives the odd numbers 1, 3, 5 and so on up to 99: fifty of them. Pair the first with the last, 1 + 99, the second with the second last, 3 + 97, and so on: 25 pairs, each making 100. So the total is 2500.",
    hints: ["Which numbers does the range give, and how many are there?", "Pair the smallest with the largest."],
    run: { value: "total" },
  }),
  written({
    id: "for-write-table",
    concept: "py.range",
    mode: "reasoning",
    difficulty: 0,
    slot: "for-write",
    prompt:
      "With a `for` loop over a `range`, print the times table of `n` from `7 x 1 = 7` to `7 x 10 = 70`, one line each.",
    question: {
      kind: "code",
      fileName: "table.py",
      starterCode: `n = 7
`,
      tests: withTries(
        `def test_n_unchanged():
    expect_equal(n, 7)


def test_lines():
    expected = "".join(f"7 x {k} = {7 * k}\\n" for k in range(1, 11))
    expect_equal(output(), expected)
`,
        [
          {
            set: { n: "3" },
            prints:
              "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15\n3 x 6 = 18\n3 x 7 = 21\n3 x 8 = 24\n3 x 9 = 27\n3 x 10 = 30\n",
          },
          {
            set: { n: "12" },
            prints:
              "12 x 1 = 12\n12 x 2 = 24\n12 x 3 = 36\n12 x 4 = 48\n12 x 5 = 60\n12 x 6 = 72\n12 x 7 = 84\n12 x 8 = 96\n12 x 9 = 108\n12 x 10 = 120\n",
          },
        ],
      ),
    },
    solution: `n = 7
for k in range(1, 11):
    print(f"{n} x {k} = {n * k}")
`,
    hints: ["Which range gives 1 to 10?", "Stop is never given, so it must be one more than 10."],
  }),
  written({
    id: "for-write-evens",
    concept: "py.range",
    mode: "reasoning",
    difficulty: 0,
    slot: "for-write",
    prompt:
      "With a `for` loop over a `range` with a step, set `total` to the sum of the even numbers from 2 to 100, both included. Then print `Total: 2550` from it.",
    question: {
      kind: "code",
      fileName: "evens.py",
      starterCode: `# The sum 2 + 4 + 6 + ... + 100
`,
      tests: `def test_total():
    expect_equal(total, 2550)


def test_line():
    expect_equal(output(), "Total: 2550\\n")
`,
    },
    solution: `# The sum 2 + 4 + 6 + ... + 100
total = 0
for k in range(2, 101, 2):
    total = total + k
print(f"Total: {total}")
`,
    hints: ["Start at 2 and step by 2.", "To include 100, the stop must be past it."],
  }),
];
