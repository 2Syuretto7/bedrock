import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Functions as values, each served as written. */
export const questions = [
  // Functions as values.
  written({
    id: "fc-twice",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def twice(f, x):
    return f(f(x))

print(twice(lambda n: n * 3, 2))
`,
    },
    key: { kind: "output", expected: "18" },
    wrong: ["6", "12", "9"],
    explanation: "twice calls f on 2, giving 6, then calls f again on 6, giving 18.",
    hints: ["What does the lambda do to its argument?", "How many times is it called, and on what?"],
  }),
  written({
    id: "fc-list-of-functions",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def shout(s):
    return s.upper()

actions = [shout, str.lower, len]
print([f("Hi") for f in actions])
`,
    },
    key: { kind: "output", expected: "['HI', 'hi', 2]" },
    wrong: ["['HI', 'hi', '2']", "['Hi', 'Hi', 'Hi']", "['HI', 'HI', 2]"],
    explanation:
      "The list holds three functions. The comprehension calls each on \"Hi\": shout gives 'HI', str.lower gives 'hi', and len gives the number 2, printed without quotes.",
    hints: ["What is in the list: functions, or what they return?", 'What does each one give for "Hi"?'],
  }),
  written({
    id: "fc-lambda",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `add = lambda a, b: a + b
print(add(2, 3), (lambda x: x * x)(4))
`,
    },
    key: { kind: "output", expected: "5 16" },
    wrong: ["5 8", "23 16", "5 4"],
    explanation:
      "add is a lambda of two parameters, so add(2, 3) is 5. The second lambda is called at once on 4 and returns 4 × 4 = 16.",
    hints: ["What does each lambda return?", "The second is called the moment it is made."],
  }),
  written({
    id: "fc-sorted-len",
    concept: "py.key-functions",
    version: "2",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fc-key",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(sorted(["kiwi", "fig", "plum", "pea"], key=len))
`,
    },
    key: { kind: "output", expected: "['fig', 'pea', 'kiwi', 'plum']" },
    wrong: ["['fig', 'kiwi', 'pea', 'plum']", "['pea', 'fig', 'kiwi', 'plum']", "['kiwi', 'plum', 'fig', 'pea']"],
    explanation:
      "The keys are the lengths 4, 3, 4 and 3. The words of length 3 come first, then those of length 4, and words with equal lengths keep the order they came in: fig before pea, kiwi before plum.",
    hints: ["What is each word's key?", "What happens to two words with the same key?"],
  }),
  written({
    id: "fc-max-get",
    concept: "py.key-functions",
    version: "2",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fc-key",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `scores = {"asha": 72, "ravi": 91, "meena": 85}
print(max(scores, key=scores.get))
`,
    },
    key: { kind: "output", expected: "ravi" },
    wrong: ["meena", "91", "asha"],
    explanation:
      "max goes over the keys of the dictionary, and compares them by scores.get, their scores. ravi has the highest, 91, and max returns the key itself, not its score.",
    hints: ["What does max go over in a dictionary?", "Does it return the key or the score?"],
  }),
  written({
    id: "fc-pick",
    concept: "py.first-class",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def pick(op):
    if op == "+":
        return lambda a, b: a + b
    return lambda a, b: a * b

print(pick("+")(3, 4) + pick("*")(3, 4))
`,
    },
    key: { kind: "output", expected: "19" },
    explanation:
      'pick("+") returns a function that adds, and calling it on 3 and 4 gives 7. pick("*") returns one that multiplies, giving 12. 7 + 12 = 19.',
    hints: ["What does pick return: a number, or a function?", "Then that function is called on 3 and 4."],
  }),
  written({
    id: "fc-stable",
    concept: "py.key-functions",
    version: "2",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fc-key",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `rows = [("b", 2), ("a", 2), ("c", 1), ("d", 2)]
print(sorted(rows, key=lambda r: r[1], reverse=True))
`,
    },
    key: { kind: "output", expected: "[('b', 2), ('a', 2), ('d', 2), ('c', 1)]" },
    explanation:
      "The keys are 2, 2, 1 and 2. reverse=True puts the largest keys first, and the sort is stable, so the three rows with key 2 keep the order they came in, b, a, d, even reversed. ('c', 1) comes last.",
    hints: ["Which key does each row have?", "Does reverse=True change the order of rows with equal keys?"],
  }),
  written({
    id: "fc-write-longest",
    concept: "py.key-functions",
    version: "2",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fc-write",
    prompt:
      'Define `longest(words, k)` that returns a list of the `k` longest words in `words`, longest first, with words of equal length in the order they came in, without changing `words`. Use `sorted` with a key. Then print `longest(["a", "abc", "ab", "xyz", "abcd"], 3)`.',
    question: {
      kind: "code",
      fileName: "longest.py",
      starterCode: `def longest(words, k):
    return words[:k]
`,
      tests: `def test_examples():
    expect_equal(longest(["aa", "b", "ccc"], 2), ["ccc", "aa"])
    expect_equal(longest(["x", "y", "zz"], 3), ["zz", "x", "y"])
    expect_equal(longest([], 2), [])


def test_leaves_the_list_alone():
    words = ["b", "aa"]
    longest(words, 1)
    expect_equal(words, ["b", "aa"])


def test_program():
    expect_equal(output(), "['abcd', 'abc', 'xyz']\\n")
`,
    },
    solution: `def longest(words, k):
    return sorted(words, key=len, reverse=True)[:k]


print(longest(["a", "abc", "ab", "xyz", "abcd"], 3))
`,
    hints: ["Sort by length, the longest first.", "A slice takes the first k."],
  }),

  written({
    id: "fc-dispatch",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import operator

ops = {"+": operator.add, "-": operator.sub, "*": operator.mul}
tokens = ["7", "-", "2", "*", "3"]
total = int(tokens[0])
for i in range(1, len(tokens), 2):
    total = ops[tokens[i]](total, int(tokens[i + 1]))
print(total)
`,
    },
    key: { kind: "output", expected: "15" },
    wrong: ["1", "11", "21"],
    explanation:
      "The dictionary maps each sign to a function. The loop works left to right: 7 - 2 is 5, then 5 * 3 is 15. It takes no account of * going first, as Python would.",
    hints: [
      'What does ops["-"] give: a sign, or a function?',
      "The loop takes the operations in order, left to right.",
    ],
  }),
  written({
    id: "fc-same-function",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "fc-values",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def shout(s):
    return s.upper() + "!"

yell = shout
del shout
print(yell("hi"), yell.__name__)
`,
    },
    key: { kind: "output", expected: "HI! shout" },
    wrong: ["HI! yell", "hi! shout", "HI shout"],
    explanation:
      "yell = shout makes a second name for the one function. del removes the name shout, not the function, which yell still names. A function keeps the name it was defined with in __name__.",
    hints: ["Does del shout delete the function, or a name for it?", "Which name did def give the function?"],
  }),
  written({
    id: "fc-call-error",
    concept: "py.first-class",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "fc-values",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def apply(f, x):
    return f(x)

print(apply(len("hello"), "abc"))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["NameError", "ValueError", "AttributeError"],
    explanation:
      "len(\"hello\") is called before apply starts, so f is the number 5, not a function. f(x) then tries to call 5: TypeError: 'int' object is not callable.",
    hints: ["Is apply given len, or what one call of len returned?", "Can a number be called?"],
    run: "error",
  }),
  written({
    id: "fc-where",
    concept: "py.first-class",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fc-values",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def where(test, xs):
    return [x for x in xs if test(x)]

nums = [4, -2, 9, 0, -7, 12]
n = len(where(lambda x: x > 0, nums)) + sum(where(lambda x: x % 2 == 0, nums))
`,
    },
    key: { kind: "number", value: 17 },
    explanation:
      "where keeps the items its test passes. The positive numbers are 4, 9 and 12: 3 of them. The even ones are 4, -2, 0 and 12, which sum to 14. 3 + 14 = 17.",
    hints: ["Which numbers does each lambda pass?", "-2 and 0 are even; 0 is not positive."],
    run: { value: "n" },
  }),
  written({
    id: "fc-write-table",
    concept: "py.first-class",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fc-write",
    prompt:
      "Define `table(fs, xs)` that takes a list of functions `fs` and a list of values `xs`, and returns a list with one row for each value: a list of what each function gives for that value, in the order of `fs`. Then print `table([abs, str, lambda v: v * v], [-3, 2])`.",
    question: {
      kind: "code",
      fileName: "table.py",
      starterCode: `def table(fs, xs):
    return []
`,
      tests: `def test_examples():
    expect_equal(table([len], ["ab", ""]), [[2], [0]])
    expect_equal(table([str.upper, str.lower], ["Hi"]), [["HI", "hi"]])
    expect_equal(table([abs], []), [])


def test_program():
    expect_equal(output(), "[[3, '-3', 9], [2, '2', 4]]\\n")
`,
    },
    solution: `def table(fs, xs):
    rows = []
    for x in xs:
        rows.append([f(x) for f in fs])
    return rows


print(table([abs, str, lambda v: v * v], [-3, 2]))
`,
    hints: ["Each function is a value: call it on x with f(x).", "One row for each x, one entry in it for each f."],
  }),

  // Sorting by a key.
  written({
    id: "kf-tuple-key",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `people = [("asha", 31), ("ravi", 25), ("meena", 31), ("dev", 25)]
print(sorted(people, key=lambda p: (p[1], p[0])))
`,
    },
    key: { kind: "output", expected: "[('dev', 25), ('ravi', 25), ('asha', 31), ('meena', 31)]" },
    wrong: [
      "[('ravi', 25), ('dev', 25), ('asha', 31), ('meena', 31)]",
      "[('asha', 31), ('dev', 25), ('meena', 31), ('ravi', 25)]",
      "[('asha', 31), ('meena', 31), ('dev', 25), ('ravi', 25)]",
    ],
    explanation:
      "The key is the pair (age, name). Tuples compare item by item, so the ages come first, 25 before 31, and the names break the ties: dev before ravi, asha before meena.",
    hints: ["What is each person's key?", "How are two tuples compared when their first items are equal?"],
  }),
  written({
    id: "kf-desc-asc",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `scores = [("asha", 72), ("ravi", 91), ("meena", 72), ("dev", 91)]
print(sorted(scores, key=lambda s: (-s[1], s[0])))
`,
    },
    key: { kind: "output", expected: "[('dev', 91), ('ravi', 91), ('asha', 72), ('meena', 72)]" },
    wrong: [
      "[('ravi', 91), ('dev', 91), ('asha', 72), ('meena', 72)]",
      "[('asha', 72), ('meena', 72), ('dev', 91), ('ravi', 91)]",
      "[('meena', 72), ('asha', 72), ('ravi', 91), ('dev', 91)]",
    ],
    explanation:
      "Negating the score puts the highest first, as -91 is less than -72. Equal scores are then ordered by name, upwards: dev before ravi, asha before meena.",
    hints: ["What does the minus sign do to the order of the scores?", "What breaks a tie?"],
  }),
  written({
    id: "kf-lower",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(sorted(["b", "A", "c", "B"], key=str.lower))
`,
    },
    key: { kind: "output", expected: "['A', 'b', 'B', 'c']" },
    wrong: ["['A', 'B', 'b', 'c']", "['a', 'b', 'b', 'c']", "['A', 'B', 'c', 'b']"],
    explanation:
      "The keys are b, a, c and b. A comes first, then the two whose key is b, in the order they came in, b before B, and c last. The words themselves come back unchanged.",
    hints: ["What is each word's key?", "b and B have the same key: which came first in the list?"],
  }),
  written({
    id: "kf-itemgetter",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from operator import itemgetter

rows = [("x", 3, 1), ("y", 1, 2), ("z", 3, 0)]
print(sorted(rows, key=itemgetter(1, 2)))
`,
    },
    key: { kind: "output", expected: "[('y', 1, 2), ('z', 3, 0), ('x', 3, 1)]" },
    wrong: [
      "[('y', 1, 2), ('x', 3, 1), ('z', 3, 0)]",
      "[('z', 3, 0), ('x', 3, 1), ('y', 1, 2)]",
      "[('x', 3, 1), ('y', 1, 2), ('z', 3, 0)]",
    ],
    explanation:
      "itemgetter(1, 2) gives each row's items 1 and 2 as a tuple: (3, 1), (1, 2) and (3, 0). In that order y comes first, then z before x, since 0 is less than 1.",
    hints: ["Which items does itemgetter(1, 2) pick from a row?", "Item 1 ties for x and z: what breaks it?"],
  }),
  written({
    id: "kf-sort-none",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `xs = [3, 1, 2]
ys = xs.sort(reverse=True)
print(ys, xs)
`,
    },
    key: { kind: "output", expected: "None [3, 2, 1]" },
    wrong: ["[3, 2, 1] [3, 1, 2]", "[3, 2, 1] [3, 2, 1]", "None [3, 1, 2]"],
    explanation:
      "xs.sort sorts xs where it stands and returns None, so ys is None and xs is now [3, 2, 1]. sorted(xs) would have returned a new list instead.",
    hints: ["What does the sort method return?", "Is xs changed?"],
  }),
  written({
    id: "kf-counter-ties",
    concept: "py.key-functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "fc-key",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections import Counter

counts = Counter("mississippi")
print(max(counts, key=counts.get), min(counts, key=counts.get))
`,
    },
    key: { kind: "output", expected: "i m" },
    wrong: ["s m", "i p", "4 1"],
    explanation:
      "The counts are m 1, i 4, s 4 and p 2, in the order first seen. max and min go over the keys and compare their counts. i and s tie for the most, and max gives the first of them, i. m has the fewest.",
    hints: ["What is each letter's count?", "When two keys tie, which does max return?"],
  }),
  written({
    id: "kf-two-pass",
    concept: "py.key-functions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "kf-several",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `runs = [("b", 3), ("a", 1), ("c", 3), ("a", 2)]
runs.sort(key=lambda r: r[0], reverse=True)
runs.sort(key=lambda r: r[1])
print(runs)
`,
    },
    key: { kind: "output", expected: "[('a', 1), ('a', 2), ('c', 3), ('b', 3)]" },
    explanation:
      "The first sort orders the runs by name, downwards: c, b, a, a, the two a's keeping their order. The second sorts by the number, upwards, and keeps the first sort's order among equal numbers, so c stays before b.",
    hints: ["Do the first sort, and write the list out.", "The second sort is stable: what happens to c and b?"],
  }),
  // Any number of arguments.
  written({
    id: "sa-total",
    concept: "py.star-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sa-args",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def total(*nums):
    return sum(nums)

print(total(), total(1, 2, 3))
`,
    },
    key: { kind: "output", expected: "0 6" },
    wrong: ["None 6", "0 123", "0 3"],
    explanation:
      "nums gathers the arguments into a tuple: () for the first call, whose sum is 0, and (1, 2, 3) for the second, whose sum is 6.",
    hints: ["What does nums hold in each call?", "What is the sum of an empty tuple?"],
  }),
  written({
    id: "sa-tuple",
    concept: "py.star-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sa-args",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(*args):
    print(type(args).__name__, len(args))

f(1, [2, 3])
`,
    },
    key: { kind: "output", expected: "tuple 2" },
    wrong: ["list 2", "tuple 3", "list 3"],
    explanation:
      "*args gathers the positional arguments into a tuple. There are two of them, 1 and the list [2, 3], which is one argument however much it holds.",
    hints: ["What type does *args gather into?", "How many arguments does the call pass?"],
  }),
  written({
    id: "sa-print-star",
    concept: "py.star-args",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sa-unpack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(*[1, 2, 3], sep="-")
`,
    },
    key: { kind: "output", expected: "1-2-3" },
    wrong: ["[1, 2, 3]", "1 2 3", "-1-2-3"],
    explanation:
      'The * spreads the list into three separate arguments, so this is print(1, 2, 3, sep="-"), which puts - between them.',
    hints: ["What does * do to the list in a call?", "What does sep go between?"],
  }),
  written({
    id: "sa-kwargs-len",
    concept: "py.star-args",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sa-args",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def info(**kw):
    return len(kw)

print(info(a=1, b=2), info())
`,
    },
    key: { kind: "output", expected: "2 0" },
    wrong: ["1 0", "2 None", "4 0"],
    explanation:
      "**kw gathers the keyword arguments into a dictionary: {'a': 1, 'b': 2}, of length 2, and then an empty one, of length 0.",
    hints: ["What does **kw hold in each call?", "len of a dictionary counts its keys."],
  }),
  written({
    id: "sa-keyword-only",
    concept: "py.star-args",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "sa-unpack",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `def scale(x, *, by):
    return x * by

print(scale(3, by=2))
print(scale(3, 2))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "SyntaxError", "NameError"],
    explanation:
      "The bare * makes by keyword-only. The first call names it and prints 6; the second gives 2 by position, and scale takes only one positional argument: TypeError: scale() takes 1 positional argument but 2 were given.",
    hints: ["What does the bare * in the def do?", "How is by given in the second call?"],
    run: "error",
  }),
  written({
    id: "sa-mixed",
    concept: "py.star-args",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sa-unpack",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def f(a, *rest, sep="/", **opts):
    print(a, rest, sep, sorted(opts))

f(1, 2, 3, sep="-", x=0, w=9)
`,
    },
    key: { kind: "output", expected: "1 (2, 3) - ['w', 'x']" },
    explanation:
      'a takes 1, and the positional arguments left, 2 and 3, go into the tuple rest. sep is named, so it is "-". x and w name no parameter, so they go into opts, and sorted gives its keys in order.',
    hints: [
      "Match the positional arguments first.",
      "Which keyword arguments name a parameter, and which are gathered?",
    ],
  }),
  written({
    id: "sa-spread-dict",
    concept: "py.star-args",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sa-unpack",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `def area(width, height, scale=1):
    return width * height * scale

dims = {"height": 3, "width": 4}
n = area(**dims) + area(*[2, 5], scale=2)
`,
    },
    key: { kind: "number", value: 32 },
    explanation:
      "**dims gives width=4 and height=3, whatever order the dictionary has them in, so the first call is 12. *[2, 5] gives width 2 and height 5, with scale 2: 20. n = 12 + 20 = 32.",
    hints: ["** matches each key to the parameter of that name.", "* matches the items to the parameters in order."],
    run: { value: "n" },
  }),
  written({
    id: "sa-write-mean",
    concept: "py.star-args",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fc-write",
    prompt:
      "Define `mean(*xs)` that returns the mean of any number of numbers, or `None` when it is given none. Then print `mean(2, 4, 9)`, `mean(*[1, 2])` and `mean()` on one line, with one `print`.",
    question: {
      kind: "code",
      fileName: "mean.py",
      starterCode: `def mean(xs):
    return sum(xs) / len(xs)
`,
      tests: `def test_any_number():
    expect_close(mean(1, 2), 1.5)
    expect_close(mean(10), 10.0)
    expect_close(mean(1, 2, 3, 4), 2.5)


def test_none():
    expect_equal(mean(), None)


def test_program():
    expect_equal(output(), "5.0 1.5 None\\n")
`,
    },
    solution: `def mean(*xs):
    if not xs:
        return None
    return sum(xs) / len(xs)


print(mean(2, 4, 9), mean(*[1, 2]), mean())
`,
    hints: ["*xs gathers the numbers into a tuple.", "An empty tuple is falsy, so check it before dividing."],
  }),
];
