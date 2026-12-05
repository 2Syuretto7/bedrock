import "server-only";
import { written } from "@/engine/learn/items";

/** Captures what a call prints, for tests of functions that should print nothing. */
const CAPTURE = `import contextlib
import io


def printed_by(call):
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        call()
    return buffer.getvalue()
`;

/** The questions written for Return values, each served as written. */
export const questions = [
  // Returning a value.
  written({
    id: "rt-triple",
    concept: "py.return",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rt-return",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def triple(n):
    return 3 * n

x = triple(4) + triple(1)
print(x)
`,
    },
    key: { kind: "output", expected: "15" },
    wrong: ["12", "5", "3"],
    explanation: "triple(4) is replaced by 12 and triple(1) by 3, so x is 12 + 3 = 15.",
    hints: ["What does each call hand back?", "Replace each call by its value, then add."],
  }),
  written({
    id: "rt-area-difference",
    concept: "py.return",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-return",
    prompt: "What number does `y` hold after this runs?",
    question: {
      kind: "number",
      code: `def area(w, h):
    return w * h

y = area(3, 4) - area(1, 2)
`,
    },
    key: { kind: "number", value: 10 },
    wrong: ["12", "14", "2"],
    explanation: "area(3, 4) returns 12 and area(1, 2) returns 2, so y is 12 − 2 = 10.",
    hints: ["Work out each call on its own.", "Then take one from the other."],
    run: { value: "y" },
  }),
  written({
    id: "rt-printed-none",
    concept: "py.return",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-print",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def half(n):
    print(n // 2)

result = half(10)
print(result)
`,
    },
    key: { kind: "output", expected: "5\nNone" },
    wrong: ["5\n5", "5", "None"],
    explanation:
      "The call prints 5 from inside the function, but half has no return, so the call hands back None, and result is None. Printing result prints None.",
    hints: ["Does half return anything?", "What does a call give back when there is no return?"],
  }),
  written({
    id: "rt-nested",
    concept: "py.return",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def add_one(n):
    return n + 1

print(add_one(add_one(5)))
`,
    },
    key: { kind: "output", expected: "7" },
    wrong: ["6", "5", "None"],
    explanation:
      "The inner call is worked out first and is replaced by 6. The outer call is then add_one(6), which is 7.",
    hints: ["Which call is worked out first?", "Replace the inner call by its value."],
  }),
  written({
    id: "rt-even",
    concept: "py.return",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def is_even(n):
    return n % 2 == 0

for k in range(1, 6):
    if is_even(k):
        print(k)
`,
    },
    key: { kind: "output", expected: "2\n4" },
    wrong: ["1\n3\n5", "2", "False\nTrue\nFalse\nTrue\nFalse"],
    explanation:
      "is_even returns True or False, which the if tests. It is True for 2 and 4, the even numbers from 1 to 5, so those are printed.",
    hints: ["What does is_even(k) return for each k?", "The if prints k only when the call is True."],
  }),
  written({
    id: "rt-two-functions",
    concept: "py.return",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rt-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(x):
    return 2 * x + 1

def g(x):
    return x * x

print(f(g(3)), g(f(3)))
`,
    },
    key: { kind: "output", expected: "19 49" },
    explanation:
      "f(g(3)): g(3) is 9, and f(9) is 19. g(f(3)): f(3) is 7, and g(7) is 49. The order of the calls matters.",
    hints: ["Work out the inner call of each first.", "f(g(3)) and g(f(3)) are different."],
  }),
  written({
    id: "rt-bills",
    concept: "py.return",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rt-print",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def cost(units):
    return units * 4 + 20

total = 0
for month in range(1, 4):
    total = total + cost(month * 10)
print(total)
`,
    },
    key: { kind: "output", expected: "300" },
    explanation:
      "The calls are cost(10), cost(20) and cost(30), which return 60, 100 and 140. The loop adds each to total: 60 + 100 + 140 = 300.",
    hints: ["What argument does each pass give cost?", "Add up what the three calls return."],
  }),
  written({
    id: "rt-write-average",
    concept: "py.return",
    mode: "reasoning",
    difficulty: 0,
    slot: "rt-write",
    prompt:
      "Define `average(a, b, c)` so that it returns the mean of its three arguments, printing nothing itself. Then print `average(4, 8, 9)`.",
    question: {
      kind: "code",
      fileName: "average.py",
      starterCode: `def average(a, b, c):
    print((a + b + c) / 3)
`,
      tests: `${CAPTURE}

def test_returns_the_mean():
    expect_equal(average(1, 2, 3), 2.0)
    expect_equal(average(10, 0, 5), 5.0)


def test_prints_nothing_itself():
    expect_equal(printed_by(lambda: average(1, 2, 3)), "")


def test_program():
    expect_equal(output(), "7.0\\n")
`,
    },
    solution: `def average(a, b, c):
    return (a + b + c) / 3


print(average(4, 8, 9))
`,
    hints: ["Swap the print in the body for a return.", "The program then prints what the call returns."],
  }),

  // Returning early, and None.
  written({
    id: "er-size",
    concept: "py.early-return",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rt-early",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def size(n):
    if n < 0:
        return -n
    return n

print(size(-6), size(4))
`,
    },
    key: { kind: "output", expected: "6 4" },
    wrong: ["-6 4", "6 -4", "6"],
    explanation:
      "For −6 the test is true, so the call returns −(−6) = 6 and ends. For 4 the test is false, so the last line returns 4.",
    hints: ["Which return runs for −6?", "Which return runs for 4?"],
  }),
  written({
    id: "er-first-even",
    concept: "py.early-return",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-early",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def first_even(a, b):
    for n in range(a, b):
        if n % 2 == 0:
            return n
    return -1

print(first_even(3, 9))
print(first_even(5, 6))
`,
    },
    key: { kind: "output", expected: "4\n-1" },
    wrong: ["4\n6", "8\n-1", "4\nNone"],
    explanation:
      "range(3, 9) starts 3, 4, …, and 4 is even, so the first call returns 4 at once. range(5, 6) holds only 5, which is odd, so the loop ends and the last line returns −1.",
    hints: ["The first even number found is returned at once.", "What does range(5, 6) hold?"],
  }),
  written({
    id: "er-unreached",
    concept: "py.early-return",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rt-early",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def check(n):
    if n > 10:
        return "big"
        print("never")
    print("small")
    return "small"

print(check(12))
`,
    },
    key: { kind: "output", expected: "big" },
    wrong: ["big\nnever", "never\nbig", "small\nsmall"],
    explanation:
      "12 > 10, so the call returns big and ends there: the print after the return never runs, and neither does anything below. The program then prints big.",
    hints: ["Which branch does 12 take?", "Does anything after a return run?"],
  }),
  written({
    id: "er-sign",
    concept: "py.early-return",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-none",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def sign(n):
    if n > 0:
        return "positive"
    if n < 0:
        return "negative"

print(sign(0))
`,
    },
    key: { kind: "output", expected: "None" },
    wrong: ["0", "positive", "negative"],
    explanation:
      "0 is neither greater nor less than 0, so neither return runs and the call reaches the end of the body. A call that returns nothing gives back None.",
    hints: ["Does either test hold for 0?", "What does a call give back without a return?"],
  }),
  written({
    id: "er-none-plus",
    concept: "py.early-return",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "rt-none",
    prompt: "This program prints `5`, then stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def add(a, b):
    print(a + b)

total = add(2, 3) + 1
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["NameError", "ValueError", "SyntaxError"],
    explanation:
      "add prints 5 but returns nothing, so the call is None, and None + 1 cannot be worked out: TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'.",
    hints: ["What does add(2, 3) hand back?", "Can None be added to a number?"],
    run: "error",
  }),
  written({
    id: "er-find-passes",
    concept: "py.early-return",
    mode: "reasoning",
    seconds: 60,
    difficulty: 0.5,
    slot: "rt-early",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `def find(target):
    for n in range(1, 100):
        print(n)
        if n * n >= target:
            return n
    return 0

find(30)
`,
    },
    key: { kind: "number", value: 6 },
    explanation:
      "Each pass prints n, then returns if n × n has reached 30. 5 × 5 = 25 is too small and 6 × 6 = 36 is enough, so the passes for 1 to 6 print, and the return ends the loop: 6 lines.",
    hints: ["Which is the first n with n × n at least 30?", "The print comes before the test on each pass."],
    run: "lines",
  }),
  written({
    id: "er-grades",
    concept: "py.early-return",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rt-early",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def grade(marks):
    if marks >= 75:
        return "A"
    if marks >= 60:
        return "B"
    if marks >= 40:
        return "C"
    return "F"

print(grade(75), grade(59), grade(40), grade(39))
`,
    },
    key: { kind: "output", expected: "A C C F" },
    explanation:
      "Each call returns at the first test that holds. 75 meets the first exactly, 59 and 40 first meet the third, and 39 meets none, so the last line returns F.",
    hints: ["Each test is reached only if the ones above failed.", ">= includes the boundary itself."],
  }),
  written({
    id: "er-write-square",
    concept: "py.early-return",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rt-write",
    prompt:
      "Define `is_square(n)` that returns `True` when the whole number `n` is a perfect square, such as 0, 1, 4 or 9, and `False` otherwise. Try k = 0, 1, 2 and so on, and `return True` or `return False` as soon as k × k reaches or passes `n`.",
    question: {
      kind: "code",
      fileName: "squares.py",
      starterCode: `def is_square(n):
    pass
`,
      tests: `def test_small_numbers():
    expect_equal([is_square(n) for n in range(10)], [True, True, False, False, True, False, False, False, False, True])


def test_larger():
    expect_equal((is_square(144), is_square(145), is_square(99)), (True, False, False))


def test_count_below_100():
    expect_equal(sum(1 for n in range(100) if is_square(n)), 10)
`,
    },
    solution: `def is_square(n):
    for k in range(n + 1):
        if k * k == n:
            return True
        if k * k > n:
            return False
`,
    hints: [
      "A for loop over range(n + 1) tries every k that could work.",
      "If k × k equals n, the answer is settled; if it has passed n, so is the answer.",
      "Each answer is a return inside the loop.",
    ],
  }),
  written({
    id: "er-write-vowel",
    concept: "py.early-return",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rt-write",
    prompt:
      "Define `first_vowel(word)` that returns the position of the first vowel (`a`, `e`, `i`, `o` or `u`) in `word`, counting from 0, or `-1` if it has none.",
    question: {
      kind: "code",
      fileName: "vowels.py",
      starterCode: `def first_vowel(word):
    return 0
`,
      tests: `def test_found():
    expect_equal((first_vowel("python"), first_vowel("apple"), first_vowel("strength")), (4, 0, 3))


def test_none():
    expect_equal((first_vowel("rhythm"), first_vowel("")), (-1, -1))
`,
    },
    solution: `def first_vowel(word):
    for i in range(len(word)):
        if word[i] in "aeiou":
            return i
    return -1
`,
    hints: ["Loop over the positions with range(len(word)).", "Return the position as soon as its letter is a vowel."],
  }),
];
