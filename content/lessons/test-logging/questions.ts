import "server-only";
import { freshRun, pytestWith } from "@/content/tpd";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const LAZY = lines([
  "import io",
  "import logging",
  "",
  "",
  "class Shape:",
  "    calls = 0",
  "",
  "    def __str__(self):",
  "        Shape.calls += 1",
  '        return "(3, 4)"',
  "",
  "",
  'log = logging.getLogger("demo")',
  "log.setLevel(logging.INFO)",
  "log.addHandler(logging.StreamHandler(io.StringIO()))",
  "s = Shape()",
  'log.debug("shape %s", s)',
  'log.debug(f"shape {s}")',
  'log.info("shape %s", s)',
]);

const PRINTED = lines([
  "import logging",
  "",
  "handler = logging.StreamHandler()",
  "handler.setLevel(logging.INFO)",
  'log = logging.getLogger("eval")',
  "log.setLevel(logging.DEBUG)",
  "log.addHandler(handler)",
  'metrics = logging.getLogger("eval.metrics")',
  "metrics.setLevel(logging.WARNING)",
  "",
  'log.debug("loading checkpoint")',
  'log.info("evaluating 5 tasks")',
  'metrics.info("task 1: 0.81")',
  'metrics.warning("task 2: 3 answers unparsable")',
  'log.warning("task 4 timed out")',
  'metrics.debug("task 5: 0.64")',
]);

const FIRST = lines([
  "import logging",
  "",
  "handler = logging.StreamHandler()",
  'handler.setFormatter(logging.Formatter("%(levelname)s:%(name)s"))',
  'app = logging.getLogger("app")',
  "app.setLevel(logging.ERROR)",
  "app.addHandler(handler)",
  'db = logging.getLogger("app.db")',
  "db.setLevel(logging.DEBUG)",
  "",
  'app.warning("disk 91% full")',
  'db.debug("query took 3 ms")',
  'app.error("request failed")',
]);

const DUPLICATES = lines([
  "import logging",
  "",
  "",
  "def get_logger():",
  '    log = logging.getLogger("worker")',
  "    log.setLevel(logging.INFO)",
  "    log.addHandler(logging.StreamHandler())",
  "    return log",
  "",
  "",
  "for job in range(3):",
  "    log = get_logger()",
  '    log.info("job %d started", job)',
]);

const ALONE = lines([
  "_registry = {}",
  "",
  "",
  "def test_register():",
  '    _registry["resnet"] = "vision"',
  '    assert _registry["resnet"] == "vision"',
  "",
  "",
  "def test_name_length():",
  '    assert len("transformer") == 11',
  "",
  "",
  "def test_lookup():",
  '    assert _registry.get("resnet") == "vision"',
]);

const failsAlone = (code: string, names: string[]) =>
  `[n for n, f in [${names.map((n) => `(${JSON.stringify(n)}, ${pytestWith(code, ["-k", n], "failing")})`).join(", ")}] if f][0]`;

