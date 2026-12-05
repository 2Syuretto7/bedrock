import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Where names live, each served as written. */
export const questions = [
  // Local and global names.
  written({
    id: "sc-gone",
    concept: "py.scope",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sc-local",
    prompt: "This program stops with an error on its last line. What is the error's name?",
    question: {
      kind: "word",
      code: `def tip(bill):
    share = bill // 10
    return share

total = tip(450)
print(share)
`,
    },
    key: { kind: "word", expected: "NameError" },
    wrong: ["TypeError", "ValueError", "SyntaxError"],
    explanation:
      "share is local to tip: it exists only while a call of tip runs. Outside the function there is no name share, so the last line stops with NameError: name 'share' is not defined.",
    hints: ["Where was share made?", "Do a call's names outlive the call?"],
    run: "error",
  }),
  written({
    id: "sc-fresh",
    concept: "py.scope",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sc-local",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def counter():
    count = 0
    count = count + 1
    return count

print(counter(), counter(), counter())
`,
    },
    key: { kind: "output", expected: "1 1 1" },
    wrong: ["1 2 3", "3 3 3", "0 0 0"],
    explanation:
      "Each call starts with fresh local names, so count starts at 0 every time and every call returns 1. Nothing carries over from one call to the next.",
    hints: ["Does count keep its value between calls?", "What does one call return?"],
  }),
  written({
    id: "sc-rate",
    concept: "py.scope",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sc-global",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rate = 5

def charge(units):
    return units * rate

print(charge(3))
rate = 10
print(charge(3))
`,
    },
    key: { kind: "output", expected: "15\n30" },
    wrong: ["15\n15", "30\n30", "15"],
    explanation:
      "charge reads the global rate at the moment it is called. The first call sees 5 and returns 15; by the second call rate is 10, so it returns 30.",
    hints: ["When does charge look up rate?", "What is rate at each call?"],
  }),
  written({
    id: "sc-shadow-global",
    concept: "py.scope",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sc-shadow",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 1

def change():
    x = 99
    return x

y = change()
print(x, y)
`,
    },
    key: { kind: "output", expected: "1 99" },
    wrong: ["99 99", "1 1", "99 1"],
    explanation:
      "Assigning x inside change makes a local x, which is 99 and is returned. The global x is never touched, so it is still 1.",
    hints: ["Which x does the assignment inside change make?", "Is the global x ever assigned again?"],
  }),
  written({
    id: "sc-parameter",
    concept: "py.scope",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sc-shadow",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `n = 10

def double(n):
    n = n * 2
    return n

print(double(3), n)
`,
    },
    key: { kind: "output", expected: "6 10" },
    wrong: ["20 10", "6 6", "6 20"],
    explanation:
      "The parameter n is local to the call, so inside it n starts as 3 and becomes 6, which is returned. The global n is a different name that stays 10.",
    hints: ["Which n does the call work on?", "Is the global n ever changed?"],
  }),
  written({
    id: "sc-unbound",
    concept: "py.scope",
    mode: "reasoning",
    seconds: 60,
    difficulty: 0.5,
    slot: "sc-unbound",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `total = 0

def add(amount):
    total = total + amount
    return total

add(5)
`,
    },
    key: { kind: "word", expected: "UnboundLocalError" },
    explanation:
      "add assigns to total, so total is local throughout add. The right-hand side reads that local total before it has a value: UnboundLocalError: cannot access local variable 'total' where it is not associated with a value.",
    hints: ["Does add assign to total?", "Which total does the right-hand side read?"],
    run: "error",
  }),
  written({
    id: "sc-trace",
    concept: "py.scope",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "sc-global",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = 3
b = 4

def f(a):
    b = a + 1
    return a * b

c = f(b)
print(a, b, c)
`,
    },
    key: { kind: "output", expected: "3 4 20" },
    explanation:
      "The call f(b) gives the local a the value 4. Inside, the local b is 5, and the call returns 4 × 5 = 20. The global a and b are never assigned again, so they are still 3 and 4.",
    hints: ["What value does the local a take?", "Which b does the assignment inside f make?"],
  }),
  written({
    id: "sc-write-fix",
    concept: "py.scope",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sc-write",
    prompt:
      "Calling `add_up` stops with `UnboundLocalError`. Fix `add_up(n)` so that it returns 1 + 2 + … + `n`, keeping its running total in a local name, and so that calling it twice gives the same answer twice. Then print `add_up(100)`.",
    question: {
      kind: "code",
      fileName: "add_up.py",
      starterCode: `total = 0


def add_up(n):
    for k in range(1, n + 1):
        total = total + k
    return total
`,
      tests: `def test_small():
    expect_equal((add_up(1), add_up(4)), (1, 10))


def test_same_answer_twice():
    expect_equal((add_up(3), add_up(3)), (6, 6))


def test_program():
    expect_equal(output(), "5050\\n")
`,
    },
    solution: `def add_up(n):
    running = 0
    for k in range(1, n + 1):
        running = running + k
    return running


print(add_up(100))
`,
    hints: ["Start the total at 0 inside the function, so each call has its own.", "Return it after the loop."],
  }),

  // Functions that call functions.
  written({
    id: "co-squares",
    concept: "py.composition",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "co-calls",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def square(n):
    return n * n

def sum_of_squares(a, b):
    return square(a) + square(b)

print(sum_of_squares(3, 4))
`,
    },
    key: { kind: "output", expected: "25" },
    wrong: ["49", "7", "12"],
    explanation: "sum_of_squares calls square twice: square(3) is 9 and square(4) is 16, so it returns 9 + 16 = 25.",
    hints: ["What does each call of square return?", "Add the two results."],
  }),
  written({
    id: "co-small",
    concept: "py.composition",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "co-calls",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def is_small(n):
    return n < 10

def count_small(a, b):
    count = 0
    for n in range(a, b):
        if is_small(n):
            count = count + 1
    return count

print(count_small(5, 15))
`,
    },
    key: { kind: "output", expected: "5" },
    wrong: ["10", "4", "6"],
    explanation:
      "count_small asks is_small about each n from 5 to 14. It returns True for 5, 6, 7, 8 and 9, so the count is 5.",
    hints: ["Which numbers does range(5, 15) give?", "For which of them is n < 10?"],
  }),
  written({
    id: "co-later",
    concept: "py.composition",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "co-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def first():
    return second() + 1

def second():
    return 10

print(first())
`,
    },
    key: { kind: "output", expected: "11" },
    wrong: ["10", "12", "NameError"],
    explanation:
      "first is called on the last line, and by then both def lines have run, so second exists when first calls it. second returns 10, and first returns 11.",
    hints: ["When is first actually called?", "Does second exist by then?"],
  }),
  written({
    id: "co-biggest",
    concept: "py.composition",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "co-calls",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def bigger(a, b):
    if a > b:
        return a
    return b

def biggest(a, b, c):
    return bigger(bigger(a, b), c)

print(biggest(4, 9, 7))
`,
    },
    key: { kind: "output", expected: "9" },
    wrong: ["7", "4", "20"],
    explanation: "The inner call bigger(4, 9) returns 9, and then bigger(9, 7) returns 9. So biggest returns 9.",
    hints: ["Work out the inner call of bigger first.", "Then compare its result with c."],
  }),
  written({
    id: "co-order",
    concept: "py.composition",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "co-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def inner():
    print("inner")
    return 1

def outer():
    print("outer starts")
    value = inner()
    print("outer ends")
    return value + 1

print(outer())
`,
    },
    key: { kind: "output", expected: "outer starts\ninner\nouter ends\n2" },
    wrong: [
      "inner\nouter starts\nouter ends\n2",
      "outer starts\nouter ends\ninner\n2",
      "outer starts\ninner\nouter ends",
    ],
    explanation:
      "outer starts and prints first. It then pauses while inner runs, prints inner and returns 1. outer carries on, prints outer ends and returns 2, which the last line prints.",
    hints: ["Which function starts running first?", "outer waits for inner to return before going on."],
  }),
  written({
    id: "co-bill",
    concept: "py.composition",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "co-build",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tax(amount):
    return amount * 18 // 100

def total(price, qty):
    subtotal = price * qty
    return subtotal + tax(subtotal)

print(total(50, 4), total(25, 2))
`,
    },
    key: { kind: "output", expected: "236 59" },
    explanation:
      "total(50, 4): the subtotal is 200 and tax(200) is 36, so 236. total(25, 2): the subtotal is 50 and tax(50) is 900 // 100 = 9, so 59.",
    hints: ["Work out the subtotal first.", "Then call tax on the subtotal, with floor division."],
  }),
  written({
    id: "co-checks",
    concept: "py.composition",
    mode: "reasoning",
    seconds: 75,
    difficulty: 0.5,
    slot: "co-calls",
    prompt: "How many lines does this program print?",
    question: {
      kind: "number",
      code: `def check(n):
    print("checking", n)
    return n % 3 == 0

def count_threes(a, b):
    count = 0
    for n in range(a, b):
        if check(n):
            count = count + 1
    return count

print(count_threes(1, 10))
`,
    },
    key: { kind: "number", value: 10 },
    explanation:
      "count_threes calls check once for each n from 1 to 9, and each call prints one line: 9 lines. Then the last line prints the count, 3: 10 lines in all.",
    hints: ["How many times is check called?", "Do not forget the final print."],
    run: "lines",
  }),
  written({
    id: "co-write-leap",
    concept: "py.composition",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sc-write",
    prompt:
      "Write three functions, each using the one before. `is_leap(year)` returns whether `year` is a leap year: divisible by 4, except years divisible by 100 that are not divisible by 400. `days_in(year)` returns 366 or 365. `days_between(start, stop)` returns the total days in the years from `start` up to but not including `stop`.",
    question: {
      kind: "code",
      fileName: "calendar_days.py",
      starterCode: `def is_leap(year):
    return year % 4 == 0
`,
      tests: `def test_is_leap():
    expect_equal([is_leap(y) for y in (2024, 2023, 1900, 2000)], [True, False, False, True])


def test_days_in():
    expect_equal((days_in(2024), days_in(2025)), (366, 365))


def test_days_between():
    expect_equal((days_between(2020, 2024), days_between(1899, 1901)), (1461, 730))
`,
    },
    solution: `def is_leap(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0


def days_in(year):
    if is_leap(year):
        return 366
    return 365


def days_between(start, stop):
    total = 0
    for year in range(start, stop):
        total = total + days_in(year)
    return total
`,
    hints: [
      "In is_leap, test the most special case, divisible by 400, first.",
      "days_in asks is_leap; days_between asks days_in for each year.",
    ],
  }),
  written({
    id: "co-write-harshad",
    concept: "py.composition",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sc-write",
    prompt:
      "A Harshad number is divisible by the sum of its digits, as 18 is by 1 + 8. Define `digit_sum(n)`, then `is_harshad(n)` using it, then `count_harshad(stop)` that counts the Harshad numbers from 1 up to but not including `stop`, using `is_harshad`. Then print `count_harshad(101)`.",
    question: {
      kind: "code",
      fileName: "harshad.py",
      starterCode: `def digit_sum(n):
    total = 0
    while n > 0:
        total = total + n % 10
        n = n // 10
    return total
`,
      tests: `def test_digit_sum():
    expect_equal((digit_sum(7), digit_sum(472)), (7, 13))


def test_is_harshad():
    expect_equal([is_harshad(n) for n in (18, 19, 21, 100)], [True, False, True, True])


def test_count():
    expect_equal(count_harshad(21), 13)


def test_program():
    expect_equal(output(), "33\\n")
`,
    },
    solution: `def digit_sum(n):
    total = 0
    while n > 0:
        total = total + n % 10
        n = n // 10
    return total


def is_harshad(n):
    return n % digit_sum(n) == 0


def count_harshad(stop):
    found = 0
    for n in range(1, stop):
        if is_harshad(n):
            found = found + 1
    return found


print(count_harshad(101))
`,
    hints: [
      "is_harshad needs one line: is n divisible by digit_sum(n)?",
      "count_harshad asks is_harshad about each n.",
    ],
  }),
];
