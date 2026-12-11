import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Sets and hashing, each served as written. */
export const questions = [
  // Sets.
  written({
    id: "se-len",
    concept: "py.sets",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "se-sets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(len(set([3, 1, 3, 2, 1])))
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["5", "2", "{1, 2, 3}"],
    explanation:
      "set keeps each value once, so the set made from the list has three members, 1, 2 and 3, and len counts them.",
    hints: ["How many different values does the list hold?", "Does a set keep a value twice?"],
  }),
  written({
    id: "se-empty",
    concept: "py.sets",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "se-sets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(type({}).__name__, type(set()).__name__)
`,
    },
    key: { kind: "output", expected: "dict set" },
    wrong: ["set set", "set dict", "dict dict"],
    explanation:
      "Empty curly brackets make an empty dictionary, since dictionaries came to Python first. An empty set has to be written set().",
    hints: ["Which came first to Python's curly brackets, dictionaries or sets?", "How is an empty set written?"],
  }),
  written({
    id: "se-remove",
    concept: "py.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "se-sets",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `s = {1, 2}
s.discard(3)
s.remove(3)
`,
    },
    key: { kind: "word", expected: "KeyError" },
    wrong: ["IndexError", "ValueError", "TypeError"],
    explanation:
      "discard takes a value out if it is there and does nothing if not. remove stops with KeyError: 3 when the value is not there, as a dictionary does for a missing key.",
    hints: [
      "Which of the two calls minds that 3 is not in the set?",
      "A set's missing value is reported as a dictionary's missing key is.",
    ],
    run: "error",
  }),
  written({
    id: "se-add",
    concept: "py.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "se-sets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `s = {"a", "b"}
s.add("b")
s.add("c")
s.discard("a")
print(len(s), "a" in s)
`,
    },
    key: { kind: "output", expected: "2 False" },
    wrong: ["3 False", "4 True", "2 True"],
    explanation:
      'Adding "b" again changes nothing, adding "c" makes three members, and discarding "a" leaves two: "b" and "c". So len is 2 and "a" is not in it.',
    hints: ["What does adding a value already there do?", "Follow the members line by line."],
  }),
  written({
    id: "se-union",
    concept: "py.sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "se-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b), sorted(a & b))
`,
    },
    key: { kind: "output", expected: "[1, 2, 3, 4] [3]" },
    wrong: ["[1, 2, 3, 3, 4] [3]", "[3] [1, 2, 3, 4]", "[1, 2, 3, 4] []"],
    explanation:
      "a | b holds what is in either set, each value once: 1, 2, 3 and 4. a & b holds what is in both: only 3. sorted gives each as a list in order.",
    hints: ["Which operator is union, and which is intersection?", "Does the union keep 3 twice?"],
  }),
  written({
    id: "se-symdiff",
    concept: "py.sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "se-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a ^ b), sorted(b - a))
`,
    },
    key: { kind: "output", expected: "[1, 2, 5] [5]" },
    explanation:
      "a ^ b holds what is in one set but not both: 1 and 2 from a, and 5 from b. b - a holds what is in b but not a: only 5.",
    hints: ["Which values are in both sets?", "^ leaves those out; - keeps the left set's own."],
  }),
  written({
    id: "se-comp",
    concept: "py.sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "se-ops",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `words = "apple avocado banana cherry blueberry apricot".split()
firsts = {w[0] for w in words}
n = len(firsts) * 10 + len(words)
`,
    },
    key: { kind: "number", value: 36 },
    explanation:
      "The set comprehension keeps each first letter once: a, b and c, so it has 3 members. There are 6 words, so n = 3 × 10 + 6 = 36.",
    hints: ["Which first letters do the words have?", "How many words are there in all?"],
    run: { value: "n" },
  }),
  written({
    id: "se-write-shared",
    concept: "py.sets",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "se-write",
    prompt:
      'Define `shared_words(a, b)` that returns a sorted list of the different words that both strings `a` and `b` contain, words being what `split()` gives. Then print `shared_words("the cat sat on the mat", "on the mat the dog sat")`.',
    question: {
      kind: "code",
      fileName: "shared.py",
      starterCode: `def shared_words(a, b):
    return []
`,
      tests: `def test_examples():
    expect_equal(shared_words("a b c", "c b z"), ["b", "c"])
    expect_equal(shared_words("x x y", "x"), ["x"])
    expect_equal(shared_words("one", "two"), [])
    expect_equal(shared_words("", "a"), [])


