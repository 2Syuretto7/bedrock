import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Concurrency: six programs, each marked by its tests, as
 * the module's code questions are, around one job every lab runs, putting a
 * model to work on many prompts at once, safely. Python in the browser
 * cannot start a thread or a process, so the parts about threads work on
 * models of them, a thread as the list of its steps or the trace of what it
 * did, and the parts that wait use asyncio, whose loop the page runs: a
 * checker that tries every order of the threads' steps, a bounded buffer on
 * a condition variable, a job split across processes with the speed-up to
 * expect, many questions under deadlines, requests batched behind futures
 * and a semaphore, and a happens-before race detector with a lock-free
 * stack. Every value the tests expect was worked out by the model programs
 * in Python 3.14, and tests/unit/capstone.test.ts runs them again;
 * tests/unit/harness.test.ts runs them as the page does, with no threads.
 */
export const software7: CapstoneSpec = {
  id: "software-7",
  kind: "mini",
  title: "A model put to work on many prompts at once, safely",
  module: "software-7",
  closes: [
    "conc.threads",
    "conc.gil",
    "conc.races",
    "conc.locks",
    "conc.deadlock",
    "conc.conditions",
    "conc.multiprocessing",
    "conc.shared-memory",
    "conc.amdahl",
    "conc.gustafson",
    "conc.event-loop",
    "conc.tasks",
    "conc.cancellation",
    "conc.producer-consumer",
    "conc.futures",
    "conc.semaphores",
    "conc.memory-model",
    "conc.atomics",
  ],
  minutes: 180,
  dek: "Find races by trying every order, wait for a state with a condition, split a job across processes and size the pool, ask many questions under deadlines, batch requests behind futures and a limit, and catch data races by happens-before.",
  brief: [
    "This mini-capstone closes the Concurrency module. It asks you to write, unaided, six Python programs around one job every lab runs: putting a model to work on many prompts at once, safely. You check threads for races and deadlock, build the queue that joins producers to consumers, plan a job for a pool of processes, ask a model many questions under deadlines, batch its requests behind futures and a limit, and catch data races by happens-before.",
    "Python on this page cannot start a thread or a process, so the parts about threads work on models of them: a thread as the list of its steps, or the trace of what it did. The parts that wait use asyncio, which runs here as it does anywhere.",
    "There are six parts:",
    "1. **Races, found by trying every order.** A checker that runs threads' steps in every order they can interleave, and reports every end they can reach, lost updates and deadlocks among them, and whether their locks are taken in one global order.\n2. **A bounded buffer.** The queue between producers and consumers, waiting on a condition variable, that can be closed, and a pipeline built on it that never lets its producer run far ahead.\n3. **Work split across processes.** Even chunks, Amdahl's and Gustafson's speed-ups, the number of processes that finishes soonest, and floats shared in place, never copied.\n4. **Many questions, each with a deadline.** Every prompt asked at once with a timeout of its own, and the first answer taken with the rest cancelled.\n5. **Batches, futures and a limit.** Requests gathered into batches with a future for each, a semaphore that caps how many jobs run at once, and Little's law to size it.\n6. **Happens-before and compare-and-swap.** A detector that finds data races in a trace, and a stack that needs no lock.",
    "Set aside about three hours. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "orders",
      title: "Races, found by trying every order",
      prompt: [
        "A race hides in one order of a program's steps among thousands, so a test that runs the threads once rarely finds it. Write a checker that tries every order, as tools for testing concurrent code do.",
        'A thread is a list of steps, each a tuple, and each thread has registers of its own, which start at 0. `("read", var, reg)` copies the shared variable `var` into the register `reg`; `("add", reg, n)` adds the number `n` to a register; `("write", var, reg)` copies a register into a shared variable; `("append", var, value)` puts `value` on the end of the tuple held in `var`, in one step, as a call such as `list.append` is one step under the GIL; `("lock", name)` takes the lock `name` if it is free, and otherwise cannot move until it is; and `("unlock", name)` lets it go.',
        '`outcomes(threads, shared)` takes a list of threads and a dict of the shared variables\' starting values, which it leaves as they were, and returns the set of every end the threads can reach, over every order in which their steps can interleave. Each end is the shared variables as a tuple of `(name, value)` pairs sorted by name, or the string `"deadlock"` where a thread still has steps left and no thread can move. A lock held by a thread that has finished stays held. If any order unlocks a lock that nobody holds, `outcomes` raises `RuntimeError`, as `Lock.release` does. So two threads that each read `x` from 0, add 1 and write it back can end with `x` at 1 or at 2: `{(("x", 1),), (("x", 2),)}`.',
        "`order_cycle(threads)` says whether the threads take their locks in no single global order, as a lock-order checker does: following each thread's steps on its own, note each pair of a lock held and a lock then taken; it returns `True` if those pairs form a cycle, and `False` otherwise. Taking a lock one already holds is a cycle of one.",
        "Different orders often reach the same state, so a checker that remembers the states it has seen does far less work. The tests stay small enough either way.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "orders.py",
        starterCode: `def outcomes(threads, shared):
    memory = dict(shared)
    for steps in threads:
        registers = {}
        for action, *args in steps:
            if action == "read":
                registers[args[1]] = memory[args[0]]
            elif action == "add":
                registers[args[0]] = registers.get(args[0], 0) + args[1]
            elif action == "write":
                memory[args[0]] = registers.get(args[1], 0)
    return {tuple(sorted(memory.items()))}


def order_cycle(threads):
    return False
`,
        tests: `COUNT = [("read", "x", "r"), ("add", "r", 1), ("write", "x", "r")]
LOCKED = [("lock", "m"), *COUNT, ("unlock", "m")]
A_THEN_B = [("lock", "a"), ("lock", "b"), ("unlock", "b"), ("unlock", "a")]
B_THEN_A = [("lock", "b"), ("lock", "a"), ("unlock", "a"), ("unlock", "b")]
RING = [
    [("lock", "a"), ("lock", "b"), ("unlock", "b"), ("unlock", "a")],
    [("lock", "b"), ("lock", "c"), ("unlock", "c"), ("unlock", "b")],
    [("lock", "c"), ("lock", "a"), ("unlock", "a"), ("unlock", "c")],
]


def test_one_thread_has_one_end():
    expect_equal(outcomes([COUNT], {"x": 0}), {(("x", 1),)})


def test_two_threads_can_lose_an_update():
    expect_equal(outcomes([COUNT, COUNT], {"x": 0}), {(("x", 1),), (("x", 2),)})


def test_three_threads():
    expect_equal(outcomes([COUNT, COUNT, COUNT], {"x": 5}), {(("x", 6),), (("x", 7),), (("x", 8),)})


def test_registers_are_each_thread_s_own():
    first = [("read", "x", "r"), ("add", "r", 10), ("write", "y", "r")]
    second = [("add", "r", 1), ("write", "x", "r")]
    expect_equal(outcomes([first, second], {"x": 0, "y": 0}), {(("x", 1), ("y", 10)), (("x", 1), ("y", 11))})


def test_one_call_is_one_step():
    ends = outcomes([[("append", "log", "a")], [("append", "log", "b")], [("append", "log", "c")]], {"log": ()})
    expect_equal(len(ends), 6)
    expect_equal(all(sorted(end[0][1]) == ["a", "b", "c"] for end in ends), True)


def test_a_lock_makes_the_update_whole():
    expect_equal(outcomes([LOCKED, LOCKED, LOCKED], {"x": 0}), {(("x", 3),)})
    expect_equal(outcomes([LOCKED, COUNT], {"x": 0}), {(("x", 1),), (("x", 2),)})


def test_opposite_orders_can_deadlock():
    expect_equal(outcomes([A_THEN_B, B_THEN_A], {}), {(), "deadlock"})
    expect_equal(outcomes([A_THEN_B, A_THEN_B, A_THEN_B], {}), {()})
    expect_equal(outcomes(RING, {}), {(), "deadlock"})


def test_a_lock_never_let_go_or_taken_twice():
    expect_equal(outcomes([[("lock", "a"), ("lock", "a")]], {}), {"deadlock"})
    expect_equal(outcomes([[("lock", "a")], [("lock", "a"), ("unlock", "a")]], {}), {(), "deadlock"})


def test_unlocking_a_free_lock_is_an_error():
    with expect_raises(RuntimeError):
        outcomes([[("unlock", "a")]], {})
    with expect_raises(RuntimeError):
        outcomes([[("lock", "a"), ("unlock", "a"), ("unlock", "a")]], {})


def test_the_start_is_left_as_it_was():
    shared = {"x": 0}
    outcomes([COUNT, COUNT], shared)
    expect_equal(shared, {"x": 0})


def test_order_cycle():
    expect_equal(order_cycle([A_THEN_B, B_THEN_A]), True)
    expect_equal(order_cycle([A_THEN_B, A_THEN_B]), False)
    expect_equal(order_cycle(RING), True)
    expect_equal(order_cycle(RING[:2]), False)
    expect_equal(order_cycle([LOCKED, COUNT]), False)
    expect_equal(order_cycle([[("lock", "a"), ("lock", "a")]]), True)
    nested_apart = [("lock", "a"), ("unlock", "a"), ("lock", "b"), ("unlock", "b")]
    expect_equal(order_cycle([nested_apart, B_THEN_A]), False)
`,
        concepts: ["conc.threads", "conc.gil", "conc.races", "conc.locks", "conc.deadlock"],
      },
      solution: `def outcomes(threads, shared):
    """Every end the threads can reach, over every order of their steps."""
    start = (
        tuple(0 for _ in threads),
        tuple(() for _ in threads),
        tuple(sorted(shared.items())),
        (),
    )
    ends, seen, stack = set(), set(), [start]
    while stack:
        state = stack.pop()
        if state in seen:
            continue
        seen.add(state)
        moves = [_step(threads, state, t) for t in range(len(threads))]
        moves = [m for m in moves if m is not None]
        if moves:
            stack.extend(moves)
        elif all(pc == len(steps) for pc, steps in zip(state[0], threads)):
            ends.add(state[2])
        else:
            ends.add("deadlock")
    return ends


def _step(threads, state, t):
    """The state after thread t takes its next step, or None if it cannot move."""
    pcs, registers, shared, held = state
    if pcs[t] == len(threads[t]):
        return None
    action, *args = threads[t][pcs[t]]
    mine, memory, locks = dict(registers[t]), dict(shared), dict(held)
    if action == "read":
        mine[args[1]] = memory[args[0]]
    elif action == "add":
        mine[args[0]] = mine.get(args[0], 0) + args[1]
    elif action == "write":
        memory[args[0]] = mine.get(args[1], 0)
    elif action == "append":
        memory[args[0]] = memory[args[0]] + (args[1],)
    elif action == "lock":
        if args[0] in locks:
            return None
        locks[args[0]] = t
    elif action == "unlock":
        if args[0] not in locks:
            raise RuntimeError(f"thread {t} unlocks {args[0]}, which nobody holds")
        del locks[args[0]]
    else:
        raise ValueError(f"no step {action!r}")
    pcs = pcs[:t] + (pcs[t] + 1,) + pcs[t + 1 :]
    registers = registers[:t] + (tuple(sorted(mine.items())),) + registers[t + 1 :]
    return pcs, registers, tuple(sorted(memory.items())), tuple(sorted(locks.items()))


def order_cycle(threads):
    """Whether the locks are taken in no single order: a cycle in held-while-taking."""
    after = {}
    for steps in threads:
        holding = []
        for action, *args in steps:
            if action == "lock":
                for lock in holding:
                    after.setdefault(lock, set()).add(args[0])
                holding.append(args[0])
            elif action == "unlock" and args[0] in holding:
                holding.remove(args[0])
    return any(_reaches(after, lock, lock, set()) for lock in after)


def _reaches(after, start, goal, seen):
    for nxt in after.get(start, ()):
        if nxt == goal:
            return True
        if nxt not in seen:
            seen.add(nxt)
            if _reaches(after, nxt, goal, seen):
                return True
    return False
`,
    },
    {
      id: "buffer",
      title: "A bounded buffer",
      prompt: [
        "Write the queue that joins producers to consumers, on a condition variable. It is written with asyncio, so that the tests can run several producers and consumers on this page: `asyncio.Condition` has the methods of `threading.Condition`, used with `async with` and `await`.",
        "`BoundedBuffer(capacity)` holds at most `capacity` items, first in first out, and raises `ValueError` for a capacity below 1; `len()` gives how many it holds. `await put(item)` waits while the buffer is full, and `await get()` waits while it is empty, then gives the oldest item. Every wait is on one `asyncio.Condition`, in a loop that checks the state again on waking, and every change wakes the waiters that may now go on.",
        "`await close()` closes it. A `put` that is waiting, or comes later, raises `Closed`, an exception class of your own; `get` still gives the items left, then raises `Closed` once the buffer is empty, in every consumer, including those already waiting. A `get` cancelled while it waits, as `asyncio.wait_for` cancels it when its time runs out, leaves the buffer working.",
        "`await run_pipeline(items, work, *, workers, capacity)` joins them: one producer puts each item of the iterable `items` into a buffer of that capacity and then closes it, and `workers` consumers each take items and `await work(item)` until the buffer is closed and empty. It returns the results in the order of the items. Since the producer waits whenever the buffer is full, it never pulls far ahead of the consumers.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "buffer.py",
        starterCode: `import asyncio


class Closed(Exception):
    pass


class BoundedBuffer:
    def __init__(self, capacity):
        self._items = []
        self._capacity = capacity
        self._changed = asyncio.Condition()

    def __len__(self):
        return len(self._items)

    async def put(self, item):
        self._items.append(item)

    async def get(self):
        return self._items.pop(0)

    async def close(self):
        pass


async def run_pipeline(items, work, *, workers, capacity):
    return [await work(item) for item in items]
`,
        tests: `import asyncio as _asyncio


async def _settle():
    for _ in range(10):
        await _asyncio.sleep(0)


def test_first_in_first_out():
    async def main():
        buffer = BoundedBuffer(3)
        for item in "abc":
            await buffer.put(item)
        return len(buffer), [await buffer.get() for _ in range(3)], len(buffer)

    expect_equal(_asyncio.run(main()), (3, ["a", "b", "c"], 0))


def test_capacity_is_at_least_one():
    for bad in [0, -2]:
        with expect_raises(ValueError):
            BoundedBuffer(bad)


def test_put_waits_while_full():
    async def main():
        buffer = BoundedBuffer(2)
        await buffer.put(1)
        await buffer.put(2)
        third = _asyncio.create_task(buffer.put(3))
        await _settle()
        waited = not third.done() and len(buffer) == 2
        first = await buffer.get()
        await third
        rest = [await buffer.get(), await buffer.get()]
        return waited, first, rest

    expect_equal(_asyncio.run(main()), (True, 1, [2, 3]))


def test_one_free_place_lets_one_waiting_producer_in():
    async def main():
        buffer = BoundedBuffer(1)
        await buffer.put("a")
        putters = [_asyncio.create_task(buffer.put(item)) for item in "bc"]
        await _settle()
        first = await buffer.get()
        await _settle()
        held = len(buffer)
        second = await buffer.get()
        await _asyncio.wait_for(_asyncio.gather(*putters), 1)
        return first, held, second, await buffer.get()

    expect_equal(_asyncio.run(main()), ("a", 1, "b", "c"))


def test_get_waits_while_empty():
    async def main():
        buffer = BoundedBuffer(1)
        getter = _asyncio.create_task(buffer.get())
        await _settle()
        waited = not getter.done()
        await buffer.put("x")
        return waited, await getter

    expect_equal(_asyncio.run(main()), (True, "x"))


def test_each_waiting_getter_takes_one_item():
    async def main():
        buffer = BoundedBuffer(2)
        got = []

        async def getter():
            try:
                got.append(await buffer.get())
            except Closed:
                got.append("closed")

        tasks = [_asyncio.create_task(getter()) for _ in range(3)]
        await _settle()
        await buffer.put("a")
        await _settle()
        before = list(got)
        await buffer.close()
        await _asyncio.wait_for(_asyncio.gather(*tasks), 1)
        return before, got

    expect_equal(_asyncio.run(main()), (["a"], ["a", "closed", "closed"]))


def test_close_drains_then_refuses():
    async def main():
        buffer = BoundedBuffer(2)
        await buffer.put(1)
        await buffer.close()
        refused = False
        try:
            await buffer.put(2)
        except Closed:
            refused = True
        first = await buffer.get()
        try:
            await buffer.get()
            emptied = False
        except Closed:
            emptied = True
        return refused, first, emptied

    expect_equal(_asyncio.run(main()), (True, 1, True))


def test_close_wakes_a_waiting_producer():
    async def main():
        buffer = BoundedBuffer(1)
        await buffer.put(1)
        putter = _asyncio.create_task(buffer.put(2))
        await _settle()
        await buffer.close()
        try:
            await _asyncio.wait_for(putter, 1)
            return "put"
        except Closed:
            return "closed"

    expect_equal(_asyncio.run(main()), "closed")


def test_a_timed_out_get_leaves_the_buffer_working():
    async def main():
        buffer = BoundedBuffer(1)
        try:
            await _asyncio.wait_for(buffer.get(), 0.01)
            timed_out = False
        except TimeoutError:
            timed_out = True
        await buffer.put("y")
        return timed_out, await _asyncio.wait_for(buffer.get(), 1)

    expect_equal(_asyncio.run(main()), (True, "y"))


def test_pipeline_keeps_order_and_uses_its_workers():
    running = [0, 0]

    async def work(x):
        running[0] += 1
        running[1] = max(running[1], running[0])
        await _asyncio.sleep(0.002 * (x % 3))
        running[0] -= 1
        return x * x

    result = _asyncio.run(run_pipeline(range(12), work, workers=3, capacity=2))
    expect_equal(result, [x * x for x in range(12)])
    expect_equal(running[1], 3)
    expect_equal(_asyncio.run(run_pipeline([], work, workers=2, capacity=1)), [])


def test_pipeline_holds_the_producer_back():
    pulled = []

    def source():
        for i in range(20):
            pulled.append(i)
            yield i

    ahead = []

    async def work(x):
        ahead.append(len(pulled) - x)
        await _asyncio.sleep(0.001)
        return -x

    result = _asyncio.run(run_pipeline(source(), work, workers=2, capacity=3))
    expect_equal(result, [-x for x in range(20)])
    expect_equal(max(ahead) <= 3 + 2 + 1, True)
`,
        concepts: ["conc.conditions", "conc.locks", "conc.producer-consumer"],
      },
      solution: `import asyncio
from collections import deque


class Closed(Exception):
    """Raised by put once the buffer is closed, and by get once it is closed and empty."""


class BoundedBuffer:
    """A queue of at most capacity items, joining producers to consumers."""

    def __init__(self, capacity):
        if capacity < 1:
            raise ValueError(f"capacity is at least 1, not {capacity}")
        self._items = deque()
        self._capacity = capacity
        self._closed = False
        self._changed = asyncio.Condition()

    def __len__(self):
        return len(self._items)

    async def put(self, item):
        async with self._changed:
            while len(self._items) >= self._capacity and not self._closed:
                await self._changed.wait()
            if self._closed:
                raise Closed("put on a closed buffer")
            self._items.append(item)
            self._changed.notify_all()

    async def get(self):
        async with self._changed:
            while not self._items and not self._closed:
                await self._changed.wait()
            if not self._items:
                raise Closed("the buffer is closed and empty")
            item = self._items.popleft()
            self._changed.notify_all()
            return item

    async def close(self):
        async with self._changed:
            self._closed = True
            self._changed.notify_all()


async def run_pipeline(items, work, *, workers, capacity):
    """Apply work to every item with several consumers, the results in the items' order."""
    buffer = BoundedBuffer(capacity)
    results = {}

    async def produce():
        for index, item in enumerate(items):
            await buffer.put((index, item))
        await buffer.close()

    async def consume():
        while True:
            try:
                index, item = await buffer.get()
            except Closed:
                return
            results[index] = await work(item)

    async with asyncio.TaskGroup() as group:
        group.create_task(produce())
        for _ in range(workers):
            group.create_task(consume())
    return [results[index] for index in range(len(results))]
`,
    },
    {
      id: "workers",
      title: "Work split across processes",
      prompt: [
        "Plan a job for a pool of processes: split it, say what speed-up to expect, choose how many processes to start, and share its numbers without copying them.",
        "`chunks(n, workers)` splits `range(n)` into at most `workers` ranges, each a `range`, that run through it in order, with sizes that differ by at most one, the longer first and none empty: `[range(0, 4), range(4, 7), range(7, 10)]` for 10 and 3. It raises `ValueError` if `n` is negative or `workers` below 1.",
        "`speedup(p, n)` gives Amdahl's speed-up on `n` workers of a fixed job of which the fraction `p` runs in parallel, and `scaled_speedup(p, n)` Gustafson's, when the parallel part grows with `n` and the time stays the same. Both raise `ValueError` unless `0 <= p <= 1` and `n >= 1`. `workers_needed(p, target)` gives the fewest whole workers whose Amdahl speed-up reaches `target`: 1 if `target` is at most 1, and `None` if no number of workers can.",
        "`best_workers(serial, parallel, start, most)` gives the number of processes, from 1 to `most`, that finishes a job soonest, when its serial part takes `serial` seconds, its parallel part takes `parallel` seconds on one process and is split evenly among them, and starting each process costs `start` seconds that are not shared out.",
        "`SharedFloats(block)` lays 8-byte floats over a block of shared bytes, such as a `bytearray`, or the `buf` of a `SharedMemory` from `multiprocessing.shared_memory`, without copying it. It keeps one `memoryview` of the block, cast to floats, and reads and writes through it, so that a change shows in the block itself and in every other `SharedFloats` on it. `len()` gives the number of floats, an index out of range raises `IndexError`, and a block whose length is not a whole number of floats raises `ValueError`. `close()` releases the view, so that the block's owner can resize or close it, which it cannot do while a view of it is held.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "workers.py",
        starterCode: `def chunks(n, workers):
    size = n // workers
    return [range(i * size, (i + 1) * size) for i in range(workers)]


def speedup(p, n):
    return n


def scaled_speedup(p, n):
    return n


def workers_needed(p, target):
    return target


def best_workers(serial, parallel, start, most):
    return most


class SharedFloats:
    def __init__(self, block):
        self._values = list(memoryview(block).cast("d"))

    def __len__(self):
        return len(self._values)

    def __getitem__(self, index):
        return self._values[index]

    def __setitem__(self, index, value):
        self._values[index] = value

    def close(self):
        pass
`,
        tests: `import struct as _struct


def test_chunks_cover_everything_in_order():
    expect_equal(chunks(10, 3), [range(0, 4), range(4, 7), range(7, 10)])
    expect_equal(chunks(8, 4), [range(0, 2), range(2, 4), range(4, 6), range(6, 8)])
    expect_equal(chunks(2, 5), [range(0, 1), range(1, 2)])
    expect_equal(chunks(0, 3), [])
    for n in range(0, 40):
        for workers in range(1, 9):
            runs = chunks(n, workers)
            expect_equal([i for run in runs for i in run], list(range(n)))
            sizes = [len(run) for run in runs]
            expect_equal((n, workers, len(runs) <= workers, min(sizes, default=1) >= 1), (n, workers, True, True))
            expect_equal((n, workers, max(sizes, default=0) - min(sizes, default=0) <= 1), (n, workers, True))
            expect_equal((n, workers, sizes == sorted(sizes, reverse=True)), (n, workers, True))


def test_chunks_refuse_nonsense():
    with expect_raises(ValueError):
        chunks(5, 0)
    with expect_raises(ValueError):
        chunks(-1, 2)


def test_amdahl():
    expect_close(speedup(0.9, 10), 1 / 0.19)
    expect_close(speedup(0.5, 1), 1.0)
    expect_close(speedup(1.0, 8), 8.0)
    expect_close(speedup(0.0, 64), 1.0)
    expect_close(speedup(0.95, 1_000_000), 1 / (0.05 + 0.95e-6))


def test_gustafson():
    expect_close(scaled_speedup(0.9, 10), 9.1)
    expect_close(scaled_speedup(0.5, 1), 1.0)
    expect_close(scaled_speedup(0.99, 100), 99.01)
    expect_close(scaled_speedup(0.0, 64), 1.0)


def test_the_laws_check_their_inputs():
    for law in [speedup, scaled_speedup]:
        for p, n in [(-0.1, 4), (1.5, 4), (0.5, 0)]:
            with expect_raises(ValueError):
                law(p, n)


def test_workers_needed():
    expect_equal(workers_needed(0.95, 8), 13)
    expect_equal(workers_needed(0.5, 1.85), 13)
    expect_equal(workers_needed(0.5, 2), None)
    expect_equal(workers_needed(0.5, 3), None)
    expect_equal(workers_needed(1.0, 6), 6)
    expect_equal(workers_needed(0.0, 1), 1)
    expect_equal(workers_needed(0.8, 0.5), 1)
    expect_equal(workers_needed(0.9, 9.3), 120)


def test_best_workers():
    expect_equal(best_workers(2, 64, 1, 32), 8)
    expect_equal(best_workers(2, 64, 0.25, 32), 16)
    expect_equal(best_workers(2, 64, 1, 4), 4)
    expect_equal(best_workers(2, 64, 100, 32), 1)
    expect_equal(best_workers(0, 90, 0.1, 100), 30)


def test_shared_floats_are_read_and_written_in_place():
    block = bytearray(_struct.pack("<3d", 1.5, -2.0, 0.25))
    floats = SharedFloats(block)
    expect_equal((len(floats), floats[0], floats[2], floats[-1]), (3, 1.5, 0.25, 0.25))
    floats[1] = 7.0
    expect_equal(_struct.unpack_from("<d", block, 8)[0], 7.0)
    _struct.pack_into("<d", block, 16, 3.5)
    expect_equal(floats[2], 3.5)
    other = SharedFloats(block)
    other[0] = 9.0
    expect_equal(floats[0], 9.0)
    with expect_raises(IndexError):
        floats[3]
    other.close()
    floats.close()


def test_shared_floats_need_whole_floats():
    with expect_raises(ValueError):
        SharedFloats(bytearray(12))
    expect_equal(len(SharedFloats(bytearray(0))), 0)


def test_closing_lets_the_owner_change_the_block():
    block = bytearray(16)
    floats = SharedFloats(block)
    with expect_raises(BufferError):
        block.extend(bytes(8))
    floats.close()
    block.extend(bytes(8))
    expect_equal(len(block), 24)
`,
        concepts: ["conc.multiprocessing", "conc.shared-memory", "conc.amdahl", "conc.gustafson"],
      },
      solution: `import math


def chunks(n, workers):
    """Split range(n) into at most workers runs, in order, whose sizes differ by at most one."""
    if n < 0 or workers < 1:
        raise ValueError("n is at least 0 and workers at least 1")
    count = min(n, workers)
    size, extra = divmod(n, count) if count else (0, 0)
    runs, start = [], 0
    for i in range(count):
        end = start + size + (1 if i < extra else 0)
        runs.append(range(start, end))
        start = end
    return runs


def _check(p, n):
    if not 0 <= p <= 1 or n < 1:
        raise ValueError("p is from 0 to 1, and n at least 1")


def speedup(p, n):
    """Amdahl: the speed-up on n workers of a fixed job whose parallel fraction is p."""
    _check(p, n)
    return 1 / ((1 - p) + p / n)


def scaled_speedup(p, n):
    """Gustafson: the speed-up on n workers when the parallel part grows with n."""
    _check(p, n)
    return (1 - p) + p * n


def workers_needed(p, target):
    """The fewest workers that reach target by Amdahl's law, or None if none can."""
    if target <= 1:
        return 1
    if p < 1 and target >= 1 / (1 - p):
        return None
    return math.ceil(p / (1 / target - (1 - p)))


def best_workers(serial, parallel, start, most):
    """The number of processes, 1 to most, that finishes soonest, each costing start to begin."""
    return min(range(1, most + 1), key=lambda n: serial + parallel / n + start * n)


class SharedFloats:
    """Floats laid over a block of shared bytes, read and written in place, never copied."""

    def __init__(self, block):
        if len(block) % 8:
            raise ValueError("a block of floats is a whole number of 8-byte floats")
        self._view = memoryview(block).cast("B").cast("d")

    def __len__(self):
        return len(self._view)

    def __getitem__(self, index):
        return self._view[index]

    def __setitem__(self, index, value):
        self._view[index] = value

    def close(self):
        self._view.release()
`,
    },
    {
      id: "deadlines",
      title: "Many questions, each with a deadline",
      prompt: [
        "Put a model to work on many prompts at once. `ask` is an async function that takes a prompt and returns the model's answer after a wait, as a client for a model's API does; the tests pass in a stand-in that sleeps.",
        '`await evaluate(ask, prompts, *, timeout)` asks every prompt at once, so that the whole run takes about as long as the slowest prompt rather than all of them in turn, and gives each prompt at most `timeout` seconds. It returns a dict from each prompt, in the order given, to its answer; or to `"timed out"` when its time ran out; or to `f"failed: {name}"` when `ask` raised an exception, `name` being the exception\'s class name, as in `"failed: ConnectionError"`. One prompt\'s failure stops nothing else. If `evaluate` itself is cancelled, every `ask` still running is cancelled with it, and none is left running.',
        "`await first(ask, prompts)` asks every prompt at once and returns the first answer to arrive, as a pair `(prompt, answer)`, passing over any `ask` that raises. Before it returns, it cancels every other `ask` and waits until they have stopped, so that none is left running. If every one raises, it raises `LookupError`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "deadlines.py",
        starterCode: `import asyncio


async def evaluate(ask, prompts, *, timeout):
    answers = {}
    for prompt in prompts:
        answers[prompt] = await ask(prompt)
    return answers


async def first(ask, prompts):
    for prompt in prompts:
        return prompt, await ask(prompt)
`,
        tests: `import asyncio as _asyncio


def _model(delays, failures=(), log=None):
    """A stand-in for a model's API: each prompt is answered after its delay, unless it fails."""

    async def ask(prompt):
        if log is not None:
            log.append(("start", prompt, _asyncio.get_running_loop().time()))
        try:
            await _asyncio.sleep(delays[prompt])
        except _asyncio.CancelledError:
            if log is not None:
                log.append(("cancelled", prompt))
            raise
        if prompt in failures:
            raise failures[prompt]
        return prompt.upper()

    return ask


def _timed(coroutine):
    async def main():
        loop = _asyncio.get_running_loop()
        began = loop.time()
        result = await coroutine
        return result, loop.time() - began

    return _asyncio.run(main())


def test_evaluate_gives_every_answer():
    ask = _model({"a": 0.01, "b": 0.03, "c": 0.02})
    answers, took = _timed(evaluate(ask, ["a", "b", "c"], timeout=1))
    expect_equal(answers, {"a": "A", "b": "B", "c": "C"})
    expect_equal(list(answers), ["a", "b", "c"])


def test_evaluate_asks_them_all_at_once():
    delays = {f"p{i}": 0.05 for i in range(20)}
    log = []
    answers, took = _timed(evaluate(_model(delays, log=log), list(delays), timeout=1))
    expect_equal(len(answers), 20)
    expect_equal(took < 0.25, True, f"20 prompts of 0.05 s each took {took:.2f} s: they waited in turn")
    starts = [entry[2] for entry in log if entry[0] == "start"]
    expect_equal(max(starts) - min(starts) < 0.02, True, "every prompt was asked at once")


def test_each_prompt_has_its_own_deadline():
    ask = _model({"quick": 0.01, "slow": 1, "also quick": 0.02})
    answers, took = _timed(evaluate(ask, ["quick", "slow", "also quick"], timeout=0.1))
    expect_equal(answers, {"quick": "QUICK", "slow": "timed out", "also quick": "ALSO QUICK"})
    expect_equal(took < 0.5, True, f"took {took:.2f} s: the slow prompt was waited for")


def test_a_failure_is_reported_and_stops_nothing_else():
    ask = _model({"a": 0.01, "b": 0.02, "c": 0.03}, failures={"b": ConnectionError("reset")})
    answers, _ = _timed(evaluate(ask, ["a", "b", "c"], timeout=1))
    expect_equal(answers, {"a": "A", "b": "failed: ConnectionError", "c": "C"})


def test_cancelling_evaluate_cancels_every_ask():
    log = []
    ask = _model({"a": 1, "b": 1, "c": 0.01}, log=log)

    async def main():
        try:
            await _asyncio.wait_for(evaluate(ask, ["a", "b", "c"], timeout=10), 0.1)
            return "finished"
        except TimeoutError:
            await _asyncio.sleep(0)
            left = [t for t in _asyncio.all_tasks() if t is not _asyncio.current_task()]
            return len(left)

    expect_equal(_asyncio.run(main()), 0)
    expect_equal(sorted(entry[1] for entry in log if entry[0] == "cancelled"), ["a", "b"])


def test_first_takes_the_quickest():
    ask = _model({"a": 0.05, "b": 0.01, "c": 0.03})
    expect_equal(_timed(first(ask, ["a", "b", "c"]))[0], ("b", "B"))


def test_first_stops_the_others_before_it_returns():
    log = []
    ask = _model({"a": 0.05, "b": 0.01, "c": 1}, log=log)

    async def main():
        answer = await first(ask, ["a", "b", "c"])
        cancelled = sorted(entry[1] for entry in log if entry[0] == "cancelled")
        left = [t for t in _asyncio.all_tasks() if t is not _asyncio.current_task()]
        return answer, cancelled, len(left)

    expect_equal(_asyncio.run(main()), (("b", "B"), ["a", "c"], 0))


def test_first_passes_over_failures():
    failures = {"b": ValueError("bad"), "a": TimeoutError()}
    ask = _model({"a": 0.01, "b": 0.02, "c": 0.04}, failures=failures)
    expect_equal(_timed(first(ask, ["a", "b", "c"]))[0], ("c", "C"))
    everyone_fails = _model({"a": 0.01, "b": 0.02}, failures=failures)
    with expect_raises(LookupError):
        _asyncio.run(first(everyone_fails, ["a", "b"]))
`,
        concepts: ["conc.event-loop", "conc.tasks", "conc.cancellation"],
      },
      solution: `import asyncio


async def evaluate(ask, prompts, *, timeout):
    """Ask every prompt at once, each within timeout seconds; give each its answer or why there is none."""

    async def one(prompt):
        try:
            async with asyncio.timeout(timeout):
                return await ask(prompt)
        except TimeoutError:
            return "timed out"
        except Exception as error:
            return f"failed: {type(error).__name__}"

    async with asyncio.TaskGroup() as group:
        tasks = {prompt: group.create_task(one(prompt)) for prompt in prompts}
    return {prompt: task.result() for prompt, task in tasks.items()}


async def first(ask, prompts):
    """The first answer to arrive, as (prompt, answer), once every other ask has been stopped."""
    tasks = {asyncio.create_task(ask(prompt)): prompt for prompt in prompts}
    try:
        pending = set(tasks)
        while pending:
            done, pending = await asyncio.wait(pending, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                if task.exception() is None:
                    return tasks[task], task.result()
        raise LookupError("no prompt was answered")
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
`,
    },
    {
      id: "batching",
      title: "Batches, futures and a limit",
      prompt: [
        "A model answers a batch of inputs in about the time it takes to answer one, so a server gathers its requests into batches; and it caps how many requests it makes at once, to stay within what the model's API allows.",
        "`Batcher(run_batch, size)` collects items. `submit(item)` returns a `concurrent.futures.Future` for that item's result, pending until its batch runs. Once `size` items are waiting, it runs them: it calls `run_batch` with the list of their items, which returns one result for each, in order, and sets each future's result. `flush()` runs the items waiting, however few, and returns how many ran. If `run_batch` raises, every future in the batch gets that exception; if it returns the wrong number of results, each gets a `ValueError`. A future its caller cancelled before its batch ran is left out of the batch, and once a batch starts, its futures can no longer be cancelled: a future's `set_running_or_notify_cancel` method does both. A size below 1 raises `ValueError`.",
        "`await bounded(jobs, limit)` runs every job, each an async function called with no arguments, with at most `limit` running at once, held back by an `asyncio.Semaphore`, and returns their results in the order of the jobs. If a job raises, `bounded` cancels every job still running or waiting, waits until they have stopped, and raises that exception as it is. A limit below 1 raises `ValueError`.",
        "`slots_for(rate, latency)` gives, by Little's law, the smallest whole number of requests that must be in flight at once to keep up with `rate` requests a second when each takes `latency` seconds, and at least 1.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "batching.py",
        starterCode: `import asyncio
from concurrent.futures import Future


class Batcher:
    def __init__(self, run_batch, size):
        self._run_batch = run_batch
        self._size = size

    def submit(self, item):
        future = Future()
        future.set_result(self._run_batch([item])[0])
        return future

    def flush(self):
        return 0


async def bounded(jobs, limit):
    return await asyncio.gather(*(job() for job in jobs))


def slots_for(rate, latency):
    return rate
`,
        tests: `import asyncio as _asyncio
from concurrent.futures import CancelledError as _CancelledError


def _doubler(calls):
    def run_batch(items):
        calls.append(list(items))
        return [2 * item for item in items]

    return run_batch


def test_a_full_batch_runs_at_once():
    calls = []
    batcher = Batcher(_doubler(calls), 3)
    futures = [batcher.submit(i) for i in range(7)]
    expect_equal(calls, [[0, 1, 2], [3, 4, 5]])
    expect_equal([f.result() for f in futures[:6]], [0, 2, 4, 6, 8, 10])
    expect_equal(futures[6].done(), False)
    expect_equal(batcher.flush(), 1)
    expect_equal(futures[6].result(), 12)
    expect_equal(calls[-1], [6])
    expect_equal(batcher.flush(), 0)
    expect_equal(len(calls), 3)


def test_each_future_is_pending_until_its_batch_runs():
    batcher = Batcher(_doubler([]), 2)
    first = batcher.submit(5)
    seen = []
    first.add_done_callback(lambda f: seen.append(f.result()))
    expect_equal((first.done(), seen), (False, []))
    batcher.submit(6)
    expect_equal((first.done(), seen), (True, [10]))


def test_a_failing_batch_fails_each_of_its_futures():
    def broken(items):
        raise ConnectionError("the server went away")

    batcher = Batcher(broken, 2)
    futures = [batcher.submit("a"), batcher.submit("b")]
    for future in futures:
        expect_equal(type(future.exception()), ConnectionError)
        with expect_raises(ConnectionError):
            future.result()


def test_the_wrong_number_of_results_is_an_error():
    batcher = Batcher(lambda items: items[:1], 2)
    futures = [batcher.submit("a"), batcher.submit("b")]
    expect_equal([type(f.exception()) for f in futures], [ValueError, ValueError])


def test_a_cancelled_item_is_left_out():
    calls = []
    batcher = Batcher(_doubler(calls), 3)
    keep = batcher.submit(1)
    drop = batcher.submit(2)
    expect_equal(drop.cancel(), True)
    batcher.submit(3)
    expect_equal(calls, [[1, 3]])
    expect_equal((keep.result(), drop.cancelled()), (2, True))
    with expect_raises(_CancelledError):
        drop.result()


def test_a_running_item_cannot_be_cancelled():
    batcher = Batcher(_doubler([]), 1)
    done = batcher.submit(4)
    expect_equal((done.cancel(), done.result()), (False, 8))


def test_batch_size_is_at_least_one():
    with expect_raises(ValueError):
        Batcher(_doubler([]), 0)


def _jobs(holds, running, log=None):
    def job(i, hold):
        async def run():
            running[0] += 1
            running[1] = max(running[1], running[0])
            try:
                await _asyncio.sleep(hold)
                if hold < 0.001:
                    raise RuntimeError(f"job {i} broke")
                return i * 10
            except _asyncio.CancelledError:
                if log is not None:
                    log.append(i)
                raise
            finally:
                running[0] -= 1

        return run

    return [job(i, hold) for i, hold in enumerate(holds)]


def test_bounded_runs_at_most_limit_at_once():
    running = [0, 0]
    holds = [0.02, 0.005, 0.015, 0.01, 0.005, 0.02, 0.01, 0.005]
    expect_equal(_asyncio.run(bounded(_jobs(holds, running), 3)), [i * 10 for i in range(8)])
    expect_equal(running, [0, 3])
    running = [0, 0]
    expect_equal(_asyncio.run(bounded(_jobs(holds, running), 20)), [i * 10 for i in range(8)])
    expect_equal(running[1], 8)


def test_bounded_with_a_limit_of_one_runs_in_turn():
    running = [0, 0]
    expect_equal(_asyncio.run(bounded(_jobs([0.005] * 4, running), 1)), [0, 10, 20, 30])
    expect_equal(running[1], 1)


def test_bounded_stops_everything_when_a_job_fails():
    running, cancelled = [0, 0], []
    holds = [0.5, 0.0, 0.5, 0.5, 0.5]

    async def main():
        loop = _asyncio.get_running_loop()
        began = loop.time()
        try:
            await bounded(_jobs(holds, running, cancelled), 2)
            return "finished"
        except RuntimeError as error:
            left = [t for t in _asyncio.all_tasks() if t is not _asyncio.current_task()]
            return str(error), len(left), loop.time() - began < 0.25

    expect_equal(_asyncio.run(main()), ("job 1 broke", 0, True))
    expect_equal(0 in cancelled, True, "job 0 was still running, and should have been cancelled")
    expect_equal(running[0], 0)


def test_bounded_refuses_a_limit_below_one():
    with expect_raises(ValueError):
        _asyncio.run(bounded([], 0))


def test_slots_for():
    expect_equal(slots_for(40, 0.25), 10)
    expect_equal(slots_for(100, 0.125), 13)
    expect_equal(slots_for(12, 0.5), 6)
    expect_equal(slots_for(3, 0.25), 1)
    expect_equal(slots_for(0.5, 1), 1)
`,
        concepts: ["conc.futures", "conc.semaphores", "conc.tasks"],
      },
      solution: `import asyncio
import math
from concurrent.futures import Future


class Batcher:
    """Collects items into batches, handing each caller a future for its own result."""

    def __init__(self, run_batch, size):
        if size < 1:
            raise ValueError(f"a batch holds at least 1 item, not {size}")
        self._run_batch = run_batch
        self._size = size
        self._pending = []

    def submit(self, item):
        future = Future()
        self._pending.append((item, future))
        if len(self._pending) >= self._size:
            self.flush()
        return future

    def flush(self):
        batch, self._pending = self._pending, []
        batch = [(item, future) for item, future in batch if future.set_running_or_notify_cancel()]
        if not batch:
            return 0
        try:
            results = list(self._run_batch([item for item, _ in batch]))
            if len(results) != len(batch):
                raise ValueError(f"{len(batch)} items gave {len(results)} results")
        except Exception as error:
            for _, future in batch:
                future.set_exception(error)
        else:
            for (_, future), result in zip(batch, results):
                future.set_result(result)
        return len(batch)


async def bounded(jobs, limit):
    """Run every job, at most limit at once, giving their results in order."""
    if limit < 1:
        raise ValueError(f"limit is at least 1, not {limit}")
    gate = asyncio.Semaphore(limit)

    async def run(job):
        async with gate:
            return await job()

    tasks = [asyncio.create_task(run(job)) for job in jobs]
    try:
        return await asyncio.gather(*tasks)
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


def slots_for(rate, latency):
    """By Little's law, how many must run at once to keep up with rate per second, each taking latency."""
    return max(1, math.ceil(rate * latency))
`,
    },
    {
      id: "detector",
      title: "Happens-before and compare-and-swap",
      prompt: [
        "Write two tools for code that shares memory: a detector that finds the data races in a trace of what threads did, as ThreadSanitizer does, and a stack that needs no lock.",
        'A trace is a list of events in the order they happened, each a tuple `(thread, action, name)`: `"read"` or `"write"` of the shared variable `name`; `"lock"` or `"unlock"` of the lock `name`; `"start"` of the thread `name`, which does nothing before it is started; or `"join"`, waiting until the thread `name` has finished. One event happens before another when they are in the same thread and the first comes earlier; or the first is an unlock and the second a later lock of the same lock; or the first starts the thread the second is in; or the first is in the thread the second joins; or a chain of these leads from the first to the second.',
        "`races(trace)` returns the pairs `(i, j)`, with `i < j`, sorted, of the indexes of every two events that conflict, reads or writes of the same variable by different threads with at least one a write, and that happens-before leaves unordered.",
        "`Stack(cell)` is a stack whose top is kept in one atomic cell, with no lock. `cell.load()` gives what the cell holds, and `cell.compare_and_swap(expected, new)` puts `new` in it and returns `True` only if it still holds `expected`, the very same object, and otherwise changes nothing and returns `False`. The cell holds `None` for an empty stack, or the top node, a tuple `(value, below)`, `below` being the node under it or `None`. `push(value)` and `pop()` each read the top, build what should replace it and swap that in, starting again whenever another thread changed the cell first; `pop` raises `IndexError` on an empty stack. `items()` gives the values from the top down. Each push makes a new node, so a value pushed again is never the same node, and the swap is not fooled when the same value comes back to the top.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "detector.py",
        starterCode: `def races(trace):
    pairs = []
    for j, (b_thread, b_action, b_name) in enumerate(trace):
        for i in range(j):
            a_thread, a_action, a_name = trace[i]
            if a_name == b_name and a_thread != b_thread and "write" in (a_action, b_action):
                pairs.append((i, j))
    return pairs


class Stack:
    def __init__(self, cell):
        self._head = cell

    def push(self, value):
        head = self._head.load()
        self._head.compare_and_swap(head, (value, head))

    def pop(self):
        head = self._head.load()
        self._head.compare_and_swap(head, head[1])
        return head[0]

    def items(self):
        found, node = [], self._head.load()
        while node is not None:
            found.append(node[0])
            node = node[1]
        return found
`,
        tests: `class Cell:
    """One atomic word: load it, or swap in new if it still holds expected (the same object)."""

    def __init__(self, value=None):
        self.value = value
        self.swaps = 0

    def load(self):
        return self.value

    def compare_and_swap(self, expected, new):
        self.swaps += 1
        if self.value is expected:
            self.value = new
            return True
        return False


class Meddling(Cell):
    """A cell another thread gets to first: before each of the first few swaps, it runs one of the meddles."""

    def __init__(self, meddles, value=None):
        super().__init__(value)
        self.meddles = list(meddles)

    def compare_and_swap(self, expected, new):
        if self.meddles:
            self.meddles.pop(0)(self)
        return super().compare_and_swap(expected, new)


def _push_under(value):
    return lambda cell: setattr(cell, "value", (value, cell.value))


def _pop_under(cell):
    cell.value = cell.value[1]


def test_unguarded_updates_race():
    trace = [(1, "read", "x"), (2, "read", "x"), (1, "write", "x"), (2, "write", "x")]
    expect_equal(races(trace), [(0, 3), (1, 2), (2, 3)])


def test_reads_never_race_with_reads():
    expect_equal(races([(1, "read", "x"), (2, "read", "x"), (3, "read", "x")]), [])


def test_one_thread_never_races_with_itself():
    expect_equal(races([("a", "write", "x"), ("a", "read", "x"), ("a", "write", "x")]), [])


def test_a_shared_lock_orders_them():
    one = [(1, "lock", "m"), (1, "read", "x"), (1, "write", "x"), (1, "unlock", "m")]
    two = [(2, "lock", "m"), (2, "read", "x"), (2, "write", "x"), (2, "unlock", "m")]
    expect_equal(races(one + two), [])
    other = [(2, "lock", "n"), (2, "read", "x"), (2, "write", "x"), (2, "unlock", "n")]
    expect_equal(races(one + other), [(1, 6), (2, 5), (2, 6)])


def test_only_what_follows_an_unlock_is_ordered_after_it():
    trace = [
        (2, "lock", "m"),
        (2, "unlock", "m"),
        (1, "lock", "m"),
        (1, "write", "data"),
        (1, "unlock", "m"),
        (2, "read", "data"),
    ]
    expect_equal(races(trace), [(3, 5)])
    handed_over = [(1, "write", "data"), (1, "lock", "m"), (1, "unlock", "m"), (2, "lock", "m"), (2, "read", "data")]
    expect_equal(races(handed_over), [])


def test_happens_before_is_transitive():
    trace = [
        (1, "write", "x"),
        (1, "lock", "a"),
        (1, "unlock", "a"),
        (2, "lock", "a"),
        (2, "unlock", "a"),
        (2, "lock", "b"),
        (2, "unlock", "b"),
        (3, "lock", "b"),
        (3, "unlock", "b"),
        (3, "read", "x"),
    ]
    expect_equal(races(trace), [])
    expect_equal(races(trace[:5] + trace[7:]), [(0, 7)])


def test_start_and_join():
    trace = [
        ("main", "write", "x"),
        ("main", "start", "worker"),
        ("worker", "read", "x"),
        ("worker", "write", "y"),
        ("main", "join", "worker"),
        ("main", "read", "y"),
    ]
    expect_equal(races(trace), [])
    unjoined = [event for event in trace if event[1] != "join"]
    expect_equal(races(unjoined), [(3, 4)])
    written_after_start = [("main", "start", "worker"), ("main", "write", "x"), ("worker", "read", "x")]
    expect_equal(races(written_after_start), [(1, 2)])


def test_the_stack_is_last_in_first_out():
    cell = Cell()
    stack = Stack(cell)
    for value in "abc":
        stack.push(value)
    expect_equal(stack.items(), ["c", "b", "a"])
    expect_equal(cell.value, ("c", ("b", ("a", None))))
    expect_equal([stack.pop(), stack.pop()], ["c", "b"])
    expect_equal(stack.items(), ["a"])
    stack.pop()
    with expect_raises(IndexError):
        stack.pop()


def test_push_tries_again_when_another_gets_there_first():
    cell = Meddling([_push_under("x"), _push_under("y")])
    stack = Stack(cell)
    stack.push("a")
    expect_equal(stack.items(), ["a", "y", "x"])
    expect_equal(cell.swaps, 3)


def test_pop_tries_again_when_another_gets_there_first():
    cell = Meddling([], ("c", ("b", ("a", None))))
    stack = Stack(cell)
    cell.meddles = [_pop_under, _push_under("z")]
    expect_equal(stack.pop(), "z")
    expect_equal(stack.items(), ["b", "a"])
    expect_equal(cell.swaps, 3)


def test_the_same_value_pushed_again_is_not_the_same_node():
    cell = Meddling([], ("a", ("b", None)))
    stack = Stack(cell)

    def aba(cell):
        cell.value = ("a", None)

    cell.meddles = [aba]
    expect_equal(stack.pop(), "a")
    expect_equal(stack.items(), [])
`,
        concepts: ["conc.memory-model", "conc.atomics", "conc.races"],
      },
      solution: `def races(trace):
    """Every pair of conflicting accesses that happens-before does not order."""
    clocks, unlocked, ended, stamps = {}, {}, {}, []
    for thread, action, name in trace:
        clock = clocks.setdefault(thread, {})
        if action == "lock":
            _join(clock, unlocked.get(name, {}))
        elif action == "join":
            _join(clock, ended.get(name, {}))
        clock[thread] = clock.get(thread, 0) + 1
        stamps.append(dict(clock))
        if action == "unlock":
            unlocked[name] = dict(clock)
        elif action == "start":
            clocks[name] = dict(clock)
        ended[thread] = dict(clock)
    pairs = []
    for j, (b_thread, b_action, b_name) in enumerate(trace):
        for i in range(j):
            a_thread, a_action, a_name = trace[i]
            accesses = {a_action, b_action} <= {"read", "write"}
            conflict = accesses and a_name == b_name and a_thread != b_thread and "write" in (a_action, b_action)
            ordered = stamps[i][a_thread] <= stamps[j].get(a_thread, 0)
            if conflict and not ordered:
                pairs.append((i, j))
    return sorted(pairs)


def _join(clock, other):
    for thread, time in other.items():
        clock[thread] = max(clock.get(thread, 0), time)


class Stack:
    """A lock-free stack: nodes are (value, below) pairs, and the head lives in one atomic cell."""

    def __init__(self, cell):
        self._head = cell

    def push(self, value):
        while True:
            head = self._head.load()
            if self._head.compare_and_swap(head, (value, head)):
                return

    def pop(self):
        while True:
            head = self._head.load()
            if head is None:
                raise IndexError("pop from an empty stack")
            if self._head.compare_and_swap(head, head[1]):
                return head[0]

    def items(self):
        found, node = [], self._head.load()
        while node is not None:
            found.append(node[0])
            node = node[1]
        return found
`,
    },
  ],
};
