import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Data structures and algorithms: six
 * programs, each marked by its tests, as the module's code questions are:
 * binary searches that look at a few dozen items of a million and a search
 * tree with a hash set beside it, a stable merge sort that counts
 * inversions, a scheduler on a heap with undo and redo on two stacks, a
 * maze searched breadth first and depth first, a weighted network with its
 * cheapest paths, its cheapest spanning tree and an order for its tasks,
 * and plans found by dynamic programming and by backtracking.
 */
export const software2: CapstoneSpec = {
  id: "software-2",
  kind: "mini",
  title: "A search, a sort, a scheduler, a maze, a network and plans",
  module: "software-2",
  closes: [
    "ds.running-time",
    "ds.big-o",
    "ds.amortised",
    "ds.binary-search",
    "ds.bisect",
    "ds.quadratic-sorts",
    "ds.merge-sort",
    "ds.quicksort",
    "ds.selection",
    "ds.sort-lower-bound",
    "ds.recursion-trees",
    "ds.master-theorem",
    "ds.divide-conquer",
    "ds.linked-lists",
    "ds.stacks-queues",
    "ds.hash-tables",
    "ds.hashing-patterns",
    "ds.heaps",
    "ds.top-k",
    "ds.binary-trees",
    "ds.bst",
    "ds.balanced-trees",
    "ds.bfs",
    "ds.dfs",
    "ds.topological-sort",
    "ds.dijkstra",
    "ds.union-find",
    "ds.mst",
    "ds.greedy",
    "ds.exchange-argument",
    "ds.dp",
    "ds.dp-sequences",
    "ds.dp-tables",
    "ds.dp-reconstruction",
    "ds.backtracking",
    "ds.pruning",
  ],
  minutes: 160,
  dek: "Write binary searches that look at a few dozen items of a million and a search tree built as short as it can be, a stable merge sort that counts inversions as it merges, a scheduler on a heap with undo and redo, a maze solved by breadth-first search, a network with its cheapest paths, cheapest cables and an order for its tasks, and plans found by dynamic programming and backtracking.",
  brief: [
    "This mini-capstone closes the Data structures and algorithms module. It asks you to write, unaided, six programs that use what the module taught: running time and big O, binary search and the bisect module, sorting, stacks, queues and heaps, hash tables, search trees and balance, breadth-first and depth-first search, topological order, Dijkstra's algorithm, union-find, spanning trees, greedy choices, dynamic programming and backtracking.",
    "There are six parts:",
    [
      "1. **Searching.** Binary searches for a position, a count and the least speed that is fast enough, each looking at a few dozen items of a million; a search tree with insertion, the floor of a key and its height, built from sorted keys as short as it can be; and the first repeat in a long list.",
      "2. **Sorting by merging.** A stable merge sort within its bound on comparisons, inversions counted as it merges, and a leaderboard.",
      "3. **A scheduler.** A priority queue on a heap, the smallest few of a stream too long to hold, and undo and redo with two stacks.",
      "4. **A maze.** The fewest moves and a shortest route by breadth-first search, and the rooms of a maze too large to search by recursion.",
      "5. **A network.** The cheapest paths from a vertex by Dijkstra's algorithm, the cheapest cables that join every town, and an order for tasks that depend on one another.",
      "6. **Plans.** The cheapest route through a grid, a diff that keeps as many lines as possible, and a seating plan that keeps enemies apart.",
    ].join("\n"),
    "Set aside about two hours and forty minutes. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "search",
      title: "Searching",
      prompt: [
        "The first three functions search by halving, so that their time grows with the logarithm of the length rather than the length itself. You may write the halving yourself or use the `bisect` module. The tests hand the first two functions a sorted sequence of a million items that counts every item looked at.",
        "`first_at_least(xs, target)` takes a list `xs` sorted from smallest to largest and returns the first position `i` with `xs[i] >= target`, or `len(xs)` when there is none. It may look at no more than 25 items of a million.",
        "`count_between(xs, low, high)` returns how many items of the sorted list `xs` lie between `low` and `high`, both included, or 0 when `low` is greater than `high`. It may look at no more than 50 items of a million.",
        "`least_speed(boxes, hours)` is for a sorter who works through boxes of letters, one box at a time. At a speed of `k` letters an hour, a box of `p` letters takes `p / k` hours rounded up to a whole number, since the sorter starts the next box only on the next hour. `boxes` is a list of the boxes' sizes, each a positive whole number, and `hours` is at least the number of boxes. The function returns the least whole-number speed at which every box is sorted within `hours` hours. A box can hold a billion letters, so trying every speed in turn is far too slow; but a speed that is fast enough stays fast enough when it rises, so the least one can be found by halving.",
        "A search tree here is made of the `Node` objects in the starter code, each with a `key` and a `left` and `right` child, `None` where there is none; an empty tree is `None`. Every key in a node's left subtree is smaller than its key, and every key in its right subtree larger. Define five more functions.",
        "`insert(root, key)` adds `key` to the tree whose root is `root` as a new leaf, where a search for it ends, and returns the root of the tree, which is a new node when the tree was empty. A key already in the tree is left as it is, so the tree never holds a key twice.",
        "`floor(root, key)` returns the largest key in the tree that is at most `key`, or `None` when there is none, looking at one node on each level at most.",
        "`height(root)` returns the number of nodes on the longest path down from the root: 0 for an empty tree and 1 for a single node.",
        "`from_sorted(keys)` takes a list of keys sorted from smallest to largest, none twice, and returns the root of a search tree that holds exactly those keys and is as short as any tree of that many nodes can be.",
        "`first_repeat(xs)` returns the first item of the list `xs` that is the same as an item before it, reading from the left, or `None` when no item comes twice. The tests give it a list of 200,001 items, so comparing each item with every one before it is far too slow.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "search.py",
        starterCode: `def first_at_least(xs, target):
    return 0


def count_between(xs, low, high):
    return 0


def least_speed(boxes, hours):
    return max(boxes)


class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def insert(root, key):
    return Node(key)


def floor(root, key):
    return None


def height(root):
    return 0


def from_sorted(keys):
    return None


def first_repeat(xs):
    return None
`,
        tests: `import bisect
import random
import time


class Shelf:
    """A sorted sequence that counts every item looked at."""

    def __init__(self, items):
        self.items = list(items)
        self.looks = 0

    def __len__(self):
        return len(self.items)

    def __getitem__(self, i):
        self.looks += 1
        return self.items[i]


def test_first_at_least():
    xs = [2, 4, 4, 4, 7, 9]
    expect_equal([first_at_least(xs, t) for t in [1, 2, 3, 4, 5, 9, 10]], [0, 0, 1, 1, 4, 5, 6])
    expect_equal(first_at_least([], 5), 0)


def test_first_at_least_halves():
    shelf = Shelf(range(0, 2_000_000, 2))
    expect_equal(first_at_least(shelf, 777_777), 388_889)
    expect_equal(shelf.looks <= 25, True, f"looked at {shelf.looks} items")


def test_count_between():
    xs = [1, 3, 3, 5, 8, 8, 8, 13]
    expect_equal(count_between(xs, 3, 8), 6)
    expect_equal(count_between(xs, 4, 4), 0)
    expect_equal(count_between(xs, 0, 100), 8)
    expect_equal(count_between(xs, 9, 2), 0)
    expect_equal(count_between([], 1, 2), 0)


def test_count_between_halves():
    shelf = Shelf(range(1_000_000))
    expect_equal(count_between(shelf, 250_000, 749_999), 500_000)
    expect_equal(shelf.looks <= 50, True, f"looked at {shelf.looks} items")


def test_least_speed():
    expect_equal(least_speed([3, 6, 7, 11], 8), 4)
    expect_equal(least_speed([30, 11, 23, 4, 20], 5), 30)
    expect_equal(least_speed([30, 11, 23, 4, 20], 6), 23)
    expect_equal(least_speed([5], 10), 1)


def test_least_speed_huge_piles():
    expect_equal(least_speed([10**9, 10**9, 10**9, 1], 10), 333_333_334)


def keys_in_order(root):
    out, stack, node = [], [], root
    while stack or node is not None:
        while node is not None:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.key)
        node = node.right
    return out


def test_insert_keeps_search_order():
    root = None
    for k in [50, 30, 70, 20, 40, 60, 80, 30]:
        root = insert(root, k)
    expect_equal(keys_in_order(root), [20, 30, 40, 50, 60, 70, 80])
    expect_equal(root.key, 50)
    expect_equal(root.left.key, 30)
    expect_equal(root.right.left.key, 60)


def test_floor():
    root = None
    for k in [50, 30, 70, 20, 40, 60, 80]:
        root = insert(root, k)
    expect_equal(floor(root, 65), 60)
    expect_equal(floor(root, 50), 50)
    expect_equal(floor(root, 19), None)
    expect_equal(floor(root, 1000), 80)
    expect_equal(floor(None, 5), None)


def test_many_random_keys():
    rng = random.Random(7)
    keys = rng.sample(range(10**6), 20_000)
    root = None
    for k in keys:
        root = insert(root, k)
    ordered = sorted(keys)
    expect_equal(keys_in_order(root), ordered)
    for q in rng.sample(range(10**6), 2_000):
        i = bisect.bisect_right(ordered, q)
        expect_equal(floor(root, q), ordered[i - 1] if i else None)


def test_height():
    expect_equal(height(None), 0)
    root = None
    for k in [2, 1, 3, 4]:
        root = insert(root, k)
    expect_equal(height(root), 3)


def test_from_sorted_is_as_short_as_can_be():
    for n in [0, 1, 2, 3, 7, 8, 1000]:
        root = from_sorted(list(range(n)))
        expect_equal(keys_in_order(root), list(range(n)))
        expect_equal(height(root), n.bit_length())
    expect_equal(height(from_sorted(list(range(100_000)))), 17)


def test_first_repeat():
    expect_equal(first_repeat([3, 1, 4, 1, 5, 9, 2, 6, 5]), 1)
    expect_equal(first_repeat([1, 2, 3]), None)
    expect_equal(first_repeat([]), None)
    expect_equal(first_repeat(["a", "b", "b", "a"]), "b")


def test_first_repeat_is_quick():
    xs = list(range(200_000)) + [199_999]
    start = time.perf_counter()
    expect_equal(first_repeat(xs), 199_999)
    expect_equal(time.perf_counter() - start < 1.0, True, "took too long: remember what has been seen in a set")
`,
        concepts: [
          "ds.binary-search",
          "ds.bisect",
          "ds.big-o",
          "ds.bst",
          "ds.binary-trees",
          "ds.balanced-trees",
          "ds.hash-tables",
          "ds.hashing-patterns",
        ],
      },
      solution: `def first_at_least(xs, target):
    low, high = 0, len(xs)
    while low < high:
        middle = (low + high) // 2
        if xs[middle] < target:
            low = middle + 1
        else:
            high = middle
    return low


def count_between(xs, low, high):
    if low > high:
        return 0
    start = first_at_least(xs, low)
    lo, hi = start, len(xs)
    while lo < hi:
        middle = (lo + hi) // 2
        if xs[middle] <= high:
            lo = middle + 1
        else:
            hi = middle
    return lo - start


def least_speed(boxes, hours):
    def finishes(speed):
        return sum((box + speed - 1) // speed for box in boxes) <= hours

    low, high = 1, max(boxes)
    while low < high:
        middle = (low + high) // 2
        if finishes(middle):
            high = middle
        else:
            low = middle + 1
    return low


class Node:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None


def insert(root, key):
    if root is None:
        return Node(key)
    node = root
    while node.key != key:
        if key < node.key:
            if node.left is None:
                node.left = Node(key)
            node = node.left
        else:
            if node.right is None:
                node.right = Node(key)
            node = node.right
    return root


def floor(root, key):
    best = None
    node = root
    while node is not None:
        if node.key <= key:
            best = node.key
            node = node.right
        else:
            node = node.left
    return best


def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))


def from_sorted(keys):
    def build(lo, hi):
        if lo >= hi:
            return None
        mid = (lo + hi) // 2
        node = Node(keys[mid])
        node.left = build(lo, mid)
        node.right = build(mid + 1, hi)
        return node

    return build(0, len(keys))


def first_repeat(xs):
    seen = set()
    for x in xs:
        if x in seen:
            return x
        seen.add(x)
    return None
`,
    },
    {
      id: "sort",
      title: "Sorting by merging",
      prompt: [
        "Define three functions that sort and count by merging.",
        "`merge_sort(items, key=None)` returns a new list of the items in order, smallest first, and leaves `items` as it was. With a `key`, it orders the items by `key(item)`, as `sorted` does. Write the merge sort yourself, without `sorted` or `list.sort`. It must be stable, so that items with equal keys keep the order they had, and it may make at most `n * ceil(log2(n))` comparisons on `n` items: the tests count them on a thousand.",
        "`count_inversions(xs)` counts the inversions of a list of numbers: the pairs of positions `i < j` with `xs[i] > xs[j]`. It is how far the list is from sorted, and how many swaps insertion sort would make on it. Checking every pair takes time that grows with the square of the length, far too long for the tests' list of 100,000 numbers, so count them as merge sort merges.",
        "`leaderboard(records)` takes a list of `(name, score)` pairs and returns the names: the highest score first, and names with the same score in alphabetical order. Use your `merge_sort`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "sort.py",
        starterCode: `def merge_sort(items, key=None):
    return list(items)


def count_inversions(xs):
    return 0


def leaderboard(records):
    return [name for name, _ in records]
`,
        tests: `import math
import random


class Counted:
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


def test_merge_sort():
    expect_equal(merge_sort([]), [])
    expect_equal(merge_sort([5, 2, 9, 1, 5, 6]), [1, 2, 5, 5, 6, 9])
    expect_equal(merge_sort(["pear", "fig", "apple"], key=len), ["fig", "pear", "apple"])
    xs = [3, 1, 2]
    merge_sort(xs)
    expect_equal(xs, [3, 1, 2], "merge_sort changed the list it was given")


def test_merge_sort_is_stable():
    words = ["bb", "a", "cc", "d", "ee", "f"]
    expect_equal(merge_sort(words, key=len), ["a", "d", "f", "bb", "cc", "ee"])


def test_merge_sort_comparisons():
    n = 1000
    values = random.Random(2).sample(range(10**6), n)
    items = [Counted(v) for v in values]
    Counted.made = 0
    out = merge_sort(items)
    expect_equal([c.v for c in out] == sorted(values), True, "the items are not in order")
    bound = n * math.ceil(math.log2(n))
    expect_equal(Counted.made <= bound, True, f"made {Counted.made} comparisons, more than {bound}")


def test_count_inversions():
    expect_equal(count_inversions([]), 0)
    expect_equal(count_inversions([1, 2, 3]), 0)
    expect_equal(count_inversions([3, 1, 2]), 2)
    expect_equal(count_inversions([2, 2, 1]), 2)
    expect_equal(count_inversions([5, 4, 3, 2, 1]), 10)


def test_count_inversions_fast():
    n = 100_000
    expect_equal(count_inversions(list(range(n, 0, -1))), n * (n - 1) // 2)


def test_leaderboard():
    records = [("Dev", 70), ("Asha", 85), ("Cara", 70), ("Ben", 85), ("Eli", 60)]
    expect_equal(leaderboard(records), ["Asha", "Ben", "Cara", "Dev", "Eli"])
    expect_equal(leaderboard([]), [])
`,
        concepts: ["ds.merge-sort", "ds.quadratic-sorts", "ds.running-time", "ds.divide-conquer"],
      },
      solution: `def merge_sort(items, key=None):
    key = key if key is not None else (lambda item: item)
    if len(items) <= 1:
        return list(items)
    half = len(items) // 2
    left = merge_sort(items[:half], key)
    right = merge_sort(items[half:], key)
    joined = []
    p = q = 0
    while p < len(left) and q < len(right):
        if key(right[q]) < key(left[p]):
            joined.append(right[q])
            q += 1
        else:
            joined.append(left[p])
            p += 1
    return joined + left[p:] + right[q:]


def count_inversions(xs):
    def walk(ys):
        if len(ys) <= 1:
            return list(ys), 0
        half = len(ys) // 2
        left, a = walk(ys[:half])
        right, b = walk(ys[half:])
        joined, count = [], a + b
        p = q = 0
        while p < len(left) and q < len(right):
            if right[q] < left[p]:
                joined.append(right[q])
                count += len(left) - p
                q += 1
            else:
                joined.append(left[p])
                p += 1
        return joined + left[p:] + right[q:], count

    return walk(list(xs))[1]


def leaderboard(records):
    by_name = merge_sort(records, key=lambda r: r[0])
    by_score = merge_sort(by_name, key=lambda r: -r[1])
    return [name for name, _ in by_score]
`,
    },
    {
      id: "tasks",
      title: "A scheduler",
      prompt: [
        "Define a class `Scheduler` that holds tasks, each with a priority, which is a number. `s.add(task, priority)` adds a task, which can be any value, even one that cannot be compared, such as a dictionary. `s.pop()` removes and returns the task with the smallest priority, and of tasks with the same priority the one added first; it raises IndexError when there are none. `len(s)` is how many tasks it holds. Adding and popping must each take time that grows with the logarithm of the number of tasks: the tests add 100,000 tasks and pop them all.",
        "`smallest(items, k)` returns the `k` smallest of `items`, smallest first, or all of them in order when there are fewer than `k`. `items` may be any iterable, such as a generator, read only once and too long to hold: the function may keep no more than `k` of them at a time, besides the one it is looking at.",
        "Define a class `History` that records actions so that they can be undone and redone, as an editor does. `h.do(action)` records an action. `h.undo()` takes back the latest action not yet taken back and returns it, or None when there is none. `h.redo()` puts back the action taken back most recently and returns it, or None when there is none. Doing a new action means nothing can be redone until something is undone again.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "tasks.py",
        starterCode: `class Scheduler:
    def __init__(self):
        self.tasks = []

    def add(self, task, priority):
        self.tasks.append(task)

    def pop(self):
        return self.tasks.pop(0)

    def __len__(self):
        return len(self.tasks)


def smallest(items, k):
    return []


class History:
    def do(self, action):
        pass

    def undo(self):
        return None

    def redo(self):
        return None
`,
        tests: `import random
import time


def test_scheduler_order():
    s = Scheduler()
    s.add("write", 2)
    s.add("plan", 1)
    s.add("test", 3)
    s.add("eat", 1)
    expect_equal(len(s), 4)
    expect_equal([s.pop() for _ in range(4)], ["plan", "eat", "write", "test"])
    expect_equal(len(s), 0)


def test_scheduler_any_task():
    s = Scheduler()
    s.add({"job": "b"}, 5)
    s.add({"job": "a"}, 5)
    s.add({"job": "c"}, 0)
    expect_equal([s.pop()["job"] for _ in range(3)], ["c", "b", "a"])


def test_scheduler_empty():
    s = Scheduler()
    with expect_raises(IndexError):
        s.pop()


def test_scheduler_fast():
    rng = random.Random(5)
    s = Scheduler()
    priorities = [rng.randrange(1000) for _ in range(100_000)]
    started = time.perf_counter()
    for i, p in enumerate(priorities):
        s.add(i, p)
    out = []
    while len(s):
        out.append(s.pop())
        if len(out) % 1000 == 0:
            spent = time.perf_counter() - started
            expect_equal(spent < 10, True, f"{len(out)} pops took {spent:.0f} seconds")
    expect_equal(out == sorted(range(len(priorities)), key=lambda i: (priorities[i], i)), True, "tasks out of order")


def test_smallest():
    expect_equal(smallest([8, 2, 9, 4, 7, 1], 3), [1, 2, 4])
    expect_equal(smallest([5, 5, 1, 5], 2), [1, 5])
    expect_equal(smallest([3, 1], 5), [1, 3])
    expect_equal(smallest([3, 1], 0), [])


class Tracked(int):
    """A number that counts how many of its kind are held at once."""

    alive = 0
    most = 0

    def __new__(cls, value):
        Tracked.alive += 1
        Tracked.most = max(Tracked.most, Tracked.alive)
        return super().__new__(cls, value)

    def __del__(self):
        Tracked.alive -= 1


def test_smallest_keeps_few():
    Tracked.alive = Tracked.most = 0
    stream = (Tracked(n * 7919 % 100_003) for n in range(1, 100_000))
    expect_equal(smallest(stream, 4), [1, 2, 3, 4])
    expect_equal(Tracked.most <= 10, True, f"held {Tracked.most} items at once")


def test_history():
    h = History()
    expect_equal(h.undo(), None)
    h.do("type a")
    h.do("type b")
    h.do("type c")
    expect_equal([h.undo(), h.undo()], ["type c", "type b"])
    expect_equal(h.redo(), "type b")
    h.do("type d")
    expect_equal(h.redo(), None)
    expect_equal([h.undo(), h.undo(), h.undo(), h.undo()], ["type d", "type b", "type a", None])
`,
        concepts: ["ds.heaps", "ds.top-k", "ds.stacks-queues"],
      },
      solution: `import heapq


class Scheduler:
    def __init__(self):
        self.heap = []
        self.added = 0

    def add(self, task, priority):
        heapq.heappush(self.heap, (priority, self.added, task))
        self.added += 1

    def pop(self):
        if not self.heap:
            raise IndexError("pop from an empty scheduler")
        return heapq.heappop(self.heap)[2]

    def __len__(self):
        return len(self.heap)


def smallest(items, k):
    kept = []
    for item in items:
        if len(kept) < k:
            heapq.heappush(kept, -item)
        elif k > 0 and item < -kept[0]:
            heapq.heapreplace(kept, -item)
    return sorted(-x for x in kept)


class History:
    def __init__(self):
        self.done = []
        self.undone = []

    def do(self, action):
        self.done.append(action)
        self.undone.clear()

    def undo(self):
        if not self.done:
            return None
        action = self.done.pop()
        self.undone.append(action)
        return action

    def redo(self):
        if not self.undone:
            return None
        action = self.undone.pop()
        self.done.append(action)
        return action
`,
    },
    {
      id: "maze",
      title: "A maze",
      prompt: [
        "A maze is a list of strings of the same length, one for each row: `#` is a wall, `.` an open cell, `S` the start and `T` the target. A move goes up, down, left or right to the next cell, unless it is a wall. A cell is named by a pair `(row, column)`, counting from 0. Define three functions.",
        "`fewest_moves(maze)` returns the fewest moves that take you from `S` to `T`, or `-1` when `T` cannot be reached. A maze given to it has one `S` and one `T`.",
        "`route(maze)` returns a route with the fewest moves, as a list of cells from `S` to `T`, each one move from the one before; any such route will do. It returns None when `T` cannot be reached. A maze given to it, too, has one `S` and one `T`.",
        "`rooms(maze)` counts the rooms: the groups of open cells, `S` and `T` among them, that can reach one another by moves. A maze given to it may have no `S` or `T`, and may have no open cell at all. The tests include mazes of 300 by 300 cells, one of them a single room that winds through about 45,000 cells, so a search that calls itself once for each step deeper would stop with a RecursionError.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "maze.py",
        starterCode: `def fewest_moves(maze):
    return -1


def route(maze):
    return None


def rooms(maze):
    return 0
`,
        tests: `SMALL = [
    "S.#.....",
    ".##.###.",
    "....#...",
    "##.##.#.",
    "......#T",
]

WALLED = [
    "S.#..",
    "..#.T",
    "###..",
]


def _is_route(maze, path):
    if not path or maze[path[0][0]][path[0][1]] != "S" or maze[path[-1][0]][path[-1][1]] != "T":
        return False
    for (r1, c1), (r2, c2) in zip(path, path[1:]):
        if abs(r1 - r2) + abs(c1 - c2) != 1 or maze[r2][c2] == "#":
            return False
    return True


def test_fewest_moves():
    expect_equal(fewest_moves(SMALL), 15)
    expect_equal(fewest_moves(["ST"]), 1)
    expect_equal(fewest_moves(["S", ".", "T"]), 2)


def test_no_way_through():
    expect_equal(fewest_moves(WALLED), -1)
    expect_equal(route(WALLED), None)


def test_route_is_shortest():
    path = route(SMALL)
    expect_equal(_is_route(SMALL, path), True, "not a route from S to T through open cells")
    expect_equal(len(path) - 1, 15, "route length")


def test_rooms():
    expect_equal(rooms(SMALL), 1)
    expect_equal(rooms(WALLED), 2)
    expect_equal(rooms(["#.#", ".#.", "#.#"]), 4)
    expect_equal(rooms(["###"]), 0)


def test_large_open_grid():
    big = ["." * 300 for _ in range(300)]
    big[0] = "S" + big[0][1:]
    big[299] = big[299][:299] + "T"
    expect_equal(fewest_moves(big), 598)
    expect_equal(len(route(big)), 599)
    expect_equal(rooms(big), 1)


def test_large_winding_grid():
    rows = []
    for r in range(300):
        if r % 2 == 0:
            rows.append("." * 300)
        elif r % 4 == 1:
            rows.append("#" * 299 + ".")
        else:
            rows.append("." + "#" * 299)
    rows[0] = "S" + rows[0][1:]
    rows[299] = rows[299][:299] + "T"
    expect_equal(rooms(rows), 1)
    expect_equal(fewest_moves(rows), 44_850)
`,
        concepts: ["ds.bfs", "ds.dfs", "ds.stacks-queues"],
      },
      solution: `from collections import deque


def _find(maze, mark):
    for r, row in enumerate(maze):
        for c, cell in enumerate(row):
            if cell == mark:
                return (r, c)
    return None


def _neighbours(maze, cell):
    r, c = cell
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(maze) and 0 <= nc < len(maze[nr]) and maze[nr][nc] != "#":
            yield (nr, nc)


def _parents(maze):
    start = _find(maze, "S")
    parent = {start: None}
    queue = deque([start])
    while queue:
        cell = queue.popleft()
        for nxt in _neighbours(maze, cell):
            if nxt not in parent:
                parent[nxt] = cell
                queue.append(nxt)
    return parent


def route(maze):
    parent = _parents(maze)
    target = _find(maze, "T")
    if target not in parent:
        return None
    path = []
    cell = target
    while cell is not None:
        path.append(cell)
        cell = parent[cell]
    return path[::-1]


def fewest_moves(maze):
    path = route(maze)
    return -1 if path is None else len(path) - 1


def rooms(maze):
    seen = set()
    count = 0
    for r, row in enumerate(maze):
        for c, cell in enumerate(row):
            if cell == "#" or (r, c) in seen:
                continue
            count += 1
            seen.add((r, c))
            stack = [(r, c)]
            while stack:
                here = stack.pop()
                for nxt in _neighbours(maze, here):
                    if nxt not in seen:
                        seen.add(nxt)
                        stack.append(nxt)
    return count
`,
    },
    {
      id: "network",
      title: "A network",
      prompt: [
        "Three functions on networks. In the first, a graph is a dictionary from each vertex to a list of `(neighbour, weight)` pairs, one for each edge leading out of it; weights are never negative, and a vertex with no edges out may be missing from the dictionary.",
        "`cheapest(graph, start)` returns a dictionary from every vertex that can be reached from `start` to the least total weight of a path to it, `start` itself at 0. The tests give it a graph of 50,000 vertices.",
        "`connect_cost(n, cables)` is for `n` towns, numbered from 0, and a list of cables that could be laid, each a triple `(cost, a, b)` that joins towns `a` and `b` both ways. It returns the least total cost of cables that join every town to every other, directly or through other towns, or `None` when no choice of cables does. The tests give it 20,000 towns and about 80,000 cables.",
        "`build_order(tasks, needs)` takes a list of tasks and a list of pairs `(first, then)`, each saying that `first` must be done before `then`, and returns a list of every task once, in an order that keeps every pair; any such order will do. When no order keeps every pair it returns `None`. The tests give it 50,000 tasks.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "network.py",
        starterCode: `def cheapest(graph, start):
    return {start: 0}


def connect_cost(n, cables):
    return 0


def build_order(tasks, needs):
    return list(tasks)
`,
        tests: `import random
import time


def test_cheapest_small():
    graph = {
        "A": [("B", 4), ("C", 1)],
        "C": [("B", 2), ("D", 7)],
        "B": [("D", 1)],
        "E": [("A", 1)],
    }
    expect_equal(cheapest(graph, "A"), {"A": 0, "C": 1, "B": 3, "D": 4})
    expect_equal(cheapest(graph, "D"), {"D": 0})
    expect_equal(cheapest({"A": [("B", 0)]}, "A"), {"A": 0, "B": 0})


def test_cheapest_prefers_more_edges_when_they_cost_less():
    graph = {0: [(1, 1), (3, 10)], 1: [(2, 1)], 2: [(3, 1)]}
    expect_equal(cheapest(graph, 0)[3], 3)


def test_cheapest_large_is_quick():
    n = 50_000
    graph = {i: [] for i in range(n)}
    for i in range(n - 1):
        graph[i].append((i + 1, 2))
        if i + 2 < n:
            graph[i].append((i + 2, 3))
        graph[i + 1].append((i, 5))
    start = time.perf_counter()
    dist = cheapest(graph, 0)
    expect_equal(time.perf_counter() - start < 5.0, True, "took too long: keep the frontier in a heap")
    expect_equal(len(dist), n)
    expect_equal([dist[i] for i in (0, 1, 2, 3, 4, 49_999)], [0, 2, 3, 5, 6, 74_999])


def test_connect_cost_small():
    cables = [(4, 0, 1), (1, 1, 2), (3, 0, 2), (2, 2, 3), (5, 1, 3)]
    expect_equal(connect_cost(4, cables), 6)
    expect_equal(connect_cost(1, []), 0)
    expect_equal(connect_cost(3, [(1, 0, 1)]), None)
    expect_equal(connect_cost(2, [(7, 0, 1), (3, 0, 1)]), 3)


def test_connect_cost_large_is_quick():
    rng = random.Random(3)
    n = 20_000
    cables = [(1, i, i + 1) for i in range(n - 1)]
    cables += [(rng.randint(2, 100), rng.randrange(n), rng.randrange(n)) for _ in range(80_000)]
    rng.shuffle(cables)
    start = time.perf_counter()
    expect_equal(connect_cost(n, cables), n - 1)
    expect_equal(time.perf_counter() - start < 5.0, True, "took too long: keep the groups in a union-find")


def check_order(tasks, needs, order):
    expect_equal(sorted(order), sorted(tasks))
    place = {t: i for i, t in enumerate(order)}
    for first, then in needs:
        expect_equal(place[first] < place[then], True, f"{first} must come before {then}")


def test_build_order():
    tasks = ["wash", "dry", "fold", "iron", "pack"]
    needs = [("wash", "dry"), ("dry", "fold"), ("dry", "iron"), ("iron", "pack"), ("fold", "pack")]
    check_order(tasks, needs, build_order(tasks, needs))
    expect_equal(build_order(["a", "b"], []) in (["a", "b"], ["b", "a"]), True)
    expect_equal(build_order(["a", "b", "c"], [("a", "b"), ("b", "c"), ("c", "a")]), None)
    expect_equal(build_order([], []), [])


def test_build_order_large_is_quick():
    rng = random.Random(9)
    n = 50_000
    tasks = list(range(n))
    rng.shuffle(tasks)
    needs = [(i, i + 1) for i in range(n - 1)] + [(i, rng.randrange(i + 1, n)) for i in range(0, n - 1, 3)]
    start = time.perf_counter()
    order = build_order(tasks, needs)
    expect_equal(time.perf_counter() - start < 5.0, True, "took too long: count each task's needs once")
    check_order(tasks, needs, order)
    needs.append((n - 1, 0))
    expect_equal(build_order(tasks, needs), None)
`,
        concepts: ["ds.dijkstra", "ds.union-find", "ds.mst", "ds.topological-sort", "ds.greedy", "ds.heaps"],
      },
      solution: `import heapq
from collections import deque


def cheapest(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    done = set()
    while heap:
        d, v = heapq.heappop(heap)
        if v in done:
            continue
        done.add(v)
        for w, cost in graph.get(v, []):
            if w not in dist or d + cost < dist[w]:
                dist[w] = d + cost
                heapq.heappush(heap, (d + cost, w))
    return dist


def connect_cost(n, cables):
    parent = list(range(n))

    def find(v):
        while parent[v] != v:
            parent[v] = parent[parent[v]]
            v = parent[v]
        return v

    total = 0
    joined = 1
    for cost, a, b in sorted(cables):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += cost
            joined += 1
    return total if joined == n else None


def build_order(tasks, needs):
    waiting = {t: 0 for t in tasks}
    after = {t: [] for t in tasks}
    for first, then in needs:
        after[first].append(then)
        waiting[then] += 1
    ready = deque(t for t in tasks if waiting[t] == 0)
    order = []
    while ready:
        t = ready.popleft()
        order.append(t)
        for u in after[t]:
            waiting[u] -= 1
            if waiting[u] == 0:
                ready.append(u)
    return order if len(order) == len(tasks) else None
`,
    },
    {
      id: "plans",
      title: "Plans",
      prompt: [
        "Three plans, each found by trying choices: two by dynamic programming and one by backtracking. Define three functions.",
        "`cheapest_route(grid)` takes a grid of whole numbers, a list of rows of the same length, at least one row and one column. A route starts at the top left, ends at the bottom right, and moves only right or down; its cost is the sum of every number it passes through, both ends included. The function returns the least cost of any route. The tests give it a grid of 300 by 300, so trying every route is far too slow.",
        "`diff(old, new)` takes two lists of lines and returns a list of lines that turns `old` into `new`: a line kept from both starts with two spaces, a line only in `old` starts with `- `, and a line only in `new` starts with `+ `, each followed by the line itself. Reading the kept and removed lines gives `old`, in order, and reading the kept and added lines gives `new`. It keeps as many lines as possible, so the kept lines are a longest common subsequence of the two lists. The tests give it files of 300 lines.",
        "`seating(n, enemies)` seats guests `0` to `n - 1` in a row so that no two guests who are enemies sit side by side, where `enemies` is a list of pairs `(a, b)` that are enemies of each other. It returns the seating that comes first in order when seatings are compared as lists, so `[0, 2, 1]` comes before `[1, 0, 2]`, or `None` when there is no such seating. Build the row a guest at a time and stop at once when two enemies would sit side by side: one test seats 11 guests where a search that checks only full rows would try millions.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "plans.py",
        starterCode: `def cheapest_route(grid):
    return sum(grid[0]) + sum(row[-1] for row in grid[1:])


def diff(old, new):
    return ["- " + line for line in old] + ["+ " + line for line in new]


def seating(n, enemies):
    return list(range(n))
`,
        tests: `import random
import time


def test_cheapest_route():
    expect_equal(cheapest_route([[5]]), 5)
    expect_equal(cheapest_route([[1, 3, 1], [1, 5, 1], [4, 2, 1]]), 7)
    expect_equal(cheapest_route([[1, 2, 3]]), 6)
    expect_equal(cheapest_route([[1], [2], [3]]), 6)
    expect_equal(cheapest_route([[1, 9, 9], [1, 9, 9], [1, 1, 1]]), 5)


def test_cheapest_route_large_is_quick():
    grid = [[(r * 7 + c * 13) % 10 for c in range(300)] for r in range(300)]
    start = time.perf_counter()
    best = cheapest_route(grid)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: fill a table")
    expect_equal(best, 897)


def apply(old, lines):
    kept_old = [line[2:] for line in lines if line[:2] in ("  ", "- ")]
    made = [line[2:] for line in lines if line[:2] in ("  ", "+ ")]
    return kept_old, made


def check_diff(old, new, kept):
    lines = diff(old, new)
    expect_equal(all(line[:2] in ("  ", "- ", "+ ") for line in lines), True, "each line starts with two spaces, - or +")
    expect_equal(apply(old, lines), (old, new))
    expect_equal(sum(line[:2] == "  " for line in lines), kept, "keep as many lines as possible")


def test_diff():
    check_diff([], [], 0)
    check_diff(["a"], ["a"], 1)
    check_diff(["a", "b", "c"], ["a", "c"], 2)
    check_diff(["a", "b"], ["c", "d"], 0)
    check_diff(list("ABCBDAB"), list("BDCABA"), 4)
    check_diff(["import math", "x = 1", "print(x)"], ["import math", "x = 2", "print(x)", "print(math.pi)"], 2)


def test_diff_long_files():
    rng = random.Random(5)
    old = [f"line {rng.randrange(40)}" for _ in range(300)]
    new = old[:100] + ["inserted"] * 5 + old[120:]
    start = time.perf_counter()
    check_diff(old, new, 280)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long")


def no_enemies_side_by_side(n, enemies, row):
    hate = {(a, b) for a, b in enemies} | {(b, a) for a, b in enemies}
    return sorted(row) == list(range(n)) and all((row[k], row[k + 1]) not in hate for k in range(n - 1))


def test_seating():
    expect_equal(seating(1, []), [0])
    expect_equal(seating(3, []), [0, 1, 2])
    expect_equal(seating(4, [(0, 1), (1, 2), (2, 3)]), [1, 3, 0, 2])
    expect_equal(seating(3, [(0, 1), (1, 2)]), None)
    expect_equal(seating(2, [(0, 1)]), None)


def test_seating_prunes():
    n = 11
    enemies = [(0, g) for g in range(1, 10)] + [(1, 2), (3, 4)]
    start = time.perf_counter()
    row = seating(n, enemies)
    expect_equal(time.perf_counter() - start < 3.0, True, "took too long: stop as soon as two enemies sit side by side")
    expect_equal(no_enemies_side_by_side(n, enemies, row), True)
    expect_equal(row[:2], [0, 10])
`,
        concepts: ["ds.dp", "ds.dp-sequences", "ds.dp-tables", "ds.dp-reconstruction", "ds.backtracking", "ds.pruning"],
      },
      solution: `def cheapest_route(grid):
    rows, cols = len(grid), len(grid[0])
    cost = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                cost[r][c] = grid[0][0]
            elif r == 0:
                cost[r][c] = cost[r][c - 1] + grid[r][c]
            elif c == 0:
                cost[r][c] = cost[r - 1][c] + grid[r][c]
            else:
                cost[r][c] = min(cost[r - 1][c], cost[r][c - 1]) + grid[r][c]
    return cost[rows - 1][cols - 1]


def diff(old, new):
    m, n = len(old), len(new)
    common = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            if old[i] == new[j]:
                common[i][j] = 1 + common[i + 1][j + 1]
            else:
                common[i][j] = max(common[i + 1][j], common[i][j + 1])
    out = []
    i = j = 0
    while i < m or j < n:
        if i < m and j < n and old[i] == new[j]:
            out.append("  " + old[i])
            i, j = i + 1, j + 1
        elif j < n and (i == m or common[i][j + 1] >= common[i + 1][j]):
            out.append("+ " + new[j])
            j += 1
        else:
            out.append("- " + old[i])
            i += 1
    return out


def seating(n, enemies):
    hate = {(a, b) for a, b in enemies} | {(b, a) for a, b in enemies}
    row = []
    used = [False] * n

    def fill():
        if len(row) == n:
            return True
        for g in range(n):
            if used[g] or (row and (row[-1], g) in hate):
                continue
            used[g] = True
            row.append(g)
            if fill():
                return True
            row.pop()
            used[g] = False
        return False

    return list(row) if fill() else None
`,
    },
  ],
};
