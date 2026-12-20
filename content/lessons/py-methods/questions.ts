import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Methods: the tools a value carries, each served as written. */
export const questions = [
  written({
    id: "me-case",
    concept: "py.string-methods",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "me-case",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `s = "Hello, World"
print(s.upper())
print(s.lower())
print(s.replace("World", "Python"))
print(s)
`,
    },
    key: {
      kind: "output",
      expected: `HELLO, WORLD
hello, world
Hello, Python
Hello, World`,
    },
    wrong: [
      "HELLO, WORLD\nhello, world\nHello, Python\nHello, Python",
      "HELLO, WORLD\nhello, world\nHello, Python\nHELLO, WORLD",
      "HELLO, WORLD\nhello, world\nhello, Python\nhello, world",
    ],
    explanation:
      "upper and lower change the case of every letter and leave the comma and space alone. replace swaps every World for Python. Each makes a new string, so s itself is unchanged on the last line.",
    hints: ["upper and lower change letters only.", "Does replace change s itself?"],
  }),
  written({
    id: "me-brackets",
    concept: "py.methods",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "me-brackets",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `ADA`",
        "It prints `ada`",
        "It prints a description of the method itself, not a result",
        "It stops with `SyntaxError`",
      ],
      code: `name = "ada"
print(name.upper)
`,
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "name.upper without brackets is the method itself, not a call to it, so print shows a description such as <built-in method upper of str object at 0x...>. The brackets are what make it run: name.upper().",
    hints: ["What makes a function run?", "Without brackets, what is name.upper?"],
  }),
  written({
    id: "me-strip",
    concept: "py.string-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "me-strip",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`4`", "`5`", "`7`", "`8`"],
      code: `print(len("  data \\n".strip()))
`,
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "strip removes spaces, tabs and new lines from both ends, leaving data, which has 4 characters. The string before stripping has 8: two spaces, four letters, a space and a new line.",
    hints: ["strip removes whitespace from both ends.", "A new line counts as whitespace."],
    run: "stdout",
  }),
  written({
    id: "me-search",
    concept: "py.string-methods",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "me-strip",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `text = "banana"
print(text.count("a"))
print(text.find("n"))
print(text.find("z"))
print(text.startswith("ban"), text.endswith("na"))
`,
    },
    key: {
      kind: "output",
      expected: `3
2
-1
True True`,
    },
    wrong: ["3\n3\n-1\nTrue True", "3\n2\n0\nTrue True", "3\n2\nNone\nTrue True"],
    explanation:
      "banana has three a's. find gives the index of the first n, which is 2. When the text is not there at all, find gives −1. It starts with ban and ends with na.",
    hints: ["Indexes count from 0.", "What does find give when the piece is missing?"],
  }),
  written({
    id: "me-unchanged",
    concept: "py.methods",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0,
    slot: "me-unchanged",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "draft"
word.upper()
print(word)
word = word.upper()
print(word)
`,
    },
    key: {
      kind: "output",
      expected: `draft
DRAFT`,
    },
    explanation:
      "word.upper() makes a new string, DRAFT, but nothing keeps it, so it is thrown away and word is still draft. Assigning the result to word is what makes the name refer to the new string.",
    hints: ["Does the second line change word?", "Which line gives word a new value?"],
  }),
  written({
    id: "me-chain",
    concept: "py.methods",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "me-chain",
    prompt: "What does this print?",
    question: {
      kind: "output",
      code: `print(" Model_V2.PT ".strip().lower().replace("_", "-"))
`,
    },
    key: { kind: "output", expected: "model-v2.pt" },
    explanation:
      "Each method works on the result of the one before, left to right: strip gives Model_V2.PT, lower gives model_v2.pt, and replace gives model-v2.pt.",
    hints: ["Work left to right.", "strip first, then lower, then replace."],
  }),
  written({
    id: "me-in",
    concept: "py.membership",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "me-in",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `email = "ada@example.com"
print("@" in email)
print("gmail" in email)
print("ADA" in email.upper())
print("z" not in email)
`,
    },
    key: {
      kind: "output",
      expected: `True
False
True
True`,
    },
    wrong: ["True\nFalse\nFalse\nTrue", "True\nFalse\nTrue\nFalse", "True\nTrue\nTrue\nTrue"],
    explanation:
      "The address contains an @, so the first is True. It does not contain gmail. In capitals it is ADA@EXAMPLE.COM, which contains ADA. And there is no z in it, so not in is True.",
    hints: ["Look for each piece in the address.", "The third line searches the address in capitals."],
  }),
  written({
    id: "me-digits",
    concept: "py.membership",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "me-digits",
    prompt: "What does this print?",
    question: {
      kind: "output",
      code: `print("2026".isdigit(), "20.5".isdigit(), "".isdigit())
`,
    },
    key: { kind: "output", expected: "True False False" },
    wrong: ["True False True", "True True False", "True True True"],
    explanation:
      "isdigit is True only if the string has at least one character and every character is a digit. The point in 20.5 is not a digit, and the empty string has no characters at all.",
    hints: ["Is a point a digit?", "Does an empty string have any digits?"],
  }),
  written({
    id: "me-write-greet",
    concept: "py.string-methods",
    mode: "reasoning",
    difficulty: 0,
    slot: "me-write-greet",
    prompt:
      "Set `clean` to the name without the spaces at its ends and with each word capitalised properly, then print `Hello, Ada Lovelace!` from it.",
    question: {
      kind: "code",
      fileName: "greet.py",
      starterCode: `# Someone typed their name carelessly.
name = "   aDA lovelace  "
`,
      tests: withTries(
        `def test_name_unchanged():
    expect_equal(name, "   aDA lovelace  ")


def test_clean():
    expect_equal(clean, "Ada Lovelace")


def test_line():
    expect_equal(output(), "Hello, Ada Lovelace!\\n")
`,
        [
          { set: { name: '"alan TURING"' }, names: { clean: "'Alan Turing'" }, prints: "Hello, Alan Turing!\n" },
          { set: { name: '"  grace hopper"' }, names: { clean: "'Grace Hopper'" }, prints: "Hello, Grace Hopper!\n" },
        ],
      ),
    },
    solution: `# Someone typed their name carelessly.
name = "   aDA lovelace  "
clean = name.strip().title()
print(f"Hello, {clean}!")
`,
    hints: [
      "strip removes the spaces at the ends.",
      "title gives each word a capital first letter and makes the rest small.",
      "Chain the two, then print with an f-string.",
    ],
  }),
  written({
    id: "me-write-extension",
    concept: "py.string-methods",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "me-write-greet",
    prompt:
      "Set `extension` to everything after the dot, using `find` and a slice, then print `Extension: safetensors`. Another file name with one dot should work too.",
    question: {
      kind: "code",
      fileName: "extension.py",
      starterCode: `# Find the part of a file name after the dot.
filename = "weights.safetensors"
`,
      tests: withTries(
        `def test_filename_unchanged():
    expect_equal(filename, "weights.safetensors")


def test_extension():
    expect_equal(extension, "safetensors")


def test_line():
    expect_equal(output(), "Extension: safetensors\\n")
`,
        [
          { set: { filename: '"notes.txt"' }, names: { extension: "'txt'" }, prints: "Extension: txt\n" },
          { set: { filename: '"model.pt"' }, names: { extension: "'pt'" }, prints: "Extension: pt\n" },
        ],
      ),
    },
    solution: `# Find the part of a file name after the dot.
filename = "weights.safetensors"
extension = filename[filename.find(".") + 1:]
print(f"Extension: {extension}")
`,
    hints: ["find gives the index of the dot.", "The extension starts one place after the dot and runs to the end."],
  }),
  written({
    id: "me-write-vowels",
    concept: "py.membership",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "me-write-greet",
    prompt:
      "Set `vowels` to the number of vowels (a, e, i, o and u) in the title, counting capitals too, then print `Vowels: 10` from it.",
    question: {
      kind: "code",
      fileName: "vowels.py",
      starterCode: `# Count the vowels, capitals included.
title = "Attention Is All You Need"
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
    solution: `# Count the vowels, capitals included.
title = "Attention Is All You Need"
low = title.lower()
vowels = low.count("a") + low.count("e") + low.count("i") + low.count("o") + low.count("u")
print(f"Vowels: {vowels}")
`,
    hints: [
      "count is exact about capitals, so make the title all small first.",
      "Count each vowel and add the five counts.",
    ],
  }),
];