def test_program():
    expect_equal(output(), "['mat', 'on', 'sat', 'the']\\n")
`,
    },
    solution: `def shared_words(a, b):
    return sorted(set(a.split()) & set(b.split()))


print(shared_words("the cat sat on the mat", "on the mat the dog sat"))
`,
    hints: [
      "Make a set of each string's words.",
      "The intersection holds what both have; sorted turns it into a list.",
    ],
  }),

  // Hashing.
  written({
    id: "hs-list-key",
    concept: "py.hashing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "hs-hashable",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `where = {}
where[[3, 4]] = "corner"
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["KeyError", "ValueError", "IndexError"],
    explanation:
      "A dictionary key must be hashable, and a list is not, since it can change. Python stops with TypeError: cannot use 'list' as a dict key (unhashable type: 'list'). The tuple (3, 4) would do.",
    hints: ["Can a list change?", "Is the trouble with a missing key, or with the kind of value used as one?"],
    run: "error",
  }),
  written({
    id: "hs-equal",
    concept: "py.hashing",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "hs-hashable",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(len({1, 1.0, True}))
`,
    },
    key: { kind: "output", expected: "1" },
    wrong: ["3", "2", "0"],
    explanation:
      "1 == 1.0 == True, and equal values have equal hashes, so the set counts the three as one value and keeps the first: {1}.",
    hints: ["Is 1 == 1.0? Is 1 == True?", "A set holds each value once."],
  }),
  written({
    id: "hs-grid",
    concept: "py.hashing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "hs-hashable",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `grid = {(0, 0): "a", (0, 1): "b", (1, 0): "c"}
print(grid[1, 0], grid[(0, 1)])
`,
    },
    key: { kind: "output", expected: "c b" },
    wrong: ["b c", "a b", "c a"],
    explanation:
      'grid[1, 0] is grid[(1, 0)] written without the brackets, so it is "c"; grid[(0, 1)] is "b". A tuple is hashable, so it can be a key.',
    hints: ["Is grid[1, 0] the same key as grid[(1, 0)]?", "Match each tuple to its value."],
  }),
  written({
    id: "hs-tuple-list",
    concept: "py.hashing",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "hs-hashable",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `points = {(1, 2), (3, 4)}
points.add((5, [6, 7]))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "KeyError", "SyntaxError"],
    explanation:
      "A tuple is hashable only when everything in it is. (5, [6, 7]) holds a list, so it cannot be hashed: TypeError: cannot use 'tuple' as a set element (unhashable type: 'list').",
    hints: ["What is inside the new tuple?", "Is a tuple hashable whatever it holds?"],
    run: "error",
  }),
  written({
    id: "hs-first-repeat",
    concept: "py.hashing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hs-lookup",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def first_repeat(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return x
        seen.add(x)
    return None

print(first_repeat([3, 8, 5, 8, 3]))
`,
    },
    key: { kind: "output", expected: "8" },
    wrong: ["3", "5", "None"],
    explanation:
      "seen grows to 3, 8 and 5. The fourth item, 8, is already in seen, so the function returns 8, before the second 3 is reached.",
    hints: ["Follow seen item by item.", "Which value is the first to be met a second time?"],
  }),
  written({
    id: "hs-list-count",
    concept: "py.hashing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "hs-lookup",
    prompt:
      "`x in xs` for a list compares `x` with the items from the start until one is equal. How many comparisons do the two `in` tests make altogether?",
    question: {
      kind: "number",
      code: `xs = [5, 8, 1, 9]
for x in [1, 7]:
    print(x in xs)
`,
    },
    key: { kind: "number", value: 7 },
    explanation:
      "1 is compared with 5, 8 and then 1, which is equal: 3 comparisons. 7 is in no place, so it is compared with all 4 items. Altogether 3 + 4 = 7.",
    hints: ["Where in the list is 1?", "How many items must be compared to be sure 7 is not there?"],
    run: { value: "sum(next((i + 1 for i, y in enumerate(xs) if y == x), len(xs)) for x in [1, 7])" },
  }),
  written({
    id: "hs-dedupe-order",
    concept: "py.hashing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "hs-lookup",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `seen = set()
out = []
for w in "b a b c a d".split():
    if w not in seen:
        seen.add(w)
        out.append(w)
print(out)
`,
    },
    key: { kind: "output", expected: "['b', 'a', 'c', 'd']" },
    explanation:
      "Each word is appended the first time it is met, and skipped after, since it is then in seen. The list keeps the order of first meetings, which a set alone would not.",
    hints: ["Which words are appended, and when?", "Does out keep its order?"],
  }),
  written({
    id: "hs-write-pair",
    concept: "py.hashing",
    mode: "reasoning",
    difficulty: 1,
    slot: "se-write",
    prompt:
      "Define `has_pair(xs, target)` that returns True when two items of the list `xs`, at different positions, add up to `target`, and False otherwise. Go through `xs` once, keeping a set of the items met so far, and for each item ask whether the number it needs has been met. Then print `has_pair([4, 9, 2, 7], 11)` and `has_pair([4, 9, 2, 7], 8)`.",
    question: {
      kind: "code",
      fileName: "pairs.py",
      starterCode: `def has_pair(xs, target):
    return False
`,
      tests: `def test_examples():
    expect_equal(has_pair([1, 2, 3], 5), True)
    expect_equal(has_pair([1, 2, 3], 7), False)
    expect_equal(has_pair([], 0), False)


def test_one_item_does_not_pair_with_itself():
    expect_equal(has_pair([4], 8), False)
    expect_equal(has_pair([4, 4], 8), True)


def test_program():
    expect_equal(output(), "True\\nFalse\\n")
`,
    },
    solution: `def has_pair(xs, target):
    met = set()
    for value in xs:
        if target - value in met:
            return True
        met.add(value)
    return False


print(has_pair([4, 9, 2, 7], 11))
print(has_pair([4, 9, 2, 7], 8))
`,
    hints: [
      "For an item x, the number it needs is target - x.",
      "Ask before you add x to the set, so x never pairs with itself.",
    ],
  }),
  // Counter and defaultdict.
  written({
    id: "ct-missing",
    concept: "py.counters",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import Counter

votes = Counter(["red", "blue", "red", "red"])
print(votes["red"], votes["green"], len(votes))
`,
    },
    key: { kind: "output", expected: "3 0 2" },
    wrong: ["3 None 2", "3 0 3", "3 0 4"],
    explanation:
      "red came three times. A Counter gives 0 for a key it has never seen, without adding it, so it still has two keys, red and blue.",
    hints: ["What does a Counter give for a key it has never seen?", "Does reading green add a key?"],
  }),
  written({
    id: "ct-most-common",
    concept: "py.counters",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import Counter

print(Counter("banana").most_common(2))
`,
    },
    key: { kind: "output", expected: "[('a', 3), ('n', 2)]" },
    wrong: ["[('b', 1), ('a', 3)]", "[('a', 3), ('n', 2), ('b', 1)]", "['a', 'n']"],
    explanation:
      "A string is counted a character at a time: a 3 times, n twice, b once. most_common(2) gives the two commonest as (item, count) pairs, commonest first.",
    hints: ["What does a Counter count in a string?", "What does each pair that most_common gives hold?"],
  }),
  written({
    id: "ct-subtract",
    concept: "py.counters",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ct-count",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import Counter

stock = Counter(pens=3, cups=1)
sold = Counter(pens=1, cups=2)
print(stock - sold)
`,
    },
    key: { kind: "output", expected: "Counter({'pens': 2})" },
    wrong: ["Counter({'pens': 2, 'cups': -1})", "Counter({'pens': 2, 'cups': 0})", "Counter({'pens': 4, 'cups': 3})"],
    explanation:
      "Subtracting counters subtracts key by key, 3 - 1 pens and 1 - 2 cups, and keeps only the counts still above 0. The cups come to -1, so they are dropped.",
    hints: ["Work out each key's count.", "What does - do with a count that is 0 or below?"],
  }),
  written({
    id: "ct-keyerror",
    concept: "py.counters",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ct-count",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `counts = {}
for word in "to be or not to be".split():
    counts[word] += 1
print(counts)
`,
    },
    key: { kind: "word", expected: "KeyError" },
    wrong: ["TypeError", "NameError", "ValueError"],
    explanation:
      "counts is a plain dictionary. counts[word] += 1 first reads counts[word], and the first word, to, is not a key yet: KeyError: 'to'. A Counter would start it at 0.",
    hints: ["What does += read before it adds?", "Is to a key of counts the first time?"],
    run: "error",
  }),
  written({
    id: "ct-reads-add",
    concept: "py.counters",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ct-group",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import defaultdict

seen = defaultdict(int)
seen["a"] += 1
if seen["b"] > 0:
    print("b was seen")
print(len(seen), dict(seen))
`,
    },
    key: { kind: "output", expected: "2 {'a': 1, 'b': 0}" },
    wrong: ["1 {'a': 1}", "2 {'a': 1}", "1 {'a': 1, 'b': 0}"],
    explanation:
      'Reading seen["b"] with square brackets finds no key, so the defaultdict calls int(), stores 0 under b and returns it. Asking added a key: there are 2.',
    hints: ["What happens when a defaultdict reads a missing key?", "Which line reads b?"],
  }),
  written({
    id: "ct-group",
    concept: "py.counters",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-group",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import defaultdict

groups = defaultdict(list)
for word in ["ant", "bee", "wasp", "fly", "moth"]:
    groups[len(word)].append(word)
print(groups[3], groups[4], len(groups))
`,
    },
    key: { kind: "output", expected: "['ant', 'bee', 'fly'] ['wasp', 'moth'] 2" },
    wrong: ["['ant', 'bee', 'fly'] ['wasp', 'moth'] 5", "['fly'] ['moth'] 2", "['ant', 'bee', 'fly'] [] 2"],
    explanation:
      "The first word of each length makes an empty list for its key, and every word of that length appends to it. There are two lengths, 3 and 4, so two keys.",
    hints: ["Which key does each word go under?", "Is a new list made for every word, or for every length?"],
  }),
  written({
    id: "ct-update",
    concept: "py.counters",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ct-count",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from collections import Counter

c = Counter("hello")
c.update("world")
n = c["l"] + c["o"] + len(c)
`,
    },
    key: { kind: "number", value: 12 },
    explanation:
      "update counts the letters of world into the same counter. l comes twice in hello and once in world, 3 in all; o once in each, 2. The different letters are h, e, l, o, w, r and d: 7 keys. 3 + 2 + 7 = 12.",
    hints: ["update adds to the counts rather than replacing them.", "len counts the different letters."],
    run: { value: "n" },
  }),
  written({
    id: "ct-anagrams",
    concept: "py.counters",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ct-group",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import defaultdict

groups = defaultdict(list)
for w in ["listen", "google", "silent", "enlist", "banana", "inlets"]:
    groups["".join(sorted(w))].append(w)
print(sorted(len(g) for g in groups.values()))
`,
    },
    key: { kind: "output", expected: "[1, 1, 4]" },
    explanation:
      "Each word is filed under its letters in sorted order, so anagrams share a key. listen, silent, enlist and inlets all sort to eilnst: one group of 4. google and banana have groups of their own.",
    hints: ["Which words have the same letters?", "How many words land in each group?"],
  }),
  written({
    id: "ct-write-top",
    concept: "py.counters",
    mode: "reasoning",
    difficulty: 1,
    slot: "se-write",
    prompt:
      'Define `top_words(text, k)` that returns a list of the `k` commonest words of `text`, commonest first, each in lower case. A word is anything `split()` gives, put in lower case. Words with the same count come in the order they first appear. Use a `Counter`. Then print `top_words("The cat saw the dog and the cat ran", 2)`.',
    question: {
      kind: "code",
      fileName: "top_words.py",
      starterCode: `from collections import Counter


def top_words(text, k):
    return text.split()[:k]
`,
      tests: `def test_examples():
    expect_equal(top_words("a b a c b a", 2), ["a", "b"])
    expect_equal(top_words("x y z", 2), ["x", "y"])
    expect_equal(top_words("", 3), [])


def test_case_does_not_matter():
    expect_equal(top_words("Go go GO stop", 1), ["go"])


def test_program():
    expect_equal(output(), "['the', 'cat']\\n")
`,
    },
    solution: `from collections import Counter


def top_words(text, k):
    counts = Counter(text.lower().split())
    return [word for word, _ in counts.most_common(k)]


print(top_words("The cat saw the dog and the cat ran", 2))
`,
    hints: [
      "Counter(text.lower().split()) counts the words.",
      "most_common(k) gives pairs of word and count; keep the words.",
    ],
  }),
];
