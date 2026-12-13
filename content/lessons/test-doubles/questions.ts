import "server-only";
import { pytestCatches } from "@/content/make";
import { pytestWith } from "@/content/tpd";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const FORMATS = lines([
  "def save_line(name, score):",
  '    return f"{name},{score}"',
  "",
  "",
  "def load_line(line):",
  '    name, score = line.split(";")',
  "    return name, int(score)",
  "",
  "",
  "def test_save_line():",
  '    assert save_line("asha", 7) == "asha,7"',
  "",
  "",
  "def test_load_line():",
  '    assert load_line("ravi;9") == ("ravi", 9)',
  "",
  "",
  "def test_round_trip():",
  '    assert load_line(save_line("meena", 4)) == ("meena", 4)',
]);

const MARKED = lines([
  "import pytest",
  "",
  "",
  "def test_parse():",
  '    assert int("42") == 42',
  "",
  "",
  "@pytest.mark.slow",
  "def test_train_step():",
  "    assert sum([0.5] * 4) == 2",
  "",
  "",
  "@pytest.mark.slow",
  "@pytest.mark.gpu",
  "def test_kernel():",
  "    assert 2 ** 10 == 1024",
  "",
  "",
  "@pytest.mark.network",
  "def test_download():",
  '    assert len("weights") == 7',
  "",
  "",
  "def test_shapes():",
  "    assert (3, 4)[::-1] == (4, 3)",
]);

const LIMITER = lines([
  "class FakeClock:",
  "    def __init__(self):",
  "        self.now = 0.0",
  "",
  "    def __call__(self):",
  "        return self.now",
  "",
  "",
  "class RateLimiter:",
  "    def __init__(self, gap, clock):",
  "        self.gap = gap",
  "        self.clock = clock",
  "        self.last = None",
  "",
  "    def allow(self):",
  "        now = self.clock()",
  "        if self.last is not None and now - self.last < self.gap:",
  "            return False",
  "        self.last = now",
  "        return True",
  "",
  "",
  "clock = FakeClock()",
  "limiter = RateLimiter(2, clock)",
  "allowed = 0",
  "for t in [0, 1, 2, 3, 3.5, 6]:",
  "    clock.now = t",
  "    allowed += limiter.allow()",
]);

const SPY = lines([
  "class Spy:",
  "    def __init__(self, answer):",
  "        self.answer = answer",
  "        self.calls = []",
  "",
  "    def __call__(self, *args):",
  "        self.calls.append(args)",
  "        return self.answer",
  "",
  "",
  "def convert(amounts, rate):",
  "    seen = {}",
  "    total = 0",
  "    for currency, amount in amounts:",
  "        if currency not in seen:",
  "            seen[currency] = rate(currency)",
  "        total += amount * seen[currency]",
  "    return total",
  "",
  "",
  "rate = Spy(80)",
  'total = convert([("usd", 2), ("eur", 1), ("usd", 5), ("gbp", 1), ("eur", 3)], rate)',
]);

