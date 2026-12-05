import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Dictionaries, each served as written. */
export const questions = [
  // Keys and values.
  written({
    id: "dc-lookup",
    concept: "py.dicts",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "dc-lookup",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `ages = {"Ravi": 31, "Meera": 28}
print(ages["Meera"])
`,
    },
    key: { kind: "output", expected: "28" },
    wrong: ["31", "Meera", "1"],
    explanation:
      'ages["Meera"] is the value paired with the key "Meera", which is 28. A dictionary looks up by key, not by position.',
    hints: ["Which value is paired with the key in the brackets?", "The key is a name, not a position."],
  }),
  written({
    id: "dc-add-change",
    concept: "py.dicts",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dc-lookup",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `stock = {"pens": 4}
stock["pads"] = 2
stock["pens"] = 6
print(stock)
`,
    },
    key: { kind: "output", expected: "{'pens': 6, 'pads': 2}" },
    wrong: ["{'pens': 4, 'pads': 2, 'pens': 6}", "{'pens': 10, 'pads': 2}", "{'pads': 2, 'pens': 6}"],
    explanation:
      "\"pads\" is a new key, so it is added at the end. \"pens\" is already a key, so its value is replaced by 6 and it keeps its place: {'pens': 6, 'pads': 2}.",
    hints: ["Is each key new, or already there?", "Can a key appear twice in a dictionary?"],
  }),
  written({
    id: "dc-in-keys",
    concept: "py.dicts",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "dc-get",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `menu = {"tea": 20, "coffee": 35}
print("tea" in menu, 20 in menu)
`,
    },
    key: { kind: "output", expected: "True False" },
    wrong: ["True True", "False True", "False False"],
    explanation:
      'in looks at the keys only. "tea" is a key, so the first is True; 20 is a value but not a key, so the second is False.',
    hints: ["Does in look at the keys, the values, or both?", "Is 20 a key of menu?"],
  }),
  written({
    id: "dc-get",
    concept: "py.dicts",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "dc-get",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `menu = {"tea": 20, "coffee": 35}
print(menu.get("milk", 0), menu.get("tea", 0))
`,
    },
    key: { kind: "output", expected: "0 20" },
    wrong: ["None 20", "0 0", "milk 20"],
    explanation:
      '"milk" is not a key, so get gives the default, 0. "tea" is a key, so get gives its value, 20, and the default is not used.',
    hints: ["Which of the two keys is in the dictionary?", "When does get use its default?"],
  }),
  written({
    id: "dc-keyerror",
    concept: "py.dicts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dc-get",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `menu = {"tea": 20, "coffee": 35}
print(menu["milk"])
`,
    },
    key: { kind: "word", expected: "KeyError" },
    wrong: ["IndexError", "ValueError", "NameError"],
    explanation:
      "\"milk\" is not a key of menu, and looking up a missing key with square brackets stops with KeyError: 'milk'.",
    hints: ["Is milk a key of menu?", "Which error belongs to dictionaries, as IndexError belongs to lists?"],
    run: "error",
  }),
  written({
    id: "dc-del-readd",
    concept: "py.dicts",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dc-get",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `d = {"a": 1, "b": 2, "c": 3}
del d["b"]
d["b"] = 5
print(d)
`,
    },
    key: { kind: "output", expected: "{'a': 1, 'c': 3, 'b': 5}" },
    explanation:
      "del takes the pair \"b\": 2 out. Assigning to d[\"b\"] then adds \"b\" as a new key, so it goes on the end: {'a': 1, 'c': 3, 'b': 5}.",
    hints: ["What does del leave in the dictionary?", "Where does a new key go?"],
  }),
  written({
    id: "dc-marks",
    concept: "py.dicts",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dc-get",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `marks = {"maths": 72, "physics": 64}
marks["maths"] = marks["maths"] + 10
marks["chemistry"] = marks.get("chemistry", 50)
n = marks["maths"] + marks["chemistry"]
`,
    },
    key: { kind: "number", value: 132 },
    explanation:
      'The second line makes maths 82. "chemistry" is not a key yet, so get gives the default 50, which is then stored. So n = 82 + 50 = 132.',
    hints: ["What is the maths mark after the second line?", "Is chemistry a key when get looks for it?"],
    run: { value: "n" },
  }),
  written({
    id: "dc-write-basket",
    concept: "py.dicts",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dc-write",
    prompt:
      'Define `total_cost(prices, basket)` that returns the total price of the items in the list `basket`, looking each one up in the dictionary `prices`. An item that is not in `prices` costs 0. Then print `total_cost({"tea": 20, "bun": 15}, ["tea", "bun", "tea", "jam"])`.',
    question: {
      kind: "code",
      fileName: "basket.py",
      starterCode: `def total_cost(prices, basket):
    return 0
`,
      tests: `def test_examples():
    prices = {"tea": 20, "bun": 15}
    expect_equal(total_cost(prices, ["tea"]), 20)
    expect_equal(total_cost(prices, ["bun", "bun"]), 30)
    expect_equal(total_cost(prices, []), 0)


def test_missing_items_cost_nothing():
    expect_equal(total_cost({"tea": 20}, ["jam", "tea"]), 20)


def test_program():
    expect_equal(output(), "55\\n")
`,
    },
    solution: `def total_cost(prices, basket):
    total = 0
    for item in basket:
        total = total + prices.get(item, 0)
    return total


print(total_cost({"tea": 20, "bun": 15}, ["tea", "bun", "tea", "jam"]))
`,
    hints: ["Loop over the basket, adding up as you go.", "get with a default of 0 looks an item up without stopping."],
  }),

  // Looping over a dictionary.
  written({
    id: "dl-keys",
    concept: "py.dict-loops",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `d = {"x": 3, "y": 5}
for k in d:
    print(k)
`,
    },
    key: { kind: "output", expected: "x\ny" },
    wrong: ["3\n5", "x 3\ny 5", "('x', 3)\n('y', 5)"],
    explanation: "A for loop over a dictionary goes over its keys, in the order they were added: x, then y.",
    hints: ["Does a loop over a dictionary give keys, values or both?", "In which order?"],
  }),
  written({
    id: "dl-items",
    concept: "py.dict-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dl-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for name, score in {"Asha": 9, "Kabir": 7}.items():
    print(name, score * 10)
`,
    },
    key: { kind: "output", expected: "Asha 90\nKabir 70" },
    wrong: ["Asha 9\nKabir 7", "90\n70", "Asha 70\nKabir 90"],
    explanation:
      "items gives each key with its value, and the loop names them name and score. Each pass prints the name and ten times the score.",
    hints: ["What does items give on each pass?", "Which value goes with which name?"],
  }),
  written({
    id: "dl-letters",
    concept: "py.dict-loops",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dl-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `counts = {}
for c in "abca":
    counts[c] = counts.get(c, 0) + 1
print(counts)
`,
    },
    key: { kind: "output", expected: "{'a': 2, 'b': 1, 'c': 1}" },
    wrong: ["{'a': 1, 'b': 1, 'c': 1}", "{'a': 2, 'b': 1, 'c': 1, 'a': 1}", "[2, 1, 1]"],
    explanation:
      "Each letter's count starts from get's default 0 and goes up by 1 each time the letter comes. a comes twice, so its count is 2, and it keeps the place it was first added in.",
    hints: ["What does get give the first time a letter is met?", "How many times does each letter come?"],
  }),
  written({
    id: "dl-values-sum",
    concept: "py.dict-loops",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(sum({"a": 4, "b": 6}.values()))
`,
    },
    key: { kind: "output", expected: "10" },
    wrong: ["2", "46", "{'a': 4, 'b': 6}"],
    explanation: "values gives the values 4 and 6, and sum adds them: 10.",
    hints: ["What does values give?", "Then add them."],
  }),
  written({
    id: "dl-best",
    concept: "py.dict-loops",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dl-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `votes = {"red": 4, "blue": 9, "green": 6}
best = "red"
for colour in votes:
    if votes[colour] > votes[best]:
        best = colour
print(best)
`,
    },
    key: { kind: "output", expected: "blue" },
    explanation:
      "best starts as red, with 4 votes. blue has 9, more than 4, so best becomes blue; green has 6, fewer than 9, so it stays blue. The loop finds the key with the largest value.",
    hints: ["Follow best through the loop.", "Each pass compares a colour's votes with the best so far."],
  }),
  written({
    id: "dl-changed-size",
    concept: "py.dict-loops",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dl-memo",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `d = {"a": 1, "b": 2}
for k in d:
    d[k + k] = 0
`,
    },
    key: { kind: "word", expected: "RuntimeError" },
    explanation:
      'The first pass adds a new key, "aa", while the loop is still going over the keys, and Python stops with RuntimeError: dictionary changed size during iteration.',
    hints: ["Does the loop body add keys?", "Can a dictionary change size while a loop goes over it?"],
    run: "error",
  }),
  written({
    id: "dl-memo-size",
    concept: "py.dict-loops",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dl-memo",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `memo = {}

def fib(k):
    if k < 2:
        return k
    if k not in memo:
        memo[k] = fib(k - 1) + fib(k - 2)
    return memo[k]

x = fib(10)
n = len(memo)
`,
    },
    key: { kind: "number", value: 9 },
    explanation:
      "fib stores an answer only for k of 2 or more, and each such k once, as fib(10) calls down through every smaller k. So memo has the keys 2 to 10: 9 of them.",
    hints: ["Which values of k are stored in memo?", "Is any k stored twice?"],
    run: { value: "n" },
  }),
  written({
    id: "dl-write-invert",
    concept: "py.dict-loops",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dc-write",
    prompt:
      'Define `invert(d)` that returns a new dictionary with the keys and values of `d` swapped, so `invert({"a": 1, "b": 2})` is `{1: "a", 2: "b"}`. You may take it that no two values of `d` are equal. Then print `invert({"one": 1, "two": 2, "ten": 10})`.',
    question: {
      kind: "code",
      fileName: "invert.py",
      starterCode: `def invert(d):
    return d
`,
      tests: `def test_examples():
    expect_equal(invert({"a": 1, "b": 2}), {1: "a", 2: "b"})
    expect_equal(invert({}), {})


def test_leaves_the_argument_alone():
    d = {"x": 9}
    invert(d)
    expect_equal(d, {"x": 9})


def test_program():
    expect_equal(output(), "{1: 'one', 2: 'two', 10: 'ten'}\\n")
`,
    },
    solution: `def invert(d):
    out = {}
    for key, value in d.items():
        out[value] = key
    return out


print(invert({"one": 1, "two": 2, "ten": 10}))
`,
    hints: ["Start with an empty dictionary.", "Loop over the items, and store each key under its value."],
  }),
];
