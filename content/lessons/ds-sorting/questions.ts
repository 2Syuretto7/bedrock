import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const MERGE = `def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]
`;

/** Numbers that count every comparison made between them, so a test can hold a merge to its comparisons. */
const COUNTED = `class Counted:
    made = 0

    def __init__(self, v):
        self.v = v

    def _seen(self, other):
        Counted.made += 1
        return other.v if isinstance(other, Counted) else other

    def __lt__(self, other):
        return self.v < self._seen(other)

    def __le__(self, other):
        return self.v <= self._seen(other)

    def __gt__(self, other):
        return self.v > self._seen(other)

    def __ge__(self, other):
        return self.v >= self._seen(other)

    def __eq__(self, other):
        return isinstance(other, Counted) and self.v == other.v

    def __repr__(self):
        return f"Counted({self.v})"
`;

/** The questions written for Sorting, each served as written. */
export const questions = [
  // Simple sorts.
  written({
    id: "qs-insertion-passes",
    concept: "ds.quadratic-sorts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "qs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [6, 3, 8, 2, 5]
for i in range(1, 3):
    j = i
    while j > 0 and xs[j - 1] > xs[j]:
        xs[j - 1], xs[j] = xs[j], xs[j - 1]
        j -= 1
print(xs)
`,
    },
    key: { kind: "output", expected: "[3, 6, 8, 2, 5]" },
    wrong: ["[2, 3, 6, 8, 5]", "[3, 6, 2, 8, 5]", "[2, 3, 5, 6, 8]"],
    explanation:
      "Only two passes run, for i = 1 and i = 2. The 3 moves left past the 6, then the 8 is larger than the 6 before it and stays. The 2 and the 5 are not reached.",
    hints: ["Which values does i take?", "Each pass inserts one item into the sorted front."],
  }),
  written({
    id: "qs-selection-passes",
    concept: "ds.quadratic-sorts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "qs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [6, 3, 8, 2, 5]
for i in range(2):
    smallest = i
    for j in range(i + 1, len(xs)):
        if xs[j] < xs[smallest]:
            smallest = j
    xs[i], xs[smallest] = xs[smallest], xs[i]
print(xs)
`,
    },
    key: { kind: "output", expected: "[2, 3, 8, 6, 5]" },
    wrong: ["[2, 3, 5, 6, 8]", "[2, 6, 8, 3, 5]", "[3, 6, 8, 2, 5]"],
    explanation:
      "Pass 0 finds the smallest, 2 at position 3, and swaps it with the 6: [2, 3, 8, 6, 5]. Pass 1 finds the smallest of the rest is the 3, already at position 1, so nothing moves.",
    hints: ["Only two passes run.", "A swap exchanges the two items: the 6 goes to where the 2 was."],
  }),
  written({
    id: "qs-sorted-input",
    concept: "ds.quadratic-sorts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "qs-cost",
    prompt:
      "Insertion sort, as in the lesson, is run on a list of 50 items that is already sorted. How many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 49 },
    wrong: ["1225", "50", "2500"],
    explanation:
      "Each of the 49 items after the first is compared once with the item before it, which is smaller, and stays put: 49 comparisons. A sorted list is insertion sort's best case.",
    hints: [
      "How many items does insertion sort insert?",
      "How many comparisons does each need when the item before it is smaller?",
    ],
    check: "len(range(1, 50))",
  }),
  written({
    id: "qs-selection-count",
    concept: "ds.quadratic-sorts",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "qs-cost",
    prompt: "How many comparisons does selection sort make on a list of 20 items?",
    question: { kind: "number" },
    key: { kind: "number", value: 190 },
    wrong: ["400", "200", "19"],
    explanation:
      "Pass i compares the 19 − i items after position i, whatever they hold: 19 + 18 + ⋯ + 1 = 20 × 19 / 2 = 190.",
    hints: ["How many items does the first pass look through? The last?", "Add an arithmetic series."],
    check: "sum(range(20))",
  }),
  written({
    id: "qs-inversions",
    concept: "ds.quadratic-sorts",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "qs-cost",
    prompt: "How many inversions, pairs of positions whose items are out of order, does the list $[3, 1, 4, 2]$ have?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "4", "6"],
    explanation:
      "The pairs out of order are 3 before 1, 3 before 2 and 4 before 2: three inversions. The other three pairs are in order.",
    hints: ["Check every pair of positions, earlier against later.", "A list of 4 items has 6 pairs."],
    check: "(lambda xs: sum(1 for i in range(len(xs)) for j in range(i + 1, len(xs)) if xs[i] > xs[j]))([3, 1, 4, 2])",
  }),
  written({
    id: "qs-swaps",
    concept: "ds.quadratic-sorts",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "qs-cost",
    prompt: "How many swaps does insertion sort, as in the lesson, make in sorting $[5, 1, 4, 2, 3]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "Insertion sort makes one swap for each inversion. The 5 is out of order with the four items after it, and the 4 with the 2 and the 3: 4 + 2 = 6 inversions, so 6 swaps.",
    hints: ["Each swap fixes exactly one pair that is out of order.", "Count the pairs out of order."],
    check:
      "(lambda xs: sum(1 for i in range(len(xs)) for j in range(i + 1, len(xs)) if xs[i] > xs[j]))([5, 1, 4, 2, 3])",
  }),
  written({
    id: "qs-comparisons",
    concept: "ds.quadratic-sorts",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "qs-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [4, 1, 3, 2]
comparisons = 0
for i in range(1, len(xs)):
    j = i
    while j > 0:
        comparisons += 1
        if xs[j - 1] > xs[j]:
            xs[j - 1], xs[j] = xs[j], xs[j - 1]
            j -= 1
        else:
            break
print(comparisons)
`,
    },
    key: { kind: "output", expected: "6" },
    explanation:
      "Inserting the 1 takes 1 comparison and it reaches the front. Inserting the 3 takes 2: it passes the 4, then stops at the 1. Inserting the 2 takes 3: it passes the 4 and the 3, then stops at the 1. 1 + 2 + 3 = 6.",
    hints: ["Write the list after each pass.", "A comparison that stops the item counts too."],
  }),
  written({
    id: "qs-stable-output",
    concept: "ds.quadratic-sorts",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "qs-stable",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `records = [("Dev", 2), ("Cara", 3), ("Eli", 1), ("Asha", 3), ("Ben", 1)]
by_name = sorted(records)
by_score = sorted(by_name, key=lambda r: r[1], reverse=True)
print(" ".join(name for name, score in by_score))
`,
    },
    key: { kind: "output", expected: "Asha Cara Dev Ben Eli" },
    explanation:
      "The first sort puts the records in order of name. The second sorts by score, highest first, and as sorted is stable, records with the same score keep their order by name: Asha and Cara on 3, Dev on 2, Ben and Eli on 1.",
    hints: ["What order does the first sort leave the names in?", "sorted is stable, with reverse=True too."],
  }),
  written({
    id: "qs-write-swaps",
    concept: "ds.quadratic-sorts",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "qs-cost",
    prompt:
      "Define `sort_with_swaps(xs)` that sorts a copy of `xs` by insertion sort, leaving `xs` itself unchanged, and returns a tuple of the sorted copy and the number of swaps it made. Then print `sort_with_swaps([5, 1, 4, 2, 3])`.",
    question: {
      kind: "code",
      fileName: "swaps.py",
      starterCode: `def sort_with_swaps(xs):
    return (sorted(xs), 0)
`,
      tests: `def test_examples():
    expect_equal(sort_with_swaps([]), ([], 0))
    expect_equal(sort_with_swaps([1, 2, 3]), ([1, 2, 3], 0))
    expect_equal(sort_with_swaps([2, 1]), ([1, 2], 1))
    expect_equal(sort_with_swaps(list(range(100, 0, -1))), (list(range(1, 101)), 4950))


def test_leaves_the_list_alone():
    xs = [3, 1, 2]
    sort_with_swaps(xs)
    expect_equal(xs, [3, 1, 2])


def test_program():
    expect_equal(output(), "([1, 2, 3, 4, 5], 6)\\n")
`,
    },
    solution: `def sort_with_swaps(xs):
    ys = list(xs)
    swaps = 0
    for i in range(1, len(ys)):
        k = i
        while k > 0 and ys[k - 1] > ys[k]:
            ys[k - 1], ys[k] = ys[k], ys[k - 1]
            swaps += 1
            k -= 1
    return (ys, swaps)


print(sort_with_swaps([5, 1, 4, 2, 3]))
`,
    hints: ["Copy the list first with list(xs).", "Count one swap every time two neighbours change places."],
  }),

  // Merge sort.
  written({
    id: "ms-merge-count",
    concept: "ds.merge-sort",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ms-merge",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a, b = [1, 4, 9], [2, 3, 10]
i = j = comparisons = 0
while i < len(a) and j < len(b):
    comparisons += 1
    if a[i] <= b[j]:
        i += 1
    else:
        j += 1
print(comparisons)
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["6", "3", "9"],
    explanation:
      "The fronts compared are 1 with 2, 4 with 2, 4 with 3, 4 with 10 and 9 with 10. Then a has run out, and the 10 follows without a comparison: 5 comparisons.",
    hints: ["Each comparison places one item.", "The loop stops as soon as either list runs out."],
  }),
  written({
    id: "ms-fewest",
    concept: "ds.merge-sort",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ms-merge",
    prompt: "Two sorted lists of 5 items each are merged. What is the fewest comparisons the merge can make?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["9", "10", "1"],
    explanation:
      "If every item of one list is smaller than every item of the other, each of its 5 items is compared once with the other list's front and placed; then it runs out and the other list follows with no more comparisons.",
    hints: ["When does a merge stop comparing?", "What if one list is entirely smaller than the other?"],
    check: "min(5, 5)",
  }),
  written({
    id: "ms-levels",
    concept: "ds.merge-sort",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ms-time",
    prompt:
      "Merge sort splits a list of 64 items in half again and again until every part holds one item. How many times is each item's part split?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["64", "32", "7"],
    explanation:
      "The parts hold 64, 32, 16, 8, 4, 2 and then 1 items: six halvings, as 2⁶ = 64. So there are six levels of merging too.",
    hints: ["Halve 64 until you reach 1.", "Which power of 2 is 64?"],
    check: "(64).bit_length() - 1",
  }),
  written({
    id: "ms-recurrence",
    concept: "ds.merge-sort",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ms-time",
    prompt: "$T(1) = 0$ and $T(n) = 2T(n/2) + n$. What is $T(16)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    wrong: ["32", "256", "80"],
    explanation:
      "T(2) = 2, T(4) = 2 × 2 + 4 = 8, T(8) = 2 × 8 + 8 = 24 and T(16) = 2 × 24 + 16 = 64, which is 16 log₂ 16 = 16 × 4.",
    hints: ["Work up from T(1): T(2), T(4), T(8).", "Or use n log₂ n."],
    check: "(lambda T: T(T, 16))(lambda T, n: 0 if n == 1 else 2 * T(T, n // 2) + n)",
  }),
  written({
    id: "ms-lower-bound",
    concept: "ds.merge-sort",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ms-time",
    prompt:
      "Five different items can arrive in any of $5! = 120$ orders. At least how many yes-or-no comparisons must a sort be prepared to make to tell all of them apart?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["5", "10", "120"],
    explanation:
      "k comparisons have 2ᵏ possible outcomes, so they can tell apart at most 2ᵏ orders. 2⁶ = 64 is fewer than 120, and 2⁷ = 128 is enough, so 7.",
    hints: ["k yes-or-no answers can come out 2ᵏ ways.", "Find the smallest power of 2 that is at least 120."],
    check: "(120 - 1).bit_length()",
  }),
  written({
    id: "ms-calls",
    concept: "ds.merge-sort",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ms-merge",
    prompt:
      "How many times is `merge_sort`, as in the lesson, called in sorting a list of 10 items, the first call included?",
    question: { kind: "number" },
    key: { kind: "number", value: 19 },
    explanation:
      "Every call either holds one item, and stops, or splits into two calls. The 10 calls on single items end the tree, and every split joins two parts into one, which takes 9 more calls: 19. For n items there are always 2n − 1 calls.",
    hints: ["How many calls are on a single item?", "Each call that splits has exactly two calls below it."],
    check: "(lambda f: f(f, 10))(lambda f, n: 1 if n <= 1 else 1 + f(f, n // 2) + f(f, n - n // 2))",
  }),
  written({
    id: "ms-trace",
    concept: "ds.merge-sort",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ms-merge",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${MERGE}

def merge_sort(xs):
    if len(xs) <= 1:
        return xs
    mid = len(xs) // 2
    result = merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))
    print(result)
    return result


merge_sort([5, 2, 4, 1, 3])
`,
    },
    key: { kind: "output", expected: "[2, 5]\n[1, 3]\n[1, 3, 4]\n[1, 2, 3, 4, 5]" },
    explanation:
      "The list splits into [5, 2] and [4, 1, 3]. The left half is sorted first, printing [2, 5]. The right half splits into [4] and [1, 3]; sorting [1, 3] prints it, then merging gives [1, 3, 4]. The last merge prints the whole list.",
    hints: ["The left half is sorted completely before the right half starts.", "Lists of one item print nothing."],
  }),
  written({
    id: "ms-doubling",
    concept: "ds.merge-sort",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ms-time",
    prompt:
      "Merge sort takes 1 second to sort $2^{20}$ items. Taking its time as proportional to $n \\log_2 n$, how many seconds does it take for $2^{21}$ items?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.1 },
    explanation:
      "n doubles and log₂ n goes from 20 to 21, so n log₂ n grows by 2 × 21/20 = 2.1: a little more than double, as n log n always is.",
    hints: ["Work out n log₂ n for both sizes.", "Divide one by the other."],
    check: "(2 ** 21 * 21) / (2 ** 20 * 20)",
  }),
  written({
    id: "ms-write-merge",
    concept: "ds.merge-sort",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ms-merge",
    prompt:
      "Define `merge(a, b)` that returns a new sorted list of the items of the sorted lists `a` and `b`, in one pass that compares only their front items, so it makes at most `len(a) + len(b) - 1` comparisons. Take from `a` when the fronts are equal. Then print `merge([1, 4, 4, 9], [2, 4, 10])`.",
    question: {
      kind: "code",
      fileName: "merge.py",
      starterCode: `def merge(a, b):
    return a + b
`,
      tests: `${COUNTED}

def test_examples():
    expect_equal(merge([], []), [])
    expect_equal(merge([1, 3], []), [1, 3])
    expect_equal(merge([], [2]), [2])
    expect_equal(merge([1, 5, 6], [2, 3, 7, 8]), [1, 2, 3, 5, 6, 7, 8])


def test_takes_from_a_on_a_tie():
    a = [Counted(1), Counted(2)]
    b = [Counted(1), Counted(2)]
    out = merge(a, b)
    expect_equal([out[0] is a[0], out[1] is b[0], out[2] is a[1], out[3] is b[1]], [True, True, True, True])


def test_few_comparisons():
    a = [Counted(x) for x in range(0, 2000, 2)]
    b = [Counted(x) for x in range(1, 2000, 2)]
    Counted.made = 0
    out = merge(a, b)
    expect_equal([c.v for c in out], list(range(2000)))
    expect_equal(Counted.made <= 1999, True, f"made {Counted.made} comparisons")


def test_program():
    expect_equal(output(), "[1, 2, 4, 4, 4, 9, 10]\\n")
`,
    },
    solution: `def merge(a, b):
    merged = []
    p = q = 0
    while p < len(a) and q < len(b):
        if a[p] <= b[q]:
            merged.append(a[p])
            p += 1
        else:
            merged.append(b[q])
            q += 1
    merged.extend(a[p:])
    merged.extend(b[q:])
    return merged


print(merge([1, 4, 4, 9], [2, 4, 10]))
`,
    hints: [
      "Keep a position in each list, and compare the two items there.",
      "When one list runs out, the rest of the other is already in order.",
    ],
  }),
  written({
    id: "ms-prove",
    concept: "ds.merge-sort",
    mode: "reasoning",
    difficulty: 1,
    slot: "ms-prove",
    ...proof(
      "$T(1) = 0$ and $T(n) = 2T(n/2) + n$ for every power of two $n \\ge 2$. Prove by induction on $k$ that $T(2^k) = k \\cdot 2^k$ for every whole number $k \\ge 0$, so that $T(n) = n \\log_2 n$ when $n$ is a power of two.",
      {
        rubric: [
          {
            criterion: "claim",
            guide: "States the statement proved for each k precisely: P(k) is T(2ᵏ) = k · 2ᵏ.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "strategy",
            guide:
              "Proves P(0) from T(1) = 0, then shows P(k) implies P(k + 1) for every k ≥ 0, and concludes by induction.",
            concepts: ["dm.induction"],
          },
          {
            criterion: "justified",
            guide:
              "In the step, uses the recurrence at n = 2^(k+1), where n/2 = 2ᵏ, and the hypothesis, and gets 2 · k · 2ᵏ + 2^(k+1) = (k + 1) · 2^(k+1) with each equality right.",
            concepts: ["ds.merge-sort"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes P(k) for every k ≥ 0 and turns it back into T(n) = n log₂ n, since k = log₂ n.",
          },
        ],
        solution: [
          "Let $P(k)$ be the statement $T(2^k) = k \\cdot 2^k$.",
          "Base case: $T(2^0) = T(1) = 0 = 0 \\cdot 2^0$, so $P(0)$ holds.",
          "Step: suppose $P(k)$ for some $k \\ge 0$. Then $n = 2^{k+1}$ is a power of two at least 2, and $n/2 = 2^k$.",
          "By the recurrence and $P(k)$, $T(2^{k+1}) = 2T(2^k) + 2^{k+1} = 2 \\cdot k \\cdot 2^k + 2^{k+1}$.",
          "That is $k \\cdot 2^{k+1} + 2^{k+1} = (k + 1) \\cdot 2^{k+1}$, which is $P(k + 1)$.",
          "By induction $P(k)$ holds for every $k \\ge 0$. For $n = 2^k$, $k = \\log_2 n$, so $T(n) = n \\log_2 n$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Claim P(k): T(2ᵏ) = k·2ᵏ.",
              "k = 0: T(1) = 0 = 0·1, true.",
              "Assume P(k). Then T(2^(k+1)) = 2T(2ᵏ) + 2^(k+1) = 2·k·2ᵏ + 2^(k+1) = k·2^(k+1) + 2^(k+1) = (k+1)·2^(k+1), which is P(k+1).",
              "So P(k) holds for all k ≥ 0 by induction, and with n = 2ᵏ, T(n) = n log₂ n.",
            ].join("\n"),
            scores: { claim: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "statement left loose",
            answer: [
              "We show T(n) = n log₂ n by induction.",
              "For n = 1, T(1) = 0 = 1 · log₂ 1.",
              "If it holds for 2ᵏ, then T(2^(k+1)) = 2 · 2ᵏ · k + 2^(k+1) = 2^(k+1)(k + 1), which is n log₂ n for n = 2^(k+1).",
              "So by induction it holds for every power of 2.",
            ].join("\n"),
            scores: { claim: 1, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "no base case",
            answer: [
              "P(k): T(2ᵏ) = k·2ᵏ.",
              "Suppose P(k). Then T(2^(k+1)) = 2T(2ᵏ) + 2^(k+1) = 2k·2ᵏ + 2^(k+1) = (k+1)2^(k+1).",
              "So P(k) implies P(k+1), and P(k) is true for every k.",
            ].join("\n"),
            scores: { claim: 2, strategy: 0, justified: 2, conclusion: 1 },
            failsAt: 3,
            failure: "missing-case",
          },
          {
            label: "logarithm slip",
            answer: [
              "P(k): T(2ᵏ) = k·2ᵏ. P(0) holds since T(1) = 0.",
              "Assume it for n/2. Then T(n) = 2 · (n/2) log₂(n/2) + n = n · (log₂ n)/2 + n.",
              "That is n log₂ n, so the claim holds for n, and by induction for every k.",
            ].join("\n"),
            scores: { claim: 2, strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "a few values",
            answer: [
              "T(2) = 2, T(4) = 8, T(8) = 24 and T(16) = 64.",
              "These are 2·1, 4·2, 8·3 and 16·4, so T(2ᵏ) = k·2ᵏ.",
            ].join("\n"),
            scores: { claim: 1, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write the statement for one k, then prove it for k = 0.",
          "For the step, put n = 2^(k+1) into the recurrence, so that n/2 is 2ᵏ.",
        ],
      },
    ),
  }),
];