/** The questions written for Unit and integration tests, each served as written. */
export const questions = [
  // Test levels.
  written({
    id: "lv-catch-units",
    concept: "test.levels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "dl-levels",
    prompt:
      "`read_sensor()` gives each reading's time in seconds, and `log_reading()` expects the time in milliseconds. Each has unit tests of its own, and they all pass. What is the smallest level of test that can catch the mismatch?",
    question: { kind: "word" },
    key: { kind: "word", expected: "integration", accept: ["integration test", "an integration test"] },
    wrong: ["unit", "end-to-end", "none"],
    explanation:
      "Each unit test checks one function against that function's own idea of the unit, so both pass. Only a test that runs the two together, an integration test, sees seconds go in where milliseconds were expected.",
    hints: ["Does either function's own test know what the other expects?", "Which level puts real parts together?"],
  }),
  written({
    id: "lv-precise",
    concept: "test.levels",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "dl-levels",
    prompt: "When it fails, which level of test points most precisely at the few lines that broke?",
    question: { kind: "word" },
    key: { kind: "word", expected: "unit", accept: ["unit test", "unit tests", "a unit test"] },
    wrong: ["integration", "end-to-end", "all equally"],
    explanation:
      "A unit test runs one function or class alone, so a failure can only come from those few lines. A failing end-to-end test could have been broken anywhere in the program.",
    hints: ["Which level runs the least code?", "The less code a test runs, the fewer places the fault can be."],
  }),
  written({
    id: "lv-env",
    concept: "test.levels",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dl-levels",
    prompt:
      "The program reads `DATA_DIR` from the environment as it starts, and a new deploy forgets to set it. Every unit and integration test passes, because each test passes its folder to the code directly. Which level of test catches the missing variable?",
    question: { kind: "word" },
    key: { kind: "word", expected: "end-to-end", accept: ["end to end", "e2e", "end-to-end test"] },
    wrong: ["unit", "integration", "none"],
    explanation:
      "Reading the environment at start-up is wiring that only runs when the whole program starts as a user starts it. An end-to-end test does that, so it meets the missing variable.",
    hints: [
      "Which tests never run the program's start-up code?",
      "Configuration is caught by running the whole thing.",
    ],
  }),
  written({
    id: "lv-marker-cmd",
    concept: "test.levels",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "dl-levels",
    prompt: "Some tests are marked `@pytest.mark.slow`. Which option to `pytest` runs only the tests that are not?",
    question: { kind: "word" },
    key: { kind: "word", expected: '-m "not slow"', accept: ["-m not slow", "-m 'not slow'"] },
    wrong: ['-k "not slow"', '-m "slow"', "--skip slow"],
    explanation:
      '-m selects tests by their markers, and "not slow" keeps those without the slow marker. -k selects by name, so it would keep a slow test whose name has no "slow" in it.',
    hints: ["One option selects by marker, another by name.", "The expression says which tests to keep."],
  }),
  written({
    id: "lv-count-failing",
    concept: "test.levels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dl-levels",
    prompt: "pytest runs this file. How many of its tests fail?",
    question: { kind: "number", code: FORMATS },
    key: { kind: "number", value: 1 },
    run: { pytest: "failed" },
    explanation:
      'Each unit test checks one function against that function\'s own idea of the format, so both pass. Only the round trip puts them together: save_line writes "meena,4", load_line splits it on a semicolon into one piece, and unpacking one piece into two names raises ValueError. One test fails, the integration test.',
    hints: ["Run each unit test in your head first.", "What does load_line do with the text save_line writes?"],
  }),
  written({
    id: "lv-deselected",
    concept: "test.levels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 55,
    slot: "dl-levels",
    prompt: 'This file is run with `pytest -m "slow and not gpu or network"`. How many of its tests run?',
    question: { kind: "number", code: MARKED },
    key: { kind: "number", value: 2 },
    run: { value: pytestWith(MARKED, ["-m", "slow and not gpu or network"], "selected") },
    explanation:
      "and binds tighter than or, so a test runs when it is slow but not gpu, or when it is network. test_train_step is slow and not gpu, test_download is network, and test_kernel is slow but also gpu: 2 run.",
    hints: ["Which binds tighter, and or or?", "Check each test's markers against the expression in turn."],
  }),
  written({
    id: "lv-round-trip",
    concept: "test.levels",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-levels",
    prompt:
      "`save_scores(path, scores)` writes a dictionary of names and whole-number scores to a file, one `name,score` line each, and `load_scores(path)` reads such a file back. Write at least three integration tests that save into a real file under `tmp_path` and load it back. Run tests runs your file with pytest on the right `load_scores` and on three wrong ones, each of which one of your tests must fail.",
    question: {
      kind: "code",
      fileName: "test_scores.py",
      starterCode: `def save_scores(path, scores):
    with open(path, "w") as out:
        for name, score in scores.items():
            out.write(f"{name},{score}\\n")


def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f:
            name, score = line.strip().split(",")
            scores[name] = int(score)
    return scores


# Your tests: each saves into tmp_path, then loads.
`,
      tests: pytestCatches(
        "load_scores",
        `def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f:
            name, score = line.strip().split(",")
            scores[name] = int(score)
    return scores`,
        [
          {
            why: "splits on a semicolon",
            code: `def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f:
            name, score = line.strip().split(";")
            scores[name] = int(score)
    return scores`,
          },
          {
            why: "keeps scores as text",
            code: `def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f:
            name, score = line.strip().split(",")
            scores[name] = score
    return scores`,
          },
          {
            why: "drops the last line",
            code: `def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f.readlines()[:-1]:
            name, score = line.strip().split(",")
            scores[name] = int(score)
    return scores`,
          },
        ],
      ),
    },
    solution: `def save_scores(path, scores):
    with open(path, "w") as out:
        for name, score in scores.items():
            out.write(f"{name},{score}\\n")


def load_scores(path):
    scores = {}
    with open(path) as f:
        for line in f:
            name, score = line.strip().split(",")
            scores[name] = int(score)
    return scores


def test_round_trip(tmp_path):
    scores = {"asha": 7, "ravi": 12}
    save_scores(tmp_path / "s.txt", scores)
    assert load_scores(tmp_path / "s.txt") == scores


def test_one_name(tmp_path):
    save_scores(tmp_path / "one.txt", {"meena": 3})
    assert load_scores(tmp_path / "one.txt") == {"meena": 3}


def test_nothing(tmp_path):
    save_scores(tmp_path / "none.txt", {})
    assert load_scores(tmp_path / "none.txt") == {}
`,
    hints: [
      'Each test asks for tmp_path and builds a file name inside it, such as tmp_path / "s.txt".',
      "Save a dictionary, load it back, and compare the two whole: a round trip.",
      "A test with only one name cannot tell a dropped last line from no line at all.",
    ],
  }),
  written({
    id: "lv-select",
    concept: "test.levels",
    mode: "reasoning",
    difficulty: 1,
    slot: "dl-levels",
    prompt: [
      "`pytest -m` takes an expression of marker names joined by `and`, `or` and `not`, with brackets, and runs the tests whose markers make it true; a name a test does not carry counts as false.",
      "Write `selected(markers, expression)`, where `markers` is the set of a test's marker names, which returns whether `pytest -m expression` would run it.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "markers.py",
      starterCode: "def selected(markers, expression):\n    return True\n",
      tests: `def test_one_name():
    expect_equal(selected({"slow"}, "slow"), True)
    expect_equal(selected(set(), "slow"), False)


def test_not():
    expect_equal(selected({"slow"}, "not slow"), False)
    expect_equal(selected({"gpu"}, "not slow"), True)


def test_and_or():
    expect_equal(selected({"slow", "gpu"}, "slow and not gpu"), False)
    expect_equal(selected({"gpu"}, "slow or gpu"), True)
    expect_equal(selected({"network"}, "slow and not gpu or network"), True)


def test_brackets():
    expect_equal(selected({"network"}, "(slow or gpu) and not network"), False)
    expect_equal(selected({"slow"}, "(slow or gpu) and not network"), True)
`,
    },
    solution: `def selected(markers, expression):
    names = {}
    for word in expression.replace("(", " ").replace(")", " ").split():
        if word not in ("and", "or", "not"):
            names[word] = word in markers
    return bool(eval(expression, {"__builtins__": {}}, names))
`,
    hints: [
      "Python's own and, or and not, with their precedence, are what pytest uses.",
      "Give every name in the expression the value True or False, then let Python work the expression out.",
      "eval(text, globals, names) works out text with the names in a dictionary.",
    ],
  }),

  // Fakes and stubs.
  written({
    id: "db-kind-fake",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-doubles",
    prompt:
      "In a test, a class with `get` and `put` keeps its rows in a dictionary and stands in for the database: what is put can be got back. What kind of test double is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "fake", accept: ["a fake"] },
    wrong: ["stub", "dummy", "spy"],
    explanation:
      "A fake is a simpler version that really works: rows put in can be read back, as from the real database, only from a dictionary in memory.",
    hints: ["Does it really store and return what is given?", "A stub only ever gives canned answers."],
  }),
  written({
    id: "db-kind-stub",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-doubles",
    prompt:
      "A test passes `lambda currency: 83.0` as the exchange-rate lookup, whatever currency is asked for. What kind of test double is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "stub", accept: ["a stub"] },
    wrong: ["fake", "spy", "dummy"],
    explanation:
      "A stub returns a canned answer and does nothing else: no real lookup, no record of the call. A fake would work out a rate, and a spy would remember the calls.",
    hints: ["Does it work anything out?", "Does it remember being called?"],
  }),
  written({
    id: "db-kind-dummy",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dl-doubles",
    prompt:
      "`Report(title, logger)` needs a logger, but the method under test never uses it, so the test passes `None`. What kind of test double is that `None`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "dummy", accept: ["a dummy"] },
    wrong: ["stub", "fake", "spy"],
    explanation: "A dummy fills a parameter and is never used. Nothing is asked of it, so even None will do.",
    hints: ["Is the logger ever called?", "The simplest double of all only fills a place."],
  }),
  written({
    id: "db-kind-spy",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dl-doubles",
    prompt:
      "A test passes a `send` function that appends each message it is given to a list, so that afterwards the test can check which messages were sent. What kind of test double is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "spy", accept: ["a spy"] },
    wrong: ["stub", "dummy", "fake"],
    explanation:
      "A spy records how it was called, for the test to read afterwards. Here the list of messages is the record.",
    hints: ["What does the list let the test do later?", "This double keeps a record of its calls."],
  }),
  written({
    id: "db-contract",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "dl-doubles",
    prompt:
      "One set of tests is written once and run against both the in-memory fake store and the real database, so that the fake cannot drift from the real thing. What are these tests called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "contract tests", accept: ["contract test", "contract", "a contract test"] },
    wrong: ["unit tests", "end-to-end tests", "mock tests"],
    explanation:
      "Contract tests state what any implementation must do. Run on the fake and on the real store, they show the two keep the same contract.",
    hints: ["The tests say what any store must promise.", "The fake and the real one must honour the same agreement."],
  }),
  written({
    id: "db-limiter-count",
    concept: "test.doubles",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "dl-doubles",
    prompt: "What number does `allowed` hold after this runs?",
    question: { kind: "number", code: LIMITER },
    key: { kind: "number", value: 3 },
    run: { value: "allowed" },
    wrong: ["4", "2", "6"],
    explanation:
      "A call is refused when less than 2 seconds have passed since the last allowed one. 0 is allowed; 1 is too soon; 2 is exactly 2 after 0, allowed; 3 and 3.5 are too soon after 2; 6 is allowed: 3 in all. A refused call does not move last.",
    hints: ["Track last, the time of the last allowed call.", "Is exactly 2 seconds too soon?"],
  }),
  written({
    id: "db-spy-calls",
    concept: "test.doubles",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "dl-doubles",
    prompt: "How many items does `rate.calls` hold after this runs?",
    question: { kind: "number", code: SPY },
    key: { kind: "number", value: 3 },
    run: { value: "len(rate.calls)" },
    explanation:
      "convert asks for each currency's rate once and keeps it in seen. The amounts use usd, eur and gbp, so the spy records 3 calls, one for each, whatever the five amounts are.",
    hints: ["When does convert call rate?", "How many different currencies are there?"],
  }),
  written({
    id: "db-retry",
    concept: "test.doubles",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-doubles",
    prompt: [
      "Write `retry(call, attempts, sleep=time.sleep)`. It calls `call()` and returns what it returns. When the call raises `ConnectionError`, it waits by calling `sleep(seconds)`, 1 second before the second try, 2 before the third, 4 before the fourth, doubling each time, then tries again. After `attempts` failed tries it raises the last error again, with no wait after the last try.",
      "The tests pass a fake `sleep` that records what it is asked to wait, so they finish at once.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "retry.py",
      starterCode: "import time\n\n\ndef retry(call, attempts, sleep=time.sleep):\n    return call()\n",
      tests: `class Flaky:
    def __init__(self, failures):
        self.failures = failures
        self.calls = 0

    def __call__(self):
        self.calls += 1
        if self.calls <= self.failures:
            raise ConnectionError(f"try {self.calls}")
        return "done"


def test_first_try():
    waits = []
    expect_equal(retry(Flaky(0), 3, waits.append), "done")
    expect_equal(waits, [])


def test_waits_double():
    waits = []
    flaky = Flaky(3)
    expect_equal(retry(flaky, 5, waits.append), "done")
    expect_equal(waits, [1, 2, 4])
    expect_equal(flaky.calls, 4)


def test_gives_up():
    waits = []
    flaky = Flaky(9)
    with expect_raises(ConnectionError):
        retry(flaky, 3, waits.append)
    expect_equal(waits, [1, 2])
    expect_equal(flaky.calls, 3)


def test_other_errors_pass_through():
    def broken():
        raise ValueError("bad")

    waits = []
    with expect_raises(ValueError):
        retry(broken, 3, waits.append)
    expect_equal(waits, [])
`,
    },
    solution: `import time


def retry(call, attempts, sleep=time.sleep):
    wait = 1
    for attempt in range(1, attempts + 1):
        try:
            return call()
        except ConnectionError:
            if attempt == attempts:
                raise
            sleep(wait)
            wait *= 2
`,
    hints: [
      "Loop over the attempts, with the call inside try.",
      "On the last attempt, raise the error again instead of waiting.",
      "Keep the wait in a variable and double it after each sleep.",
    ],
  }),
  written({
    id: "db-fake-store",
    concept: "test.doubles",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-doubles",
    prompt:
      "The tests below are the contract every key-value store in the project keeps. Write `FakeStore`, a fake that keeps it in memory: `put(key, value)`, `get(key)`, which raises `KeyError` for a missing key, `delete(key)`, which does nothing for a missing key, and `keys()`, which returns the keys in the order they were first put. Putting a key again changes its value but not its place.",
    question: {
      kind: "code",
      fileName: "store.py",
      starterCode:
        "class FakeStore:\n    def __init__(self):\n        pass\n\n    def put(self, key, value):\n        pass\n\n    def get(self, key):\n        return None\n\n    def delete(self, key):\n        pass\n\n    def keys(self):\n        return []\n",
      tests: `def test_put_then_get():
    s = FakeStore()
    s.put("a", 1)
    expect_equal(s.get("a"), 1)


def test_missing_key():
    s = FakeStore()
    with expect_raises(KeyError):
        s.get("nope")


def test_overwrite_keeps_place():
    s = FakeStore()
    s.put("x", 1)
    s.put("y", 2)
    s.put("x", 3)
    expect_equal(s.get("x"), 3)
    expect_equal(s.keys(), ["x", "y"])


def test_delete():
    s = FakeStore()
    s.put("x", 1)
    s.delete("x")
    s.delete("never")
    expect_equal(s.keys(), [])
    with expect_raises(KeyError):
        s.get("x")


def test_stores_are_separate():
    a, b = FakeStore(), FakeStore()
    a.put("k", 1)
    expect_equal(b.keys(), [])
`,
    },
    solution: `class FakeStore:
    def __init__(self):
        self.rows = {}

    def put(self, key, value):
        self.rows[key] = value

    def get(self, key):
        return self.rows[key]

    def delete(self, key):
        self.rows.pop(key, None)

    def keys(self):
        return list(self.rows)
`,
    hints: [
      "A dictionary already keeps keys in the order they were first put.",
      "Give each store its own dictionary in __init__.",
      "dict.pop takes a default, so a missing key need not raise.",
    ],
  }),

  // Mocks and patching.
  written({
    id: "mk-assert-once",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "dl-mocks",
    prompt:
      "Which method of a Mock fails unless the mock was called exactly once, and with exactly the arguments given?",
    question: { kind: "word" },
    key: { kind: "word", expected: "assert_called_once_with" },
    wrong: ["assert_called_with", "assert_any_call", "assert_called_once"],
    explanation:
      "assert_called_once_with checks both: one call, and those arguments. assert_called_with checks only the last call's arguments, assert_any_call any one call's, and assert_called_once only the count.",
    hints: ["It checks the count and the arguments.", "Its name says once and with."],
  }),
  written({
    id: "mk-side-effect",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-mocks",
    prompt: "Which attribute of a Mock, set to `TimeoutError()`, makes every call to it raise that error?",
    question: { kind: "word" },
    key: { kind: "word", expected: "side_effect" },
    wrong: ["return_value", "spec", "call_args"],
    explanation:
      "side_effect set to an error makes each call raise it; set to a list, each call returns or raises the next item; set to a function, each call runs it. return_value only says what a call returns.",
    hints: ["return_value says what a call returns.", "This attribute can also be a list or a function."],
  }),
  written({
    id: "mk-spec",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "dl-patch",
    prompt:
      'A test calls `client.sned("hi")` by mistake on a `mock.Mock()`, and passes. Which argument to `Mock` makes it refuse any attribute the real `Client` class lacks?',
    question: { kind: "word" },
    key: { kind: "word", expected: "spec", accept: ["spec=", "spec=Client"] },
    wrong: ["return_value", "side_effect", "name"],
    explanation:
      "mock.Mock(spec=Client) allows only the attributes Client has, so client.sned raises AttributeError. create_autospec goes further and checks each call's arguments against the real signatures.",
    hints: ["The mock needs to know what the real class looks like.", "It is given the class itself."],
  }),
  written({
    id: "mk-setenv",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-patch",
    prompt:
      "Which method of pytest's `monkeypatch` fixture sets an environment variable for one test, and undoes it afterwards?",
    question: { kind: "word" },
    key: { kind: "word", expected: "setenv", accept: ["monkeypatch.setenv"] },
    wrong: ["setattr", "setitem", "putenv"],
    explanation:
      "monkeypatch.setenv(name, value) sets it and delenv(name) removes it, each put back when the test ends. setattr swaps an attribute of an object or module.",
    hints: ["The environment is not an attribute of anything.", "Its pair is delenv."],
  }),
  written({
    id: "mk-count",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dl-mocks",
    prompt: "What number does `log.call_count` hold after this runs?",
    question: {
      kind: "number",
      code: lines([
        "from unittest import mock",
        "",
        "log = mock.Mock()",
        'for level in ["info", "warn", "info", "error"]:',
        '    if level != "info":',
        "        log(level)",
        "log.flush()",
        "log.flush()",
      ]),
    },
    key: { kind: "number", value: 2 },
    run: { value: "log.call_count" },
    wrong: ["4", "3", "6"],
    explanation:
      "log is called directly twice, for warn and error. log.flush is a separate Mock, a child of log, and its two calls are counted on log.flush.call_count, not on log's.",
    hints: ["Which calls are calls of log itself?", "log.flush is another Mock."],
  }),
  written({
    id: "mk-undo",
    concept: "test.mocks",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dl-patch",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import math",
        "from unittest import mock",
        "",
        'with mock.patch.object(math, "pi", 3):',
        "    inside = math.pi * 2",
        "print(inside, round(math.pi, 2))",
      ]),
    },
    key: { kind: "output", expected: "6 3.14" },
    wrong: ["6 3", "6.28 3.14", "6.283185307179586 3.14"],
    explanation:
      "patch.object swaps math.pi for 3 inside the with block, so inside is 6, and puts the real value back when the block ends, so math.pi rounds to 3.14 again.",
    hints: ["What is math.pi inside the block?", "What does patch do when the block ends?"],
  }),
  written({
    id: "mk-where-typed",
    concept: "test.mocks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "dl-patch",
    prompt:
      "`invoices.py` begins `from mailer import send_mail` and its function `close_month()` calls `send_mail(...)`. Type the exact string a test should pass to `mock.patch` so that `close_month()` sends no real mail.",
    question: { kind: "word" },
    key: { kind: "word", expected: "invoices.send_mail" },
    explanation:
      "from mailer import send_mail copies the name into invoices, and close_month looks send_mail up there when it runs. Patching mailer.send_mail would leave that copy pointing at the real function.",
    hints: ["Which module does close_month look send_mail up in?", "The string is module, a dot, then the name."],
  }),
  written({
    id: "mk-spy-class",
    concept: "test.mocks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-mocks",
    prompt: [
      "Write a small Mock of your own. `Recorder(effects)` is called like a function and records each call's positional and keyword arguments in `calls`, as a list of `(args, kwargs)` pairs, with `args` a tuple and `kwargs` a dictionary.",
      "`effects` is a list used one item a call, as `side_effect` uses a list: an item that is an exception, an instance of `BaseException`, is raised, and any other item is returned. A call after the list runs out raises `StopIteration`. `call_count` is how many calls there have been, and `assert_called_with(*args, **kwargs)` raises `AssertionError` unless the last call had exactly those arguments.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "recorder.py",
      starterCode:
        "class Recorder:\n    def __init__(self, effects):\n        self.calls = []\n\n    def __call__(self, *args, **kwargs):\n        return None\n",
      tests: `def test_returns_in_turn():
    r = Recorder([1, "two"])
    expect_equal(r(), 1)
    expect_equal(r(5, k=2), "two")
    expect_equal(r.calls, [((), {}), ((5,), {"k": 2})])
    expect_equal(r.call_count, 2)


def test_raises_errors():
    r = Recorder([TimeoutError("slow"), 3])
    with expect_raises(TimeoutError):
        r("a")
    expect_equal(r("b"), 3)
    expect_equal(r.call_count, 2)


def test_runs_out():
    r = Recorder([])
    with expect_raises(StopIteration):
        r()


def test_assert_called_with():
    r = Recorder([0, 0])
    r(1)
    r(2, x=3)
    r.assert_called_with(2, x=3)
    with expect_raises(AssertionError):
        r.assert_called_with(1)
`,
    },
    solution: `class Recorder:
    def __init__(self, effects):
        self.effects = iter(effects)
        self.calls = []

    @property
    def call_count(self):
        return len(self.calls)

    def __call__(self, *args, **kwargs):
        self.calls.append((args, kwargs))
        effect = next(self.effects)
        if isinstance(effect, BaseException):
            raise effect
        return effect

    def assert_called_with(self, *args, **kwargs):
        if not self.calls or self.calls[-1] != (args, kwargs):
            raise AssertionError(f"last call was {self.calls[-1:]}")
`,
    hints: [
      "Keep an iterator over effects, and take the next item at each call.",
      "Record the call before taking the item, so a call that raises is still counted.",
      "call_count can be a property worked out from the list of calls.",
    ],
  }),
  written({
    id: "mk-remind-tests",
    concept: "test.mocks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dl-patch",
    prompt:
      '`remind(accounts, send)` sends one message, `"pay " + name`, through `send` for each account whose balance is below zero, in order. Write at least three tests that pass a `mock.Mock()` as `send` and check how it was called. Run tests runs your file with pytest on the right `remind` and on three wrong ones, each of which one of your tests must fail.',
    question: {
      kind: "code",
      fileName: "test_remind.py",
      starterCode: `from unittest import mock


def remind(accounts, send):
    for name, balance in accounts:
        if balance < 0:
            send("pay " + name)


# Your tests: each passes a mock.Mock() as send.
`,
      tests: pytestCatches(
        "remind",
        `def remind(accounts, send):
    for name, balance in accounts:
        if balance < 0:
            send("pay " + name)`,
        [
          {
            why: "reminds an account at zero",
            code: `def remind(accounts, send):
    for name, balance in accounts:
        if balance <= 0:
            send("pay " + name)`,
          },
          {
            why: "reminds every account",
            code: `def remind(accounts, send):
    for name, balance in accounts:
        send("pay " + name)`,
          },
          {
            why: "sends only the first reminder",
            code: `def remind(accounts, send):
    for name, balance in accounts:
        if balance < 0:
            send("pay " + name)
            return`,
          },
        ],
      ),
    },
    solution: `from unittest import mock


def remind(accounts, send):
    for name, balance in accounts:
        if balance < 0:
            send("pay " + name)


def test_one_in_debt():
    send = mock.Mock()
    remind([("asha", -5), ("ravi", 10)], send)
    send.assert_called_once_with("pay asha")


def test_zero_is_not_debt():
    send = mock.Mock()
    remind([("meena", 0)], send)
    send.assert_not_called()


def test_two_in_order():
    send = mock.Mock()
    remind([("a", -1), ("b", 3), ("c", -2)], send)
    assert send.call_args_list == [mock.call("pay a"), mock.call("pay c")]
`,
    hints: [
      "Make a fresh mock.Mock() in each test and pass it as send.",
      "assert_not_called, assert_called_once_with and call_args_list say how it was called.",
      "Put an account at exactly zero, and two accounts in debt.",
    ],
  }),
];
