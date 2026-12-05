import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Words and comprehensions, each served as written. */
export const questions = [
  // Text to a list and back.
  written({
    id: "sj-split-spaces",
    concept: "py.split-join",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sj-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("  red  green blue ".split())
`,
    },
    key: { kind: "output", expected: "['red', 'green', 'blue']" },
    wrong: ["['', 'red', '', 'green', 'blue', '']", "['red  green blue']", "['red', ' green', 'blue']"],
    explanation:
      "split with nothing in the brackets cuts at every run of spaces and drops the spaces at the ends, so no empty strings are left: ['red', 'green', 'blue'].",
    hints: ["How does split() treat two spaces side by side?", "What happens to the spaces at the ends?"],
  }),
  written({
    id: "sj-split-sep",
    concept: "py.split-join",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sj-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("a,,b".split(","))
`,
    },
    key: { kind: "output", expected: "['a', '', 'b']" },
    wrong: ["['a', 'b']", "['a', ',', 'b']", "['a,,b']"],
    explanation:
      "split(\",\") cuts at every comma exactly. Between the two commas there is nothing, so that piece is the empty string: ['a', '', 'b'].",
    hints: ["How many commas are there, and so how many pieces?", "What lies between the two commas?"],
  }),
  written({
    id: "sj-join",
    concept: "py.split-join",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sj-join",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(", ".join(["ink", "pen", "pad"]))
`,
    },
    key: { kind: "output", expected: "ink, pen, pad" },
    wrong: ["ink, pen, pad,", "['ink', 'pen', 'pad']", "inkpenpad"],
    explanation:
      "join puts the separator, a comma and a space, between each pair of strings and nothing at the ends: ink, pen, pad. The result is a string, so print shows no quotes or brackets.",
    hints: ["Where does join put the separator?", "Is the result a list or a string?"],
  }),
  written({
    id: "sj-count-words",
    concept: "py.split-join",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sj-split",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(len("the cat sat on the mat".split()))
`,
    },
    key: { kind: "output", expected: "6" },
    wrong: ["5", "22", "1"],
    explanation:
      "split makes a list of the 6 words, and len counts the items of that list. The word the comes twice, and both count.",
    hints: ["What does split return?", "Does a word that comes twice count twice?"],
  }),
  written({
    id: "sj-method-error",
    concept: "py.split-join",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sj-join",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `words = ["up", "and", "away"]
print(words.join(" "))
`,
    },
    key: { kind: "word", expected: "AttributeError" },
    wrong: ["TypeError", "NameError", "SyntaxError"],
    explanation:
      "join is a method of strings, so it belongs to the separator: \" \".join(words). A list has no method called join, so Python stops with AttributeError: 'list' object has no attribute 'join'.",
    hints: ["Which kind of value is join a method of?", "Does a list have a method called join?"],
    run: "error",
  }),
  written({
    id: "sj-join-numbers",
    concept: "py.split-join",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sj-join",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `scores = [3, 1, 4]
print("-".join(scores))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    explanation:
      "join glues strings, and the items here are numbers, so Python stops with TypeError: sequence item 0: expected str instance, int found. Turning each into a string first, with str, puts it right.",
    hints: ["What kind of item does join expect?", "What kind of item does the list hold?"],
    run: "error",
  }),
  written({
    id: "sj-time",
    concept: "py.split-join",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sj-split",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `parts = "12:30:45".split(":")
n = int(parts[0]) * 60 + int(parts[1])
`,
    },
    key: { kind: "number", value: 750 },
    explanation:
      "The split makes ['12', '30', '45'], three strings. int turns the first two into 12 and 30, so n = 12 × 60 + 30 = 750.",
    hints: ["Which strings does the split make?", "Which two of them does the second line use?"],
    run: { value: "n" },
  }),
  written({
    id: "sj-roundtrip",
    concept: "py.split-join",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "sj-join",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("_".join("big  red   bus".split()))
`,
    },
    key: { kind: "output", expected: "big_red_bus" },
    explanation:
      "split() drops the runs of spaces and makes ['big', 'red', 'bus']; the join puts one underscore between each pair: big_red_bus.",
    hints: ["What list does the split make?", "Where does join put the underscores?"],
  }),
  written({
    id: "sj-write-tidy",
    concept: "py.split-join",
    mode: "reasoning",
    difficulty: 0,
    slot: "co-write",
    prompt:
      'Define `tidy(text)` that returns `text` with every run of spaces made a single space and no spaces at either end, so `tidy("  so   much  space ")` is `"so much space"`. Then print `tidy("  mind   the gap ")`.',
    question: {
      kind: "code",
      fileName: "tidy.py",
      starterCode: `def tidy(text):
    return text
`,
      tests: `def test_examples():
    expect_equal(tidy("  so   much  space "), "so much space")
    expect_equal(tidy("one"), "one")
    expect_equal(tidy("a b"), "a b")


def test_only_spaces():
    expect_equal(tidy("    "), "")


def test_program():
    expect_equal(output(), "mind the gap\\n")
`,
    },
    solution: `def tidy(text):
    return " ".join(text.split())


print(tidy("  mind   the gap "))
`,
    hints: [
      "split() with nothing in the brackets already ignores runs of spaces.",
      "Then glue the words back together.",
    ],
  }),

  // List comprehensions.
  written({
    id: "co-doubles",
    concept: "py.comprehensions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "co-map",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print([n * 2 for n in range(1, 5)])
`,
    },
    key: { kind: "output", expected: "[2, 4, 6, 8]" },
    wrong: ["[0, 2, 4, 6]", "[2, 4, 6, 8, 10]", "20"],
    explanation:
      "range(1, 5) gives 1, 2, 3 and 4, and the comprehension makes one item, n * 2, for each: [2, 4, 6, 8].",
    hints: ["Which values does range(1, 5) give?", "What does each become?"],
  }),
  written({
    id: "co-four-letters",
    concept: "py.comprehensions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "co-filter",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `fruit = ["fig", "kiwi", "plum", "date"]
print([f for f in fruit if len(f) == 4])
`,
    },
    key: { kind: "output", expected: "['kiwi', 'plum', 'date']" },
    wrong: ["['fig']", "[False, True, True, True]", "['kiwi', 'plum']"],
    explanation:
      "The test keeps the words with 4 letters, in the order they come: kiwi, plum and date. fig has 3, so it is left out.",
    hints: ["Which words have exactly 4 letters?", "Does the filter change the order?"],
  }),
  written({
    id: "co-bools",
    concept: "py.comprehensions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "co-filter",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print([x > 2 for x in [1, 3, 5]])
`,
    },
    key: { kind: "output", expected: "[False, True, True]" },
    wrong: ["[3, 5]", "[True, True]", "[1]"],
    explanation:
      "The test is at the front, so it is what each item becomes, not a filter: every item is kept and turned into True or False.",
    hints: ["Is there an if in the comprehension?", "What does x > 2 work out to for each item?"],
  }),
  written({
    id: "co-count-a",
    concept: "py.comprehensions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "co-filter",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(len([c for c in "banana" if c == "a"]))
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["6", "1", "2"],
    explanation:
      "A comprehension over a string goes one character at a time. Three of the six characters of banana are a, so the new list has 3 items.",
    hints: ["What does a for loop over a string give, one at a time?", "How many a's are there in banana?"],
  }),
  written({
    id: "co-odd-squares",
    concept: "py.comprehensions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "co-filter",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `n = sum([x * x for x in range(6) if x % 2 == 1])
`,
    },
    key: { kind: "number", value: 35 },
    explanation:
      "range(6) gives 0 to 5, and the filter keeps the odd ones, 1, 3 and 5. Their squares are 1, 9 and 25, which add up to 35.",
    hints: ["Which values pass the test?", "Square only those, then add."],
    run: { value: "n" },
  }),
  written({
    id: "co-reverse-each",
    concept: "py.comprehensions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "co-map",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print([s[::-1] for s in "ab cd ef".split()])
`,
    },
    key: { kind: "output", expected: "['ba', 'dc', 'fe']" },
    explanation:
      "The split makes ['ab', 'cd', 'ef'], and s[::-1] turns each string round on its own. The order of the list stays as it was.",
    hints: ["What does the split make?", "Does the comprehension reverse the list, or each item of it?"],
  }),
  written({
    id: "co-first-letters",
    concept: "py.comprehensions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "co-filter",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print([w[0] for w in "keep it short".split() if len(w) > 2])
`,
    },
    key: { kind: "output", expected: "['k', 's']" },
    explanation:
      "The split makes ['keep', 'it', 'short']. The filter keeps the words longer than 2 letters, keep and short, and w[0] takes the first letter of each.",
    hints: ["Which words are longer than 2 letters?", "What does w[0] give for each?"],
  }),
  written({
    id: "co-write-long",
    concept: "py.comprehensions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "co-write",
    prompt:
      'Define `long_words(text, n)` that returns a list of the words of `text` that have more than `n` letters, in the order they come, so `long_words("a fine day out", 2)` is `["fine", "day", "out"]`. Then print `long_words("never stop asking why", 4)`.',
    question: {
      kind: "code",
      fileName: "long_words.py",
      starterCode: `def long_words(text, n):
    return []
`,
      tests: `def test_examples():
    expect_equal(long_words("a fine day out", 2), ["fine", "day", "out"])
    expect_equal(long_words("a fine day out", 3), ["fine"])
    expect_equal(long_words("tiny", 10), [])


def test_empty_text():
    expect_equal(long_words("", 0), [])


def test_program():
    expect_equal(output(), "['never', 'asking']\\n")
`,
    },
    solution: `def long_words(text, n):
    return [w for w in text.split() if len(w) > n]


print(long_words("never stop asking why", 4))
`,
    hints: ["Split the text into words first.", "Keep a word only when its length is more than n."],
  }),
];
