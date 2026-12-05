import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Tuples and nested data, each served as written. */
export const questions = [
  // Tuples.
  written({
    id: "tp-index",
    concept: "py.tuples",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tp-basics",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `t = (4, 8, 15, 16)
print(t[1], t[-1], len(t))
`,
    },
    key: { kind: "output", expected: "8 16 4" },
    wrong: ["4 16 4", "8 15 4", "8 16 3"],
    explanation:
      "A tuple is indexed as a list is: t[1] is the second item, 8, t[-1] the last, 16, and len counts 4 items.",
    hints: ["Indexes count from 0.", "Index −1 is the last item."],
  }),
  written({
    id: "tp-assign-error",
    concept: "py.tuples",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "tp-basics",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `t = (1, 2, 3)
t[0] = 9
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["IndexError", "ValueError", "AttributeError"],
    explanation:
      "A tuple can never be changed, so assigning to one of its items stops with TypeError: 'tuple' object does not support item assignment.",
    hints: ["Can a tuple be changed?", "Which error is about what a type of value can do?"],
    run: "error",
  }),
  written({
    id: "tp-swap",
    concept: "py.tuples",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tp-unpack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = 3, 7
a, b = b, a + b
print(a, b)
`,
    },
    key: { kind: "output", expected: "7 10" },
    wrong: ["7 3", "7 14", "10 7"],
    explanation:
      "The right side is worked out first, as the tuple (7, 3 + 7) = (7, 10), using the old values; only then are a and b given their new values.",
    hints: ["Work out the whole right side before changing any name.", "It uses the old a and the old b."],
  }),
  written({
    id: "tp-enumerate",
    concept: "py.tuples",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "tp-pairs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for i, w in enumerate(["ox", "cat", "emu"]):
    print(i, w)
`,
    },
    key: { kind: "output", expected: "0 ox\n1 cat\n2 emu" },
    wrong: ["1 ox\n2 cat\n3 emu", "ox 0\ncat 1\nemu 2", "0\n1\n2"],
    explanation:
      "enumerate gives each item with its index, counting from 0, as a pair that the loop unpacks into i and w.",
    hints: ["Where does enumerate start counting?", "Which comes first in each pair, the index or the item?"],
  }),
  written({
    id: "tp-zip",
    concept: "py.tuples",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tp-pairs",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(list(zip([1, 2, 3], "ab")))
`,
    },
    key: { kind: "output", expected: "[(1, 'a'), (2, 'b')]" },
    wrong: ["[(1, 'a'), (2, 'b'), (3, '')]", "[1, 'a', 2, 'b']", "[(1, 2, 3), ('a', 'b')]"],
    explanation:
      "zip pairs the items of the two in step, a number with a character, and stops at the end of the shorter, so 3 has no partner and is left out.",
    hints: ["What does zip make of the first item of each?", "What happens when one runs out?"],
  }),
  written({
    id: "tp-unpack-error",
    concept: "py.tuples",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "tp-unpack",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `x, y = [1, 2, 3]
print(x + y)
`,
    },
    key: { kind: "word", expected: "ValueError" },
    explanation:
      "Unpacking needs one name for each value. There are three values and two names, so Python stops with ValueError: too many values to unpack.",
    hints: [
      "How many names are on the left, and how many values on the right?",
      "The type is fine; the number of values is wrong.",
    ],
    run: "error",
  }),
  written({
    id: "tp-stats",
    concept: "py.tuples",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "tp-unpack",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def stats(xs):
    return len(xs), sum(xs)

count, total = stats([4, 9, 2])
n = total // count
`,
    },
    key: { kind: "number", value: 5 },
    explanation:
      "stats returns the tuple (3, 15), which is unpacked into count = 3 and total = 15. So n = 15 // 3 = 5.",
    hints: ["What tuple does stats return?", "Which name gets which value?"],
    run: { value: "n" },
  }),
  written({
    id: "tp-one-comma",
    concept: "py.tuples",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "tp-basics",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print((5) * 2, (5,) * 2)
`,
    },
    key: { kind: "output", expected: "10 (5, 5)" },
    explanation:
      "(5) is just 5 in brackets, so (5) * 2 is 10. (5,) is a tuple of one item, and * repeats a tuple as it repeats a list: (5, 5).",
    hints: ["Which of the two is a tuple?", "What does * do to a tuple?"],
  }),
  written({
    id: "tp-write-name",
    concept: "py.tuples",
    mode: "reasoning",
    difficulty: 0,
    slot: "tp-write",
    prompt:
      'Define `split_name(full)` that returns a tuple of the first and last words of the text `full`, so `split_name("Ada King Lovelace")` is `("Ada", "Lovelace")`. A name of one word gives that word twice. Then unpack `split_name("Srinivasa Ramanujan")` into `first` and `last`, and print `last`.',
    question: {
      kind: "code",
      fileName: "names.py",
      starterCode: `def split_name(full):
    return full
`,
      tests: `def test_examples():
    expect_equal(split_name("Ada King Lovelace"), ("Ada", "Lovelace"))
    expect_equal(split_name("Alan Turing"), ("Alan", "Turing"))
    expect_equal(split_name("Plato"), ("Plato", "Plato"))


def test_program():
    expect_equal(output(), "Ramanujan\\n")
`,
    },
    solution: `def split_name(full):
    parts = full.split()
    return parts[0], parts[-1]


first, last = split_name("Srinivasa Ramanujan")
print(last)
`,
    hints: ["split gives the words as a list.", "Return two values with a comma between them."],
  }),

  // Nested data.
  written({
    id: "ns-index",
    concept: "py.nested",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ns-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `grid = [[1, 2, 3], [4, 5, 6]]
print(grid[1][0], grid[0][-1])
`,
    },
    key: { kind: "output", expected: "4 3" },
    wrong: ["2 6", "4 6", "2 3"],
    explanation:
      "grid[1] is the second row, [4, 5, 6], and its item 0 is 4. grid[0] is the first row, [1, 2, 3], and its last item is 3.",
    hints: ["The first index picks a row.", "The second index picks an item of that row."],
  }),
  written({
    id: "ns-len",
    concept: "py.nested",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ns-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(len([[1, 2], [3, 4, 5], []]))
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["5", "2", "6"],
    explanation:
      "The outer list has three items, each of them a list, the empty one included. len counts those three, not the numbers inside them.",
    hints: ["How many items does the outer list have?", "Does an empty list count as an item?"],
  }),
  written({
    id: "ns-column",
    concept: "py.nested",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ns-index",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `grid = [[1, 2], [3, 4], [5, 6]]
print([row[1] for row in grid])
`,
    },
    key: { kind: "output", expected: "[2, 4, 6]" },
    wrong: ["[3, 4]", "[1, 3, 5]", "[[3, 4]]"],
    explanation: "The comprehension takes item 1 from each row in turn, which gathers the second column: [2, 4, 6].",
    hints: ["What is row on each pass?", "What is item 1 of each row?"],
  }),
  written({
    id: "ns-alias",
    concept: "py.nested",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ns-alias",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `table = [[0] * 2] * 2
table[0][0] = 5
print(table)
`,
    },
    key: { kind: "output", expected: "[[5, 0], [5, 0]]" },
    wrong: ["[[5, 0], [0, 0]]", "[[5, 5], [0, 0]]", "[5, 0, 0, 0]"],
    explanation:
      "* 2 on the outer list repeats the one row it holds, so both items of table are the same list. Changing it through table[0] shows through table[1] as well.",
    hints: ["How many different row lists does the first line make?", "Two names for one list share every change."],
  }),
  written({
    id: "ns-ages",
    concept: "py.nested",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ns-records",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `people = [
    {"name": "Asha", "age": 31},
    {"name": "Kabir", "age": 24},
    {"name": "Meera", "age": 40},
]
n = sum([p["age"] for p in people if p["name"] != "Kabir"])
`,
    },
    key: { kind: "number", value: 71 },
    explanation:
      "Each p is one record, a dictionary. The filter leaves out Kabir, so the ages added are 31 and 40, which make 71.",
    hints: ["What is p on each pass?", "Which records pass the test?"],
    run: { value: "n" },
  }),
  written({
    id: "ns-dict-of-lists",
    concept: "py.nested",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ns-records",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `marks = {"Asha": [7, 9], "Ravi": [6]}
marks["Ravi"].append(8)
print(marks["Ravi"], len(marks))
`,
    },
    key: { kind: "output", expected: "[6, 8] 2" },
    explanation:
      'marks["Ravi"] is a list, and append changes that list where it stands, inside the dictionary. The dictionary still has two keys, so len is 2.',
    hints: ['What kind of value is marks["Ravi"]?', "Does append add a key to the dictionary?"],
  }),
  written({
    id: "ns-depth",
    concept: "py.nested",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ns-deep",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def depth(x):
    if not isinstance(x, list):
        return 0
    deepest = 0
    for item in x:
        deepest = max(deepest, depth(item))
    return deepest + 1

n = depth([1, [2, [3, [4]]], 5])
`,
    },
    key: { kind: "number", value: 4 },
    explanation:
      "A number has depth 0, and a list is one deeper than its deepest item. [4] has depth 1, [3, [4]] depth 2, [2, [3, [4]]] depth 3, and the whole list depth 4.",
    hints: ["Work from the innermost list outwards.", "What is depth([4])?"],
    run: { value: "n" },
  }),
  written({
    id: "ns-write-total",
    concept: "py.nested",
    mode: "reasoning",
    difficulty: 1,
    slot: "tp-write",
    prompt:
      "Define `total(x)` that returns the sum of all the numbers in the list `x`, whose items are numbers or lists of the same kind, nested to any depth, so `total([1, [2, [3]], 4])` is `10`. Then print `total([5, [10, [15, [20]]], []])`.",
    question: {
      kind: "code",
      fileName: "total.py",
      starterCode: `def total(x):
    return sum(x)
`,
      tests: `def test_flat():
    expect_equal(total([1, 2, 3]), 6)
    expect_equal(total([]), 0)


def test_nested():
    expect_equal(total([1, [2, [3]], 4]), 10)
    expect_equal(total([[[[7]]]]), 7)
    expect_equal(total([[], [1, []], 2]), 3)


def test_program():
    expect_equal(output(), "50\\n")
`,
    },
    solution: `def total(x):
    result = 0
    for item in x:
        if isinstance(item, list):
            result = result + total(item)
        else:
            result = result + item
    return result


print(total([5, [10, [15, [20]]], []]))
`,
    hints: [
      "For each item: if it is a number, add it; if it is a list, the same function can add it up.",
      "isinstance(item, list) tells the two kinds apart.",
    ],
  }),
];
