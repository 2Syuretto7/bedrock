import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const TAKE = lines([
  "def take(items, n):",
  '    assert 0 < n <= len(items), f"n={n} with {len(items)} items"',
  "    return items[:n]",
  "",
  "",
  "try:",
  '    print(take(["a", "b", "c"], 2))',
  '    print(take(["a", "b", "c"], 0))',
  "except AssertionError as err:",
  '    print("broken:", err)',
]);

const ALWAYS_TRUE = lines(["x = -5", 'assert (x > 0, "x must be positive")', 'print("passed")']);

const RATES = lines([
  "class Rate:",
  "    def per_second(self, count, seconds):",
  '        """Needs count >= 0 and seconds > 0. Returns a number >= 0."""',
  "        return count / seconds",
  "",
  "",
  "class A(Rate):",
  "    def per_second(self, count, seconds):",
  "        if seconds == 0:",
  "            return 0.0",
  "        return count / seconds",
  "",
  "",
  "class B(Rate):",
  "    def per_second(self, count, seconds):",
  "        if seconds < 1:",
  '            raise ValueError("need at least a second")',
  "        return count / seconds",
  "",
  "",
  "class C(Rate):",
  "    def per_second(self, count, seconds):",
  "        return round(count / seconds, 2)",
  "",
  "",
  "class D(Rate):",
  "    def per_second(self, count, seconds):",
  "        return (count - 1) / seconds",
  "",
  "",
  "class E(Rate):",
  "    def per_second(self, count, seconds):",
  "        return abs(count) / seconds",
]);

const STEPS = lines([
  "class ConfigError(ValueError):",
  "    pass",
  "",
  "",
  "def read_steps(settings):",
  "    try:",
  '        return int(settings["steps"])',
  "    except KeyError as err:",
  '        raise ConfigError("no steps in the settings") from err',
  "",
  "",
  'print(read_steps({"steps": "1e4"}))',
]);

const FAR = lines([
  "def load(text):",
  "    settings = {}",
  "    for line in text.splitlines():",
  '        name, value = line.split("=")',
  "        settings[name.strip()] = value.strip()",
  "    return settings",
  "",
  "",
  "def warmup_fraction(settings):",
  '    return int(settings["warmup"]) / int(settings["steps"])',
  "",
  "",
  "def schedule(settings, step):",
  "    fraction = warmup_fraction(settings)",
  '    return min(1.0, step / (fraction * int(settings["steps"])))',
  "",
  "",
  'settings = load("steps = 100\\nwarmup = 0\\nlr = 0.1")',
  "for step in range(3):",
  "    print(schedule(settings, step))",
]);

const GET = lines(['cache = {"lr": 0.1}', 'print(cache.get("steps"), cache.get("steps", 100), "lr=0.1".find("#"))']);

const HANDLERS = lines([
  "handlers = [",
  "    OSError,",
  "    Exception,",
  "    IOError,",
  "    LookupError,",
  "    ValueError,",
  "    (KeyError, FileNotFoundError),",
  "    RuntimeError,",
  "]",
]);

