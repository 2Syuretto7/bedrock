import "server-only";
import { crashFrames, pdbOutput, postMortem } from "@/content/tpd";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const STOPS = lines([
  "total = 0",
  "for n in range(1, 13):",
  "    total += n",
  "    if total > 30:",
  "        total -= 30",
  "print(total)",
]);

const SCALE = lines([
  "def scale(xs, k):",
  "    out = []",
  "    for x in xs:",
  "        out.append(x * k)",
  "    return out",
  "",
  "",
  "result = scale([2, 5, 7], 3)",
  "print(result)",
]);

const LEVELS = lines([
  "def ratio(part, whole):",
  '    level = "ratio"',
  "    return part / whole",
  "",
  "",
  "def summarise(counts):",
  '    level = "summarise"',
  "    return {k: ratio(v, sum(counts.values())) for k, v in counts.items()}",
  "",
  "",
  "def report(groups):",
  '    level = "report"',
  "    return [summarise(g) for g in groups]",
  "",
  "",
  "def main():",
  '    level = "main"',
  '    return report([{"a": 2, "b": 3}, {"a": 0, "b": 0}])',
]);

const ROWS = lines([
  "def to_number(cell):",
  "    return float(cell)",
  "",
  "",
  "def parse_row(line):",
  '    cells = line.split(",")',
  "    return [to_number(c) for c in cells]",
  "",
  "",
  "def load(text):",
  "    rows = text.splitlines()",
  "    return [parse_row(r) for r in rows]",
]);

const DUMP = `Thread 0x00007f2b8c9ff6c0 [loader] (most recent call first):
  File "/usr/lib/python3.14/threading.py", line 369 in wait
  File "/usr/lib/python3.14/queue.py", line 199 in get
  File "/app/loader.py", line 52 in next_shard
  File "/app/loader.py", line 31 in worker
  File "/usr/lib/python3.14/threading.py", line 1024 in run

Current thread 0x00007f2b9d8c4740 [python] (most recent call first):
  File "/usr/lib/python3.14/threading.py", line 369 in wait
  File "/usr/lib/python3.14/queue.py", line 199 in get
  File "/app/train.py", line 77 in fetch
  File "/app/train.py", line 104 in train_step
  File "/app/train.py", line 131 in main
  File "/app/train.py", line 140 in <module>
`;

