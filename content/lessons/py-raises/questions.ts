import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const WITHDRAW = `def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balance:
        raise ValueError("not enough money")
    return balance - amount`;

/** The questions written for Testing errors and floats, each served as written. */
export const questions = [
  // pytest.raises.
  written({
    id: "pr-raises-pass",
    concept: "py.pytest-raises",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pr-raises",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_index():",
        "    with pytest.raises(IndexError):",
        "        [1, 2, 3][3]",
        "",
        "",
        "def test_key():",
        "    with pytest.raises(LookupError):",
        '        {"a": 1}["b"]',
        "",
        "",
        "def test_number():",
        "    with pytest.raises(ValueError):",
        '        int("12")',
        "",
        "",
        "def test_type():",
        "    with pytest.raises(ValueError):",
        '        "a" + 1',
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "4"],
    explanation:
      'test_index passes: index 3 is past the end. test_key passes: a KeyError is a kind of LookupError. int("12") raises nothing, so test_number fails with DID NOT RAISE, and "a" + 1 raises TypeError, which pytest.raises(ValueError) does not catch, so test_type fails.',
    hints: ["Which calls raise an error, and which error?", "Is KeyError a kind of LookupError?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-raises-wide",
    concept: "py.pytest-raises",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pr-match",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def parse_age(text):",
        "    age = int(text)",
        "    return age",
        "",
        "",
        "def test_negative():",
        "    with pytest.raises(Exception):",
        '        parse_ag("-3")',
        "",
        "",
        "def test_word():",
        "    with pytest.raises(ValueError):",
        '        parse_age("ten")',
        "",
        "",
        "def test_plain():",
        '    assert parse_age("30") == 30',
      ]),
    },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "0"],
    explanation:
      'All three pass, and the first for the wrong reason. parse_ag is a typo, so the call raises NameError, which pytest.raises(Exception) accepts as it accepts any error; parse_age never checks for a negative age at all. int("ten") raises ValueError, so test_word passes rightly, and so does test_plain.',
    hints: ["Look closely at the name called in test_negative.", "Which errors does pytest.raises(Exception) accept?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-match",
    concept: "py.pytest-raises",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pr-match",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def withdraw(balance, amount):",
        "    if amount > balance:",
        '        raise ValueError("not enough money")',
        "    return balance - amount",
        "",
        "",
        "def test_word():",
        '    with pytest.raises(ValueError, match="enough"):',
        "        withdraw(10, 50)",
        "",
        "",
        "def test_start():",
        '    with pytest.raises(ValueError, match="^enough"):',
        "        withdraw(10, 50)",
        "",
        "",
        "def test_capital():",
        '    with pytest.raises(ValueError, match="Not enough"):',
        "        withdraw(10, 50)",
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["3", "2", "0"],
    explanation:
      'match searches the message for a regular expression. "enough" is found inside "not enough money", so test_word passes. ^ means the start of the message, which is "not", so test_start fails; and case counts, so "Not enough" is not found.',
    hints: ["Where in the message does match look?", "What does ^ mean in a regular expression?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-after-raise",
    concept: "py.pytest-raises",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "pr-raises",
    prompt: "pytest runs this file. What does its last line say, leaving out the time?",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_list():",
        "    xs = [1, 2]",
        "    with pytest.raises(IndexError):",
        "        xs[5]",
        "        xs.append(3)",
        "    assert xs == [1, 2, 3]",
      ]),
    },
    key: { kind: "word", expected: "1 failed" },
    wrong: ["1 passed", "1 error", "2 failed"],
    explanation:
      "xs[5] raises IndexError, which leaves the with block at once, so xs.append(3) never runs. pytest.raises is satisfied, but xs is still [1, 2], and the assert after the block fails.",
    hints: ["After the error is raised, which lines of the block still run?"],
    run: { pytest: "summary" },
  }),
  written({
    id: "pr-mixed",
    concept: "py.pytest-raises",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pr-match",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def divide(a, b):",
        "    if b == 0:",
        '        raise ZeroDivisionError("cannot divide by zero")',
        "    return a / b",
        "",
        "",
        "def test_zero():",
        '    with pytest.raises(ZeroDivisionError, match="zero"):',
        "        divide(1, 0)",
        "",
        "",
        "def test_arithmetic():",
        "    with pytest.raises(ArithmeticError):",
        "        divide(5, 0)",
        "",
        "",
        "def test_message():",
        '    with pytest.raises(ZeroDivisionError, match="by 0"):',
        "        divide(2, 0)",
        "",
        "",
        "def test_fine():",
        "    with pytest.raises(ZeroDivisionError):",
        "        divide(0, 3)",
      ]),
    },
    key: { kind: "number", value: 2 },
    explanation:
      'test_zero passes, and so does test_arithmetic, as ZeroDivisionError is a kind of ArithmeticError. The message says "by zero", not "by 0", so test_message fails; and divide(0, 3) is 0.0, with nothing raised, so test_fine fails with DID NOT RAISE.',
    hints: ["Which calls raise, and with what message?", "Which tests ask for a message?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "pr-excinfo",
    concept: "py.pytest-raises",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pr-match",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_key_name():",
        "    with pytest.raises(KeyError) as excinfo:",
        '        {"a": 1}["b"]',
        '    assert str(excinfo.value) == "b"',
        "",
        "",
        "def test_value_message():",
        "    with pytest.raises(ValueError) as excinfo:",
        '        int("x")',
        '    assert "invalid literal" in str(excinfo.value)',
        "",
        "",
        "def test_type():",
        "    with pytest.raises(KeyError) as excinfo:",
        '        {"a": 1}["b"]',
        "    assert excinfo.type is KeyError",
      ]),
    },
    key: { kind: "number", value: 1 },
    explanation:
      "All three raise what pytest.raises expects. But str of a KeyError is the key in quotes, 'b', not b, so test_key_name's assert fails. int(\"x\")'s message starts invalid literal for int(), and excinfo.type is the class of the error, KeyError.",
    hints: ["What does str(KeyError('b')) give?", "Check each assert after its block."],
    run: { pytest: "failed" },
  }),
  written({
    id: "pr-write-withdraw",
    concept: "py.pytest-raises",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-write",
    prompt:
      '`withdraw(balance, amount)` returns the balance left after taking `amount` out. It refuses an amount of 0 or less with `ValueError("amount must be positive")`, and an amount larger than the balance with `ValueError("not enough money")`. Write at least three tests: one for the plain case, and one for each refusal that checks its message with `match=`. Run tests runs them on the right `withdraw`, where all must pass, and on four wrong ones, each of which one of your tests must fail.',
    question: {
      kind: "code",
      fileName: "test_withdraw.py",
      starterCode: `import pytest


${WITHDRAW}


# Your tests: each a function whose name starts with test_.
`,
      tests: pytestCatches("withdraw", WITHDRAW, [
        {
          why: "takes a negative amount",
          code: `def withdraw(balance, amount):
    if amount > balance:
        raise ValueError("not enough money")
    return balance - amount`,
        },
        {
          why: "lets the balance go below zero",
          code: `def withdraw(balance, amount):
    if amount <= 0:
        raise ValueError("amount must be positive")
    return balance - amount`,
        },
        {
          why: "gives one message for both refusals",
          code: `def withdraw(balance, amount):
    if amount <= 0 or amount > balance:
        raise ValueError("amount must be positive")
    return balance - amount`,
        },
        {
          why: "raises TypeError for a negative amount",
          code: `def withdraw(balance, amount):
    if amount <= 0:
        raise TypeError("amount must be positive")
    if amount > balance:
        raise ValueError("not enough money")
    return balance - amount`,
        },
      ]),
    },
    solution: `import pytest


${WITHDRAW}


def test_takes_out_the_amount():
    assert withdraw(300, 120) == 180


def test_refuses_a_negative_amount():
    with pytest.raises(ValueError, match="must be positive"):
        withdraw(300, -20)


def test_refuses_more_than_the_balance():
    with pytest.raises(ValueError, match="not enough"):
        withdraw(50, 80)
`,
    hints: [
      "Put just the call that should raise inside with pytest.raises(ValueError, match=...).",
      "One wrong withdraw gives the same message for both refusals: only match= tells them apart.",
    ],
  }),
  written({
    id: "pr-write-parse",
    concept: "py.pytest-raises",
    mode: "reasoning",
    difficulty: 1,
    slot: "pr-write",
    prompt:
      '`parse_score(text)` should turn text such as `"73"` or `" 8 "` into a whole-number score from 0 to 100. Text that is not a whole number must raise `ValueError` with a message starting `not a number`, and a number outside 0 to 100 a `ValueError` with a message starting `score out of range`. The tests below already say so; three fail. Change `parse_score`, not the tests, so that every test passes.',
    question: {
      kind: "code",
      fileName: "test_scores.py",
      starterCode: `import pytest


def parse_score(text):
    return int(text)


def test_plain():
    assert parse_score("73") == 73


def test_spaces():
    assert parse_score(" 8 ") == 8


def test_not_a_number():
    with pytest.raises(ValueError, match="not a number"):
        parse_score("seven")


def test_too_high():
    with pytest.raises(ValueError, match="out of range"):
        parse_score("101")


def test_negative():
    with pytest.raises(ValueError, match="out of range"):
        parse_score("-1")
`,
      tests: `import pytest


def test_the_tests_in_the_file_pass():
    outcomes = run_pytest()
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})
    expect_equal(len(outcomes) >= 5, True, "Keep the five tests")


def test_scores_in_range():
    expect_equal([parse_score(t) for t in ["0", "100", " 42"]], [0, 100, 42])


def test_refusals_and_their_messages():
    cases = [("ten", "not a number"), ("4.5", "not a number"), ("150", "score out of range"), ("-7", "score out of range")]
    for text, start in cases:
        try:
            parse_score(text)
        except ValueError as error:
            expect_equal(str(error).startswith(start), True, f"The message for {text!r} is {str(error)!r}")
        else:
            expect_equal("no error", f"ValueError for {text!r}")
`,
    },
    solution: `import pytest


def parse_score(text):
    try:
        score = int(text)
    except ValueError:
        raise ValueError(f"not a number: {text}")
    if score < 0 or score > 100:
        raise ValueError(f"score out of range: {score}")
    return score


def test_plain():
    assert parse_score("73") == 73


def test_spaces():
    assert parse_score(" 8 ") == 8


def test_not_a_number():
    with pytest.raises(ValueError, match="not a number"):
        parse_score("seven")


def test_too_high():
    with pytest.raises(ValueError, match="out of range"):
        parse_score("101")


def test_negative():
    with pytest.raises(ValueError, match="out of range"):
        parse_score("-1")
`,
    hints: [
      "int already raises ValueError for text that is not a number, but its message does not start not a number: catch it and raise your own.",
      "After the number is read, check its range and raise if it is outside 0 to 100.",
    ],
  }),

  // pytest.approx.
  written({
    id: "pr-approx-tolerance",
    concept: "py.pytest-approx",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pr-approx",
    prompt: "How far from 3.5 may a value be and still equal `pytest.approx(3.5)`?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.0000035 },
    wrong: ["0.000001", "0.0035", "0.35"],
    explanation:
      "The default tolerance is a millionth of the expected value: 3.5 × 0.000001 = 0.0000035, which pytest writes as 3.5e-06. It is larger than 1e-12, so the relative tolerance decides.",
    hints: ["The default is a fraction of the expected value. Which fraction?"],
    check: '__import__("pytest").approx(3.5).tolerance',
  }),
  written({
    id: "pr-approx-pass",
    concept: "py.pytest-approx",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pr-tolerance",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_one():",
        "    assert 1.0001 == pytest.approx(1.0)",
        "",
        "",
        "def test_two():",
        "    assert 1.0001 == pytest.approx(1.0, rel=0.001)",
        "",
        "",
        "def test_three():",
        "    assert 0.5 == pytest.approx(0.6, abs=0.1)",
        "",
        "",
        "def test_four():",
        "    assert 1e-9 == pytest.approx(0.0)",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["4", "3", "1"],
    explanation:
      "test_one: 1.0001 is 0.0001 from 1.0, and the default allows only 0.000001, so it fails. test_two allows a thousandth, 0.001, so it passes. test_three allows 0.1, and 0.6 − 0.5 is 0.09999999999999998 in floats, inside 0.1, so it passes; a gap equal to the tolerance would pass too. test_four: a millionth of 0 is 0, so only 1e-12 is allowed, and it fails.",
    hints: ["Work out each tolerance first.", "What is a millionth of 0?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-equal-floats",
    concept: "py.pytest-approx",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pr-approx",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "def test_halves():",
        "    assert 0.5 + 0.25 == 0.75",
        "",
        "",
        "def test_tenths():",
        "    assert 0.1 * 3 == 0.3",
        "",
        "",
        "def test_added():",
        "    assert 0.1 + 0.1 + 0.1 == 0.3",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["0", "3", "1"],
    explanation:
      "Halves and quarters have exact binary forms, so 0.5 + 0.25 is exactly 0.75 and test_halves passes. 0.1 has no exact form, and three of them come to 0.30000000000000004, so the other two fail: == on floats needs pytest.approx.",
    hints: ["Which of these numbers can a float hold exactly?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "pr-approx-list",
    concept: "py.pytest-approx",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pr-tolerance",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_list_equal():",
        "    assert [0.1 + 0.2, 1.5] == [0.3, 1.5]",
        "",
        "",
        "def test_list_approx():",
        "    assert [0.1 + 0.2, 1.5] == pytest.approx([0.3, 1.5])",
        "",
        "",
        "def test_dict_approx():",
        '    assert {"x": 0.1 * 3} == pytest.approx({"x": 0.3})',
        "",
        "",
        "def test_lengths():",
        "    assert [0.3] == pytest.approx([0.3, 0.0])",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "4"],
    explanation:
      "== between lists compares the floats exactly, so test_list_equal fails. approx of a list or a dictionary compares item by item within the tolerance, so the next two pass. Lists of different lengths are never equal, approx or not.",
    hints: ["How does approx compare a list?", "Can lists of different lengths be equal?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-approx-zero",
    concept: "py.pytest-approx",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "pr-tolerance",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def test_rounding_error():",
        "    assert 0.3 - 0.1 - 0.2 == pytest.approx(0.0)",
        "",
        "",
        "def test_small():",
        "    assert 2e-9 == pytest.approx(0.0)",
        "",
        "",
        "def test_small_rel():",
        "    assert 2e-9 == pytest.approx(0.0, rel=0.5)",
        "",
        "",
        "def test_small_abs():",
        "    assert 2e-9 == pytest.approx(0.0, abs=1e-6)",
      ]),
    },
    key: { kind: "number", value: 2 },
    explanation:
      "Expected 0, any rel gives 0 × rel = 0, so only abs counts: 1e-12 by default. 0.3 - 0.1 - 0.2 is about −2.8e-17, within 1e-12 of 0, so test_rounding_error passes; 2e-9 is outside it, with or without rel, so the next two fail; abs=1e-6 lets test_small_abs pass.",
    hints: ["What is any fraction of 0?", "Which tolerance is left when the expected value is 0?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "pr-write-celsius",
    concept: "py.pytest-approx",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-write",
    prompt:
      "`to_celsius(f)` turns degrees Fahrenheit into Celsius: `(f - 32) * 5 / 9`. Water boils at 212 °F, 100 °C, and `to_celsius(100)` is 37.777…, which a test can compare with `pytest.approx(37.78, abs=0.01)`. Write at least three tests, using `pytest.approx` for an answer that is not a whole number. Run tests runs them on the right `to_celsius`, where all must pass, and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_celsius.py",
      starterCode: `import pytest


def to_celsius(f):
    return (f - 32) * 5 / 9


# Your tests: each a function whose name starts with test_.
`,
      tests: pytestCatches(
        "to_celsius",
        `def to_celsius(f):
    return (f - 32) * 5 / 9`,
        [
          {
            why: "rounds to a whole number",
            code: `def to_celsius(f):
    return round((f - 32) * 5 / 9)`,
          },
          {
            why: "multiplies before it subtracts",
            code: `def to_celsius(f):
    return f - 32 * 5 / 9`,
          },
          {
            why: "turns the fraction upside down",
            code: `def to_celsius(f):
    return (f - 32) * 9 / 5`,
          },
        ],
      ),
    },
    solution: `import pytest


def to_celsius(f):
    return (f - 32) * 5 / 9


def test_boiling():
    assert to_celsius(212) == pytest.approx(100)


def test_freezing():
    assert to_celsius(32) == pytest.approx(0, abs=1e-9)


def test_not_whole():
    assert to_celsius(100) == pytest.approx(37.78, abs=0.01)
`,
    hints: [
      "Test a temperature you know, such as boiling or freezing water.",
      "To catch the one that rounds, test an answer that is not a whole number.",
    ],
  }),
  written({
    id: "pr-fix-approx",
    concept: "py.pytest-approx",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pr-write",
    prompt:
      "`mean(xs)` is right, yet two of its tests fail. Press Run and read why. Fix the tests, not the function, so that every test passes, with each expected value left as it is, and so that a mean off by one per cent still fails them.",
    question: {
      kind: "code",
      fileName: "test_mean.py",
      starterCode: `import pytest


def mean(xs):
    return sum(xs) / len(xs)


def test_whole():
    assert mean([2, 4]) == 3


def test_tenths():
    assert mean([0.1, 0.2]) == 0.15


def test_three():
    assert mean([1.1, 2.2, 3.3]) == 2.2
`,
      tests: `import pytest


def floor_mean(xs):
    return sum(xs) // len(xs)


def high_mean(xs):
    return sum(xs) / len(xs) * 1.01


def test_every_test_passes():
    outcomes = run_pytest()
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})
    expect_equal(len(outcomes) >= 3, True, "Keep the three tests")


def test_they_catch_floor_division():
    outcomes = run_pytest(swap={"mean": floor_mean}, show=False)
    expect_equal(outcomes.get("test_tenths"), "failed", "test_tenths passes when mean uses //")


def test_they_catch_a_mean_one_per_cent_high():
    outcomes = run_pytest(swap={"mean": high_mean}, show=False)
    expect_equal(
        [outcomes.get(n) for n in ["test_tenths", "test_three"]],
        ["failed", "failed"],
        "A tolerance that wide lets a mean 1 per cent high pass",
    )
`,
    },
    solution: `import pytest


def mean(xs):
    return sum(xs) / len(xs)


def test_whole():
    assert mean([2, 4]) == 3


def test_tenths():
    assert mean([0.1, 0.2]) == pytest.approx(0.15)


def test_three():
    assert mean([1.1, 2.2, 3.3]) == pytest.approx(2.2)
`,
    hints: [
      "The report shows 0.15000000000000002: the mean is right to within a float.",
      "Compare with pytest.approx, and keep its tolerance small.",
    ],
  }),
];
