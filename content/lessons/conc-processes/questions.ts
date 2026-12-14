import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Processes in parallel, each served as written. */
export const questions = [
  // Processes.
  written({
    id: "mp-gil",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mp-pool",
    prompt:
      "Four threads doing pure-Python arithmetic take as long as one thread; four processes take about a quarter as long. What does each process have its own of that the four threads share?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "GIL",
      accept: ["a GIL", "its own GIL", "global interpreter lock", "the global interpreter lock", "interpreter lock"],
    },
    wrong: ["stack", "core", "program counter"],
    explanation:
      "A GIL: each process runs its own interpreter, with its own global interpreter lock, so their Python runs at once on different cores. Threads each have their own stack too, but take turns at one GIL.",
    hints: ["What stops threads running Python at once?", "A process is a whole interpreter."],
  }),
  written({
    id: "mp-main-guard",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "mp-pool",
    prompt:
      "A script makes a process pool at its top level. Which line, placed above that code, stops it running again in each child that imports the script?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: 'if __name__ == "__main__":',
      accept: ["if __name__ == '__main__':", 'if __name__ == "__main__"', "if __name__ == '__main__'"],
    },
    wrong: ['if __name__ == "main":', "with Pool() as pool:", "import multiprocessing"],
    explanation:
      'A child that starts fresh imports the script as a module under another name, so its __name__ is not "__main__" and the guarded code is skipped. Only the process started from the command line runs it.',
    hints: ["What is __name__ in a module that was imported?", "The script run directly has a special name."],
  }),
  written({
    id: "mp-map-order",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mp-pool",
    prompt:
      "`slow_square(x)` sleeps for `x` seconds and returns `x * x`. What list does `pool.map(slow_square, [3, 1, 2])` give, on a pool of three workers?",
    question: { kind: "word" },
    key: { kind: "word", expected: "[9, 1, 4]", accept: ["9, 1, 4", "[9,1,4]"] },
    wrong: ["[1, 4, 9]", "[1, 9, 4]", "[3, 1, 2]"],
    explanation:
      "[9, 1, 4]: map gives the results in the order of its inputs, whatever order the calls finish in. The call on 1 finishes first, but its result still goes second.",
    hints: ["Does map follow the inputs or the finishing times?", "The results line up with the items."],
  }),
  written({
    id: "mp-start-method",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "mp-start",
    prompt:
      "Which start method, forking each child from a small, clean process started early, is the default on Linux from Python 3.14?",
    question: { kind: "word" },
    key: { kind: "word", expected: "forkserver", accept: ["fork server", "the forkserver"] },
    wrong: ["fork", "spawn", "exec"],
    explanation:
      "forkserver. Plain fork copies whatever state the parent is in, threads' locks included, so Linux's default moved to forking from a clean server instead. spawn is the default on Windows and macOS.",
    hints: ["It forks, but from somewhere clean.", "A server that forks."],
  }),
  written({
    id: "mp-spawn",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "mp-start",
    prompt:
      "Which start method begins each child as a fresh Python interpreter, and is the default on Windows and macOS?",
    question: { kind: "word" },
    key: { kind: "word", expected: "spawn", accept: ["spawning"] },
    wrong: ["fork", "forkserver", "exec"],
    explanation:
      "spawn: a new interpreter that imports the main module to find what to run, slower to start than a fork but with none of the parent's state.",
    hints: ["Not a copy of the parent.", "It spawns something new."],
  }),
  written({
    id: "mp-fork-threads",
    concept: "conc.multiprocessing",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "mp-start",
    prompt:
      "A program forks a child, using the fork start method, at a moment when another of its threads holds `logging`'s lock. The child then logs a message. What happens to the child?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it waits for ever",
      accept: ["it hangs", "it deadlocks", "deadlock", "waits forever", "it waits forever", "it blocks for ever"],
    },
    wrong: ["it logs normally", "it raises RuntimeError", "the lock is released"],
    explanation:
      "It waits for ever: the child has a copy of the lock, held, but only the thread that forked, so no thread in it will ever release it. That is why Python warns when a process with threads forks.",
    hints: ["Which threads does a forked child have?", "Who would release the lock in the child?"],
  }),
  written({
    id: "mp-guard-error",
    concept: "conc.multiprocessing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "mp-pool",
    prompt:
      "A script with no main guard makes a `Pool(4)` at its top level, and runs with the spawn start method. Each child imports the script and reaches the pool too. What type of exception stops the children?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RuntimeError", accept: ["a RuntimeError"] },
    explanation:
      "RuntimeError: a child that tries to start processes of its own before it has finished starting up is stopped with one, whose message suggests the main guard.",
    hints: [
      "It is not about a bad value or a missing name.",
      "The error Python uses for something done at the wrong time.",
    ],
  }),
  written({
    id: "mp-overhead",
    concept: "conc.multiprocessing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mp-start",
    prompt:
      "Starting a pool of 8 worker processes takes 0.4 seconds. It then runs 80 calls of 0.1 seconds each, the workers taking one call at a time, and sending them costs nothing else. How many seconds does the whole run take? A loop would take 8.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.4 },
    explanation:
      "80 calls on 8 workers is 10 rounds of 0.1 seconds, 1 second, after 0.4 seconds of start-up: 1.4 in all, against 8 for the loop. For 8 calls the same pool would take 0.5 seconds against the loop's 0.8.",
    hints: ["How many rounds of calls do 8 workers need?", "Add the start-up."],
  }),
  written({
    id: "mp-split",
    concept: "conc.multiprocessing",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mp-pool",
    prompt:
      "Before handing work to a pool, a program splits the items `0` to `n - 1` into one consecutive range for each worker. Write `split_ranges(n, workers)`, which gives a list of `(start, stop)` pairs, as `range(start, stop)` reads them, that cover every item once, in order, with sizes that differ by at most one, the larger ones first, and no empty ranges, so fewer pairs than workers when there are fewer items.",
    question: {
      kind: "code",
      fileName: "split.py",
      starterCode:
        "def split_ranges(n, workers):\n    size = n // workers\n    return [(w * size, (w + 1) * size) for w in range(workers)]\n",
      tests: `def test_even_split():
    expect_equal(split_ranges(8, 4), [(0, 2), (2, 4), (4, 6), (6, 8)])


def test_larger_ranges_first():
    expect_equal(split_ranges(10, 3), [(0, 4), (4, 7), (7, 10)])


def test_fewer_items_than_workers():
    expect_equal(split_ranges(2, 4), [(0, 1), (1, 2)])
    expect_equal(split_ranges(0, 3), [])


def test_every_case_covers_every_item_once():
    for n in range(0, 40):
        for workers in range(1, 8):
            ranges = split_ranges(n, workers)
            items = [i for start, stop in ranges for i in range(start, stop)]
            expect_equal(items, list(range(n)), f"split_ranges({n}, {workers})")
            sizes = [stop - start for start, stop in ranges]
            expect_equal(len(ranges), min(n, workers), f"split_ranges({n}, {workers}) gives a range for each worker with work")
            expect_equal(sizes, sorted(sizes, reverse=True), f"split_ranges({n}, {workers}) puts larger ranges first")
            if sizes:
                expect_equal(max(sizes) - min(sizes) <= 1, True, f"split_ranges({n}, {workers}) is uneven")
`,
    },
    solution: `def split_ranges(n, workers):
    size, extra = divmod(n, workers)
    ranges = []
    start = 0
    for w in range(workers):
        stop = start + size + (1 if w < extra else 0)
        if stop > start:
            ranges.append((start, stop))
        start = stop
    return ranges
`,
    hints: [
      "divmod(n, workers) gives the size every range has and how many get one more.",
      "Walk along from 0, each range starting where the last stopped.",
      "Leave out a range whose start equals its stop.",
    ],
  }),
  written({
    id: "mp-finish",
    concept: "conc.multiprocessing",
    mode: "reasoning",
    difficulty: 1,
    slot: "mp-start",
    prompt:
      "A pool hands its calls out in order, each to whichever worker becomes free first, and a worker runs one call at a time. Write `finish_time(durations, workers)`, the time at which the last call finishes, given each call's duration in order and the number of workers, all free at time 0. No calls finish at 0.",
    question: {
      kind: "code",
      fileName: "finish.py",
      starterCode: "def finish_time(durations, workers):\n    return sum(durations) / workers\n",
      tests: `def test_one_worker_runs_them_in_turn():
    expect_equal(finish_time([3, 1, 2], 1), 6)


def test_the_first_free_worker_takes_the_next_call():
    expect_equal(finish_time([3, 1, 2], 2), 3)
    expect_equal(finish_time([1, 1, 1, 1, 4], 2), 6)


def test_order_matters():
    expect_equal(finish_time([4, 1, 1, 1, 1], 2), 4)


def test_more_workers_than_calls():
    expect_equal(finish_time([5, 2], 8), 5)
    expect_equal(finish_time([], 3), 0)


def test_equal_calls_go_in_rounds():
    expect_equal(finish_time([2] * 8, 4), 4)
    expect_equal(finish_time([2] * 9, 4), 6)
`,
    },
    solution: `import heapq


def finish_time(durations, workers):
    free_at = [0] * workers
    for duration in durations:
        start = heapq.heappop(free_at)
        heapq.heappush(free_at, start + duration)
    return max(free_at) if durations else 0
`,
    hints: [
      "Keep, for each worker, the time at which it is next free.",
      "Each call goes to the worker free soonest: a heap gives it at once.",
      "The answer is the latest of those times.",
    ],
  }),

  // Sharing data.
  written({
    id: "sh-pickle-name",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sh-pickle",
    prompt:
      "Which standard library module turns arguments into bytes, so that a process pool can send them to its workers?",
    question: { kind: "word" },
    key: { kind: "word", expected: "pickle", accept: ["pickling"] },
    wrong: ["json", "struct", "marshal"],
    explanation:
      "pickle: it turns almost any Python object into bytes and back. JSON holds only dicts, lists, strings and numbers, so it could not send most arguments.",
    hints: ["Food kept in a jar.", "It handles far more than JSON."],
  }),
  written({
    id: "sh-sendable",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "sh-pickle",
    prompt:
      "Which of these can a process pool send to a worker: a lambda, a generator, an open file, or a function defined at the top level of a module?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "a top-level function",
      accept: [
        "a function defined at the top level of a module",
        "the function defined at the top level of a module",
        "top-level function",
        "the top-level function",
      ],
    },
    wrong: ["a lambda", "a generator", "an open file"],
    explanation:
      "The top-level function: it is pickled by its name, which a child can import. A lambda has no importable name, and a generator and an open file hold state that means nothing in another process.",
    hints: ["A function travels by name.", "Which one could a child find by importing it?"],
  }),
  written({
    id: "sh-copies",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sh-shared",
    prompt:
      "A pool sends a 200 MB array to each of 8 workers, and each sends back a 25 MB result. How many MB are copied between the processes in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 1800 },
    wrong: ["1600", "225", "425"],
    explanation:
      "Each worker costs 200 MB out and 25 MB back, 225 MB, and there are 8 of them: 1800 MB. Shared memory would copy none of the array.",
    hints: ["Arguments and results both travel as copies.", "Work out one worker's share, then multiply."],
  }),
  written({
    id: "sh-global",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "sh-pickle",
    prompt:
      "A worker function adds 1 to a global `count`, and a pool of processes calls it 10 times. Afterwards the parent prints `count`, which it set to 0 at the start. What does it print?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["10", "1", "5"],
    explanation:
      "0: each worker changed its own copy of count, in its own address space. Nothing a child does to its globals reaches the parent; only return values and messages come back.",
    hints: ["Whose count did the workers change?", "Processes share no memory."],
  }),
  written({
    id: "sh-unlink",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sh-shared",
    prompt:
      "Every process calls `close()` on a `SharedMemory` block when it is done. Which method must the process that created it also call, once, so the memory does not outlive the program?",
    question: { kind: "word" },
    key: { kind: "word", expected: "unlink", accept: ["unlink()", "block.unlink()"] },
    wrong: ["release", "free", "delete"],
    explanation:
      "unlink: close only detaches this process from the block, which stays for any other process to open; unlink removes it, once, when every process is finished with it.",
    hints: ["Not close, which every process calls.", "The word used for removing a file's name."],
  }),
  written({
    id: "sh-buffer-error",
    concept: "conc.shared-memory",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 30,
    slot: "sh-shared",
    prompt:
      "A process calls `close()` on a `SharedMemory` block while a NumPy array it made over `block.buf` still exists. What type of exception does `close` raise?",
    question: { kind: "word" },
    key: { kind: "word", expected: "BufferError", accept: ["a BufferError"] },
    wrong: ["ValueError", "MemoryError", "OSError"],
    explanation:
      "BufferError, saying exported pointers exist: the array still points into the block's memory, so it cannot be unmapped. Delete the array first, then close.",
    hints: ["The error is about the buffer.", "Something still points into it."],
  }),
  written({
    id: "sh-error",
    concept: "conc.shared-memory",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "sh-pickle",
    prompt: "What is the name of the exception this raises?",
    question: { kind: "word", code: lines(["import pickle", "", "pickle.dumps(lambda x: x * x)"]) },
    key: { kind: "word", expected: "PicklingError", accept: ["pickle.PicklingError", "_pickle.PicklingError"] },
    run: "error",
    explanation:
      "PicklingError: a function is pickled by its name, and a lambda's name, <lambda>, is not one the module has, so pickle cannot find it to refer to.",
    hints: ["How does pickle send a function?", "The error is named after what failed."],
  }),
  written({
    id: "sh-floats",
    concept: "conc.shared-memory",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sh-shared",
    prompt: [
      "A shared memory block is only bytes: processes agree how to read them. Write `put(buf, index, values)`, which writes the floats `values` into `buf` as 8-byte doubles in the machine's byte order, the first at the `index`-th double, and `get(buf, index, count)`, which reads `count` doubles from the `index`-th as a list.",
      "Both raise `IndexError`, changing nothing, if they would go before the start or past the end. The tests pass a `bytearray` or a `memoryview`, as `block.buf` is.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "floats.py",
      starterCode:
        "def put(buf, index, values):\n    for k, x in enumerate(values):\n        buf[index + k] = x\n\n\ndef get(buf, index, count):\n    return list(buf[index:index + count])\n",
      tests: `import struct


def test_round_trip():
    buf = bytearray(32)
    put(buf, 1, [1.5, -2.0])
    expect_equal(get(buf, 0, 4), [0.0, 1.5, -2.0, 0.0])


def test_doubles_in_machine_order():
    buf = bytearray(16)
    put(buf, 1, [0.1])
    expect_equal(bytes(buf[8:16]), struct.pack("d", 0.1))
    expect_equal(bytes(buf[:8]), bytes(8))


def test_works_on_a_memoryview():
    block = memoryview(bytearray(24))
    put(block, 0, [1.0, 2.0, 3.0])
    expect_equal(get(block, 1, 2), [2.0, 3.0])


def test_refuses_to_run_past_the_end():
    buf = bytearray(16)
    with expect_raises(IndexError):
        put(buf, 1, [1.0, 2.0])
    expect_equal(bytes(buf), bytes(16), "put changed the buffer before refusing")
    with expect_raises(IndexError):
        get(buf, 1, 2)
    with expect_raises(IndexError):
        get(buf, -1, 1)
`,
    },
    solution: `def put(buf, index, values):
    with memoryview(buf).cast("d") as doubles:
        if index < 0 or index + len(values) > len(doubles):
            raise IndexError("the values do not fit in the block")
        for k, x in enumerate(values):
            doubles[index + k] = x


def get(buf, index, count):
    with memoryview(buf).cast("d") as doubles:
        if index < 0 or index + count > len(doubles):
            raise IndexError("the block holds fewer doubles than that")
        return doubles[index:index + count].tolist()
`,
    hints: [
      'memoryview(buf).cast("d") sees the bytes as doubles, 8 to each.',
      "Check the range before writing anything.",
      "A memoryview's tolist() gives its items as a list.",
    ],
  }),
  written({
    id: "sh-unsendable",
    concept: "conc.shared-memory",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sh-pickle",
    prompt:
      "Before handing a list of arguments to a process pool, a program checks them. Write `unsendable(items)`, which gives, in order, the positions of the items that `pickle` cannot turn into bytes, and so a pool could not send.",
    question: {
      kind: "code",
      fileName: "unsendable.py",
      starterCode: "def unsendable(items):\n    return [i for i, item in enumerate(items) if callable(item)]\n",
      tests: `import math


def test_finds_what_cannot_be_pickled():
    def nested(x):
        return x

    items = [1, "a", lambda x: x, len, (n for n in range(2)), {"k": [1.5]}, math, nested, math.sqrt]
    expect_equal(unsendable(items), [2, 4, 6, 7])


def test_plain_data_is_fine():
    expect_equal(unsendable([[1, 2], (3, 4.0), {"a": None}, b"bytes", range(5)]), [])
    expect_equal(unsendable([]), [])
`,
    },
    solution: `from pickle import dumps


def unsendable(items):
    refused = []
    for position, item in enumerate(items):
        try:
            dumps(item)
        except Exception:
            refused.append(position)
    return refused
`,
    hints: [
      "Try pickle.dumps on each item.",
      "Different things fail with different exceptions, so catch Exception.",
      "enumerate gives each item's position.",
    ],
  }),

  // Amdahl's law.
  written({
    id: "am-ceiling",
    concept: "conc.amdahl",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "am-law",
    prompt:
      "5 per cent of a program's time on one worker is serial. By Amdahl's law, what speed-up can no number of workers ever reach?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["95", "19", "5"],
    explanation:
      "20, which is 1 / 0.05: even if the parallel part took no time at all, the serial 5 per cent would remain, one twentieth of the old time.",
    hints: ["Suppose the parallel part took no time.", "What is left is the serial share."],
  }),
  written({
    id: "am-efficiency",
    concept: "conc.amdahl",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "am-law",
    prompt: "What is a parallel program's speed-up divided by the number of workers it ran on called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "efficiency", accept: ["its efficiency", "parallel efficiency"] },
    wrong: ["throughput", "latency", "utilisation rate"],
    explanation:
      "Efficiency: 1 when every worker is fully used, and less as the serial part and overheads leave workers idle. A speed-up of 6 on 8 workers is 75 per cent efficient.",
    hints: ["How well the workers are used.", "A share between 0 and 1."],
  }),
  written({
    id: "am-overheads",
    concept: "conc.amdahl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "am-limit",
    prompt:
      "Is the time a program spends starting worker processes and sending them their data part of the serial share or the parallel share, by Amdahl's law?",
    question: { kind: "word" },
    key: { kind: "word", expected: "serial", accept: ["the serial share", "serial share", "the serial part"] },
    wrong: ["parallel", "neither", "both"],
    explanation:
      "Serial: it does not shrink as workers are added, and often grows, so it belongs with the work that cannot be split, and lowers the ceiling.",
    hints: ["Does this time fall with more workers?", "Time that does not divide is serial."],
  }),
  written({
    id: "am-quick",
    concept: "conc.amdahl",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "am-law",
    prompt: "A program is 10 per cent serial. By Amdahl's law, what is its speed-up on 9 workers?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["9", "10", "8.2"],
    explanation:
      "1 / (0.1 + 0.9 / 9) = 1 / (0.1 + 0.1) = 5. The serial tenth now takes as long as all the parallel work does.",
    hints: ["Work out 0.9 / 9 first.", "Speed-up is 1 over the new share of the time."],
  }),
  written({
    id: "am-doubling",
    concept: "conc.amdahl",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "am-limit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines(["s = 0.1", "n = 1", "while 1 / (s + (1 - s) / n) < 9:", "    n *= 2", "print(n)"]),
    },
    key: { kind: "output", expected: "128" },
    wrong: ["64", "90", "256"],
    explanation:
      "It doubles the workers until Amdahl's speed-up reaches 9, close to the ceiling of 10: 64 workers give 8.77 and 128 give 9.34, so it prints 128. Each doubling gains less than the last.",
    hints: ["The ceiling is 1 / 0.1 = 10.", "Try 64 and 128."],
  }),
  written({
    id: "am-halve",
    concept: "conc.amdahl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "am-limit",
    prompt:
      "A program is 30 per cent serial on one worker and runs on 6 workers. The serial part is made 3 times as fast, and nothing else changes. Compared with one worker before the change, what is its speed-up now? Give it to two decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 4.62 },
    explanation:
      "Its time is now 0.3 / 3 + 0.7 / 6 = 0.1 + 0.1167 = 0.2167 of one worker's, a speed-up of 4.62. Before the change it was 1 / (0.3 + 0.1167) = 2.4.",
    hints: ["Work out the new time as a share of the old one-worker time.", "Both parts shrink, by different factors."],
  }),
  written({
    id: "am-compare",
    concept: "conc.amdahl",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "am-law",
    prompt:
      "Program A is 10 per cent serial and program B 2 per cent. On 50 workers, by Amdahl's law, how many times A's speed-up is B's? Give it to two decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 2.98 },
    explanation:
      "A: 1 / (0.1 + 0.9 / 50) = 1 / 0.118 = 8.47. B: 1 / (0.02 + 0.98 / 50) = 1 / 0.0396 = 25.25. B's is 2.98 times A's: a few per cent of serial work makes all the difference on many workers.",
    hints: ["Work out each speed-up.", "Then divide B's by A's."],
  }),
  written({
    id: "am-code",
    concept: "conc.amdahl",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "am-limit",
    prompt:
      "Write `amdahl(serial, workers)`, the speed-up Amdahl's law gives a program whose serial share on one worker is `serial`, and `workers_for(serial, target)`, the fewest workers that reach a speed-up of at least `target`, or `None` if no number of workers can.",
    question: {
      kind: "code",
      fileName: "amdahl.py",
      starterCode:
        "def amdahl(serial, workers):\n    return workers\n\n\ndef workers_for(serial, target):\n    return round(target)\n",
      tests: `def test_speedups():
    expect_close(amdahl(0.05, 16), 9.142857142857142)
    expect_close(amdahl(0.1, 9), 5.0)
    expect_close(amdahl(0, 8), 8.0)
    expect_close(amdahl(0.3, 1), 1.0)


def test_fewest_workers():
    expect_equal(workers_for(0.1, 4.9), 9)
    expect_equal(workers_for(0.05, 9.9), 19)
    expect_equal(workers_for(0, 7.5), 8)
    expect_equal(workers_for(0.2, 1), 1)


def test_targets_out_of_reach():
    expect_equal(workers_for(0.25, 4), None)
    expect_equal(workers_for(0.5, 2.5), None)


def test_just_under_the_ceiling():
    expect_equal(workers_for(0.25, 3.99), 1197)
`,
    },
    solution: `def amdahl(serial, workers):
    return 1 / (serial + (1 - serial) / workers)


def workers_for(serial, target):
    if serial > 0 and target >= 1 / serial:
        return None
    n = 1
    while amdahl(serial, n) < target:
        n += 1
    return n
`,
    hints: [
      "The speed-up is the old time over the new: 1 over the serial share plus the parallel share divided among the workers.",
      "No number of workers reaches 1 / serial or more.",
      "Below that, try worker counts upwards until one reaches the target.",
    ],
  }),

  // Gustafson's law.
  written({
    id: "gu-formula",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "gu-law",
    prompt:
      "On 10 workers, 10 per cent of a program's time is serial and in the rest every worker is busy. By Gustafson's law, what is its scaled speed-up?",
    question: { kind: "number" },
    key: { kind: "number", value: 9.1 },
    wrong: ["5.26", "10", "9"],
    explanation:
      "0.1 + 0.9 x 10 = 9.1: one worker would take 9.1 times as long over the same work. 5.26 is Amdahl's answer, for a fixed problem with a tenth serial on one worker.",
    hints: ["s + (1 - s)n.", "The serial share is measured on the 10 workers."],
  }),
  written({
    id: "gu-weak-name",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "gu-scaling",
    prompt:
      "Keeping each worker's share of the problem fixed as workers are added, so the problem grows with them, and asking whether the time holds, is called what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "weak scaling", accept: ["weak"] },
    wrong: ["strong scaling", "vertical scaling", "load balancing"],
    explanation: "Weak scaling, which Gustafson's law describes. Strong scaling keeps the whole problem fixed instead.",
    hints: ["Not the one Amdahl's law bounds.", "Strong or weak?"],
  }),
  written({
    id: "gu-strong-name",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "gu-scaling",
    prompt: "Keeping the whole problem fixed as workers are added, and asking how far the time falls, is called what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "strong scaling", accept: ["strong"] },
    wrong: ["weak scaling", "horizontal scaling", "load balancing"],
    explanation:
      "Strong scaling, which Amdahl's law bounds: the time can fall only to the serial part's. Weak scaling grows the problem with the workers.",
    hints: ["The problem stays the same size.", "Strong or weak?"],
  }),
  written({
    id: "gu-which-law",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "gu-law",
    prompt:
      "Which law says how much more work n workers do than one in the same time, when the problem grows with the workers?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Gustafson's law", accept: ["Gustafson", "Gustafsons law", "Gustafson's"] },
    wrong: ["Amdahl's law", "Moore's law", "Little's law"],
    explanation:
      "Gustafson's law: s + (1 - s)n. Amdahl's law is for a problem that stays the same, and bounds how far its time can fall.",
    hints: ["Not the law with a ceiling.", "The problem grows."],
  }),
  written({
    id: "gu-weak-ideal",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "gu-scaling",
    prompt:
      "In perfect weak scaling, each worker keeps the same share of a problem that grows with the workers. What happens to the time as workers are added?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it stays the same",
      accept: ["it does not change", "stays the same", "the same", "it holds", "unchanged"],
    },
    wrong: ["it halves", "it grows", "it falls to zero"],
    explanation:
      "It stays the same: every worker has the same amount to do as before. Weak efficiency, T1 / Tn, is 1. In practice combining the results grows with the workers, so it creeps up.",
    hints: ["Each worker's own work does not change.", "So neither does how long it takes."],
  }),
  written({
    id: "gu-table",
    concept: "conc.gustafson",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "gu-law",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines(["for n in (1, 2, 4, 8):", "    print(n, round(0.05 + 0.95 * n, 2))"]),
    },
    key: { kind: "output", expected: "1 1.0\n2 1.95\n4 3.85\n8 7.65" },
    wrong: ["1 1\n2 1.95\n4 3.85\n8 7.65", "1 1.0\n2 1.9\n4 3.8\n8 7.6", "1 1.0\n2 2.0\n4 4.0\n8 8.0"],
    explanation:
      "Gustafson's scaled speed-up with 5 per cent serial, at 1, 2, 4 and 8 workers: 1.0, 1.95, 3.85 and 7.65. A float always prints with a decimal point, so 1.0, not 1.",
    hints: ["Work out 0.05 + 0.95n for each n.", "round gives a float here."],
  }),
  written({
    id: "gu-translate",
    concept: "conc.gustafson",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "gu-law",
    prompt:
      "On 16 workers, 20 per cent of a program's time is serial, and in the rest every worker is busy. What percentage of one worker's time over the same work would be serial? Give it to one decimal place.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    explanation:
      "Take the time on 16 workers as 1. One worker would take 0.2 + 0.8 x 16 = 13 for the same work, of which 0.2 is serial: 0.2 / 13 = 1.5 per cent. The same program is 20 per cent serial by Gustafson's measure and 1.5 per cent by Amdahl's.",
    hints: ["How long would one worker take, by Gustafson's law?", "The serial part takes the same time either way."],
  }),
  written({
    id: "gu-efficiencies",
    concept: "conc.gustafson",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "gu-scaling",
    prompt: [
      "A scaling run gives `times`, a dict from a number of workers to the seconds the run took on them, always with an entry for 1 worker.",
      'Write `efficiencies(times, kind)`, which gives a dict from each number of workers to its efficiency, rounded to two places: for `kind` `"strong"`, where the problem stayed fixed, T1 / (n Tn); for `"weak"`, where it grew with the workers, T1 / Tn. Any other kind raises `ValueError`.',
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "scaling.py",
      starterCode: "def efficiencies(times, kind):\n    return {n: times[1] / t for n, t in times.items()}\n",
      tests: `def test_strong():
    expect_equal(efficiencies({1: 100, 2: 52, 4: 28, 8: 16}, "strong"), {1: 1.0, 2: 0.96, 4: 0.89, 8: 0.78})


def test_weak():
    expect_equal(efficiencies({1: 10, 4: 10.5, 16: 12.5}, "weak"), {1: 1.0, 4: 0.95, 16: 0.8})


def test_perfect_scaling():
    expect_equal(efficiencies({1: 64, 64: 1}, "strong"), {1: 1.0, 64: 1.0})
    expect_equal(efficiencies({1: 3, 64: 3}, "weak"), {1: 1.0, 64: 1.0})


def test_unknown_kind():
    with expect_raises(ValueError):
        efficiencies({1: 1}, "medium")
`,
    },
    solution: `def efficiencies(times, kind):
    one = times[1]
    if kind == "strong":
        return {n: round(one / (n * t), 2) for n, t in times.items()}
    if kind == "weak":
        return {n: round(one / t, 2) for n, t in times.items()}
    raise ValueError(f"no such kind of scaling: {kind}")
`,
    hints: [
      "times[1] is T1 in both formulas.",
      "Strong efficiency divides by the workers as well as their time.",
      "Check the kind before working anything out, or raise at the end.",
    ],
  }),
];
