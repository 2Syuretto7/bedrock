import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Type hints, each served as written. Questions on what mypy reports are checked by real mypy. */
export const questions = [
  // Type hints.
  written({
    id: "th-ignored",
    concept: "py.type-hints",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "th-hints",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def double(n: int) -> int:
    return n * 2

print(double("ab"), double(1.5))
`,
    },
    key: { kind: "output", expected: "abab 3.0" },
    wrong: ["4 3", "ab 3.0", "abab 3"],
    explanation:
      "Python never checks type hints as it runs: they are notes for people and for type checkers. So double runs its body on the string and on the float as on anything else.",
    hints: ["Does Python stop a call that breaks a hint?", "What is a string times 2?"],
  }),
  written({
    id: "th-reveal-optional",
    concept: "py.type-hints",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "th-hints",
    prompt: "mypy checks this file. What type does it reveal for `i`?",
    question: {
      kind: "word",
      code: `def find(xs: list[str], word: str) -> int | None:
    for i, x in enumerate(xs):
        if x == word:
            return i
    return None

i = find(["a", "b"], "b")
reveal_type(i)
`,
    },
    key: { kind: "word", expected: "int | None" },
    wrong: ["int", "None", "str | None"],
    explanation:
      "mypy goes by the hint on find's return, not by the values: int | None. That the word is in the list is something only running it would show.",
    hints: ["What does find's return hint say?", "Does mypy run the call to see which it returns?"],
    run: { typecheck: "reveal" },
  }),
  written({
    id: "th-reveal-list",
    concept: "py.type-hints",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "th-hints",
    prompt: "mypy checks this file. What type does it reveal?",
    question: {
      kind: "word",
      code: `words: list[str] = ["a", "bb"]
reveal_type([len(w) for w in words])
`,
    },
    key: { kind: "word", expected: "list[int]" },
    wrong: ["list[str]", "int", "list"],
    explanation: "Each w is a str, len gives an int, so the comprehension makes a list of ints: list[int].",
    hints: ["What type is each w?", "What does len return?"],
    run: { typecheck: "reveal" },
  }),
  written({
    id: "th-narrowing",
    concept: "py.type-hints",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "th-hints",
    prompt: "mypy checks this file. What type does it reveal for `x`?",
    question: {
      kind: "word",
      code: `def show(x: int | None) -> str:
    if x is None:
        return "none"
    reveal_type(x)
    return str(x)
`,
    },
    key: { kind: "word", expected: "int" },
    wrong: ["int | None", "None", "str"],
    explanation:
      "After if x is None: return, the rest of the function runs only when x is not None, and mypy follows that: it narrows x to int.",
    hints: ["Can x be None on the line with reveal_type?", "What is left of int | None without None?"],
    run: { typecheck: "reveal" },
  }),
  written({
    id: "th-annotations",
    concept: "py.type-hints",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "th-hints",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def area(w: float, h: float = 1.0) -> float:
    return w * h

hints = area.__annotations__
print(len(hints), hints["return"].__name__, area(3))
`,
    },
    key: { kind: "output", expected: "3 float 3.0" },
    wrong: ["2 float 3.0", "3 float 3", "3 return 3.0"],
    explanation:
      "Python keeps the hints in a dictionary on the function: one for each of w and h and one for the return, 3 in all. They do nothing else; area(3) multiplies 3 by the default 1.0.",
    hints: ["Which names have hints, the return included?", "What is 3 * 1.0?"],
  }),
  written({
    id: "th-generic",
    concept: "py.type-hints",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "th-hints",
    prompt: "mypy checks this file. What type does it reveal?",
    question: {
      kind: "word",
      code: `def first[T](xs: list[T]) -> T:
    return xs[0]

reveal_type(first(["a", "b"]))
`,
    },
    key: { kind: "word", expected: "str" },
    explanation:
      "T is a type variable: whatever type the list holds, first returns that type. Given a list of strings, T is str, so the call's type is str.",
    hints: ["What is T for a list of strings?", "What does first's return hint say in terms of T?"],
    run: { typecheck: "reveal" },
  }),
  written({
    id: "th-reveal-pairs",
    concept: "py.type-hints",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "th-hints",
    prompt: "mypy checks this file. What type does it reveal?",
    question: {
      kind: "word",
      code: `from itertools import pairwise

marks: list[int] = [3, 5, 4]
reveal_type(list(pairwise(marks)))
`,
    },
    key: { kind: "word", expected: "list[tuple[int, int]]" },
    explanation:
      "pairwise yields each item with the next, as a pair, so from a list of ints it yields tuple[int, int], and list gathers them: list[tuple[int, int]].",
    hints: ["What does pairwise yield for each neighbouring pair?", "What does list make of what an iterator yields?"],
    run: { typecheck: "reveal" },
  }),
  written({
    id: "th-union-runtime",
    concept: "py.type-hints",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "th-hints",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `def size(x: int | str | list[int]) -> int:
    if isinstance(x, int):
        return x
    if isinstance(x, str):
        return len(x) * 10
    return sum(x)

print(sum(size(v) for v in [3, "ab", [4, 5], "", 0]))
`,
    },
    key: { kind: "output", expected: "32" },
    explanation:
      'Each value takes the branch its type picks: 3 gives 3, "ab" gives 20, [4, 5] gives 9, "" gives 0 and 0 gives 0. The total is 32.',
    hints: ["Which branch does each value take?", "What does an empty string give?"],
  }),
  written({
    id: "th-write-mean",
    concept: "py.type-hints",
    mode: "reasoning",
    difficulty: 1,
    slot: "th-write",
    prompt:
      'Write `mean(xs)`, with type hints: it takes a `list[float]` and returns a `float`, or `None` for an empty list, so its return hint is `float | None`. Then write `describe(xs)`, hinted to take a `list[float]` and return a `str`, which returns `"empty"` when `mean` gives None and otherwise the mean rounded to 1 place, as text. Print `describe([2.0, 3.5])` and `describe([])`.',
    question: {
      kind: "code",
      fileName: "mean.py",
      starterCode: `def mean(xs):
    pass


def describe(xs):
    pass
`,
      tests: `def test_mean():
    expect_equal(mean([1.0, 2.0]), 1.5)
    expect_equal(mean([]), None)


def test_describe():
    expect_equal(describe([1.0, 2.0, 2.0]), "1.7")
    expect_equal(describe([]), "empty")


def test_hints():
    expect_equal(mean.__annotations__, {"xs": list[float], "return": float | None})
    expect_equal(describe.__annotations__, {"xs": list[float], "return": str})


def test_program():
    expect_equal(output(), "2.8\\nempty\\n")
`,
    },
    solution: `def mean(xs: list[float]) -> float | None:
    if not xs:
        return None
    return sum(xs) / len(xs)


def describe(xs: list[float]) -> str:
    m = mean(xs)
    if m is None:
        return "empty"
    return str(round(m, 1))


print(describe([2.0, 3.5]))
print(describe([]))
`,
    hints: [
      "Hints go after each parameter, with a colon, and after the brackets, with ->.",
      "Check for None before rounding, as a type checker would insist.",
    ],
  }),

  // Static checking.
  written({
    id: "sc-line",
    concept: "py.static-checking",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sc-check",
    prompt: "mypy checks this file. On which line is the first error it reports?",
    question: {
      kind: "number",
      code: `def total(prices: list[float]) -> float:
    return sum(prices)

basket = [2.5, 4.0]
print(total(basket))
print(total(4.0))
count: int = len(basket)
`,
    },
    key: { kind: "number", value: 6 },
    wrong: ["5", "7", "1"],
    explanation:
      'total(4.0) passes a float where a list[float] is asked for: Argument 1 to "total" has incompatible type "float". The other lines fit their hints.',
    hints: ["Check each call against total's hint.", "Is 4.0 a list?"],
    run: { typecheck: "line" },
  }),
  written({
    id: "sc-arg",
    concept: "py.static-checking",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sc-check",
    prompt: "mypy checks this file and reports one error. What is the error code it shows in square brackets?",
    question: {
      kind: "word",
      code: `def repeat(text: str, times: int) -> str:
    return text * times

print(repeat("ab", "3"))
`,
    },
    key: { kind: "word", expected: "arg-type" },
    wrong: ["call-arg", "assignment", "return-value"],
    explanation:
      '"3" is a str where times asks for an int: Argument 2 to "repeat" has incompatible type "str"; expected "int" [arg-type].',
    hints: ["Which argument does not fit its hint?", "Is the problem the number of arguments, or the type of one?"],
    run: { typecheck: "code" },
  }),
  written({
    id: "sc-union",
    concept: "py.static-checking",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "sc-check",
    prompt: "mypy checks this file and reports one error. What is the error code it shows in square brackets?",
    question: {
      kind: "word",
      code: `def shout(name: str | None) -> str:
    return name.upper()
`,
    },
    key: { kind: "word", expected: "union-attr" },
    wrong: ["attr-defined", "arg-type", "return-value"],
    explanation:
      'name may be None, and None has no upper: Item "None" of "str | None" has no attribute "upper" [union-attr]. Check for None first.',
    hints: ["What could name be besides a str?", "The code names a union and an attribute."],
    run: { typecheck: "code" },
  }),
  written({
    id: "sc-return",
    concept: "py.static-checking",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "sc-check",
    prompt: "mypy checks this file and reports one error. What is the error code it shows in square brackets?",
    question: {
      kind: "word",
      code: `def parse(text: str) -> int:
    if text.isdigit():
        return int(text)
    return None
`,
    },
    key: { kind: "word", expected: "return-value" },
    wrong: ["return", "arg-type", "assignment"],
    explanation:
      'The hint promises an int, and the last line returns None: Incompatible return value type (got "None", expected "int") [return-value]. Either hint int | None, or raise instead.',
    hints: ["What does the hint promise?", "What does the last line return?"],
    run: { typecheck: "code" },
  }),
  written({
    id: "sc-runs-anyway",
    concept: "py.static-checking",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sc-check",
    prompt: "mypy reports two errors on this file. What does Python print when it runs it?",
    question: {
      kind: "output",
      code: `def half(n: int) -> int:
    return n // 2

print(half(9.0), half(True))
`,
    },
    key: { kind: "output", expected: "4.0 0" },
    wrong: ["4 0", "4.5 0.5", "4.0 False"],
    explanation:
      "A type checker's errors stop nothing: Python runs the file as it is. 9.0 // 2 is the float 4.0, and True counts as 1, so 1 // 2 is 0.",
    hints: ["Does mypy stop Python running the file?", "What is a float floor-divided by an int?"],
  }),
  written({
    id: "sc-count",
    concept: "py.static-checking",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sc-check",
    prompt: "mypy checks this file. How many errors does it report?",
    question: {
      kind: "number",
      code: `def area(w: float, h: float) -> float:
    return w * h

sides: list[int] = [3, 4]
a = area(sides[0], sides[1])
b = area(sides)
c: str = area(2, 2)
d = area(2.5, h=1)
sides.append("5")
`,
    },
    key: { kind: "number", value: 4 },
    explanation:
      'Ints are accepted as floats, so a and d are fine. area(sides) is two errors on one line: h is missing, and a list is not a float. A str cannot hold the float that area returns, and "5" is not an int for a list[int]: 4 errors.',
    hints: ["Is an int accepted where a float is asked for?", "A line can hold more than one error."],
    run: { typecheck: "count" },
  }),
  written({
    id: "sc-missing-return",
    concept: "py.static-checking",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "sc-check",
    prompt: "mypy checks this file and reports one error. What is the error code it shows in square brackets?",
    question: {
      kind: "word",
      code: `def sign(n: int) -> str:
    if n > 0:
        return "+"
    elif n < 0:
        return "-"
`,
    },
    key: { kind: "word", expected: "return" },
    explanation:
      "When n is 0, neither branch returns, so the function falls off its end and returns None, though it promises a str: Missing return statement [return].",
    hints: ["What does sign(0) return?", "Which path through the function has no return?"],
    run: { typecheck: "code" },
  }),
  written({
    id: "sc-write-clean",
    concept: "py.static-checking",
    mode: "reasoning",
    difficulty: 1,
    slot: "th-write",
    prompt:
      'mypy reports `Item "None" of "str | None" has no attribute "strip"  [union-attr]` on this function. Fix it, keeping its hints: `clean(name, default="guest")` returns the name stripped of spaces and in small letters, or the default when the name is None or nothing but spaces. Then print `clean("  Asha ")` and `clean(None)` on one line.',
    question: {
      kind: "code",
      fileName: "clean.py",
      starterCode: `def clean(name: str | None, default: str = "guest") -> str:
    return name.strip().lower()
`,
      tests: `def test_names():
    expect_equal(clean(" Ravi"), "ravi")
    expect_equal(clean("MIRA", default="x"), "mira")


def test_missing():
    expect_equal(clean(None), "guest")
    expect_equal(clean("   "), "guest")
    expect_equal(clean(None, default="anon"), "anon")


def test_hints_kept():
    expect_equal(clean.__annotations__, {"name": str | None, "default": str, "return": str})


def test_program():
    expect_equal(output(), "asha guest\\n")
`,
    },
    solution: `def clean(name: str | None, default: str = "guest") -> str:
    if name is None or not name.strip():
        return default
    return name.strip().lower()


print(clean("  Asha "), clean(None))
`,
    hints: [
      "Check for None before calling a str method; mypy narrows name after the check.",
      "An empty string after strip is false.",
    ],
  }),
];
