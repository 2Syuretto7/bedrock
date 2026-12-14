import "server-only";
import { raceFinals } from "@/content/concurrency";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A stand-in for threading.Thread that records what is started and joined, and runs its target when joined. */
const FAKE_THREAD = `EVENTS = []


class FakeThread:
    def __init__(self, group=None, target=None, name=None, args=(), kwargs=None, *, daemon=None):
        self.target, self.args, self.kwargs = target, args, kwargs or {}
        self.started = self.finished = False

    def start(self):
        if self.started:
            raise RuntimeError("threads can only be started once")
        EVENTS.append("start")
        self.started = True

    def join(self, timeout=None):
        if not self.started:
            raise RuntimeError("cannot join thread before it is started")
        EVENTS.append("join")
        if not self.finished:
            self.finished = True
            if self.target is not None:
                self.target(*self.args, **self.kwargs)

    def run(self):
        EVENTS.append("run")
        if self.target is not None:
            self.target(*self.args, **self.kwargs)
`;

/** The questions written for Threads and races, each served as written. */
export const questions = [
  // Threads.
  written({
    id: "th-start",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "th-start",
    prompt: "Which method of a `threading.Thread` sets it running alongside the rest of the program?",
    question: { kind: "word" },
    key: { kind: "word", expected: "start", accept: ["start()", "t.start()", ".start()"] },
    wrong: ["run", "join", "begin"],
    explanation:
      "start makes a new thread and has it call the target, then returns at once. run is what that new thread calls; calling it yourself runs the target in your own thread.",
    hints: ["It returns at once, while the target goes on running.", "Not run: that is what the new thread calls."],
  }),
  written({
    id: "th-join",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "th-start",
    prompt: "Which method of a `threading.Thread` waits until the thread has finished?",
    question: { kind: "word" },
    key: { kind: "word", expected: "join", accept: ["join()", "t.join()", ".join()"] },
    wrong: ["wait", "start", "stop"],
    explanation:
      "join blocks the calling thread until the thread it is called on has finished. A program joins its threads before it reads what they produced.",
    hints: ["The thread rejoins the one that waits for it.", "It shares its name with a string method."],
  }),
  written({
    id: "th-run",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "th-start",
    prompt:
      "A program makes `t = threading.Thread(target=work)` and then calls `t.run()` instead of `t.start()`. In which thread does `work` run?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the calling thread",
      accept: [
        "calling thread",
        "the main thread",
        "main thread",
        "the thread that called it",
        "the same thread",
        "the caller's thread",
      ],
    },
    wrong: ["a new thread", "a daemon thread", "every thread"],
    explanation:
      "run simply calls the target, in whichever thread called run: here the main thread, so nothing happens alongside anything. Only start makes a new thread, which then calls run.",
    hints: ["Which method makes a new thread?", "run is an ordinary method call."],
  }),
  written({
    id: "th-copies",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "th-shared",
    prompt:
      "A program keeps a list in a module-level variable and starts three threads that each append to it. How many lists are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["3", "4", "0"],
    explanation:
      "One: threads share their process's memory, so every thread sees the same list object. Processes, in a later lesson, each have their own copy.",
    hints: ["Do threads have memory of their own?", "Compare a process, which has its own address space."],
  }),
  written({
    id: "th-daemon",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "th-shared",
    prompt:
      "A thread made with `daemon=True` is still running when the rest of the program has finished. What happens to it?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it is stopped",
      accept: ["stopped", "it stops", "killed", "it is killed", "it ends", "it is stopped where it is", "it dies"],
    },
    wrong: ["it keeps running", "the program waits for it", "it restarts"],
    explanation:
      "A daemon thread is stopped wherever it is when the program ends, with no clean-up, so it suits a background helper and never one that writes files. Python waits for every thread that is not a daemon.",
    hints: ["Python waits for ordinary threads before it exits.", "A daemon is the exception."],
  }),
  written({
    id: "th-parallel",
    concept: "conc.threads",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "th-shared",
    prompt:
      "Running several tasks at the same instant, on several cores, rather than switching between them on one, is called what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "parallelism", accept: ["parallel", "parallel execution", "running in parallel"] },
    wrong: ["concurrency", "interleaving", "multitasking"],
    explanation:
      "Parallelism. Concurrency is making progress on several tasks in overlapping time, which one core can do by switching; parallelism needs several cores.",
    hints: ["Concurrency is the wider word.", "At the same instant needs more than one core."],
  }),
  written({
    id: "th-results",
    concept: "conc.threads",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "th-shared",
    prompt: "What does this program print? The editor cannot start threads, so read it.",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "",
        "def square(i, results):",
        "    results[i] = i * i",
        "",
        "",
        "results = [None] * 4",
        "threads = [threading.Thread(target=square, args=(i, results)) for i in range(4)]",
        "for t in threads:",
        "    t.start()",
        "for t in threads:",
        "    t.join()",
        "print(results)",
        "print(sum(results))",
      ]),
    },
    key: { kind: "output", expected: "[0, 1, 4, 9]\n14" },
    explanation:
      "Each thread writes its square into its own place of the one shared list, so whatever order they run in, after the joins the list is [0, 1, 4, 9], which sums to 14.",
    hints: ["Every thread writes to a different index.", "The joins come before the prints."],
  }),
  written({
    id: "th-fetch-all",
    concept: "conc.threads",
    mode: "reasoning",
    difficulty: 1,
    slot: "th-start",
    prompt: [
      "Write `fetch_all(urls, fetch, thread=threading.Thread)`, which calls `fetch(url)` for every URL, each in a thread of its own made with `thread(target=..., args=...)`, and returns the pages in the order of `urls`. Start every thread before joining any, so the fetches overlap.",
      "The editor cannot start threads, so the tests pass in a stand-in for `Thread` that records each start and join and runs the target when it is joined, as a test double would.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "fetch.py",
      starterCode:
        "import threading\n\n\ndef fetch_all(urls, fetch, thread=threading.Thread):\n    pages = []\n    for url in urls:\n        pages.append(fetch(url))\n    return pages\n",
      tests: `${FAKE_THREAD}

def test_pages_come_back_in_order():
    EVENTS.clear()
    expect_equal(fetch_all(["a", "b", "c"], str.upper, thread=FakeThread), ["A", "B", "C"])


def test_every_thread_starts_before_any_is_joined():
    EVENTS.clear()
    fetch_all(["a", "b", "c"], str.upper, thread=FakeThread)
    expect_equal(EVENTS, ["start", "start", "start", "join", "join", "join"])


def test_fetch_runs_only_in_the_threads():
    EVENTS.clear()

    def fetch(url):
        EVENTS.append("fetch " + url)
        return len(url)

    expect_equal(fetch_all(["x", "yy"], fetch, thread=FakeThread), [1, 2])
    expect_equal(EVENTS, ["start", "start", "join", "fetch x", "join", "fetch yy"])


def test_nothing_to_fetch():
    EVENTS.clear()
    expect_equal(fetch_all([], str.upper, thread=FakeThread), [])
    expect_equal(EVENTS, [])
`,
    },
    solution: `import threading


def fetch_all(urls, fetch, thread=threading.Thread):
    pages = [None] * len(urls)

    def work(i, url):
        pages[i] = fetch(url)

    workers = [thread(target=work, args=(i, url)) for i, url in enumerate(urls)]
    for worker in workers:
        worker.start()
    for worker in workers:
        worker.join()
    return pages
`,
    hints: [
      "Make a list of the right length first, and have each thread fill its own place.",
      "A small function that takes an index and a URL makes a good target.",
      "One loop starts every thread; a second loop joins them.",
    ],
  }),
  written({
    id: "th-interleavings",
    concept: "conc.threads",
    mode: "reasoning",
    difficulty: 1,
    slot: "th-shared",
    prompt: [
      "The operating system may run two threads' steps in any order that keeps each thread's own steps in order. Write `interleavings(a, b)`, which takes the two threads' steps as lists and returns a list of every such order, each a list, in any order.",
      "For `interleavings([1, 2], ['x'])` that is `[1, 2, 'x']`, `[1, 'x', 2]` and `['x', 1, 2]`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "orders.py",
      starterCode: "def interleavings(a, b):\n    return [a + b]\n",
      tests: `def ordered(xs):
    return sorted((tuple(x) for x in xs), key=repr)


def test_the_example():
    expect_equal(ordered(interleavings([1, 2], ["x"])), ordered([[1, 2, "x"], [1, "x", 2], ["x", 1, 2]]))


def test_one_side_empty():
    expect_equal(ordered(interleavings([], ["p", "q"])), [("p", "q")])
    expect_equal(ordered(interleavings([], [])), [()])


def test_counts_are_binomial():
    import math

    for m, n in [(2, 2), (3, 2), (4, 4)]:
        orders = interleavings(list(range(m)), [chr(97 + i) for i in range(n)])
        expect_equal(len(orders), math.comb(m + n, m))
        expect_equal(len(set(map(tuple, orders))), len(orders), "an order appears twice")


def test_each_thread_keeps_its_order():
    for order in interleavings([1, 2, 3], ["a", "b"]):
        expect_equal([x for x in order if isinstance(x, int)], [1, 2, 3])
        expect_equal([x for x in order if isinstance(x, str)], ["a", "b"])
`,
    },
    solution: `def interleavings(a, b):
    if not a:
        return [list(b)]
    if not b:
        return [list(a)]
    first = [[a[0]] + rest for rest in interleavings(a[1:], b)]
    second = [[b[0]] + rest for rest in interleavings(a, b[1:])]
    return first + second
`,
    hints: [
      "Every order starts with either the first step of a or the first step of b.",
      "Recursion: after taking a[0], what is left to interleave?",
      "When one list is empty there is exactly one order: the other list.",
    ],
  }),

  // The GIL.
  written({
    id: "gil-name",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "gil-when",
    prompt: "In CPython, what does GIL stand for?",
    question: { kind: "word" },
    key: { kind: "word", expected: "global interpreter lock", accept: ["the global interpreter lock"] },
    wrong: ["general input lock", "global iteration limit", "garbage interpreter lock"],
    explanation:
      "The global interpreter lock: the lock a thread must hold to run Python bytecode in CPython's standard build, so only one thread runs Python at a time.",
    hints: ["It is a lock.", "It belongs to the interpreter as a whole."],
  }),
  written({
    id: "gil-cpu-time",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "gil-when",
    prompt:
      "Four threads each run a pure-Python loop that takes 2 seconds on its own. On a machine with four cores, with the GIL, about how many seconds do the four take together?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["2", "0.5", "4"],
    explanation:
      "About 8: only one thread runs Python at a time, so the four loops take turns on one core's worth of time, 4 x 2 seconds, however many cores there are.",
    hints: ["How many threads can run Python bytecode at once?", "The cores do not help pure Python."],
  }),
  written({
    id: "gil-switch",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "gil-when",
    prompt:
      "By default, every how many milliseconds does CPython ask the thread holding the GIL to hand it to another thread that wants it?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    check: "round(__import__('sys').getswitchinterval() * 1000)",
    wrong: ["1", "50", "100"],
    explanation:
      "5 milliseconds: sys.getswitchinterval() is 0.005. Waiting threads ask for the GIL, and the running one hands it over at its next chance after that interval.",
    hints: ["sys.getswitchinterval() gives it in seconds.", "It is 0.005 seconds."],
  }),
  written({
    id: "gil-released",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "gil-when",
    prompt:
      "Which of these gives up the GIL while it runs, so that another thread can run Python meanwhile: `time.sleep(1)`, `x += 1`, a `while` loop counting down, or a list comprehension?",
    question: { kind: "word" },
    key: { kind: "word", expected: "time.sleep(1)", accept: ["time.sleep", "sleep", "sleep(1)"] },
    wrong: ["x += 1", "a while loop counting down", "a list comprehension"],
    explanation:
      "time.sleep gives up the GIL for as long as it waits, as file and network calls do. The other three are Python bytecode, which needs the GIL to run.",
    hints: ["Which one waits rather than works?", "Bytecode always needs the GIL."],
  }),
  written({
    id: "gil-is-enabled",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "gil-build",
    prompt: "Which function of `sys` tells a running program whether its interpreter has the GIL on?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "sys._is_gil_enabled",
      accept: ["sys._is_gil_enabled()", "_is_gil_enabled", "_is_gil_enabled()"],
    },
    wrong: ["sys.getswitchinterval", "sys.is_finalizing", "sys.getrecursionlimit"],
    explanation:
      "sys._is_gil_enabled(), added in Python 3.13: True on the standard build, and False on the free-threaded build unless something has turned the GIL back on.",
    hints: ["Its name starts with an underscore.", "It asks a yes-or-no question about the GIL."],
  }),
  written({
    id: "gil-not-atomic",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "gil-build",
    prompt:
      "With the GIL on, can two threads that each run `count += 1` on a shared global still lose an addition? Answer yes or no.",
    question: { kind: "word" },
    key: { kind: "word", expected: "yes", accept: ["yes, they can", "yes it can", "they can"] },
    wrong: ["no", "only on one core", "only in C extensions"],
    explanation:
      "Yes. The GIL can pass to another thread between any two bytecode instructions, and count += 1 is four, so both threads can load the same value before either stores. The GIL keeps CPython's own objects whole, not your code's steps.",
    hints: ["How many instructions is count += 1?", "Where can the GIL change hands?"],
  }),
  written({
    id: "gil-build-name",
    concept: "conc.gil",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "gil-build",
    prompt:
      "Which build of CPython, officially supported since Python 3.14, runs Python in several threads at once, with no GIL?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the free-threaded build",
      accept: ["free-threaded", "free threaded", "free-threading", "free threading", "free-threaded build"],
    },
    wrong: ["the debug build", "the JIT build", "the embedded build"],
    explanation:
      "The free-threaded build, often run as python3.14t. Its threads run Python in parallel, at the cost of a few per cent on a single thread; the standard build keeps the GIL.",
    hints: ["Its threads are free of the lock.", "Its executable ends in a t."],
  }),
  written({
    id: "gil-hashing",
    concept: "conc.gil",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gil-when",
    prompt:
      "Hashing a 500 MB bytes object with `hashlib.sha256` takes 1 second on one core. Four threads each hash a different 500 MB object at once, on a machine with four cores, with the GIL on. About how many seconds do they take?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "About 1: hashlib gives up the GIL while it hashes more than 2 KB, so the four hashes run in parallel on the four cores. Had the hashing been written in Python, it would take about 4.",
    hints: ["Does hashlib hold the GIL while it hashes large data?", "Four cores, four threads, no lock to share."],
  }),
  written({
    id: "gil-speedup",
    concept: "conc.gil",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "gil-when",
    prompt:
      "Two pure-Python loops took 0.7 seconds run one after the other, and 0.8 seconds run in two threads. Speed-up is the time without threads divided by the time with them. What is it, to one decimal place?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.9 },
    check: "round(0.7 / 0.8, 1)",
    explanation:
      "0.7 / 0.8 = 0.875, about 0.9: the threads made it slower. Under the GIL they take turns at the same work, and switching between them costs a little more.",
    hints: ["Divide the time without threads by the time with them.", "Below 1 means slower."],
  }),
  written({
    id: "gil-bound",
    concept: "conc.gil",
    mode: "reasoning",
    difficulty: 1,
    slot: "gil-build",
    prompt: [
      "A server handles `n` requests, each needing `cpu` seconds of pure Python and then `wait` seconds waiting on a database, with a pool of `threads` threads, each taking requests one after another. Under the GIL two facts bound how long it takes: the Python parts cannot overlap, so it takes at least `n * cpu`; and each thread handles its share of requests in turn, so at least `ceil(n / threads) * (cpu + wait)`.",
      "Write `lower_bound(n, cpu, wait, threads)`, the larger of the two. Then write `fewest_threads(n, cpu, wait)`, the fewest threads whose lower bound is as low as with `n` threads, one for each request.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "bound.py",
      starterCode: "import math\n\n\ndef lower_bound(n, cpu, wait, threads):\n    return n * (cpu + wait) / threads\n",
      tests: `def test_waiting_overlaps():
    expect_close(lower_bound(10, 0.1, 0.9, 10), 1.0)
    expect_close(lower_bound(10, 0.1, 0.9, 2), 5.0)


def test_python_does_not_overlap():
    expect_close(lower_bound(10, 0.5, 0.5, 10), 5.0)
    expect_close(lower_bound(4, 2.0, 0.0, 4), 8.0)


def test_shares_round_up():
    expect_close(lower_bound(10, 0.1, 0.9, 3), 4.0)


def test_fewest_threads():
    expect_equal(fewest_threads(10, 0.1, 0.9), 10)
    expect_equal(fewest_threads(10, 0.5, 0.5), 2)
    expect_equal(fewest_threads(12, 0.25, 0.75), 4)
    expect_equal(fewest_threads(1, 1.0, 1.0), 1)
`,
    },
    solution: `import math


def lower_bound(n, cpu, wait, threads):
    return max(n * cpu, math.ceil(n / threads) * (cpu + wait))


def fewest_threads(n, cpu, wait):
    best = lower_bound(n, cpu, wait, n)
    for threads in range(1, n + 1):
        if lower_bound(n, cpu, wait, threads) <= best + 1e-9:
            return threads
`,
    hints: [
      "math.ceil(n / threads) is how many requests the busiest thread handles.",
      "lower_bound is max of the two bounds.",
      "Try thread counts from 1 upwards and stop at the first whose bound matches the bound with n threads.",
    ],
  }),

  // Races.
  written({
    id: "rc-switch-points",
    concept: "conc.races",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rc-lost",
    prompt:
      "`count += 1` runs as four instructions: load count, load 1, add, store. At how many points between them can the running thread be switched out?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "4", "0"],
    explanation:
      "Three: between the first and second, the second and third, and the third and fourth. A switch at any of them, before the store, lets another thread load the old value.",
    hints: ["Four instructions in a row have gaps between them.", "Count the gaps, not the instructions."],
  }),
  written({
    id: "rc-lost-name",
    concept: "conc.races",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "rc-lost",
    prompt:
      "Two threads each load the same balance, add to it, and store the result, so one thread's addition vanishes. What is this kind of race called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a lost update", accept: ["lost update", "lost updates"] },
    wrong: ["a deadlock", "a livelock", "starvation"],
    explanation:
      "A lost update: the second store overwrites the first with a value computed from the old balance, so the first thread's work is lost without any error.",
    hints: ["Something is lost.", "What is lost is an update."],
  }),
  written({
    id: "rc-min-once",
    concept: "conc.races",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rc-lost",
    prompt:
      "Two threads each run `count += 1` once, with count starting at 0. What is the smallest value count can end with?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    check: raceFinals(1, 1) + "[0]",
    wrong: ["0", "2", "3"],
    explanation:
      "1: if both load 0 before either stores, both store 1. It can never be 0, since every store writes a loaded value plus 1.",
    hints: ["What if both load before either stores?", "Can a store ever write 0?"],
  }),
  written({
    id: "rc-safe-of-seventy",
    concept: "conc.races",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rc-lost",
    prompt:
      "Two threads each add 1 to count once, in four instructions each. Of the 70 orders those eight instructions can run in, how many leave count at 2?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["1", "35", "70"],
    explanation:
      "2: only when one thread runs all four of its instructions before the other loads. In every other order the second thread loads before the first stores, and an addition is lost.",
    hints: ["When does the second load see the first store?", "Only if one thread finishes before the other starts."],
  }),
  written({
    id: "rc-cta-name",
    concept: "conc.races",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rc-check",
    prompt:
      "`if key not in cache: cache[key] = load(key)` run by two threads can call `load` twice for the same key. What is this pattern of race called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "check-then-act", accept: ["check then act", "check-and-act", "test-then-act"] },
    wrong: ["read-only sharing", "deadlock", "double free"],
    explanation:
      "Check-then-act: a thread tests a condition, here that the key is missing, and acts on it, while another thread changes the condition in between.",
    hints: ["First it checks, then it acts.", "The condition can change between the two."],
  }),
  written({
    id: "rc-data-race",
    concept: "conc.races",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "rc-check",
    prompt:
      "A data race is two threads touching the same memory at the same time, with nothing ordering them, where at least one of them does what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "writes", accept: ["write", "writes to it", "a write", "writing", "changes it"] },
    wrong: ["reads", "sleeps", "prints"],
    explanation:
      "Writes. Two threads that only read the same memory never disturb each other; once one writes, the other can see a value half-way through a change, or overwrite it.",
    hints: ["Two readers are always safe.", "What can disturb a reader?"],
  }),
  written({
    id: "rc-print-hides",
    concept: "conc.races",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "rc-check",
    prompt:
      "A race shows up in one test run in fifty. Adding print statements to find it makes it vanish. What have the prints changed?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the timing",
      accept: ["timing", "the interleaving", "the order the threads run in", "when the threads switch", "the schedule"],
    },
    wrong: ["the GIL", "the results list", "the switch interval"],
    explanation:
      "The timing: printing is slow I/O, during which a thread gives up the GIL, so the threads switch at different places and the losing interleaving becomes rarer. The race is still there.",
    hints: ["Printing takes time.", "A race depends on when the threads switch."],
  }),
  written({
    id: "rc-final-counts",
    concept: "conc.races",
    mode: "reasoning",
    difficulty: 1,
    slot: "rc-lost",
    prompt: [
      "Model an addition to a shared `count` as three steps: read, which copies `count` into the thread's own variable; add, which adds 1 to that variable; and write, which stores it in `count`. Two threads, A and B, each make `times` additions, so each takes `3 * times` steps, always in its own order.",
      "Write `final_counts(times)`, the set of values `count` can end with, from 0, over every order of the two threads' steps.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "race.py",
      starterCode: "def final_counts(times):\n    return {2 * times}\n",
      tests: `def test_one_each():
    expect_equal(final_counts(1), {1, 2})


def test_two_each():
    expect_equal(final_counts(2), {2, 3, 4})


def test_three_each():
    expect_equal(final_counts(3), {2, 3, 4, 5, 6})


def test_never_below_two_from_two_up():
    expect_equal(min(final_counts(4)), 2)
`,
    },
    solution: `def final_counts(times):
    steps = 3 * times
    finals = set()

    def go(a, b, count, mine_a, mine_b):
        if a == steps and b == steps:
            finals.add(count)
            return
        if a < steps:
            kind = a % 3
            if kind == 0:
                go(a + 1, b, count, count, mine_b)
            elif kind == 1:
                go(a + 1, b, count, mine_a + 1, mine_b)
            else:
                go(a + 1, b, mine_a, mine_a, mine_b)
        if b < steps:
            kind = b % 3
            if kind == 0:
                go(a, b + 1, count, mine_a, count)
            elif kind == 1:
                go(a, b + 1, count, mine_a, mine_b + 1)
            else:
                go(a, b + 1, mine_b, mine_a, mine_b)

    go(0, 0, 0, 0, 0)
    return finals
`,
    hints: [
      "A state is how many steps each thread has taken, the count, and each thread's own variable.",
      "From any state, either thread that has steps left can take its next one: try both.",
      "Step number s of a thread is a read, an add or a write as s % 3 is 0, 1 or 2.",
    ],
  }),
  written({
    id: "rc-simulate",
    concept: "conc.races",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "rc-check",
    prompt: [
      'A schedule is a string of `"A"` and `"B"`, naming the thread that takes each step, in the read, add and write model: a thread\'s steps go read, add, write, read, add, write, and so on. Write `simulate(schedule, start=0)`, which plays the schedule on a shared count that begins at `start` and returns the count at the end.',
      "Then write `lost(schedule)`, how many of the schedule's additions were lost: a thread's write counts as one addition.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "schedule.py",
      starterCode: 'def simulate(schedule, start=0):\n    return start + schedule.count("A") + schedule.count("B")\n',
      tests: `def test_one_after_another():
    expect_equal(simulate("AAABBB"), 2)
    expect_equal(simulate("BBBAAA", start=10), 12)


def test_both_read_first():
    expect_equal(simulate("ABABAB"), 1)
    expect_equal(simulate("AABBBA", start=5), 6)


def test_unfinished_steps_change_nothing():
    expect_equal(simulate("AB"), 0)
    expect_equal(simulate("AAAA", start=3), 4)


def test_lost():
    expect_equal(lost("AAABBB"), 0)
    expect_equal(lost("ABABAB"), 1)
    expect_equal(lost("ABBBAAABBBAA"), 2)
`,
    },
    solution: `def simulate(schedule, start=0):
    count = start
    done = {}
    mine = {}
    for t in schedule:
        step = done.get(t, 0) % 3
        if step == 0:
            mine[t] = count
        elif step == 1:
            mine[t] += 1
        else:
            count = mine[t]
        done[t] = done.get(t, 0) + 1
    return count


def lost(schedule):
    writes = sum(schedule.count(t) // 3 for t in set(schedule))
    return writes - simulate(schedule)
`,
    hints: [
      "Keep, for each thread, how many steps it has taken and the value in its own variable.",
      "A thread's step number modulo 3 says whether it reads, adds or writes.",
      "Every complete group of three steps by a thread is one addition.",
    ],
  }),
];
