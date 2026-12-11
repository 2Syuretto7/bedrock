import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Off by one, each served as written. */
export const questions = [
  // Off-by-one errors.
  written({
    id: "ob-short",
    concept: "py.off-by-one",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ob-range",
    prompt: "The programmer meant to print every item. What does this program print?",
    question: {
      kind: "output",
      code: lines(['xs = ["red", "green", "blue", "gold"]', "for i in range(len(xs) - 1):", "    print(xs[i])"]),
    },
    key: { kind: "output", expected: "red\ngreen\nblue" },
    wrong: ["red\ngreen\nblue\ngold", "green\nblue\ngold", "red\ngreen"],
    explanation:
      "len(xs) - 1 is 3, so range gives 0, 1 and 2: the last index, 3, is never visited, and gold is left out with no error.",
    hints: ["What is len(xs) - 1?", "range stops before its stop."],
  }),
  written({
    id: "ob-past-end",
    concept: "py.off-by-one",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ob-range",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: lines([
        "xs = [3, 1, 4, 1, 5]",
        "total = 0",
        "for i in range(len(xs) + 1):",
        "    total += xs[i]",
        "print(total)",
      ]),
    },
    key: { kind: "word", expected: "IndexError" },
    wrong: ["ValueError", "TypeError", "KeyError"],
    explanation:
      "The range gives 0 to 5, and a list of five has indexes 0 to 4. On the last pass xs[5] is one past the end, which raises IndexError.",
    hints: ["Which indexes does a list of five have?", "What is the last number the range gives?"],
    run: "error",
  }),
  written({
    id: "ob-range-count",
    concept: "py.off-by-one",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ob-fence",
    prompt: "How many numbers does `range(14, 41)` give?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    wrong: ["26", "28", "41"],
    explanation: "range(a, b) gives b − a numbers, from a up to b − 1: 41 − 14 = 27, from 14 to 40.",
    hints: ["Is 41 one of them?", "range(a, b) gives b − a numbers."],
    check: "len(range(14, 41))",
  }),
  written({
    id: "ob-while-order",
    concept: "py.off-by-one",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ob-fence",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["n = 1", "while n <= 4:", "    print(n)", "    n += 1"]) },
    key: { kind: "output", expected: "1\n2\n3\n4" },
    wrong: ["1\n2\n3", "2\n3\n4\n5", "1\n2\n3\n4\n5"],
    explanation:
      "The print comes before the change, so each pass prints n and then adds 1. The test n <= 4 lets 4 in, and stops once n is 5.",
    hints: ["Does the print come before or after n += 1?", "Does <= 4 let 4 through?"],
  }),
  written({
    id: "ob-last-three",
    concept: "py.off-by-one",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ob-range",
    prompt: "The programmer wanted the last three scores. What does this program print?",
    question: { kind: "output", code: lines(["scores = [12, 17, 9, 14, 20, 11]", "print(scores[-3:-1])"]) },
    key: { kind: "output", expected: "[14, 20]" },
    wrong: ["[14, 20, 11]", "[9, 14, 20]", "[20, 11]"],
    explanation:
      "A slice stops before its stop, so -3:-1 takes index -3 and -2, 14 and 20, and leaves out the last score. scores[-3:] takes all three.",
    hints: ["Which item is at index -1?", "Does a slice include its stop?"],
  }),
  written({
    id: "ob-lessons",
    concept: "py.off-by-one",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ob-fence",
    prompt:
      "A course has a class every third day, from day 5 to day 41 of the term, both days included. How many classes are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    explanation:
      "From 5 to 41 is 36 days, which is 12 gaps of 3. There is one more class than gap, so 13: the days 5, 8, 11 and so on up to 41.",
    hints: ["How many gaps of 3 fit between day 5 and day 41?", "Are there more classes or gaps?"],
    check: "len(range(5, 42, 3))",
  }),
  written({
    id: "ob-stop",
    concept: "py.off-by-one",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ob-fence",
    prompt:
      "A loop `for d in range(7, stop, 6):` must visit every number from 7 to 61 that the steps of 6 reach, 61 included. What is the smallest `stop` that works?",
    question: { kind: "number" },
    key: { kind: "number", value: 62 },
    explanation:
      "61 − 7 = 54 = 9 × 6, so 61 is reached. range stops before its stop, so the stop must be more than 61: the smallest is 62.",
    hints: ["Do the steps of 6 from 7 land on 61?", "range never gives its stop itself."],
    check: "min(s for s in range(7, 80) if 61 in range(7, s, 6))",
  }),
  written({
    id: "ob-write-pairs",
    concept: "py.off-by-one",
    mode: "reasoning",
    difficulty: 0,
    slot: "bd-write",
    prompt:
      "`neighbour_sums(xs)` should return the sum of each item and the one after it: for `[1, 2, 3, 4]` that is `[3, 5, 7]`. It stops with an IndexError. Fix it.",
    question: {
      kind: "code",
      fileName: "neighbours.py",
      starterCode: `def neighbour_sums(xs):
    sums = []
    for i in range(len(xs)):
        sums.append(xs[i] + xs[i + 1])
    return sums
`,
      tests: `def test_example():
    expect_equal(neighbour_sums([1, 2, 3, 4]), [3, 5, 7])


def test_two():
    expect_equal(neighbour_sums([10, -4]), [6])


def test_one_item():
    expect_equal(neighbour_sums([5]), [])


def test_empty():
    expect_equal(neighbour_sums([]), [])
`,
    },
    solution: `def neighbour_sums(xs):
    sums = []
    for i in range(len(xs) - 1):
        sums.append(xs[i] + xs[i + 1])
    return sums
`,
    hints: [
      "On the last pass, which index does xs[i + 1] ask for?",
      "A list of n items has n − 1 pairs of neighbours.",
    ],
  }),
  written({
    id: "ob-write-countdown",
    concept: "py.off-by-one",
    mode: "reasoning",
    difficulty: 0,
    slot: "bd-write",
    prompt:
      "`countdown(n)` should return the list from `n` down to 1: `countdown(3)` is `[3, 2, 1]`, and `countdown(0)` is `[]`. It leaves out the 1. Fix it.",
    question: {
      kind: "code",
      fileName: "countdown.py",
      starterCode: `def countdown(n):
    out = []
    i = n
    while i > 1:
        out.append(i)
        i -= 1
    return out
`,
      tests: `def test_three():
    expect_equal(countdown(3), [3, 2, 1])


def test_one():
    expect_equal(countdown(1), [1])


def test_zero():
    expect_equal(countdown(0), [])


def test_ten():
    expect_equal(countdown(10), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
`,
    },
    solution: `def countdown(n):
    out = []
    i = n
    while i >= 1:
        out.append(i)
        i -= 1
    return out
`,
    hints: ["When i is 1, does the loop run?", "Which comparison lets 1 in but keeps 0 out?"],
  }),

  // Edge cases.
  written({
    id: "ec-mean-empty",
    concept: "py.edge-cases",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ec-empty",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: lines(["def mean(xs):", "    return sum(xs) / len(xs)", "", "print(mean([]))"]),
    },
    key: { kind: "word", expected: "ZeroDivisionError" },
    wrong: ["IndexError", "ValueError", "TypeError"],
    explanation: "sum([]) is 0 and len([]) is 0, and dividing by 0 raises ZeroDivisionError.",
    hints: ["What are sum([]) and len([])?", "What happens when Python divides by 0?"],
    run: "error",
  }),
  written({
    id: "ec-max-empty",
    concept: "py.edge-cases",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ec-empty",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: lines(['line = "   "', "words = line.split()", "print(max(words))"]),
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["IndexError", "ZeroDivisionError", "TypeError"],
    explanation:
      "A line of spaces splits into the empty list, and max of an empty list has nothing to choose from, so it raises ValueError.",
    hints: ["What does split give for a line of spaces?", "What can max return when there is nothing to compare?"],
    run: "error",
  }),
  written({
    id: "ec-grades",
    concept: "py.edge-cases",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ec-ends",
    prompt: "A first is 70 or more and a second is 60 or more. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def grade(mark):",
        "    if mark > 70:",
        '        return "first"',
        "    elif mark > 60:",
        '        return "second"',
        '    return "third"',
        "",
        "for m in [71, 70, 60, 59]:",
        "    print(grade(m))",
      ]),
    },
    key: { kind: "output", expected: "first\nsecond\nthird\nthird" },
    wrong: ["first\nfirst\nsecond\nthird", "first\nsecond\nsecond\nthird", "first\nfirst\nsecond\nsecond"],
    explanation:
      "70 is not more than 70, so it falls to second, and 60 is not more than 60, so it falls to third. The marks on the boundaries are graded down; >= would fix both.",
    hints: ["Is 70 > 70?", "Try each mark against each test in turn."],
  }),
  written({
    id: "ec-ties",
    concept: "py.edge-cases",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ec-ends",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "xs = [3, 9, 9, 2, 5]",
        "where = 0",
        "for i in range(len(xs)):",
        "    if xs[i] >= xs[where]:",
        "        where = i",
        "print(where)",
      ]),
    },
    key: { kind: "output", expected: "2" },
    wrong: ["1", "9", "3"],
    explanation:
      "With >=, an equal value replaces the best, so the second 9, at index 2, takes over from the first at index 1.",
    hints: ["Does an equal value replace the best?", "Where are the two 9s?"],
  }),
  written({
    id: "ec-one-item",
    concept: "py.edge-cases",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ec-empty",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["xs = [8]", "print(xs[1:], xs[:-1])"]) },
    key: { kind: "output", expected: "[] []" },
    wrong: ["[8] []", "[] [8]", "[8] [8]"],
    explanation:
      "A list of one has only index 0. xs[1:] starts past it and xs[:-1] stops before it, so both are empty; a slice raises no error, however far its ends lie.",
    hints: ["Which items come after index 1 in a list of one?", "Which index is -1 in a list of one?"],
  }),
  written({
    id: "ec-teens",
    concept: "py.edge-cases",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ec-ends",
    prompt:
      "A teenager is 13 to 19 years old, both included. For how many of the whole-number ages from 10 to 20 does this function give the wrong answer?",
    question: { kind: "number", code: lines(["def is_teen(age):", "    return 13 < age < 19"]) },
    key: { kind: "number", value: 2 },
    explanation:
      "It is right for every age except the two on the boundaries: 13 and 19 are teenagers, but 13 < 13 and 19 < 19 are both False.",
    hints: ["Which ages are on the boundaries?", "Is 13 < 13 True?"],
    check: "sum((13 < a < 19) != (13 <= a <= 19) for a in range(10, 21))",
  }),
  written({
    id: "ec-trimmed",
    concept: "py.edge-cases",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ec-empty",
    prompt: "What is the length of the shortest list `trimmed` can be given without raising an error?",
    question: {
      kind: "number",
      code: lines(["def trimmed(xs):", "    middle = sorted(xs)[2:-2]", "    return sum(middle) / len(middle)"]),
    },
    key: { kind: "number", value: 5 },
    explanation:
      "The slice drops two items from each end, so a list of 4 or fewer leaves nothing, and len(middle) is 0. With 5 items one is left, and the mean of one number works.",
    hints: ["How many items does the slice drop?", "When is middle empty?"],
    check: "min(n for n in range(1, 20) if len(list(range(n))[2:-2]) > 0)",
  }),
  written({
    id: "ec-write-between",
    concept: "py.edge-cases",
    mode: "reasoning",
    difficulty: 0,
    slot: "bd-write",
    prompt:
      "`count_between(xs, lo, hi)` should count the items from `lo` to `hi`, both included: `count_between([2, 5, 8, 11], 5, 11)` is 3. It gets 1. Fix it.",
    question: {
      kind: "code",
      fileName: "between.py",
      starterCode: `def count_between(xs, lo, hi):
    count = 0
    for x in xs:
        if lo < x < hi:
            count += 1
    return count
`,
      tests: `def test_example():
    expect_equal(count_between([2, 5, 8, 11], 5, 11), 3)


def test_all_on_the_ends():
    expect_equal(count_between([4, 4, 9], 4, 9), 3)


def test_one_value_range():
    expect_equal(count_between([6, 7, 7, 8], 7, 7), 2)


def test_empty():
    expect_equal(count_between([], 0, 10), 0)
`,
    },
    solution: `def count_between(xs, lo, hi):
    count = 0
    for x in xs:
        if lo <= x <= hi:
            count += 1
    return count
`,
    hints: ["Is 5 counted when lo is 5?", "Which comparison lets a value equal to the end in?"],
  }),
  written({
    id: "ec-write-second",
    concept: "py.edge-cases",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bd-write",
    prompt:
      "`second_distinct(xs)` should return the second largest of the different values in `xs`, or `None` when there are fewer than two different values: `[3, 9, 5]` gives 5, `[9, 9, 4]` gives 4, and `[7]` and `[]` give None. Fix it.",
    question: {
      kind: "code",
      fileName: "second.py",
      starterCode: `def second_distinct(xs):
    return sorted(xs)[-2]
`,
      tests: `def test_example():
    expect_equal(second_distinct([3, 9, 5]), 5)


def test_equal_largest():
    expect_equal(second_distinct([9, 9, 4]), 4)


def test_one_item():
    expect_equal(second_distinct([7]), None)


def test_empty():
    expect_equal(second_distinct([]), None)


def test_all_equal():
    expect_equal(second_distinct([2, 2, 2]), None)
`,
    },
    solution: `def second_distinct(xs):
    values = []
    for x in sorted(xs):
        if x not in values:
            values.append(x)
    if len(values) < 2:
        return None
    return values[-2]
`,
    hints: [
      "Which tests does sorted(xs)[-2] fail, and why?",
      "Keep each value once before sorting; how many values are left?",
    ],
  }),
];
