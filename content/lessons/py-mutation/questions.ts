import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Changing a list, each served as written. */
export const questions = [
  // Changing a list where it stands.
  written({
    id: "mu-replace",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mu-assign",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [5, 6, 7]
xs[1] = 0
print(xs)
`,
    },
    key: { kind: "output", expected: "[5, 0, 7]" },
    wrong: ["[0, 6, 7]", "[5, 6, 0]", "[5, 0, 6, 7]"],
    explanation: "xs[1] = 0 replaces the item at index 1, the 6, and leaves the rest of the list as it was.",
    hints: ["Which item is at index 1?", "Does assigning to an index add an item or replace one?"],
  }),
  written({
    id: "mu-insert-append",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-methods",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = ["b", "c"]
xs.insert(0, "a")
xs.append("d")
print(xs)
`,
    },
    key: { kind: "output", expected: "['a', 'b', 'c', 'd']" },
    wrong: ["['b', 'a', 'c', 'd']", "['a', 'b', 'c']", "['d', 'a', 'b', 'c']"],
    explanation: 'insert(0, "a") puts a in at the front, and append adds d at the end.',
    hints: ["Where does an insert at index 0 put its item?", "Where does append put its item?"],
  }),
  written({
    id: "mu-pop-last",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-methods",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [4, 8, 15, 16]
last = xs.pop()
print(last, xs)
`,
    },
    key: { kind: "output", expected: "16 [4, 8, 15]" },
    wrong: ["4 [8, 15, 16]", "16 [4, 8, 15, 16]", "[4, 8, 15] 16"],
    explanation:
      "pop with no index takes the last item off the list and hands it back, so last is 16 and the list loses it.",
    hints: ["Which item does pop() take?", "Does the list still hold it afterwards?"],
  }),
  written({
    id: "mu-remove-first",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-methods",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [3, 1, 3, 2]
xs.remove(3)
print(xs)
`,
    },
    key: { kind: "output", expected: "[1, 3, 2]" },
    wrong: ["[1, 2]", "[3, 1, 2]", "[3, 3, 2]"],
    explanation: "remove takes out only the first item equal to 3, the one at the front. The later 3 stays.",
    hints: ["How many items does remove take out?", "Which 3 comes first?"],
  }),
  written({
    id: "mu-sort-gives-none",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-none",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [3, 1, 2]
ys = xs.sort()
print(xs, ys)
`,
    },
    key: { kind: "output", expected: "[1, 2, 3] None" },
    wrong: ["[3, 1, 2] [1, 2, 3]", "[1, 2, 3] [1, 2, 3]", "None None"],
    explanation:
      "sort puts the list itself in order, so xs prints sorted. Like most methods that change a list, it hands back None, so ys is None.",
    hints: ["Does sort change xs?", "What does sort hand back?"],
  }),
  written({
    id: "mu-remove-missing",
    concept: "py.list-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mu-methods",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `xs = [1, 2]
xs.remove(5)
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["IndexError", "TypeError", "NameError"],
    explanation:
      "remove looks for an item equal to 5, and there is none, so it stops with ValueError: list.remove(x): x not in list.",
    hints: ["remove looks for a value, not an index.", "Is 5 in the list?"],
    run: "error",
  }),
  written({
    id: "mu-front-to-back",
    concept: "py.list-methods",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mu-methods",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [10, 20, 30]
xs.append(xs.pop(0))
xs[0] = xs[0] + 1
print(xs)
`,
    },
    key: { kind: "output", expected: "[21, 30, 10]" },
    explanation:
      "xs.pop(0) takes 10 off the front, leaving [20, 30], and append puts it on the end: [20, 30, 10]. Then the new first item, 20, becomes 21.",
    hints: ["Work out the inner call, xs.pop(0), first.", "What is at index 0 after the second line?"],
  }),
  written({
    id: "mu-string-item",
    concept: "py.list-methods",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 45,
    slot: "mu-assign",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `letters = ["c", "a", "t"]
letters[0] = "b"
word = "cat"
word[0] = "b"
`,
    },
    key: { kind: "word", expected: "TypeError" },
    explanation:
      "The list can have its first item replaced, so the second line is fine. A string cannot be changed, so the last line stops with TypeError: 'str' object does not support item assignment.",
    hints: [
      "Which of the two can be changed where it stands?",
      "What kind of error is using a value in a way its type does not allow?",
    ],
    run: "error",
  }),
  written({
    id: "mu-write-swap",
    concept: "py.list-methods",
    mode: "reasoning",
    difficulty: 0,
    slot: "mu-write",
    prompt:
      "Define `swap_ends(xs)` so that it swaps the first and last items of the list `xs` where it stands, and returns nothing. A list of fewer than two items is left as it is. Then make `xs = [1, 2, 3, 4]`, call `swap_ends(xs)`, and print `xs`.",
    question: {
      kind: "code",
      fileName: "swap.py",
      starterCode: `def swap_ends(xs):
    return xs[-1:] + xs[1:-1] + xs[:1]
`,
      tests: `def test_changes_the_list_itself():
    xs = [1, 2, 3, 4]
    swap_ends(xs)
    expect_equal(xs, [4, 2, 3, 1])
    ys = ["a", "b"]
    swap_ends(ys)
    expect_equal(ys, ["b", "a"])


def test_returns_nothing():
    expect_equal(swap_ends([5, 6, 7]), None)


def test_short_lists():
    xs = [9]
    swap_ends(xs)
    expect_equal(xs, [9])
    ys = []
    swap_ends(ys)
    expect_equal(ys, [])


def test_program():
    expect_equal(output(), "[4, 2, 3, 1]\\n")
`,
    },
    solution: `def swap_ends(xs):
    if len(xs) >= 2:
        first = xs[0]
        xs[0] = xs[-1]
        xs[-1] = first


xs = [1, 2, 3, 4]
swap_ends(xs)
print(xs)
`,
    hints: [
      "Change the list with item assignment, rather than building a new one.",
      "Keep the first item in a name of its own before you replace it.",
    ],
  }),

  // Two names for one list.
  written({
    id: "al-alias",
    concept: "py.aliasing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "al-alias",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = [1, 2]
b = a
b.append(3)
print(a)
`,
    },
    key: { kind: "output", expected: "[1, 2, 3]" },
    wrong: ["[1, 2]", "[1, 2, 3, 3]", "[3]"],
    explanation: "b = a makes b a second name for the same list, so appending through b changes the list a stands for.",
    hints: ["How many lists are there?", "Does b = a copy the list?"],
  }),
  written({
    id: "al-copy",
    concept: "py.aliasing",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "al-copy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = [5, 6]
b = a.copy()
b[0] = 0
print(a, b)
`,
    },
    key: { kind: "output", expected: "[5, 6] [0, 6]" },
    wrong: ["[0, 6] [0, 6]", "[5, 6] [5, 6]", "[0, 6] [5, 6]"],
    explanation: "copy makes a second list, so b names a list of its own. Replacing its first item leaves a alone.",
    hints: ["How many lists are there after the copy?", "Which list does b[0] = 0 change?"],
  }),
  written({
    id: "al-slice-copy",
    concept: "py.aliasing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "al-copy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = [1, 2, 3]
b = a[:]
a.append(4)
print(len(b))
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["4", "0", "1"],
    explanation:
      "a[:] is a slice of the whole list, which is a new list. Appending to a later does not touch it, so b still has 3 items.",
    hints: ["Is a slice a new list or the same one?", "Which list does the append change?"],
  }),
  written({
    id: "al-call-twice",
    concept: "py.aliasing",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "al-call",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def add_one(xs):
    xs.append(1)

nums = [0]
add_one(nums)
add_one(nums)
print(nums)
`,
    },
    key: { kind: "output", expected: "[0, 1, 1]" },
    wrong: ["[0]", "[0, 1]", "[1, 1]"],
    explanation:
      "Each call gives xs the very list nums stands for, so each call's append changes that list. Two calls add two 1s.",
    hints: ["Is xs a copy of nums, or the same list?", "How many times is append run?"],
  }),
  written({
    id: "al-plus-new",
    concept: "py.aliasing",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "al-copy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = [1]
b = a
b = b + [2]
print(a, b)
`,
    },
    key: { kind: "output", expected: "[1] [1, 2]" },
    wrong: ["[1, 2] [1, 2]", "[1] [1]", "[1, 2] [1]"],
    explanation:
      "b + [2] makes a new list, and the assignment points b at it. The list a stands for was never changed.",
    hints: ["Does + change a list, or make a new one?", "Which list does b stand for at the end?"],
  }),
  written({
    id: "al-grow-chain",
    concept: "py.aliasing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "al-call",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def grow(xs):
    xs.append(len(xs))
    return xs

a = []
b = grow(a)
c = grow(b)
print(a, len(c))
`,
    },
    key: { kind: "output", expected: "[0, 1] 2" },
    explanation:
      "grow changes the list it is given and returns that same list. So a, b and c all name one list: the first call appends 0, the second appends 1, and the list has 2 items.",
    hints: ["Does grow return a new list or the one it was given?", "How many lists are there in all?"],
  }),
  written({
    id: "al-local-rebind",
    concept: "py.aliasing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "al-call",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def reset(xs):
    xs = []
    xs.append(9)

nums = [1, 2]
reset(nums)
print(nums)
`,
    },
    key: { kind: "output", expected: "[1, 2]" },
    explanation:
      "xs = [] points the local name xs at a new, empty list, and the append changes that new list. The list nums stands for is never changed.",
    hints: ["After xs = [], which list does xs stand for?", "Which list does the append change?"],
  }),
  written({
    id: "al-write-without",
    concept: "py.aliasing",
    mode: "reasoning",
    difficulty: 0,
    slot: "mu-write",
    prompt:
      "Define `without(xs, v)` so that it returns a new list holding every item of `xs` except those equal to `v`, leaving `xs` itself unchanged. Then print `without([3, 1, 3, 2], 3)`.",
    question: {
      kind: "code",
      fileName: "without.py",
      starterCode: `def without(xs, v):
    xs.remove(v)
    return xs
`,
      tests: `def test_removes_every_match():
    expect_equal(without([3, 1, 3, 2], 3), [1, 2])
    expect_equal(without(["a", "b"], "c"), ["a", "b"])


def test_leaves_the_argument_alone():
    xs = [5, 6, 5]
    without(xs, 5)
    expect_equal(xs, [5, 6, 5])


def test_returns_a_new_list():
    xs = [1, 2]
    ys = without(xs, 9)
    ys.append(0)
    expect_equal(xs, [1, 2])


def test_program():
    expect_equal(output(), "[1, 2]\\n")
`,
    },
    solution: `def without(xs, v):
    kept = []
    for item in xs:
        if item != v:
            kept.append(item)
    return kept


print(without([3, 1, 3, 2], 3))
`,
    hints: [
      "remove changes the list it is given, so build a new list instead.",
      "Append each item that is not v to a list that starts empty.",
    ],
  }),
];
