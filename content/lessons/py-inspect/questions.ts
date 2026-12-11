import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const HALVING = lines([
  "bad = [n >= 37 for n in range(64)]",
  "lo, hi = 0, 63",
  "while lo < hi:",
  "    mid = (lo + hi) // 2",
  "    print(mid)",
  "    if bad[mid]:",
  "        hi = mid",
  "    else:",
  "        lo = mid + 1",
]);

const SHRINK_ONE = lines([
  "def fails(xs):",
  "    return sum(xs) > 10",
  "",
  "xs = [4, 1, 6, 2, 5]",
  "i = len(xs) - 1",
  "while i >= 0:",
  "    smaller = xs[:i] + xs[i + 1:]",
  "    if fails(smaller):",
  "        xs = smaller",
  "    i -= 1",
  "print(xs)",
]);

/** The questions written for Finding a bug, each served as written. */
export const questions = [
  // Probes.
  written({
    id: "pd-repr-text",
    concept: "py.print-debugging",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pd-repr",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['x = "42"', "print(x)", "print(repr(x))"]) },
    key: { kind: "output", expected: "42\n'42'" },
    wrong: ["42\n42", "'42'\n'42'", "'42'\n42"],
    explanation:
      "A plain print shows the text without quotes, 42. repr writes it as it would appear in a program, in quotes: '42'.",
    hints: ["Is x a number or text?", "repr shows text in quotes."],
  }),
  written({
    id: "pd-equals",
    concept: "py.print-debugging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pd-repr",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(["total = 7", 'name = "Asha"', 'print(f"{total=} {name=}")']) },
    key: { kind: "output", expected: "total=7 name='Asha'" },
    wrong: ["total=7 name=Asha", "7 'Asha'", "total = 7 name = 'Asha'"],
    explanation:
      "An = after a name in an f-string prints the name, an equals sign and the value's repr, with no spaces added: total=7, and the text in quotes, name='Asha'.",
    hints: ["What does = after a name in braces add?", "Is the value shown as print or as repr shows it?"],
  }),
  written({
    id: "pd-type",
    concept: "py.print-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pd-repr",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['parts = "3,4".split(",")', "print(type(parts[0]))"]) },
    key: { kind: "output", expected: "<class 'str'>" },
    wrong: ["<class 'int'>", "<class 'list'>", "str"],
    explanation: "split always gives a list of text, so parts[0] is the text '3', and type shows <class 'str'>.",
    hints: ["What kind of items does split give?", "parts[0] is one item, not the list."],
  }),
  written({
    id: "pd-space",
    concept: "py.print-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pd-repr",
    prompt: "What does this program print?",
    question: { kind: "output", code: lines(['answer = "yes "', 'print(answer == "yes")', "print(repr(answer))"]) },
    key: { kind: "output", expected: "False\n'yes '" },
    wrong: ["True\n'yes '", "False\n'yes'", "True\nyes"],
    explanation:
      'The text has a space on the end, so it is not equal to "yes". A plain print would hide the space; repr shows it inside the quotes.',
    hints: ["Look closely at the end of the text.", "Where would repr show a space?"],
  }),
  written({
    id: "pd-json-keys",
    concept: "py.print-debugging",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pd-repr",
    prompt: "A dictionary goes to JSON and back. What does this program print?",
    question: {
      kind: "output",
      code: lines(["import json", 'counts = {1: "a", 2: "b"}', "back = json.loads(json.dumps(counts))", "print(back)"]),
    },
    key: { kind: "output", expected: "{'1': 'a', '2': 'b'}" },
    wrong: ["{1: 'a', 2: 'b'}", '{"1": "a", "2": "b"}', "{1: a, 2: b}"],
    explanation:
      "JSON keys are always text, so the numbers 1 and 2 come back as '1' and '2'. A dictionary prints its keys as repr does, and the quotes show the change.",
    hints: ["What can a JSON key be?", "A dictionary prints its text in quotes."],
  }),
  written({
    id: "pd-newlines",
    concept: "py.print-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pd-probe",
    prompt:
      "The lines of a file keep their newlines, as `splitlines(keepends=True)` keeps them here. What number does this program print?",
    question: {
      kind: "number",
      code: lines([
        'wanted = ["cat", "dog", "eel"]',
        'lines = "cat\\ndog\\neel".splitlines(keepends=True)',
        "found = 0",
        "for word in lines:",
        "    if word in wanted:",
        "        found += 1",
        "print(found)",
      ]),
    },
    key: { kind: "number", value: 1 },
    explanation:
      "The lines are 'cat\\n', 'dog\\n' and 'eel': only the last has no newline, so only it matches. A probe print(repr(word)) would show the newlines at once.",
    hints: ["What is the repr of each line?", "Which line has no newline after it?"],
    run: { value: "found" },
  }),
  written({
    id: "pd-none",
    concept: "py.print-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pd-probe",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines(["def area(w, h):", "    print(w * h)", "", "result = area(3, 4)", "print(type(result))"]),
    },
    key: { kind: "output", expected: "12\n<class 'NoneType'>" },
    explanation:
      "area prints 12 but returns nothing, so result is None, and type shows <class 'NoneType'>. The probe finds the missing return that a plain print of result, None, would only hint at.",
    hints: ["What does area return?", "What is the type of None?"],
  }),
  written({
    id: "pd-loop-probe",
    concept: "py.print-debugging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pd-probe",
    prompt: "The probe on the third line shows the state at the top of each pass. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "best = 0",
        "for i, x in enumerate([-4, -2, -7]):",
        '    print(f"{i=} {best=}")',
        "    if x > best:",
        "        best = x",
        "print(best)",
      ]),
    },
    key: { kind: "output", expected: "i=0 best=0\ni=1 best=0\ni=2 best=0\n0" },
    explanation:
      "best starts at 0, and no score is above 0, so it never changes and the program prints 0, which is not in the list. The probe shows best stuck at 0 from the first pass: it should start at the first item.",
    hints: ["Is any of the numbers more than 0?", "What does best hold before the first pass?"],
  }),
  written({
    id: "pd-write-best",
    concept: "py.print-debugging",
    mode: "reasoning",
    difficulty: 0,
    slot: "ip-write",
    prompt:
      "`best_score(text)` should return the highest of the whole numbers in `text`, split by spaces: `best_score(\"85 100 9\")` is 100. It returns `'9'`. Fix it.",
    question: {
      kind: "code",
      fileName: "best.py",
      starterCode: `def best_score(text):
    scores = text.split()
    best = scores[0]
    for s in scores:
        if s > best:
            best = s
    return best
`,
      tests: `def test_example():
    expect_equal(best_score("85 100 9"), 100)


def test_hundreds():
    expect_equal(best_score("40 6 300"), 300)


def test_one():
    expect_equal(best_score("5"), 5)


def test_spaces():
    expect_equal(best_score(" 12  3 "), 12)
`,
    },
    solution: `def best_score(text):
    scores = [int(s) for s in text.split()]
    best = scores[0]
    for s in scores:
        if s > best:
            best = s
    return best
`,
    hints: [
      "Add print(repr(scores)) after the split: what kind of items are they?",
      "Turn each one into a number first.",
    ],
  }),
  written({
    id: "pd-write-show",
    concept: "py.print-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ip-write",
    prompt:
      '`show(name, value)` should return a probe\'s text: the name, `=`, the value\'s repr, and its type\'s name in brackets. `show("best", "9")` is `"best=\'9\' (str)"`, and `show("n", 9)` is `"n=9 (int)"`.',
    question: {
      kind: "code",
      fileName: "show.py",
      starterCode: `def show(name, value):
    return f"{name}={value}"
`,
      tests: `def test_text():
    expect_equal(show("best", "9"), "best='9' (str)")


def test_number():
    expect_equal(show("n", 9), "n=9 (int)")


def test_list():
    expect_equal(show("xs", ["a", 2]), "xs=['a', 2] (list)")


def test_none():
    expect_equal(show("x", None), "x=None (NoneType)")
`,
    },
    solution: `def show(name, value):
    return f"{name}={value!r} ({type(value).__name__})"
`,
    hints: ["repr(value) gives the value with its quotes.", "type(value).__name__ is the type's name as text."],
  }),

  // assert.
  written({
    id: "ck-name",
    concept: "py.assertions",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ck-assert",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: lines(["point = [3, 4]", 'assert len(point) == 3, "a point needs x, y and z"', "print(point[2])"]),
    },
    key: { kind: "word", expected: "AssertionError" },
    wrong: ["IndexError", "ValueError", "TypeError"],
    explanation:
      "The list has two items, so the assert's condition is false and it stops the program with AssertionError, before point[2] can raise an IndexError.",
    hints: ["Is len(point) == 3 true?", "Which line stops the program first?"],
    run: "error",
  }),
  written({
    id: "ck-message",
    concept: "py.assertions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ck-assert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines(["try:", '    assert 2 + 2 == 5, "the sum is off"', "except AssertionError as e:", "    print(e)"]),
    },
    key: { kind: "output", expected: "the sum is off" },
    wrong: ["AssertionError", "AssertionError: the sum is off", "False"],
    explanation:
      "The condition is false, so the assert raises AssertionError with the message, and printing the error shows just its message.",
    hints: ["Is 2 + 2 == 5 true?", "What does printing a caught error show?"],
  }),
  written({
    id: "ck-squares",
    concept: "py.assertions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ck-assert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "try:",
        "    for n in [4, 9, 16, 20, 25]:",
        "        root = round(n ** 0.5)",
        '        assert root * root == n, f"{n} is not a square"',
        "        print(root)",
        "except AssertionError as e:",
        '    print("stopped:", e)',
      ]),
    },
    key: { kind: "output", expected: "2\n3\n4\nstopped: 20 is not a square" },
    wrong: ["2\n3\n4\n5", "2\n3\n4\nstopped: 20 is not a square\n5", "stopped: 20 is not a square"],
    explanation:
      "4, 9 and 16 pass the check and print their roots. 20 is not a square, so the assert stops the loop there and 25 is never reached.",
    hints: ["Which of the numbers is not a square?", "Does the loop go on after the assert fails?"],
  }),
  written({
    id: "ck-tuple",
    concept: "py.assertions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ck-where",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines(["x = -3", 'assert (x > 0, "x must be positive")', 'print("still running")']),
    },
    key: { kind: "output", expected: "still running" },
    wrong: ["x must be positive", "AssertionError: x must be positive", "False"],
    explanation:
      "The brackets make one tuple of two items, and a tuple with items in it counts as true, so the assert never fails; Python even warns that the assertion is always true. Without the brackets it would stop the program.",
    hints: ["What do the brackets make of the two parts?", "Is a tuple with two items true or false?"],
  }),
  written({
    id: "ck-empty-message",
    concept: "py.assertions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ck-assert",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def mean(xs):",
        '    assert len(xs) > 0, f"mean of {xs!r}"',
        "    return sum(xs) / len(xs)",
        "",
        "for case in [[2, 4], []]:",
        "    try:",
        "        print(mean(case))",
        "    except AssertionError as e:",
        "        print(e)",
      ]),
    },
    key: { kind: "output", expected: "3.0\nmean of []" },
    wrong: ["3\nmean of []", "3.0\nAssertionError", "3.0\nmean of xs"],
    explanation:
      "The first list passes the check and its mean is 3.0, as / always gives a float. The empty list fails it, and the message shows the list's repr, [].",
    hints: ["Which list fails the check?", "What does !r do inside the braces?"],
  }),
  written({
    id: "ck-invariant",
    concept: "py.assertions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ck-where",
    prompt:
      "The assert checks that `total` is `i * (i + 1)` at the top of each pass. This program stops with an AssertionError. What number does its message show?",
    question: {
      kind: "number",
      code: lines([
        "total = 0",
        "for i, x in enumerate([2, 4, 6, 7, 8]):",
        '    assert total == i * (i + 1), f"pass {i}"',
        "    total += x",
      ]),
    },
    key: { kind: "number", value: 4 },
    explanation:
      "At the top of the passes total is 0, 2, 6, 12 and then 19, against 0, 2, 6, 12 and 20: the items should be 2, 4, 6, 8, and the 7 breaks the pattern. The check fails at the top of the pass after the 7 was added, with i at 4.",
    hints: ["Work out total at the top of each pass.", "Which item breaks the pattern 2, 4, 6, 8?"],
    check: "[i for i in range(5) if sum([2, 4, 6, 7, 8][:i]) != i * (i + 1)][0]",
  }),
  written({
    id: "ck-speeds",
    concept: "py.assertions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ck-where",
    prompt: "Each call below is made on its own. How many of the six calls stop with an AssertionError?",
    question: {
      kind: "number",
      code: lines([
        "def speed(distance, hours):",
        '    assert hours > 0, "hours must be positive"',
        '    assert distance >= 0, "distance cannot be negative"',
        "    return distance / hours",
        "",
        "# speed(120, 2)   speed(0, 3)     speed(50, 0)",
        "# speed(-10, 2)   speed(90, -1.5) speed(30, 0.5)",
      ]),
    },
    key: { kind: "number", value: 3 },
    explanation:
      "speed(50, 0) and speed(90, -1.5) fail the first check, and speed(-10, 2) the second. A distance of 0 is allowed, since 0 >= 0, so speed(0, 3) returns 0.0.",
    hints: ["Check each call against both asserts.", "Is 0 >= 0 true?"],
    check: "sum(not (h > 0 and d >= 0) for d, h in [(120, 2), (0, 3), (50, 0), (-10, 2), (90, -1.5), (30, 0.5)])",
  }),
  written({
    id: "ck-ratios",
    concept: "py.assertions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ck-where",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def ratio(a, b):",
        '    assert b != 0, "b is zero"',
        "    return a / b",
        "",
        "results = []",
        "for a, b in [(6, 3), (1, 0), (9, 4)]:",
        "    try:",
        "        results.append(ratio(a, b))",
        "    except AssertionError as e:",
        "        results.append(str(e))",
        "print(results)",
      ]),
    },
    key: { kind: "output", expected: "[2.0, 'b is zero', 2.25]" },
    explanation:
      "6 / 3 is 2.0 and 9 / 4 is 2.25. The middle call fails the check, and its message goes into the list as text, so the list prints it in quotes.",
    hints: ["Which call fails the check?", "How does a list print text?"],
  }),
  written({
    id: "ck-write-mean",
    concept: "py.assertions",
    mode: "reasoning",
    difficulty: 0,
    slot: "ip-write",
    prompt:
      "`checked_mean(marks)` should return the mean of the marks, but stop with an AssertionError when the list is empty or any mark is outside 0 to 100. Add the checks.",
    question: {
      kind: "code",
      fileName: "checked.py",
      starterCode: `def checked_mean(marks):
    return sum(marks) / len(marks)
`,
      tests: `def test_mean():
    expect_equal(checked_mean([50, 70]), 60)


def test_ends_allowed():
    expect_equal(checked_mean([0, 100]), 50)


def test_empty():
    with expect_raises(AssertionError):
        checked_mean([])


def test_too_high():
    with expect_raises(AssertionError):
        checked_mean([50, 120])


def test_negative():
    with expect_raises(AssertionError):
        checked_mean([-5, 10])
`,
    },
    solution: `def checked_mean(marks):
    assert len(marks) > 0, "no marks"
    for m in marks:
        assert 0 <= m <= 100, f"mark out of range: {m!r}"
    return sum(marks) / len(marks)
`,
    hints: ["Which check must come before the division?", "Check each mark in a loop: 0 <= m <= 100."],
  }),
  written({
    id: "ck-write-batch",
    concept: "py.assertions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ip-write",
    prompt:
      "`take_batch(items, size)` should return the first `size` items, and stop with an AssertionError when `size` is not from 1 to `len(items)`. As written it quietly returns a short or empty batch. Add the check.",
    question: {
      kind: "code",
      fileName: "batch.py",
      starterCode: `def take_batch(items, size):
    return items[:size]
`,
      tests: `def test_batch():
    expect_equal(take_batch([1, 2, 3, 4], 2), [1, 2])


def test_whole_list():
    expect_equal(take_batch(["a", "b", "c"], 3), ["a", "b", "c"])


def test_too_big():
    with expect_raises(AssertionError):
        take_batch([1, 2, 3], 4)


def test_zero():
    with expect_raises(AssertionError):
        take_batch([1, 2, 3], 0)


def test_negative():
    with expect_raises(AssertionError):
        take_batch([1, 2, 3], -1)
`,
    },
    solution: `def take_batch(items, size):
    assert 1 <= size <= len(items), f"batch size {size} for {len(items)} items"
    return items[:size]
`,
    hints: ["Which sizes should be allowed?", "One assert with a chained comparison covers both ends."],
  }),
  // Halving.
  written({
    id: "nb-five-hundred",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "nb-halve",
    prompt:
      "A run of 500 steps goes wrong at some step and stays wrong after it. Checking by halving, what is the most checks needed to find the first bad step?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["250", "8", "10"],
    explanation:
      "Each check halves the steps in doubt. 2⁸ = 256 is fewer than 500, and 2⁹ = 512 is at least 500, so 9 checks always leave one step.",
    hints: ["How many halvings take 500 down to 1?", "Which power of 2 first reaches 500?"],
    check: "__import__('math').ceil(__import__('math').log2(500))",
  }),
  written({
    id: "nb-in-doubt",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "nb-halve",
    prompt:
      "Steps 1 to 100 are in doubt. A check after step 50 is good, and then a check after step 75 is bad. How many steps are still in doubt?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["24", "26", "50"],
    explanation:
      "Good after 50 means the first bad step is 51 or later; bad after 75 means it is 75 or earlier. Steps 51 to 75 are left: 75 − 51 + 1 = 25.",
    hints: ["Which steps does each check rule out?", "Count from 51 to 75, both included."],
    check: "len(range(51, 76))",
  }),
  written({
    id: "nb-lo",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nb-code",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "bad = [n >= 37 for n in range(64)]",
        "lo, hi = 0, 63",
        "while lo < hi:",
        "    mid = (lo + hi) // 2",
        "    if bad[mid]:",
        "        hi = mid",
        "    else:",
        "        lo = mid + 1",
        "print(lo)",
      ]),
    },
    key: { kind: "output", expected: "37" },
    wrong: ["36", "38", "63"],
    explanation:
      "The loop keeps the first bad index between lo and hi, and stops when they meet. bad is True from index 37 on, so it prints 37, with no need to trace the passes.",
    hints: ["What is the first index where bad is True?", "What does the loop keep true on every pass?"],
  }),
  written({
    id: "nb-left-after",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "nb-halve",
    prompt: "Each check halves the records in doubt. Starting with 640, how many are still in doubt after 7 checks?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["91", "10", "633"],
    explanation: "Seven halvings divide by 2⁷ = 128, and 640 ÷ 128 = 5.",
    hints: ["What does 7 halvings divide by?", "Work out 2⁷."],
    check: "640 // 2 ** 7",
  }),
  written({
    id: "nb-mid-hi",
    concept: "py.bisect-debugging",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "nb-code",
    prompt:
      "In a halving loop, `lo` is 20, `hi` is 27, and the check at the middle is bad. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "lo, hi = 20, 27",
        "mid = (lo + hi) // 2",
        "bad = True",
        "if bad:",
        "    hi = mid",
        "else:",
        "    lo = mid + 1",
        "print(lo, hi)",
      ]),
    },
    key: { kind: "output", expected: "20 23" },
    wrong: ["20 22", "24 27", "23 27"],
    explanation:
      "mid is 47 // 2 = 23. A bad middle may be the first bad index, so hi moves to it, 23, not past it, and lo stays at 20.",
    hints: ["Work out (20 + 27) // 2.", "Does a bad middle stay in doubt?"],
  }),
  written({
    id: "nb-count-prints",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nb-code",
    prompt: "How many lines does this program print?",
    question: { kind: "number", code: HALVING },
    key: { kind: "number", value: 6 },
    explanation:
      "It checks 31 (good), 47 (bad), 39 (bad), 35 (good), 37 (bad) and 36 (good), and then lo and hi meet at 37: six checks, one printed line each. 64 indexes need at most 6, as 2⁶ = 64.",
    hints: ["Trace lo and hi pass by pass.", "The loop stops when lo equals hi."],
    run: "lines",
  }),
  written({
    id: "nb-json-log",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "nb-code",
    prompt: "A log holds one JSON record a line, and from some step on its loss is null. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import json",
        "log = []",
        "for s in range(1, 13):",
        '    log.append(json.dumps({"step": s, "loss": 1 / s if s < 9 else None}))',
        "",
        "lo, hi = 0, len(log) - 1",
        "while lo < hi:",
        "    mid = (lo + hi) // 2",
        '    if json.loads(log[mid])["loss"] is None:',
        "        hi = mid",
        "    else:",
        "        lo = mid + 1",
        'print(json.loads(log[lo])["step"])',
      ]),
    },
    key: { kind: "output", expected: "9" },
    explanation:
      "None is written to JSON as null and read back as None. The loss is None from step 9 on, which is index 8, and the halving loop finds that first record; its step is 9.",
    hints: ["Which step is the first with no loss?", "The loop finds an index; the program prints that record's step."],
  }),
  written({
    id: "nb-largest-run",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "nb-halve",
    prompt:
      "A run goes wrong at some step and stays wrong. What is the largest number of steps for which 8 checks by halving are always enough to find the first bad step?",
    question: { kind: "number" },
    key: { kind: "number", value: 256 },
    explanation:
      "Each check halves the steps in doubt, so 8 checks narrow 2⁸ = 256 steps to one. With 257, one half after the first check could hold 129, which needs 8 more.",
    hints: ["How many steps does each extra check double?", "Work out 2⁸."],
    check: "max(n for n in range(1, 1000) if __import__('math').ceil(__import__('math').log2(n)) <= 8)",
  }),
  written({
    id: "nb-write-first-bad",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`first_bad(n, is_bad)` should return the first `i` in `range(n)` for which `is_bad(i)` is True, or `n` if there is none. Once `is_bad` is True it stays True. It checks every step in turn; make it halve, keeping `lo` and `hi` with the first bad step between them, from 0 and `n`, so that it calls `is_bad` at most 7 times when `n` is 64 and 10 times when `n` is 1000.",
    question: {
      kind: "code",
      fileName: "first_bad.py",
      starterCode: `def first_bad(n, is_bad):
    for i in range(n):
        if is_bad(i):
            return i
    return n
`,
      tests: `def counted(first):
    calls = []

    def is_bad(i):
        calls.append(i)
        return i >= first

    return is_bad, calls


def test_middle():
    is_bad, calls = counted(37)
    expect_equal(first_bad(64, is_bad), 37)
    expect_equal(len(calls) <= 7, True)


def test_thousand():
    is_bad, calls = counted(613)
    expect_equal(first_bad(1000, is_bad), 613)
    expect_equal(len(calls) <= 10, True)


def test_first_step():
    is_bad, calls = counted(0)
    expect_equal(first_bad(50, is_bad), 0)


def test_none_bad():
    is_bad, calls = counted(99)
    expect_equal(first_bad(20, is_bad), 20)
`,
    },
    solution: `def first_bad(n, is_bad):
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        if is_bad(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    hints: [
      "Keep lo and hi so that the answer is always from lo to hi; start hi at n, the answer when nothing is bad.",
      "A bad middle may be the answer: hi = mid. A good one is not: lo = mid + 1.",
    ],
  }),
  written({
    id: "nb-write-fix",
    concept: "py.bisect-debugging",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`first_negative(xs)` should return the index of the first negative number in `xs`, where every number after the first negative one is negative too, or `len(xs)` if none is. It halves, but is sometimes one out. Fix it.",
    question: {
      kind: "code",
      fileName: "first_negative.py",
      starterCode: `def first_negative(xs):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < 0:
            hi = mid - 1
        else:
            lo = mid + 1
    return lo
`,
      tests: `def test_middle():
    expect_equal(first_negative([5, 3, 8, -1, -4, -2]), 3)


def test_last():
    expect_equal(first_negative([2, 4, 6, -1]), 3)


def test_first():
    expect_equal(first_negative([-3, -2, -9]), 0)


def test_two():
    expect_equal(first_negative([7, -7]), 1)


def test_none():
    expect_equal(first_negative([1, 2, 3]), 3)


def test_empty():
    expect_equal(first_negative([]), 0)
`,
    },
    solution: `def first_negative(xs):
    lo, hi = 0, len(xs)
    while lo < hi:
        mid = (lo + hi) // 2
        if xs[mid] < 0:
            hi = mid
        else:
            lo = mid + 1
    return lo
`,
    hints: ["Can a negative middle be the first negative?", "Check by hand the case of two items left."],
  }),

  // The smallest failing case.
  written({
    id: "mc-longest",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mc-shrink",
    prompt: "What is the length of the longest list on which `middle` raises an IndexError?",
    question: {
      kind: "number",
      code: lines(["def middle(xs):", "    return sorted(xs)[1:-1][0]"]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "The slice drops the first and last items, so a list of 2 or fewer leaves nothing, and [0] of an empty list raises IndexError. With 3 items one is left.",
    hints: ["How many items does [1:-1] drop?", "When is the slice empty?"],
    check: "max(n for n in range(10) if len(list(range(n))[1:-1]) == 0)",
  }),
  written({
    id: "mc-halves",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mc-shrink",
    prompt:
      "An input of 800 records makes a program crash, and the crash needs just one of them. Each time you keep the half that still crashes. How many records are left after 5 halvings?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    wrong: ["160", "26", "795"],
    explanation: "Five halvings divide by 2⁵ = 32, and 800 ÷ 32 = 25.",
    hints: ["What do five halvings divide by?", "Work out 800 ÷ 32."],
    check: "800 // 2 ** 5",
  }),
  written({
    id: "mc-empty-line",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mc-shrink",
    prompt:
      "Shrinking a failing file came down to one empty line. This program is that smallest case. What is the error's name?",
    question: {
      kind: "word",
      code: lines([
        "def parse(line):",
        '    name, age = line.split(",")',
        "    return name, int(age)",
        "",
        'print(parse(""))',
      ]),
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["IndexError", "TypeError", "KeyError"],
    explanation:
      'The empty line splits into [""], one item, and unpacking one item into two names raises ValueError: not enough values to unpack.',
    hints: ['What does "".split(",") give?', "How many names does the line unpack into?"],
    run: "error",
  }),
  written({
    id: "mc-split-pair",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "mc-shrink",
    prompt:
      "A crash needs two records, one in each half of the input. You run each of the four quarters of the input on its own. How many of the four crash?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "2", "4"],
    explanation:
      "Each quarter holds at most one of the two records the crash needs, so none crashes. Halving has stopped helping, and smaller pieces must be removed instead.",
    hints: ["What does the crash need?", "Does either half hold both records?"],
    check: "0",
  }),
  written({
    id: "mc-keep-half",
    concept: "py.minimal-case",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mc-shrink",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "def fails(xs):",
        "    return 7 in xs",
        "",
        "xs = [3, 9, 7, 1, 4, 8, 2, 5]",
        "while len(xs) > 1:",
        "    half = len(xs) // 2",
        "    xs = xs[:half] if fails(xs[:half]) else xs[half:]",
        "print(xs)",
      ]),
    },
    key: { kind: "output", expected: "[7]" },
    wrong: ["[3]", "[5]", "7"],
    explanation:
      "Each pass keeps the half that still fails, the half holding the 7, until one item is left: the list [7].",
    hints: ["Which half does each pass keep?", "The program prints a list."],
  }),
  written({
    id: "mc-one-at-a-time",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mc-test",
    prompt:
      "The loop tries taking out one item at a time, from the last to the first, keeping each removal after which the list still fails. What does this program print?",
    question: { kind: "output", code: SHRINK_ONE },
    key: { kind: "output", expected: "[4, 1, 6]" },
    explanation:
      "Removing 5 leaves a sum of 13, and then removing 2 leaves 11, both still over 10, so both go. Removing 6 would leave 5, removing 1 would leave 10, which is not over 10, and removing 4 would leave 7, so those three stay: [4, 1, 6].",
    hints: ["Track xs and i after each pass.", "Removing item i does not move the items before it."],
  }),
  written({
    id: "mc-calls",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mc-test",
    prompt: "How many times is `fails` called?",
    question: {
      kind: "number",
      code: lines([
        "calls = 0",
        "def fails(xs):",
        "    global calls",
        "    calls += 1",
        "    return 13 in xs",
        "",
        "xs = list(range(32))",
        "while len(xs) > 1:",
        "    half = len(xs) // 2",
        "    xs = xs[:half] if fails(xs[:half]) else xs[half:]",
        "print(xs, calls)",
      ]),
    },
    key: { kind: "number", value: 5 },
    explanation:
      "Each pass calls fails once and halves the list: 32, 16, 8, 4, 2, then 1 left. That is 5 passes, as 2⁵ = 32.",
    hints: ["How many times does each pass call fails?", "How many halvings take 32 items to 1?"],
    run: { value: "calls" },
  }),
  written({
    id: "mc-odd-pairs",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mc-test",
    prompt: "What is the length of the smallest list on which `pairs` raises an error?",
    question: {
      kind: "number",
      code: lines(["def pairs(xs):", "    return [(xs[i], xs[i + 1]) for i in range(0, len(xs), 2)]"]),
    },
    key: { kind: "number", value: 1 },
    explanation:
      "The empty list makes no pairs and raises nothing. A list of 1 starts at i = 0 and asks for xs[1], which is past the end, so it raises IndexError. Any odd length does the same.",
    hints: ["Try the empty list first.", "For a list of one, which indexes does the first pair ask for?"],
    check: "min(n for n in range(10) if n % 2 == 1)",
  }),
  written({
    id: "mc-write-shrink",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 1,
    slot: "nb-write",
    prompt:
      "`shrink(xs, fails)` should return a smallest failing list: starting with `i` at 0, try the list without item `i`; if it still fails, keep it and try the same `i` again, and otherwise move `i` on by one; stop when `i` reaches the end. It must leave the list it is given unchanged. The starter returns the list as it is. Write it.",
    question: {
      kind: "code",
      fileName: "shrink.py",
      starterCode: `def shrink(xs, fails):
    return xs
`,
      tests: `def test_one_item_needed():
    expect_equal(shrink([5, 3, 8, 3], lambda ys: 3 in ys), [3])


def test_sum():
    expect_equal(shrink([3, 7, 2, 8, 1], lambda ys: sum(ys) > 12), [7, 8])


def test_length():
    expect_equal(shrink([9, 8, 7], lambda ys: len(ys) >= 2), [8, 7])


def test_already_smallest():
    expect_equal(shrink([0], lambda ys: 0 in ys), [0])


def test_does_not_change_input():
    xs = [1, 2, 3]
    shrink(xs, lambda ys: 2 in ys)
    expect_equal(xs, [1, 2, 3])
`,
    },
    solution: `def shrink(xs, fails):
    i = 0
    while i < len(xs):
        smaller = xs[:i] + xs[i + 1:]
        if fails(smaller):
            xs = smaller
        else:
            i += 1
    return xs
`,
    hints: [
      "Build the smaller list with slices, xs[:i] + xs[i + 1:], so the original list is never changed.",
      "Only move i on when the removal is not kept.",
    ],
  }),
  written({
    id: "mc-write-prefix",
    concept: "py.minimal-case",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nb-write",
    prompt:
      "`shortest_failing_prefix(xs, fails)` should return the shortest start of the list, `xs[:k]`, on which `fails` is True, or None if no start fails. It misses the case where only the whole list fails. Fix it.",
    question: {
      kind: "code",
      fileName: "prefix.py",
      starterCode: `def shortest_failing_prefix(xs, fails):
    for k in range(len(xs)):
        if fails(xs[:k]):
            return xs[:k]
    return None
`,
      tests: `def test_early():
    expect_equal(shortest_failing_prefix([3, 9, 4, 12], lambda ys: sum(ys) > 10), [3, 9])


def test_whole_list():
    expect_equal(shortest_failing_prefix([1, 2, 3], lambda ys: len(ys) == 3), [1, 2, 3])


def test_empty_fails():
    expect_equal(shortest_failing_prefix([5, 6], lambda ys: len(ys) == 0), [])


def test_never():
    expect_equal(shortest_failing_prefix([1, 2], lambda ys: 9 in ys), None)
`,
    },
    solution: `def shortest_failing_prefix(xs, fails):
    for k in range(len(xs) + 1):
        if fails(xs[:k]):
            return xs[:k]
    return None
`,
    hints: ["Which values does k take?", "The whole list is xs[:len(xs)]."],
  }),
];
