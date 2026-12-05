import "server-only";
import { stateAt, timesReached } from "@/content/trace";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const RUNNING = lines(["total = 0", "for x in [6, 3, 8, 5]:", "    total += x", "print(total)"]);
const WORDS = lines([
  "count = 0",
  'for word in ["sun", "sea", "sky", "sand"]:',
  "    count += len(word)",
  "print(count)",
]);
const HALVING = lines(["n = 20", "while n > 1:", "    n = n // 2", "print(n)"]);
const AREAS = lines([
  "def area(w, h):",
  "    a = w * h",
  "    return a",
  "",
  "total = 0",
  "for w, h in [(2, 3), (4, 5), (1, 6)]:",
  "    total += area(w, h)",
  "print(total)",
]);
const SQUARES = lines(["squares = []", "for n in range(1, 6):", "    squares.append(n * n)", "print(squares)"]);
const NESTED = lines([
  "count = 0",
  "for i in range(3):",
  "    for j in range(i + 1):",
  "        count += i + j",
  "print(count)",
]);
const FACTORIAL = lines([
  "def fact(n):",
  "    if n == 1:",
  "        return 1",
  "    return n * fact(n - 1)",
  "",
  "print(fact(5))",
]);
const PREFIX = lines([
  "xs = [6, 2, 9, 4, 7]",
  "total = 0",
  "for i in range(len(xs)):",
  "    total += xs[i]",
  "print(total)",
]);
const BEST = lines([
  "xs = [3, 8, 2, 11, 5, 9]",
  "best = xs[0]",
  "for i in range(1, len(xs)):",
  "    if xs[i] > best:",
  "        best = xs[i]",
  "print(best)",
]);
const POWER = lines(["result = 1", "k = 0", "while k < 6:", "    result = result * 2", "    k += 1", "print(result)"]);
const DIGITS = lines([
  "n = 4096",
  "total = 0",
  "while n > 0:",
  "    total += n % 10",
  "    n = n // 10",
  "print(total)",
]);

