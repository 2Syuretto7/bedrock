import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Looking inside a program, each served as written. */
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
];
