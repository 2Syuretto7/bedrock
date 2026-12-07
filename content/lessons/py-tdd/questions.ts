import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Tests first, each served as written. */
export const questions = [
  // Tests first.
  written({
    id: "td-red-word",
    concept: "py.tdd",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "td-cycle",
    prompt:
      "You write a test for the next thing your code should do, run it, and it fails as you expected. Which of the three steps of working tests first is this?",
    question: { kind: "word" },
    key: { kind: "word", expected: "red" },
    wrong: ["green", "refactor", "debug"],
    explanation:
      "Red is writing a new test and seeing it fail. Green is the least code that makes it pass, and refactor is tidying with every test still passing.",
    hints: ["The steps are named after the colour a test runner shows."],
  }),
  written({
    id: "td-stub",
    concept: "py.tdd",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "td-cycle",
    prompt:
      "The tests for `total(prices)` are written first, and `total` is only a stub that returns 0. pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def total(prices):",
        "    return 0",
        "",
        "",
        '@pytest.mark.parametrize("prices, want", [',
        "    ([], 0),",
        "    ([5], 5),",
        "    ([10, 20], 30),",
        "    ([0, 0], 0),",
        "])",
        "def test_total(prices, want):",
        "    assert total(prices) == want",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["0", "4", "1"],
    explanation:
      "The stub gives 0 for everything, so the two cases whose total is 0 pass before any real code is written. Only [5] and [10, 20] are red, and they are the cases that make total do its work.",
    hints: ["Which cases want 0?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "td-next-case",
    concept: "py.tdd",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "td-green",
    prompt:
      "This `ordinal(n)` went green on tests for 1, 2, 3 and 4. These four cases are added next. Which one is red? Give the name pytest gives it.",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        "def ordinal(n):",
        "    last = n % 10",
        "    if last == 1:",
        '        return f"{n}st"',
        "    if last == 2:",
        '        return f"{n}nd"',
        "    if last == 3:",
        '        return f"{n}rd"',
        '    return f"{n}th"',
        "",
        "",
        '@pytest.mark.parametrize("n, want", [',
        '    (21, "21st"),',
        '    (12, "12th"),',
        '    (40, "40th"),',
        '    (103, "103rd"),',
        "])",
        "def test_ordinal(n, want):",
        "    assert ordinal(n) == want",
      ]),
    },
    key: { kind: "word", expected: "test_ordinal[12-12th]" },
    wrong: ["test_ordinal[21-21st]", "test_ordinal[103-103rd]", "test_ordinal[40-40th]"],
    explanation:
      "12 ends in 2, so this ordinal gives 12nd, but 11, 12 and 13 take th. The other three follow the last-digit rule the code already has. So the red test is test_ordinal[12-12th], and it is the one that forces the next piece of code.",
    hints: ["Which numbers break the last-digit rule?"],
    run: { pytest: "failing" },
  }),
  written({
    id: "td-hardcode",
    concept: "py.tdd",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "td-green",
    prompt:
      "With the least code, `square(n)` was made green on two tests, `square(2) == 4` and `square(3) == 9`. These tests are added. pytest runs this file. How many fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def square(n):",
        "    if n == 3:",
        "        return 9",
        "    return 4",
        "",
        "",
        '@pytest.mark.parametrize("n, want", [',
        "    (2, 4),",
        "    (3, 9),",
        "    (5, 25),",
        "    (-2, 4),",
        "    (0, 0),",
        "])",
        "def test_square(n, want):",
        "    assert square(n) == want",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "0"],
    explanation:
      "The code returns 9 for 3 and 4 for anything else. 2 and −2 both want 4, so they pass by luck; 5 wants 25 and 0 wants 0, so 2 fail. Those two are the tests that force n * n.",
    hints: ["What does this square give for each n?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "td-red-reason",
    concept: "py.tdd",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "td-cycle",
    prompt:
      "This test is written before `mean` exists, and run. pytest reports that the test failed. Which error does it name?",
    question: { kind: "word", code: lines(["def test_mean():", "    assert mean([2, 4]) == 3"]) },
    key: { kind: "word", expected: "NameError" },
    explanation:
      "mean is not defined yet, so calling it raises NameError inside the test, which fails it. That is the right red: it fails because the code is missing, not because the test is wrong.",
    hints: ["What does Python raise for a name that was never defined?"],
    run: { pytest: "crash" },
  }),
  written({
    id: "td-refactor",
    concept: "py.tdd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "td-green",
    prompt:
      '`size(n)` was green with two ifs: "large" from 100, "medium" from 10, else "small". It was then refactored into a loop over a list of limits. pytest runs this file. How many tests pass?',
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def size(n):",
        '    for limit, word in [(10, "medium"), (100, "large")]:',
        "        if n >= limit:",
        "            return word",
        '    return "small"',
        "",
        "",
        '@pytest.mark.parametrize("n, want", [',
        '    (250, "large"),',
        '    (40, "medium"),',
        '    (100, "large"),',
        '    (3, "small"),',
        '    (10, "medium"),',
        "])",
        "def test_size(n, want):",
        "    assert size(n) == want",
      ]),
    },
    key: { kind: "number", value: 3 },
    explanation:
      'The loop checks 10 before 100, so any n of 10 or more returns "medium" at once: 250 and 100 fail. 40, 3 and 10 pass, so 3 pass. Running the tests after the refactor is what catches it.',
    hints: ["Trace the loop for 250: which limit does it try first?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "td-write-slug",
    concept: "py.tdd",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "td-green",
    prompt:
      "The tests for `slug(title)` were written first: it turns a title into a web address, in lower case, keeping only letters, digits and spaces, with one hyphen between words. Write `slug` so that all four pass, one at a time if you like. Run tests runs your file with pytest, then tries `slug` on titles the tests do not name.",
    question: {
      kind: "code",
      fileName: "test_slug.py",
      starterCode: `def slug(title):
    pass


def test_lower():
    assert slug("Hello") == "hello"


def test_spaces():
    assert slug("Hello World") == "hello-world"


def test_extra_spaces():
    assert slug("  Big   Ideas ") == "big-ideas"


def test_punctuation():
    assert slug("What's new?") == "whats-new"
`,
      tests: `def test_the_four_tests_pass():
    outcomes = run_pytest()
    for name in ["test_lower", "test_spaces", "test_extra_spaces", "test_punctuation"]:
        expect_equal(outcomes.get(name), "passed", f"{name} is kept, and passes")
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


def test_digits_are_kept():
    expect_equal(slug("Python 3 rocks"), "python-3-rocks")


def test_commas_and_marks_go():
    expect_equal(slug("Ready, set, go!"), "ready-set-go")


def test_one_hyphen_between_words():
    expect_equal(slug("A  B"), "a-b")
`,
    },
    solution: `def slug(title):
    kept = "".join(c for c in title.lower() if c.isalnum() or c == " ")
    return "-".join(kept.split())


def test_lower():
    assert slug("Hello") == "hello"


def test_spaces():
    assert slug("Hello World") == "hello-world"


def test_extra_spaces():
    assert slug("  Big   Ideas ") == "big-ideas"


def test_punctuation():
    assert slug("What's new?") == "whats-new"
`,
    hints: [
      "Make the first test pass with the least code, then the next.",
      "split() with no argument splits on any run of spaces and drops spaces at the ends.",
      "Keep a character if c.isalnum() is True or it is a space.",
    ],
  }),

  // Planted bugs.
  written({
    id: "mu-killed",
    concept: "py.mutants",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "td-mutants",
    prompt:
      "`is_adult(age)` should be `age >= 18`. This is a mutant of it, with `>=` made `>`. pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def is_adult(age):",
        "    return age > 18",
        "",
        "",
        '@pytest.mark.parametrize("age, want", [',
        "    (16, False),",
        "    (18, True),",
        "    (21, True),",
        "    (17, False),",
        "])",
        "def test_is_adult(age, want):",
        "    assert is_adult(age) == want",
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "4"],
    explanation:
      "The mutant differs from the right rule only at 18, where 18 > 18 is False. The table holds 18, so that case fails and the mutant is caught; the other 3 cases pass.",
    hints: ["Where do age > 18 and age >= 18 give different answers?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "mu-survive",
    concept: "py.mutants",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "td-mutants",
    prompt:
      "`in_band(x)` should be `10 <= x <= 20`. This is a mutant of it, with the second `<=` made `<`. pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def in_band(x):",
        "    return 10 <= x < 20",
        "",
        "",
        '@pytest.mark.parametrize("x, want", [',
        "    (5, False),",
        "    (15, True),",
        "    (25, False),",
        "    (10, True),",
        "])",
        "def test_in_band(x, want):",
        "    assert in_band(x) == want",
      ]),
    },
    key: { kind: "number", value: 4 },
    wrong: ["3", "2", "1"],
    explanation:
      "The mutant differs only at 20, and 20 is not in the table, so all 4 pass and the mutant survives. The table tests the lower edge, 10, but not the upper one.",
    hints: ["Where does the mutant differ from the right rule?", "Is that value in the table?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "mu-equivalent",
    concept: "py.mutants",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "td-mutants",
    prompt:
      "Four mutants of `age >= 18`, for whole-number ages: 1 is `age > 18`, 2 is `age > 17`, 3 is `age >= 17`, and 4 is `age != 18`. Which one is equivalent, so that no test can catch it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "3", "4"],
    explanation:
      "For whole numbers, age > 17 holds for exactly the ages 18, 19, 20 and so on, as age >= 18 does, so mutant 2 changes nothing. The others differ at 18, at 17, and almost everywhere.",
    hints: ["For whole numbers, which ages make age > 17 True?"],
    check:
      "[k for k, m in enumerate([lambda a: a > 18, lambda a: a > 17, lambda a: a >= 17, lambda a: a != 18], 1) if all(m(a) == (a >= 18) for a in range(0, 130))][0]",
  }),
  written({
    id: "mu-which-kills",
    concept: "py.mutants",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "td-mutants",
    prompt:
      "`is_teen(age)` should be `13 <= age <= 19`. A mutant makes it `13 <= age < 19`. Which of the ages 12, 13, 19 and 20 would a test need to catch it?",
    question: { kind: "number" },
    key: { kind: "number", value: 19 },
    wrong: ["13", "20", "12"],
    explanation:
      "The mutant and the right rule agree everywhere except at 19, which the mutant leaves out. A test with 19 → True catches it.",
    hints: ["Where do age <= 19 and age < 19 disagree?"],
    check: "[a for a in (12, 13, 19, 20) if (13 <= a < 19) != (13 <= a <= 19)][0]",
  }),
  written({
    id: "mu-score",
    concept: "py.mutants",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "td-write",
    prompt:
      "`free_entry(age, member)` is `age < 5 or member`. Its tests are (3, False) → True, (30, True) → True and (30, False) → False. How many of these mutants survive the tests: `age <= 5 or member`, `age < 5 and member`, `age < 6 or member`, and `member`?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "age < 5 and member gives False for (3, False), and member alone gives False there too: both caught. age <= 5 or member and age < 6 or member agree with the right rule on all three tests, so 2 survive. Both differ only at age 5, which a test with (5, False) → False would catch.",
    hints: ["Work out each mutant on each of the three tests.", "A mutant survives if it gets all three right."],
    check:
      "sum(all(m(a, s) == w for a, s, w in [(3, False, True), (30, True, True), (30, False, False)]) for m in [lambda a, s: a <= 5 or s, lambda a, s: a < 5 and s, lambda a, s: a < 6 or s, lambda a, s: s])",
  }),
  written({
    id: "mu-write-vote",
    concept: "py.mutants",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "td-write",
    prompt:
      "`can_vote(age, citizen)` is `age >= 18 and citizen`. Its two tests catch the mutant that makes `and` into `or`, but three other mutants survive: `age > 18 and citizen`, `age >= 17 and citizen`, and `age >= 18`, which forgets `citizen`. Add tests, keeping the two, until every mutant is caught. Run tests runs your file with pytest on the right `can_vote` and on the three survivors.",
    question: {
      kind: "code",
      fileName: "test_vote.py",
      starterCode: `import pytest


def can_vote(age, citizen):
    return age >= 18 and citizen


@pytest.mark.parametrize("age, citizen, want", [
    (30, True, True),
    (10, True, False),
])
def test_can_vote(age, citizen, want):
    assert can_vote(age, citizen) == want
`,
      tests: pytestCatches(
        "can_vote",
        `def can_vote(age, citizen):
    return age >= 18 and citizen`,
        [
          {
            why: "starts at 19",
            code: `def can_vote(age, citizen):
    return age > 18 and citizen`,
          },
          {
            why: "starts at 17",
            code: `def can_vote(age, citizen):
    return age >= 17 and citizen`,
          },
          {
            why: "forgets citizen",
            code: `def can_vote(age, citizen):
    return age >= 18`,
          },
        ],
        4,
      ),
    },
    solution: `import pytest


def can_vote(age, citizen):
    return age >= 18 and citizen


@pytest.mark.parametrize("age, citizen, want", [
    (30, True, True),
    (10, True, False),
    (18, True, True),
    (17, True, False),
    (30, False, False),
])
def test_can_vote(age, citizen, want):
    assert can_vote(age, citizen) == want
`,
    hints: [
      "For each survivor, find an input where it and the right rule disagree.",
      "Two of them differ only at one age each; the third differs for anyone who is not a citizen.",
    ],
  }),
  written({
    id: "td-write-clamp",
    concept: "py.tdd",
    mode: "reasoning",
    difficulty: 1,
    slot: "td-write",
    prompt:
      "Write `clamp(x, low, high)` tests first. It gives `x` when `x` is from `low` to `high`, `low` when `x` is below that, and `high` when it is above. Write at least three tests, see them fail, then write `clamp` so they pass. Run tests runs your tests on your `clamp`, where all must pass, and on three wrong ones, each of which one of your tests must fail; then it tries your `clamp` on cases of its own.",
    question: {
      kind: "code",
      fileName: "test_clamp.py",
      starterCode: `def clamp(x, low, high):
    pass


# Your tests first, then clamp.
`,
      tests: `import pytest


def wrong_1(x, low, high):
    return min(x, high)


def wrong_2(x, low, high):
    return max(low, x)


def wrong_3(x, low, high):
    return max(low, min(x, high - 1))


def test_at_least_3_tests():
    outcomes = run_pytest()
    expect_equal(len(outcomes) >= 3, True, f"pytest found {len(outcomes)} tests")


def test_your_tests_pass_on_your_clamp():
    outcomes = run_pytest(show=False)
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


def test_they_catch_clamp_that_ignores_low():
    outcomes = run_pytest(swap={"clamp": wrong_1}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when clamp ignores low")


def test_they_catch_clamp_that_ignores_high():
    outcomes = run_pytest(swap={"clamp": wrong_2}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when clamp ignores high")


def test_they_catch_clamp_that_stops_one_short_of_high():
    outcomes = run_pytest(swap={"clamp": wrong_3}, show=False)
    expect_equal(any(o != "passed" for o in outcomes.values()), True, "No test fails when clamp stops one short of high")


def test_your_clamp_on_other_cases():
    expect_equal(clamp(-3, 0, 10), 0)
    expect_equal(clamp(15, 0, 10), 10)
    expect_equal(clamp(7, 0, 10), 7)
    expect_equal(clamp(10, 0, 10), 10)
    expect_equal(clamp(5, 5, 5), 5)
`,
    },
    solution: `def clamp(x, low, high):
    return max(low, min(x, high))


def test_inside():
    assert clamp(4, 1, 9) == 4


def test_below():
    assert clamp(-2, 1, 9) == 1


def test_above():
    assert clamp(12, 1, 9) == 9


def test_on_high():
    assert clamp(9, 1, 9) == 9
`,
    hints: [
      "Write one test for a value inside the range, one below it and one above it, and run them: all red.",
      "Then make them pass: min(x, high) caps x from above, and max(low, ...) from below.",
      "Is high itself allowed? Test the value on each end.",
    ],
  }),
];
