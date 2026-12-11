import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Iterators and generators, each served as written. */
export const questions = [
  // Iterators.
  written({
    id: "it-next",
    concept: "py.iterators",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "it-protocol",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `it = iter("abc")
next(it)
print(next(it), list(it))
`,
    },
    key: { kind: "output", expected: "b ['c']" },
    wrong: ["a ['b', 'c']", "b ['a', 'b', 'c']", "b ['b', 'c']"],
    explanation:
      "The first next takes 'a', the second takes 'b', and list takes what is left: just 'c'. An iterator never goes back.",
    hints: ["How many items have been taken before list runs?", "Does list start again from the beginning?"],
  }),
  written({
    id: "it-enumerate-break",
    concept: "py.iterators",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-lazy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `numbered = enumerate(["a", "b", "c"], start=1)
for i, letter in numbered:
    if letter == "b":
        break
print(list(numbered))
`,
    },
    key: { kind: "output", expected: "[(3, 'c')]" },
    wrong: ["[]", "[(1, 'a'), (2, 'b'), (3, 'c')]", "[(2, 'b'), (3, 'c')]"],
    explanation:
      "enumerate returns an iterator. The loop takes (1, 'a') and (2, 'b'), then breaks, so list gets only what is left: (3, 'c').",
    hints: ["Is numbered a list, or an iterator?", "Which items has the loop already taken when it breaks?"],
  }),
  written({
    id: "it-stop",
    concept: "py.iterators",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "it-protocol",
    prompt: "This program prints 1 and then stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `it = iter([1])
print(next(it))
print(next(it))
`,
    },
    key: { kind: "word", expected: "StopIteration" },
    wrong: ["IndexError", "ValueError", "TypeError"],
    explanation:
      "The iterator has one item. The second next finds none left, and next says so by raising StopIteration.",
    hints: ["How many items does the iterator have?", "What does next do when there are none left?"],
    run: "error",
  }),
  written({
    id: "it-map-waits",
    concept: "py.iterators",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "it-lazy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def loud(x):
    print("called", x)
    return x * 2

doubled = map(loud, [1, 2, 3])
print("made")
print(next(doubled))
`,
    },
    key: { kind: "output", expected: "made\ncalled 1\n2" },
    wrong: ["called 1\ncalled 2\ncalled 3\nmade\n2", "made\n2", "called 1\nmade\n2"],
    explanation:
      "map calls loud on nothing when it is made. next asks for one item, so loud is called on 1 alone, printing 'called 1', and next returns 2.",
    hints: ["When does map call the function?", "How many items does one next ask for?"],
  }),
  written({
    id: "it-in-reads",
    concept: "py.iterators",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "it-lazy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `squares = map(lambda x: x * x, range(1, 6))
print(9 in squares, list(squares))
`,
    },
    key: { kind: "output", expected: "True [16, 25]" },
    wrong: ["True [1, 4, 9, 16, 25]", "True []", "False [16, 25]"],
    explanation:
      "in reads the iterator until it finds 9, taking 1, 4 and 9 on the way, so it is True. list then gets only 16 and 25.",
    hints: ["How does in look for 9 in an iterator?", "What is left once it has found it?"],
  }),
  written({
    id: "it-evens-twice",
    concept: "py.iterators",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "it-protocol",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Evens:
    def __init__(self, limit):
        self.n = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.n > self.limit:
            raise StopIteration
        self.n += 2
        return self.n - 2

e = Evens(6)
print(sum(e), sum(e))
`,
    },
    key: { kind: "output", expected: "12 0" },
    explanation:
      "The first sum takes 0, 2, 4 and 6: n is 6 when 6 is handed out, which is not more than the limit, and 8 after, which is. That adds to 12. __iter__ returns the same object, already at its end, so the second sum adds nothing: 0.",
    hints: ["Follow n call by call: which values come out?", "What does the second sum get from __iter__?"],
  }),
  written({
    id: "it-zip-takes",
    concept: "py.iterators",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "it-lazy",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `letters = iter("abcde")
pairs = list(zip(letters, [1, 2]))
print(pairs, next(letters))
`,
    },
    key: { kind: "output", expected: "[('a', 1), ('b', 2)] d" },
    explanation:
      "zip takes a letter and then a number for each pair. After two pairs it takes 'c' from letters before it finds the list of numbers used up, and stops. 'c' is lost, so next gives 'd'.",
    hints: [
      "In what order does zip ask its two iterables for items?",
      "What has zip taken from letters when it stops?",
    ],
  }),
  written({
    id: "it-write-span",
    concept: "py.iterators",
    mode: "reasoning",
    difficulty: 1,
    slot: "gn-write",
    prompt:
      "Complete the class `Span(start, stop, step=1)`, an iterator that gives `start`, `start + step`, `start + 2 * step` and so on, for as long as the value is less than `stop`, as `range` does for a positive step. Then print `list(Span(2, 11, 3))`.",
    question: {
      kind: "code",
      fileName: "span.py",
      starterCode: `class Span:
    def __init__(self, start, stop, step=1):
        self.current = start
        self.stop = stop
        self.step = step

    def __iter__(self):
        return self

    def __next__(self):
        raise StopIteration
`,
      tests: `def test_counts_like_range():
    expect_equal(list(Span(0, 5)), [0, 1, 2, 3, 4])
    expect_equal(list(Span(1, 10, 4)), [1, 5, 9])
    expect_equal(list(Span(5, 5)), [])


def test_is_used_up():
    s = Span(0, 3)
    expect_equal(next(s), 0)
    expect_equal(list(s), [1, 2])
    expect_equal(list(s), [])


def test_program():
    expect_equal(output(), "[2, 5, 8]\\n")
`,
    },
    solution: `class Span:
    def __init__(self, start, stop, step=1):
        self.current = start
        self.stop = stop
        self.step = step

    def __iter__(self):
        return self

    def __next__(self):
        if self.current >= self.stop:
            raise StopIteration
        value = self.current
        self.current += self.step
        return value


print(list(Span(2, 11, 3)))
`,
    hints: [
      "__next__ first checks whether the current value has reached stop.",
      "Keep the value to hand out before moving current on by step.",
    ],
  }),

  // Generators.
  written({
    id: "gn-pauses",
    concept: "py.generators",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "gn-yield",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def steps():
    print("one")
    yield 1
    print("two")
    yield 2
    print("done")

g = steps()
print("made")
print(next(g))
print(next(g))
`,
    },
    key: { kind: "output", expected: "made\none\n1\ntwo\n2" },
    wrong: ["one\nmade\n1\ntwo\n2", "one\ntwo\ndone\nmade\n1\n2", "made\none\n1\ntwo\n2\ndone"],
    explanation:
      "Making the generator runs nothing, so 'made' comes first. Each next runs the body to the next yield: 'one' then 1, 'two' then 2. 'done' would need a third next.",
    hints: ["What runs when steps() is called?", "How far does each next run the body?"],
  }),
  written({
    id: "gn-evens",
    concept: "py.generators",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "gn-yield",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def evens_up_to(n):
    for k in range(n + 1):
        if k % 2 == 0:
            yield k

print(list(evens_up_to(7)), sum(evens_up_to(7)))
`,
    },
    key: { kind: "output", expected: "[0, 2, 4, 6] 12" },
    wrong: ["[0, 2, 4, 6] 0", "[2, 4, 6] 12", "[0, 2, 4, 6, 8] 20"],
    explanation:
      "The generator yields the even k from 0 to 7: 0, 2, 4 and 6. Each call of evens_up_to makes a fresh generator, so sum gets them all again: 12.",
    hints: ["Which k pass the test?", "Do list and sum share one generator here?"],
  }),
  written({
    id: "gn-sum-twice",
    concept: "py.generators",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "gn-pipeline",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `squares = (n * n for n in range(4))
print(sum(squares), sum(squares))
`,
    },
    key: { kind: "output", expected: "14 0" },
    wrong: ["14 14", "0 0", "30 0"],
    explanation:
      "The round brackets make one generator: 0 + 1 + 4 + 9 = 14 for the first sum, which uses it up, and nothing for the second.",
    hints: ["Is squares a list or a generator?", "What is left for the second sum?"],
  }),
  written({
    id: "gn-islice",
    concept: "py.itertools",
    version: "2",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import count, islice

odds = (n for n in count(1) if n % 2 == 1)
print(list(islice(odds, 4)), next(odds))
`,
    },
    key: { kind: "output", expected: "[1, 3, 5, 7] 9" },
    wrong: ["[1, 3, 5, 7] 1", "[1, 3, 5, 7, 9] 11", "[1, 3, 5] 7"],
    explanation:
      "count(1) never ends, but islice takes only the first four odd numbers. The generator carries on from there, so next gives 9.",
    hints: ["How many items does islice take?", "Where does the generator carry on from?"],
  }),
  written({
    id: "gn-chain",
    concept: "py.itertools",
    version: "2",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import chain

def letters():
    yield "a"
    yield "b"

print("".join(chain(letters(), "xy", letters())))
`,
    },
    key: { kind: "output", expected: "abxyab" },
    wrong: ["abxy", "axbyab", "abab"],
    explanation:
      "chain goes through each iterable in turn: a fresh generator gives a and b, the string gives x and y, and a second fresh generator gives a and b again.",
    hints: ["What does chain do with its arguments?", "Are the two letters() calls one generator or two?"],
  }),
  written({
    id: "gn-return",
    concept: "py.generators",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gn-yield",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def first_negative(xs):
    for x in xs:
        if x < 0:
            return
        yield x * 10

print(list(first_negative([3, 1, -2, 5])))
`,
    },
    key: { kind: "output", expected: "[30, 10]" },
    explanation:
      "The generator yields 30 and 10. At -2 it returns, which ends it, as running off the end would, so 5 is never reached.",
    hints: ["What does return do inside a generator?", "Which items are yielded before it?"],
  }),
  written({
    id: "gn-how-far",
    concept: "py.generators",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "gn-pipeline",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `seen = []

def square(x):
    seen.append(x)
    return x * x

big = (y for y in map(square, range(1, 50)) if y > 40)
first_two = [next(big), next(big)]
n = len(seen)
`,
    },
    key: { kind: "number", value: 8 },
    explanation:
      "Each next pulls squares through until one is over 40. The first is 49, from 7, after squaring 1 to 7; the second is 64, from 8. So square has been called on 1 to 8 and no further.",
    hints: ["Nothing is squared until next asks.", "Which x gives the first square over 40, and the second?"],
    run: { value: "n" },
  }),
  written({
    id: "gn-write-chunks",
    concept: "py.generators",
    mode: "reasoning",
    difficulty: 1,
    slot: "gn-write",
    prompt:
      "Write a generator function `chunks(items, size)` that yields lists of `size` items, in order, the last list shorter if the items run out, and never an empty list. It should work on any iterable, a generator included, going through it once. Then print `list(chunks(range(7), 3))`.",
    question: {
      kind: "code",
      fileName: "chunks.py",
      starterCode: `def chunks(items, size):
    yield list(items)
`,
      tests: `def test_even_split():
    expect_equal(list(chunks([1, 2, 3, 4], 2)), [[1, 2], [3, 4]])


def test_last_chunk_shorter():
    expect_equal(list(chunks("abcde", 2)), [["a", "b"], ["c", "d"], ["e"]])
    expect_equal(list(chunks([], 3)), [])


def test_works_on_a_generator():
    squares = (n * n for n in range(5))
    expect_equal(list(chunks(squares, 4)), [[0, 1, 4, 9], [16]])


def test_is_a_generator():
    import types
    expect_equal(isinstance(chunks([1], 1), types.GeneratorType), True)


def test_program():
    expect_equal(output(), "[[0, 1, 2], [3, 4, 5], [6]]\\n")
`,
    },
    solution: `def chunks(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch


print(list(chunks(range(7), 3)))
`,
    hints: [
      "Collect items in a list as you loop, and yield it whenever it is full.",
      "After the loop, yield whatever is left, if anything is.",
    ],
  }),

  // itertools.
  written({
    id: "itx-groupby",
    concept: "py.itertools",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import groupby

words = ["ant", "bee", "bat", "ape", "cow"]
print([(k, len(list(g))) for k, g in groupby(words, key=lambda w: w[0])])
`,
    },
    key: { kind: "output", expected: "[('a', 1), ('b', 2), ('a', 1), ('c', 1)]" },
    wrong: [
      "[('a', 2), ('b', 2), ('c', 1)]",
      "[('a', 1), ('b', 2), ('c', 1)]",
      "[('a', 1), ('b', 1), ('b', 1), ('a', 1), ('c', 1)]",
    ],
    explanation:
      "groupby groups items that are next to each other with the same key; it never looks further. ant, then bee and bat, then ape on its own, as it is not next to ant, then cow.",
    hints: ["Does groupby gather all the a words, or only neighbours?", "Go through the words in order."],
  }),
  written({
    id: "itx-product",
    concept: "py.itertools",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import product

print(len(list(product("abc", repeat=2))), next(product("xy", "12")))
`,
    },
    key: { kind: "output", expected: "9 ('x', '1')" },
    wrong: ["6 ('x', '1')", "9 ('x', 'y')", "3 ('x', '1')"],
    explanation:
      'product gives every way of taking one item from each iterable, as tuples, the last one changing fastest. repeat=2 takes from "abc" twice: 3 × 3 = 9 pairs. The first pair of "xy" and "12" is (\'x\', \'1\').',
    hints: ["How many ways are there to pick two letters from three, repeats allowed?", "Which item changes fastest?"],
  }),
  written({
    id: "itx-accumulate",
    concept: "py.itertools",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import accumulate

print(list(accumulate([3, 1, 4, 1])), list(accumulate([3, 1, 4, 1], max)))
`,
    },
    key: { kind: "output", expected: "[3, 4, 8, 9] [3, 3, 4, 4]" },
    wrong: ["[3, 4, 8, 9] [3, 1, 4, 1]", "[4, 8, 9] [3, 4, 4]", "[3, 4, 8, 9] [4, 4, 4, 4]"],
    explanation:
      "accumulate gives each running result: running totals by default, 3, 4, 8, 9, and with max the largest so far, 3, 3, 4, 4.",
    hints: ["What does accumulate give after each item?", "With max, what is the largest so far after each item?"],
  }),
  written({
    id: "itx-takewhile",
    concept: "py.itertools",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "itx-tools",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from itertools import takewhile

xs = [1, 4, 6, 2]
print(list(takewhile(lambda x: x < 5, xs)), [x for x in xs if x < 5])
`,
    },
    key: { kind: "output", expected: "[1, 4] [1, 4, 2]" },
    wrong: ["[1, 4, 2] [1, 4, 2]", "[1, 4] [1, 4]", "[1, 4, 6] [1, 4, 2]"],
    explanation:
      "takewhile stops for good at the first item that fails the test, 6, so it never reaches 2. A filter keeps going and keeps every item that passes.",
    hints: ["What does takewhile do at the first failure?", "Does the comprehension stop early?"],
  }),
  written({
    id: "itx-groups",
    concept: "py.itertools",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "itx-tools",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from itertools import groupby

words = ["ant", "bee", "bat", "ape", "cow", "bin"]
first = lambda w: w[0]
n = len(list(groupby(words, key=first))) * 10 + len(list(groupby(sorted(words), key=first)))
`,
    },
    key: { kind: "number", value: 53 },
    explanation:
      "As they stand, the first letters run a, b, b, a, c, b: 5 groups of neighbours. Sorted, they run a, a, b, b, b, c: 3 groups. 5 × 10 + 3 = 53.",
    hints: ["Write out the first letters in order.", "Sorting puts equal keys next to each other."],
    run: { value: "n" },
  }),
  written({
    id: "itx-dice",
    concept: "py.itertools",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "itx-tools",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `from itertools import product

n = sum(1 for a, b in product(range(1, 7), repeat=2) if a + b == 7)
`,
    },
    key: { kind: "number", value: 6 },
    explanation:
      "product gives all 36 rolls of two dice as pairs, order mattering. The pairs adding to 7 are (1, 6), (2, 5), (3, 4), (4, 3), (5, 2) and (6, 1): 6.",
    hints: ["What pairs does product make?", "Is (1, 6) a different pair from (6, 1)?"],
    run: { value: "n" },
  }),
  written({
    id: "itx-write-runs",
    concept: "py.itertools",
    mode: "reasoning",
    difficulty: 1,
    slot: "gn-write",
    prompt:
      'Using `itertools.groupby`, write `encode(text)`, which writes each run of the same character as the character and the length of the run: `encode("aaabcc")` is `"a3b1c2"`, and the empty string gives the empty string. Then print `encode("hhhooo!")`.',
    question: {
      kind: "code",
      fileName: "runs.py",
      starterCode: `from itertools import groupby


def encode(text):
    return ""
`,
      tests: `def test_runs():
    expect_equal(encode("aaabcc"), "a3b1c2")
    expect_equal(encode("abab"), "a1b1a1b1")
    expect_equal(encode("zzzzzzzzzzzz"), "z12")


def test_empty():
    expect_equal(encode(""), "")


def test_program():
    expect_equal(output(), "h3o3!1\\n")
`,
    },
    solution: `from itertools import groupby


def encode(text):
    parts = []
    for ch, run in groupby(text):
        parts.append(f"{ch}{len(list(run))}")
    return "".join(parts)


print(encode("hhhooo!"))
`,
    hints: [
      "groupby(text) with no key groups equal neighbouring characters.",
      "Each group is an iterator: len(list(group)) counts it.",
    ],
  }),
];
