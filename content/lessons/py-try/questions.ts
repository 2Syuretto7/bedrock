import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Catching errors, each served as written. */
export const questions = [
  // try and except.
  written({
    id: "te-basic",
    concept: "py.try-except",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "te-catch",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    n = int("4x")
    print("got", n)
except ValueError:
    print("not a number")
print("end")
`,
    },
    key: { kind: "output", expected: "not a number\nend" },
    wrong: ["got 4\nend", "not a number", "got 4x\nnot a number\nend"],
    explanation:
      'int("4x") raises ValueError, so the rest of the try block is skipped and the except block prints "not a number". Then the program goes on after the try statement and prints "end".',
    hints: ['Can int read "4x"?', "Which lines of the try block run after the error?"],
  }),
  written({
    id: "te-skip-rest",
    concept: "py.try-except",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "te-catch",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    print("a")
    x = int("q")
    print("b")
except ValueError:
    print("c")
print("d")
`,
    },
    key: { kind: "output", expected: "a\nc\nd" },
    wrong: ["a\nb\nc\nd", "c\nd", "a\nb\nd"],
    explanation:
      'print("a") runs before the error. int("q") raises ValueError, so print("b") is skipped and the except block prints c. Then d.',
    hints: ["Which lines run before the error?", "Where does Python go once the error is raised?"],
  }),
  written({
    id: "te-not-caught",
    concept: "py.try-except",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "te-catch",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `scores = [12, 0, 4]
for s in scores:
    try:
        print(60 // s)
    except ValueError:
        print("bad score")
`,
    },
    key: { kind: "word", expected: "ZeroDivisionError" },
    wrong: ["ValueError", "TypeError", "IndexError"],
    explanation:
      "60 // 0 raises ZeroDivisionError. The except names only ValueError, so it does not catch it, and the program stops with ZeroDivisionError after printing 5.",
    hints: ["Which error does dividing by 0 raise?", "Does the except name that error?"],
    run: "error",
  }),
  written({
    id: "te-count",
    concept: "py.try-except",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "te-flow",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `texts = ["5", "five", "12", "1.5"]
total = 0
bad = 0
for t in texts:
    try:
        total += int(t)
    except ValueError:
        bad += 1
print(total, bad)
`,
    },
    key: { kind: "output", expected: "17 2" },
    wrong: ["18.5 1", "17 1", "5 3"],
    explanation:
      'int reads "5" and "12", which add up to 17. It cannot read "five", nor "1.5", which is not a whole number, so bad is 2.',
    hints: ["Which of the texts can int read?", 'Can int read "1.5"?'],
  }),
  written({
    id: "te-key",
    concept: "py.try-except",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "te-flow",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `prices = {"tea": 20, "coffee": 35}
for item in ["coffee", "milk"]:
    try:
        print(prices[item])
    except KeyError:
        print(0)
`,
    },
    key: { kind: "output", expected: "35\n0" },
    wrong: ["35\nNone", "35", "0\n0"],
    explanation:
      '"coffee" is a key, so its price, 35, is printed. "milk" is not, so prices["milk"] raises KeyError, and the except prints 0.',
    hints: ["Which item is a key of prices?", "What does looking up a missing key raise?"],
  }),
  written({
    id: "te-index",
    concept: "py.try-except",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "te-flow",
    prompt: "What number does `hits` hold after this runs?",
    question: {
      kind: "number",
      code: `xs = [4, 7, 1]
hits = 0
for i in [0, 3, 2, -1, 5]:
    try:
        hits += xs[i]
    except IndexError:
        hits += 100
`,
    },
    key: { kind: "number", value: 206 },
    explanation:
      "xs[0] is 4, xs[3] raises IndexError (adding 100), xs[2] is 1, xs[-1] is the last item, 1, and xs[5] raises IndexError again (100). So hits is 4 + 100 + 1 + 1 + 100 = 206.",
    hints: ["Which indexes are in range for a list of three items?", "Is -1 an index that works?"],
    run: { value: "hits" },
  }),
  written({
    id: "te-partial",
    concept: "py.try-except",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "te-flow",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `done = []
for t in ["3", "x", "5"]:
    try:
        done.append(t)
        done.append(int(t) * 2)
    except ValueError:
        done.append("?")
print(done)
`,
    },
    key: { kind: "output", expected: "['3', 6, 'x', '?', '5', 10]" },
    explanation:
      "Each text is appended before int is tried, and that stays done when int fails. For \"x\" the second append never happens, and the except appends '?' instead: ['3', 6, 'x', '?', '5', 10].",
    hints: ["Which append runs before the error?", "Does the error undo what was already done?"],
  }),
  written({
    id: "te-write-to-int",
    concept: "py.try-except",
    mode: "reasoning",
    difficulty: 0,
    slot: "te-write",
    prompt:
      'Define `to_int(text, default)` that returns `text` as a whole number, or `default` when `text` cannot be read as one. `to_int("42", 0)` is `42` and `to_int("4x", -1)` is `-1`.',
    question: {
      kind: "code",
      fileName: "to_int.py",
      starterCode: `def to_int(text, default):
    return int(text)
`,
      tests: `def test_numbers():
    expect_equal(to_int("42", 0), 42)
    expect_equal(to_int(" -7 ", 0), -7)


def test_not_numbers():
    expect_equal(to_int("4x", -1), -1)
    expect_equal(to_int("", 0), 0)
    expect_equal(to_int("2.5", None), None)
`,
    },
    solution: `def to_int(text, default):
    try:
        return int(text)
    except ValueError:  # int could not read it
        return default
`,
    hints: ["Which error does int raise for text it cannot read?", "Return the default from the except block."],
  }),
  written({
    id: "te-write-read-numbers",
    concept: "py.try-except",
    mode: "reasoning",
    difficulty: 1,
    slot: "te-write",
    prompt:
      "Define `read_numbers(name)` that returns a list of the whole numbers in the file called `name`, one to a line, skipping any line that is not a whole number. If there is no such file, return an empty list.",
    question: {
      kind: "code",
      fileName: "numbers.py",
      starterCode: `def read_numbers(name):
    numbers = []
    return numbers
`,
      tests: `def make(name, text):
    with open(name, "w") as f:
        f.write(text)


def test_all_good():
    make("a.txt", "5\\n8\\n13\\n")
    expect_equal(read_numbers("a.txt"), [5, 8, 13])


def test_skips_bad_lines():
    make("b.txt", "5\\nfive\\n\\n13\\n2.5\\n")
    expect_equal(read_numbers("b.txt"), [5, 13])


def test_no_file():
    expect_equal(read_numbers("missing.txt"), [])
`,
    },
    solution: `def read_numbers(name):
    numbers = []
    try:
        with open(name) as f:
            for row in f:
                try:
                    numbers.append(int(row))
                except ValueError:  # not a whole number: skip the line
                    pass
    except FileNotFoundError:  # no such file
        return []
    return numbers
`,
    hints: [
      "Two different errors can come: one from open, one from int on a line.",
      "Catch FileNotFoundError around the with block, and ValueError around each line's int.",
    ],
  }),

  // Several excepts, as, else and finally.
  written({
    id: "ef-else",
    concept: "py.else-finally",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "te-else",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    n = int("8")
except ValueError:
    print("bad")
else:
    print("got", n)
finally:
    print("done")
`,
    },
    key: { kind: "output", expected: "got 8\ndone" },
    wrong: ["bad\ndone", "got 8", "got 8\nbad\ndone"],
    explanation:
      'int("8") works, so the except is skipped, else runs because nothing went wrong, and finally runs last, as it always does.',
    hints: ["Does the try block raise anything?", "When does else run, and when does finally?"],
  }),
  written({
    id: "ef-error",
    concept: "py.else-finally",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "te-else",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    n = int("eight")
except ValueError:
    print("bad")
else:
    print("got", n)
finally:
    print("done")
`,
    },
    key: { kind: "output", expected: "bad\ndone" },
    wrong: ["bad\ngot 8\ndone", "bad", "done"],
    explanation:
      'int("eight") raises ValueError, so the except prints bad. else runs only when there was no error, so it is skipped, and finally prints done.',
    hints: ["Does the try block raise anything?", "Does else run after an error?"],
  }),
  written({
    id: "ef-first-match",
    concept: "py.else-finally",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "te-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `for t in ["0", "x"]:
    try:
        print(12 // int(t))
    except ZeroDivisionError:
        print("zero")
    except ValueError:
        print("not a number")
`,
    },
    key: { kind: "output", expected: "zero\nnot a number" },
    wrong: ["zero\nzero", "not a number\nnot a number", "not a number\nzero"],
    explanation:
      'For "0", int works and 12 // 0 raises ZeroDivisionError, caught by the first except. For "x", int raises ValueError, which the second except catches.',
    hints: ["Which error does each text raise?", "Which step raises it, int or //?"],
  }),
  written({
    id: "ef-as",
    concept: "py.else-finally",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "te-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `try:
    n = int("4x")
except ValueError as e:
    print("bad:", e)
`,
    },
    key: { kind: "output", expected: "bad: invalid literal for int() with base 10: '4x'" },
    wrong: ["bad: ValueError", "bad: e", "bad: 4x"],
    explanation:
      "as e names the error, and printing it prints its message, the words that follow ValueError: in a traceback: invalid literal for int() with base 10: '4x'.",
    hints: ["What does as e name?", "What does printing an error show: its name, or its message?"],
  }),
  written({
    id: "ef-tuple",
    concept: "py.else-finally",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "te-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `count = 0
for t in ["4", "0", "a", "2"]:
    try:
        count += 8 // int(t)
    except (ValueError, ZeroDivisionError):
        count += 100
print(count)
`,
    },
    key: { kind: "output", expected: "206" },
    wrong: ["6", "106", "306"],
    explanation:
      '8 // 4 is 2 and 8 // 2 is 4. "0" raises ZeroDivisionError and "a" raises ValueError, and the except names both, so each adds 100: 2 + 100 + 100 + 4 = 206.',
    hints: ["Which texts raise an error, and which error?", "Does the except catch both kinds?"],
  }),
  written({
    id: "ef-finally-uncaught",
    concept: "py.else-finally",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "te-else",
    prompt: "This program stops with an error. What does it print before it stops?",
    question: {
      kind: "output",
      code: `try:
    print("start")
    x = 5 // 0
    print("middle")
except ValueError:
    print("value")
finally:
    print("tidy")
print("end")
`,
    },
    key: { kind: "output", expected: "start\ntidy" },
    explanation:
      '5 // 0 raises ZeroDivisionError, which no except names. finally still runs and prints tidy, and then the error stops the program, so "middle" and "end" are never printed.',
    hints: ["Which error does 5 // 0 raise, and is it caught?", "Does finally run when the error is not caught?"],
  }),
  written({
    id: "ef-counts",
    concept: "py.else-finally",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "te-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `good = 0
bad = 0
seen = 0
for t in ["1", "a", "2", "b", "c"]:
    try:
        int(t)
    except ValueError:
        bad += 1
    else:
        good += 1
    finally:
        seen += 1
print(good, bad, seen)
`,
    },
    key: { kind: "output", expected: "2 3 5" },
    explanation:
      "else runs for the two texts int can read, the except for the three it cannot, and finally for every one of the five.",
    hints: ["For which texts does else run?", "For which does finally run?"],
  }),
  written({
    id: "ef-write-describe",
    concept: "py.else-finally",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "te-write",
    prompt:
      'Define `describe(text)` that returns `"ok: "` followed by the whole number in `text` when `int` can read it, and otherwise `"bad: "` followed by the error\'s message. `describe("12")` is `"ok: 12"`, and `describe("4x")` is `"bad: invalid literal for int() with base 10: \'4x\'"`.',
    question: {
      kind: "code",
      fileName: "describe.py",
      starterCode: `def describe(text):
    return "ok: " + text
`,
      tests: `def test_ok():
    expect_equal(describe("12"), "ok: 12")
    expect_equal(describe(" 7"), "ok: 7")


def test_bad():
    expect_equal(describe("4x"), "bad: invalid literal for int() with base 10: '4x'")
    expect_equal(describe(""), "bad: invalid literal for int() with base 10: ''")
`,
    },
    solution: `def describe(text):
    try:
        number = int(text)
    except ValueError as error:
        return f"bad: {error}"
    else:  # int read it
        return f"ok: {number}"
`,
    hints: [
      "except ValueError as e names the error, and an f-string can show its message.",
      "Return the ok text from else.",
    ],
  }),
  written({
    id: "ef-write-divide",
    concept: "py.else-finally",
    mode: "reasoning",
    difficulty: 1,
    slot: "te-write",
    prompt:
      'Define `divide_all(pairs)` that takes a list of pairs of texts such as `[("12", "4"), ("1", "0"), ("x", "2")]` and returns a list with the result of dividing the first number by the second, as a float, for each pair. Put `"zero"` for a pair whose second number is 0, and `"not a number"` for a pair where either text is not a whole number. The example gives `[3.0, "zero", "not a number"]`.',
    question: {
      kind: "code",
      fileName: "divide.py",
      starterCode: `def divide_all(pairs):
    return []
`,
      tests: `def test_example():
    expect_equal(divide_all([("12", "4"), ("1", "0"), ("x", "2")]), [3.0, "zero", "not a number"])


def test_second_not_a_number():
    expect_equal(divide_all([("5", "two"), ("9", "3")]), ["not a number", 3.0])


def test_empty():
    expect_equal(divide_all([]), [])
`,
    },
    solution: `def divide_all(pairs):
    results = []
    for a, b in pairs:
        try:
            results.append(int(a) / int(b))
        except ZeroDivisionError:  # the second number is 0
            results.append("zero")
        except ValueError:  # a text int cannot read
            results.append("not a number")
    return results
`,
    hints: [
      "Two different errors can come from one pair: name each in its own except.",
      "Unpack each pair in the for line.",
    ],
  }),
];
