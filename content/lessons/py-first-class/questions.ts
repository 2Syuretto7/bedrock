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
    concept: "py.first-class",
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
    concept: "py.first-class",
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
    concept: "py.first-class",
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
    concept: "py.first-class",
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
