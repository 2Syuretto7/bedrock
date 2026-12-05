import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Bugs that raise no error, each served as written. */
export const questions = [
  // Wrong answers with no error.
  written({
    id: "sb-text-maths",
    concept: "py.silent-bugs",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "sb-spot",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['a = "3"', 'b = "4"', "print(a * 2, a + b)"]) },
    key: { kind: "output", expected: "33 34" },
    wrong: ["6 7", "33 7", "6 34"],
    explanation:
      "a and b are text. Text times 2 repeats it, 33, and text plus text joins it, 34. Neither raises an error.",
    hints: ["Are a and b numbers or text?", "What do * and + do to text?"],
  }),
  written({
    id: "sb-sorted-text",
    concept: "py.silent-bugs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sb-spot",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['print(sorted(["10", "9", "100", "25"]))']) },
    key: { kind: "output", expected: "['10', '100', '25', '9']" },
    wrong: ["['9', '10', '25', '100']", "[9, 10, 25, 100]", "['100', '25', '10', '9']"],
    explanation:
      "Text sorts character by character, as in a dictionary: '1' comes before '2' and '2' before '9', and '10' before '100' as it is shorter. Converted with int, they would sort by size.",
    hints: ["Are the items numbers or text?", "Compare the first characters first."],
  }),
  written({
    id: "sb-print-return",
    concept: "py.silent-bugs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sb-spot",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["def double(x):", "    print(x * 2)", "", "y = double(5)", "print(y)"]) },
    key: { kind: "output", expected: "10\nNone" },
    wrong: ["10\n10", "None", "10"],
    explanation: "double prints 10 but returns nothing, so y is None, and the last line prints None.",
    hints: ["What does double return?", "A function with no return gives back None."],
  }),
  written({
    id: "sb-early-return",
    concept: "py.silent-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sb-spot",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def all_positive(xs):",
        "    for x in xs:",
        "        if x <= 0:",
        "            return False",
        "        return True",
        "",
        "print(all_positive([3, -1, 4]))",
      ]),
    },
    key: { kind: "output", expected: "True" },
    wrong: ["False", "None", "True\nFalse"],
    explanation:
      "return True is inside the loop, so the first pass decides: 3 is positive, and the function returns True before it sees the −1.",
    hints: ["How far does the loop get?", "Which return is inside the loop?"],
  }),
  written({
    id: "sb-float-equal",
    concept: "py.silent-bugs",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sb-fix",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["total = 0.1 + 0.2", "print(total == 0.3)"]) },
    key: { kind: "output", expected: "False" },
    wrong: ["True", "0.3", "0.30000000000000004"],
    explanation:
      "0.1 and 0.2 have no exact binary form, so their sum is 0.30000000000000004, not quite 0.3, and == says False. math.isclose compares with a tolerance.",
    hints: ["Can 0.1 be stored exactly as a float?", "What does == compare?"],
  }),
  written({
    id: "sb-compare-row",
    concept: "py.silent-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sb-spot",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['print("10" < "9", "abc" < "abd", "5" == 5, int("07") == 7)']) },
    key: { kind: "output", expected: "True True False True" },
    explanation:
      'Text compares character by character: "1" comes before "9", and "abc" before "abd". Text is never equal to a number, so "5" == 5 is False. int reads "07" as 7.',
    hints: ["Which of these compare text with text?", "Can text ever equal a number?"],
  }),
  written({
    id: "sb-mean-return",
    concept: "py.silent-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sb-fix",
    prompt: "What number does this program print?",
    question: {
      kind: "number",
      code: lines([
        "def mean(xs):",
        "    total = 0",
        "    for x in xs:",
        "        total += x",
        "        return total / len(xs)",
        "",
        "result = mean([6, 9, 12])",
        "print(result)",
      ]),
    },
    key: { kind: "number", value: 2 },
    explanation:
      "The return is inside the loop, so the first pass adds 6 and returns at once: 6 ÷ 3 = 2.0. The mean is 9.",
    hints: ["How many passes run before the return?", "What is total at that moment?"],
    run: { value: "result" },
  }),
  written({
    id: "sb-no-effect",
    concept: "py.silent-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sb-fix",
    prompt: "What number does this program print?",
    question: {
      kind: "number",
      code: lines([
        "def total_price(prices, discount=0):",
        "    total = 0",
        "    for p in prices:",
        "        total += p",
        "    total - discount",
        "    return total",
        "",
        "result = total_price([20, 30], discount=5)",
        "print(result)",
      ]),
    },
    key: { kind: "number", value: 50 },
    explanation:
      "total - discount works out 45 and throws it away, as nothing stores it. total is still 50. total -= discount was meant.",
    hints: ["Does the line with the discount change total?", "Which line would store the result?"],
    run: { value: "result" },
  }),
  written({
    id: "sb-write-total",
    concept: "py.silent-bugs",
    mode: "reasoning",
    difficulty: 0,
    slot: "sl-write",
    prompt:
      '`total_of(text)` should add up the whole numbers in `text`, separated by commas: `total_of("4,8,6")` is 18. It returns `"486"`. Fix it.',
    question: {
      kind: "code",
      fileName: "total.py",
      starterCode: `def total_of(text):
    total = ""
    for part in text.split(","):
        total += part
    return total
`,
      tests: `def test_example():
    expect_equal(total_of("4,8,6"), 18)


def test_one():
    expect_equal(total_of("10"), 10)


def test_spaces():
    expect_equal(total_of(" 3, 4 ,5"), 12)


def test_negative():
    expect_equal(total_of("7,-2"), 5)
`,
    },
    solution: `def total_of(text):
    total = 0
    for part in text.split(","):
        total += int(part)
    return total
`,
    hints: ["What type is each part?", "Start total at a number, and turn each part into one."],
  }),
  written({
    id: "sb-write-index",
    concept: "py.silent-bugs",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sl-write",
    prompt:
      "`first_negative_at(xs)` should return the index of the first negative number in `xs`, or None if there is none. It gives None for `[3, -1]`. Fix it.",
    question: {
      kind: "code",
      fileName: "first_negative_at.py",
      starterCode: `def first_negative_at(xs):
    for i in range(len(xs)):
        if xs[i] < 0:
            return i
        return None
`,
      tests: `def test_second():
    expect_equal(first_negative_at([3, -1]), 1)


def test_first():
    expect_equal(first_negative_at([-2]), 0)


def test_late():
    expect_equal(first_negative_at([5, 6, -7, -8]), 2)


def test_none():
    expect_equal(first_negative_at([1, 2]), None)


def test_empty():
    expect_equal(first_negative_at([]), None)
`,
    },
    solution: `def first_negative_at(xs):
    for i in range(len(xs)):
        if xs[i] < 0:
            return i
    return None
`,
    hints: ["How many items does the loop look at before it returns?", "When should None be returned?"],
  }),

  // Shared state.
  written({
    id: "ss-default",
    concept: "py.shared-state",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ss-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def add(item, items=[]):",
        "    items.append(item)",
        "    return items",
        "",
        'print(add("a"))',
        'print(add("b"))',
      ]),
    },
    key: { kind: "output", expected: "['a']\n['a', 'b']" },
    wrong: ["['a']\n['b']", "['a', 'b']\n['a', 'b']", "['b']\n['a', 'b']"],
    explanation:
      "The default list is made once, when def runs. Both calls append to that one list, so the second call finds the a still there.",
    hints: ["When is the default list made?", "Do the two calls get the same list?"],
  }),
  written({
    id: "ss-alias",
    concept: "py.shared-state",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ss-alias",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["a = [1, 2]", "b = a", "b.append(3)", "print(a, len(b))"]) },
    key: { kind: "output", expected: "[1, 2, 3] 3" },
    wrong: ["[1, 2] 3", "[1, 2, 3] 2", "[1, 2] 2"],
    explanation: "b = a gives the one list a second name, so appending through b changes the list a names too.",
    hints: ["How many lists are there?", "What does b = a make?"],
  }),
  written({
    id: "ss-copy",
    concept: "py.shared-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ss-alias",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["a = [1, 2]", "b = a[:]", "b.append(3)", "print(a)"]) },
    key: { kind: "output", expected: "[1, 2]" },
    wrong: ["[1, 2, 3]", "[3]", "[1, 2] [1, 2, 3]"],
    explanation: "a[:] is a slice of the whole list, which makes a new list. Appending to the copy leaves a as it was.",
    hints: ["Does a slice make a new list?", "Which list does the append change?"],
  }),
  written({
    id: "ss-remove-loop",
    concept: "py.shared-state",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ss-default",
    prompt: "The loop is meant to remove every even number. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "nums = [2, 4, 5, 6]",
        "for n in nums:",
        "    if n % 2 == 0:",
        "        nums.remove(n)",
        "print(nums)",
      ]),
    },
    key: { kind: "output", expected: "[4, 5]" },
    wrong: ["[5]", "[2, 4, 5, 6]", "[4, 6]"],
    explanation:
      "Removing 2 moves 4 into position 0, and the loop goes on to position 1, now 5, so 4 is never looked at. 6 is then removed, leaving [4, 5].",
    hints: ["What happens to the later items when one is removed?", "Track the position the loop is at."],
  }),
  written({
    id: "ss-dict-alias",
    concept: "py.shared-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ss-alias",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['d = {"n": 1}', "e = d", 'e["n"] = 5', 'print(d["n"])']) },
    key: { kind: "output", expected: "5" },
    wrong: ["1", "6", "{'n': 5}"],
    explanation: "e = d gives the one dictionary a second name, so changing it through e changes it for d as well.",
    hints: ["How many dictionaries are there?", "What does e = d make?"],
  }),
  written({
    id: "ss-log-count",
    concept: "py.shared-state",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ss-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def log(event, seen=[]):",
        "    seen.append(event)",
        "    return len(seen)",
        "",
        'log("start")',
        'log("load", [])',
        'log("save")',
        'print(log("stop"))',
      ]),
    },
    key: { kind: "output", expected: "3" },
    explanation:
      'The calls without a list share the one default: start, save and stop go into it, so it holds 3. The "load" call passed its own list and left the default alone.',
    hints: ["Which calls use the default list?", "Does the call with [] touch the default?"],
  }),
  written({
    id: "ss-grid",
    concept: "py.shared-state",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ss-alias",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["grid = [[0] * 3] * 2", "grid[0][0] = 5", "print(grid)"]) },
    key: { kind: "output", expected: "[[5, 0, 0], [5, 0, 0]]" },
    explanation:
      "[[0] * 3] * 2 repeats one inner list twice, so both rows are the same list. Changing it through grid[0] shows in grid[1] too. [[0] * 3 for _ in range(2)] makes two lists.",
    hints: ["How many inner lists does * 2 make?", "Is grid[1] a copy or the same list?"],
  }),
  written({
    id: "ss-sort-inside",
    concept: "py.shared-state",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ss-alias",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def top_two(xs):",
        "    xs.sort(reverse=True)",
        "    return xs[:2]",
        "",
        "scores = [7, 9, 4]",
        "best = top_two(scores)",
        "print(scores, best)",
      ]),
    },
    key: { kind: "output", expected: "[9, 7, 4] [9, 7]" },
    explanation:
      "xs is a second name for the list scores names, and sort changes that list in place, so scores comes back sorted. sorted(xs, reverse=True) would have left it alone.",
    hints: ["Does the function get a copy of the list?", "Does sort make a new list or change this one?"],
  }),
  written({
    id: "ss-write-default",
    concept: "py.shared-state",
    mode: "reasoning",
    difficulty: 0,
    slot: "sl-write",
    prompt:
      '`add_tag(tag, tags=[])` should return the list of tags with `tag` added, starting from an empty list when none is given: `add_tag("a")` is `["a"]`, and a second call `add_tag("b")` is `["b"]`. The second call gives `["a", "b"]`. Fix it.',
    question: {
      kind: "code",
      fileName: "tags.py",
      starterCode: `def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags
`,
      tests: `def test_fresh_each_time():
    expect_equal(add_tag("a"), ["a"])
    expect_equal(add_tag("b"), ["b"])


def test_given_list():
    expect_equal(add_tag("c", ["x"]), ["x", "c"])


def test_after_given():
    add_tag("d", ["y"])
    expect_equal(add_tag("e"), ["e"])
`,
    },
    solution: `def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags
`,
    hints: ["When is the default list made?", "Default to None, and make the list inside the function."],
  }),
  written({
    id: "ss-write-drop",
    concept: "py.shared-state",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sl-write",
    prompt:
      '`drop_short(words, n)` should return a new list of the words with at least `n` letters, and leave `words` as it was. `drop_short(["a", "b", "ccc"], 2)` gives `["b", "ccc"]` and changes `words`. Fix it.',
    question: {
      kind: "code",
      fileName: "drop.py",
      starterCode: `def drop_short(words, n):
    for w in words:
        if len(w) < n:
            words.remove(w)
    return words
`,
      tests: `def test_two_short_in_a_row():
    expect_equal(drop_short(["a", "b", "ccc"], 2), ["ccc"])


def test_mixed():
    expect_equal(drop_short(["hi", "a", "tea", "of", "x"], 3), ["tea"])


def test_leaves_input():
    words = ["ok", "a", "yes"]
    drop_short(words, 2)
    expect_equal(words, ["ok", "a", "yes"])


def test_empty():
    expect_equal(drop_short([], 4), [])
`,
    },
    solution: `def drop_short(words, n):
    return [w for w in words if len(w) >= n]
`,
    hints: ["What happens to the loop when an item is removed?", "Build a new list of the words to keep."],
  }),
];
