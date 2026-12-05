import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Lists, each served as written. */
export const questions = [
  // A list of values.
  written({
    id: "ls-two-ends",
    concept: "py.lists",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ls-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [4, 9, 2, 7]
print(xs[1], xs[-1])
`,
    },
    key: { kind: "output", expected: "9 7" },
    wrong: ["4 7", "9 2", "4 2"],
    explanation: "Indexes count from 0, so xs[1] is the second item, 9. Index −1 is the last item, 7.",
    hints: ["Which item is at index 0?", "Index −1 counts from the back."],
  }),
  written({
    id: "ls-day-slice",
    concept: "py.lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ls-slice",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `days = ["mon", "tue", "wed", "thu", "fri"]
print(days[1:3])
`,
    },
    key: { kind: "output", expected: "['tue', 'wed']" },
    wrong: ["['tue', 'wed', 'thu']", "['mon', 'tue', 'wed']", "tue wed"],
    explanation:
      "The slice starts at index 1, tue, and stops just before index 3, so it takes indexes 1 and 2. A slice of a list is a list, so it prints with brackets and quotes.",
    hints: ["Which indexes does 1:3 take?", "Is the item at the stop index included?"],
  }),
  written({
    id: "ls-len-tail",
    concept: "py.lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ls-slice",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `xs = [5, 10, 15, 20, 25, 30]
n = len(xs[2:])
`,
    },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "2"],
    explanation: "xs[2:] runs from index 2 to the end, [15, 20, 25, 30], which has 4 items.",
    hints: ["Write out xs[2:].", "How many items are left after the first two?"],
    run: { value: "n" },
  }),
  written({
    id: "ls-past-end",
    concept: "py.lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ls-slice",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `xs = [1, 2, 3]
print(xs[0:10])
print(xs[3])
`,
    },
    key: { kind: "word", expected: "IndexError" },
    wrong: ["ValueError", "TypeError", "NameError"],
    explanation:
      "The slice xs[0:10] is fine: a slice takes whatever there is. But the list has indexes 0, 1 and 2 only, so xs[3] stops the program with IndexError.",
    hints: ["Which line fails: the slice or the index?", "What is the last index of a list of three?"],
    run: "error",
  }),
  written({
    id: "ls-join-repeat",
    concept: "py.lists",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ls-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = [1, 2]
b = [3]
print(a + b * 2)
`,
    },
    key: { kind: "output", expected: "[1, 2, 3, 3]" },
    wrong: ["[1, 2, 6]", "[1, 2, 3, 1, 2, 3]", "[2, 4, 6]"],
    explanation:
      "* comes before +, as in arithmetic. b * 2 repeats the list, [3, 3], and + then joins a to it: [1, 2, 3, 3].",
    hints: ["Which is worked out first, + or *?", "What does * do to a list?"],
  }),
  written({
    id: "ls-in-equal",
    concept: "py.lists",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ls-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(3 in [1, 2, 3], [1, 2] == [2, 1], "a" in ["ab", "c"])
`,
    },
    key: { kind: "output", expected: "True False False" },
    explanation:
      '3 is an item of the list, so the first is True. Equal lists need the same items in the same order, so the second is False. The third asks whether "a" is an item, and it is not: "ab" is an item that contains a, which is a different thing.',
    hints: ["For a list, in asks about whole items.", "Does order matter when lists are compared?"],
  }),
  written({
    id: "ls-every-other",
    concept: "py.lists",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ls-slice",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [10, 20, 30, 40, 50, 60]
print(xs[::2], xs[-2:])
`,
    },
    key: { kind: "output", expected: "[10, 30, 50] [50, 60]" },
    explanation:
      "xs[::2] runs the whole list with a step of 2, taking indexes 0, 2 and 4. xs[-2:] starts at the second item from the back and runs to the end.",
    hints: ["Which indexes does a step of 2 take from the start?", "Where does index −2 point?"],
  }),
  written({
    id: "ls-write-trim",
    concept: "py.lists",
    mode: "reasoning",
    difficulty: 0,
    slot: "ls-write",
    prompt:
      "Define `trim(xs)` so that it returns a new list holding every item of `xs` except the first and the last. A list of two items or fewer gives `[]`. Then print `trim([3, 1, 4, 1, 5])`.",
    question: {
      kind: "code",
      fileName: "trim.py",
      starterCode: `def trim(xs):
    return xs
`,
      tests: `def test_middle():
    expect_equal(trim([3, 1, 4, 1, 5]), [1, 4, 1])
    expect_equal(trim(["a", "b", "c"]), ["b"])


def test_short_lists():
    expect_equal(trim([7, 8]), [])
    expect_equal(trim([7]), [])
    expect_equal(trim([]), [])


def test_leaves_the_argument_alone():
    xs = [1, 2, 3, 4]
    trim(xs)
    expect_equal(xs, [1, 2, 3, 4])


def test_program():
    expect_equal(output(), "[1, 4, 1]\\n")
`,
    },
    solution: `def trim(xs):
    return xs[1:-1]


print(trim([3, 1, 4, 1, 5]))
`,
    hints: ["A slice is a new list, and it never fails.", "Start at index 1 and stop before the last item."],
  }),

  // Building a list, and the built-ins for lists.
  written({
    id: "lb-running",
    concept: "py.list-loops",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "lb-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `total = 0
for x in [3, 5, 8]:
    total = total + x
print(total)
`,
    },
    key: { kind: "output", expected: "16" },
    wrong: ["8", "3", "11"],
    explanation: "The loop takes 3, then 5, then 8, adding each to total: 0 + 3 + 5 + 8 = 16.",
    hints: ["What is x on each pass?", "What does total hold after each pass?"],
  }),
  written({
    id: "lb-squares",
    concept: "py.list-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lb-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `squares = []
for n in range(1, 5):
    squares.append(n * n)
print(squares)
`,
    },
    key: { kind: "output", expected: "[1, 4, 9, 16]" },
    wrong: ["[1, 4, 9, 16, 25]", "[0, 1, 4, 9]", "16"],
    explanation:
      "range(1, 5) gives 1, 2, 3 and 4, and each pass appends the square of one of them to the end of the list.",
    hints: ["Which values does range(1, 5) give?", "Each pass adds one item to the end."],
  }),
  written({
    id: "lb-min-max-sum",
    concept: "py.list-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "lb-builtins",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [7, 2, 9, 4]
print(min(xs), max(xs), sum(xs))
`,
    },
    key: { kind: "output", expected: "2 9 22" },
    wrong: ["7 4 22", "2 9 4", "9 2 22"],
    explanation: "The smallest item is 2, the largest 9, and the total 7 + 2 + 9 + 4 = 22.",
    hints: ["min and max look at the values, not the positions.", "Add up all four."],
  }),
  written({
    id: "lb-sorted-copy",
    concept: "py.list-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lb-builtins",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [3, 1, 2]
ys = sorted(xs)
print(xs, ys)
`,
    },
    key: { kind: "output", expected: "[3, 1, 2] [1, 2, 3]" },
    wrong: ["[1, 2, 3] [1, 2, 3]", "[3, 1, 2] [3, 2, 1]", "[3, 1, 2] None"],
    explanation: "sorted makes a new list in order and leaves xs as it was, so xs still prints in its first order.",
    hints: ["Does sorted change xs?", "What does sorted give back?"],
  }),
  written({
    id: "lb-mean",
    concept: "py.list-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "lb-builtins",
    prompt: "What number does `mean` hold after this runs?",
    question: {
      kind: "number",
      code: `marks = [60, 75, 90, 55]
mean = sum(marks) / len(marks)
`,
    },
    key: { kind: "number", value: 70 },
    wrong: ["280", "4", "72.5"],
    explanation: "The marks add up to 280, and there are 4 of them, so the mean is 280 ÷ 4 = 70.",
    hints: ["What is sum(marks)?", "Divide by the number of marks."],
    run: { value: "mean" },
  }),
  written({
    id: "lb-keep-big",
    concept: "py.list-loops",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lb-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `big = []
for x in [12, 7, 30, 9, 15]:
    if x > 10:
        big.append(x)
print(big, len(big))
`,
    },
    key: { kind: "output", expected: "[12, 30, 15] 3" },
    explanation:
      "Only items over 10 are appended, in the order the loop meets them: 12, 30 and 15. The new list has 3 items.",
    hints: ["Which items pass the test?", "They are appended in the order they come."],
  }),
  written({
    id: "lb-count-long",
    concept: "py.list-loops",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lb-build",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `words = ["sun", "moon", "star", "sky", "planet"]
n = 0
for w in words:
    if len(w) > 3:
        n = n + 1
`,
    },
    key: { kind: "number", value: 3 },
    explanation:
      "moon, star and planet have more than three letters; sun and sky have exactly three, which is not more.",
    hints: ["Find the length of each word.", "Is 3 > 3?"],
    run: { value: "n" },
  }),
  written({
    id: "lb-write-evens",
    concept: "py.list-loops",
    mode: "reasoning",
    difficulty: 0,
    slot: "ls-write",
    prompt:
      "Define `evens(xs)` so that it returns a new list of the even numbers in `xs`, in the order they come. Then print `evens([5, 8, 2, 7, 10])`.",
    question: {
      kind: "code",
      fileName: "evens.py",
      starterCode: `def evens(xs):
    found = []
    return found
`,
      tests: `def test_keeps_the_evens_in_order():
    expect_equal(evens([5, 8, 2, 7, 10]), [8, 2, 10])
    expect_equal(evens([4, 4, 1]), [4, 4])


def test_none_even():
    expect_equal(evens([1, 3, 5]), [])
    expect_equal(evens([]), [])


def test_leaves_the_argument_alone():
    xs = [2, 3, 4]
    evens(xs)
    expect_equal(xs, [2, 3, 4])


def test_program():
    expect_equal(output(), "[8, 2, 10]\\n")
`,
    },
    solution: `def evens(xs):
    found = []
    for n in xs:
        if n % 2 == 0:
            found.append(n)
    return found


print(evens([5, 8, 2, 7, 10]))
`,
    hints: ["Loop over xs, and test each item.", "Append only the ones that pass, then return the new list."],
  }),
];
