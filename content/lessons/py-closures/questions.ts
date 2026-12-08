import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Closures and decorators, each served as written. */
export const questions = [
  // Closures.
  written({
    id: "cz-adder",
    concept: "py.closures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cz-closures",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def make_adder(n):
    def add(x):
        return x + n
    return add

f = make_adder(10)
print(f(5), make_adder(1)(f(0)))
`,
    },
    key: { kind: "output", expected: "15 11" },
    wrong: ["15 1", "5 11", "15 10"],
    explanation:
      "f keeps n = 10, so f(5) is 15 and f(0) is 10. make_adder(1) makes a new function with its own n = 1, and calling it on 10 gives 11.",
    hints: ["What n does f keep?", "make_adder(1)(...) makes a function and calls it at once."],
  }),
  written({
    id: "cz-log",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cz-closures",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def make_log():
    lines = []
    def log(msg):
        lines.append(msg)
        return len(lines)
    return log

first = make_log()
second = make_log()
first("a")
first("b")
print(first("c"), second("x"))
`,
    },
    key: { kind: "output", expected: "3 1" },
    wrong: ["3 4", "1 1", "2 1"],
    explanation:
      "Each call of make_log makes a fresh list. first has had three messages, so its list has 3; second has had one. Appending changes the list without assigning to the name, so no nonlocal is needed.",
    hints: ["Do first and second share one list?", "How many messages has each been given?"],
  }),
  written({
    id: "cz-unbound",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cz-closures",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def make_counter():
    count = 0
    def tick():
        count += 1
        return count
    return tick

tick = make_counter()
print(tick())
`,
    },
    key: { kind: "word", expected: "UnboundLocalError" },
    wrong: ["AttributeError", "TypeError", "SyntaxError"],
    explanation:
      "count += 1 assigns to count, which makes count a local name of tick, and it has no value yet when 1 is added: UnboundLocalError. nonlocal count would make it the outer count.",
    hints: ["Assigning to a name in a function makes it local there.", "Which line would fix it?"],
    run: "error",
  }),
  written({
    id: "cz-late-binding",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `fs = [lambda x: x + i for i in range(3)]
print([f(10) for f in fs])
`,
    },
    key: { kind: "output", expected: "[12, 12, 12]" },
    wrong: ["[10, 11, 12]", "[12, 11, 10]", "[10, 10, 10]"],
    explanation:
      "The three lambdas share the one name i, and use its value when they are called. By then the loop has finished with i = 2, so each gives 10 + 2.",
    hints: ["When does each lambda look up i?", "What is i once the comprehension has finished?"],
  }),
  written({
    id: "cz-default-fix",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `fs = [lambda x, i=i: x * i for i in range(1, 4)]
print([f(2) for f in fs])
`,
    },
    key: { kind: "output", expected: "[2, 4, 6]" },
    wrong: ["[6, 6, 6]", "[3, 3, 3]", "[2, 2, 2]"],
    explanation:
      "A default value is worked out when the function is made, so each lambda keeps the i of its own pass: 1, 2 and 3. Called on 2 they give 2, 4 and 6.",
    hints: ["When is a default value worked out?", "What does each lambda keep as its own i?"],
  }),
  written({
    id: "cz-read-later",
    concept: "py.closures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def outer():
    x = 1
    def inner():
        return x * 10
    x = 5
    return inner

print(outer()())
`,
    },
    key: { kind: "output", expected: "50" },
    explanation:
      "inner keeps the name x, not the value it had when inner was made. By the time inner is called, x is 5, so it returns 50.",
    hints: ["Does inner keep x's value, or the name x?", "What is x when inner is finally called?"],
  }),
  written({
    id: "cz-bank",
    concept: "py.closures",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cz-closures",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def make_account(balance):
    def move(amount):
        nonlocal balance
        if balance + amount < 0:
            return balance
        balance += amount
        return balance
    return move

acct = make_account(50)
acct(-20)
acct(-40)
n = acct(15)
`,
    },
    key: { kind: "number", value: 45 },
    explanation:
      "balance starts at 50. Taking 20 leaves 30. Taking 40 would go below 0, so nothing changes and it stays 30. Adding 15 makes 45.",
    hints: ["Follow balance call by call.", "What happens when a move would go below 0?"],
    run: { value: "n" },
  }),
  written({
    id: "cz-write-averager",
    concept: "py.closures",
    mode: "reasoning",
    difficulty: 1,
    slot: "cz-write",
    prompt:
      "Define `make_averager()` that returns a function `add(x)`. Each call of `add` takes a number and returns the mean of all the numbers given to that function so far. Then make one averager, give it 4 and then 8, and print what each call returns, each on a line of its own.",
    question: {
      kind: "code",
      fileName: "averager.py",
      starterCode: `def make_averager():
    def add(x):
        return x
    return add
`,
      tests: `def test_running_mean():
    add = make_averager()
    expect_close(add(10), 10.0)
    expect_close(add(20), 15.0)
    expect_close(add(0), 10.0)


def test_each_averager_is_its_own():
    a = make_averager()
    b = make_averager()
    a(100)
    expect_close(b(2), 2.0)


def test_program():
    expect_equal(output(), "4.0\\n6.0\\n")
`,
    },
    solution: `def make_averager():
    total = 0
    count = 0

    def add(x):
        nonlocal total, count
        total += x
        count += 1
        return total / count

    return add


averager = make_averager()
print(averager(4))
print(averager(8))
`,
    hints: ["Keep a running total and a count in make_averager.", "add assigns to them, so it needs nonlocal."],
  }),

  // Decorators.
  written({
    id: "dk-doubled",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def doubled(f):
    def wrapper(x):
        return 2 * f(x)
    return wrapper

@doubled
def inc(x):
    return x + 1

print(inc(3))
`,
    },
    key: { kind: "output", expected: "8" },
    wrong: ["4", "7", "6"],
    explanation: "@doubled makes inc the wrapper. inc(3) calls the old inc on 3, giving 4, and doubles it: 8.",
    hints: ["What does the name inc stand for after the decorator?", "Which happens first, the + 1 or the doubling?"],
  }),
  written({
    id: "dk-tag-twice",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def tag(f):
    return lambda: "<" + f() + ">"

@tag
@tag
def word():
    return "hi"

print(word())
`,
    },
    key: { kind: "output", expected: "<<hi>>" },
    wrong: ["<hi>", "hi", "<hi><hi>"],
    explanation: "word is tag(tag(word)). The inner tag gives <hi>, and the outer tag wraps that again: <<hi>>.",
    hints: ["Two decorators mean the function is wrapped twice.", "Work from the inside out."],
  }),
  written({
    id: "dk-order",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def add1(f):
    return lambda x: f(x) + 1

def times2(f):
    return lambda x: f(x) * 2

@add1
@times2
def same(x):
    return x

print(same(5))
`,
    },
    key: { kind: "output", expected: "11" },
    wrong: ["12", "10", "7"],
    explanation:
      "The decorator nearest the def goes on first, so same is add1(times2(same)). A call doubles 5 to 10 inside, then adds 1 outside: 11.",
    hints: ["Which decorator is applied first?", "Write it as one function of another."],
  }),
  written({
    id: "dk-name",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-cache",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def logged(f):
    def wrapper(*args):
        return f(*args)
    return wrapper

@logged
def area(w, h):
    return w * h

print(area.__name__, area(3, 4))
`,
    },
    key: { kind: "output", expected: "wrapper 12" },
    wrong: ["area 12", "logged 12", "wrapper 7"],
    explanation:
      "area now names the wrapper, whose __name__ is 'wrapper'; functools.wraps would copy 'area' across. The call passes 3 and 4 on, so it returns 12.",
    hints: ["What function does the name area stand for now?", "Does the wrapper change the answer?"],
  }),
  written({
    id: "dk-cache-list",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-cache",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `from functools import cache

@cache
def total(xs):
    return sum(xs)

print(total((1, 2)))
print(total([1, 2]))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "KeyError", "AttributeError"],
    explanation:
      "cache keys its dictionary by the arguments. A tuple is hashable, so the first call prints 3; a list is not, so the second stops with TypeError: unhashable type: 'list'.",
    hints: ["What does cache use the arguments for?", "Which of a tuple and a list is hashable?"],
    run: "error",
  }),
  written({
    id: "dk-cache-runs",
    concept: "py.decorators",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dk-cache",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from functools import cache

ran = []

@cache
def square(k):
    ran.append(k)
    return k * k

for k in [3, 1, 3, 2, 1, 3]:
    square(k)
n = len(ran)
`,
    },
    key: { kind: "number", value: 3 },
    explanation:
      "The body runs only for arguments the cache has not seen: 3, 1 and 2, once each. The repeats are answered from the cache, so ran has 3 items.",
    hints: ["When does the body of a cached function run?", "How many different arguments are there?"],
    run: { value: "n" },
  }),
  written({
    id: "dk-fib-calls",
    concept: "py.decorators",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dk-decorators",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `calls = []

def counted(f):
    def wrapper(k):
        calls.append(k)
        return f(k)
    return wrapper

@counted
def fib(k):
    return k if k < 2 else fib(k - 1) + fib(k - 2)

fib(5)
n = len(calls)
`,
    },
    key: { kind: "number", value: 15 },
    explanation:
      "The recursive calls inside fib use the name fib, which is the wrapper, so every call is counted. fib(5) makes 1 + 9 + 5 calls: itself, the 9 of fib(4) and the 5 of fib(3). That is 15.",
    hints: [
      "Do the recursive calls go through the wrapper?",
      "Calls of fib(k): 1 for k = 0 or 1, and 1 + calls of fib(k − 1) + calls of fib(k − 2) after that.",
    ],
    run: { value: "n" },
  }),
  written({
    id: "dk-write-clamp",
    concept: "py.decorators",
    mode: "reasoning",
    difficulty: 1,
    slot: "cz-write",
    prompt:
      "Define a decorator `percent(f)` whose wrapper passes on any positional and keyword arguments to `f` and returns its answer limited to between 0 and 100: below 0 gives 0 and above 100 gives 100. Then decorate `def score(right, total, bonus=0): return 100 * right / total + bonus` with it and print `score(9, 10, bonus=15)`.",
    question: {
      kind: "code",
      fileName: "percent.py",
      starterCode: `def percent(f):
    return f
`,
      tests: `def test_limits():
    @percent
    def same(x):
        return x

    expect_equal(same(-5), 0)
    expect_equal(same(50), 50)
    expect_equal(same(130), 100)


def test_passes_arguments_on():
    @percent
    def add(a, b, c=0):
        return a + b + c

    expect_equal(add(1, 2), 3)
    expect_equal(add(1, 2, c=200), 100)


def test_program():
    expect_equal(output(), "100\\n")
`,
    },
    solution: `def percent(f):
    def inner(*args, **kwargs):
        return max(0, min(100, f(*args, **kwargs)))
    return inner


@percent
def score(right, total, bonus=0):
    return 100 * right / total + bonus


print(score(9, 10, bonus=15))
`,
    hints: [
      "The wrapper takes *args and **kwargs and passes them on unchanged.",
      "min with 100 caps the answer; max with 0 floors it.",
    ],
  }),
];
