import "server-only";
import { written } from "@/engine/learn/items";

/** Counts the calls a function makes of itself, for tests that a function is recursive. */
const CALLS_ITSELF = `def calls_itself(f, *args):
    name = f.__name__
    seen = []

    def watch(*a):
        seen.append(a)
        return f(*a)

    f.__globals__[name] = watch
    try:
        f(*args)
    finally:
        f.__globals__[name] = f
    return len(seen)
`;

/** The questions written for Functions that call themselves, each served as written. */
export const questions = [
  // Recursion.
  written({
    id: "rc-total",
    concept: "py.recursion",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "rc-idea",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(4))
`,
    },
    key: { kind: "output", expected: "10" },
    wrong: ["4", "24", "9"],
    explanation:
      "total(4) is 4 + total(3), which is 4 + 3 + total(2), and so on down to total(0), which is 0. So it is 4 + 3 + 2 + 1 + 0 = 10.",
    hints: ["Write total(4) in terms of total(3).", "Keep going down to the base case."],
  }),
  written({
    id: "rc-power",
    concept: "py.recursion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rc-idea",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def power(b, e):
    if e == 0:
        return 1
    return b * power(b, e - 1)

print(power(3, 4))
`,
    },
    key: { kind: "output", expected: "81" },
    wrong: ["12", "64", "27"],
    explanation:
      "Each call multiplies by b once and lowers e by 1, until e is 0 and the call returns 1. So power(3, 4) is 3 × 3 × 3 × 3 × 1 = 81.",
    hints: ["How many times is 3 multiplied in?", "What does the base case return?"],
  }),
  written({
    id: "rc-countdown",
    concept: "py.recursion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rc-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def countdown(n):
    if n == 0:
        print("lift off")
        return
    print(n)
    countdown(n - 1)

countdown(3)
`,
    },
    key: { kind: "output", expected: "3\n2\n1\nlift off" },
    wrong: ["1\n2\n3\nlift off", "3\n2\n1\n0\nlift off", "lift off\n1\n2\n3"],
    explanation:
      "Each call prints its n before making the next call, so the numbers come out 3, 2, 1 as the calls go down. The call with n = 0 is the base case: it prints lift off instead of a number.",
    hints: ["Does each call print before or after its own call?", "What does the call with n = 0 print?"],
  }),
  written({
    id: "rc-up",
    concept: "py.recursion",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "rc-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def up(n):
    if n == 0:
        return
    up(n - 1)
    print(n)

up(3)
`,
    },
    key: { kind: "output", expected: "1\n2\n3" },
    wrong: ["3\n2\n1", "0\n1\n2\n3", "1\n2"],
    explanation:
      "Each call makes its smaller call first and prints only after that call has finished. So up(1) prints before up(2), which prints before up(3): 1, 2, 3.",
    hints: ["Does each call print before or after its own call?", "Which call finishes first?"],
  }),
  written({
    id: "rc-digits",
    concept: "py.recursion",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "rc-design",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def digits(n):
    if n < 10:
        return 1
    return 1 + digits(n // 10)

print(digits(40721))
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["4", "6", "14"],
    explanation:
      "Each call drops the last digit with // 10 and adds 1, until one digit is left, which counts 1. 40721 has five digits, so the answer is 5.",
    hints: ["What does n // 10 do to a number?", "How many times can you drop a digit before one is left?"],
  }),
  written({
    id: "rc-halves",
    concept: "py.recursion",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "rc-design",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def halves(n):
    if n <= 1:
        return 0
    return 1 + halves(n // 2)

print(halves(100))
`,
    },
    key: { kind: "output", expected: "6" },
    explanation:
      "The calls go 100, 50, 25, 12, 6, 3, 1, and each one above 1 adds 1. That is 6 halvings, about the number of binary digits of 100 less one.",
    hints: ["Write out the arguments of the calls.", "The call with 1 returns 0."],
  }),
  written({
    id: "rc-fibonacci",
    concept: "py.recursion",
    mode: "reasoning",
    seconds: 90,
    difficulty: 1,
    slot: "rc-trace",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(n):
    if n < 2:
        return n
    return f(n - 1) + f(n - 2)

print(f(7))
`,
    },
    key: { kind: "output", expected: "13" },
    explanation:
      "f(0) is 0 and f(1) is 1, and each larger value is the sum of the two before: 0, 1, 1, 2, 3, 5, 8, 13. So f(7) is 13, the Fibonacci numbers.",
    hints: ["Work upwards from f(0) and f(1).", "Each value is the sum of the two before it."],
  }),
  written({
    id: "rc-write-digit-sum",
    concept: "py.recursion",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rc-write",
    prompt:
      "Define a recursive function `digit_sum(n)` that returns the sum of the digits of a whole number `n`. A number below 10 is its own digit sum; otherwise it is the last digit plus the digit sum of the rest. No loops.",
    question: {
      kind: "code",
      fileName: "digit_sum.py",
      starterCode: `def digit_sum(n):
    return n
`,
      tests: `${CALLS_ITSELF}

def test_values():
    expect_equal([digit_sum(n) for n in (0, 7, 45, 4721, 99999)], [0, 7, 9, 14, 45])


def test_is_recursive():
    expect_equal(calls_itself(digit_sum, 4721) >= 1, True)
`,
    },
    solution: `def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
`,
    hints: ["n % 10 is the last digit and n // 10 is the rest.", "The base case is a number below 10."],
  }),
  written({
    id: "rc-write-binary",
    concept: "py.recursion",
    mode: "reasoning",
    difficulty: 1,
    slot: "rc-write",
    prompt:
      'Define a recursive function `to_binary(n)` that returns the binary digits of a whole number `n` as a string, such as `"1101"` for 13. A number below 2 is its own digit; otherwise it is the binary of `n // 2` followed by the digit `n % 2`. No loops.',
    question: {
      kind: "code",
      fileName: "binary.py",
      starterCode: `def to_binary(n):
    return str(n)
`,
      tests: `${CALLS_ITSELF}

def test_values():
    expect_equal([to_binary(n) for n in (0, 1, 2, 13, 255)], ["0", "1", "10", "1101", "11111111"])


def test_matches_python():
    expect_equal(to_binary(1000), bin(1000)[2:])


def test_is_recursive():
    expect_equal(calls_itself(to_binary, 13) >= 1, True)
`,
    },
    solution: `def to_binary(n):
    if n < 2:
        return str(n)
    return to_binary(n // 2) + str(n % 2)
`,
    hints: ["The last binary digit of n is n % 2.", "The digits before it are the binary of n // 2."],
  }),

  // The call stack.
  written({
    id: "cs-lines",
    concept: "py.call-stack",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cs-stack",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `def total(n):
    print("call", n)
    if n == 0:
        return 0
    return n + total(n - 1)

total(5)
`,
    },
    key: { kind: "number", value: 6 },
    wrong: ["5", "7", "15"],
    explanation:
      "Every call prints one line, and the calls are total(5), total(4), down to total(0), the base case: six calls, so six lines.",
    hints: ["Which calls are made?", "Do not forget the base case's own call."],
    run: "lines",
  }),
  written({
    id: "cs-start-end",
    concept: "py.call-stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "cs-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def show(n):
    print("start", n)
    if n > 1:
        show(n - 1)
    print("end", n)

show(3)
`,
    },
    key: { kind: "output", expected: "start 3\nstart 2\nstart 1\nend 1\nend 2\nend 3" },
    wrong: [
      "start 3\nend 3\nstart 2\nend 2\nstart 1\nend 1",
      "start 3\nstart 2\nstart 1\nend 3\nend 2\nend 1",
      "start 1\nstart 2\nstart 3\nend 3\nend 2\nend 1",
    ],
    explanation:
      "Each call starts, then waits on the stack while the smaller call runs. The innermost call, show(1), ends first, and then the waiting calls end in turn, newest first: end 1, end 2, end 3.",
    hints: ["Does show(3) end before or after show(2)?", "The last call to start is the first to end."],
  }),
  written({
    id: "cs-no-base",
    concept: "py.call-stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cs-depth",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def shrink(n):
    return shrink(n - 1)

shrink(5)
`,
    },
    key: { kind: "word", expected: "RecursionError" },
    wrong: ["TypeError", "ValueError", "ZeroDivisionError"],
    explanation:
      "shrink has no base case, so every call makes another, and the stack grows until Python's limit of about a thousand frames: RecursionError: maximum recursion depth exceeded.",
    hints: ["Is there a call that does not call shrink again?", "What happens to the stack?"],
    run: "error",
  }),
  written({
    id: "cs-step-past",
    concept: "py.call-stack",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "cs-depth",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def down(n):
    if n == 0:
        return 0
    return down(n - 2)

down(7)
`,
    },
    key: { kind: "word", expected: "RecursionError" },
    wrong: ["ZeroDivisionError", "TypeError", "IndexError"],
    explanation:
      "From 7, the calls go 7, 5, 3, 1, −1, −3, … and step right past 0, so the base case is never met. The calls go on until the stack is full: RecursionError.",
    hints: ["Write out the arguments of the calls.", "Does n ever equal 0?"],
    run: "error",
  }),
  written({
    id: "cs-depth-dashes",
    concept: "py.call-stack",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cs-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tree(n, depth=0):
    print("-" * depth + str(n))
    if n > 1:
        tree(n // 2, depth + 1)

tree(10)
`,
    },
    key: { kind: "output", expected: "10\n-5\n--2\n---1" },
    wrong: ["10\n5\n2\n1", "10\n-5\n--2", "-10\n--5\n---2\n----1"],
    explanation:
      "depth starts at its default, 0, and each call passes depth + 1 to the next, so it counts how deep the call is on the stack. n goes 10, 5, 2, 1, and the call with 1 makes no further call.",
    hints: ["What is depth in the first call?", "Each call is one deeper than the call that made it."],
  }),
  written({
    id: "cs-tree-calls",
    concept: "py.call-stack",
    mode: "reasoning",
    seconds: 90,
    difficulty: 1,
    slot: "cs-stack",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `def f(n):
    print(n)
    if n < 2:
        return n
    return f(n - 1) + f(n - 2)

f(4)
`,
    },
    key: { kind: "number", value: 9 },
    explanation:
      "Each call prints one line. f(0) and f(1) make 1 call each. f(2) makes itself plus f(1) and f(0): 3. f(3) makes 1 + 3 + 1 = 5. f(4) makes 1 + 5 + 3 = 9.",
    hints: ["Count the calls for small n first.", "Calls for n are 1 plus the calls for n − 1 and n − 2."],
    run: "lines",
  }),
  written({
    id: "cs-brackets",
    concept: "py.call-stack",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "cs-stack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def build(n):
    if n == 0:
        return "x"
    inner = build(n - 1)
    print(inner)
    return "(" + inner + ")"

print(build(2))
`,
    },
    key: { kind: "output", expected: "x\n(x)\n((x))" },
    explanation:
      "build(2) waits for build(1), which waits for build(0), which returns x. Then build(1) prints x and returns (x), and build(2) prints (x) and returns ((x)), which the last line prints.",
    hints: ["Which call returns first?", "Each call prints what the call below returned."],
  }),
  written({
    id: "cs-write-loop",
    concept: "py.call-stack",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rc-write",
    prompt:
      "This recursive `sum_to(n)` is right, but `sum_to(5000)` stops with `RecursionError`. Rewrite it with a loop, so it returns 1 + 2 + … + `n` for any `n`, however large. Then print `sum_to(5000)`.",
    question: {
      kind: "code",
      fileName: "sum_to.py",
      starterCode: `def sum_to(n):
    if n == 0:
        return 0
    return n + sum_to(n - 1)
`,
      tests: `def test_small():
    expect_equal((sum_to(0), sum_to(1), sum_to(10)), (0, 1, 55))


def test_large():
    expect_equal(sum_to(5000), 12502500)


def test_program():
    expect_equal(output(), "12502500\\n")
`,
    },
    solution: `def sum_to(n):
    running = 0
    for k in range(1, n + 1):
        running = running + k
    return running


print(sum_to(5000))
`,
    hints: ["An accumulator and a for loop over range(1, n + 1) do the same work.", "A loop adds no frames."],
  }),
];
