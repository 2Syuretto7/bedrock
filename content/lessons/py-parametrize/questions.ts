import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for One test, many cases, each served as written. */
export const questions = [
  // parametrize.
  written({
    id: "pp-count",
    concept: "py.parametrize",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pp-table",
    prompt: "How many tests does pytest collect from this file?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        '@pytest.mark.parametrize("word, want", [',
        '    ("cat", 3),',
        '    ("", 0),',
        '    ("hello", 5),',
        '    ("a b", 3),',
        "])",
        "def test_length(word, want):",
        "    assert len(word) == want",
        "",
        "",
        "def test_upper():",
        '    assert "ok".upper() == "OK"',
      ]),
    },
    key: { kind: "number", value: 5 },
    wrong: ["2", "4", "8"],
    explanation:
      "test_length runs once for each of its four cases, and each is a test of its own; test_upper is one more. That makes 5.",
    hints: ["How many cases does the list hold?", "Each case is a test of its own."],
    run: { pytest: "collected" },
  }),
  written({
    id: "pp-stack",
    concept: "py.parametrize",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-table",
    prompt: "How many tests does pytest collect from this file?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        '@pytest.mark.parametrize("a", [1, 2, 3])',
        '@pytest.mark.parametrize("b", [10, 20])',
        "def test_add(a, b):",
        "    assert a + b > a",
      ]),
    },
    key: { kind: "number", value: 6 },
    wrong: ["5", "3", "2"],
    explanation:
      "Two parametrize lines multiply: each of the 3 values of a runs with each of the 2 values of b, so 3 × 2 = 6 tests.",
    hints: ["Does each value of a run with every value of b?"],
    run: { pytest: "collected" },
  }),
  written({
    id: "pp-single",
    concept: "py.parametrize",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pp-table",
    prompt: "pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        '@pytest.mark.parametrize("n", [3, 8, 11, 0, 6])',
        "def test_even(n):",
        "    assert n % 2 == 0",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "5"],
    explanation:
      "With one name, each case is a plain value, and each runs as a test. 3 and 11 leave a remainder of 1, so those two fail; 8, 0 and 6 pass.",
    hints: ["Which of the values are even?", "Is 0 even?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "pp-failing-name",
    concept: "py.parametrize",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-names",
    prompt: "pytest runs this file and one test fails. What name does pytest give it?",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        "def shout(word):",
        '    return word.capitalize() + "!"',
        "",
        "",
        '@pytest.mark.parametrize("word, want", [',
        '    ("a", "A!"),',
        '    ("go", "GO!"),',
        '    ("I", "I!"),',
        "])",
        "def test_shout(word, want):",
        "    assert shout(word) == want",
      ]),
    },
    key: { kind: "word", expected: "test_shout[go-GO!]" },
    wrong: ["test_shout[a-A!]", "test_shout[I-I!]", "test_shout[go]"],
    explanation:
      'capitalize makes only the first letter a capital, so shout("go") gives "Go!", not "GO!". pytest names the case after the test and both its values, joined by a hyphen: test_shout[go-GO!].',
    hints: ["What does capitalize do to the rest of a word?", "A case's name holds all of its values."],
    run: { pytest: "failing" },
  }),
  written({
    id: "pp-list-name",
    concept: "py.parametrize",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pp-names",
    prompt: "pytest runs this file and one test fails. What name does pytest give it?",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        '@pytest.mark.parametrize("marks, want", [',
        "    ([4, 6], 5),",
        "    ([10], 10),",
        "    ([1, 2], 1.5),",
        "])",
        "def test_mean(marks, want):",
        "    assert sum(marks) // len(marks) == want",
      ]),
    },
    key: { kind: "word", expected: "test_mean[marks2-1.5]" },
    wrong: ["test_mean[[1, 2]-1.5]", "test_mean[marks3-1.5]", "test_mean[2-1.5]"],
    explanation:
      "// rounds 3 / 2 down to 1, so the third case fails. pytest does not write a list into a name: it writes the parameter's name and the case's position, counted from 0, so the list is marks2, and the number 1.5 is written as it is.",
    hints: ["Which case does // get wrong?", "How does pytest name a list in a case?"],
    run: { pytest: "failing" },
  }),
  written({
    id: "pp-ids",
    concept: "py.parametrize",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pp-names",
    prompt: "pytest runs this file and one test fails. Type the name pytest gives it.",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        '@pytest.mark.parametrize("text, want", [',
        '    ("", 0),',
        '    ("one", 1),',
        '    ("one two", 2),',
        '], ids=["empty", "single", "pair"])',
        "def test_count_words(text, want):",
        '    assert len(text.split(" ")) == want',
      ]),
    },
    key: { kind: "word", expected: "test_count_words[empty]" },
    explanation:
      'Splitting the empty text on a space gives [""], a list of one empty word, so its length is 1, not 0, and the first case fails. ids= names the cases, so pytest calls it test_count_words[empty].',
    hints: ['What does "".split(" ") give?', "What does ids= do to the names?"],
    run: { pytest: "failing" },
  }),
  written({
    id: "pp-rewrite",
    concept: "py.parametrize",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-names",
    prompt:
      "These four tests of `vowels(word)`, which counts the vowels in a word, capitals included, are one test written four times. Replace them with a single test parametrized over at least four cases. Run tests runs your file with pytest on the right `vowels` and on three wrong ones, each of which one of your cases must fail.",
    question: {
      kind: "code",
      fileName: "test_vowels.py",
      starterCode: `import pytest


def vowels(word):
    return sum(1 for letter in word.lower() if letter in "aeiou")


def test_apple():
    assert vowels("apple") == 2


def test_sky():
    assert vowels("sky") == 0


def test_capitals():
    assert vowels("AEIOU") == 5


def test_empty():
    assert vowels("") == 0
`,
      tests: pytestCatches(
        "vowels",
        `def vowels(word):
    return sum(1 for letter in word.lower() if letter in "aeiou")`,
        [
          {
            why: "ignores capitals",
            code: `def vowels(word):
    return sum(1 for letter in word if letter in "aeiou")`,
          },
          {
            why: "counts y",
            code: `def vowels(word):
    return sum(1 for letter in word.lower() if letter in "aeiouy")`,
          },
          {
            why: "skips the first letter",
            code: `def vowels(word):
    return sum(1 for letter in word[1:].lower() if letter in "aeiou")`,
          },
        ],
        4,
        { parametrized: true },
      ),
    },
    solution: `import pytest


def vowels(word):
    return sum(1 for letter in word.lower() if letter in "aeiou")


@pytest.mark.parametrize("word, want", [
    ("banana", 3),
    ("rhythm", 0),
    ("EAT", 2),
    ("", 0),
])
def test_vowels(word, want):
    assert vowels(word) == want
`,
    hints: [
      "Write one test with two parameters, the word and the count it should give.",
      'Put the four cases in a list of tuples, as ("apple", 2), under @pytest.mark.parametrize.',
    ],
  }),

  // Choosing cases.
  written({
    id: "tc-boundary-age",
    concept: "py.test-cases",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pp-boundary",
    prompt:
      "`ticket(age)` should be free for children under 5 and cost 60 from 5 up, but it is written with `if age <= 5:`. Which of the ages 3, 4, 5 and 6 would catch the bug in a test?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "6", "3"],
    explanation:
      "The two versions differ only where age <= 5 and age < 5 disagree, which is at 5 itself: 5 should cost 60, but this version lets it in free. 3, 4 and 6 get the right price either way.",
    hints: ["For which age do age <= 5 and age < 5 give different answers?"],
    check: "[a for a in (3, 4, 5, 6) if (a <= 5) != (a < 5)][0]",
  }),
  written({
    id: "tc-failed-teen",
    concept: "py.test-cases",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pp-boundary",
    prompt:
      "`is_teen(age)` should be True for ages 13 to 19, both included. pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def is_teen(age):",
        "    return 13 < age < 19",
        "",
        "",
        '@pytest.mark.parametrize("age, want", [',
        "    (12, False),",
        "    (13, True),",
        "    (16, True),",
        "    (19, True),",
        "    (20, False),",
        "])",
        "def test_is_teen(age, want):",
        "    assert is_teen(age) == want",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["1", "0", "3"],
    explanation:
      "13 < age < 19 leaves out both ends, so 13 and 19 give False where they should give True: 2 cases fail. 12, 16 and 20 are right either way, which is why the cases on the boundaries matter.",
    hints: ["Is 13 < 13 True?", "Which cases sit on a boundary?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "tc-kinds",
    concept: "py.test-cases",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pp-boundary",
    prompt:
      '`fizz(n)` gives "Fizz" for a multiple of 3, "Buzz" for a multiple of 5, "FizzBuzz" for a multiple of both, and otherwise `n` as text. How few cases can hold one of each kind of input?',
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "2", "15"],
    explanation:
      "fizz treats the inputs in four ways: multiples of 3 only, of 5 only, of both, and of neither. One case of each, such as 9, 10, 15 and 7, makes 4.",
    hints: ["In how many different ways does fizz treat its input?"],
    check: "len({('Fizz' if n % 3 == 0 else '') + ('Buzz' if n % 5 == 0 else '') or 'number' for n in range(1, 100)})",
  }),
  written({
    id: "tc-copied",
    concept: "py.test-cases",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pp-write",
    prompt:
      "`tax(price)` should give 18 per cent of a price. Its cases were written by running `tax` and copying what it gave. pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "def tax(price):",
        "    return price * 18 / 10",
        "",
        "",
        '@pytest.mark.parametrize("price, want", [',
        "    (100, 180.0),",
        "    (50, 90.0),",
        "    (0, 0.0),",
        "])",
        "def test_tax(price, want):",
        "    assert tax(price) == want",
      ]),
    },
    key: { kind: "number", value: 3 },
    wrong: ["0", "1", "2"],
    explanation:
      "All 3 pass, though tax is wrong: 18 per cent of 100 is 18, not 180. The expected values were copied from the function, so they hold its bug. Work each expected value out from what the function should do.",
    hints: ["Where did the expected values come from?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "tc-survivors",
    concept: "py.test-cases",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pp-write",
    prompt:
      "`postage(grams)` should charge 30 up to 100 grams and 50 above. Its test table holds 50 → 30, 100 → 30 and 250 → 50. The charge of 30 could be written with any of these conditions: `grams < 100`, `grams <= 150`, `grams <= 101` and `grams <= 250`. How many of those wrong versions pass every case in the table?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "grams < 100 charges 50 for 100, so the case 100 → 30 catches it, and grams <= 250 charges 30 for 250, so 250 → 50 catches it. grams <= 150 and grams <= 101 give the right charge for 50, 100 and 250, so 2 pass: the table needs a case just above 100, such as 101.",
    hints: ["Work out each version's charge for 50, 100 and 250.", "Which versions get all three right?"],
    check:
      "sum(all((30 if c(g) else 50) == w for g, w in [(50, 30), (100, 30), (250, 50)]) for c in [lambda g: g < 100, lambda g: g <= 150, lambda g: g <= 101, lambda g: g <= 250])",
  }),
  written({
    id: "tc-fewest",
    concept: "py.test-cases",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pp-boundary",
    prompt:
      "`fine(kmh)` gives 0 up to 50 km/h, 1000 from 51 to 80, and 2000 above 80, for whole speeds from 0 up. A table should hold the speed on each side of each boundary, and the edge 0. How many cases is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "The boundaries are between 50 and 51 and between 80 and 81, so the sides are 50, 51, 80 and 81, and the edge adds 0: 5 cases.",
    hints: ["Where does the fine change?", "Each change has a speed on each side."],
    check: "len({0, 50, 51, 80, 81})",
  }),
  written({
    id: "tc-write-fare",
    concept: "py.test-cases",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pp-write",
    prompt:
      "`fare(age)` should be 50 for children under 12, 40 for people 60 or over, and 100 for everyone else. Write one test parametrized over at least four cases, chosen so that a wrong boundary cannot pass it. Run tests runs your file with pytest on the right `fare` and on three wrong ones, each of which one of your cases must fail.",
    question: {
      kind: "code",
      fileName: "test_fare.py",
      starterCode: `import pytest


def fare(age):
    if age < 12:
        return 50
    if age >= 60:
        return 40
    return 100


@pytest.mark.parametrize("age, want", [
    (30, 100),
])
def test_fare(age, want):
    assert fare(age) == want
`,
      tests: pytestCatches(
        "fare",
        `def fare(age):
    if age < 12:
        return 50
    if age >= 60:
        return 40
    return 100`,
        [
          {
            why: "counts 12 as a child",
            code: `def fare(age):
    if age <= 12:
        return 50
    if age >= 60:
        return 40
    return 100`,
          },
          {
            why: "starts the lower fare at 61",
            code: `def fare(age):
    if age < 12:
        return 50
    if age > 60:
        return 40
    return 100`,
          },
          {
            why: "charges children 40",
            code: `def fare(age):
    if age < 12:
        return 40
    if age >= 60:
        return 40
    return 100`,
          },
        ],
        4,
        { parametrized: true },
      ),
    },
    solution: `import pytest


def fare(age):
    if age < 12:
        return 50
    if age >= 60:
        return 40
    return 100


@pytest.mark.parametrize("age, want", [
    (11, 50),
    (12, 100),
    (59, 100),
    (60, 40),
])
def test_fare(age, want):
    assert fare(age) == want
`,
    hints: [
      "Where does the fare change? Those are the boundaries.",
      "Take the age on each side of each boundary, with the fare it should give.",
    ],
  }),
  written({
    id: "tc-write-percent",
    concept: "py.test-cases",
    mode: "reasoning",
    difficulty: 1,
    slot: "pp-write",
    prompt:
      "`percent(part, whole)` gives `part` as a whole-number percentage of `whole`, rounded to the nearest whole number, and raises `ValueError` unless `whole` is more than 0 and `part` is from 0 up to `whole`. Write at least four tests, chosen from the ordinary cases, the boundaries and the edges, so that each wrong version fails one. Run tests runs your file with pytest on the right `percent` and on three wrong ones.",
    question: {
      kind: "code",
      fileName: "test_percent.py",
      starterCode: `import pytest


def percent(part, whole):
    if whole <= 0 or part < 0 or part > whole:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return round(100 * part / whole)


# Your tests: the ordinary cases, the boundaries and the edges.
`,
      tests: pytestCatches(
        "percent",
        `def percent(part, whole):
    if whole <= 0 or part < 0 or part > whole:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return round(100 * part / whole)`,
        [
          {
            why: "divides by a whole of 0",
            code: `def percent(part, whole):
    if part < 0 or part > whole:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return round(100 * part / whole)`,
          },
          {
            why: "rounds down",
            code: `def percent(part, whole):
    if whole <= 0 or part < 0 or part > whole:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return int(100 * part / whole)`,
          },
          {
            why: "lets the part pass the whole",
            code: `def percent(part, whole):
    if whole <= 0 or part < 0:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return round(100 * part / whole)`,
          },
        ],
        4,
      ),
    },
    solution: `import pytest


def percent(part, whole):
    if whole <= 0 or part < 0 or part > whole:
        raise ValueError("need 0 <= part <= whole and whole > 0")
    return round(100 * part / whole)


@pytest.mark.parametrize("part, whole, want", [
    (1, 4, 25),
    (2, 3, 67),
    (0, 5, 0),
    (5, 5, 100),
])
def test_percent(part, whole, want):
    assert percent(part, whole) == want


@pytest.mark.parametrize("part, whole", [(0, 0), (6, 5), (-1, 5)])
def test_refused(part, whole):
    with pytest.raises(ValueError):
        percent(part, whole)
`,
    hints: [
      "Which inputs must be refused? Test each with pytest.raises.",
      "A whole of 0 with a part of 0 passes the check on part: what happens then?",
      "Pick a case whose percentage ends above .5, such as 2 of 3 (66.7 rounds to 67), and avoid exact halves, which round() sends to the even number.",
    ],
  }),
];
