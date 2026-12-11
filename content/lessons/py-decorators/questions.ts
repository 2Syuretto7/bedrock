import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Decorators, each served as written. */
export const questions = [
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
    id: "dk-runs-at-def",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `calls = []

def noted(f):
    calls.append(f.__name__)
    return f

@noted
def a():
    return 1

@noted
def b():
    return 2

a(); a(); b()
print(calls)
`,
    },
    key: { kind: "output", expected: "['a', 'b']" },
    wrong: ["['a', 'a', 'b']", "[]", "['a', 'b', 'a', 'a', 'b']"],
    explanation:
      "A decorator runs once, when the def runs, so noted records a and then b. It returns each function unchanged, so the three calls run the functions themselves and record nothing.",
    hints: ["When does @noted run: at the def, or at each call?", "What does noted return?"],
  }),
  written({
    id: "dk-forgot-return",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-decorators",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def logged(f):
    def wrapper(*args):
        print("calling", f.__name__)
        return f(*args)

@logged
def add(a, b):
    return a + b

print(add(2, 3))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["NameError", "AttributeError", "ValueError"],
    explanation:
      "logged defines wrapper but never returns it, so it returns None, and add = logged(add) makes add None. Calling it stops with TypeError: 'NoneType' object is not callable.",
    hints: ["What does logged return?", "What is the name add after the decorator has run?"],
    run: "error",
  }),
  written({
    id: "dk-numbered",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def numbered(f):
    count = 0
    def wrapper(text):
        nonlocal count
        count += 1
        return f"{count}: {f(text)}"
    return wrapper

@numbered
def up(text):
    return text.upper()

@numbered
def low(text):
    return text.lower()

print(up("a"), low("B"), up("c"))
`,
    },
    key: { kind: "output", expected: "1: A 1: b 2: C" },
    wrong: ["1: A 2: b 3: C", "1: A 1: b 1: C", "0: A 0: b 1: C"],
    explanation:
      "Each @numbered is a separate call of numbered, so up and low each get a wrapper with a count of its own. up counts 1 and then 2; low counts 1.",
    hints: ["How many times does numbered itself run?", "Do up and low share a count?"],
  }),
  written({
    id: "dk-name-of",
    concept: "py.decorators",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "dk-decorators",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def named(f):
    def wrapper(*args):
        print(f.__name__, f(*args))
    return wrapper

@named
def area(w, h):
    return w * h

area(1, 4)
`,
    },
    key: { kind: "output", expected: "area 4" },
    wrong: ["wrapper 4", "named 4", "area 5"],
    explanation:
      "Inside the wrapper, f is the function that was decorated, the old area, so f.__name__ is 'area'. The name area outside now means the wrapper, which prints the name and 1 × 4.",
    hints: ["Which function does f stand for inside the wrapper?", "What does the wrapper print?"],
  }),
  written({
    id: "dk-register",
    concept: "py.decorators",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dk-decorators",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `handlers = {}

def on(f):
    handlers[f.__name__] = f
    return f

@on
def step(n):
    return n + 1

@on
def step(n):
    return n * 2

@on
def half(n):
    return n // 2

n = len(handlers) + handlers["step"](handlers["half"](7))
`,
    },
    key: { kind: "number", value: 8 },
    explanation:
      "on stores each function under its name as its def runs. The second step replaces the first under the same key, so handlers holds two: the doubling step and half. half(7) is 3 and step(3) is 6, and 2 + 6 is 8.",
    hints: ["What happens to a dictionary key that is set twice?", "Work out half(7) first."],
    run: { value: "n" },
  }),
  written({
    id: "dk-name",
    concept: "py.decorator-tools",
    version: "2",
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
    concept: "py.decorator-tools",
    version: "2",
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
    concept: "py.decorator-tools",
    version: "2",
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
    slot: "dk-write",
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
  written({
    id: "dt-wraps",
    concept: "py.decorator-tools",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dk-cache",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from functools import wraps

def logged(f):
    @wraps(f)
    def wrapper(*args):
        return f(*args)
    return wrapper

@logged
def area(w, h):
    """Width times height."""
    return w * h

print(area.__name__, area.__doc__)
`,
    },
    key: { kind: "output", expected: "area Width times height." },
    wrong: ["wrapper None", "area None", "wrapper Width times height."],
    explanation:
      "area is still the wrapper, but @wraps(f) copied the old area's name and docstring onto it, so both read as the function that was decorated.",
    hints: ["What does wraps copy onto the wrapper?", "Without @wraps, what would __name__ be?"],
  }),
  written({
    id: "dt-cache-hits",
    concept: "py.decorator-tools",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dk-cache",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from functools import cache

@cache
def fib(k):
    return k if k < 2 else fib(k - 1) + fib(k - 2)

fib(5)
n = fib.cache_info().hits
`,
    },
    key: { kind: "number", value: 3 },
    wrong: ["0", "6", "9"],
    explanation:
      "fib(5) asks for fib(4), and so on down to fib(1) and fib(0): six misses, one for each k from 5 to 0. On the way back up, fib(3), fib(2) and fib(1) are each asked for a second time and answered from the cache: 3 hits.",
    hints: ["The first time each k is asked for is a miss.", "Which values are asked for twice?"],
    run: { value: "n" },
  }),
  written({
    id: "dt-lru",
    concept: "py.decorator-tools",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dk-cache",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from functools import lru_cache

ran = []

@lru_cache(maxsize=2)
def square(k):
    ran.append(k)
    return k * k

for k in [1, 2, 1, 3, 2, 1]:
    square(k)
n = len(ran)
`,
    },
    key: { kind: "number", value: 5 },
    explanation:
      "The cache keeps the 2 answers used most recently. 1 and 2 run; 1 is answered; 3 runs and pushes out 2, the one used longest ago; 2 runs again and pushes out 1; 1 runs again. Only one call of six was answered, so the body ran 5 times.",
    hints: [
      "Keep a list of the two arguments the cache holds, most recent last.",
      "Which one leaves when a third comes in?",
    ],
    run: { value: "n" },
  }),
  written({
    id: "dt-cache-kwargs",
    concept: "py.decorator-tools",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dk-cache",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from functools import cache

ran = []

@cache
def area(w, h=1):
    ran.append((w, h))
    return w * h

area(2, 3)
area(2, h=3)
area(w=2, h=3)
area(2, 3)
area(4)
area(4, 1)
n = len(ran)
`,
    },
    key: { kind: "number", value: 5 },
    explanation:
      "cache keys each call by the arguments exactly as they were passed, not by the values the function ends up with. area(2, 3), area(2, h=3) and area(w=2, h=3) are three different keys, and so are area(4) and area(4, 1). Only the second area(2, 3) is answered from the cache: 5 runs.",
    hints: [
      "Does cache know that h=3 and a second argument of 3 mean the same?",
      "Which call is an exact repeat of an earlier one?",
    ],
    run: { value: "n" },
  }),
  written({
    id: "dt-factory",
    concept: "py.decorator-tools",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dk-args",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def times(n):
    def decorate(f):
        def wrapper(x):
            return f(x) * n
        return wrapper
    return decorate

@times(3)
@times(2)
def inc(x):
    return x + 1

print(inc(4))
`,
    },
    key: { kind: "output", expected: "30" },
    wrong: ["15", "10", "25"],
    explanation:
      "times(3) and times(2) each return a decorator, and those are applied as usual: inc is times(3)'s wrapper around times(2)'s wrapper around inc. inc(4) is 5, doubled to 10, then tripled to 30.",
    hints: ["What does times(2) return?", "Work from the def outwards."],
  }),
  written({
    id: "dt-factory-missing",
    concept: "py.decorator-tools",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dk-args",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def repeat(n):
    def decorate(f):
        def wrapper(*args):
            return [f(*args) for _ in range(n)]
        return wrapper
    return decorate

@repeat
def hello(name):
    return "hello " + name

print(hello("asha")[0])
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["IndexError", "NameError", "AttributeError"],
    explanation:
      "Without brackets, @repeat calls repeat(hello), so n is the function and hello becomes decorate. hello(\"asha\") then decorates the string and returns a wrapper, a function, and indexing a function stops with TypeError: 'function' object is not subscriptable.",
    hints: ["What does @repeat with no brackets call repeat with?", "What does decorate return?"],
    run: "error",
  }),
  written({
    id: "dt-write-retry",
    concept: "py.decorator-tools",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dk-write",
    prompt:
      'Define a decorator that takes an argument, `retry(times)`. With `@retry(3)` above a function, a call tries the function up to 3 times, passing on any positional and keyword arguments, and returns the first answer that does not raise a `ValueError`; if every try raises one, the call raises the last. Use `functools.wraps`, so the decorated function keeps its name. Then decorate `def parse(text): return int(text)` with `@retry(2)` and print `parse("42")` and `parse.__name__` on one line.',
    question: {
      kind: "code",
      fileName: "retry.py",
      starterCode: `from functools import wraps


def retry(times):
    pass
`,
      tests: `def test_tries_again():
    tries = []

    @retry(3)
    def flaky(x, y=0):
        tries.append(x)
        if len(tries) < 3:
            raise ValueError("not yet")
        return x + y

    expect_equal(flaky(1, y=2), 3)
    expect_equal(len(tries), 3)


def test_gives_up():
    tries = []

    @retry(2)
    def never(x):
        tries.append(x)
        raise ValueError("no")

    with expect_raises(ValueError):
        never(5)
    expect_equal(tries, [5, 5])


def test_keeps_name():
    @retry(1)
    def named():
        return 1

    expect_equal(named.__name__, "named")
    expect_equal(named(), 1)


def test_program():
    expect_equal(output(), "42 parse\\n")
`,
    },
    solution: `from functools import wraps


def retry(times):
    def apply(f):
        @wraps(f)
        def again(*a, **kw):
            for attempt in range(times):
                try:
                    return f(*a, **kw)
                except ValueError:
                    if attempt == times - 1:
                        raise
        return again
    return apply


@retry(2)
def parse(text):
    return int(text)


print(parse("42"), parse.__name__)
`,
    hints: [
      "Three layers: retry takes times and returns a decorator, which takes f and returns the wrapper.",
      "Loop times times; return as soon as a call succeeds, and re-raise on the last try.",
    ],
  }),
];
