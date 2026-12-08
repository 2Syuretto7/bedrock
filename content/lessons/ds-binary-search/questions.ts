import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** A list that counts how many times its items are read, so a test can hold a search to its looks. */
const COUNTING = `class Counting:
    def __init__(self, xs):
        self.xs = xs
        self.looks = 0

    def __len__(self):
        return len(self.xs)

    def __getitem__(self, i):
        self.looks += 1
        return self.xs[i]
`;

const FIND = `def find(xs, target):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        elif xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`;

/** The questions written for Binary search, each served as written. */
export const questions = [
  // Binary search.
  written({
    id: "bs-looks",
    concept: "ds.binary-search",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "bs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = list(range(0, 100, 5))
lo, hi = 0, len(xs) - 1
looks = 0
while lo <= hi:
    mid = (lo + hi) // 2
    looks += 1
    if xs[mid] == 80:
        break
    elif xs[mid] < 80:
        lo = mid + 1
    else:
        hi = mid - 1
print(looks)
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["16", "4", "17"],
    explanation:
      "xs holds 0, 5, …, 95 at positions 0 to 19, so 80 is at position 16. The mids are 9 (45, too small), 14 (70, too small), 17 (85, too big), 15 (75, too small) and 16, which is 80: five looks.",
    hints: ["At which position is 80?", "Write down lo, hi and mid for each pass."],
  }),
  written({
    id: "bs-mids",
    concept: "ds.binary-search",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "bs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = list(range(1, 32, 2))
lo, hi = 0, len(xs) - 1
mids = []
while lo <= hi:
    mid = (lo + hi) // 2
    mids.append(mid)
    if xs[mid] == 8:
        break
    elif xs[mid] < 8:
        lo = mid + 1
    else:
        hi = mid - 1
print(mids)
`,
    },
    key: { kind: "output", expected: "[7, 3, 5, 4]" },
    wrong: ["[7, 3, 5]", "[8, 4, 6, 5]", "[7, 3, 1, 2]"],
    explanation:
      "xs holds the 16 odd numbers 1 to 31. mid 7 holds 15, too big, so hi = 6; mid 3 holds 7, too small, so lo = 4; mid 5 holds 11, too big, so hi = 4; mid 4 holds 9, too big, so hi = 3, below lo, and the loop ends. 8 is not there.",
    hints: ["What is at position 7?", "8 is even: the loop only ends when lo passes hi."],
  }),
  written({
    id: "bs-final",
    concept: "ds.binary-search",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [4, 9, 13, 21, 30, 42]
lo, hi = 0, len(xs) - 1
while lo <= hi:
    mid = (lo + hi) // 2
    if xs[mid] == 25:
        break
    elif xs[mid] < 25:
        lo = mid + 1
    else:
        hi = mid - 1
print(lo, hi)
`,
    },
    key: { kind: "output", expected: "4 3" },
    wrong: ["3 4", "4 4", "3 3"],
    explanation:
      "mid 2 holds 13, too small, so lo = 3; mid 4 holds 30, too big, so hi = 3; mid 3 holds 21, too small, so lo = 4. Now lo is past hi and the loop ends with lo = 4 and hi = 3: lo is where 25 would go.",
    hints: ["Trace each pass.", "The loop stops only when lo is greater than hi."],
  }),
  written({
    id: "bs-unsorted",
    concept: "ds.binary-search",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "bs-correct",
    prompt: "What does this program print?",
    question: { kind: "output", code: `${FIND}\nprint(find([7, 2, 9, 4, 1, 8, 3], 9))\n` },
    key: { kind: "output", expected: "-1" },
    wrong: ["2", "6", "None"],
    explanation:
      "mid 3 holds 4, less than 9, so lo = 4; mid 5 holds 8, less than 9, so lo = 6; mid 6 holds 3, less than 9, so lo = 7 and the loop ends. The 9 at position 2 was thrown away with the left half, because the list is not sorted.",
    hints: ["Is the list sorted?", "Trace lo and hi: is position 2 ever looked at?"],
  }),
  written({
    id: "bs-max-looks",
    concept: "ds.binary-search",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "bs-cost",
    prompt:
      "A sorted list holds 1,000,000 items. At most how many items does binary search look at to find a target, or to find that it is missing?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["19", "21", "500000"],
    explanation:
      "At most ⌊log₂ n⌋ + 1 looks. 2¹⁹ = 524,288 ≤ 1,000,000 < 2²⁰, so ⌊log₂ 1,000,000⌋ = 19, and the most is 20.",
    hints: ["Which power of 2 is just below a million?", "Add one for the last look."],
    check: "(10 ** 6).bit_length()",
  }),
  written({
    id: "bs-most-n",
    concept: "ds.binary-search",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bs-cost",
    prompt:
      "What is the largest number of items a sorted list can hold so that binary search never needs more than 10 looks?",
    question: { kind: "number" },
    key: { kind: "number", value: 1023 },
    explanation:
      "The most looks for n items is ⌊log₂ n⌋ + 1, which is at most 10 when ⌊log₂ n⌋ ≤ 9, that is n < 2¹⁰ = 1024. So 1023 items; at 1024 the eleventh look can be needed.",
    hints: ["The most looks is ⌊log₂ n⌋ + 1.", "For which n is ⌊log₂ n⌋ at most 9?"],
    check: "max(n for n in range(1, 5000) if n.bit_length() <= 10)",
  }),
  written({
    id: "bs-tree",
    concept: "ds.binary-search",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = list(range(10, 160, 10))
counts = {}
for t in xs:
    looks = 0
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        looks += 1
        if xs[mid] == t:
            break
        elif xs[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    counts[looks] = counts.get(looks, 0) + 1
print(counts[3], counts[4])
`,
    },
    key: { kind: "output", expected: "4 8" },
    explanation:
      "The 15 items are searched for in turn. One is found at the first look (the middle), two at the second (the middles of each half), four at the third and eight at the fourth: the looks make a tree with 1, 2, 4 and 8 items at its levels, 1 + 2 + 4 + 8 = 15.",
    hints: [
      "Which item is found in one look? Which in two?",
      "Each look that misses splits what is left into two halves.",
    ],
  }),
  written({
    id: "bs-lo-mid",
    concept: "ds.binary-search",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bs-correct",
    prompt:
      "This version of `find` sets `lo = mid` where it should set `lo = mid + 1`. It is called once for each of the seven values in `xs = [10, 20, 30, 40, 50, 60, 70]`. For how many of them does it never return?",
    question: {
      kind: "number",
      code: `def find(xs, target):
    lo, hi = 0, len(xs) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if xs[mid] == target:
            return mid
        elif xs[mid] < target:
            lo = mid
        else:
            hi = mid - 1
    return -1
`,
    },
    key: { kind: "number", value: 2 },
    explanation:
      "It loops for ever once lo stops moving: when hi is lo + 1, mid is lo, and if xs[mid] is too small, lo = mid changes nothing. For 30, hi drops to 2, then lo becomes 1, and mid stays at 1 with 20 too small. For 70, lo goes to 3, 4 and 5, then stays at 5 with hi = 6. The other five are found: two values never return.",
    hints: ["When does lo = mid leave lo where it was?", "Trace 30 and 70."],
    check: `(lambda xs: sum(1 for t in xs if (lambda f: f(f, 0, len(xs) - 1, 0))(lambda f, lo, hi, n: False if n > 50 else (True if lo > hi else (True if xs[(lo + hi) // 2] == t else (f(f, (lo + hi) // 2, hi, n + 1) if xs[(lo + hi) // 2] < t else f(f, lo, (lo + hi) // 2 - 1, n + 1))))) is False))([10, 20, 30, 40, 50, 60, 70])`,
  }),
  written({
    id: "bs-write-find",
    concept: "ds.binary-search",
    mode: "reasoning",
    difficulty: 1,
    slot: "bs-correct",
    prompt:
      "Define `find_desc(xs, target)` that returns a position of `target` in `xs`, a list sorted from largest to smallest, or `-1` when it is not there. Use binary search, so that it reads about `log₂ n` items, not all of them. Then print `find_desc([90, 72, 55, 41, 30, 18, 6], 18)`.",
    question: {
      kind: "code",
      fileName: "find_desc.py",
      starterCode: `def find_desc(xs, target):
    return -1
`,
      tests: `${COUNTING}

def test_examples():
    xs = [90, 72, 55, 41, 30, 18, 6]
    for i, x in enumerate(xs):
        expect_equal(find_desc(xs, x), i)
    expect_equal(find_desc(xs, 50), -1)
    expect_equal(find_desc(xs, 100), -1)
    expect_equal(find_desc(xs, 0), -1)
    expect_equal(find_desc([], 3), -1)


def test_looks_at_few_items():
    xs = Counting(list(range(200_000, 0, -2)))
    expect_equal(find_desc(xs, 77_778), 61_111)
    expect_equal(xs.looks <= 36, True, f"read {xs.looks} items")


def test_program():
    expect_equal(output(), "5\\n")
`,
    },
    solution: `def find_desc(xs, target):
    low, high = 0, len(xs) - 1
    while low <= high:
        middle = (low + high) // 2
        if xs[middle] == target:
            return middle
        elif xs[middle] > target:
            low = middle + 1
        else:
            high = middle - 1
    return -1


print(find_desc([90, 72, 55, 41, 30, 18, 6], 18))
`,
    hints: [
      "In a list sorted largest first, which side of mid is the target on when xs[mid] is larger than it?",
      "Only one comparison changes from the search in the lesson.",
    ],
  }),

  // Searching for a boundary.
  written({
    id: "bi-left",
    concept: "ds.bisect",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "bi-module",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import bisect

xs = [10, 20, 20, 20, 30, 40]
print(bisect.bisect_left(xs, 20))
`,
    },
    key: { kind: "output", expected: "1" },
    wrong: ["2", "4", "3"],
    explanation:
      "bisect_left gives the first position whose item is at least 20: position 1, the first of the three 20s.",
    hints: ["bisect_left lands before any copies of the value.", "Count positions from 0."],
  }),
  written({
    id: "bi-right",
    concept: "ds.bisect",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bi-module",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import bisect

xs = [10, 20, 20, 20, 30, 40]
print(bisect.bisect_right(xs, 20))
`,
    },
    key: { kind: "output", expected: "4" },
    wrong: ["3", "1", "5"],
    explanation:
      "bisect_right gives the first position whose item is more than 20: position 4, the 30, just after the last 20.",
    hints: ["bisect_right lands after any copies of the value.", "Which is the first item more than 20?"],
  }),
  written({
    id: "bi-absent",
    concept: "ds.bisect",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "bi-boundary",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def first_at_least(xs, target):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo


print(first_at_least([3, 8, 15, 21, 40], 16))
`,
    },
    key: { kind: "output", expected: "3" },
    wrong: ["2", "-1", "4"],
    explanation:
      "16 is not in the list. The first item at least 16 is 21, at position 3, which is where 16 would go to keep the list sorted.",
    hints: ["Which is the first item that is at least 16?", "A boundary search always lands somewhere."],
  }),
  written({
    id: "bi-range",
    concept: "ds.bisect",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bi-module",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import bisect

xs = [2, 5, 5, 8, 11, 11, 14, 20]
print(bisect.bisect_right(xs, 11) - bisect.bisect_left(xs, 5))
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["4", "6", "3"],
    explanation:
      "bisect_right(xs, 11) is 6, just after the second 11, and bisect_left(xs, 5) is 1, the first 5. Positions 1 to 5 hold 5, 5, 8, 11 and 11: the 5 items from 5 to 11.",
    hints: ["Work out each call on its own.", "The difference counts the positions between them."],
  }),
  written({
    id: "bi-insort",
    concept: "ds.bisect",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "bi-module",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import bisect

xs = [1, 4, 9]
bisect.insort(xs, 5)
bisect.insort(xs, 0)
print(xs)
`,
    },
    key: { kind: "output", expected: "[0, 1, 4, 5, 9]" },
    wrong: ["[1, 4, 9, 5, 0]", "[1, 4, 5, 9, 0]", "[0, 1, 4, 9, 5]"],
    explanation: "insort puts each value where it keeps the list sorted: 5 between 4 and 9, then 0 at the front.",
    hints: ["insort is not append.", "Where does each value go to keep the list in order?"],
  }),
  written({
    id: "bi-grade",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bi-module",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import bisect


def grade(score):
    return "FDCBA"[bisect.bisect([60, 70, 80, 90], score)]


print(" ".join(grade(s) for s in [59, 60, 85, 90, 100]))
`,
    },
    key: { kind: "output", expected: "F D B A A" },
    explanation:
      "bisect.bisect is bisect_right: the number of cut-offs at or below the score. 59 passes none (F), 60 passes one (D), 85 passes three (B), and 90 and 100 pass all four (A).",
    hints: ["bisect.bisect is bisect_right.", "A score equal to a cut-off lands after it."],
  }),
  written({
    id: "bi-isqrt",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "bi-answer",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def root(n):
    lo, hi = 0, n + 1
    while lo < hi:
        mid = (lo + hi) // 2
        if mid * mid > n:
            hi = mid
        else:
            lo = mid + 1
    return lo - 1


print(root(200), root(225))
`,
    },
    key: { kind: "output", expected: "14 15" },
    explanation:
      "The loop ends on the smallest r with r × r > n, and root answers one less: the largest whole number whose square is at most n. 14² = 196 ≤ 200 < 225 = 15², so root(200) is 14, and root(225) is 15, since 15² = 225 is not more than 225.",
    hints: ["What does the loop find: the first mid for which what holds?", "Is 15 × 15 more than 225?"],
  }),
  written({
    id: "bi-ship",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bi-answer",
    prompt:
      "Seven parcels weigh 3, 8, 2, 7, 5, 4 and 6 kg and must leave in that order. Each day a lorry takes parcels from the front of the queue for as long as the day's load, with the next one added, stays at or below its limit. What is the smallest whole-kilogram limit that ships all seven in 3 days?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation:
      "With 13 kg the days are 3 + 8 + 2 = 13, then 7 + 5 = 12, then 4 + 6 = 10: three days. With 12 kg they are 3 + 8, then 2 + 7, then 5 + 4, then 6: four days. Any larger limit also manages in three, so 13 is the boundary a search on the answer finds.",
    hints: ["The limit is at least 8 and at most 35.", "Try a limit, fill each day greedily, and count the days."],
    check:
      "(lambda ws: min(c for c in range(max(ws), sum(ws) + 1) if (lambda c: __import__('functools').reduce(lambda s, w: (s[0] + 1, w) if s[1] + w > c else (s[0], s[1] + w), ws, (1, 0))[0])(c) <= 3))([3, 8, 2, 7, 5, 4, 6])",
  }),
  written({
    id: "bi-write-range",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bi-module",
    prompt:
      "Define `count_between(xs, a, b)` that returns how many items of the sorted list `xs` are at least `a` and at most `b`, using the `bisect` module so that it reads about `log₂ n` items, not all of them. Then print `count_between([2, 5, 5, 8, 11, 11, 14, 20], 6, 14)`.",
    question: {
      kind: "code",
      fileName: "between.py",
      starterCode: `import bisect


def count_between(xs, a, b):
    return 0
`,
      tests: `${COUNTING}

def test_examples():
    xs = [2, 5, 5, 8, 11, 11, 14, 20]
    expect_equal(count_between(xs, 5, 11), 5)
    expect_equal(count_between(xs, 0, 100), 8)
    expect_equal(count_between(xs, 6, 7), 0)
    expect_equal(count_between(xs, 20, 20), 1)
    expect_equal(count_between(xs, 9, 3), 0)
    expect_equal(count_between([], 1, 2), 0)


def test_reads_few_items():
    xs = Counting(list(range(0, 200_000, 2)))
    expect_equal(count_between(xs, 1001, 2000), 500)
    expect_equal(xs.looks <= 36, True, f"read {xs.looks} items")


def test_program():
    expect_equal(output(), "4\\n")
`,
    },
    solution: `import bisect


def count_between(xs, a, b):
    return max(0, bisect.bisect_right(xs, b) - bisect.bisect_left(xs, a))


print(count_between([2, 5, 5, 8, 11, 11, 14, 20], 6, 14))
`,
    hints: [
      "Where does the first item at least a sit? Where does the first item more than b sit?",
      "When a is more than b, no item can be in between.",
    ],
  }),
  written({
    id: "bi-write-ship",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "bi-answer",
    prompt:
      "Parcels leave in the order of the list `weights`, and each day a lorry takes parcels from the front for as long as the day's load, with the next one added, stays at or below its limit. Define `smallest_limit(weights, days)` that returns the smallest whole-number limit that ships every parcel within `days` days. Search on the answer between the heaviest parcel and the total weight, so that it is quick even when the weights are in the billions. Then print `smallest_limit([3, 8, 2, 7, 5, 4, 6], 3)`.",
    question: {
      kind: "code",
      fileName: "lorry.py",
      starterCode: `def smallest_limit(weights, days):
    return sum(weights)
`,
      tests: `def test_examples():
    expect_equal(smallest_limit([3, 8, 2, 7, 5, 4, 6], 3), 13)
    expect_equal(smallest_limit([3, 8, 2, 7, 5, 4, 6], 7), 8)
    expect_equal(smallest_limit([3, 8, 2, 7, 5, 4, 6], 1), 35)
    expect_equal(smallest_limit([5], 4), 5)
    expect_equal(smallest_limit([1, 1, 1, 1], 2), 2)


def test_heavy_parcels():
    weights = [(i * 7919) % 1_000_003 * 1000 + 1 for i in range(1, 2001)]
    limit = smallest_limit(weights, 10)

    def days_at(c):
        days, load = 1, 0
        for w in weights:
            if load + w > c:
                days, load = days + 1, 0
            load += w
        return days

    expect_equal(days_at(limit) <= 10, True, "the limit ships in time")
    expect_equal(days_at(limit - 1) > 10, True, "one less does not")


def test_program():
    expect_equal(output(), "13\\n")
`,
    },
    solution: `def days_needed(weights, limit):
    days, load = 1, 0
    for w in weights:
        if load + w > limit:
            days, load = days + 1, 0
        load += w
    return days


def smallest_limit(weights, days):
    low, high = max(weights), sum(weights)
    while low < high:
        middle = (low + high) // 2
        if days_needed(weights, middle) <= days:
            high = middle
        else:
            low = middle + 1
    return low


print(smallest_limit([3, 8, 2, 7, 5, 4, 6], 3))
`,
    hints: [
      "Write a function that counts the days a given limit needs.",
      "A limit that works keeps working when it grows: search for the first that works.",
    ],
  }),
  written({
    id: "bi-prove",
    concept: "ds.bisect",
    mode: "reasoning",
    difficulty: 1,
    slot: "bi-prove",
    ...proof(
      "Prove that `first_at_least(xs, target)`, on a list `xs` of $n$ items sorted from smallest to largest, returns the smallest position $i$ with `xs[i] >= target`, or $n$ when no item is at least the target. Use the invariant: every item before `lo` is less than the target, and every item from `hi` on is at least the target.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses the invariant in three steps: it holds before the loop, each pass keeps it, and when the loop stops it gives the answer.",
            concepts: ["py.invariants", "ds.bisect"],
          },
          {
            criterion: "cases",
            guide:
              "Shows both branches of a pass keep the invariant: xs[mid] < target, where lo becomes mid + 1, and xs[mid] >= target, where hi becomes mid.",
            concepts: ["ds.bisect"],
          },
          {
            criterion: "justified",
            guide:
              "Each branch uses that the list is sorted: every item at or before mid is at most xs[mid], and every item from mid on is at least xs[mid].",
            concepts: ["ds.binary-search"],
          },
          {
            criterion: "conclusion",
            guide:
              "Shows the loop ends, since lo ≤ mid < hi while lo < hi, so hi − lo is a whole number that falls at every pass, and that when lo = hi the invariant makes lo the smallest position with xs[lo] >= target, or n.",
            concepts: ["dm.induction"],
          },
        ],
        solution: [
          "Let $P$ be: every item at a position below `lo` is less than the target, and every item at a position from `hi` on is at least it.",
          "Before the loop, `lo` $= 0$ and `hi` $= n$, so there are no positions below `lo` or from `hi` on, and $P$ holds.",
          "Suppose $P$ holds at the start of a pass, so `lo < hi`. Then `lo` $\\le$ `mid` $<$ `hi`, since `mid` is their average rounded down.",
          "If `xs[mid] < target`, every item at or before `mid` is at most `xs[mid]`, as the list is sorted, so less than the target; setting `lo = mid + 1` keeps $P$.",
          "If `xs[mid] >= target`, every item from `mid` on is at least `xs[mid]`, so at least the target; setting `hi = mid` keeps $P$.",
          "Each pass makes `hi - lo` smaller, as `lo` rises above `mid` $\\ge$ `lo` or `hi` falls to `mid` $<$ `hi`. It is a whole number and never negative, so the loop ends, with `lo` $=$ `hi`.",
          "Then by $P$, every item before `lo` is less than the target and, if `lo` $< n$, `xs[lo]` is at least it: `lo` is the smallest such position. If `lo` $= n$, no item is at least the target, and the function returns $n$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Invariant: items before lo are < target, items from hi on are >= target.",
              "At the start lo = 0, hi = n, so both parts are empty and it holds.",
              "In a pass lo < hi, so lo <= mid < hi.",
              "If xs[mid] < target then, as xs is sorted, xs[j] <= xs[mid] < target for all j <= mid, so lo = mid + 1 keeps it.",
              "If xs[mid] >= target then xs[j] >= xs[mid] >= target for all j >= mid, so hi = mid keeps it.",
              "hi - lo goes down every pass and stays >= 0, so the loop stops with lo = hi.",
              "Then everything before lo is < target and, if lo < n, xs[lo] >= target, so lo is the first such position; if lo = n there is none.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "never shows it stops",
            answer: [
              "The invariant: everything before lo is less than target and everything from hi on is at least target.",
              "It holds at the start, since lo = 0 and hi = n leave nothing on either side.",
              "If xs[mid] < target, all items up to mid are at most xs[mid] because xs is sorted, so they are less than target and lo = mid + 1 keeps the invariant.",
              "If xs[mid] >= target, all items from mid on are at least xs[mid] >= target, so hi = mid keeps it.",
              "When the loop stops, lo = hi, so by the invariant lo is the first position with xs[lo] >= target, or n if there is none.",
            ].join("\n"),
            scores: { strategy: 2, cases: 2, justified: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "one branch only",
            answer: [
              "Invariant: everything before lo is less than target, everything from hi on is at least target.",
              "True at the start: lo = 0 and hi = n.",
              "If xs[mid] < target, every item up to mid is at most xs[mid] since the list is sorted, so lo = mid + 1 keeps the invariant.",
              "So the invariant always holds, and when lo = hi the answer is lo.",
            ].join("\n"),
            scores: { strategy: 1, cases: 0, justified: 1, conclusion: 0 },
            failsAt: 4,
            failure: "missing-case",
          },
          {
            label: "sorting never used",
            answer: [
              "Invariant: before lo everything is less than target, from hi on everything is at least target.",
              "At the start nothing is before 0 or from n on, so it holds.",
              "If xs[mid] < target we set lo = mid + 1, so the item at mid is now before lo and it is less than target: the invariant holds.",
              "If xs[mid] >= target we set hi = mid, and xs[mid] >= target, so it holds.",
              "hi - lo shrinks each time, so the loop ends with lo = hi, and lo is the answer.",
            ].join("\n"),
            scores: { strategy: 2, cases: 1, justified: 0, conclusion: 1 },
            failsAt: 3,
            failure: "unjustified-step",
          },
          {
            label: "an example",
            answer: [
              "Take xs = [3, 8, 15, 21, 40] and target 16.",
              "lo = 0, hi = 5, mid = 2: 15 < 16 so lo = 3. mid = 4: 40 >= 16 so hi = 4. mid = 3: 21 >= 16 so hi = 3.",
              "lo = hi = 3 and xs[3] = 21 is the first item at least 16, so the function is right.",
            ].join("\n"),
            scores: { strategy: 0, cases: 0, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Show the invariant holds before the loop, then take each branch of a pass in turn.",
          "Where does a branch need the list to be sorted? And why must the loop stop?",
        ],
      },
    ),
  }),
];
