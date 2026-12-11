import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Closures, each served as written. */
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
    concept: "py.late-binding",
    version: "2",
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
    concept: "py.late-binding",
    version: "2",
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
    concept: "py.late-binding",
    version: "2",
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
    id: "cz-shared-pair",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cz-closures",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def make_pair():
    n = 0
    def inc():
        nonlocal n
        n += 1
    def get():
        return n
    return inc, get

inc1, get1 = make_pair()
inc2, get2 = make_pair()
inc1()
inc1()
inc2()
print(get1(), get2())
`,
    },
    key: { kind: "output", expected: "2 1" },
    wrong: ["3 3", "2 2", "0 0"],
    explanation:
      "Each call of make_pair makes a fresh n, shared by the two functions made in that call. inc1 and get1 share one n, raised twice; inc2 and get2 share another, raised once.",
    hints: ["How many n's are there, and which functions share each?", "Count the calls of inc1 and of inc2."],
  }),
  written({
    id: "cz-nonlocal-module",
    concept: "py.closures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "cz-closures",
    prompt: "This program stops with an error before it runs a line. What is the error's name?",
    question: {
      kind: "word",
      code: `count = 0

def tick():
    nonlocal count
    count += 1

tick()
print(count)
`,
    },
    key: { kind: "word", expected: "SyntaxError" },
    wrong: ["UnboundLocalError", "NameError", "TypeError"],
    explanation:
      "nonlocal names a variable of an enclosing function, and tick is not inside one: count belongs to the module. Python refuses the program before running it: SyntaxError: no binding for nonlocal 'count' found. global count would do here.",
    hints: ["Which function encloses tick?", "Where does count live?"],
    run: "error",
  }),
  written({
    id: "cz-steps",
    concept: "py.closures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cz-closures",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def make_counter(step):
    count = 0
    def tick():
        nonlocal count
        count += step
        return count
    return tick

a = make_counter(2)
b = make_counter(5)
a()
b()
a()
n = a() + b()
`,
    },
    key: { kind: "number", value: 16 },
    explanation:
      "a and b each keep their own count and step. a is called three times, reaching 2, 4 and 6; b twice, reaching 5 and 10. The last calls give 6 + 10 = 16.",
    hints: ["Keep a's count and b's count apart.", "The last line calls each once more."],
    run: { value: "n" },
  }),

  // Functions made in a loop.
  written({
    id: "lb-def-loop",
    concept: "py.late-binding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `fs = []
for name in ["a", "b", "c"]:
    def greet():
        return "hi " + name
    fs.append(greet)

print(fs[0](), fs[2]())
`,
    },
    key: { kind: "output", expected: "hi c hi c" },
    wrong: ["hi a hi c", "hi a hi a", "hi c hi a"],
    explanation:
      "Each greet keeps the loop's one name, and reads it when called. By then the loop has finished with name as c, so both calls say hi c. A def in a loop falls into the trap as a lambda does.",
    hints: ["When does greet look up name?", "What is name after the loop?"],
  }),
  written({
    id: "lb-factory",
    concept: "py.late-binding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "lb-fix",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def adder(k):
    return lambda x: x + k

fs = [adder(i) for i in range(3)]
print([f(10) for f in fs])
`,
    },
    key: { kind: "output", expected: "[10, 11, 12]" },
    wrong: ["[12, 12, 12]", "[10, 10, 10]", "[11, 12, 13]"],
    explanation:
      "Each call of adder makes a fresh k, holding the value i had for that call, so the three functions keep 0, 1 and 2. The lambdas read k, never the comprehension's i.",
    hints: ["Which name does each lambda read: i or k?", "How many k's are there?"],
  }),
  written({
    id: "lb-partial",
    concept: "py.late-binding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "lb-fix",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from functools import partial

def power(base, exp):
    return base ** exp

fs = [partial(power, b) for b in range(1, 4)]
print([f(2) for f in fs])
`,
    },
    key: { kind: "output", expected: "[1, 4, 9]" },
    wrong: ["[9, 9, 9]", "[2, 4, 8]", "[1, 2, 3]"],
    explanation:
      "partial(power, b) fixes power's first argument, base, to b's value at that moment, so the three functions keep 1, 2 and 3. Each is then called with exp = 2: 1, 4 and 9.",
    hints: ["Which argument does partial fill in?", "Is b's value fixed when partial is called, or when f is?"],
  }),
  written({
    id: "lb-labels",
    concept: "py.late-binding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `labels = {}
for word in ["save", "open", "quit"]:
    labels[word] = lambda: word.upper()

print(labels["save"](), labels["open"]())
`,
    },
    key: { kind: "output", expected: "QUIT QUIT" },
    wrong: ["SAVE OPEN", "SAVE SAVE", "save open"],
    explanation:
      "The keys are worked out as the loop runs, so they are save, open and quit. But every lambda reads the loop's one word when it is called, after the loop, when word is quit.",
    hints: ["The dictionary's keys and the lambdas' word: which is fixed when?", "What is word after the loop?"],
  }),
  written({
    id: "lb-shared-default",
    concept: "py.late-binding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "lb-fix",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def add(item, bag=[]):
    bag.append(item)
    return bag

first = add("pen")
second = add("cup")
print(first, len(second))
`,
    },
    key: { kind: "output", expected: "['pen', 'cup'] 2" },
    wrong: ["['pen'] 1", "['pen'] 2", "['pen', 'cup'] 1"],
    explanation:
      "The default list is made once, when def runs, and both calls append to it. first and second are two names for that one list, which holds both items by the time it is printed.",
    hints: ["When is the default [] made?", "Are first and second two lists, or one?"],
  }),
  written({
    id: "lb-none-default",
    concept: "py.late-binding",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "lb-fix",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def add(item, bag=None):
    if bag is None:
        bag = []
    bag.append(item)
    return bag

a = add(1)
b = add(2)
c = add(3, a)
n = len(a) + len(b) + len(c)
`,
    },
    key: { kind: "number", value: 5 },
    explanation:
      "With None as the default, each call that leaves bag out makes a new list, so a is [1] and b is [2]. But add(3, a) is given a's list, appends to it and returns it, so a and c are one list, [1, 3]. 2 + 1 + 2 = 5.",
    hints: ["Which calls make a new list?", "Is c a new list, or a's?"],
    run: { value: "n" },
  }),
  written({
    id: "lb-changed-after",
    concept: "py.late-binding",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "cz-late",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def make():
    fs = []
    for i in range(3):
        fs.append(lambda: i * i)
    i = 5
    return fs

print([f() for f in make()])
`,
    },
    key: { kind: "output", expected: "[25, 25, 25]" },
    explanation:
      "The lambdas keep make's name i, not its values. After the loop, make sets i to 5, and the lambdas are only called after make has returned, so each reads 5 and gives 25.",
    hints: ["Which i do the lambdas keep?", "What is that i when they are finally called?"],
  }),
  written({
    id: "lb-write-scalers",
    concept: "py.late-binding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cz-write",
    prompt:
      "`make_scalers(factors)` should return a list of functions, one for each number in `factors`, each of which multiplies its argument by its own factor. As written, every function uses the last factor. Fix it, and print `[f(3) for f in make_scalers([2, 5])]`.",
    question: {
      kind: "code",
      fileName: "scalers.py",
      starterCode: `def make_scalers(factors):
    fs = []
    for k in factors:
        fs.append(lambda x: x * k)
    return fs
`,
      tests: `def test_each_keeps_its_factor():
    fs = make_scalers([1, 2, 3])
    expect_equal([f(10) for f in fs], [10, 20, 30])


def test_no_factors():
    expect_equal(make_scalers([]), [])


def test_program():
    expect_equal(output(), "[6, 15]\\n")
`,
    },
    solution: `def make_scalers(factors):
    fs = []
    for k in factors:
        fs.append(lambda x, k=k: x * k)
    return fs


print([f(3) for f in make_scalers([2, 5])])
`,
    hints: [
      "Every lambda reads the loop's one k when it is called.",
      "Give each lambda a k of its own: a default, a factory, or functools.partial.",
    ],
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
];
