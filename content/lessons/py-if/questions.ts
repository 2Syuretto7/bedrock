import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Choosing a path: if, elif and else, each served as written. */
export const questions = [
  written({
    id: "if-skip",
    concept: "py.if",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "if-block",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `level = 7
if level > 10:
    print("High")
    print("Slow down")
print("Level", level)
`,
    },
    key: { kind: "output", expected: "Level 7" },
    wrong: ["High\nSlow down\nLevel 7", "Slow down\nLevel 7", "High\nLevel 7"],
    explanation:
      "7 > 10 is False, so Python skips the whole indented block, both lines of it. The last line has no indent, so it is not part of the block and always runs.",
    hints: ["Is 7 > 10 True or False?", "Which lines belong to the block under the if?"],
  }),
  written({
    id: "if-indent",
    concept: "py.if",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "if-indent",
    prompt: "What error does this program stop with?",
    question: {
      kind: "word",
      code: `score = 80
if score > 50:
print("Pass")
`,
    },
    key: { kind: "word", expected: "IndentationError" },
    wrong: ["NameError", "TypeError", "ValueError"],
    explanation:
      "An if must be followed by an indented block. The print line starts at the left edge, so the block is empty, and Python stops with IndentationError: expected an indented block after 'if' statement. Nothing runs, not even the first line.",
    hints: ["What must come after the colon of an if?", "Look at where the print line starts."],
    run: "error",
  }),
  written({
    id: "if-inside",
    concept: "py.if",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "if-indent",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 3
if x > 5:
    print("big")
print("checked")
if x < 5:
    print("small")
    print("done")
`,
    },
    key: { kind: "output", expected: "checked\nsmall\ndone" },
    wrong: ["big\nchecked\nsmall\ndone", "checked\nsmall", "checked"],
    explanation:
      "3 > 5 is False, so big is skipped. checked has no indent, so it runs either way. 3 < 5 is True, so both indented lines under the second if run.",
    hints: ["Work out each condition for x = 3.", "Which lines are indented under each if?"],
  }),
  written({
    id: "if-else",
    concept: "py.if",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "if-else",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 14
if n % 4 == 0:
    print(n, "is a multiple of 4")
else:
    print(n, "is not a multiple of 4")
print("checked")
`,
    },
    key: { kind: "output", expected: "14 is not a multiple of 4\nchecked" },
    wrong: [
      "14 is a multiple of 4\nchecked",
      "14 is not a multiple of 4",
      "14 is a multiple of 4\n14 is not a multiple of 4\nchecked",
    ],
    explanation:
      "14 % 4 is 2, not 0, so the condition is False and only the else block runs. Exactly one of the two blocks runs, and the last line runs either way.",
    hints: ["What is 14 % 4?", "How many of the two blocks can run?"],
  }),
  written({
    id: "if-truthy",
    concept: "py.if",
    mode: "reasoning",
    seconds: 150,
    difficulty: 0,
    slot: "if-truthy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `name = ""
if name:
    print("Hello,", name)
else:
    print("Hello, stranger")
count = 0
if count:
    print("Some left")
print("End")
`,
    },
    key: { kind: "output", expected: "Hello, stranger\nEnd" },
    explanation:
      "An if judges any value by its truthiness. The empty string counts as false, so the else block runs. 0 counts as false too, so Some left is skipped, and End runs either way.",
    hints: ["Does the empty string count as true or false?", "And 0?"],
  }),
  written({
    id: "if-change",
    concept: "py.if",
    mode: "reasoning",
    seconds: 150,
    difficulty: 0.5,
    slot: "if-else",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 4
if x < 5:
    x = x + 3
if x < 5:
    x = x * 10
else:
    x = x - 1
print(x)
`,
    },
    key: { kind: "output", expected: "6" },
    explanation:
      "4 < 5, so x becomes 7. The second if asks about x as it is now, and 7 < 5 is False, so the else block runs and x becomes 6. Each condition is checked when Python reaches it, with the values names hold at that moment.",
    hints: ["What is x after the first if?", "The second condition uses the new value of x."],
  }),
  written({
    id: "if-write-abs",
    concept: "py.if",
    mode: "reasoning",
    difficulty: 0,
    slot: "if-write",
    prompt:
      "Without using `abs`, set `distance` to how far `x` is from 0, using an `if`. Then print `Distance: 17` from it.",
    question: {
      kind: "code",
      fileName: "distance.py",
      starterCode: `# A reading that may be below zero.
x = -17
`,
      tests: withTries(
        `def test_x_unchanged():
    expect_equal(x, -17)


def test_distance():
    expect_equal(distance, 17)


def test_line():
    expect_equal(output(), "Distance: 17\\n")
`,
        [
          { set: { x: "17" }, names: { distance: "17" }, prints: "Distance: 17\n" },
          { set: { x: "0" }, names: { distance: "0" }, prints: "Distance: 0\n" },
          { set: { x: "-3" }, names: { distance: "3" }, prints: "Distance: 3\n" },
        ],
      ),
    },
    solution: `# A reading that may be below zero.
x = -17
distance = x
if x < 0:
    distance = -x
print(f"Distance: {distance}")
`,
    hints: ["Start with distance = x.", "When x is below zero, its distance from 0 is -x."],
  }),
  written({
    id: "if-write-ticket",
    concept: "py.if",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "if-write",
    prompt:
      "A ticket costs 200 rupees, but 120 for anyone under 12 or aged 65 or over. Set `price` from `age` with an `if` and an `else`, then print `Price: 120`.",
    question: {
      kind: "code",
      fileName: "ticket.py",
      starterCode: `# The visitor's age, in years.
age = 70
`,
      tests: withTries(
        `def test_age_unchanged():
    expect_equal(age, 70)


def test_price():
    expect_equal(price, 120)


def test_line():
    expect_equal(output(), "Price: 120\\n")
`,
        [
          { set: { age: "11" }, names: { price: "120" }, prints: "Price: 120\n" },
          { set: { age: "12" }, names: { price: "200" }, prints: "Price: 200\n" },
          { set: { age: "64" }, names: { price: "200" }, prints: "Price: 200\n" },
          { set: { age: "65" }, names: { price: "120" }, prints: "Price: 120\n" },
          { set: { age: "30" }, names: { price: "200" }, prints: "Price: 200\n" },
        ],
      ),
    },
    solution: `# The visitor's age, in years.
age = 70
if age < 12 or age >= 65:
    price = 120
else:
    price = 200
print(f"Price: {price}")
`,
    hints: ["The cheaper price has two reasons: join them with or.", "Under 12 is age < 12; 65 or over is age >= 65."],
  }),
  written({
    id: "elif-chain",
    concept: "py.elif",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "elif-chain",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `t = 23
if t < 0:
    print("freezing")
elif t < 15:
    print("cold")
elif t < 25:
    print("mild")
else:
    print("hot")
`,
    },
    key: { kind: "output", expected: "mild" },
    wrong: ["hot", "cold", "cold\nmild"],
    explanation:
      "Python checks from the top: 23 < 0 is False, 23 < 15 is False, 23 < 25 is True, so mild prints and the rest of the chain is skipped.",
    hints: ["Check the conditions in order, from the top.", "Which is the first one that is True?"],
  }),
  written({
    id: "elif-band",
    concept: "py.elif",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "elif-chain",
    prompt: "What number does `band` hold after this runs?",
    question: {
      kind: "number",
      code: `size = 300
if size < 100:
    band = 1
elif size < 250:
    band = 2
elif size < 500:
    band = 3
else:
    band = 4
`,
    },
    key: { kind: "number", value: 3 },
    wrong: ["4", "2", "1"],
    explanation:
      "300 < 100 and 300 < 250 are both False, and 300 < 500 is True, so band becomes 3 and the else is never reached.",
    hints: ["Which is the first condition that holds for 300?"],
    run: { value: "band" },
  }),
  written({
    id: "elif-order",
    concept: "py.elif",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "elif-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `score = 95
if score >= 50:
    print("Pass")
elif score >= 75:
    print("Merit")
elif score >= 90:
    print("Distinction")
`,
    },
    key: { kind: "output", expected: "Pass" },
    wrong: ["Distinction", "Pass\nMerit\nDistinction", "Merit"],
    explanation:
      "95 >= 50 is True, so Pass prints and the chain is over. The narrower tests below it are never checked: with the widest test first, no score can ever reach Merit or Distinction.",
    hints: ["Which condition does Python check first?", "Once a branch runs, are the others checked?"],
  }),
  written({
    id: "elif-vs-ifs",
    concept: "py.elif",
    mode: "reasoning",
    seconds: 195,
    difficulty: 0.5,
    slot: "elif-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 12
if x > 5:
    print("more than 5")
if x > 10:
    print("more than 10")
if x > 5:
    print("first")
elif x > 10:
    print("second")
else:
    print("third")
`,
    },
    key: { kind: "output", expected: "more than 5\nmore than 10\nfirst" },
    explanation:
      "The first two ifs are separate, so each is checked, and both hold for 12. The last if, elif and else are one chain: x > 5 holds, so first prints and second is never considered, though it holds too.",
    hints: ["Which ifs start a chain of their own?", "In a chain, how many branches can run?"],
  }),
  written({
    id: "elif-none",
    concept: "py.elif",
    mode: "reasoning",
    seconds: 150,
    difficulty: 0.5,
    slot: "elif-chain",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `word = "Bedrock"
if word[0] == "A":
    print("starts with A")
elif "z" in word:
    print("has a z")
elif len(word) > 10:
    print("long")
print("done")
`,
    },
    key: { kind: "output", expected: "done" },
    explanation:
      "The first letter is B, there is no z, and Bedrock has 7 letters, so no condition holds. With no else, no branch of the chain runs at all, and only the line after it prints.",
    hints: ["Check each condition for Bedrock.", "What happens when no condition holds and there is no else?"],
  }),
  written({
    id: "elif-write-sign",
    concept: "py.elif",
    mode: "reasoning",
    difficulty: 0,
    slot: "if-write",
    prompt:
      'Set `sign` to `"positive"`, `"negative"` or `"zero"` to describe `x`, with an `if`, an `elif` and an `else`. Then print `x is negative` from it.',
    question: {
      kind: "code",
      fileName: "sign.py",
      starterCode: `# A change in the loss.
x = -4
`,
      tests: withTries(
        `def test_x_unchanged():
    expect_equal(x, -4)


def test_sign():
    expect_equal(sign, "negative")


def test_line():
    expect_equal(output(), "x is negative\\n")
`,
        [
          { set: { x: "5" }, names: { sign: "'positive'" }, prints: "x is positive\n" },
          { set: { x: "0" }, names: { sign: "'zero'" }, prints: "x is zero\n" },
          { set: { x: "-1" }, names: { sign: "'negative'" }, prints: "x is negative\n" },
        ],
      ),
    },
    solution: `# A change in the loss.
x = -4
if x > 0:
    sign = "positive"
elif x < 0:
    sign = "negative"
else:
    sign = "zero"
print(f"x is {sign}")
`,
    hints: ["Three paths: one if, one elif and an else.", "Which case is left for the else?"],
  }),
  written({
    id: "elif-write-leap",
    concept: "py.elif",
    mode: "reasoning",
    difficulty: 1,
    slot: "if-write",
    prompt:
      "A year is a leap year when it divides by 4, except that a year dividing by 100 is one only when it also divides by 400. Set `leap` to `True` or `False` for `year` with one chain of `if`, `elif` and `else`, then print `1900 is a leap year: False`.",
    question: {
      kind: "code",
      fileName: "leap.py",
      starterCode: `year = 1900
`,
      tests: withTries(
        `def test_year_unchanged():
    expect_equal(year, 1900)


def test_leap():
    expect_equal(leap, False)


def test_line():
    expect_equal(output(), "1900 is a leap year: False\\n")
`,
        [
          { set: { year: "2024" }, names: { leap: "True" }, prints: "2024 is a leap year: True\n" },
          { set: { year: "2000" }, names: { leap: "True" }, prints: "2000 is a leap year: True\n" },
          { set: { year: "2023" }, names: { leap: "False" }, prints: "2023 is a leap year: False\n" },
          { set: { year: "2100" }, names: { leap: "False" }, prints: "2100 is a leap year: False\n" },
          { set: { year: "1600" }, names: { leap: "True" }, prints: "1600 is a leap year: True\n" },
        ],
      ),
    },
    solution: `year = 1900
if year % 400 == 0:
    leap = True
elif year % 100 == 0:
    leap = False
elif year % 4 == 0:
    leap = True
else:
    leap = False
print(f"{year} is a leap year: {leap}")
`,
    hints: [
      "Put the narrowest rule first: dividing by 400.",
      "Then dividing by 100, then by 4.",
      "Divides by d is year % d == 0.",
    ],
  }),
];