/** The questions written for The state of a program, each served as written. */
export const questions = [
  // The state at a line.
  written({
    id: "ps-third",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ps-line",
    prompt: "When Python reaches the line `total += x` for the third time, before running it, what does `total` hold?",
    question: { kind: "number", code: RUNNING },
    key: { kind: "number", value: 9 },
    wrong: ["17", "8", "22"],
    explanation:
      "The first two passes add 6 and 3, so total is 9 when the line is reached the third time. That pass's x is 8, but the line has not run yet, so the 8 is not added.",
    hints: ["Which numbers have been added before the third pass?", "The state is taken before the line runs."],
    check: stateAt(RUNNING, 3, 3, "total"),
  }),
  written({
    id: "ps-for-count",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ps-line",
    prompt: "How many times does Python reach the line that starts `for word in`?",
    question: { kind: "number", code: WORDS },
    key: { kind: "number", value: 5 },
    wrong: ["4", "13", "1"],
    explanation:
      "The list has four words, so the body runs four times. Python reaches the for line before each pass and once more after the last, to find the list used up: 5 times.",
    hints: ["How many passes does the loop make?", "Does Python come back to the for line after the last pass?"],
    check: timesReached(WORDS, 2),
  }),
  written({
    id: "ps-while-count",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ps-line",
    prompt: "How many times does Python reach the line `while n > 1:`?",
    question: { kind: "number", code: HALVING },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "20"],
    explanation:
      "n goes 20, 10, 5, 2, 1. The condition is checked with each of those five values, and the last check, with n at 1, is False and ends the loop: 5 times, one more than the four passes.",
    hints: ["Write down n each time the condition is checked.", "The last check is the one that is False."],
    check: timesReached(HALVING, 2),
  }),
  written({
    id: "ps-list-length",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ps-line",
    prompt:
      "When Python reaches the line `squares.append(n * n)` for the fourth time, before running it, how many items does `squares` hold?",
    question: { kind: "number", code: SQUARES },
    key: { kind: "number", value: 3 },
    wrong: ["4", "16", "9"],
    explanation:
      "Each of the first three passes appended one square, 1, 4 and 9. The fourth arrival is before the fourth append, so the list holds 3 items.",
    hints: ["How many appends have run before the fourth arrival?", "The line about to run has not appended yet."],
    check: `len(${stateAt(SQUARES, 3, 4, "squares")})`,
  }),
  written({
    id: "ps-call-local",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ps-calls",
    prompt: "When Python reaches the line `return a` for the second time, what does `a` hold?",
    question: { kind: "number", code: AREAS },
    key: { kind: "number", value: 20 },
    wrong: ["26", "6", "9"],
    explanation:
      "Each call reaches return a once. The second call is area(4, 5), whose own a is 4 × 5 = 20. The first call's a, 6, went when it returned.",
    hints: ["Which call is the second one?", "Each call has its own a."],
    check: stateAt(AREAS, 3, 2, "a"),
  }),
  written({
    id: "ps-call-outer",
    concept: "py.program-state",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ps-calls",
    prompt:
      "When Python reaches the line `a = w * h` for the third time, what does the program's `total` hold at that moment?",
    question: { kind: "number", code: AREAS },
    key: { kind: "number", value: 26 },
    wrong: ["32", "6", "20"],
    explanation:
      "The third call is area(1, 6), made while total += area(w, h) waits for its value. The first two calls have returned 6 and 20, so total is 26; the 6 this call will return is not added yet.",
    hints: ["Which calls have returned by the third one?", "The line that adds to total is waiting for this call."],
    check: stateAt(AREAS, 2, 3, "total"),
  }),
  written({
    id: "ps-nested",
    concept: "py.program-state",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ps-line",
    prompt:
      "When Python reaches the line `count += i + j` for the fifth time, before running it, what does `count` hold?",
    question: { kind: "number", code: NESTED },
    key: { kind: "number", value: 5 },
    explanation:
      "The inner loop runs once when i is 0, twice when i is 1 and three times when i is 2. The first four arrivals are (i, j) = (0, 0), (1, 0), (1, 1) and (2, 0), which add 0, 1, 2 and 2. So count is 5 at the fifth arrival, which is (2, 1).",
    hints: [
      "List the pairs (i, j) in the order the loops make them.",
      "Add i + j for the four pairs before the fifth.",
    ],
    check: stateAt(NESTED, 4, 5, "count"),
  }),
  written({
    id: "ps-recursion",
    concept: "py.program-state",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ps-calls",
    prompt:
      "When Python reaches the line `if n == 1:` for the third time, what does `n` hold in the call that reaches it?",
    question: { kind: "number", code: FACTORIAL },
    key: { kind: "number", value: 3 },
    explanation:
      "fact(5) reaches the line first, with n at 5, and calls fact(4), which reaches it with n at 4 and calls fact(3). That third call reaches it with its own n at 3, while the first two wait.",
    hints: ["Each call reaches the if line once, on its way in.", "What does each call pass to the next?"],
    check: stateAt(FACTORIAL, 2, 3, "n"),
  }),
  written({
    id: "ps-write-before",
    concept: "py.program-state",
    mode: "reasoning",
    difficulty: 0,
    slot: "st-write",
    prompt:
      "`totals_before(xs)` should return a list of what `total` holds each time its loop reaches the line `total += x`, before that line runs. For `[4, 7, 2, 9]` it should return `[0, 4, 11, 13]`. It gives the totals after each line runs instead. Fix it.",
    question: {
      kind: "code",
      fileName: "before.py",
      starterCode: `def totals_before(xs):
    seen = []
    total = 0
    for x in xs:
        total += x
        seen.append(total)
    return seen
`,
      tests: `def test_example():
    expect_equal(totals_before([4, 7, 2, 9]), [0, 4, 11, 13])


def test_one_item():
    expect_equal(totals_before([5]), [0])


def test_empty():
    expect_equal(totals_before([]), [])
`,
    },
    solution: `def totals_before(xs):
    seen = []
    total = 0
    for x in xs:
        seen.append(total)
        total += x
    return seen
`,
    hints: [
      "The list should record total at the moment Python reaches total += x.",
      "Which of the two lines in the loop should come first?",
    ],
  }),
  written({
    id: "ps-write-collatz",
    concept: "py.program-state",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "st-write",
    prompt:
      "Define `collatz_trace(n)` that returns a list of the values `n` holds each time its loop reaches the line `while n != 1:`. The loop halves an even `n` and makes an odd one `3 * n + 1`. For 6 it returns `[6, 3, 10, 5, 16, 8, 4, 2, 1]`, and for 1 it returns `[1]`.",
    question: {
      kind: "code",
      fileName: "collatz.py",
      starterCode: `def collatz_trace(n):
    values = []
    while n != 1:
        if n % 2 == 0:
            n = n // 2
        else:
            n = 3 * n + 1
        values.append(n)
    return values
`,
      tests: `def test_six():
    expect_equal(collatz_trace(6), [6, 3, 10, 5, 16, 8, 4, 2, 1])


def test_one():
    expect_equal(collatz_trace(1), [1])


def test_eight():
    expect_equal(collatz_trace(8), [8, 4, 2, 1])
`,
    },
    solution: `def collatz_trace(n):
    values = []
    while n != 1:
        values.append(n)
        if n % 2 == 0:
            n = n // 2
        else:
            n = 3 * n + 1
    values.append(n)
    return values
`,
    hints: [
      "The while line is reached once more than the loop makes passes.",
      "Record n at the top of each pass, then once more after the loop ends.",
    ],
  }),

  // Loop invariants.
  written({
    id: "iv-prefix",
    concept: "py.invariants",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "iv-keep",
    prompt:
      "At the start of every pass, `total` is the sum of `xs[:i]`. What does `total` hold when Python reaches the line `total += xs[i]` with `i` equal to 3?",
    question: { kind: "number", code: PREFIX },
    key: { kind: "number", value: 17 },
    wrong: ["21", "9", "28"],
    explanation: "xs[:3] is [6, 2, 9], so the invariant says total is 6 + 2 + 9 = 17. xs[3], the 4, is not added yet.",
    hints: ["What is xs[:3]?", "The invariant tells you total without tracing."],
    check: stateAt(PREFIX, 4, 4, "total"),
  }),
  written({
    id: "iv-best",
    concept: "py.invariants",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "iv-keep",
    prompt:
      "At the start of every pass, `best` is the largest of `xs[:i]`. What does `best` hold when Python reaches the line `if xs[i] > best:` with `i` equal to 3?",
    question: { kind: "number", code: BEST },
    key: { kind: "number", value: 8 },
    wrong: ["11", "3", "2"],
    explanation:
      "xs[:3] is [3, 8, 2], whose largest is 8. The 11 at xs[3] is the item this pass is about to look at, so best has not seen it yet.",
    hints: ["What is xs[:3]?", "Has the pass with i equal to 3 looked at xs[3] yet?"],
    check: stateAt(BEST, 4, 3, "best"),
  }),
  written({
    id: "iv-power",
    concept: "py.invariants",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "iv-keep",
    prompt:
      "Each time Python reaches the line `while k < 6:`, `result` equals `2 ** k`. What does `result` hold when Python reaches that line with `k` equal to 4?",
    question: { kind: "number", code: POWER },
    key: { kind: "number", value: 16 },
    wrong: ["8", "32", "64"],
    explanation: "The invariant says result is 2 ** k, and 2 ** 4 is 16.",
    hints: ["Use the invariant rather than tracing.", "What is 2 to the power 4?"],
    check: stateAt(POWER, 3, 5, "result"),
  }),
  written({
    id: "iv-gcd",
    concept: "py.invariants",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "iv-end",
    prompt:
      "Each pass keeps the greatest common divisor of `a` and `b` equal to that of 90 and 24. What does this program print?",
    question: {
      kind: "output",
      code: lines(["a, b = 90, 24", "while b != 0:", "    a, b = b, a % b", "print(a)"]),
    },
    key: { kind: "output", expected: "6" },
    wrong: ["0", "24", "18"],
    explanation:
      "The loop stops when b is 0, and the gcd of a and 0 is a. The invariant says that gcd is the gcd of 90 and 24, which is 6.",
    hints: ["What is b when the loop stops?", "What is the gcd of a number and 0?"],
  }),
  written({
    id: "iv-check-print",
    concept: "py.invariants",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "iv-keep",
    prompt:
      "At the start of each pass, the loop prints whether `total` is the sum of `xs[:i]`. What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "xs = [3, 1, 4]",
        "total = 0",
        "for i in range(len(xs)):",
        "    print(total == sum(xs[:i]))",
        "    total += xs[i] * 2",
      ]),
    },
    key: { kind: "output", expected: "True\nFalse\nFalse" },
    wrong: ["True\nTrue\nTrue", "False\nFalse\nFalse", "True\nFalse\nTrue"],
    explanation:
      "The first pass checks 0 == 0, which is True, then adds 6, twice the 3. Now total is 6 but sum(xs[:1]) is 3, so the second check is False, and the third compares 8 with 4. Doubling each item breaks the invariant.",
    hints: ["Work out total and sum(xs[:i]) at the start of each pass.", "What does each pass add to total?"],
  }),
  written({
    id: "iv-odd",
    concept: "py.invariants",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "iv-end",
    prompt:
      "Each time Python reaches the line `while n < 12:`, `total` equals `n * n`. What number does `total` hold when the loop stops?",
    question: {
      kind: "number",
      code: lines(["total = 0", "n = 0", "while n < 12:", "    n += 1", "    total += 2 * n - 1", "print(total)"]),
    },
    key: { kind: "number", value: 144 },
    explanation:
      "The loop stops when n < 12 is False, which first happens with n at 12. The invariant still holds then, so total is 12 × 12 = 144: the first twelve odd numbers add up to 144.",
    hints: ["What is n when the loop stops?", "The invariant holds when the loop stops too."],
    run: { value: "total" },
  }),
  written({
    id: "iv-digits",
    concept: "py.invariants",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "iv-end",
    prompt:
      "Each time Python reaches the line `while n > 0:`, `total` plus the digit sum of `n` is 19, the digit sum of 4096. What does `total` hold when Python reaches that line with `n` equal to 40?",
    question: { kind: "number", code: DIGITS },
    key: { kind: "number", value: 15 },
    explanation:
      "The digit sum of 40 is 4, so the invariant gives total = 19 − 4 = 15: the 6 and the 9 already taken off the end of 4096.",
    hints: ["What is the digit sum of 40?", "total plus that is 19."],
    check: stateAt(DIGITS, 3, 3, "total"),
  }),
  written({
    id: "iv-write-smallest",
    concept: "py.invariants",
    mode: "reasoning",
    difficulty: 0,
    slot: "st-write",
    prompt:
      "`smallest(xs)` should return the smallest item of a list that is not empty, keeping the invariant that at the start of each pass `low` is the smallest of the items seen so far. It starts `low` at 0, so the invariant fails before the first pass, and `smallest([5, 3, 8])` gives 0. Fix it, without using `min`.",
    question: {
      kind: "code",
      fileName: "smallest.py",
      starterCode: `def smallest(xs):
    low = 0
    for x in xs:
        if x < low:
            low = x
    return low
`,
      tests: `def test_example():
    expect_equal(smallest([5, 3, 8]), 3)


def test_one_item():
    expect_equal(smallest([7]), 7)


def test_negatives():
    expect_equal(smallest([-2, -9, 4]), -9)


def test_repeats():
    expect_equal(smallest([4, 4, 1, 9, 1]), 1)
`,
    },
    solution: `def smallest(xs):
    low = xs[0]
    for x in xs[1:]:
        if x < low:
            low = x
    return low
`,
    hints: [
      "Before the first pass, what is the smallest of the items seen so far?",
      "What is the smallest of a list of one item?",
    ],
  }),
  written({
    id: "iv-write-second",
    concept: "py.invariants",
    mode: "reasoning",
    difficulty: 1,
    slot: "st-write",
    prompt:
      "Define `second_largest(xs)` for a list of at least two numbers. Keep the invariant that at the start of each pass `best` and `second` are the largest and second largest of the items seen so far, a repeat counting as its own item, so `second_largest([5, 5, 1])` is 5. The starter keeps `best` right but never moves `second`.",
    question: {
      kind: "code",
      fileName: "second.py",
      starterCode: `def second_largest(xs):
    best = max(xs[0], xs[1])
    second = min(xs[0], xs[1])
    for x in xs[2:]:
        if x > best:
            best = x
    return second
`,
      tests: `def test_example():
    expect_equal(second_largest([3, 9, 4, 7]), 7)


def test_repeat():
    expect_equal(second_largest([5, 5, 1]), 5)


def test_two_items():
    expect_equal(second_largest([1, 2]), 1)


def test_new_best():
    expect_equal(second_largest([2, 8, 10, 6]), 8)
    expect_equal(second_largest([10, 3, 9, 1]), 9)
`,
    },
    solution: `def second_largest(xs):
    best = max(xs[0], xs[1])
    second = min(xs[0], xs[1])
    for x in xs[2:]:
        if x > best:
            second = best
            best = x
        elif x > second:
            second = x
    return second
`,
    hints: [
      "When a new best arrives, what happens to the old best?",
      "An item that is not a new best may still beat second.",
    ],
  }),
];