/** The questions written for Logging and flaky tests, each served as written. */
export const questions = [
  // Logging.
  written({
    id: "lg-default-level",
    concept: "test.logging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lg-logging",
    prompt: "With nothing configured, what is the lowest level of message the root logger lets through?",
    question: { kind: "word" },
    key: { kind: "word", expected: "WARNING", accept: ["logging.WARNING", "30"] },
    wrong: ["INFO", "DEBUG", "ERROR"],
    explanation: "The root starts at WARNING, so log.info and log.debug print nothing until logging is configured.",
    hints: ["Normal progress messages are not shown by default.", "It is the level for the unexpected."],
  }),
  written({
    id: "lg-getlogger",
    concept: "test.logging",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lg-logging",
    prompt: "Which call gives a module a logger of its own, named after the module?",
    question: { kind: "word" },
    key: { kind: "word", expected: "logging.getLogger(__name__)", accept: ["getLogger(__name__)"] },
    wrong: ["logging.getLogger()", "logging.basicConfig()", "logging.Logger(__name__)"],
    explanation:
      "getLogger(__name__) returns the logger named after the module, the same one each time, in the tree by its dotted name. getLogger() with no name gives the root.",
    hints: ["It gets a logger.", "__name__ is the module's own name."],
  }),
  written({
    id: "lg-exception",
    concept: "test.logging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lg-logging",
    prompt: "Inside an `except` block, which logger method logs a message at ERROR together with the traceback?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "exception",
      accept: ["log.exception", "logger.exception", "exception()", "log.exception()"],
    },
    wrong: ["error", "critical", "warning"],
    explanation:
      "log.exception(msg) logs at ERROR and adds the traceback of the exception being handled. log.error adds it only with exc_info=True.",
    hints: ["It is named after what it is called inside.", "Not error, which leaves the traceback out."],
  }),
  written({
    id: "lg-info-number",
    concept: "test.logging",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "lg-logging",
    prompt: "What number does the logging module give the level INFO?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["10", "30", "2"],
    check: "__import__('logging').INFO",
    explanation: "DEBUG is 10, INFO 20, WARNING 30, ERROR 40 and CRITICAL 50.",
    hints: ["The levels go up in tens.", "DEBUG is 10."],
  }),
  written({
    id: "lg-basicconfig",
    concept: "test.logging",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "lg-logging",
    prompt:
      "Which function sets up the root logger with a level, a handler and a format in one call, doing nothing if it already has a handler?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "logging.basicConfig()",
      accept: ["basicConfig", "basicConfig()", "logging.basicConfig"],
    },
    wrong: ["logging.getLogger()", "logging.captureWarnings()", "logging.setLoggerClass()"],
    explanation:
      "basicConfig(level=..., format=...) configures the root once; force=True replaces handlers already there.",
    hints: ["It does the basic configuration.", "It is called once, at the start of a program."],
  }),
  written({
    id: "lg-caplog",
    concept: "test.logging",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lg-logging",
    prompt: "Which pytest fixture captures the log records made during a test, so the test can check them?",
    question: { kind: "word" },
    key: { kind: "word", expected: "caplog" },
    wrong: ["capsys", "monkeypatch", "tmp_path"],
    explanation:
      "caplog captures records: caplog.records, caplog.messages and caplog.text. capsys captures what is printed.",
    hints: ["Capture, log.", "capsys is for printed output."],
  }),
  written({
    id: "lg-nullhandler",
    concept: "test.logging",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "lg-logging",
    prompt:
      "A library should leave logging to the application. Which handler does it add to its top logger, so that it prints nothing unless the application sets logging up?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "NullHandler",
      accept: ["logging.NullHandler", "logging.NullHandler()", "NullHandler()"],
    },
    wrong: ["StreamHandler", "FileHandler", "QueueHandler"],
    explanation:
      "NullHandler does nothing, so the library's messages are printed only if the application configures a handler for them.",
    hints: ["It handles messages by doing nothing.", "Its name means nothing at all."],
  }),
  written({
    id: "lg-lazy",
    concept: "test.logging",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "lg-logging",
    prompt: "How many times is `Shape.__str__` called?",
    question: { kind: "number", code: LAZY },
    key: { kind: "number", value: 2 },
    wrong: ["3", "1", "0"],
    run: { value: `int(${freshRun(`${LAZY}print(Shape.calls)\n`, "stdout")})` },
    explanation:
      "The f-string is formatted before debug is even called, kept or not: 1. The first debug is dropped before its arguments are formatted, and the info is kept and formatted by the handler: 2.",
    hints: ["When is an f-string formatted?", "A message passed with %s is formatted only if it is kept."],
  }),
  written({
    id: "lg-printed",
    concept: "test.logging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "lg-logging",
    prompt: "How many lines does this program write?",
    question: { kind: "number", code: PRINTED },
    key: { kind: "number", value: 3 },
    run: { value: `len(${freshRun(PRINTED)}.splitlines())` },
    explanation:
      "log.debug passes eval's DEBUG level but not the handler's INFO. metrics is at WARNING, so its info and debug are dropped. Printed: evaluating 5 tasks, task 2, and task 4.",
    hints: ["Check each message against its own logger's level first.", "Then against the handler's level."],
  }),
  written({
    id: "lg-first",
    concept: "test.logging",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "lg-logging",
    prompt: "What is the first line this program writes?",
    question: { kind: "word", code: FIRST },
    key: { kind: "word", expected: "DEBUG:app.db" },
    run: { value: `${freshRun(FIRST)}.splitlines()[0]` },
    explanation:
      "app is at ERROR, so its warning is dropped. db is at DEBUG, so its debug message is kept and goes up to app's handler, which has no level of its own; app's level is never checked for it.",
    hints: [
      "Which logger is each message logged on?",
      "A message from a child is checked against the child's level and the handler's, not the parent's.",
    ],
  }),
  written({
    id: "lg-duplicates",
    concept: "test.logging",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lg-logging",
    prompt: "How many lines does this program write?",
    question: { kind: "number", code: DUPLICATES },
    key: { kind: "number", value: 6 },
    run: { value: `len(${freshRun(DUPLICATES)}.splitlines())` },
    explanation:
      "getLogger returns the same logger each time, and each call adds another handler. Job 0 is written once, job 1 twice, job 2 three times: 6 lines.",
    hints: ["Does getLogger make a new logger each time?", "How many handlers does it have by job 2?"],
  }),
  written({
    id: "lg-json",
    concept: "test.logging",
    mode: "reasoning",
    difficulty: 1,
    slot: "lg-logging",
    prompt:
      "Write `JsonFormatter`, a `logging.Formatter` whose `format(record)` returns one JSON object: `level`, the level's name; `logger`, the logger's name; `message`, the message with its arguments filled in; every item of `fields` when the message was logged with `extra={\"fields\": {...}}`; and, if the record carries an exception, `error`, the name of its class.",
    question: {
      kind: "code",
      fileName: "json_log.py",
      starterCode:
        "import json\nimport logging\n\n\nclass JsonFormatter(logging.Formatter):\n    def format(self, record):\n        return json.dumps({})\n",
      tests: `import io as _io
import json as _json
import logging as _logging


def make(name):
    stream = _io.StringIO()
    handler = _logging.StreamHandler(stream)
    handler.setFormatter(JsonFormatter())
    log = _logging.getLogger(name)
    log.handlers = [handler]
    log.setLevel(_logging.DEBUG)
    log.propagate = False
    return log, stream


def lines_of(stream):
    return [_json.loads(line) for line in stream.getvalue().splitlines()]


def test_one_object_a_line():
    log, stream = make("json.one")
    log.info("loaded %d rows", 3)
    log.warning("slow")
    expect_equal(
        lines_of(stream),
        [
            {"level": "INFO", "logger": "json.one", "message": "loaded 3 rows"},
            {"level": "WARNING", "logger": "json.one", "message": "slow"},
        ],
    )


def test_fields():
    log, stream = make("json.fields")
    log.info("step done", extra={"fields": {"step": 7, "loss": 2.5}})
    expect_equal(lines_of(stream), [{"level": "INFO", "logger": "json.fields", "message": "step done", "step": 7, "loss": 2.5}])


def test_exception():
    log, stream = make("json.error")
    try:
        1 / 0
    except ZeroDivisionError:
        log.exception("step failed")
    [line] = lines_of(stream)
    expect_equal((line["level"], line["message"], line["error"]), ("ERROR", "step failed", "ZeroDivisionError"))
`,
    },
    solution: `import json
import logging


class JsonFormatter(logging.Formatter):
    def format(self, record):
        entry = {"level": record.levelname, "logger": record.name, "message": record.getMessage()}
        entry.update(getattr(record, "fields", {}))
        if record.exc_info:
            entry["error"] = record.exc_info[0].__name__
        return json.dumps(entry)
`,
    hints: [
      "record.getMessage() fills the arguments into the message.",
      'extra={"fields": ...} sets record.fields, which a record without it does not have.',
      "record.exc_info is a (type, value, traceback) tuple, or None.",
    ],
  }),

  // Flaky tests.
  written({
    id: "fl-name",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "lg-flaky",
    prompt: "What is a test called that passes on some runs and fails on others, on the same code?",
    question: { kind: "word" },
    key: { kind: "word", expected: "flaky", accept: ["a flaky test", "flaky test", "flakey"] },
    wrong: ["brittle", "skipped", "parametrised"],
    explanation:
      "A flaky test. A brittle test is a different fault: one that breaks whenever the code changes, even harmlessly.",
    hints: ["Its results flake.", "Five letters."],
  }),
  written({
    id: "fl-seed",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lg-flaky",
    prompt:
      "Which class from the random module makes a generator of its own from a seed, so a test can pass it in and get the same numbers every run?",
    question: { kind: "word" },
    key: { kind: "word", expected: "random.Random", accept: ["Random", "random.Random(seed)", "Random(seed)"] },
    wrong: ["random.seed", "random.SystemRandom", "random.shuffle"],
    explanation:
      "random.Random(seed) is a generator of its own; random.seed reseeds the one the whole program shares, and SystemRandom cannot be seeded at all.",
    hints: ["A class, so it starts with a capital.", "Not the shared generator."],
  }),
  written({
    id: "fl-hashseed",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "lg-flaky",
    prompt:
      "Which environment variable fixes how strings are hashed, and with it the order of a set of strings, from one run to the next?",
    question: { kind: "word" },
    key: { kind: "word", expected: "PYTHONHASHSEED" },
    wrong: ["PYTHONUNBUFFERED", "PYTHONOPTIMIZE", "PYTHONDONTWRITEBYTECODE"],
    explanation:
      "String hashes are salted afresh in each process, so a set of strings can come out in a different order each run; PYTHONHASHSEED=0 fixes the salt.",
    hints: ["It seeds the hash.", "Python's variables start PYTHON."],
  }),
  written({
    id: "fl-tmp-path",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lg-flaky",
    prompt: "Which pytest fixture gives each test an empty folder of its own, so that tests never share files?",
    question: { kind: "word" },
    key: { kind: "word", expected: "tmp_path" },
    wrong: ["capsys", "caplog", "monkeypatch"],
    explanation: "tmp_path is a fresh pathlib.Path for each test, so no test reads a file another wrote.",
    hints: ["A temporary path.", "It is a pathlib.Path."],
  }),
  written({
    id: "fl-monkeypatch",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lg-flaky",
    prompt: "Which pytest fixture sets an environment variable for one test and puts it back afterwards?",
    question: { kind: "word" },
    key: { kind: "word", expected: "monkeypatch", accept: ["monkeypatch.setenv"] },
    wrong: ["tmp_path", "caplog", "capsys"],
    explanation:
      "monkeypatch.setenv changes it for the test and undoes the change afterwards, so the next test sees the environment as it was.",
    hints: ["It patches things, and unpatches them.", "It also sets attributes."],
  }),
  written({
    id: "fl-randomly",
    concept: "test.flaky",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "lg-flaky",
    prompt:
      "Which pytest plugin runs the tests in a shuffled order each time, to expose tests that depend on what others left behind?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pytest-randomly", accept: ["randomly", "pytest-random-order"] },
    wrong: ["pytest-xdist", "pytest-cov", "pytest-rerunfailures"],
    explanation:
      "pytest-randomly shuffles the order and prints the seed, so a failing order can be run again with --randomly-seed. xdist runs tests in parallel; rerunfailures retries them.",
    hints: ["It orders them randomly.", "Its name says so."],
  }),
  written({
    id: "fl-alone",
    concept: "test.flaky",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lg-flaky",
    prompt: "Every test passes when pytest runs the whole file. Which one fails when it is run on its own?",
    question: { kind: "word", code: ALONE },
    key: { kind: "word", expected: "test_lookup" },
    run: { value: failsAlone(ALONE, ["test_register", "test_name_length", "test_lookup"]) },
    explanation:
      "test_lookup reads _registry, which only test_register fills. In file order it runs after test_register and passes; alone, the registry is empty.",
    hints: ["Which test reads state another test writes?", "What is in _registry when nothing else has run?"],
  }),
  written({
    id: "fl-suite",
    concept: "test.flaky",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "lg-flaky",
    prompt:
      "A suite has 200 tests, each of which fails by chance once in 100 runs, independently. To the nearest whole per cent, how likely is a run of the whole suite to fail?",
    question: { kind: "number" },
    key: { kind: "number", value: 87 },
    check: "round(100 * (1 - 0.99 ** 200))",
    explanation:
      "The suite passes only if all 200 pass: 0.99²⁰⁰ ≈ 0.134. So it fails about 87 per cent of the time, though each test is 99 per cent reliable.",
    hints: ["Work out the chance that every test passes.", "Then take it from 1."],
  }),
  written({
    id: "fl-reruns",
    concept: "test.flaky",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "lg-flaky",
    prompt:
      "A flaky test fails once in 20 runs. pytest-rerunfailures runs a failed test up to 2 more times and reports it failing only if all three runs fail. It is reported failing once in how many runs?",
    question: { kind: "number" },
    key: { kind: "number", value: 8000 },
    check: "20 ** 3",
    explanation:
      "All three must fail: (1/20)³ = 1/8,000. The flakiness is hidden, not fixed, and a real failure looks the same once it starts.",
    hints: ["Each run fails with chance 1/20.", "All three have to fail."],
  }),
  written({
    id: "fl-wait-for",
    concept: "test.flaky",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lg-flaky",
    prompt:
      "A test that sleeps a fixed time waiting for something is flaky. Write `wait_for(condition, timeout, clock, sleep)`: call `condition()` and return True as soon as it is true; while it is not, call `sleep(0.01)` and try again, but once `timeout` seconds have passed on `clock()` since the start, return False instead of sleeping again.",
    question: {
      kind: "code",
      fileName: "wait.py",
      starterCode: "def wait_for(condition, timeout, clock, sleep):\n    return condition()\n",
      tests: `class FakeTime:
    def __init__(self):
        self.now = 0.0
        self.sleeps = 0

    def clock(self):
        return self.now

    def sleep(self, seconds):
        self.sleeps += 1
        self.now += seconds


def test_ready_at_once():
    t = FakeTime()
    expect_equal(wait_for(lambda: True, 1.0, t.clock, t.sleep), True)
    expect_equal(t.sleeps, 0)


def test_waits_until_ready():
    t = FakeTime()
    expect_equal(wait_for(lambda: t.now >= 0.05, 1.0, t.clock, t.sleep), True)
    expect_equal(t.now < 0.1, True)


def test_gives_up_at_the_deadline():
    t = FakeTime()
    expect_equal(wait_for(lambda: False, 0.5, t.clock, t.sleep), False)
    expect_equal(0.5 <= t.now < 0.52, True)


def test_the_deadline_counts_from_the_start():
    t = FakeTime()
    t.now = 100.0
    expect_equal(wait_for(lambda: t.now >= 100.2, 1.0, t.clock, t.sleep), True)
`,
    },
    solution: `def wait_for(condition, timeout, clock, sleep):
    deadline = clock() + timeout
    while True:
        if condition():
            return True
        if clock() >= deadline:
            return False
        sleep(0.01)
`,
    hints: [
      "Work out the deadline once, from clock() at the start.",
      "Check the condition before each sleep.",
      "Give up when the clock has reached the deadline.",
    ],
  }),
  written({
    id: "fl-split",
    concept: "test.flaky",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lg-flaky",
    prompt:
      "Write `split(items, fraction, seed)`: shuffle a copy of `items` with a generator of its own made from `seed`, and return a pair, the first `round(len(items) * fraction)` of the shuffled items, then the rest. The same seed must give the same split, `items` must not change, and the state of the random module must not change either.",
    question: {
      kind: "code",
      fileName: "split.py",
      starterCode:
        "import random\n\n\ndef split(items, fraction, seed):\n    random.shuffle(items)\n    cut = round(len(items) * fraction)\n    return items[:cut], items[cut:]\n",
      tests: `import random as _random


def test_same_seed_same_split():
    items = list(range(50))
    expect_equal(split(items, 0.8, 7), split(items, 0.8, 7))


def test_sizes_and_contents():
    items = list(range(50))
    train, test = split(items, 0.8, 3)
    expect_equal((len(train), len(test)), (40, 10))
    expect_equal(sorted(train + test), items)


def test_items_are_not_changed():
    items = list(range(20))
    split(items, 0.5, 1)
    expect_equal(items, list(range(20)))


def test_the_shared_generator_is_untouched():
    _random.seed(5)
    expected = _random.random()
    _random.seed(5)
    split(list(range(30)), 0.5, 11)
    expect_equal(_random.random(), expected)
`,
    },
    solution: `import random


def split(items, fraction, seed):
    rng = random.Random(seed)
    shuffled = list(items)
    rng.shuffle(shuffled)
    cut = round(len(shuffled) * fraction)
    return shuffled[:cut], shuffled[cut:]
`,
    hints: [
      "random.Random(seed) is a generator of its own.",
      "Shuffle a copy, list(items), not items itself.",
      "Calling random.shuffle would move the shared generator on.",
    ],
  }),
];
