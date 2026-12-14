import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A cell with a compare-and-swap for tests, which can be told to fail its next few swaps, as if other threads won. */
const CONTESTED = `class Contested:
    def __init__(self, value, losses=0):
        self.value = value
        self.losses = losses
        self.swaps = 0

    def load(self):
        return self.value

    def compare_and_swap(self, expected, new):
        self.swaps += 1
        if self.losses > 0:
            # Another thread got in first: it added 1 between this thread's load and its swap.
            self.losses -= 1
            self.value += 1
            return False
        if self.value != expected:
            return False
        self.value = new
        return True
`;

/** The questions written for Memory models and atomics, each served as written. */
export const questions = [
  // Memory models.
  written({
    id: "mm-data-race",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "mm-happens",
    prompt:
      "Two threads access the same location at the same time, at least one of them writing, with nothing ordering the two. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a data race", accept: ["data race", "a race", "race condition"] },
    wrong: ["a deadlock", "false sharing", "a livelock"],
    explanation:
      "A data race. In C and C++ the standard then promises nothing about the program; in any language the reads may see values that no order of the steps would give.",
    hints: ["The threads race to the location.", "It is about data, not locks."],
  }),
  written({
    id: "mm-ub",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "mm-happens",
    prompt: "What does the C++ standard say about the behaviour of a program that has a data race?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "undefined behaviour",
      accept: ["undefined behavior", "it is undefined", "UB", "undefined"],
    },
    wrong: ["it crashes", "it raises an exception", "it runs more slowly"],
    explanation:
      "Undefined behaviour: the standard promises nothing about the program at all, and optimisers are free to assume no data race ever happens.",
    hints: ["The standard does not define it.", "The same words as for reading past an array's end."],
  }),
  written({
    id: "mm-happens-before",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "mm-happens",
    prompt:
      "Thread A writes `data` and then releases a lock; thread B then acquires the same lock and reads `data`. What relation between A's write and B's read guarantees that B sees the write?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "happens-before",
      accept: ["happens before", "it happens before", "happens-before order"],
    },
    wrong: ["mutual exclusion", "program order", "a data race"],
    explanation:
      "Happens-before: the write comes before the release in A's program, the release before B's acquire, and the acquire before the read, so the write happens before the read and the read must see it.",
    hints: ["A release and an acquire of one lock order two threads.", "It chains from step to step."],
  }),
  written({
    id: "mm-message-passing",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "mm-reorder",
    prompt:
      "Thread 1 runs `data = 1` then `flag = 1`; thread 2 runs `r1 = flag` then `r2 = data`, all plain variables starting at 0. Which result, as `(r1, r2)`, can an ARM processor give that no interleaving of the four steps could?",
    question: { kind: "word" },
    key: { kind: "word", expected: "(1, 0)", accept: ["1, 0", "(1,0)", "r1 = 1, r2 = 0"] },
    wrong: ["(0, 0)", "(1, 1)", "(0, 1)"],
    explanation:
      "(1, 0): thread 2 sees the flag set but the data not yet written, which needs the writes, or the reads, to be reordered. Every interleaving that reads flag as 1 has already written data. A release store of the flag and an acquire load of it rule it out.",
    hints: [
      "Which result would need data's write to come after flag's?",
      "In any interleaving, flag = 1 comes after data = 1.",
    ],
  }),
  written({
    id: "mm-gil",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "mm-python",
    prompt:
      "In CPython with the GIL, can one thread see two writes made by another thread in the opposite order to the one in which they were made? Answer yes or no.",
    question: { kind: "word" },
    key: { kind: "word", expected: "no", accept: ["no, it cannot", "it cannot"] },
    wrong: ["yes", "only on ARM", "only in a C extension"],
    explanation:
      "No: one bytecode runs at a time, and each hand-over of the GIL orders every earlier write before the next thread's steps. Races in Python threads come from interleaving, not reordering.",
    hints: ["How many threads run Python at once?", "What does handing over the GIL order?"],
  }),
  written({
    id: "mm-false-sharing",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "mm-python",
    prompt:
      "Two threads write different variables that sit on the same cache line, and both run slowly although they share no data. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "false sharing", accept: ["cache line false sharing"] },
    wrong: ["a data race", "lock contention", "a deadlock"],
    explanation:
      "False sharing: the line bounces between the two cores' caches with every write. The answers stay right, since the variables are different; only the speed suffers.",
    hints: ["They share a cache line, not data.", "So the sharing is not real."],
  }),
  written({
    id: "mm-join-output",
    concept: "conc.memory-model",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mm-happens",
    prompt: "What does this program print? The editor cannot start threads, so read it.",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "data = []",
        "",
        "",
        "def fill():",
        "    for i in range(3):",
        "        data.append(i * i)",
        "",
        "",
        "worker = threading.Thread(target=fill)",
        "worker.start()",
        "worker.join()",
        "print(data)",
      ]),
    },
    key: { kind: "output", expected: "[0, 1, 4]" },
    wrong: ["[]", "[0, 1]", "[1, 4, 9]"],
    explanation:
      "The worker's last step happens before join returns, so the print sees every append: [0, 1, 4], on any machine and in any Python.",
    hints: ["What does join order?", "range(3) gives 0, 1, 2."],
  }),
  written({
    id: "mm-spin",
    concept: "conc.memory-model",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "mm-reorder",
    prompt:
      "In C, one thread spins in `while (!ready) {}` on a plain `int ready`, and another thread later sets `ready = 1`. Compiled with optimisation, the spinning thread may read `ready` once, keep it in a register, and never read memory again. What does that thread then do?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it loops for ever",
      accept: ["loops for ever", "loops forever", "it spins for ever", "it never stops", "it hangs", "spins forever"],
    },
    explanation:
      "It loops for ever. With no data race allowed, the compiler may assume no other thread changes ready, so one read is as good as many. An atomic, or a lock around each read, makes it read memory every time.",
    hints: ["Where does it look for ready after the first read?", "Does the register ever change?"],
  }),
  written({
    id: "mm-litmus",
    concept: "conc.memory-model",
    mode: "reasoning",
    difficulty: 1,
    slot: "mm-reorder",
    prompt: [
      'Write `outcomes(first, second)`, a small model checker for sequential consistency. Each thread is a list of steps: `("write", variable, value)` or `("read", variable, register)`. Every variable starts at 0. Run the two threads\' steps in every interleaving that keeps each thread\'s own order, with one memory that every write reaches at once.',
      "Return the set of results, each a tuple of the registers' final values in the order of their names, sorted.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "litmus.py",
      starterCode:
        'def outcomes(first, second):\n    memory, registers = {}, {}\n    for kind, variable, x in first + second:\n        if kind == "write":\n            memory[variable] = x\n        else:\n            registers[x] = memory.get(variable, 0)\n    return {tuple(registers[r] for r in sorted(registers))}\n',
      tests: `def test_store_buffering():
    first = [("write", "x", 1), ("read", "y", "r1")]
    second = [("write", "y", 1), ("read", "x", "r2")]
    expect_equal(outcomes(first, second), {(0, 1), (1, 0), (1, 1)})


def test_message_passing():
    first = [("write", "data", 1), ("write", "flag", 1)]
    second = [("read", "flag", "r1"), ("read", "data", "r2")]
    expect_equal(outcomes(first, second), {(0, 0), (0, 1), (1, 1)})


def test_one_thread_alone():
    expect_equal(outcomes([("write", "x", 5), ("read", "x", "a")], []), {(5,)})


def test_registers_sorted_by_name():
    first = [("read", "x", "b")]
    second = [("write", "x", 2), ("read", "x", "a")]
    expect_equal(outcomes(first, second), {(2, 0), (2, 2)})
`,
    },
    solution: `def interleavings(first, second):
    if not first:
        yield list(second)
        return
    if not second:
        yield list(first)
        return
    for rest in interleavings(first[1:], second):
        yield [first[0]] + rest
    for rest in interleavings(first, second[1:]):
        yield [second[0]] + rest


def outcomes(first, second):
    results = set()
    for order in interleavings(first, second):
        memory, registers = {}, {}
        for kind, variable, x in order:
            if kind == "write":
                memory[variable] = x
            else:
                registers[x] = memory.get(variable, 0)
        results.add(tuple(registers[name] for name in sorted(registers)))
    return results
`,
    hints: [
      "An interleaving starts with either thread's first step, followed by an interleaving of what is left.",
      "Run each interleaving on a fresh memory, a dict that defaults to 0.",
      "Collect each run's registers, in name order, as a tuple in a set.",
    ],
  }),
  written({
    id: "mm-lines",
    concept: "conc.memory-model",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mm-python",
    prompt:
      "Counters for each worker sit in memory at the byte offsets given, each `size` bytes long, on a machine whose cache lines are `line` bytes, starting at offset 0. Write `false_sharing(offsets, size, line)`, which gives every pair of counters `(i, j)`, with `i < j` positions in the list, that touch at least one cache line in common, in order.",
    question: {
      kind: "code",
      fileName: "lines.py",
      starterCode:
        "def false_sharing(offsets, size, line):\n    return [(i, i + 1) for i in range(len(offsets) - 1)]\n",
      tests: `def test_packed_counters():
    expect_equal(false_sharing([0, 8, 16], 8, 64), [(0, 1), (0, 2), (1, 2)])


def test_padded_counters():
    expect_equal(false_sharing([0, 64, 128], 8, 64), [])


def test_a_counter_across_two_lines():
    expect_equal(false_sharing([60, 72, 124, 136], 8, 64), [(0, 1), (0, 2), (1, 2), (2, 3)])


def test_none_or_one():
    expect_equal(false_sharing([], 8, 64), [])
    expect_equal(false_sharing([32], 8, 64), [])
`,
    },
    solution: `def lines_of(offset, size, line):
    return set(range(offset // line, (offset + size - 1) // line + 1))


def false_sharing(offsets, size, line):
    spans = [lines_of(offset, size, line) for offset in offsets]
    return [
        (i, j)
        for i in range(len(spans))
        for j in range(i + 1, len(spans))
        if spans[i] & spans[j]
    ]
`,
    hints: [
      "A counter's first byte is on line offset // line, and its last on (offset + size - 1) // line.",
      "Two counters share a line if their sets of lines meet.",
    ],
  }),

  // Atomic operations.
  written({
    id: "at-cas-name",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "at-cas",
    prompt:
      "Which atomic operation writes a new value to a location only if it still holds the value expected, and reports whether it did?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "compare-and-swap",
      accept: ["compare and swap", "CAS", "compare-and-exchange", "compare_exchange", "compare and exchange"],
    },
    wrong: ["test-and-set", "fetch-and-add", "a memory fence"],
    explanation:
      "Compare-and-swap: it compares the location with the expected value and swaps in the new one only if they match, all at once.",
    hints: ["It compares, then swaps.", "Often shortened to three letters."],
  }),
  written({
    id: "at-aba",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "at-cas",
    prompt:
      "A thread reads A from a location and pauses; meanwhile other threads change it to B and back to A, and the thread's compare-and-swap then succeeds though the structure beneath has changed. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "the ABA problem", accept: ["ABA", "ABA problem", "the A-B-A problem"] },
    wrong: ["a lost update", "false sharing", "a data race"],
    explanation:
      "The ABA problem: the swap compares values, not histories. A version number swapped together with the value catches it.",
    hints: ["Spell out what the location held.", "A, then B, then A."],
  }),
  written({
    id: "at-relaxed",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "at-orders",
    prompt:
      "Which C++ memory order makes an operation atomic but orders no other reads or writes around it, which is enough for a count of events?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "relaxed",
      accept: ["memory_order_relaxed", "std::memory_order_relaxed", "memory_order::relaxed"],
    },
    wrong: ["seq_cst", "acquire", "release"],
    explanation:
      "relaxed: each increment is atomic, so none is lost, but it makes no promise about other variables, which a counter does not need.",
    hints: ["The weakest order.", "It relaxes every ordering promise."],
  }),
  written({
    id: "at-default",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "at-orders",
    prompt: "Which memory order does an operation on a C++ `std::atomic` use when none is given?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "seq_cst",
      accept: [
        "memory_order_seq_cst",
        "sequentially consistent",
        "sequential consistency",
        "std::memory_order_seq_cst",
      ],
    },
    wrong: ["relaxed", "acquire", "release"],
    explanation:
      "seq_cst, sequentially consistent: the strongest, putting every such operation in one order all threads agree on. Weaker orders are a deliberate choice for speed.",
    hints: ["The default is the safest.", "Sequentially consistent."],
  }),
  written({
    id: "at-lock-free",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "at-cas",
    prompt:
      "A structure in which, however the threads are scheduled, some thread always completes its operation in a finite number of steps is called what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "lock-free", accept: ["lock free", "lockfree"] },
    wrong: ["wait-free", "deadlock-free", "thread-safe"],
    explanation:
      "Lock-free: a failed swap means another thread's succeeded, so the whole always moves on. Wait-free is stronger: every thread finishes in a bounded number of steps.",
    hints: ["Some thread, not every thread.", "No thread can block the rest, as a lock holder can."],
  }),
  written({
    id: "at-python",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "at-orders",
    prompt:
      "Python's standard library has no atomic integers. What should threads use to add to a shared count without losing updates?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a lock", accept: ["lock", "threading.Lock", "a Lock", "a threading.Lock"] },
    wrong: ["the GIL", "a global", "a generator"],
    explanation:
      "A lock around the read, the addition and the write. The GIL does not help: a thread can be switched out between the read and the write.",
    hints: ["The first lesson's cure.", "Not the GIL, which lost updates in the first lesson."],
  }),
  written({
    id: "at-cas-output",
    concept: "conc.atomics",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "at-cas",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "class Cell:",
        "    def __init__(self, value):",
        "        self.value = value",
        "",
        "    def compare_and_swap(self, expected, new):",
        "        if self.value != expected:",
        "            return False",
        "        self.value = new",
        "        return True",
        "",
        "",
        "cell = Cell(5)",
        "print(cell.compare_and_swap(5, 6))",
        "print(cell.compare_and_swap(5, 7))",
        "print(cell.value)",
      ]),
    },
    key: { kind: "output", expected: "True\nFalse\n6" },
    wrong: ["True\nTrue\n7", "True\nFalse\n7", "False\nFalse\n5"],
    explanation:
      "The first swap finds 5, as expected, and writes 6. The second still expects 5, finds 6, and changes nothing, so the value stays 6.",
    hints: ["What does the cell hold before the second swap?", "A failed swap changes nothing."],
  }),
  written({
    id: "at-relaxed-flag",
    concept: "conc.atomics",
    mode: "reasoning",
    difficulty: 1,
    seconds: 60,
    slot: "at-orders",
    prompt:
      "A writer fills `results`, then stores `true` to an atomic `ready` with `memory_order_relaxed`; a reader loads `ready` with `memory_order_relaxed`, sees `true`, and reads `results`. Is the reader guaranteed to see the results the writer wrote? Answer yes or no.",
    question: { kind: "word" },
    key: { kind: "word", expected: "no", accept: ["no, it is not", "not guaranteed", "it is not"] },
    explanation:
      "No: relaxed makes ready itself atomic but orders nothing around it, so the writes to results may still be on their way. A release store and an acquire load make the writes happen before the reads.",
    hints: ["What does relaxed order besides the flag?", "Which pair of orders makes happens-before?"],
  }),
  written({
    id: "at-counter",
    concept: "conc.atomics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "at-cas",
    prompt:
      "Write `increment(cell)`, a lock-free increment. `cell` has `load()`, which reads its value, and `compare_and_swap(expected, new)`. Read the value, try to swap in one more, and if another thread got in first, so the swap fails, read again and retry. Return the value it wrote. The tests pass in a cell whose first few swaps fail, as if other threads had won.",
    question: {
      kind: "code",
      fileName: "increment.py",
      starterCode:
        "def increment(cell):\n    old = cell.load()\n    cell.compare_and_swap(old, old + 1)\n    return old + 1\n",
      tests: `${CONTESTED}

def test_uncontested():
    cell = Contested(41)
    expect_equal(increment(cell), 42)
    expect_equal(cell.value, 42)
    expect_equal(cell.swaps, 1)


def test_retries_until_its_swap_succeeds():
    cell = Contested(0, losses=3)
    expect_equal(increment(cell), 4)
    expect_equal(cell.value, 4, "three other threads added 1 each, and this one too")
    expect_equal(cell.swaps, 4)


def test_many_increments():
    cell = Contested(0, losses=2)
    for _ in range(5):
        increment(cell)
    expect_equal(cell.value, 7)
`,
    },
    solution: `def increment(cell):
    while True:
        seen = cell.load()
        if cell.compare_and_swap(seen, seen + 1):
            return seen + 1
`,
    hints: [
      "Loop until a swap succeeds.",
      "Read the value afresh at the start of every try.",
      "Return the value you swapped in.",
    ],
  }),
  written({
    id: "at-versioned",
    concept: "conc.atomics",
    mode: "reasoning",
    difficulty: 1,
    slot: "at-orders",
    prompt: [
      "A version number beside a value catches the ABA problem. Write a class `Versioned(value)` holding a value and a version, starting at 0.",
      "`read()` returns `(value, version)`; `compare_and_swap(expected, version, new)` writes `new` only if the value is still `expected` and the version still `version`, adding 1 to the version when it does, and returns whether it did.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "versioned.py",
      starterCode:
        "class Versioned:\n    def __init__(self, value):\n        self.value = value\n\n    def read(self):\n        return self.value, 0\n\n    def compare_and_swap(self, expected, version, new):\n        if self.value != expected:\n            return False\n        self.value = new\n        return True\n",
      tests: `def test_swap_bumps_the_version():
    cell = Versioned("A")
    expect_equal(cell.read(), ("A", 0))
    expect_equal(cell.compare_and_swap("A", 0, "B"), True)
    expect_equal(cell.read(), ("B", 1))


def test_catches_a_b_a():
    cell = Versioned("A")
    value, version = cell.read()
    cell.compare_and_swap("A", 0, "B")
    cell.compare_and_swap("B", 1, "A")
    expect_equal(cell.read(), ("A", 2))
    expect_equal(cell.compare_and_swap(value, version, "C"), False, "the value is A again, but it changed")
    expect_equal(cell.read(), ("A", 2))


def test_wrong_value_fails():
    cell = Versioned(1)
    expect_equal(cell.compare_and_swap(2, 0, 3), False)
    expect_equal(cell.read(), (1, 0))
`,
    },
    solution: `class Versioned:
    def __init__(self, value):
        self.value = value
        self.version = 0

    def read(self):
        return self.value, self.version

    def compare_and_swap(self, expected, version, new):
        if (self.value, self.version) != (expected, version):
            return False
        self.value = new
        self.version += 1
        return True
`,
    hints: [
      "Keep the version as a second attribute.",
      "Compare the value and the version together.",
      "Every successful swap adds 1 to the version.",
    ],
  }),
];
