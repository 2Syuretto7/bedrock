import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Data structures and algorithms: four
 * programs, each marked by its tests, as the module's code questions are:
 * binary searches that look at a few dozen items of a million, a stable
 * merge sort that counts inversions, a scheduler on a heap with undo and
 * redo on two stacks, and a maze searched breadth first and depth first.
 */
export const software2: CapstoneSpec = {
  id: "software-2",
  kind: "mini",
  title: "A search, a sort, a scheduler and a maze",
  module: "software-2",
  closes: [
    "ds.running-time",
    "ds.big-o",
    "ds.binary-search",
    "ds.bisect",
    "ds.quadratic-sorts",
    "ds.merge-sort",
    "ds.stacks-queues",
    "ds.heaps",
    "ds.bfs",
    "ds.dfs",
  ],
  minutes: 100,
  dek: "Write binary searches that look at a few dozen items of a million, a stable merge sort that counts inversions as it merges, a scheduler on a heap with undo and redo, and a maze solved by breadth-first search, its rooms counted without recursion.",
  brief: [
    "This mini-capstone closes the Data structures and algorithms module. It asks you to write, unaided, four programs that use what the module taught: running time and big O, binary search and the bisect module, quadratic sorts and merge sort, stacks, queues and heaps, and breadth-first and depth-first search.",
    "There are four parts:",
    [
      "1. **Searching sorted data.** Binary searches for a position, a count and the least speed that is fast enough, each looking at a few dozen items of a million.",
      "2. **Sorting by merging.** A stable merge sort within its bound on comparisons, inversions counted as it merges, and a leaderboard.",
      "3. **A scheduler.** A priority queue on a heap, the smallest few of a stream too long to hold, and undo and redo with two stacks.",
      "4. **A maze.** The fewest moves and a shortest route by breadth-first search, and the rooms of a maze too large to search by recursion.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "search",
      title: "Searching sorted data",
      prompt: [
        "Each function here searches by halving, so that its time grows with the logarithm of the length rather than the length itself. You may write the halving yourself or use the `bisect` module. The tests hand the first two functions a sorted sequence of a million items that counts every item looked at.",
        "`first_at_least(xs, target)` takes a list `xs` sorted from smallest to largest and returns the first position `i` with `xs[i] >= target`, or `len(xs)` when there is none. It may look at no more than 25 items of a million.",
        "`count_between(xs, low, high)` returns how many items of the sorted list `xs` lie between `low` and `high`, both included, or 0 when `low` is greater than `high`. It may look at no more than 50 items of a million.",
        "`least_speed(boxes, hours)` is for a sorter who works through boxes of letters, one box at a time. At a speed of `k` letters an hour, a box of `p` letters takes `p / k` hours rounded up to a whole number, since the sorter starts the next box only on the next hour. `boxes` is a list of the boxes' sizes, each a positive whole number, and `hours` is at least the number of boxes. The function returns the least whole-number speed at which every box is sorted within `hours` hours. A box can hold a billion letters, so trying every speed in turn is far too slow; but a speed that is fast enough stays fast enough when it rises, so the least one can be found by halving.",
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
`,
        tests: `class Shelf:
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
`,
        concepts: ["ds.binary-search", "ds.bisect", "ds.big-o"],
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
        concepts: ["ds.merge-sort", "ds.quadratic-sorts", "ds.running-time"],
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
        concepts: ["ds.heaps", "ds.stacks-queues"],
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
  ],
};
