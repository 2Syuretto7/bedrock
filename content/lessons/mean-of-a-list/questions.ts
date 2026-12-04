import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for The mean of a list, each served as written. */
export const questions = [
  written({
    id: "mean-share",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -2,
    seconds: 20,
    slot: "mean-share",
    prompt:
      "Three friends have 2, 7 and 9 sweets. They pool them and share them out equally. How many sweets does each friend get?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["18", "9", "7"],
    explanation: "Together they have 2 + 7 + 9 = 18 sweets, and 18 shared between 3 friends is 6 each.",
    hints: [
      "Pool them first: how many sweets are there altogether?",
      "Then deal the pool out equally between the three friends.",
    ],
  }),
  written({
    id: "mean-formula",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mean-formula",
    prompt: "Write the mean of the three numbers $a$, $b$ and $c$.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{a+b+c}{3}" },
    wrong: ["a+b+\\frac{c}{3}", "\\frac{abc}{3}", "\\frac{a+b+c}{2}"],
    explanation: "Their sum is a + b + c, and there are three of them, so the mean is (a + b + c) / 3.",
    hints: ["Add the three numbers first.", "Then divide by how many numbers there are."],
  }),
  written({
    id: "mean-missing",
    concept: "stats.mean",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0,
    slot: "mean-missing",
    prompt: "The mean of 4, 8 and $x$ is 6. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "Three numbers with a mean of 6 add up to 3 × 6 = 18. So 4 + 8 + x = 18, and x = 6.",
    hints: [
      "If three numbers have a mean of 6, what must they add up to?",
      "Subtract the two numbers you know from that sum.",
    ],
  }),
  written({
    id: "mean-print",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "mean-print",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`5`", "`5.0`", "`15`", "`3`"],
      code: `xs = [3, 4, 8]
print(sum(xs) / len(xs))`,
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "sum(xs) is 15 and len(xs) is 3. In Python 3, / always gives a float, even when the division is exact, so it prints 5.0.",
    hints: ["Work out sum(xs) and len(xs) first.", "Think about what kind of number the / operator gives in Python 3."],
    run: "stdout",
  }),
  written({
    id: "mean-outlier",
    concept: "stats.mean",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "mean-outlier",
    prompt: "What is the mean of 1, 2, 3 and 100?",
    question: { kind: "number" },
    key: { kind: "number", value: 26.5 },
    wrong: ["2.5", "106", "35.3"],
    explanation:
      "1 + 2 + 3 + 100 = 106, and 106 ÷ 4 = 26.5. Three of the four numbers are below 4, yet one large value drags the mean far above them.",
    hints: ["Add the four numbers.", "Divide by four. The answer need not be a whole number."],
  }),
  written({
    id: "mean-empty",
    concept: "stats.mean",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "mean-empty",
    version: "2",
    prompt: "What happens when this runs? Type what it prints, or the name of the error it stops with.",
    question: {
      kind: "word",
      code: `xs = []
print(sum(xs) / len(xs))`,
    },
    key: { kind: "word", expected: "ZeroDivisionError" },
    explanation:
      "sum([]) is 0 and len([]) is 0, and dividing by zero stops Python with ZeroDivisionError. So your mean must check for an empty list before it divides.",
    hints: ["What are sum([]) and len([])?"],
    run: "error",
  }),
  written({
    id: "lab-mean",
    concept: "stats.mean",
    mode: "reasoning",
    difficulty: 0,
    slot: "lab-mean",
    prompt:
      "Complete `mean(xs)` so that it returns the mean of the numbers in `xs`. If `xs` is empty, raise `ValueError`.",
    question: {
      kind: "code",
      fileName: "mean.py",
      starterCode: `def mean(xs):
    """Return the arithmetic mean of the numbers in xs."""
    # Replace this line with your code.
    return 0


print(mean([2, 4, 9]))
`,
      tests: `def test_three_numbers():
    expect_equal(mean([1, 2, 3]), 2)


def test_one_number():
    expect_equal(mean([7]), 7)


def test_decimals():
    expect_close(mean([0.1, 0.2, 0.3]), 0.2)


def test_negative_numbers():
    expect_equal(mean([-4, 4, -2, 2]), 0)


def test_empty_list_raises_value_error():
    with expect_raises(ValueError):
        mean([])
`,
    },
    solution: `def mean(xs):
    """Return the arithmetic mean of the numbers in xs."""
    if not xs:
        raise ValueError("the mean of an empty list is undefined")
    return sum(xs) / len(xs)


print(mean([2, 4, 9]))
`,
    hints: [
      "Deal with the empty list first: `not xs` is True exactly when `xs` is empty.",
      '`raise ValueError("...")` stops the function with that error and your message.',
      "For any other list, the mean is the total divided by the count, and Python has a built-in function for each.",
    ],
  }),
  written({
    id: "lab-running-mean",
    concept: "stats.running-mean",
    mode: "reasoning",
    difficulty: 1,
    slot: "lab-running-mean",
    prompt:
      "Complete `running_mean(xs)` so that it returns a new list whose item `i` is the mean of the first `i + 1` numbers. For `[2, 4, 9]` that is `[2, 3, 5]`. An empty list gives an empty list, and `xs` itself must not change.",
    question: {
      kind: "code",
      fileName: "running_mean.py",
      starterCode: `def running_mean(xs):
    """Return a list whose item i is the mean of xs[0] up to xs[i]."""
    # Replace this line with your code.
    return []


print(running_mean([2, 4, 9]))
`,
      tests: `def test_three_numbers():
    expect_equal(running_mean([2, 4, 9]), [2, 3, 5])


def test_halves():
    expect_equal(running_mean([1, 2, 3, 4]), [1, 1.5, 2, 2.5])


def test_one_number():
    expect_equal(running_mean([7]), [7])


def test_empty_list_gives_an_empty_list():
    expect_equal(running_mean([]), [])


def test_leaves_the_list_alone():
    xs = [3, 1]
    running_mean(xs)
    expect_equal(xs, [3, 1])
`,
    },
    solution: `def running_mean(xs):
    """Return a list whose item i is the mean of xs[0] up to xs[i]."""
    out = []
    total = 0
    for i, x in enumerate(xs):
        total += x
        out.append(total / (i + 1))
    return out


print(running_mean([2, 4, 9]))
`,
    hints: [
      "Keep a running total, and add each number to it in turn.",
      "After adding the number at index i, the count so far is i + 1.",
      "Build a new list and append each running mean to it, so `xs` itself never changes.",
    ],
  }),
];
