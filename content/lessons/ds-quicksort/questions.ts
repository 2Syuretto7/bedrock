import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const PARTITION = `def partition(xs, lo, hi):
    pivot = xs[hi]
    i = lo
    for j in range(lo, hi):
        if xs[j] < pivot:
            xs[i], xs[j] = xs[j], xs[i]
            i += 1
    xs[i], xs[hi] = xs[hi], xs[i]
    return i
`;

const SELECT = `${PARTITION}

def select(xs, k):
    lo, hi = 0, len(xs) - 1
    while True:
        p = partition(xs, lo, hi)
        if p == k:
            return xs[p]
        if k < p:
            hi = p - 1
        else:
            lo = p + 1
`;

/** A test helper for programs that must not compare too often: a number that counts its comparisons. */
const COUNTED = `class Counted:
    made = 0

    def __init__(self, v):
        self.v = v

    def _cmp(self, other):
        Counted.made += 1
        return other.v if isinstance(other, Counted) else other

    def __lt__(self, other):
        return self.v < self._cmp(other)

    def __le__(self, other):
        return self.v <= self._cmp(other)

    def __gt__(self, other):
        return self.v > self._cmp(other)

    def __ge__(self, other):
        return self.v >= self._cmp(other)

    def __eq__(self, other):
        return self.v == self._cmp(other)

    def __hash__(self):
        return hash(self.v)

    def __repr__(self):
        return repr(self.v)
`;

