import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const SETUP_CALLS = lines([
  "import timeit",
  "",
  "calls = 0",
  "",
  "",
  "def make_data():",
  "    global calls",
  "    calls += 1",
  "    return list(range(1000))",
  "",
  "",
  'timeit.repeat("sum(data)", setup="data = make_data()", globals=globals(), number=100, repeat=5)',
]);

const STEP_CALLS = lines([
  "import timeit",
  "",
  "count = 0",
  "",
  "",
  "def step():",
  "    global count",
  "    count += 1",
  "",
  "",
  "timeit.timeit(step, number=200)",
  "timeit.repeat(step, number=50, repeat=3)",
]);

const GC_STATES = lines([
  "import gc",
  "import timeit",
  "",
  "states = []",
  'timeit.timeit("states.append(gc.isenabled())", globals=globals(), number=3)',
  'timeit.timeit("states.append(gc.isenabled())", setup="gc.enable()", globals=globals(), number=2)',
]);

const SORTED_INPUT = lines([
  "import random",
  "import timeit",
  "",
  "ordered = list(range(100_000))",
  "shuffled = random.sample(ordered, len(ordered))",
  "",
  'fast = timeit.timeit("sorted(ordered)", globals=globals(), number=20)',
  'slow = timeit.timeit("sorted(shuffled)", globals=globals(), number=20)',
]);

