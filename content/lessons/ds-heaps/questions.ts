import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Heaps and priority queues, each served as written. */
export const questions = [
  // Heaps.
  written({
    id: "hp-parent",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "hp-shape",
    prompt: "In a heap kept in a list, which position is the parent of position 9?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "3", "19"],
    explanation:
      "The parent of position i is (i − 1) // 2, and (9 − 1) // 2 = 4. Check: the children of 4 are 9 and 10.",
    hints: ["Use (i − 1) // 2.", "Check by working out the children of your answer."],
    check: "(9 - 1) // 2",
  }),
  written({
    id: "hp-push",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "hp-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = []
for v in [6, 4, 9, 2]:
    heapq.heappush(h, v)
print(h)
`,
    },
    key: { kind: "output", expected: "[2, 4, 9, 6]" },
    wrong: ["[2, 4, 6, 9]", "[6, 4, 9, 2]", "[2, 6, 9, 4]"],
    explanation:
      "The 4 swaps up past the 6, giving [4, 6]. The 9 stays below the 4. The 2 goes in at position 3, swaps with its parent the 6 at position 1, then with the 4 at the root: [2, 4, 9, 6].",
    hints: ["Each push adds at the end and swaps up past larger parents.", "The parent of position 3 is position 1."],
  }),
  written({
    id: "hp-pop",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "hp-ops",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = [1, 3, 2, 7, 4]
smallest = heapq.heappop(h)
print(smallest, h)
`,
    },
    key: { kind: "output", expected: "1 [2, 3, 4, 7]" },
    wrong: ["1 [3, 2, 7, 4]", "1 [4, 3, 2, 7]", "1 [2, 3, 7, 4]"],
    explanation:
      "The root, 1, is taken and the last item, 4, moves to the root: [4, 3, 2, 7]. Its smaller child is the 2, so they swap, giving [2, 3, 4, 7]. The 4 now has no children.",
    hints: ["Which item moves into the root's place?", "Swap it with its smaller child while it is larger."],
  }),
  written({
    id: "hp-height",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "hp-shape",
    prompt: "A heap holds 100 items. At most how many swaps can pushing one more item make?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["7", "50", "100"],
    explanation:
      "The new item goes in at position 100, on the level where positions run from 63 to 126, six levels below the root. Each swap moves it up one level, so at most 6 swaps: the whole of ⌊log₂ 101⌋.",
    hints: ["How many levels does a heap of 101 items have?", "Each swap moves the item up one level."],
    check: "(101).bit_length() - 1",
  }),
  written({
    id: "hp-is-heap",
    concept: "ds.heaps",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "hp-shape",
    prompt:
      "How many of these lists are heaps? $[1, 3, 2, 7, 4]$, $[1, 2, 3, 4, 5]$, $[2, 1, 3]$, $[1, 4, 2, 3]$ and $[5]$.",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "1"],
    explanation:
      "[1, 3, 2, 7, 4] is a heap. A sorted list is always one, since every parent comes before its children. [5] has no children to break the rule. [2, 1, 3] has the 2 above the 1, and in [1, 4, 2, 3] the 4 is above the 3 at position 3. So 3.",
    hints: ["Check each item against its parent at (i − 1) // 2.", "Is a sorted list a heap?"],
    check:
      "sum(all(h[(i - 1) // 2] <= h[i] for i in range(1, len(h))) for h in [[1, 3, 2, 7, 4], [1, 2, 3, 4, 5], [2, 1, 3], [1, 4, 2, 3], [5]])",
  }),
  written({
    id: "hp-priority",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "hp-heapq",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

jobs = [(2, "write"), (1, "plan"), (3, "test"), (1, "eat")]
heapq.heapify(jobs)
order = []
while jobs:
    order.append(heapq.heappop(jobs)[1])
print(order)
`,
    },
    key: { kind: "output", expected: "['eat', 'plan', 'write', 'test']" },
    explanation:
      "The tuples pop smallest first, compared by priority and then, for the two with priority 1, by name: eat comes before plan. Then write with 2 and test with 3.",
    hints: ["Tuples compare by their first items, then by their second.", "Which two jobs share a priority?"],
  }),
  written({
    id: "hp-max",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "hp-heapq",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

h = []
for v in [4, 9, 1, 7]:
    heapq.heappush(h, -v)
print(-heapq.heappop(h), -h[0])
`,
    },
    key: { kind: "output", expected: "9 7" },
    explanation:
      "The heap holds −4, −9, −1 and −7, and its smallest is −9, so the pop gives 9 back once negated. The smallest left is −7, at the root, which prints as 7: negating makes a min-heap pop the largest first.",
    hints: ["What is the smallest of the negatives?", "After the pop, h[0] is the smallest left."],
  }),
  written({
    id: "hp-build",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "hp-ops",
    prompt:
      "Fifteen items are pushed one at a time into an empty heap. At most how many swaps can the fifteen pushes make in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    explanation:
      "The kth push puts its item at position k − 1, which is ⌊log₂ k⌋ levels below the root, and it can swap up at most that far. The first push makes none, the next two at most 1 each, the next four 2 and the last eight 3: 0 + 2 + 8 + 24 = 34.",
    hints: [
      "How far below the root is the item each push adds?",
      "Group the pushes by the level their item goes in at.",
    ],
    check: "sum(k.bit_length() - 1 for k in range(1, 16))",
  }),
  written({
    id: "hp-third",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "hp-heapq",
    prompt: "In a heap of 15 different numbers, in how many positions could the third smallest be?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Every item above the third smallest, on its path to the root, is smaller than it, and only two numbers are. So it is at most two levels down: positions 1 to 6, not the root, which holds the smallest. Each of the six can happen, so 6.",
    hints: [
      "Every item above a number in a heap is smaller than it.",
      "How many levels down can a number with only two smaller numbers be?",
    ],
    check: "len(range(1, 7))",
  }),
  written({
    id: "hp-write-ternary",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    slot: "hp-ops",
    prompt:
      "In a heap where each item has up to three children, the children of position `i` are `3 * i + 1`, `3 * i + 2` and `3 * i + 3`, and its parent is `(i - 1) // 3`. Define `push(h, v)` and `pop(h)` for such a heap kept in the list `h`, working as in the lesson: a push swaps the new item up while its parent is larger, and a pop takes the root, moves the last item into its place and swaps it down with its smallest child while that child is smaller. Then push 7, 3, 9, 1 and 5 into an empty list `h`, print `h`, and print `pop(h)` and `h` on one line.",
    question: {
      kind: "code",
      fileName: "ternary.py",
      starterCode: `def push(h, v):
    h.append(v)


def pop(h):
    return h.pop(0)
`,
      tests: `import random


def test_pushes():
    h = []
    for v in [5, 3, 8, 1, 9, 2, 7]:
        push(h, v)
    expect_equal(h, [1, 2, 8, 3, 9, 5, 7])


def test_pops():
    h = [1, 2, 8, 3, 9, 5, 7]
    expect_equal(pop(h), 1)
    expect_equal(h, [2, 5, 8, 3, 9, 7])
    expect_equal(pop(h), 2)
    expect_equal(h, [3, 5, 8, 7, 9])


def test_last_item():
    h = [4]
    expect_equal(pop(h), 4)
    expect_equal(h, [])


def test_sorts():
    xs = random.Random(7).sample(range(100_000), 3000)
    h = []
    for x in xs:
        push(h, x)
    expect_equal(all(h[(i - 1) // 3] <= h[i] for i in range(1, len(h))), True, "not a heap after the pushes")
    expect_equal([pop(h) for _ in xs], sorted(xs))


def test_program():
    expect_equal(output(), "[1, 5, 9, 3, 7]\\n1 [3, 5, 9, 7]\\n")
`,
    },
    solution: `def push(h, v):
    h.append(v)
    i = len(h) - 1
    while i > 0 and h[(i - 1) // 3] > h[i]:
        up = (i - 1) // 3
        h[up], h[i] = h[i], h[up]
        i = up


def pop(h):
    top = h[0]
    last = h.pop()
    if h:
        h[0] = last
        i = 0
        while True:
            kids = range(3 * i + 1, min(3 * i + 4, len(h)))
            if not kids:
                break
            k = min(kids, key=lambda j: h[j])
            if h[k] >= h[i]:
                break
            h[i], h[k] = h[k], h[i]
            i = k
    return top


h = []
for v in [7, 3, 9, 1, 5]:
    push(h, v)
print(h)
print(pop(h), h)
`,
    hints: [
      "Write push first: append, then swap with the parent at (i - 1) // 3 while it is larger.",
      "In pop, take care when the heap has one item: popping the last item empties it.",
    ],
  }),
  // Priority queues at work.
  written({
    id: "tk-nsmallest-out",
    concept: "ds.top-k",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "topk-smallest",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

print(heapq.nsmallest(3, [8, 3, 9, 1, 7, 3, 5]))
`,
    },
    key: { kind: "output", expected: "[1, 3, 3]" },
    wrong: ["[1, 3, 5]", "[8, 3, 9]", "[3, 1, 3]"],
    explanation: "nsmallest returns the three smallest values, smallest first, and both 3s count: [1, 3, 3].",
    hints: ["Equal values each count.", "The result comes back in order, smallest first."],
  }),
  written({
    id: "tk-kept-root",
    concept: "ds.top-k",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "topk-smallest",
    prompt:
      "The lesson's `smallest(3, stream)` reads the stream 5, 9, 2, 8, 6, 1, 7. When the stream ends, which value does the root of its heap stand for, negated back?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["1", "9", "2"],
    explanation:
      "The heap keeps the three smallest so far with the largest of them at the root. The three smallest of the whole stream are 1, 2 and 5, so the root stands for 5: the third smallest.",
    hints: ["Which three values are kept at the end?", "The root is the largest of those kept."],
    check: "sorted([5, 9, 2, 8, 6, 1, 7])[2]",
  }),
  written({
    id: "tk-merge-size",
    concept: "ds.top-k",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "topk-merge",
    prompt:
      "Four sorted lists of 250 numbers each are merged with a heap, as in the lesson. At most how many items does the heap hold at once?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1000", "250", "8"],
    explanation:
      "The heap holds the next item of each list, and each pop is replaced by at most one item from the same list, so it never holds more than 4.",
    hints: ["What goes into the heap at the start?", "Each pop is followed by at most one push."],
    check: "4",
  }),
  written({
    id: "tk-merge-out",
    concept: "ds.top-k",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "topk-merge",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

print(list(heapq.merge([1, 4, 9], [2, 3, 10], [5])))
`,
    },
    key: { kind: "output", expected: "[1, 2, 3, 4, 5, 9, 10]" },
    wrong: ["[1, 4, 9, 2, 3, 10, 5]", "[1, 2, 5, 3, 4, 9, 10]", "[[1, 2, 5], [4, 3], [9, 10]]"],
    explanation:
      "heapq.merge takes sorted lists and gives back all their items in one sorted run, taking the smallest of the lists' next items each time.",
    hints: ["Each list is already sorted.", "The result is one list, sorted."],
  }),
  written({
    id: "tk-heap-sort-out",
    concept: "ds.top-k",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "topk-sort",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

xs = [5, 1, 4, 2, 3]
heapq.heapify(xs)
out = [heapq.heappop(xs) for _ in range(3)]
print(out, len(xs))
`,
    },
    key: { kind: "output", expected: "[1, 2, 3] 2" },
    wrong: ["[1, 2, 3] 5", "[5, 1, 4] 2", "[1, 4, 2] 2"],
    explanation:
      "heapify rearranges the list into a heap in place, and each pop takes the smallest left: 1, 2, 3. The pops remove them from the list, so 2 items remain.",
    hints: ["Each pop takes the smallest item left.", "Does popping change the list's length?"],
  }),
  written({
    id: "tk-replace-count",
    concept: "ds.top-k",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "topk-smallest",
    prompt:
      "The lesson's `smallest(3, stream)` reads the stream 9, 7, 8, 6, 5, 4, 3, 2. How many times does `heapreplace` run?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The first three values are pushed. After that each value, 6, 5, 4, 3 and 2, is smaller than every value kept, so each replaces the largest: 5 times. A stream that falls steadily replaces every time.",
    hints: ["The first k values are pushed, not replaced.", "Is each later value smaller than the largest kept?"],
    check:
      "sum(1 for i, x in enumerate([9, 7, 8, 6, 5, 4, 3, 2]) if i >= 3 and x < sorted([9, 7, 8, 6, 5, 4, 3, 2][:i])[2])",
  }),
  written({
    id: "tk-heapify-bound",
    concept: "ds.top-k",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "topk-sort",
    prompt:
      "heapify turns a list of 1023 items, a heap of 10 full levels, into a heap by sinking each parent into place, the last first. An item with $h$ levels below it sinks at most $h$ levels, one swap each. At most how many swaps can it make in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 1013 },
    explanation:
      "The 512 leaves have nothing below them. 256 items have 1 level below, 128 have 2, and so on up to the root with 9: 256 × 1 + 128 × 2 + 64 × 3 + 32 × 4 + 16 × 5 + 8 × 6 + 4 × 7 + 2 × 8 + 1 × 9 = 1013. Fewer than one per item, where pushing the items one by one can make 8194.",
    hints: ["How many items are there on each level?", "Multiply each level's count by the levels below it, and add."],
    check: "sum(h * 2 ** (9 - h) for h in range(10))",
  }),
  written({
    id: "tk-merge-trace",
    concept: "ds.top-k",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "topk-merge",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import heapq

lists = [[3, 8], [1, 9], [2, 4]]
heap = [(xs[0], i, 0) for i, xs in enumerate(lists)]
heapq.heapify(heap)
order = []
while heap:
    value, i, j = heapq.heappop(heap)
    order.append(i)
    if j + 1 < len(lists[i]):
        heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
print(order)
`,
    },
    key: { kind: "output", expected: "[1, 2, 0, 2, 0, 1]" },
    explanation:
      "The values come out in order, 1, 2, 3, 4, 8, 9, and the program records which list each came from: 1 from list 1, 2 from list 2, 3 from list 0, 4 from list 2, 8 from list 0 and 9 from list 1.",
    hints: ["The pops come out in order of value.", "order records the list each value came from, not the value."],
  }),
  written({
    id: "tk-write-smallest",
    concept: "ds.top-k",
    mode: "reasoning",
    difficulty: 1,
    slot: "topk-smallest",
    prompt:
      "Define `k_largest(k, stream)` that returns the `k` largest values of `stream`, largest first, reading the stream once and keeping at most `k` values at any time in a heap. `stream` may be a generator, which can be read only once, and `k` is at least 1. Do not use `heapq.nlargest`, and sort nothing longer than `k`. Then print `k_largest(3, iter([4, 11, 7, 2, 11, 9]))`.",
    question: {
      kind: "code",
      fileName: "largest.py",
      starterCode: `import heapq


def k_largest(k, stream):
    return sorted(stream, reverse=True)[:k]
`,
      tests: `import builtins
import heapq
import random


def checked(k, values):
    real_sorted, real_nlargest = builtins.sorted, heapq.nlargest

    def small_sorted(xs, *args, **kwargs):
        xs = list(xs)
        assert len(xs) <= k, "sorted a list longer than k"
        return real_sorted(xs, *args, **kwargs)

    def refuse(*args, **kwargs):
        raise AssertionError("used heapq.nlargest")

    builtins.sorted, heapq.nlargest = small_sorted, refuse
    try:
        return k_largest(k, (v for v in values))
    finally:
        builtins.sorted, heapq.nlargest = real_sorted, real_nlargest


def test_small():
    expect_equal(checked(2, [5, 1, 9, 3]), [9, 5])
    expect_equal(checked(1, [4]), [4])
    expect_equal(checked(3, [2, 2, 2, 2]), [2, 2, 2])
    expect_equal(checked(4, [3, 1]), [3, 1])


def test_random_streams():
    rng = random.Random(4)
    for _ in range(30):
        values = [rng.randint(0, 100) for _ in range(rng.randint(1, 300))]
        k = rng.randint(1, 10)
        expect_equal(checked(k, values), sorted(values, reverse=True)[:k])


def test_program():
    expect_equal(output(), "[11, 11, 9]\\n")
`,
    },
    solution: `import heapq


def k_largest(k, stream):
    best = []
    for value in stream:
        if len(best) < k:
            heapq.heappush(best, value)
        elif value > best[0]:
            heapq.heapreplace(best, value)
    return sorted(best, reverse=True)


print(k_largest(3, iter([4, 11, 7, 2, 11, 9])))
`,
    hints: [
      "For the k largest, keep the smallest of those kept at the root: an ordinary heapq heap.",
      "A new value earns a place only if it beats the root.",
      "Sorting the k kept values at the end is allowed.",
    ],
  }),
  written({
    id: "hp-prove",
    concept: "ds.heaps",
    mode: "reasoning",
    difficulty: 1,
    slot: "hp-prove",
    ...proof(
      "A heap is a list $h$ of $n \\ge 1$ items with $h[\\lfloor (i - 1)/2 \\rfloor] \\le h[i]$ for every position $1 \\le i < n$. Prove that $h[0] \\le h[i]$ for every position $0 \\le i < n$, so that the root holds a smallest item.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Uses strong induction on the position i, or follows the chain of parents from i up to the root, with i = 0 as its starting point.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "justified",
            guide:
              "Shows that the parent p = ⌊(i − 1)/2⌋ of a position i ≥ 1 satisfies 0 ≤ p < i, so the hypothesis applies to p (or the chain reaches 0), and chains h[0] ≤ h[p] ≤ h[i] using the heap condition.",
            concepts: ["ds.heaps"],
          },
          {
            criterion: "cases",
            guide: "Treats i = 0 apart: it has no parent, and h[0] ≤ h[0] holds at once.",
            concepts: ["dm.strong-induction"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that h[0] ≤ h[i] for every position, so h[0] is a smallest item.",
          },
        ],
        solution: [
          "We prove $h[0] \\le h[i]$ by strong induction on the position $i$.",
          "Base case: for $i = 0$, $h[0] \\le h[0]$.",
          "Step: let $1 \\le i < n$ and suppose $h[0] \\le h[j]$ for every $j < i$. Let $p = \\lfloor (i - 1)/2 \\rfloor$, the parent of $i$.",
          "Since $i \\ge 1$, $0 \\le p \\le (i - 1)/2 < i$, so the hypothesis gives $h[0] \\le h[p]$.",
          "The heap condition at $i$ gives $h[p] \\le h[i]$, so $h[0] \\le h[p] \\le h[i]$.",
          "By strong induction $h[0] \\le h[i]$ for every position $i$, so the root holds a smallest item. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Strong induction on i. For i = 0 it says h[0] ≤ h[0], which is true.",
              "Let i ≥ 1 and assume h[0] ≤ h[j] for all j < i. The parent p = (i − 1) // 2 is at least 0 and at most (i − 1)/2, which is less than i.",
              "So h[0] ≤ h[p] by the hypothesis, and h[p] ≤ h[i] by the heap condition. Hence h[0] ≤ h[i].",
              "So h[0] ≤ h[i] for every position i.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "path to the root, loosely",
            answer: [
              "Start at position i and step to its parent, again and again. The positions get smaller, so the walk ends at 0.",
              "Each step reaches an item no larger, by the heap condition.",
              "So h[0] ≤ ⋯ ≤ h[i], and the root holds the smallest item.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a heap is sorted",
            answer: [
              "A heap keeps its items in order, smallest first.",
              "So h[0] is the smallest, and h[0] ≤ h[i] for every i.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, cases: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "steps to the wrong position",
            answer: [
              "By induction on i.",
              "For i = 0, h[0] ≤ h[0].",
              "Suppose h[0] ≤ h[i]. The children of i are 2i + 1 and 2i + 2, and the heap condition gives h[i] ≤ h[2i + 1], so h[0] ≤ h[2i + 1].",
              "So the claim holds for i + 1, and by induction for every i.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, cases: 2, conclusion: 1 },
            failsAt: 4,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Compare h[i] with its parent, and the parent with the root.",
          "The parent of a position i ≥ 1 is a smaller position, so strong induction applies.",
        ],
      },
    ),
  }),
];
