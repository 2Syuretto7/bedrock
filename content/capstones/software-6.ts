import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Software design and code review: six programs, each
 * marked by its tests, as the module's code questions are, that build and
 * look after one small experiment tracker: its interface with a contract
 * and errors of its own, pure smoothing with summaries as strategies and a
 * reporter given its clock, a smelly function refactored under a
 * characterisation test, releases by semantic versioning with a deprecated
 * name, the tools around a review, and a checker for docstrings, comments
 * and decision records. Every value the tests expect was worked out by the
 * model programs in Python 3.14, and tests/unit/capstone.test.ts runs them
 * again.
 */
export const software6: CapstoneSpec = {
  id: "software-6",
  kind: "mini",
  title: "An experiment tracker, designed, refactored, released and reviewed",
  module: "software-6",
  closes: [
    "design.abstraction",
    "design.coupling",
    "design.naming",
    "design.functions",
    "design.comments",
    "design.contracts",
    "design.error-design",
    "design.patterns",
    "design.dependency-injection",
    "design.pure-functions",
    "design.refactoring",
    "design.code-smells",
    "design.api-design",
    "design.versioning",
    "design.reviewing",
    "design.pull-requests",
    "design.docstrings",
    "design.decision-records",
  ],
  minutes: 180,
  dek: "Build and look after one small library the way a careful team does: an interface that is hard to misuse, pure logic with its world passed in, a smelly function refactored under tests, releases that keep their promises, the tools around a review, and documentation that is checked.",
  brief: [
    "This mini-capstone closes the Software design and code review module. It asks you to write, unaided, six Python programs around one small library, an experiment tracker of the kind every lab has: you design its interface, keep its logic pure and testable, refactor a function that grew badly, release it without breaking its users, review changes to it, and keep its documentation honest.",
    "There are six parts:",
    "1. **The interface.** A run log behind a small interface: a keyword-only step, a precondition checked on every call, errors of the library's own that are also the standard ones callers expect, and a history that cannot be changed from outside.\n2. **Strategies, injection and pure functions.** Smoothing that never changes its input, summaries kept as strategies in a registry, and a reporter that is handed its output and its clock.\n3. **Refactoring.** A smelly function taken apart under a characterisation test into small, well-named pieces, with named constants, no flag argument and no one-letter names, giving exactly the same answers.\n4. **Releases.** The next version by semantic versioning, whether an installed version meets a caret requirement, and an old name kept working for a release with a warning that points at the caller.\n5. **Review.** The tests that really test a fix, a verdict from weighted review comments, and a large branch split into pull requests that are each about one thing.\n6. **Documentation.** A checker for missing docstrings and summaries, TODOs with no owner and commented-out code, and for the sections and status of a decision record.",
    "Set aside about three hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "interface",
      title: "The interface",
      prompt: [
        "Write the core of an experiment tracker: the values of each metric over a training run, behind an interface that is hard to misuse.",
        "`TrackerError` is the library's own exception. Every error it raises on purpose is one, and also the standard error a caller would expect: `BadValue` is a `TrackerError` and a `ValueError`, and `UnknownMetric` a `TrackerError` and a `KeyError`. So a caller can catch everything from the tracker with one `except TrackerError`, or keep the `except ValueError` it already has.",
        "`RunLog()` starts empty. `log(name, value, *, step)` records a value, with `step` keyword-only, since a step and a value are both numbers and easy to swap. Its precondition: `name` is a non-empty string; `step` a whole number, an `int` but not a `bool`, at least 0 and greater than any step already logged for that name; and `value` a finite `int` or `float`, not a `bool`. When any of it fails, `log` raises `BadValue` with a message that says what was wrong, and logs nothing.",
        "`latest(name)` gives the value at the highest step, and `history(name)` a tuple of `(step, value)` pairs in order of step, which the caller cannot use to change the log; both raise `UnknownMetric` for a name never logged. `names()` gives the names logged, as a sorted tuple.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "tracker.py",
        starterCode: `class TrackerError(Exception):
    pass


class BadValue(Exception):
    pass


class UnknownMetric(Exception):
    pass


class RunLog:
    def __init__(self):
        self.values = {}

    def log(self, name, value, step):
        self.values.setdefault(name, []).append((step, value))

    def latest(self, name):
        return self.values[name][-1][1]

    def history(self, name):
        return self.values[name]

    def names(self):
        return list(self.values)
`,
        tests: `def test_errors_are_the_library_s_own():
    expect_equal(issubclass(BadValue, TrackerError) and issubclass(BadValue, ValueError), True)
    expect_equal(issubclass(UnknownMetric, TrackerError) and issubclass(UnknownMetric, KeyError), True)
    expect_equal(issubclass(TrackerError, Exception), True)


def test_logs_and_reads():
    run = RunLog()
    run.log("loss", 2.5, step=0)
    run.log("loss", 1.25, step=10)
    run.log("accuracy", 0.5, step=10)
    expect_equal(run.latest("loss"), 1.25)
    expect_equal(run.history("loss"), ((0, 2.5), (10, 1.25)))
    expect_equal(run.names(), ("accuracy", "loss"))


def test_step_is_keyword_only():
    run = RunLog()
    with expect_raises(TypeError):
        run.log("loss", 1.0, 3)
    expect_equal(run.names(), ())


def test_steps_must_rise():
    run = RunLog()
    run.log("loss", 1.0, step=5)
    with expect_raises(BadValue):
        run.log("loss", 0.9, step=5)
    with expect_raises(BadValue):
        run.log("loss", 0.9, step=4)
    run.log("other", 1.0, step=4)
    expect_equal(run.history("loss"), ((5, 1.0),))


def test_bad_values_are_refused_and_nothing_is_logged():
    run = RunLog()
    for bad in [float("nan"), float("inf"), "1.0", None, True]:
        with expect_raises(BadValue):
            run.log("loss", bad, step=0)
    for name in ["", 3, None]:
        with expect_raises(BadValue):
            run.log(name, 1.0, step=0)
    for step in [-1, 1.5, True, "2"]:
        with expect_raises(BadValue):
            run.log("loss", 1.0, step=step)
    expect_equal(run.names(), ())


def test_bad_value_messages_say_what_was_wrong():
    run = RunLog()
    try:
        run.log("loss", float("nan"), step=0)
        raise AssertionError("no error")
    except ValueError as error:
        expect_equal(len(str(error)) > 0, True)


def test_unknown_metric():
    run = RunLog()
    with expect_raises(UnknownMetric):
        run.latest("loss")
    with expect_raises(KeyError):
        run.history("loss")
    with expect_raises(TrackerError):
        run.history("loss")


def test_history_cannot_change_the_log():
    run = RunLog()
    run.log("loss", 1.0, step=0)
    seen = run.history("loss")
    expect_equal(isinstance(seen, tuple), True)
    run.log("loss", 0.5, step=1)
    expect_equal(seen, ((0, 1.0),))
    expect_equal(len(run.history("loss")), 2)
`,
        concepts: ["design.abstraction", "design.contracts", "design.error-design", "design.api-design"],
      },
      solution: `import math


class TrackerError(Exception):
    """Every error the tracker raises on purpose."""


class BadValue(TrackerError, ValueError):
    """A name, step or value that breaks log's precondition."""


class UnknownMetric(TrackerError, KeyError):
    """A metric that was never logged."""


def _is_number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


class RunLog:
    """The values of each metric over one training run."""

    def __init__(self):
        self._values = {}

    def log(self, name, value, *, step):
        """Record value for the metric name at step."""
        if not isinstance(name, str) or not name:
            raise BadValue(f"a metric's name is a non-empty string, not {name!r}")
        if not isinstance(step, int) or isinstance(step, bool) or step < 0:
            raise BadValue(f"a step is a whole number from 0, not {step!r}")
        if not _is_number(value) or not math.isfinite(value):
            raise BadValue(f"a value is a finite number, not {value!r}")
        pairs = self._values.get(name, [])
        if pairs and step <= pairs[-1][0]:
            raise BadValue(f"{name} is already logged at step {pairs[-1][0]}; steps must rise")
        self._values.setdefault(name, []).append((step, value))

    def _pairs(self, name):
        if name not in self._values:
            raise UnknownMetric(name)
        return self._values[name]

    def latest(self, name):
        """Return the value of name at its highest step."""
        return self._pairs(name)[-1][1]

    def history(self, name):
        """Return name's (step, value) pairs, in order of step."""
        return tuple(self._pairs(name))

    def names(self):
        """Return the names logged, sorted."""
        return tuple(sorted(self._values))
`,
    },
    {
      id: "strategies",
      title: "Strategies, injection and pure functions",
      prompt: [
        "Write the reporting side of the tracker, with its logic pure and everything it reaches out to passed in. A run's metrics here are a dict from each name to its list of values.",
        "`smooth(values, weight)` is pure: it returns a new list, the exponential moving average of `values`, whose first value is the first value and each next one `weight * previous + (1 - weight) * value`, where `previous` is the smoothed value before it. It never changes `values`, and raises `ValueError` unless `0 <= weight < 1`.",
        'Summaries are strategies kept in a registry. `@summary("name")` registers a function of a list of values under a name and returns the function unchanged, and `summarise(values, how)` applies the one registered under `how`, raising a `ValueError` that lists the known names, sorted, for any other. Register three: `"last"`, the last value; `"best"`, the smallest; and `"mean"`. A new summary must need no change to `summarise`.',
        '`Reporter(write, clock)` is handed what it reaches out to: `write`, called with each line of text, and `clock`, called with no arguments for the time in seconds. `report(metrics, how)` reads the clock once, then writes one line for each metric, in sorted order of name, `f"[{t:.0f}] {name} {how}: {value:.4g}"`, where `value` is the summary, and returns how many lines it wrote. So a test can pass a list\'s `append` and a fake clock, and nothing prints to the screen or reads the real time.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "reporting.py",
        starterCode: `import time

SUMMARIES = {}


def summary(name):
    def register(func):
        return func

    return register


def summarise(values, how):
    if how == "last":
        return values[-1]
    if how == "best":
        return min(values)
    return sum(values) / len(values)


def smooth(values, weight):
    for i in range(1, len(values)):
        values[i] = weight * values[i - 1] + (1 - weight) * values[i]
    return values


class Reporter:
    def __init__(self, write, clock):
        pass

    def report(self, metrics, how):
        for name in metrics:
            print(f"[{time.time():.0f}] {name} {how}: {summarise(metrics[name], how):.4g}")
        return len(metrics)
`,
        tests: `def test_smooth_is_pure():
    values = [1.0, 3.0, 5.0]
    expect_equal(smooth(values, 0.5), [1.0, 2.0, 3.5])
    expect_equal(values, [1.0, 3.0, 5.0])
    expect_equal(smooth([], 0.9), [])
    expect_equal(smooth([2.0, 4.0], 0.0), [2.0, 4.0])
    expect_close(smooth([0.0, 10.0, 10.0], 0.9)[-1], 1.9, 1e-9)


def test_smooth_weight():
    for bad in [-0.1, 1.0, 1.5]:
        with expect_raises(ValueError):
            smooth([1.0], bad)


def test_summaries():
    values = [3.0, 1.0, 2.0]
    expect_equal(summarise(values, "last"), 2.0)
    expect_equal(summarise(values, "best"), 1.0)
    expect_equal(summarise(values, "mean"), 2.0)


def test_unknown_summary_lists_the_known_ones():
    try:
        summarise([1.0], "median")
        raise AssertionError("no error")
    except ValueError as error:
        message = str(error)
    places = [message.find(name) for name in ["best", "last", "mean"]]
    expect_equal(min(places) >= 0 and places == sorted(places), True)


def test_a_new_summary_needs_no_change_to_summarise():
    @summary("first")
    def first(values):
        return values[0]

    expect_equal(first([4.0]), 4.0)
    expect_equal(summarise([7.0, 8.0], "first"), 7.0)


def test_reporter_writes_through_what_it_is_given():
    lines = []
    times = iter([100.0, 250.0])
    reporter = Reporter(lines.append, lambda: next(times))
    metrics = {"loss": [2.0, 1.0, 0.5], "accuracy": [0.5, 0.75]}
    expect_equal(reporter.report(metrics, "last"), 2)
    expect_equal(lines, ["[100] accuracy last: 0.75", "[100] loss last: 0.5"])
    reporter.report({"loss": [2.0, 1.0]}, "mean")
    expect_equal(lines[-1], "[250] loss mean: 1.5")
    expect_equal(output(), "")


def test_reporter_reads_the_clock_once_per_report():
    calls = []

    def clock():
        calls.append(1)
        return 5.0

    Reporter(lambda line: None, clock).report({"a": [1.0], "b": [2.0], "c": [3.0]}, "best")
    expect_equal(len(calls), 1)
`,
        concepts: ["design.patterns", "design.dependency-injection", "design.pure-functions", "design.coupling"],
      },
      solution: `SUMMARIES = {}


def summary(name):
    def register(func):
        SUMMARIES[name] = func
        return func

    return register


@summary("last")
def last(values):
    return values[-1]


@summary("best")
def best(values):
    return min(values)


@summary("mean")
def mean(values):
    return sum(values) / len(values)


def summarise(values, how):
    if how not in SUMMARIES:
        raise ValueError(f"no summary {how!r}; the known ones are {', '.join(sorted(SUMMARIES))}")
    return SUMMARIES[how](values)


def smooth(values, weight):
    if not 0 <= weight < 1:
        raise ValueError(f"weight is from 0 up to 1, not {weight}")
    smoothed = []
    for value in values:
        smoothed.append(value if not smoothed else weight * smoothed[-1] + (1 - weight) * value)
    return smoothed


class Reporter:
    def __init__(self, write, clock):
        self._write = write
        self._clock = clock

    def report(self, metrics, how):
        t = self._clock()
        for name in sorted(metrics):
            self._write(f"[{t:.0f}] {name} {how}: {summarise(metrics[name], how):.4g}")
        return len(metrics)
`,
    },
    {
      id: "refactoring",
      title: "Refactoring",
      prompt: [
        "`check` below grew one case at a time, and reads like it: cryptic names, a flag that switches printing on, the same two lines three times, and two magic numbers. Refactor it under a characterisation test. Keep `check` exactly as it is, since the tests compare your code with it, and add:",
        "`STALL_WINDOW` and `STALL_TOLERANCE`, named constants at the top of the module for 5 and 0.001.",
        '`problem(values, max_loss)`, the word for one metric\'s values: `"nan"` when the last value is NaN, `"diverged"` when it is above `max_loss`, `"stalled"` when there are at least `STALL_WINDOW` values and the last has moved less than `STALL_TOLERANCE` from the one `STALL_WINDOW - 1` places before it, and otherwise, or for no values at all, `None`.',
        "`run_problems(run, *, max_loss)`, which returns exactly what `check(run, max_loss, False)` returns, for every run, and prints nothing; and `print_problems(run, *, max_loss)`, which prints each of its lines. Printing is a function of its own, not a flag.",
        "Every function of yours other than `check` is at most 12 lines long, docstring included; uses no number other than 0 and 1, so the constants carry the rest; takes no parameter with a default of `True` or `False`; calls `print` only if it is `print_problems`; and has no name of one letter, for a parameter or a variable.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "cleanup.py",
        starterCode: `def check(r, m, f):
    # r is the run, m is the max loss, f is whether to print
    out = []
    for k in r:
        v = r[k]
        if len(v) == 0:
            continue
        if v[-1] != v[-1]:
            out.append(k + ": nan")
            if f:
                print(k + ": nan")
            continue
        if v[-1] > m:
            out.append(k + ": diverged")
            if f:
                print(k + ": diverged")
            continue
        if len(v) >= 5 and abs(v[-1] - v[-5]) < 0.001:
            out.append(k + ": stalled")
            if f:
                print(k + ": stalled")
            continue
    return out


STALL_WINDOW = None
STALL_TOLERANCE = None


def problem(values, max_loss):
    return None


def run_problems(run, *, max_loss):
    return check(run, max_loss, False)


def print_problems(run, *, max_loss):
    check(run, max_loss, True)
`,
        tests: `import ast as _ast
import contextlib as _contextlib
import inspect as _inspect
import io as _io
import random as _random
import textwrap as _textwrap


def _runs():
    rng = _random.Random(6)
    runs = [{}, {"loss": []}, {"loss": [float("nan")]}, {"loss": [1.0, 1.0, 1.0, 1.0, 1.0]}, {"a": [9.0], "b": [0.5, 0.4]}]
    for _ in range(300):
        run = {}
        for name in rng.sample(["loss", "val_loss", "grad_norm", "lr"], rng.randint(1, 4)):
            count = rng.randint(0, 8)
            base = rng.choice([0.5, 2.0, 50.0])
            slope = rng.choice([0.0, 0.0001, 0.0005, 0.3, -0.2])
            values = [base + slope * i for i in range(count)]
            if count and rng.random() < 0.1:
                values[rng.choice([-1, 0])] = float("nan")
            run[name] = values
        runs.append(run)
    return runs


def _yours():
    return [
        f
        for f in list(globals().values())
        if callable(f) and getattr(getattr(f, "__code__", None), "co_filename", "") == "cleanup.py" and f.__name__ != "check"
    ]


def _tree(func):
    return _ast.parse(_textwrap.dedent(_inspect.getsource(func)))


def test_same_answers_as_check():
    for run in _runs():
        for max_loss in [1.0, 10.0]:
            expect_equal(run_problems(run, max_loss=max_loss), check(run, max_loss, False))


def test_problem():
    expect_equal(problem([], 1.0), None)
    expect_equal(problem([float("nan")], 1.0), "nan")
    expect_equal(problem([0.5, 2.0], 1.0), "diverged")
    expect_equal(problem([0.3, 0.3, 0.3, 0.3, 0.3], 1.0), "stalled")
    expect_equal(problem([0.3, 0.3, 0.3, 0.3], 1.0), None)
    expect_equal(problem([0.5, 0.4], 1.0), None)


def test_named_constants():
    expect_equal((STALL_WINDOW, STALL_TOLERANCE), (5, 0.001))


def test_printing_is_its_own_function():
    printed = _io.StringIO()
    with _contextlib.redirect_stdout(printed):
        print_problems({"loss": [5.0], "lr": [0.1]}, max_loss=1.0)
    expect_equal(printed.getvalue(), "loss: diverged\\n")
    printed = _io.StringIO()
    with _contextlib.redirect_stdout(printed):
        run_problems({"loss": [5.0]}, max_loss=1.0)
    expect_equal(printed.getvalue(), "")


def test_small_functions():
    for func in _yours():
        length = len(_textwrap.dedent(_inspect.getsource(func)).strip().splitlines())
        expect_equal((func.__name__, length <= 12), (func.__name__, True))


def test_no_magic_numbers():
    for func in _yours():
        numbers = [
            node.value
            for node in _ast.walk(_tree(func))
            if isinstance(node, _ast.Constant)
            and isinstance(node.value, (int, float))
            and not isinstance(node.value, bool)
            and node.value not in (0, 1)
        ]
        expect_equal((func.__name__, numbers), (func.__name__, []))


def test_no_flags_stray_prints_or_one_letter_names():
    for func in _yours():
        tree = _tree(func)
        defaults = [d for a in _ast.walk(tree) if isinstance(a, _ast.arguments) for d in a.defaults + a.kw_defaults]
        flags = [d.value for d in defaults if isinstance(d, _ast.Constant) and isinstance(d.value, bool)]
        prints = [n for n in _ast.walk(tree) if isinstance(n, _ast.Call) and isinstance(n.func, _ast.Name) and n.func.id == "print"]
        names = [n.arg for n in _ast.walk(tree) if isinstance(n, _ast.arg)]
        names += [n.id for n in _ast.walk(tree) if isinstance(n, _ast.Name) and isinstance(n.ctx, _ast.Store)]
        short = [name for name in names if len(name) == 1 and name != "_"]
        expect_equal((func.__name__, flags, short), (func.__name__, [], []))
        if func.__name__ != "print_problems":
            expect_equal((func.__name__, len(prints)), (func.__name__, 0))
`,
        concepts: ["design.refactoring", "design.code-smells", "design.functions", "design.naming"],
      },
      solution: `import math

STALL_WINDOW = 5
STALL_TOLERANCE = 0.001


def check(r, m, f):
    # r is the run, m is the max loss, f is whether to print
    out = []
    for k in r:
        v = r[k]
        if len(v) == 0:
            continue
        if v[-1] != v[-1]:
            out.append(k + ": nan")
            if f:
                print(k + ": nan")
            continue
        if v[-1] > m:
            out.append(k + ": diverged")
            if f:
                print(k + ": diverged")
            continue
        if len(v) >= 5 and abs(v[-1] - v[-5]) < 0.001:
            out.append(k + ": stalled")
            if f:
                print(k + ": stalled")
            continue
    return out


def stalled(values):
    """Return whether the last value has barely moved over the window."""
    if len(values) < STALL_WINDOW:
        return False
    return abs(values[-1] - values[-STALL_WINDOW]) < STALL_TOLERANCE


def problem(values, max_loss):
    """Return what is wrong with one metric's values, or None."""
    if not values:
        return None
    if math.isnan(values[-1]):
        return "nan"
    if values[-1] > max_loss:
        return "diverged"
    return "stalled" if stalled(values) else None


def run_problems(run, *, max_loss):
    """Return a line for each metric of run with a problem, in the run's order."""
    found = ((name, problem(values, max_loss)) for name, values in run.items())
    return [f"{name}: {word}" for name, word in found if word is not None]


def print_problems(run, *, max_loss):
    """Print each line that run_problems gives."""
    for line in run_problems(run, max_loss=max_loss):
        print(line)
`,
    },
    {
      id: "releases",
      title: "Releases",
      prompt: [
        "Write the tools that release a new version of the tracker without surprising anyone who depends on it.",
        '`bump(version, changes)` gives the version after a release, by semantic versioning. `version` is `"MAJOR.MINOR.PATCH"`, and `changes` a list of `"fix"`, `"add"` and `"break"`. Any `"break"` raises the major number and sets the other two to 0; otherwise any `"add"` raises the minor number and sets the patch to 0; otherwise the patch goes up by one. It raises `ValueError` for an empty list, for any other change, and for a version that is not three whole numbers joined by dots.',
        '`satisfies(installed, wanted)` says whether `installed` meets the requirement `^wanted`, as a package manager reads it: the same major number, and no older than `wanted`. While the major number is 0 any minor release may break, so then the minor numbers must match too. Compare versions as numbers, never as text: `"1.10.0"` is newer than `"1.9.0"`.',
        "`renamed(old_name, new)` keeps an old name working for a release while callers move to `new`. It returns a function named `old_name` that calls `new` with the same arguments and returns its result, but first warns with a `DeprecationWarning` whose message names both functions, pointing at the caller's line rather than its own. Its docstring starts with a line beginning `Deprecated`, and then carries `new`'s docstring, so `help` shows both.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "release.py",
        starterCode: `import warnings


def bump(version, changes):
    major, minor, patch = version.split(".")
    if "break" in changes:
        return f"{int(major) + 1}.{minor}.{patch}"
    if "add" in changes:
        return f"{major}.{int(minor) + 1}.{patch}"
    return f"{major}.{minor}.{int(patch) + 1}"


def satisfies(installed, wanted):
    return installed >= wanted


def renamed(old_name, new):
    def old(*args, **kwargs):
        warnings.warn(f"{old_name} is deprecated", DeprecationWarning)
        return new(*args, **kwargs)

    return old
`,
        tests: `import warnings as _warnings


def test_bump():
    expect_equal(bump("1.4.2", ["fix"]), "1.4.3")
    expect_equal(bump("1.4.2", ["fix", "add"]), "1.5.0")
    expect_equal(bump("1.4.2", ["add", "break", "fix"]), "2.0.0")
    expect_equal(bump("0.9.9", ["add"]), "0.10.0")


def test_bump_refuses_nonsense():
    for version, changes in [("1.4.2", []), ("1.4.2", ["tweak"]), ("1.4", ["fix"]), ("1.x.2", ["fix"]), ("1.4.2.0", ["fix"])]:
        with expect_raises(ValueError):
            bump(version, changes)


def test_satisfies():
    expect_equal(satisfies("1.10.0", "1.9.0"), True)
    expect_equal(satisfies("1.9.0", "1.10.0"), False)
    expect_equal(satisfies("2.0.0", "1.9.0"), False)
    expect_equal(satisfies("1.4.2", "1.4.2"), True)
    expect_equal(satisfies("1.4.1", "1.4.2"), False)


def test_satisfies_before_one():
    expect_equal(satisfies("0.4.9", "0.4.2"), True)
    expect_equal(satisfies("0.5.0", "0.4.2"), False)


def _tokens(text, lower=True):
    """Return the words of text."""
    words = text.split()
    return [w.lower() for w in words] if lower else words


def test_renamed_still_works_and_warns_at_the_caller():
    split_words = renamed("split_words", _tokens)
    with _warnings.catch_warnings(record=True) as caught:
        _warnings.simplefilter("always")
        result = split_words("Hello World", lower=False)
    expect_equal(result, ["Hello", "World"])
    expect_equal(len(caught), 1)
    expect_equal(caught[0].category, DeprecationWarning)
    message = str(caught[0].message)
    expect_equal("split_words" in message and "_tokens" in message, True)
    expect_equal(caught[0].filename, "tests.py")


def test_renamed_is_documented():
    split_words = renamed("split_words", _tokens)
    expect_equal(split_words.__name__, "split_words")
    expect_equal(split_words.__doc__.splitlines()[0].startswith("Deprecated"), True)
    expect_equal("Return the words of text." in split_words.__doc__, True)
`,
        concepts: ["design.versioning", "design.api-design", "design.docstrings"],
      },
      solution: `import functools
import warnings

CHANGES = ("fix", "add", "break")


def parse(version):
    parts = version.split(".")
    if len(parts) != 3 or not all(part.isdigit() for part in parts):
        raise ValueError(f"a version is MAJOR.MINOR.PATCH, not {version!r}")
    return tuple(int(part) for part in parts)


def bump(version, changes):
    major, minor, patch = parse(version)
    if not changes or any(change not in CHANGES for change in changes):
        raise ValueError(f"changes are some of {CHANGES}, not {changes!r}")
    if "break" in changes:
        return f"{major + 1}.0.0"
    if "add" in changes:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


def satisfies(installed, wanted):
    have, need = parse(installed), parse(wanted)
    same = have[:2] == need[:2] if need[0] == 0 else have[0] == need[0]
    return same and have >= need


def renamed(old_name, new):
    message = f"{old_name} is deprecated; use {new.__name__} instead"

    @functools.wraps(new)
    def old(*args, **kwargs):
        warnings.warn(message, DeprecationWarning, stacklevel=2)
        return new(*args, **kwargs)

    old.__name__ = old_name
    old.__doc__ = f"Deprecated: {message}.\\n\\n{new.__doc__ or ''}"
    return old
`,
    },
    {
      id: "review",
      title: "Review",
      prompt: [
        "Write three tools a team uses around code review.",
        "`tests_the_fix(tests, old, new)` takes a list of test functions, each called with the function to test and returning a true value when it passes, and the function before and after a fix. It returns the names (`__name__`) of the tests that pass on `new` and fail on `old`, in order: the ones that show the fix works. A test that raises counts as failing.",
        '`verdict(comments)` reads review comments, each a string that starts with its weight and a colon, `"blocking: "`, `"question: "` or `"nit: "`, and that may end `" (resolved)"`. It gives `"request changes"` while any blocking comment is unresolved, otherwise `"comment"` while any question is unresolved, and otherwise `"approve"`: a nit never holds a change up. A comment without one of the three weights raises `ValueError`, since its author cannot tell how much it matters.',
        '`plan_pull_requests(changes, limit=400)` splits one large branch into pull requests that are each about one thing. `changes` is a list of `(path, purpose, lines)`, `purpose` one of `"deps"`, `"refactor"`, `"fix"` and `"feature"`, and anything else a `ValueError`. Each purpose gets pull requests of its own, in that order, so that upgrades and refactorings, which change no behaviour, land first and are reviewed apart from new behaviour. Within a purpose, files keep their order and join the current pull request until the next one would take its lines past `limit`; then a new one starts, and a file over the limit on its own goes in one by itself. It returns a list of `(purpose, [paths])`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "review.py",
        starterCode: `def tests_the_fix(tests, old, new):
    return [test.__name__ for test in tests if test(new)]


def verdict(comments):
    return "approve"


def plan_pull_requests(changes, limit=400):
    return [("feature", [path for path, purpose, lines in changes])]
`,
        tests: `def _old(xs):
    return [min(xs)]


def _new(xs):
    return sorted(xs, reverse=True)[:1]


def t_empty(top):
    return top([]) == []


def t_single(top):
    return top([4]) == [4]


def t_highest(top):
    return top([1, 9, 5]) == [9]


def t_lowest_kept(top):
    return top([3, 1]) == [1]


def t_broken(top):
    return top(None) == []


def test_tests_the_fix():
    tests = [t_empty, t_single, t_highest, t_lowest_kept, t_broken]
    expect_equal(tests_the_fix(tests, _old, _new), ["t_empty", "t_highest"])
    expect_equal(tests_the_fix([t_single], _old, _new), [])


def test_verdict():
    expect_equal(verdict([]), "approve")
    expect_equal(verdict(["nit: rename x to scores", "nit: blank line"]), "approve")
    expect_equal(verdict(["question: why 400?", "nit: typo"]), "comment")
    expect_equal(verdict(["blocking: sorted is ascending", "question: why 400?"]), "request changes")
    expect_equal(verdict(["blocking: sorted is ascending (resolved)", "question: why 400? (resolved)"]), "approve")
    expect_equal(verdict(["blocking: off by one (resolved)", "question: why? "]), "comment")


def test_a_comment_needs_a_weight():
    with expect_raises(ValueError):
        verdict(["this is wrong"])
    with expect_raises(ValueError):
        verdict(["nit: fine", "Blocking - fix it"])


CHANGES = [
    ("src/loader.py", "feature", 220),
    ("requirements.txt", "deps", 2),
    ("src/utils.py", "refactor", 150),
    ("tests/test_loader.py", "feature", 160),
    ("src/train.py", "refactor", 300),
    ("src/collate.py", "fix", 12),
    ("tests/test_collate.py", "fix", 20),
    ("docs/loader.md", "feature", 90),
]


def test_one_thing_per_pull_request():
    expect_equal(
        plan_pull_requests(CHANGES),
        [
            ("deps", ["requirements.txt"]),
            ("refactor", ["src/utils.py"]),
            ("refactor", ["src/train.py"]),
            ("fix", ["src/collate.py", "tests/test_collate.py"]),
            ("feature", ["src/loader.py", "tests/test_loader.py"]),
            ("feature", ["docs/loader.md"]),
        ],
    )


def test_large_files_and_other_limits():
    changes = [("a.py", "feature", 500), ("b.py", "feature", 10), ("c.py", "feature", 10)]
    expect_equal(plan_pull_requests(changes), [("feature", ["a.py"]), ("feature", ["b.py", "c.py"])])
    expect_equal(plan_pull_requests(changes, limit=20), [("feature", ["a.py"]), ("feature", ["b.py", "c.py"])])
    expect_equal(plan_pull_requests(changes, limit=15), [("feature", ["a.py"]), ("feature", ["b.py"]), ("feature", ["c.py"])])
    expect_equal(plan_pull_requests([]), [])


def test_unknown_purpose():
    with expect_raises(ValueError):
        plan_pull_requests([("x.py", "misc", 5)])
`,
        concepts: ["design.reviewing", "design.pull-requests"],
      },
      solution: `PURPOSES = ("deps", "refactor", "fix", "feature")
WEIGHTS = ("blocking", "question", "nit")


def _passes(test, func):
    try:
        return bool(test(func))
    except Exception:
        return False


def tests_the_fix(tests, old, new):
    return [test.__name__ for test in tests if _passes(test, new) and not _passes(test, old)]


def verdict(comments):
    unresolved = set()
    for comment in comments:
        weight, colon, _ = comment.partition(": ")
        if not colon or weight not in WEIGHTS:
            raise ValueError(f"a comment starts with one of {WEIGHTS}: {comment!r}")
        if not comment.endswith(" (resolved)"):
            unresolved.add(weight)
    if "blocking" in unresolved:
        return "request changes"
    if "question" in unresolved:
        return "comment"
    return "approve"


def plan_pull_requests(changes, limit=400):
    for path, purpose, lines in changes:
        if purpose not in PURPOSES:
            raise ValueError(f"{path}: a purpose is one of {PURPOSES}, not {purpose!r}")
    plan = []
    for purpose in PURPOSES:
        paths, total = [], 0
        for path, kind, lines in changes:
            if kind != purpose:
                continue
            if paths and total + lines > limit:
                plan.append((purpose, paths))
                paths, total = [], 0
            paths.append(path)
            total += lines
        if paths:
            plan.append((purpose, paths))
    return plan
`,
    },
    {
      id: "documentation",
      title: "Documentation",
      prompt: [
        "Write a checker a project runs on every pull request, so that its documentation cannot quietly rot.",
        "`doc_problems(source)` reads a module's source and returns its problems as strings, sorted by line number and then by text, each starting with its line and a colon:",
        '- each public function or class at the top level of the module, one whose name does not start with `_`, that has no docstring: `"10: spread has no docstring"`, with the line of its `def` or `class`;\n- each whose docstring\'s first line does not end with a full stop: `"17: Run\'s summary does not end with a full stop"`;\n- each comment that mentions `TODO` without an owner in brackets straight after it, as `TODO(arnav)` has: `"11: TODO with no owner"`;\n- and each other comment whose text, without its `#` and the spaces around it, is a single line of Python that `ast.parse` reads as an assignment or a call: `"13: commented-out code"`, since version control keeps old code.',
        "Use `ast` for the definitions, and `tokenize` for the comments, so that a `#` inside a string is not taken for one.",
        '`record_problems(text)` checks a decision record written in Markdown. Its first line that is not blank is a title starting `# `, or the problems start with `"missing title"`. It needs the headings `## Status`, `## Context`, `## Decision` and `## Consequences`: then come `"missing Status"` and so on for each one absent, in that order, and `"sections out of order"` if those present are not in it. Last, the status, the first line that is not blank after `## Status`, must be `Proposed`, `Accepted`, `Deprecated`, or `Superseded by` and a record\'s number, or `"bad status"` ends the list.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "docs_check.py",
        starterCode: `import ast

SECTIONS = ["Status", "Context", "Decision", "Consequences"]


def doc_problems(source):
    problems = []
    for node in ast.parse(source).body:
        if isinstance(node, ast.FunctionDef) and ast.get_docstring(node) is None:
            problems.append(f"{node.lineno}: {node.name} has no docstring")
    return problems


def record_problems(text):
    return [f"missing {name}" for name in SECTIONS if f"## {name}" not in text]
`,
        tests: `SOURCE = '''"""Tools for runs."""
import math


def mean(xs):
    """Return the mean of xs."""
    return sum(xs) / len(xs)


def spread(xs):
    # TODO: use statistics.pstdev
    m = mean(xs)
    # m = sum(xs) / len(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / len(xs))


class Run:
    """A run's metrics"""

    def log(self, value):
        pass


def _helper():
    return "# not a comment = 1"


def plot(xs):
    """Plot xs.

    Draws a line.
    """
    # TODO(arnav): add axis labels
    # Both axes are linear.
    print(xs)  # print(len(xs))
'''


def test_doc_problems():
    expect_equal(
        doc_problems(SOURCE),
        [
            "10: spread has no docstring",
            "11: TODO with no owner",
            "13: commented-out code",
            "17: Run's summary does not end with a full stop",
            "35: commented-out code",
        ],
    )


def test_clean_source():
    expect_equal(doc_problems('def f():\\n    """Return 1."""\\n    return 1\\n'), [])
    expect_equal(doc_problems(""), [])
    expect_equal(doc_problems('def _private():\\n    return "TODO"\\n'), [])


GOOD = """# 7. Store checkpoints as safetensors

## Status

Superseded by 12

## Context

Loading a pickle runs whatever code it holds.

## Decision

Save and load weights with safetensors.

## Consequences

Loading is safe; old checkpoints need converting.
"""


def test_a_good_record():
    expect_equal(record_problems(GOOD), [])
    expect_equal(record_problems(GOOD.replace("Superseded by 12", "Accepted")), [])


def test_missing_and_out_of_order():
    text = """# 3. Log to CSV

## Context

Runs need logs.

## Status

Accepted

## Decision

Write CSV.
"""
    expect_equal(record_problems(text), ["missing Consequences", "sections out of order"])


def test_bad_status_and_title():
    expect_equal(record_problems(GOOD.replace("Superseded by 12", "Superseded")), ["bad status"])
    expect_equal(record_problems(GOOD.replace("Superseded by 12", "Done")), ["bad status"])
    expect_equal(record_problems(GOOD.replace("# 7. Store", "Store")), ["missing title"])
    expect_equal(record_problems(""), ["missing title", "missing Status", "missing Context", "missing Decision", "missing Consequences"])
`,
        concepts: ["design.docstrings", "design.comments", "design.decision-records"],
      },
      solution: `import ast
import io
import re
import tokenize

SECTIONS = ["Status", "Context", "Decision", "Consequences"]
STATUS = re.compile(r"Proposed|Accepted|Deprecated|Superseded by \\d+")
OWNED = re.compile(r"TODO\\(\\w+\\)")


def _definitions(tree):
    problems = []
    for node in tree.body:
        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) or node.name.startswith("_"):
            continue
        doc = ast.get_docstring(node)
        if doc is None:
            problems.append((node.lineno, f"{node.name} has no docstring"))
        elif not doc.splitlines()[0].rstrip().endswith("."):
            problems.append((node.lineno, f"{node.name}'s summary does not end with a full stop"))
    return problems


def _is_code(text):
    try:
        body = ast.parse(text).body
    except SyntaxError:
        return False
    if len(body) != 1:
        return False
    statement = body[0]
    return isinstance(statement, (ast.Assign, ast.AugAssign)) or (
        isinstance(statement, ast.Expr) and isinstance(statement.value, ast.Call)
    )


def _comments(source):
    problems = []
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if token.type != tokenize.COMMENT:
            continue
        line, text = token.start[0], token.string.lstrip("#").strip()
        if "TODO" in text and not OWNED.search(text):
            problems.append((line, "TODO with no owner"))
        elif _is_code(text):
            problems.append((line, "commented-out code"))
    return problems


def doc_problems(source):
    found = _definitions(ast.parse(source)) + _comments(source)
    return [f"{line}: {text}" for line, text in sorted(found)]


def record_problems(text):
    lines = [line.strip() for line in text.splitlines()]
    filled = [line for line in lines if line]
    problems = [] if filled and filled[0].startswith("# ") else ["missing title"]
    found = [line[3:] for line in lines if line.startswith("## ") and line[3:] in SECTIONS]
    problems += [f"missing {name}" for name in SECTIONS if name not in found]
    if found != [name for name in SECTIONS if name in found]:
        problems.append("sections out of order")
    if "Status" in found:
        after = lines[lines.index("## Status") + 1 :]
        status = next((line for line in after if line), "")
        if not STATUS.fullmatch(status):
            problems.append("bad status")
    return problems
`,
    },
  ],
};
