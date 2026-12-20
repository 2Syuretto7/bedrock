import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Types, None and truth, each served as written. */
export const questions = [
  written({
    id: "ty-types",
    concept: "py.types",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ty-types",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from fractions import Fraction

print(type(7), type(7.0))
print(type("7"), type(7 > 2))
print(type(Fraction(7, 2)))
`,
    },
    key: {
      kind: "output",
      expected: `<class 'int'> <class 'float'>
<class 'str'> <class 'bool'>
<class 'fractions.Fraction'>`,
    },
    wrong: [
      "<class 'int'> <class 'int'>\n<class 'str'> <class 'bool'>\n<class 'fractions.Fraction'>",
      "<class 'int'> <class 'float'>\n<class 'int'> <class 'bool'>\n<class 'fractions.Fraction'>",
      "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'>\n<class 'float'>",
    ],
    explanation:
      "7 is an int and 7.0 a float. Anything in quotes is a str, and a comparison gives a bool. Fraction is a type too, and its full name includes the module it comes from.",
    hints: ["Quotes make a str whatever is inside.", "What type does a comparison give?"],
  }),
  written({
    id: "ty-names",
    concept: "py.types",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ty-names",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 5
print(type(x))
x = "five"
print(type(x))
`,
    },
    key: {
      kind: "output",
      expected: `<class 'int'>
<class 'str'>`,
    },
    wrong: ["<class 'int'>\n<class 'int'>", "int\nstr", "5\nfive"],
    explanation:
      "Types belong to values, not to names. x first refers to the int 5, then to the str five, and type reports the type of whatever x refers to at that moment.",
    hints: ["What does x refer to when each type is asked for?"],
  }),
  written({
    id: "ty-isinstance",
    concept: "py.types",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "ty-isinstance",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(isinstance(3, int), isinstance(3.0, int))
print(isinstance(True, int))
print(isinstance("3", str))
`,
    },
    key: {
      kind: "output",
      expected: `True False
True
True`,
    },
    explanation:
      "3 is an int, but 3.0 is a float, even though it is a whole number. A bool is a kind of int, so isinstance(True, int) is True. Anything in quotes is a str.",
    hints: ["Is 3.0 an int or a float?", "A bool is a kind of int."],
  }),
  written({
    id: "ty-float-check",
    concept: "py.types",
    mode: "reasoning",
    seconds: 120,
    difficulty: 0.5,
    slot: "ty-isinstance",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import math

ratio = 0.1 * 3
print(type(ratio), ratio == 0.3)
print(math.isclose(ratio, 0.3) and isinstance(ratio, float))
`,
    },
    key: {
      kind: "output",
      expected: `<class 'float'> False
True`,
    },
    explanation:
      "0.1 * 3 is the float 0.30000000000000004, so == 0.3 is False. It is within a billionth of 0.3, so isclose is True, and it is a float, so the and is True.",
    hints: ["What is 0.1 * 3 exactly, as a float?", "isclose allows a billionth of difference."],
  }),
  written({
    id: "ty-print-none",
    concept: "py.none",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ty-print-none",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `result = print("hi")
print(result)
`,
    },
    key: {
      kind: "output",
      expected: `hi
None`,
    },
    wrong: ["hi\nhi", "hi", "None"],
    explanation:
      "print shows hi, then gives back None, because it has no result to give. So result is None, and printing it shows None.",
    hints: ["What does print show?", "What does print give back?"],
  }),
  written({
    id: "ty-none-error",
    concept: "py.none",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ty-none-error",
    prompt: "What happens when this runs?",
    question: {
      kind: "choice",
      options: [
        "It prints `ADA`, then `ada`",
        "It stops with `AttributeError`, after printing ADA",
        "It stops with `NameError`, after printing ADA",
        "It prints `ADA`, then `None`",
      ],
      code: `name = "Ada"
shout = print(name.upper())
print(shout.lower())
`,
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "print shows ADA, but gives back None, so shout is None. None has no lower method, so Python stops with AttributeError: 'NoneType' object has no attribute 'lower'.",
    hints: ["What is shout after the second line?", "Does None have a lower method?"],
    run: "error",
  }),
  written({
    id: "ty-is-none",
    concept: "py.none",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "ty-is-none",
    version: "2",
    prompt: "What does this print?",
    question: {
      kind: "output",
      code: `best = None
print(best is None, best == 0)
`,
    },
    key: { kind: "output", expected: "True False" },
    explanation:
      "best is None, so best is None is True. None means no value, which is not the same as the number 0, so best == 0 is False.",
    hints: ["Is no value the same as zero?"],
  }),
  written({
    id: "ty-truthy",
    concept: "py.truthiness",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "ty-truthy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(bool(0), bool(7), bool(-1))
print(bool(""), bool(" "), bool("0"))
print(bool(None), bool(0.0))
`,
    },
    key: {
      kind: "output",
      expected: `False True True
False True True
False False`,
    },
    wrong: [
      "False True False\nFalse True True\nFalse False",
      "False True True\nFalse False True\nFalse False",
      "False True True\nFalse True False\nFalse False",
    ],
    explanation:
      'Zero, the empty string and None count as false; every other number and every non-empty string counts as true. A space is a character, so " " is not empty, and "0" is text holding one character.',
    hints: ["Only zero and empty values are falsy.", "Is a string holding a space empty?"],
  }),
  written({
    id: "ty-or-default",
    concept: "py.short-circuit",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "ty-or-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `name = ""
print(name or "Anonymous")
count = 0
print(count or 10)
`,
    },
    key: {
      kind: "output",
      expected: `Anonymous
10`,
    },
    explanation:
      "or gives back its left side if that counts as true, and otherwise its right side. The empty name counts as false, so Anonymous is used. But 0 counts as false too, so count or 10 gives 10, even though 0 might be a perfectly good count.",
    hints: ["Is the empty string truthy?", "Is 0 truthy?"],
  }),
  written({
    id: "ty-truthy-strip",
    concept: "py.truthiness",
    mode: "reasoning",
    seconds: 120,
    difficulty: 1,
    slot: "ty-truthy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(bool(" ".strip()), bool("0" * 0), bool(0.1 - 0.1))
print(bool("0" * 3), bool(None is None), bool(None == 0))
`,
    },
    key: {
      kind: "output",
      expected: `False False False
True True False`,
    },
    explanation:
      'Work out each value, then ask whether it is zero or empty. " ".strip() is the empty string, "0" * 0 is the empty string, and 0.1 - 0.1 is exactly 0.0, so all three are falsy. "0" * 3 is "000", text that is not empty. None is None is True, and None == 0 is False, since None equals only itself.',
    hints: ["What value is inside each bool(...)?", "Is the text empty after the method or the repeat?"],
  }),
  written({
    id: "ty-truthy-form",
    concept: "py.truthiness",
    mode: "fluency",
    seconds: 50,
    difficulty: 0,
    slot: "ty-truthy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `name = ""
age = 0
city = "Pune"
print(bool(name) + bool(age) + bool(city))
print(not name, not city)
`,
    },
    key: {
      kind: "output",
      expected: `1
True False`,
    },
    wrong: ["2\nTrue False", "1\nFalse True", "3\nTrue False"],
    explanation:
      "The empty name and the age of 0 are falsy, and Pune is truthy. True counts as 1 and False as 0, so the sum is 1. not gives True for the falsy name and False for the truthy city.",
    hints: ["Which of the three values are zero or empty?", "True behaves as 1 and False as 0."],
  }),
  written({
    id: "ty-truthy-find",
    concept: "py.truthiness",
    mode: "reasoning",
    seconds: 120,
    difficulty: 1,
    slot: "ty-truthy",
    prompt:
      'How many of these six values count as false? `len("")`, `"abc".find("a")`, `"abc".find("z")`, `"Ada".lower() == "ada"`, `round(0.4)`, `"  ".strip()`',
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    check:
      'sum(1 for v in [len(""), "abc".find("a"), "abc".find("z"), "Ada".lower() == "ada", round(0.4), "  ".strip()] if not v)',
    explanation:
      'Work out each value first. len("") is 0, falsy. "abc".find("a") is 0, the position of a, and 0 is falsy even though a was found. "abc".find("z") is -1, which is not zero, so it is truthy even though z was not found. The comparison is True. round(0.4) is 0, falsy, and "  ".strip() is empty, falsy. That is four.',
    hints: ["What does find give when the text starts with what it looks for?", "Is -1 zero?"],
  }),
  written({
    id: "sc-not",
    concept: "py.short-circuit",
    mode: "fluency",
    seconds: 60,
    difficulty: 0.5,
    slot: "sc-value",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(not "", not "hello")
print(not 0 or "zero")
print(not None and 7)
`,
    },
    key: {
      kind: "output",
      expected: `True False
True
7`,
    },
    wrong: ["True False\nzero\n7", "True False\nTrue\nTrue", "False True\nTrue\n7"],
    explanation:
      'not always gives a bool, and it goes before and and or. not "" is True and not "hello" is False. (not 0) is True, which settles the or, so it is the answer. (not None) is True, which does not settle the and, so the and gives back its right-hand side, 7.',
    hints: ["not gives a bool; and and or give back one of their values.", "not goes before and and or."],
  }),
  written({
    id: "sc-none-guard",
    concept: "py.short-circuit",
    mode: "fluency",
    seconds: 60,
    difficulty: 0,
    slot: "sc-guard",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `name = None
print(name and name.upper())
name = "ada"
print(name and name.upper())
print(name.upper() or "nobody")
`,
    },
    key: {
      kind: "output",
      expected: `None
ADA
ADA`,
    },
    wrong: ["None\nADA\nnobody", "False\nADA\nADA", "None\nTrue\nADA"],
    explanation:
      'None is falsy, so the first and gives back None and never calls upper. Once name is "ada", which is truthy, and gives back name.upper(), ADA. ADA is truthy too, so the or gives it back and never looks at "nobody".',
    hints: ["Is name truthy or falsy at each line?", "and and or give back one of their values, not always a bool."],
  }),
  written({
    id: "sc-precedence",
    concept: "py.short-circuit",
    mode: "reasoning",
    seconds: 120,
    difficulty: 1,
    slot: "sc-guard",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(0 or 5 and 7)
print(3 or 0 and 1 / 0)
print("" and "a" or "b")
`,
    },
    key: {
      kind: "output",
      expected: `7
3
b`,
    },
    explanation:
      'and goes before or. The first line is 0 or (5 and 7): 5 is truthy, so the and gives 7, and 0 or 7 gives 7. The second is 3 or (0 and 1 / 0): 3 is truthy, so the or is settled at once and the division is never worked out. The third is ("" and "a") or "b": the empty string settles the and, and "" or "b" gives b.',
    hints: ["Put brackets round each and first.", "Does the left of each or settle it?"],
  }),
  written({
    id: "sc-fix-first",
    concept: "py.short-circuit",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ty-fix-print",
    prompt:
      "This program stops with an IndexError on its second word. Fix the two lines that set `first` and `second`, without an `if`, so that each is the word's first letter in capitals, or a dash when the word is empty.",
    question: {
      kind: "code",
      fileName: "first_letters.py",
      starterCode: `# Each word's first letter in capitals, or a dash for an empty word.
word = "pune"
first = word[0].upper() or "-"
print(f"First letter: {first}")
word = ""
second = word[0].upper() or "-"
print(f"First letter: {second}")
`,
      tests: `def test_word():
    expect_equal(word, "")


def test_letters():
    expect_equal((first, second), ("P", "-"))


def test_lines():
    expect_equal(output(), "First letter: P\\nFirst letter: -\\n")
`,
    },
    solution: `# Each word's first letter in capitals, or a dash for an empty word.
word = "pune"
first = word and word[0].upper() or "-"
print(f"First letter: {first}")
word = ""
second = word and word[0].upper() or "-"
print(f"First letter: {second}")
`,
    hints: [
      "Indexing empty text fails, so something must stop Python before word[0].",
      "and stops at a falsy left-hand side, and or then supplies the dash.",
    ],
  }),
  written({
    id: "ty-fix-print",
    concept: "py.none",
    mode: "reasoning",
    difficulty: 0,
    slot: "ty-fix-print",
    prompt:
      "This program crashes on its last line. Read the error, then fix it so `clean` holds the tidy title and the program prints it and its length.",
    question: {
      kind: "code",
      fileName: "title.py",
      starterCode: `# Should print the tidy title, then its length.
title = "  Bedrock  "
clean = print(title.strip())
print(len(clean))
`,
      tests: withTries(
        `def test_clean():
    expect_equal(clean, "Bedrock")


def test_lines():
    expect_equal(output(), "Bedrock\\n7\\n")
`,
        [
          { set: { title: '"Hello world   "' }, names: { clean: "'Hello world'" }, prints: "Hello world\n11\n" },
          { set: { title: '"Python"' }, names: { clean: "'Python'" }, prints: "Python\n6\n" },
        ],
      ),
    },
    solution: `# Should print the tidy title, then its length.
title = "  Bedrock  "
clean = title.strip()
print(clean)
print(len(clean))
`,
    hints: ["What does print give back?", "Store the stripped title first, then print it and its length."],
  }),
  written({
    id: "ty-write-default",
    concept: "py.short-circuit",
    mode: "reasoning",
    difficulty: 0,
    slot: "ty-fix-print",
    prompt:
      "Set `shown` to the nickname, or to the full name when the nickname is empty, in one line with `or`. Then print `Signed in as Ada Lovelace` from it.",
    question: {
      kind: "code",
      fileName: "signed_in.py",
      starterCode: `# Show the nickname if there is one, and the full name if it is empty.
nickname = ""
full_name = "Ada Lovelace"
`,
      tests: withTries(
        `def test_names_unchanged():
    expect_equal((nickname, full_name), ("", "Ada Lovelace"))


def test_shown():
    expect_equal(shown, "Ada Lovelace")


def test_line():
    expect_equal(output(), "Signed in as Ada Lovelace\\n")
`,
        [
          {
            set: { nickname: '"Ada"', full_name: '"Ada Lovelace"' },
            names: { shown: "'Ada'" },
            prints: "Signed in as Ada\n",
          },
          {
            set: { nickname: '""', full_name: '"Alan Turing"' },
            names: { shown: "'Alan Turing'" },
            prints: "Signed in as Alan Turing\n",
          },
        ],
      ),
    },
    solution: `# Show the nickname if there is one, and the full name if it is empty.
nickname = ""
full_name = "Ada Lovelace"
shown = nickname or full_name
print(f"Signed in as {shown}")
`,
    hints: ["Empty text is falsy.", "a or b gives a when a is truthy, and b otherwise."],
  }),
  written({
    id: "ty-write-convert",
    concept: "py.types",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ty-fix-print",
    prompt:
      "Set `looks_whole` to whether the text is all digits, and `value` to the text as an int. Then print `2048 is an int: True`, using `isinstance` for the last word.",
    question: {
      kind: "code",
      fileName: "convert.py",
      starterCode: `# Text that should hold a whole number.
text = "2048"
`,
      tests: withTries(
        `def test_text_unchanged():
    expect_equal(text, "2048")


def test_checked():
    expect_equal(looks_whole, True)


def test_value():
    expect_equal(value, 2048)
    expect_equal(type(value), int)


def test_line():
    expect_equal(output(), "2048 is an int: True\\n")
`,
        [
          { set: { text: '"7"' }, names: { looks_whole: "True", value: "7" }, prints: "7 is an int: True\n" },
          {
            set: { text: '"65536"' },
            names: { looks_whole: "True", value: "65536" },
            prints: "65536 is an int: True\n",
          },
        ],
      ),
    },
    solution: `# Text that should hold a whole number.
text = "2048"
looks_whole = text.isdigit()
value = int(text)
print(f"{value} is an int: {isinstance(value, int)}")
`,
    hints: [
      "isdigit says whether every character is a digit.",
      "int turns the text into a number.",
      "isinstance(value, int) gives the last word.",
    ],
  }),
];
