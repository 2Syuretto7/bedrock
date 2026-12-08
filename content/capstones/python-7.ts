import type { CapstoneSpec } from "./types";

/**
 * Mini-capstone for Tracing and debugging: four small programs.
 * Two hand the learner code with bugs that raise no error, to find and put
 * right; one keeps an invariant with asserts and records the state of a
 * loop; one narrows a failure down by halving and shrinks a failing input.
 */
export const python7: CapstoneSpec = {
  id: "python-7",
  kind: "mini",
  title: "Bugs found and put right",
  module: "python-7",
  closes: [
    "py.program-state",
    "py.invariants",
    "py.off-by-one",
    "py.edge-cases",
    "py.print-debugging",
    "py.assertions",
    "py.bisect-debugging",
    "py.minimal-case",
    "py.silent-bugs",
    "py.shared-state",
  ],
  minutes: 100,
  dek: "Put right a scoreboard whose bugs raise no error, find a square root by halving with its invariant checked by asserts, find the first bad version in twenty checks and shrink a failing input, and untangle lists that are shared when they should not be.",
  brief: [
    "This mini-capstone closes the Tracing and debugging module. It asks you to do, unaided, what the module taught: follow the state of a program through a loop, keep a loop honest with an invariant and asserts, find the off-by-one errors and the edge cases where bugs hide, see what a value really is with a probe, narrow a failure down by halving, shrink a failing input to its smallest, and put right the bugs that give a wrong answer with no error, shared lists among them.",
    "There are four parts:",
    [
      "1. **A scoreboard that is quietly wrong.** Three functions, each with a bug that raises no error, to find and fix.",
      "2. **A square root by halving.** A whole-number square root found by halving a range, with an invariant that the loop keeps, checked by asserts, and the state of the loop at every pass.",
      "3. **Narrowing a failure down.** The first bad version found in a handful of checks, and a failing input shrunk until nothing in it can go.",
      "4. **Lists that are shared.** A default list, a list changed while a loop walks it and a grid of rows that are one row, put right, and a probe that shows a value as it really is.",
    ].join("\n"),
    "Set aside about an hour and forty minutes. Your programs save as you write, so you can leave and come back. Each part shows the tests it must pass, and **Run tests** runs them as often as you like. Parts 1 and 4 start from code with bugs in it: run the tests first to see what goes wrong, and add probes and asserts of your own while you look, taking out any probe that prints before you submit, as the tests check what the program prints. The tests call your functions directly, so each must keep exactly the name and parameters the part gives it, and must return its answer rather than print it.",
    "**How it is marked.** When you submit, every program's tests run once more on the code you submit. A part passes when all its tests pass, and the capstone passes when every part does.",
    "**If it does not pass yet.** You see which tests failed, part by part, and you can revise and submit again, up to two times. The ideas behind a program that fell short go back into review either way, so Learn helps you make them solid.",
    "**Help.** The tutor gives hints only. It can point you to the idea that matters or suggest an approach, and it never writes any of your code.",
  ].join("\n\n"),
  parts: [
    {
      id: "scoreboard",
      title: "A scoreboard that is quietly wrong",
      prompt: [
        "The starter code holds three functions for a scoreboard. Each runs without an error and gives a wrong answer for some input. Find each bug and fix it, so that:",
        [
          "- `window_sums(xs, k)` returns the sums of every run of `k` neighbouring values in the list `xs`, in order, so `window_sums([1, 2, 3, 4], 2)` is `[3, 5, 7]`. When `xs` has fewer than `k` values it returns `[]`.",
          "- `best_score(scores)` returns the highest score in the list, negative scores included. For an empty list it raises a `ValueError` with the message `no scores`.",
          '- `total_points(lines)` takes lines such as `"ana,12"`, a name and a whole number of points, and returns the total of the points. For no lines it returns 0.',
        ].join("\n"),
        'Then print `window_sums([5, 1, 4, 2], 3)`, `best_score([-4, -2, -9])` and `total_points(["ana,12", "ben,30"])`, one to a line:',
        "```\n[10, 7]\n-2\n42\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "scoreboard.py",
        starterCode: `def window_sums(xs, k):
    sums = []
    for i in range(len(xs) - k):
        sums.append(sum(xs[i:i + k]))
    return sums


def best_score(scores):
    best = 0
    for score in scores:
        if score > best:
            best = score
    return best


def total_points(lines):
    total = 0
    for line in lines:
        name, points = line.split(",")
        total = int(points)
    return total
`,
        tests: `def test_window_sums():
    expect_equal(window_sums([1, 2, 3, 4], 2), [3, 5, 7])
    expect_equal(window_sums([4, 5, 6], 1), [4, 5, 6])


def test_window_as_long_as_the_list():
    expect_equal(window_sums([1, 2, 3], 3), [6])
    expect_equal(window_sums([1, 2], 3), [])
    expect_equal(window_sums([], 1), [])


def test_best_score():
    expect_equal(best_score([3, 9, 2]), 9)
    expect_equal(best_score([7]), 7)
    expect_equal(best_score([-4, -2, -9]), -2)


def test_no_scores():
    try:
        best_score([])
    except ValueError as problem:
        expect_equal(str(problem), "no scores")
    else:
        expect_equal("no error", "ValueError")


def test_total_points():
    expect_equal(total_points(["ana,12", "ben,30", "cy,5"]), 47)
    expect_equal(total_points(["ana,12"]), 12)
    expect_equal(total_points([]), 0)


def test_line():
    expect_equal(output(), "[10, 7]\\n-2\\n42\\n")
`,
        concepts: ["py.off-by-one", "py.edge-cases", "py.silent-bugs"],
      },
      solution: `def window_sums(xs, k):
    sums = []
    for i in range(len(xs) - k + 1):
        sums.append(sum(xs[i:i + k]))
    return sums


def best_score(scores):
    if len(scores) == 0:
        raise ValueError("no scores")
    best = scores[0]
    for score in scores:
        if score > best:
            best = score
    return best


def total_points(lines):
    total = 0
    for line in lines:
        name, points = line.split(",")
        total += int(points)
    return total


print(window_sums([5, 1, 4, 2], 3))
print(best_score([-4, -2, -9]))
print(total_points(["ana,12", "ben,30"]))
`,
    },
    {
      id: "square-root",
      title: "A square root by halving",
      prompt: [
        "The whole-number square root of a whole number `n`, 0 or more, is the largest whole number `r` with `r * r <= n`: it is 3 for 10, and 4 for 16. Find it by halving, keeping two names, `low` and `high`, with this invariant true at the start of every pass of the loop:",
        "```\nlow * low <= n < high * high\n```",
        "Start with `low = 0` and `high = n + 1`, which makes it true. While `high - low` is more than 1, take `middle = (low + high) // 2`: if `middle * middle <= n`, set `low` to `middle`, and otherwise set `high` to `middle`. When the loop ends, `high` is `low + 1`, so the invariant says `low` is the answer. Write two functions, without `math` and without `** 0.5`:",
        [
          "- `root_steps(n)` returns the list of pairs `(low, high)` the loop holds, from the first pair to the last, so `root_steps(10)` is `[(0, 11), (0, 5), (2, 5), (3, 5), (3, 4)]`. Before anything else it checks with `assert` that `n` is an int, and only then that it is 0 or more, both with the message `n must be a whole number, 0 or more`; and at the start of every pass it checks the invariant with `assert`, with the message `invariant broken`.",
          "- `whole_root(n)` returns the whole-number square root of `n`, found with `root_steps`.",
        ].join("\n"),
        "Then print `whole_root(10)`, `whole_root(16)` and `whole_root(99)`, separated by spaces: `3 4 9`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "square_root.py",
        starterCode: `def root_steps(n):
    return []


def whole_root(n):
    return 0
`,
        tests: `def message(n):
    try:
        root_steps(n)
    except AssertionError as problem:
        return str(problem)
    return "no AssertionError"


def test_the_steps():
    expect_equal(root_steps(10), [(0, 11), (0, 5), (2, 5), (3, 5), (3, 4)])
    expect_equal(root_steps(0), [(0, 1)])
    expect_equal(root_steps(1), [(0, 2), (1, 2)])


def test_whole_root():
    for n, r in [(0, 0), (1, 1), (3, 1), (4, 2), (10, 3), (16, 4), (24, 4), (25, 5), (99, 9), (100, 10)]:
        expect_equal(whole_root(n), r, f"whole_root({n})")


def test_a_large_number_in_few_steps():
    n = (10 ** 15 + 1) ** 2
    expect_equal(whole_root(n), 10 ** 15 + 1)
    expect_equal(whole_root(n - 1), 10 ** 15)
    expect_equal(len(root_steps(n)) < 120, True, "more than 120 pairs: is the range halved each pass?")


def test_the_input_is_checked():
    expect_equal(message(-1), "n must be a whole number, 0 or more")
    expect_equal(message(2.5), "n must be a whole number, 0 or more")
    expect_equal(message("9"), "n must be a whole number, 0 or more")


def test_line():
    expect_equal(output(), "3 4 9\\n")
`,
        concepts: ["py.invariants", "py.assertions", "py.program-state", "py.off-by-one"],
      },
      solution: `def root_steps(n):
    assert isinstance(n, int) and n >= 0, "n must be a whole number, 0 or more"
    low, high = 0, n + 1
    steps = [(low, high)]
    while high - low > 1:
        assert low * low <= n < high * high, "invariant broken"
        middle = (low + high) // 2
        if middle * middle <= n:
            low = middle
        else:
            high = middle
        steps.append((low, high))
    return steps


def whole_root(n):
    return root_steps(n)[-1][0]


print(whole_root(10), whole_root(16), whole_root(99))
`,
    },
    {
      id: "narrowing",
      title: "Narrowing a failure down",
      prompt: [
        "A program has versions numbered 0 to `n - 1`. Version 0 works, the last version is broken, and once a version is broken every later one is too. Calling `is_bad(v)` builds and tests version `v`, which is slow, and returns `True` when it is broken. Write two functions:",
        [
          "- `first_bad(n, is_bad)` returns the number of the first broken version. Halve the range each time, keeping a version known to work and one known to be broken, so that it calls `is_bad` no more than 20 times even when `n` is a million. It may take for granted that version 0 works and version `n - 1` is broken, without calling `is_bad` on them.",
          "- `shrink(items, fails)` takes a list `items` for which `fails(items)` is `True`, and returns a list, no longer than `items`, that still fails and from which no single item can be taken without it passing. Try taking out each item in turn, from the first; when the list without it still fails, keep that shorter list and go on trying from the same place; stop when a whole round takes nothing out. It returns a new list and must leave `items` as it was.",
        ].join("\n"),
        "Then print `first_bad(100, lambda v: v >= 37)` and `shrink([4, 8, 15, 16, 23, 42], lambda xs: 8 in xs and 23 in xs)`, separated by a space: `37 [8, 23]`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "narrowing.py",
        starterCode: `def first_bad(n, is_bad):
    return 0


def shrink(items, fails):
    return items
`,
        tests: `def counted(first):
    calls = []

    def is_bad(v):
        calls.append(v)
        return v >= first

    return is_bad, calls


def test_first_bad():
    for n, first in [(2, 1), (3, 1), (3, 2), (10, 5), (100, 37), (100, 99), (1000, 1)]:
        is_bad, calls = counted(first)
        expect_equal(first_bad(n, is_bad), first, f"first_bad({n}) with {first} the first broken")


def test_twenty_checks_at_most():
    for first in [1, 2, 500000, 999998, 999999]:
        is_bad, calls = counted(first)
        expect_equal(first_bad(1000000, is_bad), first)
        expect_equal(len(calls) <= 20, True, f"is_bad was called {len(calls)} times")


def minimal(result, fails):
    if not fails(result):
        return False
    return all(not fails(result[:i] + result[i + 1:]) for i in range(len(result)))


def test_shrink_to_what_matters():
    fails = lambda xs: 8 in xs and 23 in xs
    expect_equal(shrink([4, 8, 15, 16, 23, 42], fails), [8, 23])
    fails = lambda xs: sum(xs) > 10
    result = shrink([4, 4, 4, 4, 1], fails)
    expect_equal(minimal(result, fails), True, f"{result} still fails with an item taken out")
    expect_equal(sorted(result), [4, 4, 4])


def test_shrink_keeps_the_order():
    fails = lambda xs: any(a > b for a, b in zip(xs, xs[1:]))
    result = shrink([1, 2, 9, 3, 4, 5], fails)
    expect_equal(minimal(result, fails), True, f"{result} is not as small as it can be")
    expect_equal(len(result), 2)
    expect_equal(result[0] > result[1], True)


def test_shrink_leaves_the_input_alone():
    items = [1, 2, 3, 4]
    result = shrink(items, lambda xs: 3 in xs)
    expect_equal(result, [3])
    expect_equal(items, [1, 2, 3, 4])
    single = [3]
    expect_equal(shrink(single, lambda xs: 3 in xs), [3])


def test_line():
    expect_equal(output(), "37 [8, 23]\\n")
`,
        concepts: ["py.bisect-debugging", "py.minimal-case", "py.shared-state", "py.edge-cases"],
      },
      solution: `def first_bad(n, is_bad):
    good, bad = 0, n - 1
    while bad - good > 1:
        middle = (good + bad) // 2
        if is_bad(middle):
            bad = middle
        else:
            good = middle
    return bad


def shrink(items, fails):
    current = list(items)
    changed = True
    while changed:
        changed = False
        i = 0
        while i < len(current):
            smaller = current[:i] + current[i + 1:]
            if fails(smaller):
                current = smaller
                changed = True
            else:
                i += 1
    return current


print(first_bad(100, lambda v: v >= 37), shrink([4, 8, 15, 16, 23, 42], lambda xs: 8 in xs and 23 in xs))
`,
    },
    {
      id: "shared-lists",
      title: "Lists that are shared",
      prompt: [
        "The starter code holds four functions. Three of them share a list where they should not, and the fourth hides what a value really is. Fix each, so that:",
        [
          "- `add_reading(value, readings)`, where `readings` may be left out, adds `value` to the end of the list `readings` and returns it. Called without a list, it starts a new one every time, so `add_reading(1)` and then `add_reading(2)` give `[1]` and `[2]`.",
          "- `without_negatives(values)` returns a new list of the values in `values` that are 0 or more, in order, and leaves `values` as it was.",
          "- `blank_grid(rows, cols)` returns a grid of `rows` lists, each of `cols` zeros, so that setting one cell changes that cell only.",
          '- `probe(name, value)` returns a line that shows the value as `repr` shows it, and its type\'s name, so `probe("x", "7")` is `x = \'7\' (str)` and `probe("n", 7)` is `n = 7 (int)`.',
        ].join("\n"),
        'Then print `probe("total", "12")` and `without_negatives([3, -1, -2, 4])`, one to a line:',
        "```\ntotal = '12' (str)\n[3, 4]\n```",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "shared_lists.py",
        starterCode: `def add_reading(value, readings=[]):
    readings.append(value)
    return readings


def without_negatives(values):
    for value in values:
        if value < 0:
            values.remove(value)
    return values


def blank_grid(rows, cols):
    return [[0] * cols] * rows


def probe(name, value):
    return f"{name} = {value}"
`,
        tests: `def test_a_new_list_each_call():
    expect_equal(add_reading(1), [1])
    expect_equal(add_reading(2), [2])
    mine = [5]
    expect_equal(add_reading(6, mine), [5, 6])
    expect_equal(mine, [5, 6])


def test_without_negatives():
    values = [3, -1, -2, 4, -5]
    expect_equal(without_negatives(values), [3, 4])
    expect_equal(values, [3, -1, -2, 4, -5])
    expect_equal(without_negatives([-1, -1, 0]), [0])
    expect_equal(without_negatives([]), [])


def test_each_cell_is_its_own():
    grid = blank_grid(3, 2)
    grid[0][1] = 9
    expect_equal(grid, [[0, 9], [0, 0], [0, 0]])
    expect_equal(blank_grid(0, 4), [])


def test_probe():
    expect_equal(probe("x", "7"), "x = '7' (str)")
    expect_equal(probe("n", 7), "n = 7 (int)")
    expect_equal(probe("gap", " "), "gap = ' ' (str)")
    expect_equal(probe("xs", [1, "2"]), "xs = [1, '2'] (list)")
    expect_equal(probe("v", None), "v = None (NoneType)")


def test_line():
    expect_equal(output(), "total = '12' (str)\\n[3, 4]\\n")
`,
        concepts: ["py.shared-state", "py.print-debugging", "py.silent-bugs"],
      },
      solution: `def add_reading(value, readings=None):
    if readings is None:
        readings = []
    readings.append(value)
    return readings


def without_negatives(values):
    return [value for value in values if value >= 0]


def blank_grid(rows, cols):
    return [[0] * cols for _ in range(rows)]


def probe(name, value):
    return f"{name} = {value!r} ({type(value).__name__})"


print(probe("total", "12"))
print(without_negatives([3, -1, -2, 4]))
`,
    },
  ],
};