/** The questions written for Errors and contracts, each served as written. */
export const questions = [
  // Preconditions and postconditions.
  written({
    id: "ct-precondition",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ct-contracts",
    prompt:
      "`bisect.insort(xs, x)` puts `x` in its place in `xs`, and only works if `xs` is sorted to begin with. In the function's contract, what is that requirement?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a precondition", accept: ["precondition", "pre-condition", "the precondition"] },
    wrong: ["a postcondition", "an invariant", "a return value"],
    explanation:
      "What a caller must make true before the call is a precondition. If the list is not sorted, the caller has broken the contract, and nothing insort promises holds.",
    hints: ["Who must make it true, the caller or the function?", "It must hold before the call."],
  }),
  written({
    id: "ct-dash-o",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ct-contracts",
    prompt: "Which option, given to `python` on the command line, removes every `assert` before the program runs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-O", accept: ["python -O", "-OO"] },
    wrong: ["-W ignore", "-B", "-u"],
    explanation:
      "python -O optimises asserts away, and sets __debug__ to False. So an assert may never run, and must only check what cannot be false if the code is right, never a user's input.",
    hints: ["It stands for optimise.", "It is a single capital letter."],
  }),
  written({
    id: "ct-assert-message",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ct-contracts",
    prompt: "What does this program print?",
    question: { kind: "output", code: TAKE },
    key: { kind: "output", expected: "['a', 'b']\nbroken: n=0 with 3 items" },
    wrong: ["['a', 'b']\n[]", "['a', 'b']\nbroken: 0 < n <= len(items)", "broken: n=0 with 3 items"],
    explanation:
      "The first call meets the precondition and prints ['a', 'b']. The second asks for 0 items, so the assert fails, and the AssertionError carries the message after the comma, worked out from the values: n=0 with 3 items.",
    hints: ["Does 0 < 0 hold?", "The text after the comma in an assert becomes the error's message."],
  }),
  written({
    id: "ct-assert-tuple",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ct-contracts",
    prompt: "What does this program print?",
    question: { kind: "output", code: ALWAYS_TRUE },
    key: { kind: "output", expected: "passed" },
    wrong: ["AssertionError: x must be positive", "x must be positive", "AssertionError"],
    explanation:
      "The brackets make one tuple of two items, and a non-empty tuple is always true, so the assert can never fail and the program prints passed. Python warns about it as it reads the file. Without the brackets, the assert would fail with the message.",
    hints: ["What is (x > 0, 'x must be positive') as a value?", "Is a tuple of two items true or false?"],
  }),

  // Invariants, and overrides that keep the contract.
  written({
    id: "ct-invariant-name",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ct-invariants",
    prompt:
      "A `SortedList` class keeps its items in order: every public method leaves them sorted when it returns. In the class's contract, what is that fact?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a class invariant", accept: ["invariant", "an invariant", "class invariant"] },
    wrong: ["a precondition", "a postcondition", "a type hint"],
    explanation:
      "A fact about an object that holds between any two calls of its public methods is a class invariant. A method may break it for a moment while it works, but restores it before it returns.",
    hints: ["It is true of the object, not of one call.", "It holds before and after every public call."],
  }),
  written({
    id: "ct-override-weaken",
    concept: "design.contracts",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ct-invariants",
    prompt:
      "A subclass overrides a method, and must still work everywhere the parent class is used. What may it do to the method's precondition?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "weaken it",
      accept: ["weaken", "weaken the precondition", "loosen it", "relax it"],
    },
    wrong: ["strengthen it", "narrow it", "tighten it"],
    explanation:
      "An override may weaken the precondition, accepting more than the parent did, and strengthen the postcondition, promising more. A stronger precondition would reject calls the parent accepted, and break the callers who made them.",
    hints: ["Every call the parent accepted must still be accepted.", "Accepting more is safe; accepting less is not."],
  }),
  written({
    id: "ct-lsp-count",
    concept: "design.contracts",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ct-invariants",
    prompt: "How many of the subclasses A to E can stand in for `Rate` anywhere it is used, keeping its contract?",
    question: { kind: "number", code: RATES },
    key: { kind: "number", value: 3 },
    explanation:
      "A accepts seconds of 0 as well, a weaker precondition, and is otherwise the same. C rounds, and a rounded number of at least 0 is still at least 0. E accepts negative counts too, and still returns at least 0. B refuses half a second, which Rate accepted, and D returns -1 per second for a count of 0, breaking the postcondition. So A, C and E: 3.",
    hints: [
      "For each subclass, ask two things: does it accept every call Rate accepted, and does it keep Rate's promise?",
      "Try a count of 0, and a time of half a second.",
    ],
  }),
  written({
    id: "ct-interval",
    concept: "design.contracts",
    mode: "reasoning",
    difficulty: 1,
    slot: "ct-invariants",
    prompt: [
      "Write a class `Interval`, holding a low end `lo` and a high end `hi`, with the invariant `lo <= hi`.",
      "`Interval(lo, hi)` raises `ValueError` if `lo > hi`. `length()` returns `hi - lo`. `shift(by)` moves both ends by `by`. `widen(by)` moves `lo` down by `by` and `hi` up by `by`, so a negative `by` narrows it; if that would put `lo` above `hi`, it raises `ValueError` and leaves the interval as it was. `x in interval` is true when `lo <= x <= hi`.",
      "Check the invariant in `_check`, with an `assert`, and call it at the end of `__init__`, `shift` and `widen`, so that code which sets `lo` or `hi` by hand and breaks it is caught at the next call.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "interval.py",
      starterCode:
        "class Interval:\n    def __init__(self, lo, hi):\n        self.lo = lo\n        self.hi = hi\n        self._check()\n\n    def _check(self):\n        pass\n",
      tests: `def test_holds_its_ends():
    iv = Interval(2, 5)
    expect_equal((iv.lo, iv.hi), (2, 5))
    expect_equal(iv.length(), 3)
    expect_equal(Interval(4, 4).length(), 0)


def test_refuses_a_backwards_interval():
    with expect_raises(ValueError):
        Interval(5, 2)


def test_shift_and_widen():
    iv = Interval(2, 5)
    iv.shift(10)
    expect_equal((iv.lo, iv.hi), (12, 15))
    iv.widen(1)
    expect_equal((iv.lo, iv.hi), (11, 16))
    iv.widen(-2.5)
    expect_equal((iv.lo, iv.hi), (13.5, 13.5))


def test_a_widen_that_would_cross_changes_nothing():
    iv = Interval(0, 4)
    with expect_raises(ValueError):
        iv.widen(-3)
    expect_equal((iv.lo, iv.hi), (0, 4))


def test_contains():
    iv = Interval(0, 4)
    expect_equal([x in iv for x in (-1, 0, 2, 4, 5)], [False, True, True, True, False])


def test_public_methods_check_the_invariant():
    iv = Interval(0, 4)
    iv.hi = -1
    with expect_raises(AssertionError):
        iv.shift(0)
`,
    },
    solution: `class Interval:
    def __init__(self, lo, hi):
        if lo > hi:
            raise ValueError(f"lo {lo} is above hi {hi}")
        self.lo = lo
        self.hi = hi
        self._check()

    def length(self):
        return self.hi - self.lo

    def shift(self, by):
        self.lo += by
        self.hi += by
        self._check()

    def widen(self, by):
        if self.lo - by > self.hi + by:
            raise ValueError(f"narrowing by {-by} would put lo above hi")
        self.lo -= by
        self.hi += by
        self._check()

    def __contains__(self, x):
        return self.lo <= x <= self.hi

    def _check(self):
        assert self.lo <= self.hi, f"lo {self.lo} is above hi {self.hi}"
`,
    hints: [
      "A bad argument from a caller raises ValueError; the assert in _check is for the class's own mistakes.",
      "In widen, check the new ends before changing anything, so a refused call leaves the interval as it was.",
      "x in iv calls iv.__contains__(x).",
    ],
  }),
  written({
    id: "ct-checked",
    concept: "design.contracts",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ct-contracts",
    prompt: [
      "Write a decorator factory `checked(pre, post)`, which checks a function's contract on every call.",
      "Before the call, `pre` is called with the same arguments as the function; if it returns something false, raise `AssertionError` with the message `precondition of NAME`, where NAME is the function's name, and do not call the function. After the call, `post` is called with the result first, then the same arguments; if it returns something false, raise `AssertionError` with the message `postcondition of NAME`. Otherwise return the result.",
      "The decorated function keeps its own name and docstring.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "checked.py",
      starterCode: "def checked(pre, post):\n    def decorate(fn):\n        return fn\n\n    return decorate\n",
      tests: `calls = []


@checked(lambda xs: len(xs) > 0, lambda r, xs: min(xs) <= r <= max(xs))
def mean(xs):
    """The mean of a non-empty list."""
    calls.append(xs)
    return sum(xs) / len(xs)


@checked(lambda x: x >= 0, lambda r, x: abs(r * r - x) < 1e-9)
def half(x):
    return x / 2


@checked(lambda xs, k=1: 0 <= k <= len(xs), lambda r, xs, k=1: len(r) == k)
def top(xs, k=1):
    return sorted(xs, reverse=True)[:k]


def failure(call):
    try:
        call()
    except AssertionError as err:
        return str(err)
    return None


def test_passes_a_good_call_through():
    expect_equal(mean([1, 2, 3]), 2.0)
    expect_equal(top([3, 1, 2], k=2), [3, 2])
    expect_equal(half(4), 2.0)


def test_names_a_broken_precondition():
    calls.clear()
    expect_equal(failure(lambda: mean([])), "precondition of mean")
    expect_equal(calls, [], "the function must not run")
    expect_equal(failure(lambda: top([1], k=3)), "precondition of top")


def test_names_a_broken_postcondition():
    expect_equal(failure(lambda: half(9)), "postcondition of half")


def test_keeps_the_name_and_docstring():
    expect_equal(mean.__name__, "mean")
    expect_equal(mean.__doc__, "The mean of a non-empty list.")
`,
    },
    solution: `import functools


def checked(pre, post):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            if not pre(*args, **kwargs):
                raise AssertionError(f"precondition of {fn.__name__}")
            answer = fn(*args, **kwargs)
            if not post(answer, *args, **kwargs):
                raise AssertionError(f"postcondition of {fn.__name__}")
            return answer

        return wrapper

    return decorate
`,
    hints: [
      "decorate(fn) returns a new function, wrapper(*args, **kwargs), that does the checks around a call of fn.",
      "post(answer, *args, **kwargs) passes the function's answer first, then the arguments.",
      "functools.wraps(fn) copies fn's name and docstring onto the wrapper.",
    ],
  }),

  // Errors at the boundary.
  written({
    id: "ct-where-check",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ct-boundary",
    prompt:
      "A training run reads its settings from a file at start-up, then passes them to fifty functions. Where should the settings be checked?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "at the boundary",
      accept: ["the boundary", "boundary", "where they are read", "at start-up", "when they are read"],
    },
    wrong: ["in every function", "after the first step", "in the last function"],
    explanation:
      "Check input where it enters, at the boundary, once and in full, and raise at once if it is wrong. Inside, the fifty functions trust what was checked, and a bad value never gets far enough to fail somewhere obscure.",
    hints: ["Where does the data come into the program?", "Checking in fifty places means fifty chances to forget."],
  }),
  written({
    id: "ct-own-base",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ct-boundary",
    prompt:
      "A function raises your own `ShapeError` when it is given an array of the right type but the wrong shape. Which built-in exception is the closest one for `ShapeError` to derive from?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["TypeError", "RuntimeError", "IndexError"],
    explanation:
      "A value of the right type that is wrong is a ValueError, as int('ten') raises one. Deriving from it means except ValueError still catches a ShapeError, and except ShapeError catches yours alone.",
    hints: ["The type is right; what is wrong?", "What does int('ten') raise?"],
  }),
  written({
    id: "ct-cause-attr",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ct-boundary",
    prompt:
      "Inside an `except ... as err:` block, `raise ConfigError(...) from err` keeps `err` on the new error. Which attribute holds it, that a plain `raise ConfigError(...)` would leave as `None`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "__cause__", accept: ["cause"] },
    wrong: ["__context__", "args", "__traceback__"],
    explanation:
      "from err sets __cause__, and the traceback says the first error was the direct cause of the second. A plain raise inside the handler still sets __context__, so both keep the error being handled; only from sets __cause__.",
    hints: ["The word from names what caused the new error.", "__context__ is set either way."],
  }),
  written({
    id: "ct-raise-from-error",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ct-boundary",
    prompt: "Which error stops this program?",
    question: { kind: "word", code: STEPS },
    key: { kind: "word", expected: "ValueError" },
    run: "error",
    wrong: ["ConfigError", "KeyError", "TypeError"],
    explanation:
      "The key is there, so no KeyError: int('1e4') raises ValueError, since int reads whole numbers written as digits. The handler catches only KeyError, so the ValueError rises unchanged and stops the program.",
    hints: ["Is the key missing?", "What does int('1e4') raise, and does the handler catch it?"],
  }),
  written({
    id: "ct-fail-line",
    concept: "design.error-design",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ct-boundary",
    prompt:
      "Nothing checks the settings as they are read, and `warmup = 0` is not a value the schedule can use. On which line does the program stop with an error?",
    question: { kind: "number", code: FAR },
    key: { kind: "number", value: 15 },
    run: "line",
    explanation:
      "load accepts warmup = 0 and warmup_fraction happily returns 0.0, so nothing fails until line 15 divides by fraction times steps, which is 0: ZeroDivisionError, two functions away from the setting that caused it. A check where the file is read would have named warmup at once.",
    hints: ["What is warmup_fraction(settings) when warmup is 0?", "Which line divides by it?"],
  }),
  written({
    id: "ct-parse-settings",
    concept: "design.error-design",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "ct-boundary",
    prompt: [
      "Write `parse_settings(text)`, the boundary of a training run. Each line is `name = value`; blank lines and lines starting with `#` are skipped. It returns a dict with `lr`, a float, and `steps` and `warmup`, whole numbers.",
      "Raise `ConfigError` at once for the first thing wrong, with a message that names what is wrong: a line with no `=` (name it as `line 2`, counting every line from 1), a name other than the three, a value that does not convert (raised from the conversion's error, so that it is kept as `__cause__`), a setting that is missing, an `lr` that is not above 0, or a `warmup` that is not below `steps`. Each message names the setting involved, by its name.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "settings.py",
      starterCode:
        'class ConfigError(ValueError):\n    pass\n\n\ndef parse_settings(text):\n    settings = {}\n    for line in text.splitlines():\n        name, value = line.split("=")\n        settings[name.strip()] = value.strip()\n    return settings\n',
      tests: `GOOD = """# a short run
lr = 0.001
steps = 1000

warmup = 100
"""


def error_of(text):
    try:
        parse_settings(text)
    except ConfigError as err:
        return err
    return None


def says(text, words):
    return words in str(error_of(text))


def test_reads_good_settings():
    expect_equal(parse_settings(GOOD), {"lr": 0.001, "steps": 1000, "warmup": 100})


def test_a_line_without_equals():
    expect_equal(says("lr = 0.1\\nsteps 100\\nwarmup = 10\\n", "line 2"), True, "the error names line 2")


def test_an_unknown_setting():
    expect_equal(says("lr = 0.1\\nsteps = 100\\nwarmup = 10\\nepochs = 3\\n", "epochs"), True)


def test_a_value_that_does_not_convert_keeps_its_cause():
    err = error_of("lr = fast\\nsteps = 100\\nwarmup = 10\\n")
    expect_equal("lr" in str(err), True, "the error names lr")
    expect_equal(type(getattr(err, "__cause__", None)).__name__, "ValueError", "the cause is int or float's error")
    expect_equal(says("lr = 0.1\\nsteps = 1e3\\nwarmup = 10\\n", "steps"), True)


def test_missing_and_inconsistent_settings():
    expect_equal(says("lr = 0.1\\nsteps = 100\\n", "warmup"), True, "warmup is missing")
    expect_equal(says("lr = 0\\nsteps = 100\\nwarmup = 10\\n", "lr"), True, "lr must be above 0")
    expect_equal(says("lr = 0.1\\nsteps = 100\\nwarmup = 100\\n", "warmup"), True, "warmup must be below steps")


def test_config_error_is_a_value_error():
    expect_equal(issubclass(ConfigError, ValueError), True)
`,
    },
    solution: `class ConfigError(ValueError):
    pass


KINDS = {"lr": float, "steps": int, "warmup": int}


def parse_settings(text):
    settings = {}
    for number, line in enumerate(text.splitlines(), start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            raise ConfigError(f"line {number}: expected name = value, got {line!r}")
        name, value = (part.strip() for part in line.split("=", 1))
        if name not in KINDS:
            raise ConfigError(f"line {number}: unknown setting {name!r}")
        try:
            settings[name] = KINDS[name](value)
        except ValueError as error:
            kind = KINDS[name].__name__
            raise ConfigError(f"line {number}: {name} must be a {kind}, got {value!r}") from error
    for name in KINDS:
        if name not in settings:
            raise ConfigError(f"missing setting {name}")
    if settings["lr"] <= 0:
        raise ConfigError(f"lr must be above 0, got {settings['lr']}")
    if settings["warmup"] >= settings["steps"]:
        raise ConfigError(f"warmup {settings['warmup']} must be below steps {settings['steps']}")
    return settings
`,
    hints: [
      "enumerate(text.splitlines(), start=1) counts the lines as a person would.",
      "A dict from each name to its type, float or int, does every conversion with one line.",
      "Check the missing names and the two rules after the loop, once every line is read.",
    ],
  }),

  // Which errors to catch.
  written({
    id: "ct-bare-except",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ct-catching",
    prompt:
      "A bare `except:` around a long loop also catches the exception raised when the learner presses Ctrl-C to stop it. Which exception is that?",
    question: { kind: "word" },
    key: { kind: "word", expected: "KeyboardInterrupt" },
    wrong: ["SystemExit", "RuntimeError", "InterruptedError"],
    explanation:
      "Ctrl-C raises KeyboardInterrupt, which derives from BaseException rather than Exception, so that except Exception lets it through. A bare except catches it, and the program cannot be stopped.",
    hints: ["It is raised by the keyboard.", "It derives from BaseException, not Exception."],
  }),
  written({
    id: "ct-dict-get",
    concept: "design.error-design",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ct-catching",
    prompt: "What does this program print?",
    question: { kind: "output", code: GET },
    key: { kind: "output", expected: "None 100 -1" },
    wrong: ["KeyError", "None 100 None", "0 100 -1"],
    explanation:
      "A missing key is an expected outcome, so get returns a default instead of raising: None when none is given, else the default, 100. str.find returns -1 when the text is not there.",
    hints: ["Does get ever raise KeyError?", "What does find return for text that is not there?"],
  }),
  written({
    id: "ct-handlers-catch",
    concept: "design.error-design",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ct-catching",
    prompt: "Each item in `handlers` could follow `except`. How many of them would catch a `FileNotFoundError`?",
    question: { kind: "number", code: HANDLERS },
    key: { kind: "number", value: 4 },
    run: { value: "sum(1 for h in handlers if issubclass(FileNotFoundError, h))" },
    explanation:
      "FileNotFoundError derives from OSError, which derives from Exception, and IOError is another name for OSError. A tuple catches any of its members. So OSError, Exception, IOError and the tuple catch it: 4. LookupError, ValueError and RuntimeError are other branches.",
    hints: ["What does FileNotFoundError derive from?", "IOError is an old name, kept as an alias."],
  }),
  written({
    id: "ct-load-all",
    concept: "design.error-design",
    mode: "reasoning",
    difficulty: 1,
    slot: "ct-catching",
    prompt: [
      "Write `load_all(paths, read, log)`, which returns a dict from each path to `read(path)`.",
      "Some files are expected to be missing: when `read` raises `FileNotFoundError`, call `log.warning(...)` with a message that names the path, and skip it. Any other error was not expected, and must rise out of `load_all` unchanged. `read` and `log` are handed in, so that a test can pass a fake for each.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "load.py",
      starterCode: "def load_all(paths, read, log):\n    return {path: read(path) for path in paths}\n",
      tests: `class SpyLog:
    def __init__(self):
        self.warnings = []

    def warning(self, message, *args, **kwargs):
        self.warnings.append(message % args if args else message)


FILES = {"a.txt": "alpha", "c.txt": "gamma"}


def fake_read(path):
    if path == "locked.txt":
        raise PermissionError(path)
    if path == "bad.txt":
        raise UnicodeDecodeError("utf-8", b"\\xff", 0, 1, "invalid start byte")
    if path not in FILES:
        raise FileNotFoundError(path)
    return FILES[path]


def test_reads_every_file():
    log = SpyLog()
    expect_equal(load_all(["a.txt", "c.txt"], fake_read, log), {"a.txt": "alpha", "c.txt": "gamma"})
    expect_equal(log.warnings, [])


def test_skips_and_logs_a_missing_file():
    log = SpyLog()
    expect_equal(load_all(["a.txt", "b.txt", "c.txt"], fake_read, log), {"a.txt": "alpha", "c.txt": "gamma"})
    expect_equal(len(log.warnings), 1)
    expect_equal("b.txt" in log.warnings[0], True, "the warning names the file")


def test_other_errors_rise():
    with expect_raises(PermissionError):
        load_all(["a.txt", "locked.txt"], fake_read, SpyLog())
    with expect_raises(UnicodeDecodeError):
        load_all(["bad.txt"], fake_read, SpyLog())
`,
    },
    solution: `def load_all(paths, read, log):
    loaded = {}
    for path in paths:
        try:
            loaded[path] = read(path)
        except FileNotFoundError:
            log.warning("skipping %s: no such file", path)
    return loaded
`,
    hints: [
      "Put the try around the one call that can raise the expected error.",
      "PermissionError is an OSError too, so except OSError would swallow it.",
    ],
  }),
];
