import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Async and await, each served as written. */
export const questions = [
  // The event loop.
  written({
    id: "ev-call-output",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ev-coroutines",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def greet():",
        '    print("in greet")',
        "    return 1",
        "",
        "",
        "async def main():",
        "    c = greet()",
        '    print("made")',
        "    print(await c)",
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "made\nin greet\n1" },
    wrong: ["in greet\nmade\n1", "made\n1", "in greet\n1\nmade"],
    explanation:
      "Calling greet() runs none of its body; it only makes a coroutine. The body runs when main awaits it, after main has printed made.",
    hints: ["What does calling an async def function do?", "When does the body run?"],
  }),
  written({
    id: "ev-type",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ev-coroutines",
    prompt: "What kind of object does calling an `async def` function give, before any of its body has run?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a coroutine", accept: ["coroutine", "a coroutine object", "coroutine object"] },
    wrong: ["a generator", "a task", "a thread"],
    explanation:
      "A coroutine object, which runs only when something awaits it or makes it a task. Unawaited, it never runs, and Python warns about it.",
    hints: ["Not yet a task.", "The name of what async def defines."],
  }),
  written({
    id: "ev-switch",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ev-coroutines",
    prompt:
      "In an asyncio program, at which points can the event loop pause one task and run another, where threads could be switched anywhere?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "at an await",
      accept: ["await", "only at an await", "at await", "at each await", "awaits"],
    },
    wrong: ["at any instruction", "every 5 ms", "at every print"],
    explanation:
      "Only at an await: the loop has one thread, and a task gives it back only where it awaits. Code between two awaits runs without interruption.",
    hints: ["Where does a coroutine say it will wait?", "One thread, switched by the code itself."],
  }),
  written({
    id: "ev-interleave",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ev-coroutines",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def worker(name):",
        "    for i in range(2):",
        "        print(name, i)",
        "        await asyncio.sleep(0)",
        "",
        "",
        "async def main():",
        '    await asyncio.gather(worker("a"), worker("b"))',
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "a 0\nb 0\na 1\nb 1" },
    wrong: ["a 0\na 1\nb 0\nb 1", "b 0\na 0\nb 1\na 1", "a 0\nb 0"],
    explanation:
      "Each await asyncio.sleep(0) hands the loop back, so the two workers take turns: a prints, waits, b prints, waits, and so on. Awaited one after another, a would print both lines first.",
    hints: ["What does await asyncio.sleep(0) let the loop do?", "The two tasks take turns."],
  }),
  written({
    id: "ev-not-blocking",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ev-blocking",
    prompt:
      "Inside a coroutine, what should replace `time.sleep(1)` so that other tasks run while this one waits a second?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "await asyncio.sleep(1)",
      accept: ["asyncio.sleep(1)", "await asyncio.sleep", "asyncio.sleep"],
    },
    wrong: ["await time.sleep(1)", "asyncio.wait(1)", "time.sleep(0)"],
    explanation:
      "await asyncio.sleep(1) pauses this task and lets the loop run others. time.sleep holds the thread, and with it every task, for the whole second.",
    hints: ["The wait must hand control back.", "asyncio has its own sleep."],
  }),
  written({
    id: "ev-to-thread",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ev-blocking",
    prompt:
      "Which asyncio function runs a blocking function in a separate thread, so a coroutine can await its result without stopping the loop?",
    question: { kind: "word" },
    key: { kind: "word", expected: "asyncio.to_thread", accept: ["to_thread", "asyncio.to_thread()"] },
    wrong: ["asyncio.run", "asyncio.create_task", "asyncio.gather"],
    explanation:
      "asyncio.to_thread(f, x) runs f(x) in a thread and gives an awaitable of its result. It suits calls that wait, which release the GIL; heavy Python work belongs in a process pool.",
    hints: ["It sends the call to a thread.", "to_..."],
  }),
  written({
    id: "ev-threads",
    concept: "conc.event-loop",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ev-blocking",
    prompt:
      "An asyncio program gathers 10,000 downloads, each a coroutine that awaits the network. How many threads run them?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["10000", "100", "8"],
    explanation:
      "One: the event loop's. Each download is a task, a few kilobytes, waiting on the loop; the operating system tells the loop when data arrives.",
    hints: ["Where does an event loop run?", "Tasks are not threads."],
  }),
  written({
    id: "ev-race",
    concept: "conc.event-loop",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ev-coroutines",
    prompt: "What is `counter` once this program has run?",
    question: {
      kind: "number",
      code: lines([
        "import asyncio",
        "",
        "counter = 0",
        "",
        "",
        "async def bump():",
        "    global counter",
        "    n = counter",
        "    await asyncio.sleep(0)",
        "    counter = n + 1",
        "",
        "",
        "async def main():",
        "    await asyncio.gather(*(bump() for _ in range(10)))",
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "number", value: 1 },
    run: { value: "counter" },
    explanation:
      "Each task reads counter, 0, and awaits, so all ten read 0 before any writes. Then each writes 0 + 1. Nine additions are lost, on one thread, because of the await between the read and the write.",
    hints: ["What does each task do before its first await?", "What value does each read?"],
  }),
  written({
    id: "ev-scheduler",
    concept: "conc.event-loop",
    mode: "reasoning",
    difficulty: 1,
    slot: "ev-coroutines",
    prompt:
      "At heart, an event loop resumes paused tasks in turn. Write `run(tasks)`, a round-robin scheduler for tasks written as generators, where each `yield` hands control back. Given a dict from names to generators, it resumes them one step at a time, in turn, in the dict's order, until every one has finished, and returns the names in the order they finished.",
    question: {
      kind: "code",
      fileName: "scheduler.py",
      starterCode:
        "def run(tasks):\n    finished = []\n    for name, task in tasks.items():\n        for _ in task:\n            pass\n        finished.append(name)\n    return finished\n",
      tests: `def steps(n, log, name):
    for i in range(n):
        log.append(f"{name} {i}")
        yield


def test_takes_turns():
    log = []
    order = run({"a": steps(2, log, "a"), "b": steps(3, log, "b")})
    expect_equal(log, ["a 0", "b 0", "a 1", "b 1", "b 2"])
    expect_equal(order, ["a", "b"])


def test_finish_order():
    log = []
    order = run({"x": steps(3, log, "x"), "y": steps(1, log, "y"), "z": steps(0, log, "z")})
    expect_equal(log, ["x 0", "y 0", "x 1", "x 2"])
    expect_equal(order, ["z", "y", "x"])


def test_nothing_to_run():
    expect_equal(run({}), [])
`,
    },
    solution: `from collections import deque


def run(tasks):
    ready = deque(tasks.items())
    finished = []
    while ready:
        name, task = ready.popleft()
        try:
            next(task)
        except StopIteration:
            finished.append(name)
        else:
            ready.append((name, task))
    return finished
`,
    hints: [
      "Keep the tasks that are still running in a queue.",
      "next(task) runs it to its next yield, and raises StopIteration when it has finished.",
      "A task that yielded goes to the back of the queue.",
    ],
  }),
  written({
    id: "ev-unblock",
    concept: "conc.event-loop",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ev-blocking",
    prompt:
      "This checker visits hosts one after another, and its `time.sleep` would block an event loop besides. Rewrite `check(host, delay, log)` as a coroutine that appends `start <host>` to `log`, waits `delay` seconds without blocking the loop, and appends `done <host>`; and `check_all(delays, log)` as a coroutine that checks every host in the dict `delays`, from host to delay, at the same time, returning once every check is done.",
    question: {
      kind: "code",
      fileName: "checker.py",
      starterCode:
        'import time\n\n\ndef check(host, delay, log):\n    log.append(f"start {host}")\n    time.sleep(delay)\n    log.append(f"done {host}")\n\n\ndef check_all(delays, log):\n    for host, delay in delays.items():\n        check(host, delay, log)\n',
      tests: `import asyncio
import inspect
import time


def test_they_are_coroutines():
    expect_equal(inspect.iscoroutinefunction(check), True)
    expect_equal(inspect.iscoroutinefunction(check_all), True)


def test_the_waits_overlap():
    log = []
    asyncio.run(check_all({"a": 0.03, "b": 0.01, "c": 0.02}, log))
    expect_equal(log, ["start a", "start b", "start c", "done b", "done c", "done a"])


def test_one_host():
    log = []
    asyncio.run(check_all({"solo": 0.01}, log))
    expect_equal(log, ["start solo", "done solo"])


def test_never_blocks_the_loop():
    real = time.sleep

    def refuse(seconds):
        raise AssertionError("time.sleep blocks the event loop")

    time.sleep = refuse
    try:
        asyncio.run(check_all({"a": 0.01}, []))
    finally:
        time.sleep = real
`,
    },
    solution: `import asyncio


async def check(host, delay, log):
    log.append(f"start {host}")
    await asyncio.sleep(delay)
    log.append(f"done {host}")


async def check_all(delays, log):
    await asyncio.gather(*(check(host, delay, log) for host, delay in delays.items()))
`,
    hints: [
      "async def makes each a coroutine function.",
      "asyncio.sleep waits without holding the thread, once awaited.",
      "gather runs all the checks at once; unpack them into it with *.",
    ],
  }),

  // Tasks.
  written({
    id: "tk-create-output",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "tk-tasks",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def say(text):",
        "    print(text)",
        "",
        "",
        "async def main():",
        '    task = asyncio.create_task(say("task"))',
        '    print("main")',
        "    await asyncio.sleep(0)",
        '    print("after")',
        "    await task",
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "main\ntask\nafter" },
    wrong: ["task\nmain\nafter", "main\nafter\ntask", "main\ntask"],
    explanation:
      "create_task schedules say to run, but the loop runs it only when main awaits. main prints first, then its await lets the task print, then main carries on.",
    hints: ["Does create_task run the coroutine at once?", "When does main first give the loop back?"],
  }),
  written({
    id: "tk-gather-order",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "tk-gather",
    prompt:
      "`slow()` returns 1 after 2 seconds and `fast()` returns 2 after 1 second. What list does `await asyncio.gather(slow(), fast())` give?",
    question: { kind: "word" },
    key: { kind: "word", expected: "[1, 2]", accept: ["1, 2", "[1,2]"] },
    wrong: ["[2, 1]", "[2]", "[1]"],
    explanation:
      "[1, 2]: gather gives the results in the order it was given the coroutines, whichever finished first. as_completed would give 2 first.",
    hints: ["Does gather follow the arguments or the finishing times?", "slow was given first."],
  }),
  written({
    id: "tk-return-exceptions",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "tk-gather",
    prompt:
      "With `return_exceptions=True`, what takes a failed coroutine's place in the list `asyncio.gather` returns?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "its exception",
      accept: ["the exception", "the exception object", "the exception it raised", "the error"],
    },
    wrong: ["None", "False", "a CancelledError"],
    explanation:
      "The exception it raised, as an object, in its place in the list, so the caller sees every result and every failure. Without the flag, gather raises the first exception instead.",
    hints: ["Nothing is raised, so where does the failure go?", "The list holds what each coroutine ended with."],
  }),
  written({
    id: "tk-group-error",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "tk-gather",
    prompt:
      "When a task in an `asyncio.TaskGroup` raises, the group cancels the others. What type of exception does its `async with` block then raise?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ExceptionGroup", accept: ["an ExceptionGroup", "BaseExceptionGroup"] },
    wrong: ["CancelledError", "RuntimeError", "TimeoutError"],
    explanation:
      "An ExceptionGroup, holding every task's failure, since more than one can fail at once. except* ValueError catches the ValueErrors inside it.",
    hints: ["Several tasks could fail together.", "A group of exceptions."],
  }),
  written({
    id: "tk-reference",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "tk-tasks",
    prompt:
      "The event loop keeps only a weak reference to a task. What can happen to a task made with `create_task` that nothing else refers to, before it finishes?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it is garbage collected",
      accept: ["garbage collected", "it can be garbage collected", "it may be garbage collected", "it disappears"],
    },
    wrong: ["it runs twice", "it blocks the loop", "it raises TimeoutError"],
    explanation:
      "It can be garbage collected part-way through and simply vanish. Keep tasks in a variable, a set, or a TaskGroup until they finish.",
    hints: ["What happens to objects nothing refers to?", "A weak reference does not keep an object alive."],
  }),
  written({
    id: "tk-as-completed",
    concept: "conc.tasks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "tk-gather",
    prompt: "Which asyncio function gives awaitables' results in the order they finish, rather than the order given?",
    question: { kind: "word" },
    key: { kind: "word", expected: "as_completed", accept: ["asyncio.as_completed", "asyncio.as_completed()"] },
    wrong: ["gather", "wait_for", "TaskGroup"],
    explanation:
      "asyncio.as_completed: iterate over it and await each item to get the next result to finish. gather keeps the order given.",
    hints: ["Results as they are completed.", "as_..."],
  }),
  written({
    id: "tk-saving",
    concept: "conc.tasks",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "tk-tasks",
    prompt:
      "A program fetches 100 pages, each taking 0.2 seconds of waiting on the network. How many seconds does gathering them save over awaiting them one after another in a loop?",
    question: { kind: "number" },
    key: { kind: "number", value: 19.8 },
    explanation:
      "One after another, the waits add up: 100 x 0.2 = 20 seconds. Gathered, they wait at once and take 0.2 seconds: 19.8 seconds saved.",
    hints: ["How long does each way take?", "Gathered waits overlap."],
  }),
  written({
    id: "tk-gather-dict",
    concept: "conc.tasks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "tk-gather",
    prompt:
      "Write a coroutine `gather_dict(jobs)`: given a dict from names to coroutines, it runs them all at once and returns a dict from each name to its coroutine's result. If any of them raises, `gather_dict` raises that same exception.",
    question: {
      kind: "code",
      fileName: "gather_dict.py",
      starterCode:
        "async def gather_dict(jobs):\n    results = {}\n    for name, job in jobs.items():\n        results[name] = await job\n    return results\n",
      tests: `import asyncio


async def job(value, delay, log):
    log.append(f"start {value}")
    await asyncio.sleep(delay)
    log.append(f"end {value}")
    return value * 10


def test_results_by_name():
    out = asyncio.run(gather_dict({"x": job(1, 0.02, []), "y": job(2, 0.01, [])}))
    expect_equal(out, {"x": 10, "y": 20})


def test_runs_them_at_once():
    log = []
    asyncio.run(gather_dict({"x": job(1, 0.02, log), "y": job(2, 0.01, log)}))
    expect_equal(log, ["start 1", "start 2", "end 2", "end 1"])


def test_raises_the_failure():
    async def fail():
        await asyncio.sleep(0.01)
        raise KeyError("missing")

    with expect_raises(KeyError):
        asyncio.run(gather_dict({"ok": job(1, 0.001, []), "bad": fail()}))


def test_nothing_to_do():
    expect_equal(asyncio.run(gather_dict({})), {})
`,
    },
    solution: `import asyncio


async def gather_dict(jobs):
    results = await asyncio.gather(*jobs.values())
    return dict(zip(jobs, results))
`,
    hints: [
      "gather runs them at once and keeps their order.",
      "A dict's keys and values come out in the same order.",
      "zip the names with the results.",
    ],
  }),
  written({
    id: "tk-by-finish",
    concept: "conc.tasks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "tk-tasks",
    prompt:
      "Write a coroutine `by_finish(coros)` that runs a list of coroutines at once and returns their results in the order they finish.",
    question: {
      kind: "code",
      fileName: "by_finish.py",
      starterCode: "async def by_finish(coros):\n    return [await c for c in coros]\n",
      tests: `import asyncio


async def after(seconds, value):
    await asyncio.sleep(seconds)
    return value


def test_in_finishing_order():
    coros = [after(0.03, "slow"), after(0.01, "fast"), after(0.02, "middle")]
    expect_equal(asyncio.run(by_finish(coros)), ["fast", "middle", "slow"])


def test_one_and_none():
    expect_equal(asyncio.run(by_finish([after(0.01, 1)])), [1])
    expect_equal(asyncio.run(by_finish([])), [])
`,
    },
    solution: `import asyncio


async def by_finish(coros):
    results = []
    for earliest in asyncio.as_completed(coros):
        results.append(await earliest)
    return results
`,
    hints: [
      "asyncio.as_completed starts them all and gives awaitables in finishing order.",
      "Await each one it gives you.",
    ],
  }),

  // Cancellation.
  written({
    id: "cn-error-name",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "cn-cancel",
    prompt: "What exception does asyncio raise inside a task, at the await where it waits, when the task is cancelled?",
    question: { kind: "word" },
    key: { kind: "word", expected: "CancelledError", accept: ["asyncio.CancelledError"] },
    wrong: ["TimeoutError", "KeyboardInterrupt", "InterruptedError"],
    explanation:
      "asyncio.CancelledError. The task can catch it to tidy up, and must then let it carry on, or it is not cancelled.",
    hints: ["The task was cancelled.", "...Error."],
  }),
  written({
    id: "cn-base",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cn-cancel",
    prompt:
      'A coroutine wraps its work in `try` with `except Exception: log.append("failed")`. Does that `except` catch `asyncio.CancelledError`? Answer yes or no.',
    question: { kind: "word" },
    key: { kind: "word", expected: "no", accept: ["no, it does not", "it does not"] },
    wrong: ["yes", "only in a TaskGroup", "only with a timeout"],
    explanation:
      "No: CancelledError derives from BaseException, not Exception, so code that handles ordinary errors lets a cancellation through, as it should.",
    hints: ["What does CancelledError derive from?", "Not every exception is an Exception."],
  }),
  written({
    id: "cn-cancel-output",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cn-cancel",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def worker():",
        "    try:",
        "        await asyncio.sleep(10)",
        "    except asyncio.CancelledError:",
        '        print("tidying up")',
        "        raise",
        "",
        "",
        "async def main():",
        "    task = asyncio.create_task(worker())",
        "    await asyncio.sleep(0)",
        "    task.cancel()",
        "    try:",
        "        await task",
        "    except asyncio.CancelledError:",
        '        print("cancelled")',
        "    print(task.cancelled())",
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "tidying up\ncancelled\nTrue" },
    wrong: ["cancelled\nTrue", "tidying up\nTrue", "tidying up\ncancelled\nFalse"],
    explanation:
      "The worker starts and waits in its sleep. cancel raises CancelledError there, so it prints tidying up and re-raises; awaiting the task raises it in main, which prints cancelled; and the task reports that it was cancelled.",
    hints: ["Where is CancelledError raised?", "The worker re-raises it."],
  }),
  written({
    id: "cn-reraise",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cn-cancel",
    prompt:
      "A task catches `asyncio.CancelledError` to close its connection. What must it do at the end of that `except` block?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "raise it again",
      accept: ["re-raise it", "raise", "re-raise", "reraise it", "raise it"],
    },
    wrong: ["return None", "call cancel()", "pass"],
    explanation:
      "Raise it again, with a bare raise, so the cancellation carries on to whoever cancelled or awaits the task. Swallowed, the task carries on as if never cancelled, and timeouts built on it stop working.",
    hints: ["The caller is waiting to hear the task stopped.", "Let the exception carry on."],
  }),
  written({
    id: "cn-timeout-name",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cn-timeout",
    prompt:
      "Which asyncio context manager, used with `async with`, cancels the work inside its block if it runs past a given number of seconds?",
    question: { kind: "word" },
    key: { kind: "word", expected: "asyncio.timeout", accept: ["timeout", "asyncio.timeout()"] },
    wrong: ["asyncio.shield", "asyncio.sleep", "asyncio.Lock"],
    explanation:
      "asyncio.timeout(seconds): when time runs out it cancels the work inside, and the block raises TimeoutError. asyncio.wait_for does the same for a single awaitable.",
    hints: ["It sets a time limit.", "Its name is what it gives."],
  }),
  written({
    id: "cn-timeout-output",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cn-timeout",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def main():",
        "    try:",
        "        async with asyncio.timeout(0.01):",
        "            await asyncio.sleep(1)",
        '            print("slept")',
        "    except TimeoutError:",
        '        print("timed out")',
        '    print("after")',
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "timed out\nafter" },
    wrong: ["slept\nafter", "timed out", "slept\ntimed out\nafter"],
    explanation:
      "The sleep is cancelled after a hundredth of a second, so slept is never printed; the block raises TimeoutError, which prints timed out, and the program carries on.",
    hints: ["Which finishes first, the sleep or the timeout?", "What does the block raise?"],
  }),
  written({
    id: "cn-no-await",
    concept: "conc.cancellation",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 35,
    slot: "cn-cancel",
    prompt:
      "A task runs a long loop of arithmetic with no await in it. Another task calls `cancel()` on it. When is `CancelledError` raised in it?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "at its next await",
      accept: ["when it next awaits", "at the next await", "its next await", "next await"],
    },
    wrong: ["at once", "after 5 ms", "at the next line"],
    explanation:
      "At its next await. Only one task runs at a time, so the one that called cancel cannot even run until the loop task gives the thread back, and the error is raised where the task awaits.",
    hints: ["Where does a task give control back?", "Cancellation is raised at that point."],
  }),
  written({
    id: "cn-timeout-gather",
    concept: "conc.cancellation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cn-timeout",
    prompt:
      "Inside `async with asyncio.timeout(3):`, a program gathers three coroutines that would take 1, 2 and 5 seconds, each appending to a log when it finishes. How many entries does the log hold when `TimeoutError` is raised?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "After 3 seconds the 1- and 2-second coroutines have finished and logged; the timeout cancels the 5-second one, which never logs, and the block raises TimeoutError.",
    hints: ["Which finish within 3 seconds?", "The rest are cancelled."],
  }),
  written({
    id: "cn-deadline",
    concept: "conc.cancellation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cn-timeout",
    prompt:
      "Write a coroutine `with_deadline(coro, seconds, default)`: it returns what `coro` returns if that finishes within `seconds`, and otherwise cancels it and returns `default`. Any other exception `coro` raises passes through.",
    question: {
      kind: "code",
      fileName: "deadline.py",
      starterCode: "async def with_deadline(coro, seconds, default):\n    return await coro\n",
      tests: `import asyncio


async def answer(value, delay, log):
    try:
        await asyncio.sleep(delay)
    except asyncio.CancelledError:
        log.append("cancelled")
        raise
    log.append("finished")
    return value


def test_in_time():
    log = []
    expect_equal(asyncio.run(with_deadline(answer(7, 0.01, log), 1, None)), 7)
    expect_equal(log, ["finished"])


def test_too_late_is_cancelled():
    log = []
    expect_equal(asyncio.run(with_deadline(answer(7, 0.3, log), 0.02, "late")), "late")
    expect_equal(log, ["cancelled"])


def test_errors_pass_through():
    async def broken():
        await asyncio.sleep(0)
        raise ValueError("bad reply")

    with expect_raises(ValueError):
        asyncio.run(with_deadline(broken(), 1, None))
`,
    },
    solution: `import asyncio


async def with_deadline(coro, seconds, default):
    try:
        async with asyncio.timeout(seconds):
            return await coro
    except TimeoutError:
        return default
`,
    hints: [
      "asyncio.timeout cancels the work inside its block when time runs out.",
      "The block then raises TimeoutError, which you can catch.",
    ],
  }),
  written({
    id: "cn-retry",
    concept: "conc.cancellation",
    mode: "reasoning",
    difficulty: 1,
    slot: "cn-cancel",
    prompt:
      "Write a coroutine `retry(make, attempts, seconds)`. It calls `make()` for a fresh coroutine and awaits it with a timeout of `seconds`; if that times out, it tries again with another fresh one, up to `attempts` tries in all. It returns the first result, and raises `TimeoutError` if every try timed out. Any other exception passes straight through, with no more tries.",
    question: {
      kind: "code",
      fileName: "retry.py",
      starterCode: "async def retry(make, attempts, seconds):\n    return await make()\n",
      tests: `import asyncio


def tries_taking(*delays):
    calls = []

    def make():
        delay = delays[len(calls)]
        calls.append(delay)

        async def attempt():
            await asyncio.sleep(delay)
            return delay

        return attempt()

    return make, calls


def test_first_try():
    make, calls = tries_taking(0.001)
    expect_equal(asyncio.run(retry(make, 3, 0.05)), 0.001)
    expect_equal(calls, [0.001])


def test_tries_again_after_a_timeout():
    make, calls = tries_taking(0.2, 0.2, 0.001)
    expect_equal(asyncio.run(retry(make, 3, 0.02)), 0.001)
    expect_equal(len(calls), 3)


def test_gives_up():
    make, calls = tries_taking(0.2, 0.2, 0.001)
    with expect_raises(TimeoutError):
        asyncio.run(retry(make, 2, 0.02))
    expect_equal(len(calls), 2)


def test_other_errors_are_not_retried():
    calls = []

    def make():
        calls.append(1)

        async def attempt():
            raise ConnectionError("refused")

        return attempt()

    with expect_raises(ConnectionError):
        asyncio.run(retry(make, 3, 1))
    expect_equal(len(calls), 1)
`,
    },
    solution: `import asyncio


async def retry(make, attempts, seconds):
    for _ in range(attempts):
        try:
            return await asyncio.wait_for(make(), seconds)
        except TimeoutError:
            continue
    raise TimeoutError(f"no reply in {attempts} tries")
`,
    hints: [
      "asyncio.wait_for(make(), seconds) raises TimeoutError when the time runs out.",
      "Catch only TimeoutError, inside a loop over the attempts.",
      "After the loop, every try has timed out.",
    ],
  }),
];
