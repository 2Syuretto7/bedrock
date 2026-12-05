import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Raising errors, each served as written. */
export const questions = [
  // raise.
  written({
    id: "ra-basic",
    concept: "py.raise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ra-raise",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def price(n):
    if n < 0:
        raise ValueError("no negative prices")
    return n * 2

for n in [3, -1]:
    try:
        print(price(n))
    except ValueError as e:
        print(e)
`,
    },
    key: { kind: "output", expected: "6\nno negative prices" },
    wrong: ["6\n-2", "6\nValueError", "6"],
    explanation:
      "price(3) returns 6. price(-1) raises a ValueError with the message no negative prices, and the except prints that message.",
    hints: ["Which call raises?", "What does printing the error show?"],
  }),
  written({
    id: "ra-stops",
    concept: "py.raise",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-raise",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(x):
    print("start")
    if x < 0:
        raise ValueError("negative")
    print("end")
    return x

try:
    f(-1)
except ValueError as e:
    print(e)
`,
    },
    key: { kind: "output", expected: "start\nnegative" },
    wrong: ["start\nend\nnegative", "negative", "start\nend"],
    explanation:
      'The first print runs before the check. raise stops the function at once, so "end" is never printed, and the except prints the message, negative.',
    hints: ["Which lines of f run before the raise?", "Does anything in f run after the raise?"],
  }),
  written({
    id: "ra-name",
    concept: "py.raise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ra-raise",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def total(xs):
    if not isinstance(xs, list):
        raise TypeError("total needs a list")
    return sum(xs)

print(total((1, 2)))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "NameError", "IndexError"],
    explanation:
      "(1, 2) is a tuple, not a list, so the check raises the error the function names: TypeError, with the message total needs a list.",
    hints: ["Is (1, 2) a list?", "Which error does the raise line make?"],
    run: "error",
  }),
  written({
    id: "ra-message",
    concept: "py.raise",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-check",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def check(age):
    if age < 0:
        raise ValueError(f"bad age {age}")
    return age

try:
    check(-3)
except ValueError as e:
    print("Error:", e)
`,
    },
    key: { kind: "output", expected: "Error: bad age -3" },
    wrong: ["Error: bad age {age}", "Error: ValueError", "Error: -3"],
    explanation: "The f-string fills in the age, so the message is bad age -3, and the except prints it after Error:.",
    hints: ["What does the f-string make of the message?", "What does printing e show?"],
  }),
  written({
    id: "ra-unset",
    concept: "py.raise",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ra-check",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def g(n):
    if n == 0:
        raise ValueError("zero")
    return 10 // n

result = "unset"
try:
    result = g(0)
except ValueError:
    print("caught")
print(result)
`,
    },
    key: { kind: "output", expected: "caught\nunset" },
    wrong: ["caught\nNone", "caught\n0", "unset"],
    explanation:
      "g(0) raises, so it gives back no value and the assignment never happens. result keeps what it held, unset.",
    hints: ["Does a call that raises give back any value?", "Does the assignment to result happen?"],
  }),
  written({
    id: "ra-count",
    concept: "py.raise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ra-check",
    prompt: "What number does `total` hold after this runs?",
    question: {
      kind: "number",
      code: `def score(x):
    if x > 10:
        raise ValueError("too big")
    if x < 0:
        raise ValueError("too small")
    return x * x

total = 0
for x in [3, 12, -1, 4, 10]:
    try:
        total += score(x)
    except ValueError:
        total += 1
`,
    },
    key: { kind: "number", value: 127 },
    explanation:
      "3, 4 and 10 pass both checks and add 9, 16 and 100. 12 and -1 each raise, and the except adds 1 for each. So total is 9 + 1 + 1 + 16 + 100 = 127.",
    hints: ["Which of the numbers pass both checks?", "What does the except add for each that does not?"],
    run: { value: "total" },
  }),
  written({
    id: "ra-doubling",
    concept: "py.raise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ra-raise",
    prompt: "What number does `t` hold after this runs?",
    question: {
      kind: "number",
      code: `import math

def doubling_time(rate):
    if rate <= 0:
        raise ValueError("rate must be positive")
    return math.log(2) / math.log(1 + rate)

t = -1
for rate in [0, 1, -0.5]:
    try:
        t = doubling_time(rate)
    except ValueError:
        pass
`,
    },
    key: { kind: "number", value: 1 },
    explanation:
      "Rates 0 and -0.5 raise, so they leave t as it was. A rate of 1 doubles each year, so its doubling time is ln 2 / ln 2 = 1, and t is 1 at the end.",
    hints: [
      "Which rates raise, and which give a time?",
      "For the rate that does not raise, what is ln 2 / ln(1 + rate)?",
    ],
    run: { value: "t" },
  }),
  written({
    id: "ra-write-mean",
    concept: "py.raise",
    mode: "reasoning",
    difficulty: 0,
    slot: "ra-write",
    prompt:
      'Define `mean(xs)` that returns the mean of the list `xs`, and raises a ValueError with the message `"mean of an empty list"` when the list is empty.',
    question: {
      kind: "code",
      fileName: "mean.py",
      starterCode: `def mean(xs):
    return sum(xs) / len(xs)
`,
      tests: `def test_mean():
    expect_equal(mean([2, 4, 9]), 5.0)
    expect_equal(mean([7]), 7.0)


def test_empty_raises():
    with expect_raises(ValueError):
        mean([])


def test_message():
    try:
        mean([])
    except ValueError as e:
        expect_equal(str(e), "mean of an empty list")
`,
    },
    solution: `def mean(xs):
    if len(xs) == 0:
        raise ValueError("mean of an empty list")
    return sum(xs) / len(xs)
`,
    hints: [
      "Check for the empty list first, before dividing.",
      'raise ValueError("...") stops the function with that message.',
    ],
  }),
  written({
    id: "ra-write-percent",
    concept: "py.raise",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ra-write",
    prompt:
      "Define `percent(part, whole)` that returns `part` as a percentage of `whole`, such as `percent(3, 12)` giving `25.0`. Raise a ValueError when `whole` is 0 or less, and another when `part` is less than 0 or more than `whole`.",
    question: {
      kind: "code",
      fileName: "percent.py",
      starterCode: `def percent(part, whole):
    return 100 * part / whole
`,
      tests: `def test_percent():
    expect_equal(percent(3, 12), 25.0)
    expect_equal(percent(0, 5), 0.0)
    expect_equal(percent(5, 5), 100.0)


def test_bad_whole():
    with expect_raises(ValueError):
        percent(1, 0)
    with expect_raises(ValueError):
        percent(1, -4)


def test_bad_part():
    with expect_raises(ValueError):
        percent(-1, 10)
    with expect_raises(ValueError):
        percent(11, 10)
`,
    },
    solution: `def percent(part, whole):
    if whole <= 0:
        raise ValueError("whole must be positive")
    if part < 0 or part > whole:
        raise ValueError("part must be from 0 to whole")
    return 100 * part / whole
`,
    hints: [
      "Two checks at the top, each raising.",
      "Without the first check, percent(1, 0) would raise ZeroDivisionError instead.",
    ],
  }),

  // How errors travel.
  written({
    id: "pg-up",
    concept: "py.propagation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ra-travel",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def c():
    print("c")
    raise ValueError("x")

def b():
    print("b")
    c()
    print("b again")

try:
    b()
    print("after b")
except ValueError:
    print("caught")
`,
    },
    key: { kind: "output", expected: "b\nc\ncaught" },
    wrong: ["b\nc\nb again\ncaught", "b\nc\nb again\nafter b", "c\ncaught"],
    explanation:
      'c raises and does not catch, so the error goes back to b, which does not catch it either: "b again" never prints. It reaches the try around b(), which skips "after b" and prints caught.',
    hints: ["Does b catch the error?", "Which lines after a call that raised still run?"],
  }),
  written({
    id: "pg-wrong-except",
    concept: "py.propagation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-chain",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def lookup(d, k):
    return d[k]

def price(item):
    try:
        return lookup({"tea": 20}, item)
    except ValueError:
        return 0

print(price("milk"))
`,
    },
    key: { kind: "word", expected: "KeyError" },
    wrong: ["ValueError", "NameError", "TypeError"],
    explanation:
      'd["milk"] raises KeyError in lookup. price catches only ValueError, so the KeyError goes on up and stops the program.',
    hints: ["Which error does a missing key raise?", "Does price's except name that error?"],
    run: "error",
  }),
  written({
    id: "pg-nearest",
    concept: "py.propagation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ra-chain",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def inner():
    raise ValueError("x")

def outer():
    try:
        inner()
    except ValueError:
        print("outer caught")
    print("outer done")

try:
    outer()
except ValueError:
    print("program caught")
print("end")
`,
    },
    key: { kind: "output", expected: "outer caught\nouter done\nend" },
    wrong: ["outer caught\nprogram caught\nend", "program caught\nend", "outer caught\nend"],
    explanation:
      "outer catches the error first, so it goes no further: outer carries on and prints outer done, and the program's except never runs.",
    hints: ["Which try is nearest the raise?", "Once an error is caught, does it go on up?"],
  }),
  written({
    id: "pg-line",
    concept: "py.propagation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ra-travel",
    prompt:
      "This program stops with an error. On which line is the step that raised it, the last one its traceback lists?",
    question: {
      kind: "number",
      code: `def to_cm(inches):
    if inches < 0:
        raise ValueError("negative length")
    return inches * 2.54

def total(lengths):
    return sum([to_cm(x) for x in lengths])

print(total([3, -2]))
`,
    },
    key: { kind: "number", value: 3 },
    wrong: ["9", "7", "2"],
    explanation:
      "The traceback lists line 9, which called total, then line 7, which called to_cm, then line 3, where the raise is. The last of them, line 3, raised the error.",
    hints: ["Which function finds the negative length?", "The last call in a traceback is where the error began."],
    run: "line",
  }),
  written({
    id: "pg-finally",
    concept: "py.propagation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ra-chain",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def inner():
    try:
        raise ValueError("x")
    finally:
        print("inner tidy")

def outer():
    inner()
    print("outer done")

try:
    outer()
except ValueError:
    print("caught")
`,
    },
    key: { kind: "output", expected: "inner tidy\ncaught" },
    explanation:
      "inner has no except, so the error is not caught there, but finally runs as it leaves. outer does not catch it and stops before outer done, and the program's try catches it.",
    hints: ["Does finally run when the error is not caught?", "Does outer catch it?"],
  }),
  written({
    id: "pg-loop",
    concept: "py.propagation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ra-travel",
    prompt: "What number does `done` hold after this runs?",
    question: {
      kind: "number",
      code: `def check(x):
    if x % 3 == 0:
        raise ValueError("multiple of 3")
    return x

done = 0
try:
    for x in [1, 2, 3, 4, 5]:
        check(x)
        done += 1
except ValueError:
    done += 10
`,
    },
    key: { kind: "number", value: 12 },
    explanation:
      "1 and 2 pass, so done is 2. check(3) raises, and the try is around the whole loop, so the loop stops there and 4 and 5 are never checked. The except adds 10: done is 12.",
    hints: ["Is the try inside the loop or around it?", "Does the loop go on after the error is caught?"],
    run: { value: "done" },
  }),
  written({
    id: "pg-two-finallys",
    concept: "py.propagation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ra-chain",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def a():
    try:
        b()
    finally:
        print("a tidy")

def b():
    try:
        raise KeyError("k")
    except ValueError:
        print("b caught")
    finally:
        print("b tidy")

try:
    a()
except KeyError:
    print("program caught")
`,
    },
    key: { kind: "output", expected: "b tidy\na tidy\nprogram caught" },
    explanation:
      "b's except names ValueError, so the KeyError is not caught there, but b's finally runs as the error leaves. a has no except either, so its finally runs as the error leaves a, and the program's try catches it.",
    hints: ["Which except names KeyError?", "In which order does the error leave b and a?"],
  }),
  written({
    id: "pg-write-total",
    concept: "py.propagation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ra-write",
    prompt:
      'The function `parse_size` turns a text such as `"3 MB"` into kilobytes, and raises ValueError for a text it cannot read. Define `total_kb(texts)` that adds up the kilobytes of the texts `parse_size` can read, and skips the others. `total_kb(["3 MB", "200 KB", "big", "5 GB"])` is `3200`.',
    question: {
      kind: "code",
      fileName: "sizes.py",
      starterCode: `def parse_size(text):
    number, unit = text.split()
    if unit not in ("KB", "MB"):
        raise ValueError(f"unknown unit {unit}")
    if unit == "MB":
        return int(number) * 1000
    return int(number)


def total_kb(texts):
    return 0
`,
      tests: `def test_example():
    expect_equal(total_kb(["3 MB", "200 KB", "big", "5 GB"]), 3200)


def test_bad_numbers_skipped():
    expect_equal(total_kb(["x KB", "7 KB", "1 2 MB"]), 7)


def test_empty():
    expect_equal(total_kb([]), 0)
`,
    },
    solution: `def parse_size(text):
    number, unit = text.split()
    if unit not in ("KB", "MB"):
        raise ValueError(f"unknown unit {unit}")
    if unit == "MB":
        return int(number) * 1000
    return int(number)


def total_kb(texts):
    kb = 0
    for text in texts:
        try:
            kb += parse_size(text)
        except ValueError:  # parse_size could not read it
            pass
    return kb
`,
    hints: [
      "Every way parse_size fails raises ValueError, whether its own raise or a step inside it.",
      "Catch it around each call, inside the loop, so one bad text does not stop the rest.",
    ],
  }),
  written({
    id: "pg-write-first-error",
    concept: "py.propagation",
    mode: "reasoning",
    difficulty: 1,
    slot: "ra-write",
    prompt:
      'The function `check_row(row)` raises ValueError when a row of marks is not right. Define `first_error(rows)` that returns the message of the first row that fails as `"row N: message"`, counting rows from 1, or `"all good"` when none fails. `first_error([[5, 7], [], [3]])` is `"row 2: empty row"`.',
    question: {
      kind: "code",
      fileName: "rows.py",
      starterCode: `def check_row(row):
    if len(row) == 0:
        raise ValueError("empty row")
    for mark in row:
        if mark < 0 or mark > 10:
            raise ValueError(f"mark {mark} out of range")


def first_error(rows):
    return "all good"
`,
      tests: `def test_example():
    expect_equal(first_error([[5, 7], [], [3]]), "row 2: empty row")


def test_mark_out_of_range():
    expect_equal(first_error([[1], [4, 12, -1]]), "row 2: mark 12 out of range")


def test_all_good():
    expect_equal(first_error([[0, 10], [5]]), "all good")
    expect_equal(first_error([]), "all good")
`,
    },
    solution: `def check_row(row):
    if len(row) == 0:
        raise ValueError("empty row")
    for mark in row:
        if mark < 0 or mark > 10:
            raise ValueError(f"mark {mark} out of range")


def first_error(rows):
    for i, row in enumerate(rows):
        try:
            check_row(row)
        except ValueError as problem:
            return f"row {i + 1}: {problem}"
    return "all good"
`,
    hints: [
      "Loop over the rows with their numbers, calling check_row on each.",
      "Name the error in the except line with as, and return from inside the except.",
    ],
  }),
];
