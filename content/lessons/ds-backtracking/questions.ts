import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Backtracking, each served as written. */
export const questions = [
  // Backtracking.
  written({
    id: "bk-subsets-out",
    concept: "ds.backtracking",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "bk-subsets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `out = []
picked = []


def choose(i):
    if i == 3:
        out.append(picked[:])
        return
    picked.append("abc"[i])
    choose(i + 1)
    picked.pop()
    choose(i + 1)


choose(0)
print(len(out), out[1])
`,
    },
    key: { kind: "output", expected: "8 ['a', 'b']" },
    wrong: ["8 ['b']", "8 ['a', 'b', 'c']", "3 ['a', 'b']"],
    explanation:
      "Each letter is kept first and then left out. The first leaf keeps all three, ['a', 'b', 'c']; the second undoes c, ['a', 'b']. There are 2 × 2 × 2 = 8 subsets.",
    hints: ["Follow the search down the keep branch first.", "Which choice is undone first on the way back?"],
  }),
  written({
    id: "bk-alias-out",
    concept: "ds.backtracking",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 75,
    slot: "bk-subsets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `out = []
picked = []


def choose(i):
    if i == 2:
        out.append(picked)
        return
    picked.append("xy"[i])
    choose(i + 1)
    picked.pop()
    choose(i + 1)


choose(0)
print(len(out), out)
`,
    },
    key: { kind: "output", expected: "4 [[], [], [], []]" },
    wrong: ["4 [['x', 'y'], ['x'], ['y'], []]", "1 [[]]", "4 [['x', 'y'], ['x', 'y'], ['x', 'y'], ['x', 'y']]"],
    explanation:
      "out.append(picked) stores the same list four times, not a copy. Every append is undone by a pop, so by the end that one list is empty, and out shows it four times.",
    hints: ["Does out hold copies, or the list picked itself?", "What is in picked when the search ends?"],
  }),
  written({
    id: "bk-perm-nodes",
    concept: "ds.backtracking",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "bk-subsets",
    prompt:
      "A backtracking search lists every ordering of 4 different items, choosing the first item, then the second from those left, and so on. How many partial orderings does it pass through, the empty one and the 24 full ones included?",
    question: { kind: "number" },
    key: { kind: "number", value: 65 },
    wrong: ["24", "64", "41"],
    explanation: "Level k holds 4 × 3 × … orderings of k items: 1 + 4 + 12 + 24 + 24 = 65.",
    hints: ["Count the partial orderings of each length.", "There are 4 × 3 of length 2."],
    check: "sum(__import__('math').perm(4, k) for k in range(5))",
  }),
  written({
    id: "bk-queens-out",
    concept: "ds.backtracking",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "bk-queens",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def place(n, queens=()):
    row = len(queens)
    if row == n:
        return list(queens)
    for col in range(n):
        if all(col != c and abs(col - c) != row - r for r, c in enumerate(queens)):
            board = place(n, queens + (col,))
            if board is not None:
                return board
    return None


print(place(4), place(3))
`,
    },
    key: { kind: "output", expected: "[1, 3, 0, 2] None" },
    wrong: ["[2, 0, 3, 1] None", "[1, 3, 0, 2] []", "[0, 2, 1, 3] None"],
    explanation:
      "Starting in column 0 fails on a 4 by 4 board, so the first solution starts in column 1: [1, 3, 0, 2]. A 3 by 3 board has no solution, so place(3) returns None.",
    hints: ["The search tries columns from left to right.", "Can three queens go on a 3 by 3 board?"],
  }),
  written({
    id: "bk-four-queens",
    concept: "ds.backtracking",
    mode: "fluency",
    difficulty: 0.3,
    seconds: 60,
    slot: "bk-queens",
    prompt: "In how many ways can 4 queens be placed on a 4 by 4 board so that no two attack each other?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "4", "0"],
    explanation:
      "The queens go in columns 1, 3, 0, 2 by row, or in its mirror image, 2, 0, 3, 1. Every other start runs into a row with no safe square.",
    hints: ["Each row holds one queen.", "A queen in a corner of row 0 leads nowhere."],
    check:
      "sum(all(q[a] != q[b] and abs(q[a] - q[b]) != b - a for a in range(4) for b in range(a + 1, 4)) for q in __import__('itertools').permutations(range(4)))",
  }),
  written({
    id: "bk-calls-calc",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "bk-subsets",
    prompt:
      "The subsets search decides, item by item, to keep or leave each item of a list of 10, calling itself once for each choice and stopping when every item is decided. How many calls does it make in all, the first one included?",
    question: { kind: "number" },
    key: { kind: "number", value: 2047 },
    explanation: "Level k of the tree has 2^k calls, for k from 0 to 10: 1 + 2 + … + 1024 = 2^11 − 1 = 2047.",
    hints: ["How many calls are there at each depth?", "Add a geometric series."],
    check: "2 ** 11 - 1",
  }),
  written({
    id: "bk-distinct-orders",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "bk-subsets",
    prompt:
      "A backtracking search lists the different strings made by rearranging the letters of aabb, skipping any choice of a letter equal to one already tried at the same position. How many strings does it list?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Four positions, two of them a's: choose where the a's go, 4 choose 2 = 6 ways: aabb, abab, abba, baab, baba, bbaa.",
    hints: ["Skipping repeats means each different string comes once.", "Where can the two a's go?"],
    check: "len(set(__import__('itertools').permutations('aabb')))",
  }),
  written({
    id: "bk-five-queens",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1.2,
    seconds: 240,
    slot: "bk-queens",
    prompt: "In how many ways can 5 queens be placed on a 5 by 5 board so that no two attack each other?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "A queen in column 0 of row 0 leads to 2 solutions, in column 1 to 2, in column 2 to 2, and by mirror symmetry columns 3 and 4 give 2 each: 10.",
    hints: ["Count the solutions for each column of the first queen.", "The board's mirror image halves the work."],
    check:
      "sum(all(q[a] != q[b] and abs(q[a] - q[b]) != b - a for a in range(5) for b in range(a + 1, 5)) for q in __import__('itertools').permutations(range(5)))",
  }),
  written({
    id: "bk-write-orders",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1.2,
    slot: "bk-subsets",
    prompt:
      "Define `orderings(items)` that returns a list of every ordering of the list `items`, each a list, by backtracking: choose an unused item for the next place, explore, then free it again. Do not use `itertools`. Then print `orderings([1, 2, 3])` and `len(orderings(list(range(6))))` on one line.",
    question: {
      kind: "code",
      fileName: "orders.py",
      starterCode: `def orderings(items):
    return [list(items)]
`,
      tests: `import itertools


def test_small():
    expect_equal(orderings([]), [[]])
    expect_equal(orderings(["a"]), [["a"]])
    expect_equal(sorted(orderings([1, 2])), [[1, 2], [2, 1]])


def test_every_ordering_once():
    got = orderings(list("abcde"))
    expect_equal(len(got), 120)
    expect_equal(sorted(map(tuple, got)), sorted(itertools.permutations("abcde")))


def test_items_are_not_changed():
    items = [3, 1, 2]
    orderings(items)
    expect_equal(items, [3, 1, 2])


def test_program():
    expect_equal(output(), "[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] 720\\n")
`,
    },
    solution: `def orderings(items):
    result = []
    current = []
    used = [False] * len(items)

    def extend():
        if len(current) == len(items):
            result.append(current.copy())
            return
        for k, item in enumerate(items):
            if not used[k]:
                used[k] = True
                current.append(item)
                extend()
                current.pop()
                used[k] = False

    extend()
    return result


print(orderings([1, 2, 3]), len(orderings(list(range(6)))))
`,
    hints: [
      "Keep the ordering being built and a mark for each item already used.",
      "When the ordering is full, store a copy of it.",
      "After exploring a choice, pop the item and clear its mark.",
    ],
  }),
  written({
    id: "bk-write-strings",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1,
    slot: "bk-subsets",
    prompt:
      'Define `no_repeats(letters, n)` that returns, in alphabetical order, every string of length `n` made from the characters of the string `letters` in which no two neighbouring characters are the same. Build each string a character at a time and never extend one that already breaks the rule. Then print `no_repeats("ab", 3)` and `len(no_repeats("abc", 4))` on one line.',
    question: {
      kind: "code",
      fileName: "strings.py",
      starterCode: `def no_repeats(letters, n):
    return []
`,
      tests: `import time


def test_examples():
    expect_equal(no_repeats("ab", 0), [""])
    expect_equal(no_repeats("ab", 1), ["a", "b"])
    expect_equal(no_repeats("abc", 2), ["ab", "ac", "ba", "bc", "ca", "cb"])
    expect_equal(no_repeats("a", 2), [])


def test_pruned_search_is_quick():
    start = time.perf_counter()
    expect_equal(len(no_repeats("ab", 25)), 2)
    expect_equal(len(no_repeats("abc", 12)), 3 * 2 ** 11)
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: never extend a string that breaks the rule")


def test_program():
    expect_equal(output(), "['aba', 'bab'] 24\\n")
`,
    },
    solution: `def no_repeats(letters, n):
    made = []

    def grow(prefix):
        if len(prefix) == n:
            made.append(prefix)
            return
        for ch in sorted(letters):
            if not prefix or prefix[-1] != ch:
                grow(prefix + ch)

    grow("")
    return made


print(no_repeats("ab", 3), len(no_repeats("abc", 4)))
`,
    hints: [
      "Try the characters in alphabetical order at each position.",
      "Skip a character equal to the last one of the string so far.",
      "Two letters and length 25 has only two answers: a search that checks only full strings tries 2 ** 25.",
    ],
  }),
  written({
    id: "bk-prove",
    concept: "ds.backtracking",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "bk-prove",
    ...proof(
      "A backtracking search generates the subsets of $n$ items: a call that has decided the first $i$ items stops if $i = n$, and otherwise calls itself once with item $i$ kept and once with it left out. Let $T(m)$ be the number of calls made by a call that has $m$ items left to decide, itself included. Prove that $T(m) = 2^{m+1} - 1$ for every $m \\ge 0$, so that the whole search makes $2^{n+1} - 1$ calls.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes the recurrence from the search: T(0) = 1, since a call with nothing left stops at once, and T(m) = 1 + 2T(m − 1) for m ≥ 1, the call itself and the calls made by its two children, each with m − 1 items left.",
            concepts: ["ds.backtracking"],
          },
          {
            criterion: "strategy",
            guide: "Uses induction on m, with base case m = 0 checked against the formula.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide: "Carries out the step: 1 + 2(2^m − 1) = 2^{m+1} − 1.",
            concepts: ["ds.backtracking"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes for every m, and so 2^{n+1} − 1 calls for the whole search, which starts with n items left.",
            concepts: ["dm.induction"],
          },
        ],
        solution: [
          "A call with no items left makes no further calls, so $T(0) = 1$. A call with $m \\ge 1$ items left makes two calls, each with $m - 1$ items left, so $T(m) = 1 + 2T(m - 1)$.",
          "Base case: $2^{0+1} - 1 = 1 = T(0)$.",
          "Step: suppose $T(m - 1) = 2^m - 1$ for some $m \\ge 1$. Then $T(m) = 1 + 2(2^m - 1) = 2^{m+1} - 1$.",
          "By induction $T(m) = 2^{m+1} - 1$ for every $m \\ge 0$. The search starts with $n$ items left, so it makes $T(n) = 2^{n+1} - 1$ calls. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "T(0) = 1 and T(m) = 1 + 2T(m − 1), since each call with items left makes two calls with one fewer.",
              "Base: 2^1 − 1 = 1.",
              "If T(m − 1) = 2^m − 1, then T(m) = 1 + 2^{m+1} − 2 = 2^{m+1} − 1.",
              "So by induction T(m) = 2^{m+1} − 1, and the search makes 2^{n+1} − 1 calls.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "counts levels instead",
            answer: [
              "At depth k there are 2^k calls, for k = 0 to m, since each call makes two.",
              "So T(m) = 1 + 2 + … + 2^m = 2^{m+1} − 1.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 1, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "wrong recurrence",
            answer: [
              "T(0) = 1 and T(m) = 2T(m − 1).",
              "So T(m) = 2^m, and with the first call T(m) = 2^{m+1} − 1.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "checks small cases",
            answer: ["T(0) = 1, T(1) = 3, T(2) = 7, T(3) = 15, which are 2^{m+1} − 1.", "So the formula holds."].join(
              "\n",
            ),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "How many calls does a call with m items left make directly?",
          "Write T(m) in terms of T(m − 1).",
          "Prove the formula by induction on m.",
        ],
      },
    ),
  }),

  // Pruning.
  written({
    id: "pn-sum-out",
    concept: "ds.pruning",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 90,
    slot: "pn-cut",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `nums = [8, 6, 7, 5, 3, 10, 9]
found = []


def search(i, total, chosen):
    if total == 15:
        found.append(chosen)
        return
    if i == len(nums) or total > 15:
        return
    search(i + 1, total + nums[i], chosen + [nums[i]])
    search(i + 1, total, chosen)


search(0, 0, [])
print(len(found), found[0])
`,
    },
    key: { kind: "output", expected: "4 [8, 7]" },
    wrong: ["4 [5, 10]", "3 [8, 7]", "4 [6, 9]"],
    explanation:
      "The subsets totalling 15 are 8 and 7, 6 and 9, 7, 5 and 3, and 5 and 10: four. The search keeps items before leaving them out, so the first it finds starts with 8, the first item: [8, 7].",
    hints: ["Which subsets total 15?", "The keep branch is explored first."],
  }),
  written({
    id: "pn-brute-out",
    concept: "ds.pruning",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 75,
    slot: "pn-cut",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import product

boards = good = 0
for queens in product(range(4), repeat=4):
    boards += 1
    if all(queens[a] != queens[b] and abs(queens[a] - queens[b]) != b - a
           for a in range(4) for b in range(a + 1, 4)):
        good += 1
print(good, boards)
`,
    },
    key: { kind: "output", expected: "2 256" },
    wrong: ["2 24", "1 256", "2 16"],
    explanation:
      "Without pruning every one of the 4 ** 4 = 256 ways to choose a column for each row is filled in and checked, to find the 2 solutions. Checking as each queen goes on tries 26 squares before finding the first.",
    hints: ["How many tuples does product(range(4), repeat=4) make?", "How many 4 by 4 queen boards are safe?"],
  }),
  written({
    id: "pn-bound",
    concept: "ds.pruning",
    mode: "fluency",
    difficulty: 0.8,
    seconds: 75,
    slot: "pn-cut",
    prompt:
      "In branch and bound for a knapsack, a branch holds value 20 with 7 kg of room left. The items still to decide are 4 kg worth 40, 6 kg worth 30 and 5 kg worth 10. Filling the room greedily by value per kilogram, with fractions allowed, what upper bound does the branch get?",
    question: { kind: "number" },
    key: { kind: "number", value: 75 },
    wrong: ["60", "100", "70"],
    explanation:
      "Value per kilogram is 10, 5 and 2. The 4 kg item fits whole, adding 40; the 3 kg left take half of the 6 kg item, adding 15. So the bound is 20 + 40 + 15 = 75.",
    hints: ["Take the items in order of value per kilogram.", "The last item may be taken in part."],
  }),
  written({
    id: "pn-order-out",
    concept: "ds.pruning",
    mode: "fluency",
    difficulty: 1,
    seconds: 90,
    slot: "pn-cut",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def calls(nums, target):
    count = 0

    def search(i, total):
        nonlocal count
        count += 1
        if total >= target or i == len(nums):
            return
        search(i + 1, total + nums[i])
        search(i + 1, total)

    search(0, 0)
    return count


print(calls([1, 2, 9], 9), calls([9, 2, 1], 9))
`,
    },
    key: { kind: "output", expected: "15 9" },
    wrong: ["13 11", "9 15", "15 15"],
    explanation:
      "Small items first, no total reaches 9 before the last item is decided, so nothing is cut: all 1 + 2 + 4 + 8 = 15 calls. Largest first, keeping 9 reaches the target at once, and the 6 calls below it are never made: 9.",
    hints: ["Without any cut the tree has 15 calls.", "Which order reaches the target soonest?"],
  }),
  written({
    id: "pn-columns",
    concept: "ds.pruning",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pn-cut",
    prompt:
      "A search for 8 queens puts one in each row and prunes only a column already used, ignoring diagonals. How many full boards does it reach?",
    question: { kind: "number" },
    key: { kind: "number", value: 40320 },
    wrong: ["16777216", "92", "64"],
    explanation:
      "Each row takes a column not yet used: 8 × 7 × … × 1 = 40,320 boards, against 8 ** 8 = 16,777,216 with no pruning. Checking diagonals too leaves 92 solutions.",
    hints: ["Row 0 has 8 columns to choose from; how many has row 1?", "Each board is an ordering of the 8 columns."],
    check: "__import__('math').factorial(8)",
  }),
  written({
    id: "pn-sum-count",
    concept: "ds.pruning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 180,
    slot: "pn-cut",
    prompt: "How many subsets of the numbers 1 to 10 total exactly 15?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "Search with the numbers in order, cutting a branch once its total passes 15. By size there are 3 pairs (5 + 10, 6 + 9, 7 + 8), 10 sets of three, 6 of four and 1 of five (1 + 2 + 3 + 4 + 5): 20 subsets.",
    hints: ["Organise by the largest number in the subset.", "Cut any branch whose total passes 15."],
    check: "sum(1 for k in range(11) for c in __import__('itertools').combinations(range(1, 11), k) if sum(c) == 15)",
  }),
  written({
    id: "pn-bound-cut",
    concept: "ds.pruning",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "pn-cut",
    prompt:
      "Branch and bound for a knapsack has found a load worth 64. A branch holds value 30 with 5 kg of room left, and the items still to decide are 2 kg worth 14, 3 kg worth 15 and 4 kg worth 16. What is the branch's bound from a greedy fill with fractions allowed?",
    question: { kind: "number" },
    key: { kind: "number", value: 59 },
    explanation:
      "Value per kilogram is 7, 5 and 4. The 2 kg and 3 kg items fill the 5 kg exactly: 30 + 14 + 15 = 59. That cannot beat 64, so the branch is cut.",
    hints: ["Order the items by value per kilogram.", "Fill the 5 kg, taking part of an item only if it is the last."],
    check: "30 + 14 + 15",
  }),
  written({
    id: "pn-write-queens",
    concept: "ds.pruning",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "pn-cut",
    prompt:
      "Define `count_queens(n)` that returns the number of ways to place `n` queens on an `n` by `n` board with no two attacking each other. Place one queen per row and prune every square a queen already placed attacks; keep the columns and both kinds of diagonal in use in sets, so each check takes constant time. It must count the 352 solutions for `n = 9` in a few seconds. Then print `count_queens(6)` and `count_queens(8)` on one line.",
    question: {
      kind: "code",
      fileName: "queens.py",
      starterCode: `from itertools import permutations


def count_queens(n):
    return sum(
        all(abs(p[a] - p[b]) != b - a for a in range(n) for b in range(a + 1, n))
        for p in permutations(range(n))
    )
`,
      tests: `import time


def test_small_boards():
    expect_equal([count_queens(n) for n in range(1, 7)], [1, 0, 0, 2, 10, 4])


def test_nine_is_quick():
    start = time.perf_counter()
    expect_equal(count_queens(9), 352)
    expect_equal(time.perf_counter() - start < 4.0, True, "took too long: prune as each queen goes on")


def test_program():
    expect_equal(output(), "4 92\\n")
`,
    },
    solution: `def count_queens(n):
    cols, downs, ups = set(), set(), set()

    def fill(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or r - c in downs or r + c in ups:
                continue
            cols.add(c)
            downs.add(r - c)
            ups.add(r + c)
            total += fill(r + 1)
            cols.remove(c)
            downs.remove(r - c)
            ups.remove(r + c)
        return total

    return fill(0)


print(count_queens(6), count_queens(8))
`,
    hints: [
      "The starter code checks every ordering of the columns in full, which is too slow for 9.",
      "Squares on one diagonal share row − column; on the other, row + column.",
      "Add a queen's column and diagonals before going down a row, and remove them after.",
    ],
  }),
  written({
    id: "pn-write-sums",
    concept: "ds.pruning",
    mode: "reasoning",
    difficulty: 1.3,
    slot: "pn-cut",
    prompt:
      "Define `subsets_totalling(nums, target)` that returns every subset of the list `nums` of positive whole numbers whose total is `target`, each as a list in the order the numbers come in `nums`, the subsets in the order a search that keeps each number before leaving it out finds them. Cut a branch as soon as its total passes `target`. Then print `subsets_totalling([8, 6, 7, 5, 3, 10, 9], 15)`.",
    question: {
      kind: "code",
      fileName: "sums.py",
      starterCode: `def subsets_totalling(nums, target):
    return []
`,
      tests: `import time


def test_examples():
    expect_equal(subsets_totalling([], 0), [[]])
    expect_equal(subsets_totalling([1, 2, 3], 3), [[1, 2], [3]])
    expect_equal(subsets_totalling([5, 5], 5), [[5], [5]])
    expect_equal(subsets_totalling([4, 6], 3), [])


def test_cutting_makes_it_quick():
    nums = [100 + k for k in range(40)] + [1, 2]
    start = time.perf_counter()
    expect_equal(subsets_totalling(nums, 3), [[1, 2]])
    expect_equal(time.perf_counter() - start < 2.0, True, "took too long: cut a branch once its total passes the target")


def test_program():
    expect_equal(output(), "[[8, 7], [6, 9], [7, 5, 3], [5, 10]]\\n")
`,
    },
    solution: `def subsets_totalling(nums, target):
    answers = []

    def go(k, so_far, picked):
        if so_far > target:
            return
        if k == len(nums):
            if so_far == target:
                answers.append(list(picked))
            return
        picked.append(nums[k])
        go(k + 1, so_far + nums[k], picked)
        picked.pop()
        go(k + 1, so_far, picked)

    go(0, 0, [])
    return answers


print(subsets_totalling([8, 6, 7, 5, 3, 10, 9], 15))
`,
    hints: [
      "Decide each number in turn: keep it, then leave it out.",
      "Since every number is positive, a total past the target can only grow.",
      "Record a subset only when every number has been decided, so that [5] from [5, 5] is found twice.",
    ],
  }),
];
