import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Testing, profiling and debugging: six programs, each
 * marked by its tests, as the module's code questions are: doubles, mocks
 * and a retry with a fake clock, a property tester with its shrinker,
 * coverage, mutants and a coverage-guided fuzzer from sys.settrace, the
 * frames of a crash, a conditional breakpoint and a hung job's stacks, flame
 * graphs, memory and leaks, and benchmarks, logging and order-dependent
 * tests. Every value the tests expect was worked out by the model programs
 * in Python 3.14, and tests/unit/capstone.test.ts runs them again.
 */
export const software5: CapstoneSpec = {
  id: "software-5",
  kind: "mini",
  title: "Doubles, properties, coverage, debuggers, profiles and benchmarks",
  module: "software-5",
  closes: [
    "test.levels",
    "test.doubles",
    "test.mocks",
    "test.properties",
    "test.hypothesis",
    "test.coverage",
    "test.mutation",
    "test.fuzzing",
    "test.pdb",
    "test.post-mortem",
    "test.hangs",
    "test.cprofile",
    "test.sampling-profilers",
    "test.memory-profiling",
    "test.leaks",
    "test.benchmarks",
    "test.microbenchmarks",
    "test.logging",
    "test.flaky",
  ],
  minutes: 180,
  dek: "Write the tools behind testing and debugging yourself: doubles and a retry tested without the network, a property tester and its shrinker, coverage, mutants and a guided fuzzer, the frames of a crash, flame graphs and leaks, and benchmarks, logs and tests that only pass in order.",
  brief: [
    "This mini-capstone closes the Testing, profiling and debugging module. It asks you to write, unaided, six Python programs that build the module's tools from the ground up: the doubles a test passes in, a property tester, coverage and a fuzzer, the pieces of a debugger, profiles of time and memory, and fair benchmarks with logs and tests you can trust.",
    "There are six parts:",
    "1. **Doubles and mocks.** A fake clock, a retry with backoff tested through mocks, where to patch, and what kind of test a test is.\n2. **Properties and shrinking.** A property tester with a seeded generator, the two facts a sort must keep, and shrinking a failing number and list.\n3. **Coverage, mutants and fuzzing.** The lines a call runs, from `sys.settrace`, mutants killed and surviving, and a fuzzer guided by new lines to a crash.\n4. **Debugging.** The frames a crash leaves, a conditional breakpoint, the straggler of a hung job, and where a faulthandler dump says the main thread waits.\n5. **Profiles and memory.** A flame graph from samples, own time from cumulative time, memory now and at the peak, what is still alive, and cProfile's most called function.\n6. **Benchmarks, logs and flaky tests.** A summary and a verdict on two versions, a fair order of runs, which messages logging keeps, a logger set up once, and the tests that pass only in order.",
    "Set aside about three hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "doubles",
      title: "Doubles and mocks",
      prompt: [
        "Write the doubles and the retry logic a training script's data client needs, so that its tests never touch the network or wait for a real clock.",
        "`FakeClock(start=0.0)` is a fake clock set by hand: `now()` gives its time, `advance(seconds)` moves it on, and `sleep(seconds)` does the same, so that it can be passed wherever a sleep function is wanted.",
        "`fetch_with_retry(get, url, attempts, sleep)` returns `get(url)`. If that raises `ConnectionError`, it calls `sleep` with 1 second, then 2, then 4 and so on, doubling each time, and tries again, making at most `attempts` calls of `get` in all; if the last call fails too, its `ConnectionError` passes on. Any other exception passes on at once, without a retry. The tests pass in `unittest.mock` objects and your `FakeClock`.",
        '`patch_target(user, source, name, imported)` gives the target to hand to `mock.patch` when module `user` uses the function `name` from module `source`: `imported` is `"from"` when `user` does `from source import name`, and `"import"` when it does `import source`.',
        '`level_of(touches)` says what kind of test a test is, from the set of things it touches: `"end-to-end"` if the set holds `"whole program"`, otherwise `"integration"` if it holds any of `"files"`, `"database"`, `"network"` or `"another module"`, and otherwise `"unit"`.',
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "doubles.py",
        starterCode: `class FakeClock:
    def __init__(self, start=0.0):
        self.time = start

    def now(self):
        return 0.0

    def advance(self, seconds):
        pass

    def sleep(self, seconds):
        pass


def fetch_with_retry(get, url, attempts, sleep):
    return get(url)


def patch_target(user, source, name, imported):
    return ""


def level_of(touches):
    return "unit"
`,
        tests: `from unittest import mock as _mock


def test_fake_clock():
    clock = FakeClock(100.0)
    expect_equal(clock.now(), 100.0)
    clock.advance(2.5)
    clock.sleep(1.5)
    expect_equal(clock.now(), 104.0)
    expect_equal(FakeClock().now(), 0.0)


def test_first_try():
    get = _mock.Mock(return_value={"ok": True})
    sleep = _mock.Mock()
    expect_equal(fetch_with_retry(get, "/status", 3, sleep), {"ok": True})
    get.assert_called_once_with("/status")
    expect_equal(sleep.call_count, 0)


def test_retries_with_backoff():
    get = _mock.Mock(side_effect=[ConnectionError("a"), ConnectionError("b"), ConnectionError("c"), "page"])
    clock = FakeClock()
    expect_equal(fetch_with_retry(get, "/data", 5, clock.sleep), "page")
    expect_equal(get.call_count, 4)
    expect_equal(clock.now(), 1 + 2 + 4)


def test_gives_up_with_the_last_error():
    get = _mock.Mock(side_effect=[ConnectionError("first"), ConnectionError("second")])
    sleep = _mock.Mock()
    try:
        fetch_with_retry(get, "/x", 2, sleep)
        raise AssertionError("no error")
    except ConnectionError as error:
        expect_equal(str(error), "second")
    expect_equal([c.args for c in sleep.call_args_list], [(1,)])


def test_other_errors_are_not_retried():
    get = _mock.Mock(side_effect=ValueError("bad url"))
    sleep = _mock.Mock()
    with expect_raises(ValueError):
        fetch_with_retry(get, "x", 4, sleep)
    expect_equal((get.call_count, sleep.call_count), (1, 0))


def test_patch_targets():
    expect_equal(patch_target("report", "api", "fetch", "from"), "report.fetch")
    expect_equal(patch_target("report", "api", "fetch", "import"), "api.fetch")
    expect_equal(patch_target("train", "data.loader", "load", "import"), "data.loader.load")


def test_levels():
    expect_equal(level_of({"function"}), "unit")
    expect_equal(level_of(set()), "unit")
    expect_equal(level_of({"function", "files"}), "integration")
    expect_equal(level_of({"another module"}), "integration")
    expect_equal(level_of({"whole program", "network", "files"}), "end-to-end")
`,
        concepts: ["test.levels", "test.doubles", "test.mocks"],
      },
      solution: `class FakeClock:
    def __init__(self, start=0.0):
        self.time = start

    def now(self):
        return self.time

    def advance(self, seconds):
        self.time += seconds

    def sleep(self, seconds):
        self.advance(seconds)


def fetch_with_retry(get, url, attempts, sleep):
    delay = 1
    for attempt in range(attempts):
        try:
            return get(url)
        except ConnectionError:
            if attempt == attempts - 1:
                raise
            sleep(delay)
            delay *= 2


def patch_target(user, source, name, imported):
    if imported == "from":
        return f"{user}.{name}"
    return f"{source}.{name}"


def level_of(touches):
    if "whole program" in touches:
        return "end-to-end"
    if touches & {"files", "database", "network", "another module"}:
        return "integration"
    return "unit"
`,
    },
    {
      id: "properties",
      title: "Properties and shrinking",
      prompt: [
        "Write the core of a property-based tester, as Hypothesis does it, without Hypothesis.",
        "`check_property(prop, generate, runs, seed)` makes one generator, `random.Random(seed)`, then `runs` times makes an input `x = generate(rng)` and checks `prop(x)`. It returns the first input for which the property is false or raises an exception, or `None` if every input passes.",
        "`is_sort_of(original, result)` is the property a sort must have, and one fact alone is not enough: `result` is in order, and holds exactly the items of `original`, as many times each.",
        "`shrink_int(n, fails)` takes a whole number `n` for which `fails(n)` is true and shrinks it towards zero. It tries, in this order, `0`, `int(n / 2)`, and `n` one step nearer zero, and moves to the first candidate that is nearer zero than `n` and still fails. It repeats until no candidate does, and returns the number it reached.",
        "`shrink_list(xs, fails)` shrinks a failing list of whole numbers. It repeats two kinds of step until neither changes anything. First, it tries removing each item in turn, from the first, and keeps the first removal that still fails, then starts again. Only when no removal fails does it go through the items in order, shrinking each with `shrink_int`, where a value fails if the list with that item replaced by it fails, and keeping each change. It returns the shrunk list, and never changes `xs` itself.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "properties.py",
        starterCode: `import random
from collections import Counter


def check_property(prop, generate, runs, seed):
    return None


def is_sort_of(original, result):
    return True


def shrink_int(n, fails):
    return n


def shrink_list(xs, fails):
    return list(xs)
`,
        tests: `import random as _random


def test_finds_the_first_failure():
    def generate(rng):
        return rng.randint(0, 1000)

    rng = _random.Random(4)
    first = next(x for x in (generate(rng) for _ in range(100)) if x % 7 == 3)
    expect_equal(check_property(lambda x: x % 7 != 3, generate, 100, 4), first)


def test_a_property_that_holds():
    expect_equal(check_property(lambda xs: sorted(sorted(xs)) == sorted(xs), lambda r: [r.random() for _ in range(5)], 50, 1), None)


def test_an_error_counts_as_a_failure():
    expect_equal(check_property(lambda x: 10 // x > 0, lambda r: r.choice([5, 0, 2]), 30, 0) == 0, True)


def test_a_sort_is_checked_for_order_and_items():
    expect_equal(is_sort_of([3, 1, 2, 1], [1, 1, 2, 3]), True)
    expect_equal(is_sort_of([3, 1, 2, 1], [1, 2, 3]), False)
    expect_equal(is_sort_of([3, 1, 2], [1, 3, 2]), False)
    expect_equal(is_sort_of([], []), True)


def test_shrinks_an_int_towards_zero():
    expect_equal(shrink_int(1000, lambda n: n >= 37), 37)
    expect_equal(shrink_int(-500, lambda n: n <= -12), -12)
    expect_equal(shrink_int(99, lambda n: n % 2 == 1), 49)
    expect_equal(shrink_int(64, lambda n: True), 0)


def test_shrinks_a_list():
    expect_equal(shrink_list([3, 8, 5, 9], lambda xs: sum(xs) > 10), [2, 9])
    expect_equal(shrink_list([40, -7, 13, 2], lambda xs: any(x < 0 for x in xs)), [-1])
    expect_equal(shrink_list([5, 3, 9, 1], lambda xs: len(xs) >= 2 and xs[0] > xs[1]), [1, 0])


def test_leaves_a_minimal_list_alone():
    expect_equal(shrink_list([0], lambda xs: len(xs) == 1), [0])
`,
        concepts: ["test.properties", "test.hypothesis"],
      },
      solution: `import random
from collections import Counter


def check_property(prop, generate, runs, seed):
    rng = random.Random(seed)
    for _ in range(runs):
        x = generate(rng)
        try:
            holds = prop(x)
        except Exception:
            holds = False
        if not holds:
            return x
    return None


def is_sort_of(original, result):
    in_order = all(a <= b for a, b in zip(result, result[1:]))
    return in_order and Counter(original) == Counter(result)


def shrink_int(n, fails):
    while True:
        for candidate in (0, int(n / 2), n - 1 if n > 0 else n + 1):
            if abs(candidate) < abs(n) and fails(candidate):
                n = candidate
                break
        else:
            return n


def shrink_list(xs, fails):
    xs = list(xs)
    changed = True
    while changed:
        changed = False
        for i in range(len(xs)):
            smaller = xs[:i] + xs[i + 1 :]
            if fails(smaller):
                xs = smaller
                changed = True
                break
        if changed:
            continue
        for i in range(len(xs)):
            k = shrink_int(xs[i], lambda v: fails(xs[:i] + [v] + xs[i + 1 :]))
            if k != xs[i]:
                xs = xs[:i] + [k] + xs[i + 1 :]
                changed = True
    return xs
`,
    },
    {
      id: "coverage",
      title: "Coverage, mutants and fuzzing",
      prompt: [
        "Build the three measures of how good tests are from `sys.settrace`: which lines run, which mutants survive, and a fuzzer that follows new lines to a crash.",
        "`lines_run(func, *args)` calls `func(*args)` with a trace function and returns the sorted list of `func`'s own lines that ran, counting the `def` line as 0. Lines of other functions it calls do not count. Tracing stops however the call ends, and an exception from `func` passes on.",
        "`run_mutants(mutants, tests)` takes a dict from a mutant's name to the mutant, a function, and a list of tests, each a function that takes an implementation and raises if it is wrong. A mutant is killed if any test raises any exception for it, and survives otherwise. Return a pair of sorted lists of names: killed, then survived.",
        "`guided_fuzz(target, seed, rounds, rng, alphabet)` is a coverage-guided fuzzer. Its corpus starts as `[seed]`, a bytes value. Each round, it picks a parent with `rng.choice(corpus)`, makes a child with `mutate(parent, rng, alphabet)`, which is given, and runs `target(child)` under `lines_run`. If the target raises, return the child that crashed it. If the run reached a line of `target` that no earlier run did, add the child to the corpus. After `rounds` rounds without a crash, return `None`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "coverage_fuzz.py",
        starterCode: `import sys


def mutate(data, rng, alphabet):
    """Given: one byte of data, chosen at random, replaced by a random byte from alphabet."""
    data = bytearray(data)
    data[rng.randrange(len(data))] = rng.choice(alphabet)
    return bytes(data)


def lines_run(func, *args):
    func(*args)
    return []


def run_mutants(mutants, tests):
    return [], sorted(mutants)


def guided_fuzz(target, seed, rounds, rng, alphabet):
    return None
`,
        tests: `import random as _random
import sys as _sys


def grade(score):
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    return "C"


def explode(n):
    total = 0
    for k in range(n):
        total += 10 // (k - 2)
    return total


def test_lines_of_one_call():
    expect_equal(lines_run(grade, 95), [1, 2])
    expect_equal(lines_run(grade, 80), [1, 3, 4])
    expect_equal(lines_run(grade, 10), [1, 3, 5])


def test_tracing_stops_after_an_error():
    with expect_raises(ZeroDivisionError):
        lines_run(explode, 5)
    expect_equal(_sys.gettrace(), None)


def clamp(x, low, high):
    return max(low, min(x, high))


def test_mutants_killed_and_surviving():
    mutants = {
        "min to max": lambda x, low, high: max(low, max(x, high)),
        "drops low": lambda x, low, high: min(x, high),
        "swaps": lambda x, low, high: max(high, min(x, low)),
        "same": lambda x, low, high: min(high, max(x, low)),
    }

    def test_inside(f):
        assert f(5, 0, 10) == 5

    def test_above(f):
        assert f(15, 0, 10) == 10

    killed, survived = run_mutants(mutants, [test_inside, test_above])
    expect_equal(killed, ["min to max", "swaps"])
    expect_equal(survived, ["drops low", "same"])


def test_a_mutant_that_crashes_is_killed():
    killed, survived = run_mutants({"crash": lambda x, low, high: 1 / 0}, [lambda f: f(1, 0, 2)])
    expect_equal((killed, survived), (["crash"], []))


def deep(data):
    if data[0:1] == b"f":
        if data[1:2] == b"u":
            if data[2:3] == b"z":
                if data[3:4] == b"z":
                    if data[4:5] == b"e":
                        raise RuntimeError("found it")
    return len(data)


def test_guided_fuzzing_finds_the_crash():
    found = guided_fuzz(deep, b"aaaaaa", 20000, _random.Random(7), b"abcdefuz")
    expect_equal(found is not None and found[:5], b"fuzze")
    with expect_raises(RuntimeError):
        deep(found)


def test_no_crash_to_find():
    expect_equal(guided_fuzz(deep, b"aaaaaa", 300, _random.Random(1), b"ab"), None)
`,
        concepts: ["test.coverage", "test.mutation", "test.fuzzing"],
      },
      solution: `import sys


def mutate(data, rng, alphabet):
    """Given: one byte of data, chosen at random, replaced by a random byte from alphabet."""
    data = bytearray(data)
    data[rng.randrange(len(data))] = rng.choice(alphabet)
    return bytes(data)


def lines_run(func, *args):
    code = func.__code__
    seen = set()

    def tracer(frame, event, arg):
        if frame.f_code is not code:
            return None
        if event == "line":
            seen.add(frame.f_lineno - code.co_firstlineno)
        return tracer

    sys.settrace(tracer)
    try:
        func(*args)
    finally:
        sys.settrace(None)
    return sorted(seen)


def run_mutants(mutants, tests):
    killed, survived = [], []
    for name, mutant in mutants.items():
        for test in tests:
            try:
                test(mutant)
            except Exception:
                killed.append(name)
                break
        else:
            survived.append(name)
    return sorted(killed), sorted(survived)


def guided_fuzz(target, seed, rounds, rng, alphabet):
    corpus = [seed]
    reached = set()
    for _ in range(rounds):
        child = mutate(rng.choice(corpus), rng, alphabet)
        try:
            lines = lines_run(target, child)
        except Exception:
            return child
        if not set(lines) <= reached:
            reached |= set(lines)
            corpus.append(child)
    return None
`,
    },
    {
      id: "debugging",
      title: "Debugging",
      prompt: [
        "Write three tools a debugger is made of: the frames a crash leaves, a conditional breakpoint, and reading the stacks of a hung job.",
        "`frames_at_crash(func, *args)` calls `func(*args)`. If it raises, return the frames of the traceback from `func`'s own frame inwards, outermost first, each as a pair: the function's name, and a dict of its local variables, leaving out any whose name starts with `__`. If it does not raise, return an empty list.",
        "`stop_values(func, args, line, name, condition)` calls `func(*args)`, and each time line `line` of `func` is about to run, counting the `def` line as 0, passes a dict of `func`'s local variables at that moment to `condition`. When the condition is true, it records the value of the local `name`, or `None` if it is not set yet. Return the values in order, and remove the trace function afterwards, even if `func` raises.",
        "`stragglers(stacks)` takes a dict from each process's id to its Python stack, a list of function names, outermost first, as py-spy dump read them from a job that has stopped making progress. Most processes wait in the same innermost function. Return the sorted ids of those whose innermost function differs from the most common one, or an empty list if all agree.",
        "`waiting_at(dump, file)` reads a faulthandler dump, which lists each thread's frames most recent call first, the main thread's block starting `Current thread`, and each frame as `File \"<path>\", line <number> in <function>`. Return the main thread's most recent frame in `file` as a pair, the line number as an int and the function's name, or `None` if the main thread has no frame in that file.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "debugging.py",
        starterCode: `import sys
import traceback


def frames_at_crash(func, *args):
    return []


def stop_values(func, args, line, name, condition):
    return []


def stragglers(stacks):
    return []


def waiting_at(dump, file):
    return None
`,
        tests: `import sys as _sys


def to_float(cell):
    return float(cell)


def parse(line):
    cells = line.split(",")
    return [to_float(c) for c in cells]


def load(text):
    rows = []
    for line in text.splitlines():
        rows.append(parse(line))
    return rows


def test_frames_outermost_first():
    frames = frames_at_crash(load, "1,2\\n3,x")
    expect_equal([name for name, _ in frames], ["load", "parse", "to_float"])
    expect_equal(frames[0][1], {"text": "1,2\\n3,x", "rows": [[1.0, 2.0]], "line": "3,x"})
    expect_equal(frames[1][1]["cells"], ["3", "x"])
    expect_equal(frames[2][1], {"cell": "x"})


def test_no_crash_no_frames():
    expect_equal(frames_at_crash(load, "1,2"), [])


def running(xs):
    total = 0
    for x in xs:
        total += x
    return total


def test_a_conditional_breakpoint():
    expect_equal(stop_values(running, ([5, 1, 7, 2],), 3, "total", lambda v: v["x"] > 1), [0, 6, 13])
    expect_equal(stop_values(running, ([5, 1, 7, 2],), 3, "x", lambda v: v["total"] >= 6), [7, 2])
    expect_equal(stop_values(running, ([],), 3, "x", lambda v: True), [])


def test_the_breakpoint_is_removed_after_an_error():
    with expect_raises(TypeError):
        stop_values(running, ([1, "a"],), 3, "x", lambda v: True)
    expect_equal(_sys.gettrace(), None)


def test_the_straggler():
    stacks = {
        11: ["main", "train_step", "all_reduce"],
        12: ["main", "train_step", "all_reduce"],
        13: ["main", "load_batch", "read_shard"],
        14: ["main", "train_step", "all_reduce"],
    }
    expect_equal(stragglers(stacks), [13])
    stacks[15] = ["main", "save", "write"]
    expect_equal(stragglers(stacks), [13, 15])
    expect_equal(stragglers({1: ["main", "wait"], 2: ["main", "wait"]}), [])


DUMP = """Thread 0x00007f2b8c9ff6c0 [loader] (most recent call first):
  File "/usr/lib/python3.14/queue.py", line 199 in get
  File "/app/loader.py", line 52 in next_shard

Current thread 0x00007f2b9d8c4740 [python] (most recent call first):
  File "/usr/lib/python3.14/threading.py", line 369 in wait
  File "/usr/lib/python3.14/queue.py", line 199 in get
  File "/app/train.py", line 77 in fetch
  File "/app/train.py", line 104 in train_step
  File "/app/train.py", line 140 in <module>
"""


def test_where_the_main_thread_waits():
    expect_equal(waiting_at(DUMP, "/app/train.py"), (77, "fetch"))
    expect_equal(waiting_at(DUMP, "/usr/lib/python3.14/queue.py"), (199, "get"))
    expect_equal(waiting_at(DUMP, "/app/loader.py"), None)
`,
        concepts: ["test.pdb", "test.post-mortem", "test.hangs"],
      },
      solution: `import sys
import traceback


def frames_at_crash(func, *args):
    try:
        func(*args)
    except Exception as error:
        frames = []
        for frame, line in traceback.walk_tb(error.__traceback__.tb_next):
            names = {k: v for k, v in frame.f_locals.items() if not k.startswith("__")}
            frames.append((frame.f_code.co_name, names))
        return frames
    return []


def stop_values(func, args, line, name, condition):
    code = func.__code__
    seen = []

    def tracer(frame, event, arg):
        if frame.f_code is not code:
            return None
        if event == "line" and frame.f_lineno - code.co_firstlineno == line:
            values = dict(frame.f_locals)
            if condition(values):
                seen.append(values.get(name))
        return tracer

    sys.settrace(tracer)
    try:
        func(*args)
    finally:
        sys.settrace(None)
    return seen


def stragglers(stacks):
    if not stacks:
        return []
    innermost = [stack[-1] for stack in stacks.values()]
    common = max(set(innermost), key=innermost.count)
    return sorted(pid for pid, stack in stacks.items() if stack[-1] != common)


def waiting_at(dump, file):
    current = False
    for line in dump.splitlines():
        if line.startswith("Current thread"):
            current = True
        elif line.startswith("Thread"):
            current = False
        elif current and f'File "{file}"' in line:
            number, function = line.split(", line ")[1].split(" in ")
            return int(number), function.strip()
    return None
`,
    },
    {
      id: "profiles",
      title: "Profiles and memory",
      prompt: [
        "Read profiles of time and memory, and find what keeps objects alive.",
        "`flame(samples)` builds a flame graph from a sampler's stacks, each a list of function names, outermost first. Return a dict from each frame's path, its names joined by `;` such as `\"main;train;step\"`, to a pair: its width, the number of samples that pass through it, and its own time, the number of samples in which it is the innermost frame.",
        "`own_times(cumtimes, calls)` takes each function's cumtime, in a dict, and a dict from each function to the list of functions it calls, each of which is called by it alone. Return a dict from every function to its tottime, its cumtime less the cumtimes of the functions it calls, rounded to 6 decimal places.",
        '`memory(events)` replays allocations: each event is `("alloc", name, size)` or `("free", name)`, freeing what that name was given. Return a pair: the size still allocated at the end, and the peak, the most that was ever allocated at once.',
        "`retained(make, steps)` calls `make()` `steps` times, each call returning a new object, and keeps only a weak reference to each. After running the cyclic garbage collector, it returns how many of the objects are still alive: those something else still refers to.",
        "`most_called(func, *args)` profiles `func(*args)` with `cProfile.Profile` and returns the name of the Python function called most often, built-ins left out; when two are called equally often, the name that comes first alphabetically.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "profiles.py",
        starterCode: `import cProfile
import gc
import pstats
import weakref


def flame(samples):
    return {}


def own_times(cumtimes, calls):
    return dict(cumtimes)


def memory(events):
    return 0, 0


def retained(make, steps):
    return 0


def most_called(func, *args):
    return func.__name__
`,
        tests: `class _Batch:
    def __init__(self):
        self.partner = None


_kept = []


def test_a_flame_graph():
    samples = [["main", "load"], ["main", "train", "step"], ["main", "train", "step"], ["main", "train"], ["main"]]
    expect_equal(
        flame(samples),
        {"main": (5, 1), "main;load": (1, 1), "main;train": (3, 1), "main;train;step": (2, 2)},
    )


def test_the_same_name_in_two_places():
    frames = flame([["main", "a", "log"], ["main", "b", "log"], ["main", "b", "log"]])
    expect_equal((frames["main;a;log"], frames["main;b;log"]), ((1, 1), (2, 2)))
    expect_equal(flame([]), {})


def test_own_times():
    cumtimes = {"main": 10.0, "load": 2.5, "train": 7.0, "step": 6.25}
    calls = {"main": ["load", "train"], "train": ["step"]}
    expect_equal(own_times(cumtimes, calls), {"main": 0.5, "load": 2.5, "train": 0.75, "step": 6.25})


def test_memory_now_and_at_the_peak():
    events = [("alloc", "batch", 400), ("alloc", "acts", 300), ("free", "batch"), ("alloc", "grads", 200), ("free", "acts")]
    expect_equal(memory(events), (200, 700))
    expect_equal(memory([]), (0, 0))
    expect_equal(memory([("alloc", "a", 5), ("free", "a"), ("alloc", "b", 3)]), (3, 5))


def test_nothing_retained():
    expect_equal(retained(_Batch, 10), 0)


def test_cycles_are_collected():
    def make():
        a, b = _Batch(), _Batch()
        a.partner, b.partner = b, a
        return a

    expect_equal(retained(make, 5), 0)


def test_a_list_that_only_grows():
    def make():
        b = _Batch()
        _kept.append(b)
        return b

    expect_equal(retained(make, 7), 7)


def test_a_cache_of_the_last_three():
    recent = []

    def make():
        b = _Batch()
        recent.append(b)
        del recent[:-3]
        return b

    expect_equal(retained(make, 8), 3)


def _leaf(x):
    return x * 2


def _branch(xs):
    return [_leaf(x) for x in xs]


def _tree(rows):
    return [_branch(r) for r in rows]


def _fib(n):
    return n if n < 2 else _fib(n - 1) + _fib(n - 2)


def _report(n):
    return [_fib(n), _tree([[1, 2], [3]])]


def test_most_called():
    expect_equal(most_called(_tree, [[1, 2], [3, 4, 5]]), "_leaf")
    expect_equal(most_called(_report, 6), "_fib")
    expect_equal(most_called(_tree, []), "_tree")
`,
        concepts: ["test.cprofile", "test.sampling-profilers", "test.memory-profiling", "test.leaks"],
      },
      solution: `import cProfile
import gc
import pstats
import weakref


def flame(samples):
    frames = {}
    for stack in samples:
        for depth in range(1, len(stack) + 1):
            path = ";".join(stack[:depth])
            width, own = frames.get(path, (0, 0))
            frames[path] = (width + 1, own + (depth == len(stack)))
    return frames


def own_times(cumtimes, calls):
    return {
        name: round(cumtime - sum(cumtimes[callee] for callee in calls.get(name, [])), 6)
        for name, cumtime in cumtimes.items()
    }


def memory(events):
    sizes = {}
    current = peak = 0
    for event in events:
        if event[0] == "alloc":
            _, name, size = event
            sizes[name] = size
            current += size
            peak = max(peak, current)
        else:
            current -= sizes.pop(event[1])
    return current, peak


def retained(make, steps):
    watches = [weakref.ref(make()) for _ in range(steps)]
    gc.collect()
    return sum(w() is not None for w in watches)


def most_called(func, *args):
    profiler = cProfile.Profile()
    profiler.enable()
    try:
        func(*args)
    finally:
        profiler.disable()
    counts = {}
    for (file, line, name), (primitive, total, own, cumulative, callers) in pstats.Stats(profiler).stats.items():
        if file != "~":
            counts[name] = total
    return min(counts, key=lambda name: (-counts[name], name))
`,
    },
    {
      id: "benchmarks-and-logs",
      title: "Benchmarks, logs and flaky tests",
      prompt: [
        "Judge benchmarks fairly, set logging up so it can be trusted, and find tests that pass only because of another.",
        '`summary(times, warmup)` leaves out the first `warmup` timings and returns a dict of the rest\'s `"min"`, `"median"` and `"spread"`, the largest less the smallest.',
        '`verdict(old, new)` compares two versions\' timings, warm-up already left out. The speed-up is the median of `old` over the median of `new`, rounded to 2 places. Return the pair `("unclear", speed-up)` if the medians differ by no more than half the larger of the two spreads; otherwise `("faster", speed-up)` if `new`\'s median is the smaller, and `("slower", speed-up)` if it is the larger.',
        "`run_order(versions, repeats)` gives the order to time them in so that drift falls on all alike: the versions in turn, `repeats` rounds of them.",
        "`kept(level, own, parent, handler)` says whether logging keeps a message of level `level`, a number, logged on a logger whose own level is `own`, whose parent's level is `parent`, sent to a handler at level `handler`. A level of 0 is `NOTSET`, which passes the decision to the parent, and the root above the parent is at `WARNING`, 30.",
        '`get_logger(name, stream)` returns the logger called `name` at level `INFO`, writing to `stream` through exactly one handler, with the format `"%(levelname)s %(name)s: %(message)s"`, however many times it is called, and passing nothing up to the root.',
        "`order_dependent(tests)` takes a dict from each test's name to the test, a function that takes a dict of shared state and raises if it fails. Run them all in order with one shared, empty dict; then run each that passed on its own, with a fresh empty dict. Return the sorted names of the tests that passed in order but fail alone.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "bench_logs.py",
        starterCode: `import logging
import statistics


def summary(times, warmup):
    return {"min": min(times), "median": statistics.median(times), "spread": 0}


def verdict(old, new):
    return ("unclear", 1.0)


def run_order(versions, repeats):
    return sorted(versions) * repeats


def kept(level, own, parent, handler):
    return True


def get_logger(name, stream):
    log = logging.getLogger(name)
    log.addHandler(logging.StreamHandler(stream))
    return log


def order_dependent(tests):
    return []
`,
        tests: `import io as _io
import logging as _logging


def test_summary_leaves_out_the_warm_up():
    expect_equal(summary([90, 40, 21, 20, 25, 22, 20], 2), {"min": 20, "median": 21, "spread": 5})
    expect_equal(summary([4, 2, 6, 8], 0), {"min": 2, "median": 5.0, "spread": 6})


def test_verdicts():
    expect_equal(verdict([100, 102, 104, 101], [80, 81, 83, 79]), ("faster", 1.26))
    expect_equal(verdict([50, 60, 55], [52, 58, 54]), ("unclear", 1.02))
    expect_equal(verdict([10, 11, 10], [20, 21, 20]), ("slower", 0.5))


def test_runs_alternate():
    expect_equal(run_order(["old", "new"], 3), ["old", "new", "old", "new", "old", "new"])
    expect_equal(run_order(["a", "b", "c"], 1), ["a", "b", "c"])
    expect_equal(run_order(["a"], 0), [])


def test_which_messages_are_kept():
    DEBUG, INFO, WARNING, ERROR = 10, 20, 30, 40
    expect_equal(kept(INFO, 0, 0, 0), False)
    expect_equal(kept(WARNING, 0, 0, 0), True)
    expect_equal(kept(DEBUG, DEBUG, ERROR, 0), True)
    expect_equal(kept(INFO, 0, DEBUG, WARNING), False)
    expect_equal(kept(ERROR, WARNING, DEBUG, INFO), True)
    expect_equal(kept(INFO, 0, INFO, INFO), True)


def test_one_handler_however_often_it_is_set_up():
    stream = _io.StringIO()
    name = f"jobs{id(stream)}"
    log = get_logger(name, stream)
    get_logger(name, stream).info("job %d started", 1)
    log.debug("hidden")
    log.warning("slow")
    expect_equal(stream.getvalue(), f"INFO {name}: job 1 started\\nWARNING {name}: slow\\n")


def test_nothing_reaches_the_root():
    root = _io.StringIO()
    handler = _logging.StreamHandler(root)
    _logging.getLogger().addHandler(handler)
    try:
        stream = _io.StringIO()
        get_logger(f"quiet{id(stream)}", stream).warning("only once")
    finally:
        _logging.getLogger().removeHandler(handler)
    expect_equal(root.getvalue(), "")


def test_finds_tests_that_need_another_first():
    def test_register(state):
        state["model"] = "small"

    def test_name(state):
        assert len("model") == 5

    def test_lookup(state):
        assert state["model"] == "small"

    def test_count(state):
        assert len(state) == 1

    def test_broken(state):
        assert 1 == 2

    tests = {"register": test_register, "name": test_name, "lookup": test_lookup, "count": test_count, "broken": test_broken}
    expect_equal(order_dependent(tests), ["count", "lookup"])


def test_independent_tests():
    expect_equal(order_dependent({"a": lambda s: None, "b": lambda s: None}), [])
`,
        concepts: ["test.benchmarks", "test.microbenchmarks", "test.logging", "test.flaky"],
      },
      solution: `import logging
import statistics


def summary(times, warmup):
    kept = times[warmup:]
    return {"min": min(kept), "median": statistics.median(kept), "spread": max(kept) - min(kept)}


def verdict(old, new):
    a, b = summary(old, 0), summary(new, 0)
    if abs(a["median"] - b["median"]) <= max(a["spread"], b["spread"]) / 2:
        return ("unclear", round(a["median"] / b["median"], 2))
    return ("faster" if b["median"] < a["median"] else "slower", round(a["median"] / b["median"], 2))


def run_order(versions, repeats):
    return [v for _ in range(repeats) for v in versions]


def kept(level, own, parent, handler):
    effective = own or parent or logging.WARNING
    return level >= effective and level >= handler


def get_logger(name, stream):
    log = logging.getLogger(name)
    log.setLevel(logging.INFO)
    log.propagate = False
    if not log.handlers:
        handler = logging.StreamHandler(stream)
        handler.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
        log.addHandler(handler)
    return log


def order_dependent(tests):
    shared = {}
    passed = set()
    for name, test in tests.items():
        try:
            test(shared)
            passed.add(name)
        except Exception:
            pass
    alone = []
    for name in passed:
        try:
            tests[name]({})
        except Exception:
            alone.append(name)
    return sorted(alone)
`,
    },
  ],
};
