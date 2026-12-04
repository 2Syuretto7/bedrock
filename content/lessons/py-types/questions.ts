import "server-only";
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
    concept: "py.truthiness",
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
      tests: `def test_clean():
    expect_equal(clean, "Bedrock")


def test_lines():
    expect_equal(output(), "Bedrock\\n7\\n")
`,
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
    concept: "py.truthiness",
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
      tests: `def test_names_unchanged():
    expect_equal((nickname, full_name), ("", "Ada Lovelace"))


def test_shown():
    expect_equal(shown, "Ada Lovelace")


def test_line():
    expect_equal(output(), "Signed in as Ada Lovelace\\n")
`,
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
      tests: `def test_text_unchanged():
    expect_equal(text, "2048")


def test_checked():
    expect_equal(looks_whole, True)


def test_value():
    expect_equal(value, 2048)
    expect_equal(type(value), int)


def test_line():
    expect_equal(output(), "2048 is an int: True\\n")
`,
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