/** The questions written for Benchmarking, each served as written. */
export const questions = [
  // Timing a run.
  written({
    id: "bm-perf-counter",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bm-timing",
    prompt: "Which function from the time module should time a benchmark: monotonic, and with the finest resolution?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "time.perf_counter()",
      accept: ["perf_counter()", "perf_counter", "time.perf_counter"],
    },
    wrong: ["time.time()", "time.process_time()", "time.sleep()"],
    explanation:
      "perf_counter is monotonic and as fine as the system allows. time() is the wall clock and can jump; process_time counts only this process's CPU time, not waiting.",
    hints: ["It is made for measuring performance.", "Not the wall clock."],
  }),
  written({
    id: "bm-timeit",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bm-timing",
    prompt: "Which standard-library module times a small statement many times, and can be run with `python -m`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "timeit" },
    wrong: ["cProfile", "time", "trace"],
    explanation: 'python -m timeit "stmt" runs it in loops, repeats the timing, and prints the best time per loop.',
    hints: ["It times it.", "Six letters."],
  }),
  written({
    id: "bm-repeat-option",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bm-timing",
    prompt: 'In `python -m timeit -n 1000 -r 7 "sorted(xs)"`, which option sets how many separate timings are taken?',
    question: { kind: "word" },
    key: { kind: "word", expected: "-r", accept: ["--repeat", "-r 7"] },
    wrong: ["-n", "-s", "-u"],
    explanation:
      "-r is repeat, the number of timings; -n is how many times the statement runs within each; -s is setup and -u the unit.",
    hints: ["r for repeat.", "-n counts loops within one timing."],
  }),
  written({
    id: "bm-setup-option",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bm-timing",
    prompt: "Which `python -m timeit` option gives setup code that runs before the timing and is not timed?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-s", accept: ["--setup"] },
    wrong: ["-n", "-r", "-p"],
    explanation: '-s, setup, such as -s "xs = list(range(100))", builds the data once, outside the timed loop.',
    hints: ["s for setup.", "One letter."],
  }),
  written({
    id: "bm-sync",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bm-timing",
    prompt:
      "Timing a step on a GPU, what must the program do just before it reads the clock at the end, so that the time includes the GPU's work?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "synchronise",
      accept: ["synchronize", "torch.cuda.synchronize()", "synchronise the GPU", "synchronize the GPU", "sync"],
    },
    wrong: ["warm up", "collect garbage", "sleep"],
    explanation:
      "GPU work runs asynchronously, so the call returns before the work is done. Synchronising waits for it; without it you time only the queueing.",
    hints: ["The work may not have finished when the call returns.", "Wait for the GPU to catch up."],
  }),
  written({
    id: "bm-gc",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "bm-timing",
    prompt: "timeit switches one part of Python off while it times, unless the setup switches it back on. Which?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "garbage collection",
      accept: ["the garbage collector", "garbage collector", "gc", "the gc", "the cyclic garbage collector"],
    },
    wrong: ["the GIL", "the cache", "tracemalloc"],
    explanation:
      "timeit turns off the cyclic garbage collector so that its pauses do not land in the timings; code that makes a lot of garbage then looks faster than it is.",
    hints: ["It runs now and then to free cycles.", "Its module is gc."],
  }),
  written({
    id: "bm-minimum",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "bm-timing",
    prompt: "For a small benchmark, timeit reports which of its repeated timings, since noise only ever adds time?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the minimum",
      accept: ["minimum", "min", "the min", "the best", "best", "the fastest", "fastest", "the lowest", "lowest"],
    },
    wrong: ["the mean", "the maximum", "the last"],
    explanation:
      "It prints the best of the repeats: interruptions only slow a run down, so the fastest is the closest to the code's own time.",
    hints: ["Noise only ever adds time.", "Which timing has the least noise in it?"],
  }),
  written({
    id: "bm-step-calls",
    concept: "test.benchmarks",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "bm-timing",
    prompt: "How many times is step called in all?",
    question: { kind: "number", code: STEP_CALLS },
    key: { kind: "number", value: 350 },
    wrong: ["250", "200", "203"],
    run: { value: "count" },
    explanation: "timeit runs it number = 200 times; repeat runs number = 50 three times, 150 more: 350.",
    hints: ["number is the calls in one timing.", "repeat takes that many timings."],
  }),
  written({
    id: "bm-setup-calls",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bm-timing",
    prompt: "How many times does make_data run?",
    question: { kind: "number", code: SETUP_CALLS },
    key: { kind: "number", value: 5 },
    run: { value: "calls" },
    explanation:
      "Setup runs once before each timing, not before each loop: five repeats, five calls. The 100 sums inside each timing share the data.",
    hints: ["Setup is not timed.", "Is it run once per loop, or once per timing?"],
  }),
  written({
    id: "bm-median",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "bm-timing",
    prompt:
      "Nine runs took, in milliseconds and in order: 41, 23, 20, 21, 20, 25, 20, 22, 21. Leaving out the first two as warm-up, what is the median of the rest?",
    question: { kind: "number" },
    key: { kind: "number", value: 21 },
    check: "__import__('statistics').median([20, 21, 20, 25, 20, 22, 21])",
    explanation: "The seven left, sorted, are 20, 20, 20, 21, 21, 22, 25, and the middle one is 21.",
    hints: ["Drop 41 and 23.", "Sort the rest and take the middle."],
  }),
  written({
    id: "bm-throughput",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "bm-timing",
    prompt:
      "A training step processes a batch of 256 sequences in 80 ms. What is its throughput, in sequences a second?",
    question: { kind: "number" },
    key: { kind: "number", value: 3200 },
    check: "256 / 0.080",
    explanation: "256 sequences in 0.08 seconds is 256 / 0.08 = 3,200 a second; the latency of the step is 80 ms.",
    hints: ["Throughput is items over time.", "80 ms is 0.08 seconds."],
  }),
  written({
    id: "bm-per-loop",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bm-timing",
    prompt:
      "`python -m timeit` prints `2000 loops, best of 5: 145 usec per loop`. How many milliseconds did the best of the five timings take in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 290 },
    check: "2000 * 145 / 1000",
    explanation: "Each timing runs 2,000 loops, at 145 µs each the best took 290,000 µs, which is 290 ms.",
    hints: ["Per loop, times the loops in one timing.", "1,000 µs make a millisecond."],
  }),
  written({
    id: "bm-bench",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bm-timing",
    prompt:
      "Write `bench(func, repeats, warmup, clock)`: call `func()` `warmup` times untimed, then `repeats` times, reading `clock()` just before and just after each of these calls, and return a pair: the minimum and the median of their times.",
    question: {
      kind: "code",
      fileName: "bench.py",
      starterCode: "import statistics\n\n\ndef bench(func, repeats, warmup, clock):\n    return (0, 0)\n",
      tests: `class Machine:
    """A clock that moves on only when work is done: each call of work costs the next of costs."""

    def __init__(self, costs):
        self.now = 0
        self.costs = list(costs)
        self.calls = 0
        self.reads = 0

    def clock(self):
        self.reads += 1
        return self.now

    def work(self):
        self.now += self.costs[self.calls]
        self.calls += 1


def test_minimum_and_median():
    m = Machine([5, 3, 4])
    expect_equal(bench(m.work, 3, 0, m.clock), (3, 4))


def test_warm_up_runs_are_not_timed():
    m = Machine([50, 40, 5, 3, 4])
    expect_equal(bench(m.work, 3, 2, m.clock), (3, 4))
    expect_equal(m.calls, 5)


def test_reads_the_clock_around_each_call():
    m = Machine([2, 2, 2, 2])
    bench(m.work, 4, 0, m.clock)
    expect_equal(m.reads, 8)


def test_median_of_an_even_number():
    m = Machine([1, 9, 3, 5])
    expect_equal(bench(m.work, 4, 0, m.clock), (1, 4))
`,
    },
    solution: `import statistics


def bench(func, repeats, warmup, clock):
    for _ in range(warmup):
        func()
    times = []
    for _ in range(repeats):
        start = clock()
        func()
        times.append(clock() - start)
    return (min(times), statistics.median(times))
`,
    hints: [
      "Run the warm-up calls first, with no clock at all.",
      "Each time is the clock after the call minus the clock before it.",
      "statistics.median averages the middle two of an even number.",
    ],
  }),
  written({
    id: "bm-per-loop-parse",
    concept: "test.benchmarks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "bm-timing",
    prompt:
      "Write `per_loop(line)`: given the line `python -m timeit` prints, such as `2000 loops, best of 5: 145 usec per loop`, return the time per loop in seconds, as a float. The unit is nsec, usec, msec or sec.",
    question: {
      kind: "code",
      fileName: "timeit_line.py",
      starterCode: "def per_loop(line):\n    return 0.0\n",
      tests: `def test_microseconds():
    expect_close(per_loop("2000 loops, best of 5: 145 usec per loop"), 145e-6)


def test_nanoseconds():
    expect_close(per_loop("50000000 loops, best of 5: 4.71 nsec per loop"), 4.71e-9)


def test_milliseconds():
    expect_close(per_loop("100 loops, best of 7: 2.5 msec per loop"), 2.5e-3)


def test_one_loop_in_seconds():
    expect_close(per_loop("1 loop, best of 5: 2.03 sec per loop"), 2.03)
`,
    },
    solution: `SCALE = {"nsec": 1e-9, "usec": 1e-6, "msec": 1e-3, "sec": 1.0}


def per_loop(line):
    timing = line.split(": ", 1)[1]
    value, unit = timing.split()[:2]
    return float(value) * SCALE[unit]
`,
    hints: [
      "The time comes after the colon.",
      "Split that part into words: the number, then the unit.",
      "A dict from unit to seconds turns the unit into a factor.",
    ],
  }),

  // Comparing two versions.
  written({
    id: "mb-folded",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "bm-compare",
    prompt:
      '`python -m timeit "2 ** 20"` reports about 5 ns a loop. Python folded the power when it compiled the statement. What is actually being timed?',
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "loading a constant",
      accept: ["a constant", "loading the constant", "a constant load", "LOAD_CONST"],
    },
    wrong: ["computing the power", "a function call", "the garbage collector"],
    explanation:
      "The compiler works out 2 ** 20 once and stores 1048576, so each loop only loads that constant. To time the power, make one operand a name set in the setup.",
    hints: ["What does the compiled statement do each loop?", "dis.dis shows LOAD_CONST."],
  }),
  written({
    id: "mb-dead-code",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "bm-compare",
    prompt:
      "A C++ benchmark times a loop that adds up a vector, then never uses the sum. Built with `-O2`, it reports 0 ns. What is the compiler's optimisation that removed the loop called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "dead code elimination", accept: ["dead-code elimination", "dead code removal"] },
    wrong: ["loop unrolling", "inlining", "vectorisation"],
    explanation:
      "Code whose result is never used is dead, and the optimiser removes it. Use the result, by printing it or passing it to a benchmark library's do-not-optimise helper.",
    hints: ["The sum is never used.", "Unused code is called dead."],
  }),
  written({
    id: "mb-interleave",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "bm-compare",
    prompt:
      "To compare versions A and B on a machine whose speed drifts while you measure, in what order should their runs go?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "alternating",
      accept: ["alternate", "interleaved", "interleave", "ABAB", "A, B, A, B", "alternately", "A B A B"],
    },
    wrong: ["all of A, then all of B", "B first, then A", "the faster first"],
    explanation:
      "Alternating spreads any drift over both: all of A then all of B gives B whatever slowing the machine did in the meantime.",
    hints: ["Drift falls on whichever runs later.", "Make both run early and late."],
  }),
  written({
    id: "mb-sorted",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bm-compare",
    prompt:
      "Here `fast` comes out far smaller than `slow`, though both sort 100,000 numbers. What is it about `ordered` that makes sorting it so quick?",
    question: { kind: "word", code: SORTED_INPUT },
    key: {
      kind: "word",
      expected: "already sorted",
      accept: ["it is already sorted", "it is sorted", "sorted", "in order"],
    },
    wrong: ["it is smaller", "it is cached", "it has no duplicates"],
    explanation:
      "Python's sort finds runs that are already in order, so a sorted list takes one pass. A benchmark on sorted input says little about real, unsorted data.",
    hints: ["Look at how ordered is made.", "Sorting finds runs already in order."],
  }),
  written({
    id: "mb-gc-states",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "bm-compare",
    prompt: "After this runs, how many of the values in `states` are False?",
    question: { kind: "number", code: GC_STATES },
    key: { kind: "number", value: 3 },
    wrong: ["0", "5", "2"],
    run: { value: "states.count(False)" },
    explanation:
      "timeit turns the garbage collector off while it times, so the first three see it off; the second timing's setup turns it back on, so its two see it on.",
    hints: ["What does timeit do to gc while timing?", "What does the second setup do?"],
  }),
  written({
    id: "mb-speed-up",
    concept: "test.microbenchmarks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bm-compare",
    prompt: "The old version takes 120 ms and the new one 80 ms. How many times as fast is the new one?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["0.67", "40", "1.33"],
    check: "120 / 80",
    explanation: "Speed-up is old over new: 120 / 80 = 1.5. It is a third less time, which is half as fast again.",
    hints: ["Old time divided by new.", "Not the difference."],
  }),
  written({
    id: "mb-drift",
    concept: "test.microbenchmarks",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "bm-compare",
    prompt:
      "Versions A and B both truly take 50 ms, but the machine slows by 1 ms with every run: run 0 takes 50, run 1 takes 51, and so on. You run A five times and then B five times. By how many milliseconds do their means differ?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    check: "sum(range(55, 60)) / 5 - sum(range(50, 55)) / 5",
    explanation:
      "A's runs take 50 to 54, mean 52; B's take 55 to 59, mean 57. B looks 5 ms slower though the two are the same. Alternating, A's would be 50, 52, …, 58 and B's 51, …, 59: 1 ms apart.",
    hints: ["Write down each run's time.", "Which runs does each version get?"],
  }),
  written({
    id: "mb-sizes",
    concept: "test.microbenchmarks",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "bm-compare",
    prompt:
      "At n = 10, version A takes 2 µs and B takes 5 µs. A's time grows with n², B's in proportion to n. At n = 1,000, how many times as fast as A is B?",
    question: { kind: "number" },
    key: { kind: "number", value: 40 },
    check: "(2 * (1000 / 10) ** 2) / (5 * (1000 / 10))",
    explanation:
      "n is 100 times larger, so A takes 2 × 100² = 20,000 µs and B 5 × 100 = 500 µs: B is 40 times as fast, though at n = 10 it was slower.",
    hints: ["How many times larger is n?", "Square that for A."],
  }),
  written({
    id: "mb-compare",
    concept: "test.microbenchmarks",
    mode: "reasoning",
    difficulty: 1,
    slot: "bm-compare",
    prompt:
      "Write `compare(old, new, inputs, repeats, clock)`. First call both on every input and raise ValueError if they ever differ. Then, `repeats` times, time `old` over all the inputs, then `new` over all the inputs, reading `clock()` before and after each, so that the two alternate. Return the speed-up: the median of old's times over the median of new's.",
    question: {
      kind: "code",
      fileName: "compare.py",
      starterCode: "import statistics\n\n\ndef compare(old, new, inputs, repeats, clock):\n    return 1.0\n",
      tests: `class Machine:
    """Each call of a version costs it time on this clock, and the calls are recorded in order."""

    def __init__(self):
        self.now = 0
        self.log = []

    def clock(self):
        return self.now

    def version(self, name, cost, result=lambda x: 2 * x):
        def run(x):
            self.now += cost(len(self.log)) if callable(cost) else cost
            self.log.append(name)
            return result(x)

        return run


def test_speed_up():
    m = Machine()
    expect_close(compare(m.version("old", 10), m.version("new", 4), [1, 2, 3], 5, m.clock), 2.5)


def test_different_results_are_refused():
    m = Machine()
    with expect_raises(ValueError):
        compare(m.version("old", 10), m.version("new", 4, lambda x: x + 1), [1, 2], 3, m.clock)


def test_the_versions_alternate():
    m = Machine()
    compare(m.version("old", 3), m.version("new", 2), [1, 2], 3, m.clock)
    timed = m.log[4:]
    expect_equal(timed, ["old", "old", "new", "new"] * 3)


def test_the_median_ignores_one_slow_round():
    m = Machine()
    slow_first = lambda calls: 100 if calls == 2 else 10
    expect_close(compare(m.version("old", slow_first), m.version("new", 5), [7], 3, m.clock), 2.0)
`,
    },
    solution: `import statistics


def compare(old, new, inputs, repeats, clock):
    for x in inputs:
        if old(x) != new(x):
            raise ValueError(f"old and new differ on {x!r}")
    times = {old: [], new: []}
    for _ in range(repeats):
        for version in (old, new):
            start = clock()
            for x in inputs:
                version(x)
            times[version].append(clock() - start)
    return statistics.median(times[old]) / statistics.median(times[new])
`,
    hints: [
      "Check every input before timing anything.",
      "In each round, time old over all the inputs, then new.",
      "Keep each version's times in its own list, and divide the medians.",
    ],
  }),
];
