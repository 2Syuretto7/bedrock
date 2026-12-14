import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** The questions written for Concurrency patterns, each served as written. */
export const questions = [
  // Producers and consumers.
  written({
    id: "pc-queue-class",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pc-queue",
    prompt:
      "Which class in the `queue` module is a first-in, first-out queue that several threads can put to and get from safely?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Queue", accept: ["queue.Queue"] },
    wrong: ["LifoQueue", "deque", "list"],
    explanation:
      "queue.Queue: its put and get do their own locking, and get waits while it is empty. LifoQueue is safe too, but gives the newest item first.",
    hints: ["First in, first out.", "The module's own name, capitalised."],
  }),
  written({
    id: "pc-backpressure",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "pc-queue",
    prompt:
      "A bounded queue makes a fast producer wait while it is full, so the producer runs at its consumers' pace. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "backpressure", accept: ["back pressure", "back-pressure"] },
    wrong: ["deadlock", "starvation", "load balancing"],
    explanation:
      "Backpressure: the full queue pushes back on the producer, which keeps memory bounded however fast the producer could go.",
    hints: ["Something pushes back.", "The queue presses on the producer."],
  }),
  written({
    id: "pc-sentinels",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pc-shutdown",
    prompt:
      "Four consumer threads each stop when they take `None` from the queue. Once its real items are in, how many `None`s must the producer put?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "3", "5"],
    explanation:
      "4: each consumer takes one item at a time, so each needs a sentinel of its own. With one, the first consumer to take it stops, and the other three wait for ever.",
    hints: ["How many consumers can one None stop?", "Each takes its own items."],
  }),
  written({
    id: "pc-shutdown-name",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pc-shutdown",
    prompt:
      "From Python 3.13, which `Queue` method makes `put` raise `ShutDown`, and `get` raise it once the queue is empty, so that every consumer stops?",
    question: { kind: "word" },
    key: { kind: "word", expected: "shutdown", accept: ["shutdown()", "queue.shutdown", "Queue.shutdown"] },
    wrong: ["close", "join", "task_done"],
    explanation:
      "shutdown: one call stops every consumer, once the items already in the queue are taken, with no sentinels to count.",
    hints: ["It shuts the queue down.", "The exception is named after it."],
  }),
  written({
    id: "pc-join",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "pc-shutdown",
    prompt:
      "Consumers call `task_done()` after handling each item. Which `Queue` method waits until every item put has been handled?",
    question: { kind: "word" },
    key: { kind: "word", expected: "join", accept: ["join()", "queue.join()"] },
    wrong: ["shutdown", "get", "wait"],
    explanation:
      "join: it waits until task_done has been called once for every item put, so the producer knows the work, not just the handing over, is finished.",
    hints: ["The same word threads use to wait for each other.", "It pairs with task_done."],
  }),
  written({
    id: "pc-relay-output",
    concept: "conc.producer-consumer",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "pc-queue",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import asyncio",
        "",
        "",
        "async def producer(queue):",
        '    for item in "abc":',
        "        await queue.put(item)",
        '        print("put", item)',
        "    await queue.put(None)",
        "",
        "",
        "async def consumer(queue):",
        "    while (item := await queue.get()) is not None:",
        '        print("got", item)',
        "",
        "",
        "async def main():",
        "    queue = asyncio.Queue(maxsize=1)",
        "    await asyncio.gather(producer(queue), consumer(queue))",
        "",
        "",
        "asyncio.run(main())",
      ]),
    },
    key: { kind: "output", expected: "put a\ngot a\nput b\ngot b\nput c\ngot c" },
    wrong: [
      "put a\nput b\nput c\ngot a\ngot b\ngot c",
      "put a\ngot a\nput b\ngot b\nput c\ngot c\ngot None",
      "got a\nput a\ngot b\nput b\ngot c\nput c",
    ],
    explanation:
      "The queue holds one item. The producer puts a, and waits to put b while the queue is full; the consumer takes a, prints it, and waits for more; so they alternate. None ends the consumer's loop without being printed.",
    hints: ["How many items fit in the queue?", "A put into a full queue waits."],
  }),
  written({
    id: "pc-unbounded",
    concept: "conc.producer-consumer",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pc-queue",
    prompt:
      "A producer makes 1000 items a second, each 1 MB, and puts them on an unbounded queue. Its consumers handle 800 items a second between them. How many MB does the queue hold after a minute?",
    question: { kind: "number" },
    key: { kind: "number", value: 12000 },
    explanation:
      "It grows by 1000 - 800 = 200 items a second, 200 MB, so after 60 seconds it holds 12,000 MB, 12 GB, and keeps growing. A maxsize would make the producer wait instead.",
    hints: ["How fast does the queue grow?", "Multiply by the time."],
  }),
  written({
    id: "pc-parsers",
    concept: "conc.producer-consumer",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pc-shutdown",
    prompt:
      "A pipeline downloads with 4 threads, each taking 0.5 seconds an item; parses with 1 thread, 0.2 seconds an item; and saves with 1 thread, 0.1 seconds an item. What is the fewest parser threads that stop parsing from being the slowest stage?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Downloading handles 4 / 0.5 = 8 items a second and saving 10. One parser handles 5, the slowest; two handle 10, faster than downloading, which becomes the slowest stage at 8.",
    hints: ["Work out each stage's items a second.", "Parsing must keep up with downloading."],
  }),
  written({
    id: "pc-workers",
    concept: "conc.producer-consumer",
    mode: "reasoning",
    difficulty: 1,
    slot: "pc-queue",
    prompt:
      "Write a coroutine `process_all(items, handle, workers)` that awaits `handle(item)`, a coroutine function, for every item, using exactly `workers` worker tasks that take items from one `asyncio.Queue`, so that never more than `workers` are handled at once. It returns the results in the order of the items.",
    question: {
      kind: "code",
      fileName: "workers.py",
      starterCode:
        "async def process_all(items, handle, workers):\n    return [await handle(item) for item in items]\n",
      tests: `import asyncio


def counting():
    state = {"now": 0, "most": 0}

    async def handle(item):
        state["now"] += 1
        state["most"] = max(state["most"], state["now"])
        await asyncio.sleep(0.01 * (item % 3 + 1))
        state["now"] -= 1
        return item * item

    return handle, state


def test_results_in_order():
    handle, _ = counting()
    expect_equal(asyncio.run(process_all([3, 1, 4, 1, 5, 9, 2], handle, 3)), [9, 1, 16, 1, 25, 81, 4])


def test_exactly_that_many_at_once():
    handle, state = counting()
    asyncio.run(process_all(list(range(10)), handle, 3))
    expect_equal(state["most"], 3)


def test_more_workers_than_items():
    handle, state = counting()
    expect_equal(asyncio.run(process_all([2, 3], handle, 8)), [4, 9])
    expect_equal(state["most"], 2)


def test_nothing_to_do():
    handle, _ = counting()
    expect_equal(asyncio.run(process_all([], handle, 4)), [])
`,
    },
    solution: `import asyncio


async def process_all(items, handle, workers):
    queue = asyncio.Queue()
    for position, item in enumerate(items):
        queue.put_nowait((position, item))
    results = [None] * len(items)

    async def worker():
        while not queue.empty():
            position, item = queue.get_nowait()
            results[position] = await handle(item)

    await asyncio.gather(*(worker() for _ in range(workers)))
    return results
`,
    hints: [
      "Put every item on the queue with its position first.",
      "Each worker takes items until the queue is empty; get_nowait never waits.",
      "Write each result into a list at its item's position.",
    ],
  }),

  // Thread pools and futures.
  written({
    id: "fu-what",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "fu-submit",
    prompt: "What does `ThreadPoolExecutor.submit` return at once, before the call it was given has run?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a Future", accept: ["Future", "a future", "future", "a Future object"] },
    wrong: ["the result", "a Thread", "None"],
    explanation:
      "A Future, a placeholder for the call's result. Its result() waits for the call and gives what it returned, or raises what it raised.",
    hints: ["The result is not ready yet.", "Something that will hold it in future."],
  }),
  written({
    id: "fu-result-raises",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "fu-submit",
    prompt:
      "A call submitted to a thread pool raises `KeyError`. What happens when the program calls `result()` on its future?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it raises KeyError",
      accept: ["KeyError", "raises KeyError", "KeyError is raised", "the KeyError is raised"],
    },
    wrong: ["it returns None", "it returns the KeyError", "it waits for ever"],
    explanation:
      "result() raises the same KeyError, in the thread that asks, so the error surfaces where the result is used. exception() would return it instead.",
    hints: ["The future keeps what the call ended with.", "result gives it back the way it happened."],
  }),
  written({
    id: "fu-map-order",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "fu-submit",
    prompt: "In which order does `pool.map(fetch, urls)` give its results?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the order of urls",
      accept: ["input order", "the input order", "the order given", "order of the urls", "the order of the inputs"],
    },
    wrong: ["the finishing order", "a random order", "sorted order"],
    explanation:
      "In the order of urls, whatever order the calls finish in, as map always does. as_completed gives futures in the order they finish.",
    hints: ["The same as the built-in map.", "Not as_completed."],
  }),
  written({
    id: "fu-which-pool",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "fu-pool",
    prompt:
      "Which executor should run a pure-Python computation over a large list in pieces, so that the pieces run on several cores at once?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ProcessPoolExecutor", accept: ["a ProcessPoolExecutor", "process pool"] },
    wrong: ["ThreadPoolExecutor", "asyncio.gather", "Semaphore"],
    explanation:
      "ProcessPoolExecutor: its workers are processes, each with its own GIL. A thread pool's workers share one GIL, so pure-Python computation in them takes turns.",
    hints: ["What stops threads computing at once?", "The same interface, with processes."],
  }),
  written({
    id: "fu-cancel",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "fu-pool",
    prompt: "Which method of a `Future` stops its call, provided the call has not started running yet?",
    question: { kind: "word" },
    key: { kind: "word", expected: "cancel", accept: ["cancel()", "future.cancel()"] },
    wrong: ["result", "done", "shutdown"],
    explanation:
      "cancel: it returns True and the call never runs, if it was still waiting in the pool's queue. A call already running cannot be stopped this way, and cancel returns False.",
    hints: ["The same word as for an asyncio task.", "It only works before the call starts."],
  }),
  written({
    id: "fu-output",
    concept: "conc.futures",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "fu-submit",
    prompt: "What does this program print? The editor cannot start threads, so read it.",
    question: {
      kind: "output",
      code: lines([
        "from concurrent.futures import ThreadPoolExecutor",
        "",
        "",
        "def square(x):",
        "    if x == 3:",
        '        raise ValueError("three")',
        "    return x * x",
        "",
        "",
        "with ThreadPoolExecutor(max_workers=2) as pool:",
        "    futures = [pool.submit(square, x) for x in range(1, 5)]",
        "for future in futures:",
        "    if future.exception():",
        '        print("failed:", future.exception())',
        "    else:",
        "        print(future.result())",
      ]),
    },
    key: { kind: "output", expected: "1\n4\nfailed: three\n16" },
    wrong: ["1\n4\n9\n16", "1\n4", "1\n4\nfailed: three"],
    explanation:
      "Every call has finished when the with block ends. The futures are read in the order submitted: the call on 3 raised, and its future holds the ValueError rather than stopping the others.",
    hints: ["Does one call's error stop the others?", "Read the futures in the order they were made."],
  }),
  written({
    id: "fu-lost-errors",
    concept: "conc.futures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 50,
    slot: "fu-submit",
    prompt:
      "A program submits 100 calls to a thread pool and waits for the pool to finish, but never calls `result()` or `exception()` on their futures. Three of the calls raise. How many tracebacks does the program print?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    explanation:
      "None: each exception is kept inside its future, waiting for result() to raise it, and nothing ever asks. The errors are lost without a word.",
    hints: ["Where does a call's exception go?", "Who would raise it?"],
  }),
  written({
    id: "fu-pool-size",
    concept: "conc.futures",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "fu-pool",
    prompt:
      "Each call a thread pool runs waits 0.4 seconds on the network, and the program needs 50 calls to finish every second. At least how many threads must the pool have?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    explanation:
      "Each thread finishes 1 / 0.4 = 2.5 calls a second, so 50 a second needs 50 / 2.5 = 20 threads: 50 x 0.4 calls in flight at once.",
    hints: ["How many calls a second can one thread finish?", "Then how many threads make 50?"],
  }),
  written({
    id: "fu-outcomes",
    concept: "conc.futures",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fu-submit",
    prompt:
      'Write `outcomes(futures)`: given a dict from names to finished `concurrent.futures.Future` objects, it returns a dict from each name to `("ok", result)` for a call that returned, or `("error", name of the exception\'s type)` for one that raised. It must never raise itself.',
    question: {
      kind: "code",
      fileName: "outcomes.py",
      starterCode:
        'def outcomes(futures):\n    return {name: ("ok", future.result()) for name, future in futures.items()}\n',
      tests: `from concurrent.futures import Future


def done(value=None, error=None):
    future = Future()
    if error is None:
        future.set_result(value)
    else:
        future.set_exception(error)
    return future


def test_results_and_errors():
    futures = {
        "home": done(200),
        "search": done(error=TimeoutError("slow")),
        "about": done(None),
        "login": done(error=KeyError("user")),
    }
    expect_equal(
        outcomes(futures),
        {
            "home": ("ok", 200),
            "search": ("error", "TimeoutError"),
            "about": ("ok", None),
            "login": ("error", "KeyError"),
        },
    )


def test_none():
    expect_equal(outcomes({}), {})
`,
    },
    solution: `def outcomes(futures):
    report = {}
    for name, future in futures.items():
        error = future.exception()
        if error is None:
            report[name] = ("ok", future.result())
        else:
            report[name] = ("error", type(error).__name__)
    return report
`,
    hints: [
      "future.exception() gives the exception a call raised, or None if it returned.",
      "type(error).__name__ is the name of its type.",
    ],
  }),
  written({
    id: "fu-inline",
    concept: "conc.futures",
    mode: "reasoning",
    difficulty: 1,
    slot: "fu-pool",
    prompt: [
      "Tests are easier with an executor that runs every call at once, in the calling thread. Write `InlineExecutor`: `submit(fn, *args, **kwargs)` runs the call and returns a `concurrent.futures.Future` already holding its result, or the exception it raised, which `submit` must not raise itself.",
      "`map(fn, *iterables)` gives an iterator of the results in order, and it works as a context manager, as `with InlineExecutor() as pool:`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "inline.py",
      starterCode:
        "class InlineExecutor:\n    def submit(self, fn, *args, **kwargs):\n        return fn(*args, **kwargs)\n\n    def map(self, fn, *iterables):\n        return map(fn, *iterables)\n",
      tests: `from concurrent.futures import Future


def test_submit_gives_a_finished_future():
    pool = InlineExecutor()
    future = pool.submit(pow, 2, 10)
    expect_equal(isinstance(future, Future), True)
    expect_equal(future.done(), True)
    expect_equal(future.result(), 1024)


def test_keyword_arguments():
    future = InlineExecutor().submit(sorted, [3, 1, 2], reverse=True)
    expect_equal(future.result(), [3, 2, 1])


def test_errors_are_kept_in_the_future():
    future = InlineExecutor().submit(int, "seven")
    expect_equal(type(future.exception()), ValueError)
    with expect_raises(ValueError):
        future.result()


def test_map_and_with():
    with InlineExecutor() as pool:
        expect_equal(list(pool.map(pow, [2, 3], [3, 2])), [8, 9])
`,
    },
    solution: `from concurrent.futures import Future


class InlineExecutor:
    def submit(self, fn, *args, **kwargs):
        future = Future()
        try:
            future.set_result(fn(*args, **kwargs))
        except Exception as error:
            future.set_exception(error)
        return future

    def map(self, fn, *iterables):
        return (self.submit(fn, *args).result() for args in zip(*iterables))

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False
`,
    hints: [
      "Future() makes an empty future; set_result and set_exception fill it.",
      "Catch the exception in submit and put it in the future.",
      "__enter__ returns the executor; __exit__ returns False so errors carry on.",
    ],
  }),

  // Semaphores.
  written({
    id: "sm-one",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "sm-limit",
    prompt: "A semaphore whose count starts at 1 behaves as which simpler object?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a lock", accept: ["lock", "a Lock", "a mutex", "mutex"] },
    wrong: ["an event", "a queue", "a future"],
    explanation: "A lock: one holder at a time, and the next waits until it releases. A semaphore of n lets n in.",
    hints: ["How many can hold it at once?", "One at a time."],
  }),
  written({
    id: "sm-bounded",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sm-limit",
    prompt: "Which `threading` class raises `ValueError` when it is released more times than it was acquired?",
    question: { kind: "word" },
    key: { kind: "word", expected: "BoundedSemaphore", accept: ["threading.BoundedSemaphore"] },
    wrong: ["Semaphore", "Lock", "Event"],
    explanation:
      "BoundedSemaphore: a plain Semaphore just gains a place with each extra release, letting the limit creep up unnoticed.",
    hints: ["It stays within its bound.", "A kind of semaphore."],
  }),
  written({
    id: "sm-async",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sm-limit",
    prompt: "Which asyncio class limits how many tasks can be inside an `async with` block on it at once?",
    question: { kind: "word" },
    key: { kind: "word", expected: "asyncio.Semaphore", accept: ["Semaphore", "asyncio.BoundedSemaphore"] },
    wrong: ["asyncio.Lock", "asyncio.Event", "asyncio.Queue"],
    explanation:
      "asyncio.Semaphore(n): the n + 1th task to enter waits until one leaves. asyncio.Lock lets only one in.",
    hints: ["Not one at a time, but n.", "The same name as in threading."],
  }),
  written({
    id: "sm-little-name",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "sm-little",
    prompt:
      "Which law says that the average number of requests in flight equals their throughput times the average time each takes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Little's law", accept: ["Little", "Littles law", "Little's"] },
    wrong: ["Amdahl's law", "Gustafson's law", "Moore's law"],
    explanation:
      "Little's law, L = λW. It holds for any system that items pass through, from requests in flight to people in a queue.",
    hints: ["Named after John Little.", "Not a law about speed-up."],
  }),
  written({
    id: "sm-little-quick",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "sm-little",
    prompt:
      "Requests to a model's API take 2 seconds each, and 50 must finish every second. By Little's law, how many must be in flight at once?",
    question: { kind: "number" },
    key: { kind: "number", value: 100 },
    wrong: ["25", "52", "48"],
    explanation: "In flight = throughput x time each = 50 x 2 = 100, so the semaphore needs 100 places.",
    hints: ["L = λW.", "Multiply the rate by the time."],
  }),
  written({
    id: "sm-acquire-output",
    concept: "conc.semaphores",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-limit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "places = threading.Semaphore(2)",
        "print(places.acquire(blocking=False))",
        "print(places.acquire(blocking=False))",
        "print(places.acquire(blocking=False))",
        "places.release()",
        "print(places.acquire(blocking=False))",
      ]),
    },
    key: { kind: "output", expected: "True\nTrue\nFalse\nTrue" },
    wrong: ["True\nFalse\nFalse\nTrue", "True\nTrue\nTrue\nTrue", "True\nTrue\nFalse\nFalse"],
    explanation:
      "The semaphore has two places: the first two acquires take them, the third finds none and, not allowed to wait, returns False. The release gives one back, which the last acquire takes.",
    hints: ["How many places does it start with?", "blocking=False returns False instead of waiting."],
  }),
  written({
    id: "sm-per-minute",
    concept: "conc.semaphores",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "sm-little",
    prompt:
      "A client sends requests behind a semaphore of 8, and each takes 0.5 seconds. At most how many requests can it finish in a minute?",
    question: { kind: "number" },
    key: { kind: "number", value: 960 },
    explanation:
      "By Little's law the throughput is at most in flight / time each = 8 / 0.5 = 16 a second, 960 a minute. More would need more places or faster requests.",
    hints: ["Throughput = in flight / time each.", "Then a minute's worth."],
  }),
  written({
    id: "sm-fetch-all",
    concept: "conc.semaphores",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sm-limit",
    prompt:
      "Write a coroutine `fetch_all(urls, fetch, limit)` that awaits `fetch(url)`, a coroutine function, for every url, all started at once but with never more than `limit` in flight, using an `asyncio.Semaphore`, and returns the results in the order of `urls`.",
    question: {
      kind: "code",
      fileName: "limited.py",
      starterCode:
        "import asyncio\n\n\nasync def fetch_all(urls, fetch, limit):\n    return await asyncio.gather(*(fetch(url) for url in urls))\n",
      tests: `import asyncio


def counting():
    state = {"now": 0, "most": 0}

    async def fetch(url):
        state["now"] += 1
        state["most"] = max(state["most"], state["now"])
        await asyncio.sleep(0.01 * (len(url) % 3 + 1))
        state["now"] -= 1
        return url.upper()

    return fetch, state


def test_results_in_order():
    fetch, _ = counting()
    urls = ["a", "bb", "ccc", "dd", "e"]
    expect_equal(asyncio.run(fetch_all(urls, fetch, 2)), ["A", "BB", "CCC", "DD", "E"])


def test_never_more_than_the_limit():
    fetch, state = counting()
    asyncio.run(fetch_all([f"u{i}" for i in range(12)], fetch, 3))
    expect_equal(state["most"], 3)


def test_a_limit_of_one_is_one_at_a_time():
    fetch, state = counting()
    asyncio.run(fetch_all(["x", "y", "z"], fetch, 1))
    expect_equal(state["most"], 1)
`,
    },
    solution: `import asyncio


async def fetch_all(urls, fetch, limit):
    places = asyncio.Semaphore(limit)

    async def one(url):
        async with places:
            return await fetch(url)

    return await asyncio.gather(*(one(url) for url in urls))
`,
    hints: [
      "Make one asyncio.Semaphore(limit) for the whole call.",
      "Wrap each fetch in a coroutine that holds a place while it awaits.",
      "gather keeps the order of urls.",
    ],
  }),
  written({
    id: "sm-places",
    concept: "conc.semaphores",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-little",
    prompt: [
      "A semaphore is a count guarded by a condition variable. Write a class `Places(n)` with a `threading.Condition` inside and a count of `n` free places.",
      "`acquire(timeout=None)` takes a place and returns `True`, waiting while none is free, or returns `False` if `timeout` seconds pass first; `release()` gives a place back and wakes one waiter, raising `ValueError` if that would make more than `n` free; and `free()` says how many places are free.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "places.py",
      starterCode:
        "class Places:\n    def __init__(self, n):\n        self.count = n\n\n    def acquire(self, timeout=None):\n        self.count -= 1\n        return True\n\n    def release(self):\n        self.count += 1\n\n    def free(self):\n        return self.count\n",
      tests: `import threading


def test_takes_places_until_none_are_left():
    places = Places(2)
    expect_equal(places.acquire(), True)
    expect_equal(places.acquire(), True)
    expect_equal(places.free(), 0)
    expect_equal(places.acquire(timeout=0.02), False)
    expect_equal(places.free(), 0)


def test_release_frees_a_place():
    places = Places(1)
    places.acquire()
    places.release()
    expect_equal(places.free(), 1)
    expect_equal(places.acquire(timeout=0.02), True)


def test_cannot_release_too_often():
    places = Places(2)
    places.acquire()
    places.release()
    with expect_raises(ValueError):
        places.release()
    expect_equal(places.free(), 2)


def test_uses_a_condition():
    places = Places(3)
    kinds = [type(v) for v in vars(places).values()]
    expect_equal(threading.Condition in kinds, True, "Places keeps no threading.Condition")
`,
    },
    solution: `import threading


class Places:
    def __init__(self, n):
        self.limit = n
        self.left = n
        self.changed = threading.Condition()

    def acquire(self, timeout=None):
        with self.changed:
            if not self.changed.wait_for(lambda: self.left > 0, timeout):
                return False
            self.left -= 1
            return True

    def release(self):
        with self.changed:
            if self.left >= self.limit:
                raise ValueError("released more often than acquired")
            self.left += 1
            self.changed.notify()

    def free(self):
        with self.changed:
            return self.left
`,
    hints: [
      "wait_for(predicate, timeout) waits until the predicate holds, and returns False if the time ran out first.",
      "Every read and change of the count happens holding the condition.",
      "notify wakes one waiter, which is all one free place can serve.",
    ],
  }),
];