/** The questions written for Debuggers, each served as written. */
export const questions = [
  // pdb.
  written({
    id: "db-next",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "db-pdb",
    prompt:
      "At the `(Pdb)` prompt, which command runs the current line, any calls on it included, and stops at the next line of the same function?",
    question: { kind: "word" },
    key: { kind: "word", expected: "n", accept: ["next"] },
    wrong: ["s", "c", "r"],
    explanation: "n, next. s would go into a call on the line; c and r run further than one line.",
    hints: ["It goes to the next line.", "It does not go into calls."],
  }),
  written({
    id: "db-step",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "db-pdb",
    prompt: "At the `(Pdb)` prompt, which command goes into the function called on the current line?",
    question: { kind: "word" },
    key: { kind: "word", expected: "s", accept: ["step"] },
    wrong: ["n", "c", "u"],
    explanation: "s, step, stops as the called function is entered. n would run the call to the end.",
    hints: ["It steps in.", "One letter."],
  }),
  written({
    id: "db-continue",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "db-pdb",
    prompt: "At the `(Pdb)` prompt, which command lets the program run on until it reaches a breakpoint again?",
    question: { kind: "word" },
    key: { kind: "word", expected: "c", accept: ["continue", "cont"] },
    wrong: ["n", "r", "s"],
    explanation: "c, continue, runs until the next breakpoint, or to the end if there is none.",
    hints: ["It continues.", "One letter."],
  }),
  written({
    id: "db-breakpoint",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "db-pdb",
    prompt: "Which built-in function, put on a line of a program, stops the program there with a `(Pdb)` prompt?",
    question: { kind: "word" },
    key: { kind: "word", expected: "breakpoint()", accept: ["breakpoint"] },
    wrong: ["debug()", "pdb()", "input()"],
    explanation:
      "breakpoint(), built in since Python 3.7, calls pdb.set_trace() unless PYTHONBREAKPOINT says otherwise.",
    hints: ["It is named after what it sets.", "It needs no import."],
  }),
  written({
    id: "db-env",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-pdb",
    prompt: "Which environment variable, set to 0, makes every `breakpoint()` call do nothing?",
    question: { kind: "word" },
    key: { kind: "word", expected: "PYTHONBREAKPOINT", accept: ["PYTHONBREAKPOINT=0"] },
    wrong: ["PYTHONDEBUG", "PYTHONINSPECT", "PYTHONWARNINGS"],
    explanation:
      "PYTHONBREAKPOINT=0 switches breakpoint() off, so one left in cannot stall a server or a CI job waiting for input.",
    hints: ["It is named after the built-in it controls.", "Python's variables start PYTHON."],
  }),
  written({
    id: "db-pytest-pdb",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "db-pdb",
    prompt: "Which pytest option opens pdb at the point where a test fails?",
    question: { kind: "word" },
    key: { kind: "word", expected: "--pdb" },
    wrong: ["--trace", "-x", "--lf"],
    explanation:
      "--pdb opens pdb on the failure, with the test's frames to read. --trace stops at the start of each test instead.",
    hints: ["It is named after the debugger.", "--trace stops before anything has failed."],
  }),
  written({
    id: "db-pytest-trace",
    concept: "test.pdb",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "db-pdb",
    prompt: "Which pytest option stops in pdb at the start of each test, before it runs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "--trace" },
    wrong: ["--pdb", "-s", "--setup-show"],
    explanation: "--trace starts pdb at the first line of each test, to step through it from the beginning.",
    hints: ["It traces the test from its start.", "--pdb waits for a failure."],
  }),
  written({
    id: "db-stops",
    concept: "test.pdb",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "db-pdb",
    prompt:
      "Under `python -m pdb prog.py`, you type `b 3, n % 4 == 0`, then `c` until the program ends. How many times does pdb stop at line 3?",
    question: { kind: "number", code: STOPS },
    key: { kind: "number", value: 3 },
    run: {
      value: `sum("prog.py(3)" in piece for piece in ${pdbOutput(STOPS, ["b 3, n % 4 == 0", "c", "c", "c", "c", "c"])})`,
    },
    explanation:
      "The breakpoint is checked each time line 3 is reached, and stops only when n % 4 == 0: for n = 4, 8 and 12, three times.",
    hints: ["Which values does n take?", "The condition is checked on every pass, and stops only when it is true."],
  }),
  written({
    id: "db-value",
    concept: "test.pdb",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "db-pdb",
    prompt: "Under `python -m pdb prog.py`, you type `b 4`, `c`, `c`, then `p x, out`. What does pdb print?",
    question: { kind: "word", code: SCALE },
    key: { kind: "word", expected: "(5, [6])", accept: ["(5,[6])"] },
    run: { value: `${pdbOutput(SCALE, ["b 4", "c", "c", "p x, out"])}[4].strip()` },
    explanation:
      "pdb stops at line 4 before it runs. The first stop has x = 2 and out = []; the second has x = 5, with only 2 * 3 appended so far: (5, [6]).",
    hints: [
      "Line 4 has not run yet when pdb stops at it.",
      "Which stop is the second, and what has been appended before it?",
    ],
  }),
  written({
    id: "db-values-at",
    concept: "test.pdb",
    mode: "reasoning",
    difficulty: 1,
    slot: "db-pdb",
    prompt:
      "A breakpoint that prints a variable each time it is reached can be built from `sys.settrace`. Write `values_at(func, args, line, name)`: it calls `func(*args)` and, each time line `line` of `func` is about to run, counting the `def` line as 0, records the value of `func`'s local variable `name`, or `None` if it is not set yet. Return the values in order, and switch tracing off afterwards, even if `func` raises.",
    question: {
      kind: "code",
      fileName: "watch.py",
      starterCode: "import sys\n\n\ndef values_at(func, args, line, name):\n    return []\n",
      tests: `import sys as _sys


def running(xs):
    total = 0
    for x in xs:
        total += x
    return total


def test_each_time_the_line_is_reached():
    expect_equal(values_at(running, ([3, 4, 5],), 3, "total"), [0, 3, 7])


def test_not_set_yet():
    expect_equal(values_at(running, ([3, 4],), 1, "total"), [None])


def test_a_line_never_reached():
    expect_equal(values_at(running, ([],), 3, "total"), [])


def test_tracing_is_switched_off():
    try:
        values_at(running, (None,), 2, "x")
    except TypeError:
        pass
    expect_equal(_sys.gettrace(), None)
`,
    },
    solution: `import sys


def values_at(func, args, line, name):
    code = func.__code__
    seen = []

    def tracer(frame, event, arg):
        if frame.f_code is not code:
            return None
        if event == "line" and frame.f_lineno - code.co_firstlineno == line:
            seen.append(frame.f_locals.get(name))
        return tracer

    sys.settrace(tracer)
    try:
        func(*args)
    finally:
        sys.settrace(None)
    return seen
`,
    hints: [
      "A line event comes just before the line runs, so the variables are as they were before it.",
      "frame.f_lineno - func.__code__.co_firstlineno counts lines from the def line.",
      "frame.f_locals.get(name) gives None for a name not set yet.",
    ],
  }),

  // Post-mortem.
  written({
    id: "pm-pm",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "db-post",
    prompt:
      "A program run with `python -i prog.py` crashes, and Python waits at `>>>`. After `import pdb`, which call opens pdb on the frames the crash left?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pdb.pm()", accept: ["pm()", "pdb.pm", "pdb.post_mortem()"] },
    wrong: ["pdb.run()", "breakpoint()", "pdb.set_trace()"],
    explanation:
      "pdb.pm(), post-mortem, opens the last uncaught exception's traceback at the line that raised. breakpoint() and set_trace() stop a program that is still running.",
    hints: ["Post-mortem, shortened.", "The program is no longer running."],
  }),
  written({
    id: "pm-ulimit",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-post",
    prompt: "Which shell command lets a crashing process write a core dump of any size?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ulimit -c unlimited" },
    wrong: ["ulimit -n unlimited", "gdb core", "kill -SEGV"],
    explanation:
      "ulimit -c sets the largest core file the shell's processes may write; many systems default to 0, so no core is written at all.",
    hints: ["Limits on a shell's processes are set with ulimit.", "c is for core."],
  }),
  written({
    id: "pm-bt",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "db-post",
    prompt: "In gdb, opened on a core dump, which command prints the backtrace, the stack of calls at the crash?",
    question: { kind: "word" },
    key: { kind: "word", expected: "bt", accept: ["backtrace", "where"] },
    wrong: ["info locals", "list", "frame"],
    explanation:
      "bt, short for backtrace. frame then moves to one of its frames, and info locals prints that frame's variables.",
    hints: ["Short for backtrace.", "Two letters."],
  }),
  written({
    id: "pm-g",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "db-post",
    prompt:
      "Which compiler option keeps the function names, line numbers and variable names that gdb shows in a backtrace?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-g" },
    wrong: ["-O2", "-Wall", "-c"],
    explanation:
      "-g writes debug information into the program. Without it gdb shows addresses, and often ?? where a name should be.",
    hints: ["One letter, after a dash.", "It adds debug information."],
  }),
  written({
    id: "pm-relwithdebinfo",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-post",
    prompt:
      "Which `CMAKE_BUILD_TYPE` builds with optimisation and with debug information, so that a crash in a fast build can still be read in gdb?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RelWithDebInfo" },
    wrong: ["Debug", "Release", "MinSizeRel"],
    explanation:
      "RelWithDebInfo, release with debug information: -O2 -g. Debug has no optimisation, and Release has no debug information.",
    hints: ["Release, with debug information.", "Not Debug, which is slow."],
  }),
  written({
    id: "pm-faulthandler",
    concept: "test.post-mortem",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "db-post",
    prompt:
      "Which option to `python` makes it print the Python stack of every thread when a native extension crashes the interpreter with a segmentation fault?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-X faulthandler", accept: ["PYTHONFAULTHANDLER=1"] },
    wrong: ["-i", "-m pdb", "-v"],
    explanation:
      "-X faulthandler, or PYTHONFAULTHANDLER=1, installs handlers for SIGSEGV and its kind that print the Python stacks before the process dies. The core dump then has the native half.",
    hints: ["It handles faults.", "It is an -X option."],
  }),
  written({
    id: "pm-up",
    concept: "test.post-mortem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "db-post",
    prompt:
      "You run this file with `python -i`, call `main()` at the `>>>` prompt, and it crashes. You type `import pdb; pdb.pm()`, then `u`, then `u` again, then `p level`. Which function's name does it print?",
    question: { kind: "word", code: LEVELS },
    key: { kind: "word", expected: "report" },
    run: { value: `${postMortem(`${LEVELS}main()\n`, ["u", "u", "p level"])}[3].strip().strip("'")` },
    explanation:
      "The crash is in ratio, dividing by a total of 0. pdb starts in that frame; one u reaches summarise, which called it, and a second reaches report.",
    hints: ["Which function raises, and with what?", "Each u moves one caller outwards."],
  }),
  written({
    id: "pm-rows",
    concept: "test.post-mortem",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "db-post",
    prompt:
      'You run this file with `python -i`, call `load("1,2\\n3,x")` at the `>>>` prompt, and it crashes. After `import pdb; pdb.pm()`, how many times must you type `u` to reach the frame in which `rows` is a variable?',
    question: { kind: "number", code: ROWS },
    key: { kind: "number", value: 2 },
    run: {
      value: `(lambda fs: next(len(fs) - 1 - k for k in range(len(fs) - 1, -1, -1) if "rows" in fs[k]["locals"]))(${crashFrames(`${ROWS}load("1,2\\n3,x")\n`)})`,
    },
    explanation:
      "float(\"x\") raises in to_number, where pdb starts. Its caller is parse_row, and parse_row's caller is load, where rows is: two steps up. A comprehension runs in its function's own frame.",
    hints: ["Which call raises, and in which function?", "List the callers outwards from there."],
  }),
  written({
    id: "pm-frames",
    concept: "test.post-mortem",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "db-post",
    prompt:
      "Write `crash_frames(func, *args)`. It calls `func(*args)`; if that raises an exception, it returns the frames the crash passed through, from `func`'s own call inwards to the one that raised, as a list of `(function name, line number)` pairs, by following the traceback's `tb_next` links. If `func` returns, it returns `[]`.",
    question: {
      kind: "code",
      fileName: "crash_frames.py",
      starterCode: "def crash_frames(func, *args):\n    return []\n",
      tests: `def inner(x):
    return 10 // x


def outer(x):
    y = x - 1
    return inner(y)


def test_from_the_call_inwards():
    expect_equal(
        crash_frames(outer, 1),
        [("outer", outer.__code__.co_firstlineno + 2), ("inner", inner.__code__.co_firstlineno + 1)],
    )


def test_no_crash():
    expect_equal(crash_frames(outer, 3), [])


def test_a_crash_in_the_function_itself():
    expect_equal(crash_frames(inner, 0), [("inner", inner.__code__.co_firstlineno + 1)])
`,
    },
    solution: `def crash_frames(func, *args):
    try:
        func(*args)
    except Exception as error:
        tb = error.__traceback__.tb_next
        frames = []
        while tb is not None:
            frames.append((tb.tb_frame.f_code.co_name, tb.tb_lineno))
            tb = tb.tb_next
        return frames
    return []
`,
    hints: [
      "error.__traceback__ starts at the frame that caught it, crash_frames itself; its tb_next is func's.",
      "Each traceback entry has tb_frame, tb_lineno and tb_next.",
      "The function's name is in tb.tb_frame.f_code.co_name.",
    ],
  }),

  // Hangs.
  written({
    id: "hg-later",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-hangs",
    prompt:
      "Which faulthandler function prints every thread's stack if the program is still running after a given number of seconds?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "dump_traceback_later",
      accept: ["faulthandler.dump_traceback_later", "dump_traceback_later()"],
    },
    wrong: ["dump_traceback", "register", "enable"],
    explanation:
      "dump_traceback_later(seconds) sets a watchdog; calling it again moves the deadline on, and cancel_dump_traceback_later() stops it. dump_traceback prints at once.",
    hints: ["It dumps later.", "It takes a number of seconds."],
  }),
  written({
    id: "hg-pyspy",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-hangs",
    prompt:
      "Which command prints the Python stack of every thread of the running process 1234, from outside it, without stopping it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "py-spy dump --pid 1234" },
    wrong: ["py-spy top --pid 1234", "gdb -p 1234", "kill -9 1234"],
    explanation:
      "py-spy dump reads the process's memory to find its Python stacks, and leaves it running. gdb -p stops it while attached, and py-spy top shows where time goes rather than the stacks.",
    hints: ["A tool that spies on Python.", "It dumps the stacks once."],
  }),
  written({
    id: "hg-threads",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "db-hangs",
    prompt: "Attached to a stuck process with `gdb -p 1234`, which command prints the backtrace of every thread?",
    question: { kind: "word" },
    key: { kind: "word", expected: "thread apply all bt" },
    wrong: ["bt", "info threads", "bt full"],
    explanation:
      "thread apply all bt runs bt in each thread in turn. bt alone shows only the current thread, and info threads lists them without their stacks.",
    hints: ["Apply bt to every thread.", "It starts with thread."],
  }),
  written({
    id: "hg-register",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "db-hangs",
    prompt:
      "Process 1234 called `faulthandler.register(signal.SIGUSR1)` when it started. Which shell command makes it print its stacks now, and carry on?",
    question: { kind: "word" },
    key: { kind: "word", expected: "kill -USR1 1234", accept: ["kill -SIGUSR1 1234", "kill -s USR1 1234"] },
    wrong: ["kill -9 1234", "kill -INT 1234", "kill -TERM 1234"],
    explanation:
      "kill sends any signal, despite its name; -USR1 sends the one faulthandler registered for. -9 and -TERM end the process, and -INT raises KeyboardInterrupt.",
    hints: ["kill sends signals.", "Send the signal that was registered."],
  }),
  written({
    id: "hg-attach",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "db-hangs",
    prompt:
      "New in Python 3.14, `python -m pdb` can attach to a Python process that is already running. Which option, followed by the process id, does that?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-p", accept: ["-p 1234"] },
    wrong: ["-m", "-c", "-i"],
    explanation:
      "python -m pdb -p 1234 attaches pdb to process 1234, as gdb -p does. -m runs a module and -c runs pdb commands at the start.",
    hints: ["The same letter gdb uses.", "p for process."],
  }),
  written({
    id: "hg-straggler",
    concept: "test.hangs",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "db-hangs",
    prompt:
      "A training job on eight processes has stopped. py-spy dump shows seven of them waiting in `all_reduce`, and one in `load_batch`. In which function does the hang most likely start?",
    question: { kind: "word" },
    key: { kind: "word", expected: "load_batch" },
    wrong: ["all_reduce", "backward", "optimizer_step"],
    explanation:
      "An all-reduce finishes only when every process joins it. Seven waiting there is the symptom; the one still in load_batch never arrived.",
    hints: ["Which process is not like the others?", "What is everyone else waiting for?"],
  }),
  written({
    id: "hg-dump-line",
    concept: "test.hangs",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "db-hangs",
    prompt:
      "A watchdog printed this dump of a stuck training process. On which line of its own code, `train.py`, is the main thread waiting?",
    question: { kind: "number", code: DUMP },
    key: { kind: "number", value: 77 },
    explanation:
      "The current thread is the main one, and its stack is printed most recent call first: it waits inside queue.get, called from train.py line 77, in fetch. Lines 104, 131 and 140 are the calls that led there.",
    hints: [
      "Which block is the main thread?",
      "Most recent call first: read from the top, and stop at the first line in train.py.",
    ],
  }),
  written({
    id: "hg-watchdog",
    concept: "test.hangs",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "db-hangs",
    prompt:
      'Write a class `Watchdog(limit, clock)` for a training loop, where `clock()` gives the time in seconds. `beat()` records that a step has finished. `stuck()` is True when more than `limit` seconds have passed since the last beat, or since the watchdog was made if there has been none. `report()` gives `"ok"`, or `"stuck for N s"` with the whole number of seconds since the last beat.',
    question: {
      kind: "code",
      fileName: "watchdog.py",
      starterCode: "class Watchdog:\n    def __init__(self, limit, clock):\n        pass\n",
      tests: `class FakeClock:
    def __init__(self):
        self.now = 1000.0

    def __call__(self):
        return self.now


def test_fresh_is_not_stuck():
    clock = FakeClock()
    dog = Watchdog(60, clock)
    clock.now += 59
    expect_equal((dog.stuck(), dog.report()), (False, "ok"))


def test_stuck_with_no_beat():
    clock = FakeClock()
    dog = Watchdog(60, clock)
    clock.now += 61
    expect_equal((dog.stuck(), dog.report()), (True, "stuck for 61 s"))


def test_a_beat_moves_the_deadline():
    clock = FakeClock()
    dog = Watchdog(60, clock)
    clock.now += 50
    dog.beat()
    clock.now += 50
    expect_equal(dog.stuck(), False)
    clock.now += 20.5
    expect_equal((dog.stuck(), dog.report()), (True, "stuck for 70 s"))


def test_exactly_the_limit_is_not_stuck():
    clock = FakeClock()
    dog = Watchdog(30, clock)
    clock.now += 30
    expect_equal(dog.stuck(), False)
`,
    },
    solution: `class Watchdog:
    def __init__(self, limit, clock):
        self.limit = limit
        self.clock = clock
        self.last = clock()

    def beat(self):
        self.last = self.clock()

    def stuck(self):
        return self.clock() - self.last > self.limit

    def report(self):
        if not self.stuck():
            return "ok"
        return f"stuck for {int(self.clock() - self.last)} s"
`,
    hints: [
      "Record the time when the watchdog is made, as if it were a beat.",
      "Read the clock through the clock passed in, never time.time, so a test can move it.",
      "int() drops the part of a second.",
    ],
  }),
  written({
    id: "hg-innermost",
    concept: "test.hangs",
    mode: "reasoning",
    difficulty: 1,
    slot: "db-hangs",
    prompt:
      'Write `innermost(dump)`, which reads a faulthandler dump of every thread and says where each thread is. Each thread\'s block starts with a line `Thread 0x...` or `Current thread 0x...`, followed by lines `  File "path", line N in name`, most recent call first. Return a dict mapping each thread\'s id, such as `"0x00007f2b8c9ff6c0"`, to `(path, N, name)` for its most recent call.',
    question: {
      kind: "code",
      fileName: "innermost.py",
      starterCode: "def innermost(dump):\n    return {}\n",
      tests: `DUMP = """Thread 0x00007f2b8c9ff6c0 [loader] (most recent call first):
  File "/usr/lib/python3.14/queue.py", line 199 in get
  File "/app/loader.py", line 52 in next_shard

Current thread 0x00007f2b9d8c4740 [python] (most recent call first):
  File "/app/train.py", line 77 in fetch
  File "/app/train.py", line 104 in train_step
"""


def test_each_thread():
    expect_equal(
        innermost(DUMP),
        {
            "0x00007f2b8c9ff6c0": ("/usr/lib/python3.14/queue.py", 199, "get"),
            "0x00007f2b9d8c4740": ("/app/train.py", 77, "fetch"),
        },
    )


def test_one_thread():
    one = 'Current thread 0x0000000000000abc [python] (most recent call first):\\n  File "<stdin>", line 3 in <module>\\n'
    expect_equal(innermost(one), {"0x0000000000000abc": ("<stdin>", 3, "<module>")})


def test_nothing():
    expect_equal(innermost(""), {})
`,
    },
    solution: `import re


def innermost(dump):
    found = {}
    thread = None
    for line in dump.splitlines():
        head = re.match(r"(?:Current thread|Thread) (0x[0-9a-f]+)", line)
        if head:
            thread = head.group(1)
            continue
        frame = re.match(r'\\s+File "(.+)", line (\\d+) in (.+)', line)
        if frame and thread is not None and thread not in found:
            found[thread] = (frame.group(1), int(frame.group(2)), frame.group(3))
    return found
`,
    hints: [
      "Keep the id of the thread whose block you are in.",
      "The first File line after a thread's header is its most recent call.",
      'A regular expression such as \\s+File "(.+)", line (\\d+) in (.+) picks out the three parts.',
    ],
  }),
];
