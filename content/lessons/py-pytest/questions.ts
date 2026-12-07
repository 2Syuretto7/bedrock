import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Your first tests, each served as written. */
export const questions = [
  // A test is a function.
  written({
    id: "pt-collected",
    concept: "py.test-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "pt-find",
    prompt: "pytest runs this file, `test_total.py`. How many tests does it run?",
    question: {
      kind: "number",
      code: lines([
        "def total(prices):",
        "    return sum(prices)",
        "",
        "",
        "def make_prices():",
        "    return [3, 4]",
        "",
        "",
        "def test_total():",
        "    assert total(make_prices()) == 7",
        "",
        "",
        "def check_empty():",
        "    assert total([]) == 0",
        "",
        "",
        "def test_one():",
        "    assert total([5]) == 5",
        "",
        "",
        "def totals_test():",
        "    assert total([1, 1]) == 2",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "5"],
    explanation:
      "pytest runs only the functions whose names start with test: test_total and test_one. check_empty and totals_test have asserts but the wrong names, and make_prices is a helper that test_total calls.",
    hints: ["Which names start with test?", "Does an assert inside a function make it a test?"],
    run: { pytest: "collected" },
  }),
  written({
    id: "pt-name",
    concept: "py.test-functions",
    mode: "fluency",
    difficulty: -2,
    seconds: 25,
    slot: "pt-find",
    prompt:
      "A function in `test_prices.py` checks the discount. What must it be called for pytest to run it as a test?",
    question: { kind: "word" },
    key: { kind: "word", expected: "test_discount" },
    wrong: ["discount_test", "check_discount", "tst_discount"],
    explanation:
      "pytest runs the functions whose names start with test, so test_discount is a test. A name that only ends in test, or starts with anything else, is left alone.",
    hints: ["Where in the name does test have to be?"],
  }),
  written({
    id: "pt-no-assert",
    concept: "py.test-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-assert",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "def double(x):",
        "    return x + x + 1",
        "",
        "",
        "def test_two():",
        "    double(2) == 4",
        "",
        "",
        "def test_zero():",
        "    assert double(0) == 0",
        "",
        "",
        "def test_five():",
        "    double(5) == 10",
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["3", "0", "2"],
    explanation:
      "double is wrong for every input, yet only test_zero fails: the other two compare without assert, so they work out False, throw it away and pass.",
    hints: ["What does double(2) give?", "Which of the tests can fail at all?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "pt-same-name",
    concept: "py.test-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-assert",
    prompt: "pytest runs this file. How many tests does it run?",
    question: {
      kind: "number",
      code: lines([
        "def area(w, h):",
        "    return w * h",
        "",
        "",
        "def test_area():",
        "    assert area(2, 3) == 6",
        "",
        "",
        "def test_square():",
        "    assert area(4, 4) == 16",
        "",
        "",
        "def test_area():",
        "    assert area(0, 5) == 0",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "The second def test_area replaces the first, as a second def of any name does, so the file holds two tests: test_square and the last test_area. The first test never runs.",
    hints: ["What does a second def of the same name do?"],
    run: { pytest: "collected" },
  }),
  written({
    id: "pt-failing-name",
    concept: "py.test-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pt-assert",
    prompt: "pytest runs this file and one test fails. Which? Type its name.",
    question: {
      kind: "word",
      code: lines([
        "def first_word(text):",
        "    return text.split()[0]",
        "",
        "",
        "def test_sentence():",
        '    assert first_word("time flies fast") == "time"',
        "",
        "",
        "def test_padded():",
        '    assert first_word("  hello there") == "hello"',
        "",
        "",
        "def test_empty():",
        '    assert first_word("") == ""',
      ]),
    },
    key: { kind: "word", expected: "test_empty" },
    explanation:
      'split() with no argument drops the spaces at the ends, so test_padded passes. "".split() is an empty list, and [0] of an empty list raises IndexError inside test_empty, which fails it: an error inside a test fails it as a false assert does.',
    hints: ['What does "".split() give?', "What happens when a test raises an error before its assert?"],
    run: { pytest: "failing" },
  }),
  written({
    id: "pt-error-in-test",
    concept: "py.test-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pt-assert",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "def ratio(a, b):",
        "    return a / b",
        "",
        "",
        "def test_half():",
        "    assert ratio(1, 2) == 0.5",
        "",
        "",
        "def test_zero_top():",
        "    assert ratio(0, 4) == 0",
        "",
        "",
        "def test_zero_bottom():",
        "    assert ratio(4, 0) == 0",
        "",
        "",
        "def test_text():",
        '    assert ratio("6", 3) == 2',
      ]),
    },
    key: { kind: "number", value: 2 },
    explanation:
      'ratio(0, 4) is 0.0, which equals 0, so test_zero_top passes. ratio(4, 0) raises ZeroDivisionError and ratio("6", 3) raises TypeError, as text cannot be divided; an error inside a test fails it, so two fail.',
    hints: ["Which calls raise an error?", "Is 0.0 == 0 True?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "pt-write-initials",
    concept: "py.test-functions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pt-write",
    prompt:
      '`initials(name)` returns the first letter of every word of a name, each a capital, however many words there are and however many spaces between them: `initials("ada lovelace")` is `"AL"`. Below it, write at least three tests, each a function whose name starts with `test_` and holds an assert. Run tests runs them with pytest on the right `initials`, where all must pass, and on three wrong ones, each of which one of your tests must fail.',
    question: {
      kind: "code",
      fileName: "test_initials.py",
      starterCode: `def initials(name):
    return "".join(word[0].upper() for word in name.split())


# Your tests: each a function whose name starts with test_.
`,
      tests: pytestCatches(
        "initials",
        `def initials(name):
    return "".join(word[0].upper() for word in name.split())`,
        [
          {
            why: "leaves letters lower case",
            code: `def initials(name):
    return "".join(word[0] for word in name.split())`,
          },
          {
            why: "stops after two words",
            code: `def initials(name):
    return "".join(word[0].upper() for word in name.split()[:2])`,
          },
          {
            why: "splits on single spaces",
            code: `def initials(name):
    return "".join(word[0].upper() for word in name.split(" "))`,
          },
        ],
      ),
    },
    solution: `def initials(name):
    return "".join(word[0].upper() for word in name.split())


def test_two_words_lower_case():
    assert initials("ada lovelace") == "AL"


def test_three_words():
    assert initials("Alan Mathison Turing") == "AMT"


def test_extra_spaces():
    assert initials("  grace   hopper ") == "GH"
`,
    hints: [
      "Each wrong initials gets one kind of name wrong: which kinds of name does the description mention?",
      "Try a name in lower case, a name of three words, and a name with extra spaces.",
    ],
  }),
  written({
    id: "pt-write-clamp",
    concept: "py.test-functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-write",
    prompt:
      "`clamp(x, low, high)` returns `x` when it lies from `low` to `high`, `low` when `x` is below that, and `high` when it is above: `clamp(15, 0, 10)` is `10`. Write at least three tests for it, each with an assert. Run tests runs them on the right `clamp`, where all must pass, and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_clamp.py",
      starterCode: `def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x


# Your tests: each a function whose name starts with test_.
`,
      tests: pytestCatches(
        "clamp",
        `def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x`,
        [
          {
            why: "never raises a low x",
            code: `def clamp(x, low, high):
    return min(x, high)`,
          },
          {
            why: "never lowers a high x",
            code: `def clamp(x, low, high):
    return max(x, low)`,
          },
          {
            why: "gives high for x equal to low",
            code: `def clamp(x, low, high):
    if low < x < high:
        return x
    if x < low:
        return low
    return high`,
          },
        ],
      ),
    },
    solution: `def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x


def test_below():
    assert clamp(-5, 0, 10) == 0


def test_above():
    assert clamp(15, 0, 10) == 10


def test_inside():
    assert clamp(4, 0, 10) == 4


def test_on_the_top_edge():
    assert clamp(10, 0, 10) == 10


def test_on_the_bottom_edge():
    assert clamp(0, 0, 10) == 0
`,
    hints: [
      "Test an x below the range, one above it and one inside.",
      "Bugs hide on the boundary: test an x equal to high, and one equal to low.",
    ],
  }),

  // Reading the report.
  written({
    id: "pt-progress-count",
    concept: "py.pytest-report",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 25,
    slot: "pt-report",
    prompt: "`pytest -q` begins its report with this line. How many tests passed?",
    question: { kind: "number", code: "..F..F.F                                             [100%]\n" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "8", "6"],
    explanation: "Each character is one test: a dot passed, an F failed. Five dots and three Fs: five passed of eight.",
    hints: ["What does a dot stand for, and what does an F?"],
  }),
  written({
    id: "pt-error-letter",
    concept: "py.pytest-report",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-report",
    prompt: "pytest runs this test file. What does its progress line show for this test?",
    question: {
      kind: "word",
      code: lines(["def test_rate():", "    hours = 0", "    rate = 120 / hours", "    assert rate > 0"]),
    },
    key: { kind: "word", expected: "F" },
    wrong: ["E", "Z", "s"],
    explanation:
      "120 / 0 raises ZeroDivisionError inside the test, before its assert. An error inside a test fails it, so the progress line shows F, and the report shows the traceback in place of the assert.",
    hints: ["Does an error inside a test pass it, fail it, or something else?"],
    run: { pytest: "progress" },
  }),
  written({
    id: "pt-where",
    concept: "py.pytest-report",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pt-report",
    prompt: "Part of a pytest report. What did `total([3, 4, 5])` return?",
    question: {
      kind: "number",
      code: lines([
        "    def test_total():",
        ">       assert total([3, 4, 5]) == 12",
        "E       assert 9 == 12",
        "E        +  where 9 = total([3, 4, 5])",
      ]),
    },
    key: { kind: "number", value: 9 },
    wrong: ["12", "3", "21"],
    explanation:
      "pytest shows the assert again with each side worked out: the left side, total([3, 4, 5]), was 9, and the where line says so. 12 is what the test expected.",
    hints: ["Which side of the E line is the call, and which is what the test expected?"],
  }),
  written({
    id: "pt-summary-total",
    concept: "py.pytest-report",
    mode: "fluency",
    difficulty: -1.5,
    seconds: 20,
    slot: "pt-report",
    prompt: "pytest's report ends with `3 failed, 9 passed in 0.04s`. How many tests ran?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    wrong: ["9", "3", "6"],
    explanation: "The summary counts every test that ran, failures first: 3 failed and 9 passed is 12 tests.",
    hints: ["Add the counts in the summary."],
  }),
  written({
    id: "pt-read-rate",
    concept: "py.pytest-report",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pt-read",
    prompt:
      "`with_tax(price)` should add 18 per cent to a whole number of rupees. pytest reports two failures. From the report, what percentage did `with_tax` add?",
    question: {
      kind: "number",
      code: lines([
        ".FF                                                  [100%]",
        "========================= FAILURES =========================",
        "_________________________ test_tax _________________________",
        "",
        "    def test_tax():",
        ">       assert with_tax(200) == 236",
        "E       assert 218 == 236",
        "E        +  where 218 = with_tax(200)",
        "",
        "test_tax.py:10: AssertionError",
        "____________________ test_round_hundred ____________________",
        "",
        "    def test_round_hundred():",
        ">       assert with_tax(100) == 118",
        "E       assert 109 == 118",
        "E        +  where 109 = with_tax(100)",
        "",
        "test_tax.py:14: AssertionError",
      ]),
    },
    key: { kind: "number", value: 9 },
    explanation:
      "with_tax(100) gave 109, so it added 9 rupees to 100, 9 per cent; with_tax(200) gave 218, 18 rupees on 200, 9 per cent again. It adds half the tax it should.",
    hints: ["Read what with_tax gave on the left of each E line.", "How much did it add to 100?"],
  }),
  written({
    id: "pt-fix-from-report",
    concept: "py.pytest-report",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pt-fix",
    prompt:
      "Press Run and read pytest's report: two tests fail. `total(xs)` should add up every number in the list. Fix `total` so that all three tests pass, and leave the tests as they are.",
    question: {
      kind: "code",
      fileName: "test_total.py",
      starterCode: `def total(xs):
    t = 0
    for x in xs[1:]:
        t += x
    return t


def test_empty():
    assert total([]) == 0


def test_three():
    assert total([3, 4, 5]) == 12


def test_negative():
    assert total([-2, 2]) == 0
`,
      tests: `import pytest


def skips_the_first(xs):
    return sum(xs[1:])


def test_every_test_passes():
    outcomes = run_pytest()
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})
    expect_equal(len(outcomes) >= 3, True, "Keep the three tests")


def test_total_adds_every_number():
    expect_equal(total([5]), 5)
    expect_equal(total([1, 2, 3, 4]), 10)


def test_the_tests_still_catch_the_bug():
    outcomes = run_pytest(swap={"total": skips_the_first}, show=False)
    expect_equal(outcomes.get("test_three"), "failed", "test_three passes when total leaves out the first number")
`,
    },
    solution: `def total(xs):
    t = 0
    for x in xs:
        t += x
    return t


def test_empty():
    assert total([]) == 0


def test_three():
    assert total([3, 4, 5]) == 12


def test_negative():
    assert total([-2, 2]) == 0
`,
    hints: [
      "The report shows total([3, 4, 5]) gave 9: which number did it leave out?",
      "Which items does xs[1:] give the loop?",
    ],
  }),
  written({
    id: "pt-fix-the-test",
    concept: "py.pytest-report",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-fix",
    prompt:
      "`is_leap(year)` follows the calendar's rule: a year divisible by 4 is a leap year, except one divisible by 100, which is a leap year only if it is also divisible by 400. The function is right, and one test is wrong. Press Run, read the report, work the case out by hand, and fix the test, not the function.",
    question: {
      kind: "code",
      fileName: "test_leap.py",
      starterCode: `def is_leap(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0


def test_ordinary_leap_year():
    assert is_leap(2024)


def test_century():
    assert not is_leap(1900)


def test_four_hundred():
    assert not is_leap(2000)


def test_ordinary_year():
    assert not is_leap(2023)
`,
      tests: `import pytest


def every_hundred_is_short(year):
    if year % 100 == 0:
        return False
    return year % 4 == 0


def test_every_test_passes():
    outcomes = run_pytest()
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})
    expect_equal(outcomes.get("test_four_hundred"), "passed", "Keep test_four_hundred, put right")


def test_is_leap_is_still_right():
    years = [1600, 1700, 1996, 2000, 2100, 2023, 2024]
    expect_equal([is_leap(y) for y in years], [True, False, True, True, False, False, True])


def test_the_fixed_test_catches_a_rule_without_400():
    outcomes = run_pytest(swap={"is_leap": every_hundred_is_short}, show=False)
    expect_equal(outcomes.get("test_four_hundred"), "failed", "test_four_hundred passes when 2000 is not a leap year")
`,
    },
    solution: `def is_leap(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0


def test_ordinary_leap_year():
    assert is_leap(2024)


def test_century():
    assert not is_leap(1900)


def test_four_hundred():
    assert is_leap(2000)


def test_ordinary_year():
    assert not is_leap(2023)
`,
    hints: [
      "Which test fails, and what did is_leap give for it?",
      "2000 is divisible by 400. Is it a leap year by the rule?",
    ],
  }),
];
