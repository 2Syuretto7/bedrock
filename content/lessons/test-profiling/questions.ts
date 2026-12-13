import "server-only";
import { profiledCalls } from "@/content/tpd";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const TREE_CALLS = lines([
  "def leaf(x):",
  "    return x * 2",
  "",
  "",
  "def branch(xs):",
  "    return [leaf(x) for x in xs]",
  "",
  "",
  "def tree(rows):",
  "    return [branch(r) for r in rows]",
]);

const WALK = lines([
  "def walk(node):",
  '    total = node["value"]',
  '    for child in node["children"]:',
  "        total += walk(child)",
  "    return total",
  "",
  "",
  "def leaf(v):",
  '    return {"value": v, "children": []}',
  "",
  "",
  'TREE = {"value": 1, "children": [leaf(2), {"value": 3, "children": [leaf(4), leaf(5)]}]}',
]);

const TABLE = `   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.004    0.004    9.794    9.794 train.py:40(main)
      500    0.210    0.000    9.790    0.020 train.py:22(step)
      500    6.950    0.014    6.950    0.014 data.py:15(decode)
      500    2.410    0.005    2.410    0.005 model.py:8(forward)
      500    0.220    0.000    0.220    0.000 train.py:31(log)
`;

const FOLDED = `main 5
main;load 10
main;load;parse 120
main;load;read 30
main;save 25
main;train;log 15
main;train;step 210
`;

const FOLDED_DEEP = `<module>;main;train;step;forward 340
<module>;main;train;step;backward 410
<module>;main;train;step 30
<module>;main;train;fetch;decode 520
<module>;main;train;fetch 60
<module>;main;train 15
<module>;main;evaluate;forward 95
`;

const DIFF = `cache.py:41: size=12.5 MiB (+12.4 MiB), count=100012 (+100000), average=131 B
model.py:88: size=3.1 MiB (+0 B), count=40 (+0), average=81 KiB
train.py:57: size=4688 B (+4688 B), count=100 (+100), average=47 B
`;

const ALIVE = lines([
  "import weakref",
  "",
  "",
  "class Batch:",
  "    pass",
  "",
  "",
  "kept = []",
  "watches = []",
  "for step in range(6):",
  "    b = Batch()",
  "    watches.append(weakref.ref(b))",
  "    if step % 2 == 0:",
  "        kept.append(b)",
]);

const RINGS = lines([
  "import gc",
  "",
  "",
  "class Node:",
  "    def __init__(self):",
  "        self.next = None",
  "",
  "",
  "gc.collect()",
  "gc.disable()",
  "ring = [Node() for _ in range(4)]",
  "for a, b in zip(ring, ring[1:] + ring[:1]):",
  "    a.next = b",
  "loop = Node()",
  "loop.next = loop",
  "chain = [Node() for _ in range(3)]",
  "chain[0].next = chain[1]",
  "chain[1].next = chain[2]",
  "del ring, chain, a, b",
]);

const TOKENS = lines([
  "_lengths = []",
  "",
  "",
  "def tokens_a(text, cache={}):",
  "    if text not in cache:",
  "        cache[text] = text.split()",
  "    return cache[text]",
  "",
  "",
  "def tokens_b(text):",
  "    words = text.split()",
  "    _lengths.append(len(words))",
  "    return words",
  "",
  "",
  "def tokens_c(text):",
  "    words = text.split()",
  "    return [w.lower() for w in words]",
]);

