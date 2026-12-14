import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

/** A lock for tests that records what is done with it, and fails at once where a real Lock would wait for ever. */
const RECORDING_LOCK = `LOG = []


class RecordingLock:
    def __init__(self, name="lock"):
        self.name = name
        self.held = False

    def acquire(self, blocking=True, timeout=-1):
        if self.held:
            raise RuntimeError(f"{self.name} taken while already held: a real Lock would wait for ever")
        self.held = True
        LOG.append(f"take {self.name}")
        return True

    def release(self):
        if not self.held:
            raise RuntimeError(f"{self.name} released while not held")
        self.held = False
        LOG.append(f"let go {self.name}")

    def locked(self):
        return self.held

    def __enter__(self):
        return self.acquire()

    def __exit__(self, *exc):
        self.release()
        return False
`;

/** A dict that fails a test whenever it is read or changed without its lock held. */
const GUARDED = `class Guarded(dict):
    def __init__(self, lock, *args):
        super().__init__(*args)
        self.lock = lock

    def _check(self):
        if not self.lock.held:
            raise AssertionError("the balances were touched without holding the lock")

    def __getitem__(self, key):
        self._check()
        return super().__getitem__(key)

    def __setitem__(self, key, value):
        self._check()
        super().__setitem__(key, value)

    def __contains__(self, key):
        self._check()
        return super().__contains__(key)

    def get(self, key, default=None):
        self._check()
        return super().get(key, default)

    def values(self):
        self._check()
        return super().values()

    def items(self):
        self._check()
        return super().items()

    def __iter__(self):
        self._check()
        return super().__iter__()
`;

