import "server-only";
import { pytestCatches } from "@/content/make";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const STACK_TESTS = [
  "def test_push(stack):",
  "    stack.append(3)",
  "    assert stack == [1, 2, 3]",
  "",
  "",
  "def test_pop(stack):",
  "    assert stack.pop() == 2",
  "    assert stack == [1]",
  "",
  "",
  "def test_size(stack):",
  "    assert len(stack) == 2",
];

/** The questions written for What a test starts with, each served as written. */
export const questions = [
  // Fixtures.
  written({
    id: "fx-fresh-count",
    concept: "py.fixtures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "fx-fresh",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "@pytest.fixture",
        "def stack():",
        "    return [1, 2]",
        "",
        "",
        ...STACK_TESTS,
      ]),
    },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "0"],
    explanation:
      "pytest calls the fixture again for each test, so every test starts with a fresh [1, 2]. test_push adds 3 to its own list, test_pop takes 2 from its own, and test_size still sees two items: all 3 pass.",
    hints: ["Does each test get its own list, or share one?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "fx-shared-count",
    concept: "py.fixtures",
    mode: "fluency",
    difficulty: 0,
    seconds: 60,
    slot: "fx-fresh",
    prompt:
      "The same tests, with the list made once at the top of the file. pytest runs this file. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "stack = [1, 2]",
        "",
        "",
        ...STACK_TESTS.map((line) => (line.startsWith("def ") ? line.replace("(stack)", "()") : line)),
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "3"],
    explanation:
      "There is one list for the file. test_push makes it [1, 2, 3] and passes. test_pop then pops 3, not 2, and fails at its first assert, leaving [1, 2]. So test_size sees two items and passes: 1 test fails.",
    hints: ["Track the one list from test to test.", "What does pop return after test_push has run?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "fx-not-found",
    concept: "py.fixtures",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fx-errors",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "@pytest.fixture",
        "def names():",
        '    return ["ada", "alan"]',
        "",
        "",
        "def test_first(names):",
        '    assert names[0] == "ada"',
        "",
        "",
        "def test_count(name):",
        "    assert len(name) == 2",
        "",
        "",
        "def test_last(names):",
        '    assert names[-1] == "alan"',
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      "test_count names name, and there is no fixture of that name, so pytest cannot start it: it is reported as an error, not run. The other 2 pass.",
    hints: ["Look closely at each test's parameter.", "What does pytest do with a parameter that names no fixture?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "fx-progress-error",
    concept: "py.fixtures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "fx-errors",
    prompt: "What progress line does pytest -q print for this file, without the percentage?",
    question: {
      kind: "word",
      code: lines([
        "import pytest",
        "",
        "",
        "@pytest.fixture",
        "def config():",
        '    return {"size": 3}',
        "",
        "",
        "@pytest.fixture",
        "def size(config):",
        '    return config["width"]',
        "",
        "",
        "def test_config(config):",
        '    assert config["size"] == 3',
        "",
        "",
        "def test_size(size):",
        "    assert size == 3",
        "",
        "",
        "def test_double(config):",
        '    assert config["size"] * 2 == 5',
      ]),
    },
    key: { kind: "word", expected: ".EF" },
    wrong: [".FF", ".FE", "..F"],
    explanation:
      'test_config passes. The fixture size looks up "width", which config does not have, so it raises KeyError and test_size never starts: an E, not an F. test_double runs and its assert fails: an F.',
    hints: ["Which fixture raises an error?", "Which letter does pytest print for a test that could not start?"],
    run: { pytest: "progress" },
  }),
  written({
    id: "fx-teardown",
    concept: "py.fixtures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "fx-errors",
    prompt: "pytest runs this file, in the order it is written. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "log = []",
        "",
        "",
        "@pytest.fixture",
        "def door():",
        '    log.append("open")',
        '    yield "door"',
        '    log.append("close")',
        "",
        "",
        "def test_one(door):",
        '    log.append("one")',
        "",
        "",
        "def test_two(door):",
        '    log.append("two")',
        "",
        "",
        "def test_log():",
        '    assert log == ["open", "one", "close", "open", "two", "close"]',
      ]),
    },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "0"],
    explanation:
      "The fixture runs for each test that names it: open before the test, close as soon as that test is over. So test_one adds open, one, close, and test_two adds open, two, close, before test_log runs. All 3 pass.",
    hints: ["When does the code after yield run?", "Is it once for each test, or once at the end?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "fx-chain",
    concept: "py.fixtures",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "fx-errors",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "@pytest.fixture",
        "def base():",
        "    return [0]",
        "",
        "",
        "@pytest.fixture",
        "def grown(base):",
        "    base.append(1)",
        "    return base",
        "",
        "",
        "def test_grown(grown):",
        "    assert grown == [0, 1]",
        "",
        "",
        "def test_both(base, grown):",
        "    assert base == [0]",
        "",
        "",
        "def test_alias(grown, base):",
        "    assert base is grown",
      ]),
    },
    key: { kind: "number", value: 2 },
    explanation:
      "Within one test, each fixture is made once. In test_both, grown is given the same list as base and appends to it, so base is [0, 1] and the test fails. In test_alias they are one list, so base is grown holds. test_grown passes: 2 pass.",
    hints: ["Within one test, how many times is base made?", "Is the list grown returns the same object as base?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "fx-errors-count",
    concept: "py.fixtures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "fx-errors",
    prompt: "pytest runs this file. How many errors does it report?",
    question: {
      kind: "number",
      code: lines([
        "import pytest",
        "",
        "",
        "@pytest.fixture",
        "def data():",
        '    return {"a": 1}',
        "",
        "",
        "@pytest.fixture",
        "def value(data):",
        '    return data["b"]',
        "",
        "",
        "def test_data(data):",
        '    assert data["a"] == 2',
        "",
        "",
        "def test_value(value):",
        "    assert value == 1",
        "",
        "",
        "def test_twice(value, data):",
        '    assert value + data["a"] == 2',
        "",
        "",
        "def test_missing(datas):",
        "    assert datas",
      ]),
    },
    key: { kind: "number", value: 3 },
    explanation:
      "value raises KeyError, so test_value and test_twice, which both need it, cannot start: 2 errors. test_missing names datas, which is no fixture: a third error. test_data runs and fails, which is a failure, not an error. So 3 errors.",
    hints: ["Which tests need the fixture that raises?", "Is a wrong assert an error or a failure?"],
    run: { pytest: "errors" },
  }),
  written({
    id: "fx-write-inbox",
    concept: "py.fixtures",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fx-fresh",
    prompt:
      "These tests share one list, so in this order two of them fail. Make `inbox` a fixture, a function marked `@pytest.fixture`, that gives each test an empty list of its own, and have each of the three tests ask for it, without changing what they check. Run tests runs your file with pytest.",
    question: {
      kind: "code",
      fileName: "test_inbox.py",
      starterCode: `import pytest

inbox = []


def test_receive():
    inbox.append("hello")
    assert inbox == ["hello"]


def test_receive_two():
    inbox.extend(["hi", "bye"])
    assert len(inbox) == 2


def test_empty():
    assert len(inbox) == 0
`,
      tests: `import inspect


def test_every_test_passes():
    outcomes = run_pytest()
    expect_equal({n: o for n, o in outcomes.items() if o != "passed"}, {})


def test_still_the_same_three_tests():
    outcomes = run_pytest(show=False)
    expect_equal(sorted(outcomes), ["test_empty", "test_receive", "test_receive_two"])


def test_each_test_asks_for_inbox():
    for name in ["test_receive", "test_receive_two", "test_empty"]:
        expect_equal("inbox" in inspect.signature(globals()[name]).parameters, True, f"{name} names inbox")


def test_they_still_check_the_inbox():
    for name, needle in [("test_receive", '"hello"'), ("test_receive_two", "== 2"), ("test_empty", "== 0")]:
        source = inspect.getsource(globals()[name]).replace(" ", "")
        expect_equal(needle.replace(" ", "") in source, True, f"{name} still checks {needle}")
`,
    },
    solution: `import pytest


@pytest.fixture
def inbox():
    return []


def test_receive(inbox):
    inbox.append("hello")
    assert inbox == ["hello"]


def test_receive_two(inbox):
    inbox.extend(["hi", "bye"])
    assert len(inbox) == 2


def test_empty(inbox):
    assert len(inbox) == 0
`,
    hints: [
      "Replace the list at the top with a function marked @pytest.fixture that returns a new empty list.",
      "A test asks for a fixture by naming it as a parameter.",
    ],
  }),

  // tmp_path and capsys.
  written({
    id: "bf-tmp-fresh",
    concept: "py.builtin-fixtures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "fx-tmp",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "def add_line(path, text):",
        '    with open(path, "a") as f:',
        '        f.write(text + "\\n")',
        "",
        "",
        "def read(path):",
        "    with open(path) as f:",
        "        return f.read()",
        "",
        "",
        "def test_one(tmp_path):",
        '    add_line(tmp_path / "notes.txt", "one")',
        '    assert read(tmp_path / "notes.txt") == "one\\n"',
        "",
        "",
        "def test_two(tmp_path):",
        '    add_line(tmp_path / "notes.txt", "two")',
        '    assert read(tmp_path / "notes.txt") == "two\\n"',
        "",
        "",
        "def test_both(tmp_path):",
        '    add_line(tmp_path / "notes.txt", "one")',
        '    add_line(tmp_path / "notes.txt", "two")',
        '    assert read(tmp_path / "notes.txt") == "one\\ntwo\\n"',
      ]),
    },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "0"],
    explanation:
      "Each test gets an empty folder of its own, so each notes.txt starts empty, though add_line appends. test_one and test_two each find only their own line, and test_both finds its two: all 3 pass.",
    hints: ["Do the tests share a folder?", "What is in notes.txt when each test begins?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "bf-shared-file",
    concept: "py.builtin-fixtures",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "fx-tmp",
    prompt: "pytest runs this file in an empty folder. How many tests fail?",
    question: {
      kind: "number",
      code: lines([
        "def add_score(path, score):",
        '    with open(path, "a") as f:',
        '        f.write(f"{score}\\n")',
        "",
        "",
        "def count_scores(path):",
        "    with open(path) as f:",
        "        return len(f.readlines())",
        "",
        "",
        "def test_first():",
        '    add_score("scores.txt", 7)',
        '    assert count_scores("scores.txt") == 1',
        "",
        "",
        "def test_second():",
        '    add_score("scores.txt", 9)',
        '    assert count_scores("scores.txt") == 1',
        "",
        "",
        "def test_fresh(tmp_path):",
        '    add_score(tmp_path / "scores.txt", 5)',
        '    assert count_scores(tmp_path / "scores.txt") == 1',
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["0", "2", "3"],
    explanation:
      "test_first and test_second write to the same scores.txt in the folder pytest runs in, so test_second finds two scores and fails. test_fresh writes in its own empty folder and passes. 1 fails, and a second run would fail test_first too.",
    hints: ["Which tests write to the same file?", "Where does tmp_path put its file?"],
    run: { pytest: "failed" },
  }),
  written({
    id: "bf-show",
    concept: "py.builtin-fixtures",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "fx-capsys",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "def show(items):",
        "    for item in items:",
        '        print(item, end=" ")',
        "    print()",
        "",
        "",
        "def test_two(capsys):",
        '    show(["a", "b"])',
        '    assert capsys.readouterr().out == "a b\\n"',
        "",
        "",
        "def test_none(capsys):",
        "    show([])",
        '    assert capsys.readouterr().out == ""',
        "",
        "",
        "def test_one(capsys):",
        '    show(["x"])',
        '    assert capsys.readouterr().out == "x \\n"',
      ]),
    },
    key: { kind: "number", value: 1 },
    wrong: ["3", "2", "0"],
    explanation:
      'Every item is printed with a space after it, and the last print() adds a newline. So show(["a", "b"]) prints "a b \\n", with a space before the newline, and show([]) still prints "\\n". Only test_one expects exactly what is printed: 1 passes.',
    hints: ["What does each call of `print` print, end included?", "What does show print for an empty list?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "bf-readouterr",
    concept: "py.builtin-fixtures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "fx-capsys",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "def test_first(capsys):",
        '    print("ready")',
        '    print("go")',
        '    assert capsys.readouterr().out == "ready\\ngo\\n"',
        "",
        "",
        "def test_second(capsys):",
        '    print("ready")',
        "    capsys.readouterr()",
        '    print("go")',
        '    assert capsys.readouterr().out == "go\\n"',
        "",
        "",
        "def test_third(capsys):",
        '    print("ready")',
        "    first = capsys.readouterr().out",
        "    assert capsys.readouterr().out == first",
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      'readouterr gives what was printed since the last read, and empties it. test_first reads both lines and test_second only "go\\n", so both pass. In test_third the second read is empty, not "ready\\n", so it fails: 2 pass.',
    hints: ["What does reading do to what capsys has caught?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "bf-print-return",
    concept: "py.builtin-fixtures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "fx-capsys",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "def total(prices):",
        "    print(sum(prices))",
        "",
        "",
        "def test_total():",
        "    assert total([10, 20]) == 30",
        "",
        "",
        "def test_total_printed(capsys):",
        "    total([10, 20])",
        '    assert capsys.readouterr().out == "30\\n"',
        "",
        "",
        "def test_nothing_yet(capsys):",
        '    assert capsys.readouterr().out == ""',
      ]),
    },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    explanation:
      'total prints the sum and returns None, so test_total compares None with 30 and fails. capsys catches the printed "30\\n", so test_total_printed passes, and nothing has been printed in test_nothing_yet, so it passes too: 2.',
    hints: ["What does total return?", "What has been printed when test_nothing_yet reads?"],
    run: { pytest: "passed" },
  }),
  written({
    id: "bf-table",
    concept: "py.builtin-fixtures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "fx-capsys",
    prompt: "pytest runs this file. How many tests pass?",
    question: {
      kind: "number",
      code: lines([
        "def table(rows):",
        "    for name, score in rows:",
        '        print(name, score, sep=": ")',
        "",
        "",
        "def test_lines(capsys):",
        '    table([("ada", 9), ("alan", 7)])',
        "    out = capsys.readouterr().out",
        '    assert out.count("\\n") == 2',
        '    assert out == "ada: 9\\nalan: 7\\n"',
        "",
        "",
        "def test_empty(capsys):",
        "    table([])",
        '    assert capsys.readouterr().out == "\\n"',
        "",
        "",
        "def test_again(capsys):",
        '    table([("x", 1)])',
        '    table([("y", 2)])',
        '    assert capsys.readouterr().out.split("\\n") == ["x: 1", "y: 2"]',
      ]),
    },
    key: { kind: "number", value: 1 },
    explanation:
      'test_lines passes: two lines, each ending in a newline. table([]) prints nothing at all, so test_empty fails. In test_again the out is "x: 1\\ny: 2\\n", and splitting on the newlines leaves an empty string after the last one, so it fails too: 1 passes.',
    hints: ["What does table print for no rows?", 'What does "a\\nb\\n".split("\\n") give?'],
    run: { pytest: "passed" },
  }),
  written({
    id: "bf-write-count-lines",
    concept: "py.builtin-fixtures",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fx-write",
    prompt:
      "`count_lines(path)` gives how many lines of a text file have something on them besides spaces, including a last line that has no newline. Write at least three tests, each writing a small file into `tmp_path` and checking what `count_lines` gives for it. Run tests runs your file with pytest on the right `count_lines` and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_count_lines.py",
      starterCode: `def count_lines(path):
    with open(path) as f:
        return sum(1 for line in f if line.strip())


# Your tests: each asks for tmp_path and writes a file into it.
`,
      tests: pytestCatches(
        "count_lines",
        `def count_lines(path):
    with open(path) as f:
        return sum(1 for line in f if line.strip())`,
        [
          {
            why: "counts blank lines",
            code: `def count_lines(path):
    with open(path) as f:
        return len(f.readlines())`,
          },
          {
            why: "misses a last line with no newline",
            code: `def count_lines(path):
    with open(path) as f:
        return sum(1 for line in f if line.strip() and line.endswith("\\n"))`,
          },
          {
            why: "counts lines of spaces",
            code: `def count_lines(path):
    with open(path) as f:
        return sum(1 for line in f if line != "\\n")`,
          },
        ],
      ),
    },
    solution: `def count_lines(path):
    with open(path) as f:
        return sum(1 for line in f if line.strip())


def write(path, text):
    with open(path, "w") as out:
        out.write(text)


def test_blank_line(tmp_path):
    write(tmp_path / "a.txt", "one\\n\\ntwo\\n")
    assert count_lines(tmp_path / "a.txt") == 2


def test_no_final_newline(tmp_path):
    write(tmp_path / "b.txt", "one\\ntwo")
    assert count_lines(tmp_path / "b.txt") == 2


def test_spaces_only(tmp_path):
    write(tmp_path / "c.txt", "one\\n   \\n")
    assert count_lines(tmp_path / "c.txt") == 1
`,
    hints: [
      "Each wrong version gets one kind of file wrong: which kinds does the description name?",
      "Which kinds of line should not be counted, and which must be?",
    ],
  }),
  written({
    id: "bf-write-receipt",
    concept: "py.builtin-fixtures",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fx-write",
    prompt:
      "`receipt(items)` takes a list of (name, price) pairs. It prints a line `name: price` for each item, in order, and then a line `total: ` followed by the sum of the prices, even when there are no items. Write at least three tests that use `capsys` to check what it prints. Run tests runs your file with pytest on the right `receipt` and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_receipt.py",
      starterCode: `def receipt(items):
    for name, price in items:
        print(f"{name}: {price}")
    print(f"total: {sum(price for name, price in items)}")


# Your tests: each asks for capsys.
`,
      tests: pytestCatches(
        "receipt",
        `def receipt(items):
    for name, price in items:
        print(f"{name}: {price}")
    print(f"total: {sum(price for name, price in items)}")`,
        [
          {
            why: "leaves out the total",
            code: `def receipt(items):
    for name, price in items:
        print(f"{name}: {price}")`,
          },
          {
            why: "prints the total first",
            code: `def receipt(items):
    print(f"total: {sum(price for name, price in items)}")
    for name, price in items:
        print(f"{name}: {price}")`,
          },
          {
            why: "prints nothing for no items",
            code: `def receipt(items):
    if not items:
        return
    for name, price in items:
        print(f"{name}: {price}")
    print(f"total: {sum(price for name, price in items)}")`,
          },
        ],
      ),
    },
    solution: `def receipt(items):
    for name, price in items:
        print(f"{name}: {price}")
    print(f"total: {sum(price for name, price in items)}")


def test_two_items(capsys):
    receipt([("tea", 20), ("cake", 45)])
    assert capsys.readouterr().out == "tea: 20\\ncake: 45\\ntotal: 65\\n"


def test_no_items(capsys):
    receipt([])
    assert capsys.readouterr().out == "total: 0\\n"


def test_one_item(capsys):
    receipt([("pen", 10)])
    assert capsys.readouterr().out == "pen: 10\\ntotal: 10\\n"
`,
    hints: [
      "Call receipt in a test, then compare capsys.readouterr().out with every line it should print, each ending in \\n.",
      "Each wrong version gets one thing wrong: what if there are two items, or none?",
    ],
  }),
];