/** The questions written for Profiling time and memory, each served as written. */
export const questions = [
  // cProfile.
  written({
    id: "pf-sort-cum",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pf-cprofile",
    prompt:
      "Which option to `python -m cProfile` sorts its table by the time each function took, including everything it called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-s cumtime", accept: ["-s cumulative"] },
    wrong: ["-s tottime", "-s ncalls", "-o cumtime"],
    explanation:
      "-s chooses the sort, and cumtime, or cumulative, is the time including callees. tottime leaves callees out, and -o writes the statistics to a file instead.",
    hints: ["-s sorts.", "Cumulative time includes the calls."],
  }),
  written({
    id: "pf-tottime",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-cprofile",
    prompt:
      "Which column of cProfile's table is the time spent running a function's own lines, not the functions it calls?",
    question: { kind: "word" },
    key: { kind: "word", expected: "tottime" },
    wrong: ["cumtime", "percall", "ncalls"],
    explanation: "tottime is the function's own time; cumtime adds everything it called.",
    hints: ["Not the cumulative one.", "Its name begins with tot."],
  }),
  written({
    id: "pf-pstats",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-cprofile",
    prompt: "Which standard-library module sorts and prints the statistics a `cProfile.Profile` collected?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pstats" },
    wrong: ["profile", "timeit", "trace"],
    explanation:
      "pstats.Stats(profiler).sort_stats(...).print_stats(...) reads them. profile is cProfile's slower pure-Python twin, and timeit times small snippets.",
    hints: ["Profile statistics, shortened.", "Six letters."],
  }),
  written({
    id: "pf-enable",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-cprofile",
    prompt: "After `profiler = cProfile.Profile()`, which method call starts it recording calls?",
    question: { kind: "word" },
    key: { kind: "word", expected: "profiler.enable()", accept: ["enable()", "enable", "profiler.enable"] },
    wrong: ["profiler.start()", "profiler.begin()", "profiler.record()"],
    explanation:
      "enable() starts recording and disable() stops it; used as a context manager, the profiler calls both for you.",
    hints: ["The opposite of disable.", "It enables the hook."],
  }),
  written({
    id: "pf-ncalls-leaf",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pf-cprofile",
    prompt: "cProfile profiles a call of `tree([[1, 2], [3, 4, 5], [6]])`. What is ncalls for leaf?",
    question: { kind: "number", code: TREE_CALLS },
    key: { kind: "number", value: 6 },
    wrong: ["3", "1", "7"],
    run: { value: `int(${profiledCalls(TREE_CALLS, "tree([[1, 2], [3, 4, 5], [6]])")}["leaf"])` },
    explanation:
      "tree calls branch once for each of the 3 rows, and branch calls leaf once for each number: 2 + 3 + 1 = 6.",
    hints: ["leaf is called once for each number.", "How many numbers are there in all?"],
  }),
  written({
    id: "pf-primitive",
    concept: "test.cprofile",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pf-cprofile",
    prompt: "cProfile profiles a call of `walk(TREE)`. What does its ncalls column show for walk?",
    question: { kind: "word", code: WALK },
    key: { kind: "word", expected: "5/1" },
    wrong: ["1/5", "5", "4/1"],
    run: { value: `${profiledCalls(WALK, "walk(TREE)")}["walk"]` },
    explanation:
      "walk is called once for each of the 5 nodes, and only the first call comes from outside it, so ncalls reads 5/1: all calls, then primitive ones.",
    hints: ["Count the nodes of TREE.", "A recursive function's ncalls is total/primitive."],
  }),
  written({
    id: "pf-own-time",
    concept: "test.cprofile",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-cprofile",
    prompt:
      "train calls only step and log, and nothing else calls them. cProfile shows train with a cumtime of 7.1 s, step 6.2 s and log 0.4 s. What is train's tottime, in seconds?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    check: "round(7.1 - 6.2 - 0.4, 2)",
    explanation:
      "train's cumtime is its own time plus its callees' cumtime, so its own time is 7.1 - 6.2 - 0.4 = 0.5 seconds.",
    hints: ["cumtime = tottime + the callees' cumtime.", "Take the callees away."],
  }),
  written({
    id: "pf-ceiling",
    concept: "test.cprofile",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-cprofile",
    prompt:
      "A training step takes 400 ms: 300 ms loading data and 100 ms in the model. You make the model four times as fast. How many milliseconds does a step take now?",
    question: { kind: "number" },
    key: { kind: "number", value: 325 },
    check: "300 + 100 / 4",
    explanation:
      "Loading still takes 300 ms and the model now takes 25: 325 ms. Even an infinitely fast model would leave 300, so the loading is what to profile next.",
    hints: ["Only the model's part changes.", "Divide that part by four."],
  }),
  written({
    id: "pf-table",
    concept: "test.cprofile",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "pf-cprofile",
    prompt: "This is part of a cProfile table, sorted by cumtime. Which function's own code takes most of the time?",
    question: { kind: "word", code: TABLE },
    key: { kind: "word", expected: "decode", accept: ["data.py:15(decode)"] },
    explanation:
      "Own time is tottime: decode's 6.95 s is the largest. main and step have large cumtimes only because they call decode and forward.",
    hints: ["Which column is a function's own time?", "Ignore cumtime for this."],
  }),
  written({
    id: "pf-call-counts",
    concept: "test.cprofile",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-cprofile",
    prompt:
      'Write `call_counts(func, *args)`: it calls `func(*args)` between `profiler.enable()` and `profiler.disable()` on a `cProfile.Profile`, and returns a dict from the name of each Python function that was called, `func` included, to its total number of calls, leaving out built-ins, whose file pstats gives as `"~"`. Stop profiling even if `func` raises.',
    question: {
      kind: "code",
      fileName: "counts.py",
      starterCode: "import cProfile\nimport pstats\n\n\ndef call_counts(func, *args):\n    return {}\n",
      tests: `import cProfile as _cProfile


def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)


def leaf(x):
    return x + 1


def branch(xs):
    return [leaf(x) for x in xs]


def tree(rows):
    return sorted(branch(r) for r in rows)


def broken(n):
    return leaf(n) / 0


def test_recursion_counts_every_call():
    expect_equal(call_counts(fib, 5), {"fib": 15})


def test_nested_calls():
    expect_equal(call_counts(tree, [[1, 2], [3]]), {"tree": 1, "branch": 2, "leaf": 3, "<genexpr>": 3})


def test_profiling_stops_after_an_error():
    try:
        call_counts(broken, 1)
    except ZeroDivisionError:
        pass
    other = _cProfile.Profile()
    other.enable()
    other.disable()
`,
    },
    solution: `import cProfile
import pstats


def call_counts(func, *args):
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
    return counts
`,
    hints: [
      "Enable before the call and disable in a finally block.",
      "pstats.Stats(profiler).stats maps (file, line, name) to a tuple whose second item is the total number of calls.",
      "Only one profiler can be enabled at a time, so a profiler left running breaks the next.",
    ],
  }),

  // Sampling profilers.
  written({
    id: "sp-record",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-sampling",
    prompt: "Which py-spy subcommand samples a running process for a while and writes a flame graph?",
    question: { kind: "word" },
    key: { kind: "word", expected: "record", accept: ["py-spy record"] },
    wrong: ["dump", "top", "trace"],
    explanation:
      "py-spy record samples until stopped and writes the graph, -o profile.svg. dump prints the stacks once; top shows them live.",
    hints: ["It records.", "dump reads the stacks only once."],
  }),
  written({
    id: "sp-top",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-sampling",
    prompt: "Which py-spy subcommand shows a running process's busiest functions live, as `top` shows processes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "top", accept: ["py-spy top"] },
    wrong: ["record", "dump", "stat"],
    explanation: "py-spy top refreshes a table of the functions seen most in recent samples, like top for processes.",
    hints: ["Named after the Unix tool.", "Three letters."],
  }),
  written({
    id: "sp-native",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-sampling",
    prompt: "Which py-spy option adds the C and C++ frames of extensions to the Python stacks it samples?",
    question: { kind: "word" },
    key: { kind: "word", expected: "--native" },
    wrong: ["--gil", "--idle", "--subprocesses"],
    explanation:
      "--native shows native frames too. --gil keeps only samples from the thread holding the GIL, --idle keeps idle threads, and --subprocesses follows child processes.",
    hints: ["Native code is compiled code.", "It names the kind of frame it adds."],
  }),
  written({
    id: "sp-kernprof",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pf-sampling",
    prompt:
      "Which command runs prep.py with line_profiler, timing every line of each function decorated with `@profile`, and prints the result?",
    question: { kind: "word" },
    key: { kind: "word", expected: "kernprof -l -v prep.py" },
    wrong: ["python -m cProfile prep.py", "py-spy top prep.py", "kernprof prep.py"],
    explanation:
      "kernprof -l uses line_profiler, and -v prints the result as well as saving it. Without -l, kernprof profiles with cProfile, a function at a time.",
    hints: ["The tool is kernprof.", "-l for line by line, -v to view."],
  }),
  written({
    id: "sp-width",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pf-sampling",
    prompt:
      "A sampler's stacks, folded, each with its number of samples. How many samples wide is train's frame in the flame graph?",
    question: { kind: "number", code: FOLDED },
    key: { kind: "number", value: 225 },
    wrong: ["210", "15", "415"],
    check: `sum(int(l.rsplit(" ", 1)[1]) for l in ${JSON.stringify(FOLDED)}.splitlines() if l.split(" ")[0].split(";")[:2] == ["main", "train"])`,
    explanation:
      "A frame is as wide as every sample it is in: the stacks main;train;log and main;train;step, 15 + 210 = 225.",
    hints: ["Add every line whose stack passes through train.", "There is no line for train on its own."],
  }),
  written({
    id: "sp-self",
    concept: "test.sampling-profilers",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "pf-sampling",
    prompt: "In how many samples was load running its own lines, with nothing it called on top of it?",
    question: { kind: "number", code: FOLDED },
    key: { kind: "number", value: 10 },
    wrong: ["160", "150", "120"],
    check: `sum(int(l.rsplit(" ", 1)[1]) for l in ${JSON.stringify(FOLDED)}.splitlines() if l.split(" ")[0] == "main;load")`,
    explanation:
      "Only the stack that ends at load, main;load 10, has load on top. The 150 in parse and read are load's callees' time.",
    hints: ["Its own time is the stacks that end with it.", "Find the line that stops at load."],
  }),
  written({
    id: "sp-estimate",
    concept: "test.sampling-profilers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-sampling",
    prompt:
      "py-spy samples a process 100 times a second for 30 seconds, and decode is on the stack in 900 of the samples. About how many seconds did the process spend with decode on the stack?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    check: "900 / 100",
    explanation:
      "Each sample stands for a hundredth of a second, so 900 samples are about 9 seconds, 30 per cent of the 3,000 taken.",
    hints: ["How much time does one sample stand for?", "900 samples at 100 a second."],
  }),
  written({
    id: "sp-samples-needed",
    concept: "test.sampling-profilers",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "pf-sampling",
    prompt:
      "A function is on the stack 2 per cent of the time. On average, how many samples must a profiler take to see it on the stack 50 times?",
    question: { kind: "number" },
    key: { kind: "number", value: 2500 },
    check: "round(50 / 0.02)",
    explanation:
      "Each sample sees it with chance 0.02, so 50 sightings take about 50 / 0.02 = 2,500 samples, 25 seconds at 100 a second.",
    hints: ["What share of samples see it?", "Divide the sightings you want by that share."],
  }),
  written({
    id: "sp-hottest",
    concept: "test.sampling-profilers",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-sampling",
    prompt: "A sampler's stacks, folded. Which function spends the most samples running its own lines?",
    question: { kind: "word", code: FOLDED_DEEP },
    key: { kind: "word", expected: "decode" },
    check: `(lambda rows: (lambda c: max(c, key=c.get))(sum((__import__("collections").Counter({r.split(" ")[0].split(";")[-1]: int(r.rsplit(" ", 1)[1])}) for r in rows), __import__("collections").Counter())))(${JSON.stringify(FOLDED_DEEP)}.splitlines())`,
    explanation:
      "Own time is the stacks that end with a function. decode ends 520; forward ends two stacks, 340 + 95 = 435; backward 410. train and step are wide only because of what they call.",
    hints: ["Look at the last name of each line.", "A function can end more than one line: add them."],
  }),
  written({
    id: "sp-fold",
    concept: "test.sampling-profilers",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pf-sampling",
    prompt:
      "Write `fold(samples)`, the step between a sampler and a flame graph. Each sample is a list of function names, outermost first. Return the folded lines: one for each different stack, its names joined by `;`, a space, and how many samples had that stack, in alphabetical order. Leave out empty samples, taken while no Python code ran.",
    question: {
      kind: "code",
      fileName: "fold.py",
      starterCode: "def fold(samples):\n    return []\n",
      tests: `def test_counts_each_stack():
    samples = [["main", "load"], ["main", "train"], ["main", "load"], ["main"]]
    expect_equal(fold(samples), ["main 1", "main;load 2", "main;train 1"])


def test_empty_samples_are_left_out():
    expect_equal(fold([[], ["main"], []]), ["main 1"])


def test_order_of_names_matters():
    expect_equal(fold([["a", "b"], ["b", "a"]]), ["a;b 1", "b;a 1"])


def test_nothing_sampled():
    expect_equal(fold([]), [])
`,
    },
    solution: `from collections import Counter


def fold(samples):
    counts = Counter(";".join(s) for s in samples if s)
    return [f"{stack} {n}" for stack, n in sorted(counts.items())]
`,
    hints: [
      "Join each sample into one string first.",
      "collections.Counter counts equal strings.",
      "Sort the stacks before you format them.",
    ],
  }),

  // Memory.
  written({
    id: "mm-start",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pf-memory",
    prompt: "Which call starts tracemalloc recording the memory Python allocates?",
    question: { kind: "word" },
    key: { kind: "word", expected: "tracemalloc.start()", accept: ["start()", "tracemalloc.start"] },
    wrong: ["tracemalloc.enable()", "tracemalloc.take_snapshot()", "gc.enable()"],
    explanation: "tracemalloc.start() begins recording; until then there is nothing to snapshot.",
    hints: ["The opposite of stop.", "It is in tracemalloc."],
  }),
  written({
    id: "mm-traced",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pf-memory",
    prompt: "Which tracemalloc function returns, as a pair, the bytes Python has allocated now and at the peak?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "get_traced_memory()",
      accept: ["tracemalloc.get_traced_memory()", "get_traced_memory"],
    },
    wrong: ["get_tracemalloc_memory()", "take_snapshot()", "reset_peak()"],
    explanation:
      "get_traced_memory() gives (current, peak). get_tracemalloc_memory() is the memory tracemalloc itself uses to keep its records.",
    hints: ["It gets the traced memory.", "Not the memory tracemalloc uses for itself."],
  }),
  written({
    id: "mm-reset",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-memory",
    prompt:
      "Which tracemalloc function sets the peak back to what is allocated now, so that the next peak measured is one step's?",
    question: { kind: "word" },
    key: { kind: "word", expected: "reset_peak()", accept: ["tracemalloc.reset_peak()", "reset_peak"] },
    wrong: ["clear_traces()", "stop()", "start()"],
    explanation:
      "reset_peak() keeps every record and moves only the peak. clear_traces() forgets the records, and stop() stops recording.",
    hints: ["It resets one number.", "The number is the peak."],
  }),
  written({
    id: "mm-statistics",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-memory",
    prompt: "Which method of a tracemalloc snapshot lists the lines of code that hold the most memory?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "statistics()",
      accept: ["statistics", 'statistics("lineno")', "snapshot.statistics()"],
    },
    wrong: ["compare_to()", "filter_traces()", "dump()"],
    explanation:
      'snapshot.statistics("lineno") groups the memory by the line that allocated it, largest first. compare_to compares two snapshots, and dump saves one to a file.',
    hints: ["It gives statistics.", 'It takes "lineno" to group by line.'],
  }),
  written({
    id: "mm-compare",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-memory",
    prompt: "Which method of a tracemalloc snapshot lists what grew since an earlier snapshot, line by line?",
    question: { kind: "word" },
    key: { kind: "word", expected: "compare_to()", accept: ["compare_to", 'compare_to(earlier, "lineno")'] },
    wrong: ["statistics()", "filter_traces()", "load()"],
    explanation:
      'later.compare_to(earlier, "lineno") gives each line\'s size and count, and how much each changed, biggest change first.',
    hints: ["It compares.", "It is called on the later snapshot."],
  }),
  written({
    id: "mm-rss",
    concept: "test.memory-profiling",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-memory",
    prompt: "Which column of `ps aux` shows the resident memory of each process, the RAM it actually holds?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RSS" },
    wrong: ["VSZ", "TIME", "PID"],
    explanation:
      "RSS is the resident set size, in kilobytes. VSZ is the whole virtual address space, most of which may never be in RAM.",
    hints: ["Resident set size.", "Three letters."],
  }),
  written({
    id: "mm-peak",
    concept: "test.memory-profiling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pf-memory",
    prompt:
      "A step allocates a 400 MB batch, then 300 MB of activations, then frees the batch, then allocates 200 MB of gradients, then frees the activations. What is its peak, in MB above where it started?",
    question: { kind: "number" },
    key: { kind: "number", value: 700 },
    check: "(lambda steps: max(__import__('itertools').accumulate(steps)))([400, 300, -400, 200, -300])",
    explanation:
      "The running total is 400, 700, 300, 500, 200. The peak, 700, comes before anything is freed, though the step ends at 200.",
    hints: ["Keep a running total.", "The peak is the largest the total ever is, not where it ends."],
  }),
  written({
    id: "mm-diff",
    concept: "test.memory-profiling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-memory",
    prompt:
      "A program took a snapshot, ran the same step 100 times, took another, and printed `compare_to`. On average, how many objects does each step leave behind on line 41 of cache.py?",
    question: { kind: "number", code: DIFF },
    key: { kind: "number", value: 1000 },
    check: "100000 // 100",
    explanation:
      "count=100012 (+100000): 100,000 more objects than before, over 100 steps, is 1,000 a step, about 124 KiB. That steady growth is the leak.",
    hints: ["The number in brackets is the change.", "Share it between the steps."],
  }),
  written({
    id: "mm-peak-bytes",
    concept: "test.memory-profiling",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-memory",
    prompt:
      "Write `peak_bytes(func, *args)`: it calls `func(*args)` and returns the peak memory Python allocated during the call, in bytes above what was allocated when the call began, using tracemalloc. Call `tracemalloc.start()` if it is not already tracing, and `tracemalloc.stop()` afterwards only if you started it.",
    question: {
      kind: "code",
      fileName: "peak.py",
      starterCode: "import tracemalloc\n\n\ndef peak_bytes(func, *args):\n    return 0\n",
      tests: `import tracemalloc as _t


def make_list(n):
    return len([k for k in range(n)])


def make_lazy(n):
    return sum(1 for k in range(n))


def test_a_list_of_pointers():
    expect_equal(peak_bytes(make_list, 100_000) > 100_000 * 4, True)


def test_a_generator_holds_almost_nothing():
    expect_equal(peak_bytes(make_lazy, 100_000) < 10_000, True)


def test_doing_nothing():
    expect_equal(peak_bytes(lambda: None) < 1_000, True)


def test_stops_only_what_it_started():
    peak_bytes(make_lazy, 10)
    expect_equal(_t.is_tracing(), False)
    _t.start()
    peak_bytes(make_lazy, 10)
    expect_equal(_t.is_tracing(), True)
    _t.stop()
`,
    },
    solution: `import tracemalloc


def peak_bytes(func, *args):
    started = not tracemalloc.is_tracing()
    if started:
        tracemalloc.start()
    try:
        tracemalloc.reset_peak()
        before, _ = tracemalloc.get_traced_memory()
        func(*args)
        _, peak = tracemalloc.get_traced_memory()
        return peak - before
    finally:
        if started:
            tracemalloc.stop()
`,
    hints: [
      "tracemalloc.is_tracing() says whether it is already running.",
      "reset_peak() first, so the peak is this call's.",
      "Take what was allocated at the start away from the peak.",
    ],
  }),

  // Leaks.
  written({
    id: "lk-collect",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pf-leaks",
    prompt: "Which call runs Python's cyclic garbage collector now, rather than waiting for it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "gc.collect()", accept: ["collect()", "gc.collect"] },
    wrong: ["gc.enable()", "gc.freeze()", "gc.get_objects()"],
    explanation: "gc.collect() runs a full collection and returns the number of unreachable objects it found.",
    hints: ["The module is gc.", "It collects."],
  }),
  written({
    id: "lk-weakref",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pf-leaks",
    prompt: "Which standard-library module gives references that do not keep an object alive?",
    question: { kind: "word" },
    key: { kind: "word", expected: "weakref" },
    wrong: ["gc", "copy", "ctypes"],
    explanation: "weakref.ref(obj) refers to obj without counting, and gives None once obj has been freed.",
    hints: ["A reference that is not strong.", "Seven letters."],
  }),
  written({
    id: "lk-weakdict",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-leaks",
    prompt: "Which class in weakref is a dict whose entries vanish once nothing else refers to their values?",
    question: { kind: "word" },
    key: { kind: "word", expected: "WeakValueDictionary", accept: ["weakref.WeakValueDictionary"] },
    wrong: ["WeakKeyDictionary", "WeakSet", "OrderedDict"],
    explanation:
      "WeakValueDictionary holds its values weakly, so a cache built on it never keeps a model alive by itself. WeakKeyDictionary holds its keys weakly instead.",
    hints: ["The values are held weakly.", "Weak, Value, Dictionary."],
  }),
  written({
    id: "lk-referrers",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pf-leaks",
    prompt: "Which gc function lists the objects that refer to a given object, to find what keeps it alive?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "gc.get_referrers()",
      accept: ["get_referrers()", "gc.get_referrers", "get_referrers"],
    },
    wrong: ["gc.get_referents()", "gc.get_objects()", "gc.get_count()"],
    explanation:
      "gc.get_referrers(obj) lists what refers to obj. gc.get_referents(obj) goes the other way, listing what obj refers to.",
    hints: ["Referrers refer to it.", "Referents are what it refers to."],
  }),
  written({
    id: "lk-alive",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pf-leaks",
    prompt: "After this runs, how many of the weak references in `watches` still return a Batch?",
    question: { kind: "number", code: ALIVE },
    key: { kind: "number", value: 4 },
    wrong: ["3", "6", "1"],
    run: { value: "sum(w() is not None for w in watches)" },
    explanation:
      "kept holds the batches of steps 0, 2 and 4, and the name b still refers to the last one, from step 5: four are alive.",
    hints: ["Which batches does kept hold?", "Does any name still refer to a batch after the loop?"],
  }),
  written({
    id: "lk-lru",
    concept: "test.leaks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "pf-leaks",
    prompt:
      "Which decorator from functools, put on a method, keeps every instance the method was called on alive for as long as its cache lasts?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "lru_cache",
      accept: ["functools.lru_cache", "@lru_cache", "@functools.lru_cache", "cache", "functools.cache"],
    },
    wrong: ["wraps", "partial", "total_ordering"],
    explanation:
      "The cache's keys include self, so each instance stays referred to by the cache, shared by the whole class, until it is cleared.",
    hints: ["It caches results.", "Its keys include every argument, self too."],
  }),
  written({
    id: "lk-rings",
    concept: "test.leaks",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pf-leaks",
    prompt: "After this runs, the program calls `gc.collect()`. How many unreachable objects does it report?",
    question: { kind: "number", code: RINGS },
    key: { kind: "number", value: 4 },
    run: { value: "__import__('gc').collect()" },
    explanation:
      "The four nodes of ring refer to each other in a cycle, so they never reach a count of zero: only the collector frees them. chain has no cycle, so its nodes were freed by counting as soon as it was deleted, and loop is still named.",
    hints: ["Which objects are in a cycle?", "A cycle that a name still reaches is not garbage."],
  }),
  written({
    id: "lk-rate",
    concept: "test.leaks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-leaks",
    prompt:
      "A process uses 1,240 MB after 10 training steps and 1,740 MB after 110. If it grows steadily, how many MB does each step leak?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    check: "(1740 - 1240) / (110 - 10)",
    explanation: "500 MB over 100 steps is 5 MB a step: a run of 100,000 steps would need nearly 500 GB more.",
    hints: ["How much did it grow, over how many steps?", "Divide."],
  }),
  written({
    id: "lk-holds",
    concept: "test.leaks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pf-leaks",
    prompt:
      "Each function is called with a million different texts. Which of them keeps every text's list of words alive?",
    question: { kind: "word", code: TOKENS },
    key: { kind: "word", expected: "tokens_a" },
    run: {
      value:
        '[name for name, f in [("tokens_a", tokens_a), ("tokens_b", tokens_b), ("tokens_c", tokens_c)] if (f("a b c " + name), any(isinstance(v, list) and v == ["a", "b", "c", name] for v in (f.__defaults__ or [{}])[0].values()))[1]][0]',
    },
    explanation:
      "tokens_a's default dict is made once and kept for ever, so it holds every text and its words. tokens_b keeps only a small number for each call, and tokens_c keeps nothing.",
    hints: ["Which function stores the words somewhere that lasts?", "A default value is made once, when def runs."],
  }),
  written({
    id: "lk-weak-cache",
    concept: "test.leaks",
    mode: "reasoning",
    difficulty: 1,
    slot: "pf-leaks",
    prompt:
      "Write a class `ModelCache` that finds loaded models by name without keeping them alive. `put(name, model)` stores one, `get(name)` gives it, or None once nothing else refers to it, and `len(cache)` counts the models still alive.",
    question: {
      kind: "code",
      fileName: "cache.py",
      starterCode:
        "import weakref\n\n\nclass ModelCache:\n    def put(self, name, model):\n        pass\n\n    def get(self, name):\n        return None\n",
      tests: `import gc as _gc


class Model:
    def __init__(self, name):
        self.name = name


def test_gives_back_a_live_model():
    cache = ModelCache()
    m = Model("small")
    cache.put("small", m)
    expect_equal(cache.get("small") is m, True)
    expect_equal(len(cache), 1)


def test_does_not_keep_a_model_alive():
    cache = ModelCache()
    m = Model("big")
    cache.put("big", m)
    del m
    _gc.collect()
    expect_equal(cache.get("big"), None)
    expect_equal(len(cache), 0)


def test_unknown_name():
    expect_equal(ModelCache().get("missing"), None)


def test_two_caches_are_separate():
    a, b = ModelCache(), ModelCache()
    m = Model("x")
    a.put("x", m)
    expect_equal(b.get("x"), None)
`,
    },
    solution: `import weakref


class ModelCache:
    def __init__(self):
        self.models = weakref.WeakValueDictionary()

    def put(self, name, model):
        self.models[name] = model

    def get(self, name):
        return self.models.get(name)

    def __len__(self):
        return len(self.models)
`,
    hints: [
      "weakref has a dict that holds its values weakly.",
      "Make it in __init__, so that each cache has its own.",
      "len(cache) calls __len__.",
    ],
  }),
];
