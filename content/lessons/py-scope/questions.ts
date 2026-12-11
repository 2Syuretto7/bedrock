import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Where names live and how calls fill them, each served as written. */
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
  // Default values.
  written({
    id: "dv-tip",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tip(bill, percent=10):
    return bill * percent // 100

print(tip(500), tip(500, 20))
`,
    },
    key: { kind: "output", expected: "50 100" },
    wrong: ["50 50", "100 100", "5000 10000"],
    explanation:
      "The first call leaves percent out, so it takes its default, 10, and the tip is 50. The second gives 20, so the tip is 100.",
    hints: ["Which call leaves percent out?", "A given argument overrides the default."],
  }),
  written({
    id: "dv-greeting",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

greet("Asha")
greet("Ravi", "Namaste")
`,
    },
    key: { kind: "output", expected: "Hello, Asha!\nNamaste, Ravi!" },
    wrong: ["Hello, Asha!\nHello, Ravi!", "Hello, Asha!\nRavi, Namaste!", "greeting, Asha!\nNamaste, Ravi!"],
    explanation:
      "The first call gives only name, so greeting takes its default, Hello. The second gives both, in order, so greeting is Namaste for that call.",
    hints: ["What is greeting in the first call?", "The second argument goes to the second parameter."],
  }),
  written({
    id: "dv-round",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-default-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(round(3.14159), round(3.14159, 2))
`,
    },
    key: { kind: "output", expected: "3 3.14" },
    wrong: ["3.0 3.14", "3 3.1", "3.14159 3.14"],
    explanation:
      "round's second parameter, the number of decimal places, has a default. Left out, round gives a whole number, 3, an int. Given 2, it rounds to two places: 3.14.",
    hints: ["What does round do with one argument?", "What does the second argument say?"],
  }),
  written({
    id: "dv-power",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def power(base, exponent=2):
    return base ** exponent

print(power(5) - power(2, 3))
`,
    },
    key: { kind: "output", expected: "17" },
    wrong: ["19", "-3", "33"],
    explanation: "power(5) uses the default exponent, 2, so it is 25. power(2, 3) is 2³ = 8. And 25 − 8 = 17.",
    hints: ["What is the exponent in power(5)?", "Work out each call, then subtract."],
  }),
  written({
    id: "dv-order",
    concept: "py.default-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ar-default-use",
    prompt: "This program stops before anything runs. What is the error's name?",
    question: {
      kind: "word",
      code: `def label(text="item", count):
    print(count, text)

label(3)
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    wrong: ["TypeError", "NameError", "ValueError"],
    explanation:
      "A parameter without a default may not come after one with a default, since a call fills parameters from the left. Python refuses to read the def line at all: SyntaxError: parameter without a default follows parameter with a default.",
    hints: ["Look at the order of the parameters.", "Which kind of error stops a program before it runs?"],
    run: "error",
  }),
  written({
    id: "dv-count-up",
    concept: "py.default-args",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "ar-default",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def count_up(stop, start=0, step=1):
    total = 0
    for n in range(start, stop, step):
        total = total + n
    return total

print(count_up(5), count_up(10, 5), count_up(10, 1, 3))
`,
    },
    key: { kind: "output", expected: "10 35 12" },
    explanation:
      "count_up(5) adds 0 to 4: 10. count_up(10, 5) has start 5, so it adds 5 to 9: 35. count_up(10, 1, 3) adds 1, 4 and 7: 12.",
    hints: ["Fill the parameters from the left; the rest take their defaults.", "Write out each range, then add."],
  }),
  written({
    id: "dv-once",
    concept: "py.default-args",
    mode: "reasoning",
    seconds: 60,
    difficulty: 1,
    slot: "ar-default-use",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rate = 5

def charge(units, per=rate):
    return units * per

rate = 10
print(charge(3))
`,
    },
    key: { kind: "output", expected: "15" },
    explanation:
      "A default is worked out once, when the def line runs. rate was 5 then, so per defaults to 5 for good, even though rate later becomes 10. The call returns 3 × 5 = 15.",
    hints: ["When is the default per = rate worked out?", "What was rate at that moment?"],
  }),
  written({
    id: "dv-write-bill",
    concept: "py.default-args",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ar-write",
    prompt:
      "Define `bill(amount, gst=18, tip=0)` that returns `amount` with `gst` per cent added, worked out with `//`, and then `tip` rupees on top. Then print `bill(1200)` and `bill(1200, 5, 100)` on one line.",
    question: {
      kind: "code",
      fileName: "bill.py",
      starterCode: `def bill(amount, gst, tip):
    return amount + amount * gst // 100 + tip
`,
      tests: `def test_defaults():
    expect_equal((bill(100), bill(250)), (118, 295))


def test_given():
    expect_equal((bill(100, 5), bill(100, 0, 20), bill(200, tip=20)), (105, 120, 256))


def test_program():
    expect_equal(output(), "1416 1360\\n")
`,
    },
    solution: `def bill(amount, gst=18, tip=0):
    return amount + amount * gst // 100 + tip


print(bill(1200), bill(1200, 5, 100))
`,
    hints: ["Give gst and tip their defaults in the def line.", "The body does not need to change."],
  }),

  // Keyword arguments.
  written({
    id: "kw-describe",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def describe(name, age):
    print(f"{name} is {age}")

describe(age=30, name="Meera")
`,
    },
    key: { kind: "output", expected: "Meera is 30" },
    wrong: ["30 is Meera", "name is age", "Meera is age"],
    explanation:
      "Keyword arguments go to the parameters they name, whatever their order in the call: name is Meera and age is 30.",
    hints: ["Which parameter does each keyword name?", "Order does not matter for keywords."],
  }),
  written({
    id: "kw-sep",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print("2026", "12", "04", sep="-")
`,
    },
    key: { kind: "output", expected: "2026-12-04" },
    wrong: ["2026 12 04", "2026-12-04-", "2026\n12\n04"],
    explanation:
      'sep is the text print puts between its values, a space by default. Given "-", it joins them with dashes.',
    hints: ["What does sep change?", "sep goes between the values, not after the last."],
  }),
  written({
    id: "kw-end",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-keyword",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for k in range(3):
    print(k, end=" ")
print("go")
`,
    },
    key: { kind: "output", expected: "0 1 2 go" },
    wrong: ["0\n1\n2\ngo", "0 1 2\ngo", "012go"],
    explanation:
      'end is what print puts after its values, a new line by default. With end=" ", the three numbers stay on one line, each followed by a space, and go is printed after them.',
    hints: ["What does end change?", "Where does the new line come?"],
  }),
  written({
    id: "kw-skip",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ar-mixed",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def volume(length, width=1, height=1):
    return length * width * height

print(volume(4, height=3))
`,
    },
    key: { kind: "output", expected: "12" },
    wrong: ["4", "3", "7"],
    explanation:
      "4 fills length by position, the keyword fills height with 3, and width, left empty, takes its default of 1. So the volume is 4 × 1 × 3 = 12.",
    hints: ["Which parameter does the keyword fill?", "What does width take?"],
  }),
  written({
    id: "kw-twice",
    concept: "py.keyword-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ar-errors",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def area(width, height):
    return width * height

print(area(3, width=4))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["SyntaxError", "NameError", "ValueError"],
    explanation:
      "3 fills width by position, and then the keyword tries to fill width again, while height gets nothing: TypeError: area() got multiple values for argument 'width'.",
    hints: ["Which parameter does 3 fill?", "Which parameter does the keyword name?"],
    run: "error",
  }),
  written({
    id: "kw-after",
    concept: "py.keyword-args",
    mode: "reasoning",
    seconds: 45,
    difficulty: 0.5,
    slot: "ar-errors",
    prompt: "This program stops before anything runs. What is the error's name?",
    question: {
      kind: "word",
      code: `def area(width, height):
    return width * height

print(area(width=3, 4))
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    explanation:
      "Once an argument is given by keyword, every argument after it must be too. A positional argument after a keyword cannot be read at all: SyntaxError: positional argument follows keyword argument.",
    hints: ["What comes after the keyword argument?", "Is this caught before the program runs?"],
    run: "error",
  }),
  written({
    id: "kw-prices",
    concept: "py.keyword-args",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "ar-mixed",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def price(base, gst=18, discount=0):
    return base + base * gst // 100 - discount

print(price(100), price(100, discount=10), price(gst=5, base=200))
`,
    },
    key: { kind: "output", expected: "118 108 210" },
    explanation:
      "price(100) uses both defaults: 100 + 18 − 0 = 118. The second keeps gst at 18 and takes 10 off: 108. The third gives base 200 and gst 5 by keyword, so 200 + 10 − 0 = 210.",
    hints: ["Work out each parameter's value for each call.", "Parameters left out take their defaults."],
  }),
  written({
    id: "kw-write-label",
    concept: "py.keyword-args",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ar-write",
    prompt:
      'Define `label(item, price, qty=1, unit="kg")` that returns text such as `Rice: 2 kg at Rs 60`. Then print `label("Rice", 60, qty=2)` and `label("Milk", 30, unit="litre")`, one per line.',
    question: {
      kind: "code",
      fileName: "label.py",
      starterCode: `def label(item, price):
    return item
`,
      tests: `def test_defaults():
    expect_equal(label("Dal", 120), "Dal: 1 kg at Rs 120")


def test_keywords():
    expect_equal(label(price=40, item="Atta", unit="packet"), "Atta: 1 packet at Rs 40")
    expect_equal(label("Sugar", 45, unit="kg", qty=3), "Sugar: 3 kg at Rs 45")


def test_program():
    expect_equal(output(), "Rice: 2 kg at Rs 60\\nMilk: 1 litre at Rs 30\\n")
`,
    },
    solution: `def label(item, price, qty=1, unit="kg"):
    return f"{item}: {qty} {unit} at Rs {price}"


print(label("Rice", 60, qty=2))
print(label("Milk", 30, unit="litre"))
`,
    hints: ["Add the two parameters with their defaults to the def line.", "Build the text with an f-string."],
  }),
];