/** The questions written for Locks, each served as written. */
export const questions = [
  // Locks.
  written({
    id: "lk-with",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lk-critical",
    prompt:
      "Which statement takes a lock for a block of code and releases it when the block ends, even if the block raises an exception?",
    question: { kind: "word" },
    key: { kind: "word", expected: "with", accept: ["with lock:", "with lock", "a with statement", "with statement"] },
    wrong: ["lock.acquire()", "try lock:", "async with"],
    explanation:
      "with lock: calls acquire on entry and release on exit, however the block ends. A bare acquire leaves the lock held for ever if the code before its release raises.",
    hints: ["A lock is a context manager.", "The same statement opens files safely."],
  }),
  written({
    id: "lk-critical-name",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "lk-critical",
    prompt: "Code that reads and changes shared state, and so must never run in two threads at once, is called what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a critical section", accept: ["critical section", "critical region"] },
    wrong: ["a hot path", "a race condition", "a daemon"],
    explanation:
      "A critical section. Run under a lock, it happens as one step to every other thread that uses the same lock.",
    hints: ["It is critical that it is not interleaved.", "A section of code."],
  }),
  written({
    id: "lk-everyone",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "lk-guard",
    prompt:
      "A class takes `self._lock` in every method that changes `self.items`, but `summary()` reads `self.items` without it. Is `summary()` safe to call while other threads change the items? Answer yes or no.",
    question: { kind: "word" },
    key: { kind: "word", expected: "no", accept: ["no, it is not", "not safe", "it is not"] },
    wrong: ["yes", "only with the GIL", "only on one core"],
    explanation:
      "No. A lock guards data only if every access takes it; summary can read the items half-way through a change another thread is making under the lock.",
    hints: ["Does the lock stop summary from running?", "A lock is an agreement every access must keep."],
  }),
  written({
    id: "lk-rlock",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "lk-guard",
    prompt: "Which `threading` class is a lock that the thread holding it may take again without waiting?",
    question: { kind: "word" },
    key: { kind: "word", expected: "RLock", accept: ["threading.RLock", "re-entrant lock", "reentrant lock"] },
    wrong: ["Lock", "Semaphore", "Event"],
    explanation:
      "RLock, a re-entrant lock, remembers which thread holds it and how many times, and is free once released as often as taken. A plain Lock taken twice by one thread waits for itself for ever.",
    hints: ["R for re-entrant.", "A plain Lock cannot."],
  }),
  written({
    id: "lk-slow-inside",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "lk-guard",
    prompt:
      "Ten threads each run a critical section that makes a 2-second network call while holding the lock. Started together, at least how many seconds do they take?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["2", "0.2", "10"],
    explanation:
      "20: only one thread at a time can be inside, so the ten network calls happen one after another. Made outside the lock, with only the update inside, they would overlap.",
    hints: ["How many threads can hold the lock at once?", "So the calls cannot overlap."],
  }),
  written({
    id: "lk-rlock-output",
    concept: "conc.locks",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "lk-guard",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "again = threading.RLock()",
        "print(again.acquire(blocking=False))",
        "print(again.acquire(blocking=False))",
        "plain = threading.Lock()",
        "print(plain.acquire(blocking=False))",
        "print(plain.acquire(blocking=False))",
      ]),
    },
    key: { kind: "output", expected: "True\nTrue\nTrue\nFalse" },
    wrong: ["True\nFalse\nTrue\nFalse", "True\nTrue\nTrue\nTrue", "True\nFalse\nTrue\nTrue"],
    explanation:
      "The RLock is held by this thread after the first acquire, so the second succeeds too. The plain Lock is taken by the first acquire, and the second, not allowed to wait, returns False.",
    hints: ["Which kind of lock can the same thread take twice?", "blocking=False returns False instead of waiting."],
  }),
  written({
    id: "lk-total-output",
    concept: "conc.locks",
    mode: "reasoning",
    difficulty: 0,
    seconds: 60,
    slot: "lk-critical",
    prompt: "What does this program print? The editor cannot start threads, so read it.",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "total = 0",
        "lock = threading.Lock()",
        "",
        "",
        "def add(step, times):",
        "    global total",
        "    for _ in range(times):",
        "        with lock:",
        "            total += step",
        "",
        "",
        "threads = [threading.Thread(target=add, args=(s, 2500)) for s in (1, 2, 3)]",
        "for t in threads:",
        "    t.start()",
        "for t in threads:",
        "    t.join()",
        "print(total)",
      ]),
    },
    key: { kind: "output", expected: "15000" },
    explanation:
      "Every addition happens under the lock, so none is lost: 2500 x 1 + 2500 x 2 + 2500 x 3 = 15000, every run.",
    hints: ["Can an addition be lost under the lock?", "Add up what each thread adds."],
  }),
  written({
    id: "lk-accounts",
    concept: "conc.locks",
    mode: "reasoning",
    difficulty: 1,
    slot: "lk-guard",
    prompt: [
      "Write a class `Accounts(balances, lock=None)` that keeps the very dict it is given, from account name to amount, and a lock: `threading.Lock()` when none is given.",
      "`transfer(source, target, amount)` moves `amount` from one account to the other, raising `ValueError` and changing nothing when the source holds less than `amount`. `total()` gives the sum of every balance. Both must hold the lock for every read and write of the balances, so no thread ever sees money in flight. The tests pass in a dict that fails if it is touched without the lock held.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "accounts.py",
      starterCode:
        "import threading\n\n\nclass Accounts:\n    def __init__(self, balances, lock=None):\n        self.balances = balances\n        self.lock = lock or threading.Lock()\n\n    def transfer(self, source, target, amount):\n        self.balances[source] -= amount\n        self.balances[target] += amount\n\n    def total(self):\n        return sum(self.balances.values())\n",
      tests: `${RECORDING_LOCK}
${GUARDED}

def make(**balances):
    lock = RecordingLock()
    return Accounts(Guarded(lock, balances), lock=lock), lock


def test_moves_money():
    accounts, _ = make(a=100, b=5)
    accounts.transfer("a", "b", 30)
    expect_equal(accounts.total(), 105)
    expect_equal(dict.__getitem__(accounts.balances, "a"), 70)
    expect_equal(dict.__getitem__(accounts.balances, "b"), 35)


def test_refuses_an_overdraft_and_changes_nothing():
    accounts, lock = make(a=10, b=0)
    with expect_raises(ValueError):
        accounts.transfer("a", "b", 11)
    expect_equal(dict(dict.items(accounts.balances)), {"a": 10, "b": 0})
    expect_equal(lock.held, False, "the lock is still held after the error")


def test_holds_the_lock_once_for_each_call():
    accounts, _ = make(a=50, b=50)
    LOG.clear()
    accounts.transfer("b", "a", 20)
    accounts.total()
    expect_equal(LOG, ["take lock", "let go lock", "take lock", "let go lock"])


def test_makes_its_own_lock():
    import threading

    accounts = Accounts({"x": 1})
    expect_equal(type(accounts.lock), type(threading.Lock()))
    expect_equal(accounts.total(), 1)
`,
    },
    solution: `import threading


class Accounts:
    """Balances by account name. Guarded by self.lock: every access holds it."""

    def __init__(self, balances, lock=None):
        self.balances = balances
        self.lock = lock or threading.Lock()

    def transfer(self, source, target, amount):
        with self.lock:
            if self.balances[source] < amount:
                raise ValueError(f"{source} holds less than {amount}")
            self.balances[source] -= amount
            self.balances[target] += amount

    def total(self):
        with self.lock:
            return sum(self.balances.values())
`,
    hints: [
      "Put the whole of each method's body inside with self.lock:.",
      "Check the balance inside the lock too, or it can change between the check and the move.",
      "Raising inside a with block still releases the lock.",
    ],
  }),
  written({
    id: "lk-decorator",
    concept: "conc.locks",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "lk-critical",
    prompt:
      "Write a decorator factory `holding(lock)`: `@holding(lock)` above a function makes every call to it run while holding `lock`, releasing it when the call returns or raises, and passing arguments and the return value through. The decorated function keeps its own name.",
    question: {
      kind: "code",
      fileName: "holding.py",
      starterCode: "def holding(lock):\n    def decorate(f):\n        return f\n    return decorate\n",
      tests: `${RECORDING_LOCK}

def test_holds_the_lock_during_the_call():
    lock = RecordingLock()

    @holding(lock)
    def add(a, b=0):
        LOG.append(f"add while held: {lock.held}")
        return a + b

    LOG.clear()
    expect_equal(add(2, b=3), 5)
    expect_equal(LOG, ["take lock", "add while held: True", "let go lock"])


def test_releases_when_the_call_raises():
    lock = RecordingLock()

    @holding(lock)
    def fail():
        raise KeyError("x")

    with expect_raises(KeyError):
        fail()
    expect_equal(lock.held, False)


def test_keeps_the_name():
    @holding(RecordingLock())
    def tidy():
        pass

    expect_equal(tidy.__name__, "tidy")
`,
    },
    solution: `import functools


def holding(lock):
    def decorate(f):
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            with lock:
                return f(*args, **kwargs)

        return wrapper

    return decorate
`,
    hints: [
      "The wrapper calls f inside a with statement on the lock.",
      "Return f's result from inside the with block.",
      "functools.wraps(f) keeps the name.",
    ],
  }),

  // Deadlock.
  written({
    id: "dl-name",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "dl-cycle",
    prompt:
      "Thread 1 holds lock A and waits for lock B; thread 2 holds lock B and waits for lock A. Neither can ever move. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "deadlock", accept: ["a deadlock", "deadlocked"] },
    wrong: ["livelock", "starvation", "a race condition"],
    explanation:
      "A deadlock: each waits for a lock the other holds, round a cycle, so neither ever gets what it waits for. The program simply stops.",
    hints: ["Both are stuck for good.", "Not livelock: these threads are not busy."],
  }),
  written({
    id: "dl-four",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-cycle",
    prompt:
      "Coffman named conditions that must all hold at once for threads to deadlock: mutual exclusion, hold and wait, no pre-emption, and circular wait. How many are there?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "3", "5"],
    explanation:
      "Four, and all are needed, so breaking any one prevents deadlock. A global lock order breaks circular wait.",
    hints: ["Count them in the question.", "Every one of them is needed."],
  }),
  written({
    id: "dl-graph",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-cycle",
    prompt:
      "Draw an arrow from each waiting thread to the thread that holds the lock it waits for. What shape in this wait-for graph is a deadlock?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a cycle", accept: ["cycle", "a loop", "loop", "a circle"] },
    wrong: ["a tree", "a leaf", "a long path"],
    explanation:
      "A cycle: following the arrows from a deadlocked thread leads round back to it, each waiting for the next. A long path ends at a thread that is running, so it will move in time.",
    hints: ["Follow the arrows from a stuck thread.", "Where do they lead in a deadlock?"],
  }),
  written({
    id: "dl-cure",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "dl-order",
    prompt: "What rule, kept by every thread, makes deadlock between a program's locks impossible?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "one global order",
      accept: [
        "a global lock order",
        "one agreed order",
        "always the same order",
        "the same order",
        "lock ordering",
        "a fixed order",
        "a global order",
      ],
    },
    wrong: ["a random order", "shorter holds", "more locks"],
    explanation:
      "One global order for taking locks: a thread never takes a lock while holding a later one, so no cycle of waiting can form. Shorter holds make deadlock rarer, never impossible.",
    hints: ["Which of Coffman's conditions can a rule break?", "Circular wait needs locks taken in different orders."],
  }),
  written({
    id: "dl-self",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dl-order",
    prompt:
      "A method holding a `threading.Lock` calls another method of the same object that takes the same lock with `with self._lock:`. What happens?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it waits for ever",
      accept: ["it deadlocks", "deadlock", "it hangs", "it blocks for ever", "it blocks forever", "waits forever"],
    },
    wrong: ["it takes the lock again", "it raises RuntimeError", "the lock is released"],
    explanation:
      "It waits for ever: a plain Lock does not know which thread holds it, so the thread waits for itself to let go. An RLock would let it in.",
    hints: ["Does a Lock know who holds it?", "Which kind of lock may be taken again?"],
  }),
  written({
    id: "dl-timeout",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "dl-order",
    prompt:
      "Which argument to `Lock.acquire` makes it give up and return `False` after waiting a given number of seconds?",
    question: { kind: "word" },
    key: { kind: "word", expected: "timeout", accept: ["timeout=", "timeout=seconds"] },
    wrong: ["blocking", "limit", "wait"],
    explanation:
      "timeout: acquire(timeout=1.0) waits up to a second and returns False if it could not take the lock, so the thread can let go of what it holds and try again.",
    hints: ["It is a time out.", "blocking=False gives up at once, not after a while."],
  }),
  written({
    id: "dl-livelock",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dl-order",
    prompt:
      "Two threads each take one lock, fail to get the other, let go, and retry, in step with each other, over and over. Neither is blocked, and neither gets anywhere. What is this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "livelock", accept: ["a livelock"] },
    wrong: ["deadlock", "starvation", "priority inversion"],
    explanation:
      "Livelock: the threads are busy, not blocked, but keep undoing each other. Waiting a random moment before retrying breaks the step.",
    hints: ["Not dead: they keep moving.", "Live, but stuck."],
  }),
  written({
    id: "dl-faulthandler",
    concept: "conc.deadlock",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dl-order",
    prompt:
      "Which standard library module can print the stack of every thread of a program that has hung, such as one in a deadlock?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "faulthandler",
      accept: ["faulthandler.dump_traceback", "faulthandler.dump_traceback_later"],
    },
    wrong: ["traceback", "logging", "threading"],
    explanation:
      "faulthandler: dump_traceback_later(60) prints every thread's stack after a minute, showing which acquire each deadlocked thread is stuck in.",
    hints: ["It handles faults.", "It works even when no exception is raised."],
  }),
  written({
    id: "dl-four-of-six",
    concept: "conc.deadlock",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "dl-cycle",
    prompt:
      "Thread 1 runs `a.acquire(); b.acquire()` and thread 2 runs `b.acquire(); a.acquire()`, each releasing both afterwards. Counting only the four acquires, each thread's two in its own order, there are 6 orders they could be attempted in. In how many of them do the threads deadlock?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    check: "len({s for s in __import__('itertools').permutations('1122') if set(s[:2]) == {'1', '2'}})",
    explanation:
      "They deadlock exactly when both first acquires happen before either second one: then thread 1 holds a and wants b, and thread 2 holds b and wants a. The first two attempts are one from each thread in 4 of the 6 orders: 1 2 1 2, 1 2 2 1, 2 1 1 2 and 2 1 2 1.",
    hints: [
      "What has happened when each thread has taken its first lock?",
      "List the six orders and look at the first two attempts.",
    ],
  }),
  written({
    id: "dl-find-cycle",
    concept: "conc.deadlock",
    mode: "reasoning",
    difficulty: 1,
    slot: "dl-cycle",
    prompt: [
      "A hung program's threads are described by two dicts: `holds`, from each lock's name to the thread holding it, and `wants`, from each waiting thread to the lock it is waiting for.",
      "Write `deadlocked(holds, wants)`, the set of threads that lie on a cycle of waiting: each waits for a lock held by the next, back round to the first. A thread that waits for a free lock, or for a thread that is not itself waiting, is not on a cycle.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "deadlock.py",
      starterCode: "def deadlocked(holds, wants):\n    return set(wants)\n",
      tests: `def test_two_threads():
    expect_equal(deadlocked({"a": "T1", "b": "T2"}, {"T1": "b", "T2": "a"}), {"T1", "T2"})


def test_waiting_is_not_deadlock():
    expect_equal(deadlocked({"a": "T1"}, {"T2": "a"}), set())
    expect_equal(deadlocked({}, {"T1": "a"}), set())


def test_a_thread_waiting_on_the_cycle_is_not_on_it():
    holds = {"x": "T1", "y": "T2", "z": "T3"}
    wants = {"T1": "y", "T2": "z", "T3": "x", "T4": "x"}
    expect_equal(deadlocked(holds, wants), {"T1", "T2", "T3"})


def test_two_cycles_and_a_chain():
    holds = {"a": "T1", "b": "T2", "c": "T3", "d": "T4", "e": "T5"}
    wants = {"T1": "b", "T2": "a", "T3": "d", "T4": "c", "T5": "a"}
    expect_equal(deadlocked(holds, wants), {"T1", "T2", "T3", "T4"})


def test_a_thread_waiting_for_its_own_lock():
    expect_equal(deadlocked({"a": "T1"}, {"T1": "a"}), {"T1"})
`,
    },
    solution: `def deadlocked(holds, wants):
    def next_thread(thread):
        lock = wants.get(thread)
        return holds.get(lock) if lock is not None else None

    on_cycle = set()
    for start in wants:
        path = []
        thread = start
        while thread is not None and thread not in path:
            path.append(thread)
            thread = next_thread(thread)
        if thread is not None:
            on_cycle.update(path[path.index(thread):])
    return on_cycle
`,
    hints: [
      "From a waiting thread, the next thread is the holder of the lock it wants.",
      "Each thread waits for at most one lock, so following the arrows is a walk, not a search.",
      "If the walk comes back to a thread already on it, the part from there on is a cycle.",
    ],
  }),
  written({
    id: "dl-ordered-transfer",
    concept: "conc.deadlock",
    mode: "reasoning",
    difficulty: 1,
    slot: "dl-order",
    prompt: [
      "Each account has a lock of its own. Write `transfer(balances, locks, source, target, amount)`, which holds both accounts' locks while it moves `amount` from `source` to `target`, taking them in the order of the accounts' names, whichever way the money moves, so that transfers can never deadlock.",
      "Raise `ValueError` without taking any lock when `source` and `target` are the same account, and leave both locks free when it returns.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "transfer.py",
      starterCode:
        "def transfer(balances, locks, source, target, amount):\n    with locks[source]:\n        with locks[target]:\n            balances[source] -= amount\n            balances[target] += amount\n",
      tests: `${RECORDING_LOCK}

def setup():
    LOG.clear()
    return {"ana": 50, "bo": 50, "cy": 50}, {n: RecordingLock(n) for n in ["ana", "bo", "cy"]}


def test_takes_the_locks_in_name_order_both_ways():
    balances, locks = setup()
    transfer(balances, locks, "bo", "ana", 10)
    transfer(balances, locks, "ana", "bo", 5)
    expect_equal([e for e in LOG if e.startswith("take")], ["take ana", "take bo", "take ana", "take bo"])
    expect_equal(balances, {"ana": 55, "bo": 45, "cy": 50})


def test_moves_while_holding_both_and_lets_them_go():
    balances, locks = setup()
    transfer(balances, locks, "cy", "ana", 20)
    expect_equal(LOG[:2], ["take ana", "take cy"])
    expect_equal(sorted(LOG[2:]), ["let go ana", "let go cy"])
    expect_equal(any(lock.held for lock in locks.values()), False)


def test_same_account_is_refused():
    balances, locks = setup()
    with expect_raises(ValueError):
        transfer(balances, locks, "bo", "bo", 1)
    expect_equal(LOG, [])
`,
    },
    solution: `def transfer(balances, locks, source, target, amount):
    if source == target:
        raise ValueError("a transfer needs two different accounts")
    first, second = sorted([source, target])
    with locks[first]:
        with locks[second]:
            balances[source] -= amount
            balances[target] += amount
`,
    hints: [
      "sorted([source, target]) gives the two names in order.",
      "Take the first name's lock, then the second's, nested.",
      "Check for the same account before taking anything: a Lock taken twice waits for ever.",
    ],
  }),

  // Condition variables.
  written({
    id: "cv-while",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cv-wait",
    prompt:
      "A consumer calls `cond.wait()` until a shared list is not empty. In what kind of statement must that wait sit, so it rechecks the list each time it wakes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a while loop", accept: ["while", "while loop", "a loop", "loop"] },
    wrong: ["an if statement", "a try block", "a for loop over the list"],
    explanation:
      "A while loop: a woken thread may find the list emptied again by another consumer, or be woken for nothing, so it checks again every time. wait_for writes the loop for you.",
    hints: ["Waking does not promise the state is still true.", "Check, and check again."],
  }),
  written({
    id: "cv-releases",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cv-wait",
    prompt: "While a thread sleeps inside `Condition.wait()`, what has happened to the condition's lock?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "it is released",
      accept: ["released", "it was released", "it is let go", "wait released it", "nobody holds it", "it is free"],
    },
    wrong: ["it is still held", "it is destroyed", "it is copied"],
    explanation:
      "wait releases it, so another thread can take the lock and change the state; it takes the lock again before returning. Sleeping with it held would stop anyone making the state true.",
    hints: ["Could another thread change the state if it were held?", "It is taken again before wait returns."],
  }),
  written({
    id: "cv-notify-all",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "cv-notify",
    prompt: "Which method of a `threading.Condition` wakes every thread waiting on it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "notify_all", accept: ["notify_all()", "cond.notify_all()"] },
    wrong: ["notify", "set", "release"],
    explanation:
      "notify_all wakes every waiter, and each rechecks its condition. notify wakes one, or up to n with notify(n).",
    hints: ["notify wakes one.", "All of them."],
  }),
  written({
    id: "cv-must-hold",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cv-notify",
    prompt: "What must a thread hold to call `wait()` or `notify()` on a `threading.Condition`?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "its lock",
      accept: ["the lock", "the condition's lock", "the condition", "the condition's own lock"],
    },
    wrong: ["the GIL alone", "a semaphore", "nothing"],
    explanation:
      "The condition's own lock, usually by being inside with cond:. Calling either without it raises RuntimeError: cannot wait on un-acquired lock.",
    hints: ["A condition variable is built around something.", "with cond: takes it."],
  }),
  written({
    id: "cv-event",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cv-notify",
    prompt:
      "Which `threading` class is a one-shot flag: threads wait on it until another thread sets it, and then never wait on it again?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Event", accept: ["threading.Event"] },
    wrong: ["Condition", "Barrier", "Timer"],
    explanation:
      "Event: wait() sleeps until set() is called, and returns at once ever after, which suits a signal that happens once, such as stop now.",
    hints: ["Something happens once.", "It has set, clear and wait."],
  }),
  written({
    id: "cv-spurious",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cv-wait",
    prompt:
      "A thread can return from `wait()` though no thread called `notify`. What is such a wake-up called, which every waiting loop must allow for?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a spurious wake-up", accept: ["spurious wake-up", "spurious wakeup", "spurious"] },
    wrong: ["a lost wake-up", "a deadlock", "a busy wait"],
    explanation:
      "A spurious wake-up. It is one more reason to wait in a while loop that rechecks the state, rather than trusting that waking means the state is true.",
    hints: ["It is a wake-up for no reason.", "False, or spurious."],
  }),
  written({
    id: "cv-wait-for",
    concept: "conc.conditions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cv-wait",
    prompt:
      "Which method of `threading.Condition` waits until a function you pass returns true, rechecking it each time it wakes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "wait_for", accept: ["wait_for()", "cond.wait_for"] },
    wrong: ["wait", "notify", "acquire"],
    explanation:
      "wait_for(predicate, timeout=None) is the while loop around wait, written once: it returns the predicate's last value, false if the timeout ran out.",
    hints: ["It waits for something.", "It takes a predicate."],
  }),
  written({
    id: "cv-wait-for-output",
    concept: "conc.conditions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cv-wait",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: lines([
        "import threading",
        "",
        "ready = threading.Condition()",
        "jobs = []",
        "with ready:",
        "    print(ready.wait_for(lambda: len(jobs) > 0, timeout=0.1))",
        '    jobs.append("train")',
        "    print(ready.wait_for(lambda: len(jobs) > 0, timeout=0.1))",
        "    print(ready.wait(timeout=0.1))",
      ]),
    },
    key: { kind: "output", expected: "False\nTrue\nFalse" },
    explanation:
      "No thread adds a job, so the first wait_for times out with its predicate still false. After the append the predicate is already true, so wait_for returns True at once. A bare wait with no notify times out and returns False.",
    hints: ["wait_for returns the predicate's last value.", "Does it wait at all when the predicate is already true?"],
  }),
  written({
    id: "cv-buffer",
    concept: "conc.conditions",
    mode: "reasoning",
    difficulty: 1,
    slot: "cv-wait",
    prompt: [
      "Write `BoundedBuffer(capacity)`, a first-in, first-out buffer for threads, with one `threading.Condition`.",
      "`put(item, timeout=None)` waits while the buffer is full, then adds the item; `get(timeout=None)` waits while it is empty, then removes and returns the oldest item. Either raises `TimeoutError` if it has waited `timeout` seconds and still cannot go on. Each wakes the waiters when it changes the buffer, and `len(buf)` gives how many items it holds.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "buffer.py",
      starterCode:
        "import threading\n\n\nclass BoundedBuffer:\n    def __init__(self, capacity):\n        self.items = []\n        self.capacity = capacity\n        self.changed = threading.Condition()\n\n    def put(self, item, timeout=None):\n        self.items.append(item)\n\n    def get(self, timeout=None):\n        return self.items.pop()\n",
      tests: `def test_first_in_first_out():
    buf = BoundedBuffer(3)
    for x in "abc":
        buf.put(x)
    expect_equal([buf.get(), buf.get(), buf.get()], ["a", "b", "c"])


def test_len():
    buf = BoundedBuffer(2)
    buf.put(1)
    expect_equal(len(buf), 1)


def test_a_full_buffer_times_out():
    buf = BoundedBuffer(2)
    buf.put(1)
    buf.put(2)
    with expect_raises(TimeoutError):
        buf.put(3, timeout=0.05)
    expect_equal(len(buf), 2)


def test_an_empty_buffer_times_out():
    buf = BoundedBuffer(1)
    with expect_raises(TimeoutError):
        buf.get(timeout=0.05)


def test_room_again_after_a_get():
    buf = BoundedBuffer(1)
    buf.put("x")
    expect_equal(buf.get(timeout=0.05), "x")
    buf.put("y", timeout=0.05)
    expect_equal(buf.get(), "y")
`,
    },
    solution: `import collections
import threading


class BoundedBuffer:
    def __init__(self, limit):
        self.held = collections.deque()
        self.limit = limit
        self.cond = threading.Condition()

    def put(self, item, timeout=None):
        with self.cond:
            if not self.cond.wait_for(lambda: len(self.held) < self.limit, timeout):
                raise TimeoutError("the buffer stayed full")
            self.held.append(item)
            self.cond.notify_all()

    def get(self, timeout=None):
        with self.cond:
            if not self.cond.wait_for(lambda: len(self.held) > 0, timeout):
                raise TimeoutError("the buffer stayed empty")
            item = self.held.popleft()
            self.cond.notify_all()
            return item

    def __len__(self):
        with self.cond:
            return len(self.held)
`,
    hints: [
      "wait_for(predicate, timeout) returns false when the time ran out with the predicate still false.",
      "A collections.deque takes the oldest item from its left end, with popleft.",
      "Call notify_all after every change, holding the condition.",
    ],
  }),
  written({
    id: "cv-gate",
    concept: "conc.conditions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cv-notify",
    prompt:
      "Write a class `Gate` with a `threading.Condition` inside: it starts shut; `open()` opens it and wakes every waiting thread; `shut()` shuts it again; `is_open()` says whether it is open; and `wait(timeout=None)` returns `True` once the gate is open, at once if it already is, or `False` if `timeout` seconds pass with it still shut.",
    question: {
      kind: "code",
      fileName: "gate.py",
      starterCode:
        "import threading\n\n\nclass Gate:\n    def __init__(self):\n        self.opened = False\n\n    def open(self):\n        self.opened = True\n\n    def wait(self, timeout=None):\n        return self.opened\n",
      tests: `import threading


def test_starts_shut_and_times_out():
    gate = Gate()
    expect_equal(gate.is_open(), False)
    expect_equal(gate.wait(timeout=0.05), False)


def test_open_lets_waiters_through():
    gate = Gate()
    gate.open()
    expect_equal(gate.is_open(), True)
    expect_equal(gate.wait(timeout=0.05), True)
    expect_equal(gate.wait(), True)


def test_shut_again():
    gate = Gate()
    gate.open()
    gate.shut()
    expect_equal(gate.wait(timeout=0.05), False)


def test_uses_a_condition():
    gate = Gate()
    expect_equal(
        any(isinstance(v, threading.Condition) for v in vars(gate).values()),
        True,
        "the gate keeps a threading.Condition",
    )
`,
    },
    solution: `import threading


class Gate:
    def __init__(self):
        self.opened = False
        self.cond = threading.Condition()

    def open(self):
        with self.cond:
            self.opened = True
            self.cond.notify_all()

    def shut(self):
        with self.cond:
            self.opened = False

    def is_open(self):
        with self.cond:
            return self.opened

    def wait(self, timeout=None):
        with self.cond:
            return self.cond.wait_for(lambda: self.opened, timeout)
`,
    hints: [
      "Keep a flag and a Condition; change the flag only while holding the condition.",
      "open sets the flag and calls notify_all.",
      "wait_for(lambda: self.opened, timeout) does the waiting and the timing.",
    ],
  }),
];
