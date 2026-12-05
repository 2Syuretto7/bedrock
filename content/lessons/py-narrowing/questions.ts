import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const HALVING = lines([
  "bad = [n >= 37 for n in range(64)]",
  "lo, hi = 0, 63",
  "while lo < hi:",
  "    mid = (lo + hi) // 2",
  "    print(mid)",
  "    if bad[mid]:",
  "        hi = mid",
  "    else:",
  "        lo = mid + 1",
]);

const SHRINK_ONE = lines([
  "def fails(xs):",
  "    return sum(xs) > 10",
  "",
  "xs = [4, 1, 6, 2, 5]",
  "i = len(xs) - 1",
  "while i >= 0:",
  "    smaller = xs[:i] + xs[i + 1:]",
  "    if fails(smaller):",
  "        xs = smaller",
  "    i -= 1",
  "print(xs)",
]);

/** The questions written for Narrowing a bug down, each served as written. */
export const questions = [
  // Halving.
  written({
    id: "nb-five-hundred",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "nb-halve",
    prompt:
      "A run of 500 steps goes wrong at some step and stays wrong after it. Checking by halving, what is the most checks needed to find the first bad step?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["250", "8", "10"],
    explanation:
      "Each check halves the steps in doubt. 2⁸ = 256 is fewer than 500, and 2⁹ = 512 is at least 500, so 9 checks always leave one step.",
    hints: ["How many halvings take 500 down to 1?", "Which power of 2 first reaches 500?"],
    check: "__import__('math').ceil(__import__('math').log2(500))",
  }),
  written({
    id: "nb-in-doubt",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "nb-halve",
    prompt:
      "Steps 1 to 100 are in doubt. A check after step 50 is good, and then a check after step 75 is bad. How many steps are still in doubt?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["24", "26", "50"],
    explanation:
      "Good after 50 means the first bad step is 51 or later; bad after 75 means it is 75 or earlier. Steps 51 to 75 are left: 75 − 51 + 1 = 25.",
    hints: ["Which steps does each check rule out?", "Count from 51 to 75, both included."],
    check: "len(range(51, 76))",
  }),
  written({
    id: "nb-lo",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nb-code",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "bad = [n >= 37 for n in range(64)]",
        "lo, hi = 0, 63",
        "while lo < hi:",
        "    mid = (lo + hi) // 2",
        "    if bad[mid]:",
        "        hi = mid",
        "    else:",
        "        lo = mid + 1",
        "print(lo)",
      ]),
    },
    key: { kind: "output", expected: "37" },
    wrong: ["36", "38", "63"],
    explanation:
      "The loop keeps the first bad index between lo and hi, and stops when they meet. bad is True from index 37 on, so it prints 37, with no need to trace the passes.",
    hints: ["What is the first index where bad is True?", "What does the loop keep true on every pass?"],
  }),
  written({
    id: "nb-left-after",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "nb-halve",
    prompt: "Each check halves the records in doubt. Starting with 640, how many are still in doubt after 7 checks?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["91", "10", "633"],
    explanation: "Seven halvings divide by 2⁷ = 128, and 640 ÷ 128 = 5.",
    hints: ["What does 7 halvings divide by?", "Work out 2⁷."],
    check: "640 // 2 ** 7",
  }),
  written({
    id: "nb-mid-hi",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "nb-code",
    prompt:
      "In a halving loop, `lo` is 20, `hi` is 27, and the check at the middle is bad. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "lo, hi = 20, 27",
        "mid = (lo + hi) // 2",
        "bad = True",
        "if bad:",
        "    hi = mid",
        "else:",
        "    lo = mid + 1",
        "print(lo, hi)",
      ]),
    },
    key: { kind: "output", expected: "20 23" },
    wrong: ["20 22", "24 27", "23 27"],
    explanation:
      "mid is 47 // 2 = 23. A bad middle may be the first bad index, so hi moves to it, 23, not past it, and lo stays at 20.",
    hints: ["Work out (20 + 27) // 2.", "Does a bad middle stay in doubt?"],
  }),
  written({
    id: "nb-count-prints",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nb-code",
    prompt: "How many lines does this program print?",
    question: { kind: "number", code: HALVING },
    key: { kind: "number", value: 6 },
    explanation:
      "It checks 31 (good), 47 (bad), 39 (bad), 35 (good), 37 (bad) and 36 (good), and then lo and hi meet at 37: six checks, one printed line each. 64 indexes need at most 6, as 2⁶ = 64.",
    hints: ["Trace lo and hi pass by pass.", "The loop stops when lo equals hi."],
    run: "lines",
  }),
  written({
    id: "nb-json-log",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "nb-code",
    prompt: "A log holds one JSON record a line, and from some step on its loss is null. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import json",
        "log = []",
        "for s in range(1, 13):",
        '    log.append(json.dumps({"step": s, "loss": 1 / s if s < 9 else None}))',
        "",
        "lo, hi = 0, len(log) - 1",
        "while lo < hi:",
        "    mid = (lo + hi) // 2",
        '    if json.loads(log[mid])["loss"] is None:',
        "        hi = mid",
        "    else:",
        "        lo = mid + 1",
        'print(json.loads(log[lo])["step"])',
      ]),
    },
    key: { kind: "output", expected: "9" },
    explanation:
      "None is written to JSON as null and read back as None. The loss is None from step 9 on, which is index 8, and the halving loop finds that first record; its step is 9.",
    hints: ["Which step is the first with no loss?", "The loop finds an index; the program prints that record's step."],
  }),
  written({
    id: "nb-largest-run",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "nb-halve",
    prompt:
      "A run goes wrong at some step and stays wrong. What is the largest number of steps for which 8 checks by halving are always enough to find the first bad step?",
    question: { kind: "number" },
    key: { kind: "number", value: 256 },
    explanation:
      "Each check halves the steps in doubt, so 8 checks narrow 2⁸ = 256 steps to one. With 257, one half after the first check could hold 129, which needs 8 more.",
    hints: ["How many steps does each extra check double?", "Work out 2⁸."],
    check: "max(n for n in range(1, 1000) if __import__('math').ceil(__import__('math').log2(n)) <= 8)",
  }),
  written({
    id: "nb-write-first-bad",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`first_bad(n, is_bad)` should return the first `i` in `range(n)` for which `is_bad(i)` is True, or `n` if there is none. Once `is_bad` is True it stays True. It checks every step in turn; make it halve, keeping `lo` and `hi` with the first bad step between them, from 0 and `n`, so that it calls `is_bad` at most 7 times when `n` is 64 and 10 times when `n` is 1000.",
    question: {
      kind: "code",
      fileName: "first_bad.py",
      starterCode: `def first_bad(n, is_bad):
    for i in range(n):
        if is_bad(i):
            return i
    return n
`,
      tests: `def counted(first):
    calls = []

    def is_bad(i):
        calls.append(i)
        return i >= first

    return is_bad, calls


def test_middle():
    is_bad, calls = counted(37)
    expect_equal(first_bad(64, is_bad), 37)
    expect_equal(len(calls) <= 7, True)


def test_thousand():
    is_bad, calls = counted(613)
    expect_equal(first_bad(1000, is_bad), 613)
    expect_equal(len(calls) <= 10, True)


def test_first_step():
    is_bad, calls = counted(0)
    expect_equal(first_bad(50, is_bad), 0)


def test_none_bad():
    is_bad, calls = counted(99)
    expect_equal(first_bad(20, is_bad), 20)
`,
    },
    solution: `def first_bad(n, is_bad):
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    hints: [
      "Keep lo and hi so that the answer is always from lo to hi; start hi at n, the answer when nothing is bad.",
      "A bad middle may be the answer: hi = mid. A good one is not: lo = mid + 1.",
    ],
  }),
  written({
    id: "nb-write-fix",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`first_negative(xs)` should return the index of the first negative number in `xs`, where every number after the first negative one is negative too, or `len(xs)` if none is. It halves, but is sometimes one out. Fix it.",
    question: {
      kind: "code",
      fileName: "first_negative.py",
      starterCode: `def first_negative(xs):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < 0:
            hi = mid - 1
        else:
            lo = mid + 1
    return lo
`,
      tests: `def test_middle():
    expect_equal(first_negative([5, 3, 8, -1, -4, -2]), 3)


def test_last():
    expect_equal(first_negative([2, 4, 6, -1]), 3)


def test_first():
    expect_equal(first_negative([-3, -2, -9]), 0)


def test_two():
    expect_equal(first_negative([7, -7]), 1)


def test_none():
    expect_equal(first_negative([1, 2, 3]), 3)


def test_empty():
    expect_equal(first_negative([]), 0)
`,
    },
    solution: `def first_negative(xs):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < 0:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    hints: ["Can a negative middle be the first negative?", "Check by hand the case of two items left."],
  }),

  // The smallest failing case.
  written({
    id: "mc-longest",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mc-shrink",
    prompt: "What is the length of the longest list on which `middle` raises an IndexError?",
    question: {
      kind: "number",
      code: lines(["def middle(xs):", "    return sorted(xs)[1:-1][0]"]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "The slice drops the first and last items, so a list of 2 or fewer leaves nothing, and [0] of an empty list raises IndexError. With 3 items one is left.",
    hints: ["How many items does [1:-1] drop?", "When is the slice empty?"],
    check: "max(n for n in range(10) if len(list(range(n))[1:-1]) == 0)",
  }),
  written({
    id: "mc-halves",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mc-shrink",
    prompt:
      "An input of 800 records makes a program crash, and the crash needs just one of them. Each time you keep the half that still crashes. How many records are left after 5 halvings?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["160", "26", "795"],
    explanation: "Five halvings divide by 2⁵ = 32, and 800 ÷ 32 = 25.",
    hints: ["What do five halvings divide by?", "Work out 800 ÷ 32."],
    check: "800 // 2 ** 5",
  }),
  written({
    id: "mc-empty-line",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mc-shrink",
    prompt:
      "Shrinking a failing file came down to one empty line. This program is that smallest case. What is the error's name?",
    question: {
      kind: "word",
      code: lines([
        "def parse(line):",
        '    name, age = line.split(",")',
        "    return name, int(age)",
        "",
        'print(parse(""))',
      ]),
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["IndexError", "TypeError", "KeyError"],
    explanation:
      'The empty line splits into [""], one item, and unpacking one item into two names raises ValueError: not enough values to unpack.',
    hints: ['What does "".split(",") give?', "How many names does the line unpack into?"],
    run: "error",
  }),
  written({
    id: "mc-split-pair",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "mc-shrink",
    prompt:
      "A crash needs two records, one in each half of the input. You run each of the four quarters of the input on its own. How many of the four crash?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "2", "4"],
    explanation:
      "Each quarter holds at most one of the two records the crash needs, so none crashes. Halving has stopped helping, and smaller pieces must be removed instead.",
    hints: ["What does the crash need?", "Does either half hold both records?"],
    check: "0",
  }),
  written({
    id: "mc-keep-half",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mc-shrink",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def fails(xs):",
        "    return 7 in xs",
        "",
        "xs = [3, 9, 7, 1, 4, 8, 2, 5]",
        "while len(xs) > 1:",
        "    half = len(xs) // 2",
        "    xs = xs[:half] if fails(xs[:half]) else xs[half:]",
        "print(xs)",
      ]),
    },
    key: { kind: "output", expected: "[7]" },
    wrong: ["[3]", "[5]", "7"],
    explanation:
      "Each pass keeps the half that still fails, the half holding the 7, until one item is left: the list [7].",
    hints: ["Which half does each pass keep?", "The program prints a list."],
  }),
  written({
    id: "mc-one-at-a-time",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mc-test",
    prompt:
      "The loop tries taking out one item at a time, from the last to the first, keeping each removal after which the list still fails. What does this program print?",
    question: { kind: "output", code: SHRINK_ONE },
    key: { kind: "output", expected: "[4, 1, 6]" },
    explanation:
      "Removing 5 leaves a sum of 13, and then removing 2 leaves 11, both still over 10, so both go. Removing 6 would leave 5, removing 1 would leave 10, which is not over 10, and removing 4 would leave 7, so those three stay: [4, 1, 6].",
    hints: ["Track xs and i after each pass.", "Removing item i does not move the items before it."],
  }),
  written({
    id: "mc-calls",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mc-test",
    prompt: "How many times is `fails` called?",
    question: {
      kind: "number",
      code: lines([
        "calls = 0",
        "def fails(xs):",
        "    global calls",
        "    calls += 1",
        "    return 13 in xs",
        "",
        "xs = list(range(32))",
        "while len(xs) > 1:",
        "    half = len(xs) // 2",
        "    xs = xs[:half] if fails(xs[:half]) else xs[half:]",
        "print(xs, calls)",
      ]),
    },
    key: { kind: "number", value: 5 },
    explanation:
      "Each pass calls fails once and halves the list: 32, 16, 8, 4, 2, then 1 left. That is 5 passes, as 2⁵ = 32.",
    hints: ["How many times does each pass call fails?", "How many halvings take 32 items to 1?"],
    run: { value: "calls" },
  }),
  written({
    id: "mc-odd-pairs",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mc-test",
    prompt: "What is the length of the smallest list on which `pairs` raises an error?",
    question: {
      kind: "number",
      code: lines(["def pairs(xs):", "    return [(xs[i], xs[i + 1]) for i in range(0, len(xs), 2)]"]),
    },
    key: { kind: "number", value: 1 },
    explanation:
      "The empty list makes no pairs and raises nothing. A list of 1 starts at i = 0 and asks for xs[1], which is past the end, so it raises IndexError. Any odd length does the same.",
    hints: ["Try the empty list first.", "For a list of one, which indexes does the first pair ask for?"],
    check: "min(n for n in range(10) if n % 2 == 1)",
  }),
  written({
    id: "mc-write-shrink",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 1,
    slot: "nb-write",
    prompt:
      "`shrink(xs, fails)` should return a smallest failing list: starting with `i` at 0, try the list without item `i`; if it still fails, keep it and try the same `i` again, and otherwise move `i` on by one; stop when `i` reaches the end. It must leave the list it is given unchanged. The starter returns the list as it is. Write it.",
    question: {
      kind: "code",
      fileName: "shrink.py",
      starterCode: `def shrink(xs, fails):
    return xs
`,
      tests: `def test_one_item_needed():
    expect_equal(shrink([5, 3, 8, 3], lambda ys: 3 in ys), [3])


def test_sum():
    expect_equal(shrink([3, 7, 2, 8, 1], lambda ys: sum(ys) > 12), [7, 8])


def test_length():
    expect_equal(shrink([9, 8, 7], lambda ys: len(ys) >= 2), [8, 7])


def test_already_smallest():
    expect_equal(shrink([0], lambda ys: 0 in ys), [0])


def test_does_not_change_input():
    xs = [1, 2, 3]
    shrink(xs, lambda ys: 2 in ys)
    expect_equal(xs, [1, 2, 3])
`,
    },
    solution: `def shrink(xs, fails):
    i = 0
    while i < len(xs):
        smaller = xs[:i] + xs[i + 1:]
        if fails(smaller):
            xs = smaller
        else:
            i += 1
    return xs
`,
    hints: [
      "Build the smaller list with slices, xs[:i] + xs[i + 1:], so the original list is never changed.",
      "Only move i on when the removal is not kept.",
    ],
  }),
  written({
    id: "mc-write-prefix",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`shortest_failing_prefix(xs, fails)` should return the shortest start of the list, `xs[:k]`, on which `fails` is True, or None if no start fails. It misses the case where only the whole list fails. Fix it.",
    question: {
      kind: "code",
      fileName: "prefix.py",
      starterCode: `def shortest_failing_prefix(xs, fails):
    for k in range(len(xs)):
        if fails(xs[:k]):
            return xs[:k]
    return None
`,
      tests: `def test_early():
    expect_equal(shortest_failing_prefix([3, 9, 4, 12], lambda ys: sum(ys) > 10), [3, 9])


def test_whole_list():
    expect_equal(shortest_failing_prefix([1, 2, 3], lambda ys: len(ys) == 3), [1, 2, 3])


def test_empty_fails():
    expect_equal(shortest_failing_prefix([5, 6], lambda ys: len(ys) == 0), [])


def test_never():
    expect_equal(shortest_failing_prefix([1, 2], lambda ys: 9 in ys), None)
`,
    },
    solution: `def shortest_failing_prefix(xs, fails):
    for k in range(len(xs) + 1):
        if fails(xs[:k]):
            return xs[:k]
    return None
`,
    hints: ["Which values does k take?", "The whole list is xs[:len(xs)]."],
  }),
];