/** The questions written for Quicksort and selection, each served as written. */
export const questions = [
  // Quicksort.
  written({
    id: "qk-partition-out",
    concept: "ds.quicksort",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "qk-partition",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${PARTITION}

xs = [3, 8, 2, 5, 1, 4]
p = partition(xs, 0, len(xs) - 1)
print(xs, p)
`,
    },
    key: { kind: "output", expected: "[3, 2, 1, 4, 8, 5] 3" },
    wrong: ["[3, 2, 1, 4, 5, 8] 3", "[1, 2, 3, 4, 5, 8] 3", "[3, 2, 1, 4, 8, 5] 4"],
    explanation:
      "The pivot is 4. The 3 stays at the front, the 2 trades places with the 8, and then the 1 does too, giving [3, 2, 1, 5, 8, 4] with i = 3. The last swap puts the 4 at position 3: [3, 2, 1, 4, 8, 5]. The items right of the pivot are not sorted, only larger.",
    hints: ["The pivot is the last item, 4.", "Write the list and i after each pass of the loop."],
  }),
  written({
    id: "qk-pivot-final",
    concept: "ds.quicksort",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "qk-partition",
    prompt:
      "The list `[7, 2, 9, 4, 6, 1, 8, 5]` is partitioned around its last item, as in the lesson. At which position does the pivot end up?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["4", "7", "2"],
    explanation:
      "The pivot is 5, and three items are less than it: 2, 4 and 1. They fill positions 0 to 2, so the pivot lands at position 3, its place in the sorted list.",
    hints: ["Which items are less than the pivot?", "The pivot lands just after them."],
    check: "sum(x < 5 for x in [7, 2, 9, 4, 6, 1, 8])",
  }),
  written({
    id: "qk-sorted-count",
    concept: "ds.quicksort",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "qk-cost",
    prompt:
      "Quicksort, with each part's last item as its pivot, sorts a list of 20 different items that is already sorted. How many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 190 },
    wrong: ["86", "400", "210"],
    explanation:
      "Every pivot is the largest of its part, so the parts have 20, 19, …, 2 items, costing 19 + 18 + ⋯ + 1 = 20 × 19 / 2 = 190 comparisons. About 20 log₂ 20, roughly 86, would be the best case.",
    hints: ["Where does the pivot land each time?", "Add up m − 1 for parts of m = 20, 19, …, 2."],
    check: "20 * 19 // 2",
  }),
  written({
    id: "qk-equal",
    concept: "ds.quicksort",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "qk-cost",
    prompt:
      "Quicksort as written in the lesson, with `xs[j] < pivot` in its partition, sorts a list of 100 items that are all equal. How many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 4950 },
    wrong: ["99", "100", "664"],
    explanation:
      "No item is less than an equal pivot, so every partition puts the pivot at the start of its part and leaves all the others on its right. The parts have 100, 99, …, 2 items: 99 + 98 + ⋯ + 1 = 4950 comparisons, the worst case again.",
    hints: ["Is any item less than the pivot?", "Where does each pivot land, and what is left on each side?"],
    check: "100 * 99 // 2",
  }),
  written({
    id: "qk-best",
    concept: "ds.quicksort",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "qk-cost",
    prompt:
      "Suppose every pivot split its part exactly in half. Sorting 1,024 items, how many levels of partitioning would there be before every part had one item?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["1024", "512", "20"],
    explanation:
      "Each level halves the parts: 1024, 512, 256 and so on down to 1, which takes log₂ 1024 = 10 halvings. Each level compares about n items with their pivots, so about 10 × 1024 comparisons in all.",
    hints: ["How many times can 1024 be halved before it reaches 1?", "2 to the power 10 is 1024."],
    check: "(1024).bit_length() - 1",
  }),
  written({
    id: "qk-perfect",
    concept: "ds.quicksort",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "qk-cost",
    prompt:
      "Quicksort sorts 15 different items, and by luck every pivot is the median of its part, so it splits the rest of the part evenly. A part of $m$ items costs $m - 1$ comparisons. How many comparisons are made in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 34 },
    explanation:
      "The first partition, of 15 items, makes 14 comparisons and leaves 7 on each side. Two parts of 7 make 6 each and leave parts of 3; four parts of 3 make 2 each and leave single items, which cost nothing. 14 + 12 + 8 = 34.",
    hints: ["How big are the parts on each level?", "A part of 15 leaves two of 7; a part of 7 leaves two of 3."],
    check: "(lambda c: c(c, 15))(lambda c, m: 0 if m <= 1 else m - 1 + 2 * c(c, (m - 1) // 2))",
  }),
  written({
    id: "qk-three-way",
    concept: "ds.quicksort",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "qk-cost",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def three_way(xs, pivot):
    lt, i, gt = 0, 0, len(xs)
    while i < gt:
        if xs[i] < pivot:
            xs[lt], xs[i] = xs[i], xs[lt]
            lt += 1
            i += 1
        elif xs[i] > pivot:
            gt -= 1
            xs[gt], xs[i] = xs[i], xs[gt]
        else:
            i += 1
    return lt, gt


xs = [3, 5, 1, 3, 4, 3, 2, 5]
print(three_way(xs, 3), xs)
`,
    },
    key: { kind: "output", expected: "(2, 5) [2, 1, 3, 3, 3, 4, 5, 5]" },
    explanation:
      "Items less than 3 are swapped to the front, items greater to the back, and items equal stay between. The 1 and the 2 end up in front of position 2, the three 3s at positions 2 to 4, and 4, 5 and 5 from position 5 on. Only the parts before 2 and from 5 on need sorting further.",
    hints: [
      "lt marks the end of the smaller items, gt the start of the larger ones.",
      "When an item goes to the back, i does not move on: the item swapped in has not been looked at.",
    ],
  }),
  written({
    id: "qk-write-quicksort",
    concept: "ds.quicksort",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "qk-cost",
    prompt:
      "Define `quicksort(xs)` that sorts the list `xs` in place, without `sorted` or `list.sort`, quickly whether its items arrive shuffled, already sorted or all equal: choose each pivot at random, and split each part three ways, into items less than, equal to and greater than the pivot. 20,000 items must take well under a second. Then sort `[5, 3, 5, 1, 5, 2]` and print it.",
    question: {
      kind: "code",
      fileName: "quick.py",
      starterCode: `def quicksort(xs):
    pass
`,
      tests: `import builtins
import random


class NoSort(list):
    def sort(self, *args, **kwargs):
        raise AssertionError("quicksort used list.sort")


def sort_without_help(xs):
    xs = NoSort(xs)
    real = builtins.sorted

    def refuse(*args, **kwargs):
        raise AssertionError("quicksort used sorted")

    builtins.sorted = refuse
    try:
        quicksort(xs)
    finally:
        builtins.sorted = real
    return list(xs)


def test_small():
    for xs in [[], [1], [2, 1], [3, 1, 2], [1, 1, 1], [4, 2, 4, 1, 2]]:
        expect_equal(sort_without_help(xs), sorted(xs))


def test_shuffled():
    rng = random.Random(3)
    for _ in range(20):
        xs = [rng.randint(0, 50) for _ in range(rng.randint(0, 200))]
        expect_equal(sort_without_help(xs), sorted(xs))


def test_large_sorted_and_equal():
    expect_equal(sort_without_help(list(range(20_000))), list(range(20_000)))
    expect_equal(sort_without_help([7] * 20_000), [7] * 20_000)
    expect_equal(sort_without_help(list(range(20_000, 0, -1))), list(range(1, 20_001)))


def test_program():
    expect_equal(output(), "[1, 2, 3, 5, 5, 5]\\n")
`,
    },
    solution: `import random


def quicksort(xs, lo=0, hi=None):
    if hi is None:
        hi = len(xs) - 1
    while lo < hi:
        pivot = xs[random.randint(lo, hi)]
        lt, i, gt = lo, lo, hi + 1
        while i < gt:
            if xs[i] < pivot:
                xs[lt], xs[i] = xs[i], xs[lt]
                lt += 1
                i += 1
            elif xs[i] > pivot:
                gt -= 1
                xs[gt], xs[i] = xs[i], xs[gt]
            else:
                i += 1
        if lt - lo < hi - gt:
            quicksort(xs, lo, lt - 1)
            lo = gt
        else:
            quicksort(xs, gt, hi)
            hi = lt - 1


xs = [5, 3, 5, 1, 5, 2]
quicksort(xs)
print(xs)
`,
    hints: [
      "Keep three marks: the end of the smaller items, the item being looked at, and the start of the larger ones.",
      "Sort only the smaller and the larger items again. Recursing into the shorter of the two keeps the calls shallow.",
    ],
  }),

  // Selection.
  written({
    id: "sel-k-median",
    concept: "ds.selection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sel-select",
    prompt:
      "Quickselect finds the item that would be at position `k` of the sorted list, counting from 0. Which `k` finds the median of 2,001 numbers?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    wrong: ["1001", "999", "2000"],
    explanation:
      "The median has as many items below it as above: 1,000 each side of it among 2,001. So it is at position 1000 of the sorted list, counting from 0, which is 2001 // 2.",
    hints: ["How many numbers are smaller than the median?", "Positions count from 0."],
    check: "2001 // 2",
  }),
  written({
    id: "sel-k-largest",
    concept: "ds.selection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sel-select",
    prompt:
      "Quickselect finds the item at position `k` of the sorted list, counting from 0 at the smallest. Which `k` finds the third largest of 50 different items?",
    question: { kind: "number" },
    key: { kind: "number", value: 47 },
    wrong: ["3", "2", "48"],
    explanation: "The largest is at k = 49, the second largest at 48 and the third largest at 47: k = n − 3.",
    hints: ["Where is the largest item in the sorted list?", "Count down from there."],
    check: "50 - 3",
  }),
  written({
    id: "sel-halving",
    concept: "ds.selection",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "sel-select",
    prompt:
      "Quickselect searches 1,024 items, and every partition happens to leave exactly half of its part to search next: parts of 1024, 512, 256, …, 2 items. A part of $m$ items costs $m - 1$ comparisons. How many comparisons does it make in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 2036 },
    wrong: ["2048", "1024", "10240"],
    explanation:
      "1023 + 511 + 255 + ⋯ + 1: the parts add up to 1024 + 512 + ⋯ + 2 = 2046, less 1 for each of the 10 parts, so 2036. Fewer than 2n, where sorting would take about 10n.",
    hints: ["Add up the sizes of the parts first.", "Then take 1 away for each part."],
    check: "sum(2 ** j - 1 for j in range(1, 11))",
  }),
  written({
    id: "sel-best",
    concept: "ds.selection",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sel-select",
    prompt:
      "Quickselect, with each part's last item as pivot, looks for the largest item, `k = 39`, in a list of 40 different items that is already sorted. How many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 39 },
    wrong: ["780", "40", "1"],
    explanation:
      "The first pivot is the last item, the largest, and the partition compares it with the other 39 and leaves it at position 39, which is k. Quickselect stops there.",
    hints: ["Which item is the first pivot?", "Where does it land?"],
    check: "40 - 1",
  }),
  written({
    id: "sel-three",
    concept: "ds.selection",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sel-select",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${SELECT}

xs = [14, 3, 22, 9, 17, 5, 11]
print(select(list(xs), 0), select(list(xs), 6), select(list(xs), 3))
`,
    },
    key: { kind: "output", expected: "3 22 11" },
    wrong: ["14 11 9", "3 22 9", "22 3 11"],
    explanation:
      "k = 0 finds the smallest, 3, and k = 6 the largest of the seven, 22. k = 3 finds the middle one, the median: sorted, the list is 3, 5, 9, 11, 14, 17, 22, and position 3 holds 11.",
    hints: ["k is a position in the sorted list.", "Sort the seven numbers in your head."],
  }),
  written({
    id: "sel-trace",
    concept: "ds.selection",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "sel-select",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `${PARTITION}

def select(xs, k):
    lo, hi = 0, len(xs) - 1
    while True:
        p = partition(xs, lo, hi)
        print(p, end=" ")
        if p == k:
            return xs[p]
        if k < p:
            hi = p - 1
        else:
            lo = p + 1


print(select([8, 3, 6, 1, 9, 4, 7], 3))
`,
    },
    key: { kind: "output", expected: "4 2 3 6" },
    explanation:
      "The first pivot, 7, has four smaller items, so it lands at 4, right of k = 3: search positions 0 to 3, now [3, 6, 1, 4]. Its pivot 4 has two smaller items and lands at 2, left of k: search position 3 alone, which holds 6, and it lands at 3 with no comparisons. The answer is 6, the fourth smallest.",
    hints: [
      "Each partition puts its pivot where it belongs among the part it splits.",
      "After the first partition, which positions are still searched?",
    ],
  }),
  written({
    id: "sel-worst",
    concept: "ds.selection",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sel-select",
    prompt:
      "Quickselect, with each part's last item as pivot, looks for the smallest item, `k = 0`, in a list of 50 different items that is already sorted. How many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 1225 },
    explanation:
      "Every pivot is the largest of its part and lands at its end, right of k, so the search goes on with one item fewer each time: parts of 50, 49, …, 2, costing 49 + 48 + ⋯ + 1 = 50 × 49 / 2 = 1225 comparisons. The single item left costs none.",
    hints: ["Where does each pivot land?", "How much smaller is each part than the one before?"],
    check: "50 * 49 // 2",
  }),
  written({
    id: "sel-write",
    concept: "ds.selection",
    mode: "reasoning",
    difficulty: 1,
    slot: "sel-select",
    prompt:
      "Define `kth_smallest(xs, k)` that returns the item that would be at position `k` (from 0) if the list `xs` were sorted, by quickselect with random pivots, without sorting it. It may rearrange `xs`. The tests count comparisons: on 20,000 items it must make fewer than 8 for each item, where sorting needs about 14. Then print `kth_smallest([31, 7, 19, 2, 25, 13], 2)`.",
    question: {
      kind: "code",
      fileName: "kth.py",
      starterCode: `def kth_smallest(xs, k):
    return sorted(xs)[k]
`,
      tests: `import random

${COUNTED}

def test_small():
    xs = [5, 1, 4, 2, 3]
    expect_equal([kth_smallest(list(xs), k) for k in range(5)], [1, 2, 3, 4, 5])
    expect_equal(kth_smallest([7], 0), 7)
    expect_equal(kth_smallest([2, 2, 1, 2], 2), 2)


def test_random():
    rng = random.Random(11)
    for _ in range(30):
        xs = [rng.randint(0, 99) for _ in range(rng.randint(1, 60))]
        k = rng.randrange(len(xs))
        expect_equal(kth_smallest(list(xs), k), sorted(xs)[k])


def test_few_comparisons():
    rng = random.Random(5)
    values = rng.sample(range(1_000_000), 20_000)
    xs = [Counted(v) for v in values]
    Counted.made = 0
    found = kth_smallest(xs, 10_000)
    expect_equal(found.v, sorted(values)[10_000])
    expect_equal(Counted.made < 8 * 20_000, True, f"{Counted.made} comparisons")


def test_program():
    expect_equal(output(), "13\\n")
`,
    },
    solution: `import random


def kth_smallest(items, k):
    left = 0
    right = len(items) - 1
    while True:
        chosen = random.randint(left, right)
        items[chosen], items[right] = items[right], items[chosen]
        pivot_value = items[right]
        store = left
        for scan in range(left, right):
            if items[scan] < pivot_value:
                items[store], items[scan] = items[scan], items[store]
                store += 1
        items[store], items[right] = items[right], items[store]
        if store == k:
            return items[store]
        if k < store:
            right = store - 1
        else:
            left = store + 1


print(kth_smallest([31, 7, 19, 2, 25, 13], 2))
`,
    hints: [
      "Partition as in the lesson, after swapping a random item of the part to its end.",
      "Keep only the side that holds position k, and loop.",
    ],
  }),

  // The lower bound.
  written({
    id: "ms-lower-bound",
    concept: "ds.sort-lower-bound",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "lb-bound",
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
    id: "lb-leaves",
    concept: "ds.sort-lower-bound",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lb-bound",
    prompt:
      "A comparison sort is drawn as a tree of its comparisons, with a leaf wherever it stops. Sorting 6 different items, at least how many leaves must the tree have?",
    question: { kind: "number" },
    key: { kind: "number", value: 720 },
    wrong: ["64", "36", "6"],
    explanation:
      "Each of the 6! = 720 orders the items can arrive in needs different moves to sort, so each must end at a leaf of its own.",
    hints: ["In how many orders can 6 different items arrive?", "Can two orders end at the same leaf?"],
    check: "__import__('math').factorial(6)",
  }),
  written({
    id: "lb-height",
    concept: "ds.sort-lower-bound",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lb-bound",
    prompt:
      "A tree of yes-or-no comparisons makes at most 10 comparisons on any path from its root to a leaf. At most how many leaves can it have?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    wrong: ["1023", "2048", "20"],
    explanation: "Each comparison splits a path in two, so 10 levels of comparisons end in at most 2¹⁰ = 1024 leaves.",
    hints: ["How many leaves can one comparison lead to? Two?", "Each level can double the count."],
    check: "2 ** 10",
  }),
  written({
    id: "lb-counting",
    concept: "ds.sort-lower-bound",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lb-bound",
    prompt:
      "A million exam marks, each a whole number from 0 to 100, are to be sorted in about two passes over them. Name a sort that can do it.",
    question: { kind: "word" },
    key: { kind: "word", expected: "counting sort", accept: ["counting", "radix sort", "bucket sort"] },
    wrong: ["merge sort", "quicksort", "heap sort"],
    explanation:
      "Counting sort counts how many marks there are of each of the 101 values, then writes each value out that many times. It never compares two marks, so the n log₂ n bound does not hold it back.",
    hints: ["The bound holds only for sorts that compare.", "There are only 101 different marks."],
  }),
  written({
    id: "lb-merge-four",
    concept: "ds.sort-lower-bound",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "lb-bound",
    prompt:
      "Merge sort sorts 4 different items: two merges of one item with one, then a merge of two with two. At most how many comparisons does it make?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "8"],
    explanation:
      "Each merge of one item with one takes 1 comparison, and merging two with two takes at most 3, as one list runs out only after three items are placed. 1 + 1 + 3 = 5, exactly the lower bound, since 2⁴ = 16 is less than 4! = 24.",
    hints: ["Merging lists of lengths a and b takes at most a + b − 1 comparisons.", "Add the three merges."],
    check: "1 + 1 + 3",
  }),
  written({
    id: "lb-search",
    concept: "ds.sort-lower-bound",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "lb-bound",
    prompt:
      "A new value is to go into a sorted list of 1,000 different items, and the only way to learn where is to compare it with items of the list, with a yes-or-no answer each time. By the argument of the lesson, at least how many comparisons must any method be prepared to make?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "There are 1,001 places it could go: before every item, or after the last. A tree of comparisons needs a leaf for each, and 2⁹ = 512 is too few while 2¹⁰ = 1024 is enough, so at least 10. Binary search makes 10, so it is the best possible.",
    hints: ["How many different answers are there?", "k comparisons can give at most 2ᵏ answers."],
    check: "(1001 - 1).bit_length()",
  }),
  written({
    id: "lb-half",
    concept: "ds.sort-lower-bound",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "lb-bound",
    prompt:
      "The lesson says $\\log_2 n!$ is at least $\\frac{n}{2} \\log_2 \\frac{n}{2}$. What is that lower bound for $n = 1024$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4608 },
    explanation:
      "n / 2 = 512 and log₂ 512 = 9, so the bound is 512 × 9 = 4608. The true value of log₂ 1024! is about 8770, and n log₂ n is 10240: all three grow like n log n.",
    hints: ["Work out n / 2 first.", "512 is 2 to the power 9."],
    check: "512 * 9",
  }),
  written({
    id: "lb-write-sort4",
    concept: "ds.sort-lower-bound",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "lb-bound",
    prompt:
      "No sort can put 4 different items in order with fewer than 5 comparisons on its worst input, since $2^4 = 16 < 4! = 24$. Define `sort4(a, b, c, d)` that returns the four items as a sorted list after at most 5 comparisons, whatever order they arrive in, without `sorted`, `min` or `max`. Then print `sort4(3, 1, 4, 2)`.",
    question: {
      kind: "code",
      fileName: "sort_four.py",
      starterCode: `def sort4(a, b, c, d):
    return [a, b, c, d]
`,
      tests: `import builtins
import itertools

${COUNTED}

def test_every_order():
    real = builtins.sorted, builtins.min, builtins.max

    def refuse(*args, **kwargs):
        raise AssertionError("sort4 used sorted, min or max")

    builtins.sorted = builtins.min = builtins.max = refuse
    try:
        worst = 0
        for order in itertools.permutations([1, 2, 3, 4]):
            Counted.made = 0
            got = sort4(*[Counted(v) for v in order])
            if Counted.made > worst:
                worst = Counted.made
            if [g.v for g in got] != [1, 2, 3, 4]:
                raise AssertionError(f"sort4{order} gave {got}")
    finally:
        builtins.sorted, builtins.min, builtins.max = real
    expect_equal(worst <= 5, True, f"{worst} comparisons on the worst order")


def test_program():
    expect_equal(output(), "[1, 2, 3, 4]\\n")
`,
    },
    solution: `def merge(xs, ys):
    out = []
    while xs and ys:
        if xs[0] <= ys[0]:
            out.append(xs.pop(0))
        else:
            out.append(ys.pop(0))
    return out + xs + ys


def sort4(a, b, c, d):
    left = [a, b] if a <= b else [b, a]
    right = [c, d] if c <= d else [d, c]
    return merge(left, right)


print(sort4(3, 1, 4, 2))
`,
    hints: [
      "Sort a with b, and c with d: one comparison each.",
      "Merging two sorted pairs takes at most three comparisons.",
    ],
  }),
  written({
    id: "qk-prove",
    concept: "ds.sort-lower-bound",
    mode: "reasoning",
    difficulty: 1,
    slot: "qk-prove",
    ...proof(
      "Prove that for every even number $n \\ge 2$, $n! \\ge \\left(\\frac{n}{2}\\right)^{n/2}$, and deduce that $\\log_2 n! \\ge \\frac{n}{2} \\log_2 \\frac{n}{2}$: no comparison sort makes fewer than about $\\frac{n}{2} \\log_2 \\frac{n}{2}$ comparisons on its worst input.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes n! as the product 1 · 2 · ⋯ · n and bounds it below by keeping only the largest n/2 factors, from n/2 + 1 up to n, and dropping the rest.",
            concepts: ["count.factorial"],
          },
          {
            criterion: "justified",
            guide:
              "Says why dropping factors cannot make the product larger (each dropped factor is at least 1) and why each kept factor is at least n/2, and that there are exactly n/2 of them, so their product is at least (n/2)^(n/2).",
            concepts: ["ds.sort-lower-bound"],
          },
          {
            criterion: "conclusion",
            guide:
              "Takes log₂ of both sides, saying that log₂ keeps the order since it is increasing, and uses log₂ of a power to reach (n/2) log₂(n/2).",
            concepts: ["ex.log-laws"],
          },
        ],
        solution: [
          "Let $n \\ge 2$ be even. Then $n! = 1 \\cdot 2 \\cdots \\frac{n}{2} \\cdot \\left(\\frac{n}{2} + 1\\right) \\cdots n$.",
          "Each of the first $\\frac{n}{2}$ factors is at least 1, so leaving them out cannot make the product larger: $n! \\ge \\left(\\frac{n}{2} + 1\\right) \\cdots n$.",
          "The factors that remain are the $\\frac{n}{2}$ numbers from $\\frac{n}{2} + 1$ to $n$, each greater than $\\frac{n}{2}$, so their product is at least $\\left(\\frac{n}{2}\\right)^{n/2}$.",
          "Hence $n! \\ge \\left(\\frac{n}{2}\\right)^{n/2}$.",
          "Since $\\log_2$ is increasing, taking logarithms keeps the inequality: $\\log_2 n! \\ge \\log_2 \\left(\\frac{n}{2}\\right)^{n/2} = \\frac{n}{2} \\log_2 \\frac{n}{2}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "n! = 1 × 2 × ⋯ × n. Every factor is at least 1, so dropping the factors 1 to n/2 can only make it smaller or keep it the same.",
              "So n! ≥ (n/2 + 1)(n/2 + 2) ⋯ n, a product of n/2 factors each bigger than n/2.",
              "So n! ≥ (n/2)^(n/2).",
              "log₂ is increasing, so log₂ n! ≥ log₂ (n/2)^(n/2) = (n/2) log₂(n/2).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with the dropped factors not mentioned",
            answer: [
              "The top half of the factors of n!, n/2 + 1 up to n, are each at least n/2, and there are n/2 of them.",
              "So n! ≥ (n/2)^(n/2).",
              "Taking log₂ of both sides gives log₂ n! ≥ (n/2) log₂(n/2).",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "every factor at least n/2",
            answer: [
              "Each of the n factors of n! is at least n/2.",
              "So n! ≥ (n/2)^n ≥ (n/2)^(n/2).",
              "So log₂ n! ≥ (n/2) log₂(n/2).",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "bounds the wrong way",
            answer: [
              "Every factor of n! is at most n, so n! ≤ n^n.",
              "Then log₂ n! ≤ n log₂ n.",
              "And n log₂ n ≥ (n/2) log₂(n/2), so log₂ n! ≥ (n/2) log₂(n/2).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Write n! as a product, and keep only its largest factors.",
          "How many factors of n! are greater than n/2, and what is each at least?",
        ],
      },
    ),
  }),
];
