import "server-only";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const LATE = lines([
  "schedules = {}",
  'for name, base in [("slow", 0.01), ("fast", 0.1)]:',
  "    schedules[name] = lambda step: base * 0.5 ** (step // 10)",
  "",
  'lr = schedules["slow"](20)',
]);

const REGISTRY = lines([
  "SCHEDULES = {}",
  "",
  "",
  "def schedule(name):",
  "    def add(fn):",
  "        SCHEDULES[name] = fn",
  "        return fn",
  "",
  "    return add",
  "",
  "",
  '@schedule("constant")',
  "def constant(step):",
  "    return 0.1",
  "",
  "",
  '@schedule("halve")',
  "def halve(step):",
  "    return 0.1 / 2 ** (step // 10)",
  "",
  "",
  'print(sorted(SCHEDULES), SCHEDULES["halve"](25))',
]);

const OBSERVERS = lines([
  "class Events:",
  "    def __init__(self):",
  "        self._subscribers = []",
  "",
  "    def subscribe(self, fn):",
  "        self._subscribers.append(fn)",
  "",
  "    def emit(self, value):",
  "        for fn in self._subscribers:",
  "            fn(value)",
  "",
  "",
  "log = []",
  "events = Events()",
  'events.subscribe(lambda v: log.append(f"a{v}"))',
  "events.emit(1)",
  'events.subscribe(lambda v: log.append(f"b{v}"))',
  "events.emit(2)",
  "print(log)",
]);

const FROZEN = lines([
  "import time",
  "",
  "",
  "def stamp(now=time.time()):",
  "    return now",
  "",
  "",
  "first = stamp()",
  "time.sleep(0.05)",
  "print(stamp() == first)",
]);

const SHARED = lines([
  "class Cache:",
  "    def __init__(self, store={}):",
  "        self._store = store",
  "",
  "    def put(self, key, value):",
  "        self._store[key] = value",
  "",
  "    def size(self):",
  "        return len(self._store)",
  "",
  "",
  "a = Cache()",
  "b = Cache()",
  'a.put("x", 1)',
  "c = Cache(store={})",
  'c.put("y", 2)',
  "print(a.size(), b.size(), c.size())",
]);

const TODAY = lines([
  "from datetime import date",
  "",
  "",
  "def days_left(deadline):",
  "    return (deadline - date.today()).days",
]);

const DUCK = lines([
  "import random",
  "",
  "",
  "def shuffled(items, rng=random):",
  "    items = list(items)",
  "    rng.shuffle(items)",
  "    return items",
  "",
  "",
  "class Backwards:",
  "    def shuffle(self, items):",
  "        items.reverse()",
  "",
  "",
  "print(shuffled([1, 2, 3], rng=Backwards()))",
]);

const TRAINER = lines([
  "import random",
  "import time",
  "",
  "",
  "class Trainer:",
  "    def __init__(self, model, data, log, seed=0):",
  "        self.model = model",
  "        self.data = data",
  "        self.log = log",
  "        self.rng = random.Random(seed)",
  "        self.started = time.time()",
  '        self.store = open("checkpoints.txt", "a")',
]);

const WHICH_PURE = lines([
  "import random",
  "",
  "seen = []",
  "",
  "",
  "def scale(xs, k):",
  "    return [x * k for x in xs]",
  "",
  "",
  "def shuffle_rows(rows):",
  "    random.shuffle(rows)",
  "    return rows",
  "",
  "",
  "def record(x):",
  "    seen.append(x)",
  "    return x",
  "",
  "",
  "def jitter(x):",
  "    return x + random.random()",
]);

const TAGS = lines([
  "def add_tag(tags, tag):",
  "    tags.append(tag)",
  "    return tags",
  "",
  "",
  'base = ["ml"]',
  'a = add_tag(base, "nlp")',
  'b = add_tag(base, "cv")',
  "print(a, len(base))",
]);

const COUNTED = lines([
  "calls = 0",
  "",
  "",
  "def scaled(x):",
  "    global calls",
  "    calls += 1",
  "    return x * calls",
  "",
  "",
  "print(scaled(5) + scaled(5), 2 * scaled(5))",
]);

const SIX = lines([
  "import time",
  "",
  "totals = {}",
  "",
  "",
  "def clipped(x, limit):",
  "    return min(x, limit)",
  "",
  "",
  "def mean(xs):",
  "    return sum(xs) / len(xs)",
  "",
  "",
  "def add(name, x):",
  "    totals[name] = totals.get(name, 0) + x",
  "    return totals[name]",
  "",
  "",
  "def stamp(text):",
  '    return f"{time.time():.0f} {text}"',
  "",
  "",
  "def normalise(xs):",
  "    total = sum(xs)",
  "    for i in range(len(xs)):",
  "        xs[i] /= total",
  "    return xs",
  "",
  "",
  "def tokens(text):",
  "    return text.lower().split()",
]);

const REPORT = [
  "def report(path):",
  "    with open(path) as f:",
  "        rows = f.readlines()",
  "    losses = [float(row.split(',')[1]) for row in rows if row.strip()]",
  '    print(f"{len(losses)} steps, best {min(losses):.3f}, last {losses[-1]:.3f}")',
].join("\n");

/** The questions written for Patterns that earn their place, each served as written. */
export const questions = [
  // Strategy.
  written({
    id: "pt-strategy-name",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pt-strategy",
    prompt:
      "`sorted(rows, key=by_length)` is handed its rule for ordering as an argument. Which design pattern is that, in its Python form?",
    question: { kind: "word" },
    key: { kind: "word", expected: "strategy", accept: ["a strategy", "the strategy pattern", "strategy pattern"] },
    wrong: ["observer", "factory", "singleton"],
    explanation:
      "A behaviour passed in is a strategy. In Python it is usually a plain function, as key is here, so sorted never needs to know which rule it was given.",
    hints: [
      "What is passed in: an object to make, or a way of doing something?",
      "The rule could be swapped for another.",
    ],
  }),
  written({
    id: "pt-open-closed",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-strategy",
    prompt:
      "With schedules passed in, a new schedule is a new function and `train` itself is never edited. What is the principle called, that code should be open to new cases but closed to edits?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "the open-closed principle",
      accept: ["open-closed principle", "open-closed", "open closed principle", "open/closed principle"],
    },
    wrong: ["single responsibility", "Liskov substitution", "YAGNI"],
    explanation:
      "The open-closed principle: open to extension, closed to modification. Code that every run depends on stays as it was, tested, while new behaviour arrives from outside.",
    hints: ["The question nearly says the name.", "Open to one thing, closed to another."],
  }),
  written({
    id: "pt-late-strategies",
    concept: "design.patterns",
    mode: "reasoning",
    difficulty: 1,
    seconds: 70,
    slot: "pt-strategy",
    prompt: "Two schedules are made in a loop and kept in a dictionary. What is `lr`?",
    question: { kind: "number", code: LATE },
    key: { kind: "number", value: 0.025 },
    run: { value: "lr" },
    explanation:
      "Each lambda looks base up when it is called, not when it is made, and by then the loop has left base at 0.1. So the slow schedule is really the fast one: 0.1 * 0.5 ** 2 = 0.025. Binding it as a default, lambda step, base=base: ..., fixes each one's base.",
    hints: ["When does the lambda read base?", "What is base after the loop has finished?"],
  }),

  // Factory and observer.
  written({
    id: "pt-factory-name",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pt-registry",
    prompt:
      'A function takes the name `"adam"` from a settings file and returns a new object of the class registered under that name. Which pattern is it?',
    question: { kind: "word" },
    key: { kind: "word", expected: "factory", accept: ["a factory", "the factory pattern", "factory pattern"] },
    wrong: ["strategy", "observer", "adapter"],
    explanation:
      "Code that makes an object whose class is chosen as the program runs is a factory. Kept in a registry, a dictionary from names to classes, it never needs editing when a class is added.",
    hints: ["What does the function give back?", "It manufactures objects."],
  }),
  written({
    id: "pt-yagni",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-registry",
    prompt:
      "A plug-in system is added for output formats, though the program writes one format and nobody has asked for another. Which rule does that break?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "YAGNI",
      accept: ["you aren't gonna need it", "you are not going to need it", "you ain't gonna need it"],
    },
    wrong: ["DRY", "Liskov substitution", "fail fast"],
    explanation:
      "YAGNI, you aren't gonna need it: a pattern added for a change that never comes costs a name, a layer and a place to look, and returns nothing. Add it when the second format is asked for.",
    hints: ["Is the second format needed yet?", "An acronym of five letters."],
  }),
  written({
    id: "pt-registry-output",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pt-registry",
    prompt: "What does this program print?",
    question: { kind: "output", code: REGISTRY },
    key: { kind: "output", expected: "['constant', 'halve'] 0.025" },
    wrong: ["['constant', 'halve'] 0.05", "['halve', 'constant'] 0.025", "[] 0.025"],
    explanation:
      "Each decorator runs as its def does, so both functions are in the registry before the print. sorted gives the names in order, and halve(25) is 0.1 / 2 ** 2 = 0.025.",
    hints: ["When does a decorator run?", "25 // 10 is 2."],
  }),
  written({
    id: "pt-observer-output",
    concept: "design.patterns",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-registry",
    prompt: "What does this program print?",
    question: { kind: "output", code: OBSERVERS },
    key: { kind: "output", expected: "['a1', 'a2', 'b2']" },
    wrong: ["['a1', 'b1', 'a2', 'b2']", "['a1', 'b2']", "['a2', 'b2']"],
    explanation:
      "An observer hears only what is emitted after it subscribes. The first emit reaches a alone; the second reaches a, then b, in the order they subscribed.",
    hints: ["Who is subscribed when 1 is emitted?", "Subscribers are called in the order they joined."],
  }),
  written({
    id: "pt-registry",
    concept: "design.patterns",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-registry",
    prompt: [
      "Finish this registry of optimisers. `@register(name)` puts a class in the registry under `name` and returns the class unchanged; registering a name that is already taken raises `ValueError` and leaves the first class in place.",
      "`create(name, **kwargs)` makes an object of the class registered under `name`, passing it the keyword arguments. An unknown name raises `ValueError`, naming it and listing the registered names in alphabetical order, separated by commas and a space, as in `unknown name 'rmsprop', known: adam, sgd`.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "registry.py",
      starterCode:
        "_registry = {}\n\n\ndef register(name):\n    def add(cls):\n        _registry[name] = cls\n        return cls\n\n    return add\n\n\ndef create(name, **kwargs):\n    return _registry[name]()\n",
      tests: `@register("sgd")
class SGD:
    def __init__(self, lr=0.1):
        self.lr = lr


@register("adam")
class Adam:
    def __init__(self, lr=0.001, betas=(0.9, 0.999)):
        self.lr = lr
        self.betas = betas


def test_register_returns_the_class():
    expect_equal(SGD.__name__, "SGD")
    expect_equal(SGD(0.5).lr, 0.5)


def test_create_by_name_with_settings():
    made = create("adam", lr=0.01)
    expect_equal(type(made).__name__, "Adam")
    expect_equal((made.lr, made.betas), (0.01, (0.9, 0.999)))
    expect_equal(create("sgd").lr, 0.1)


def test_a_name_taken_twice():
    with expect_raises(ValueError):

        @register("sgd")
        class Other:
            pass

    expect_equal(type(create("sgd")).__name__, "SGD")


def test_an_unknown_name_lists_the_known_ones():
    message = None
    try:
        create("rmsprop")
    except ValueError as err:
        message = str(err)
    expect_equal(message is not None and "rmsprop" in message, True, "the error names rmsprop")
    expect_equal(message is not None and "adam, sgd" in message, True, "the error lists adam, sgd")
`,
    },
    solution: `_registry = {}


def register(name):
    def add(cls):
        if name in _registry:
            raise ValueError(f"{name!r} is already registered")
        _registry[name] = cls
        return cls

    return add


def create(name, **kwargs):
    if name not in _registry:
        known = ", ".join(sorted(_registry))
        raise ValueError(f"unknown name {name!r}, known: {known}")
    return _registry[name](**kwargs)
`,
    hints: [
      "Check for the name before storing the class, so a refused one changes nothing.",
      "sorted on a dictionary gives its keys in order.",
      "_registry[name](**kwargs) passes the settings on to the class.",
    ],
  }),
  written({
    id: "pt-events",
    concept: "design.patterns",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pt-registry",
    prompt: [
      "Change `Events` so that `subscribe(handler)` returns a function that unsubscribes that handler; calling it a second time does nothing.",
      "`emit(*args)` calls every handler with the arguments, in the order they subscribed. A handler may unsubscribe itself, or another, while `emit` is running, and no other handler may be skipped because of it.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "events.py",
      starterCode:
        "class Events:\n    def __init__(self):\n        self._handlers = []\n\n    def subscribe(self, handler):\n        self._handlers.append(handler)\n\n    def emit(self, *args):\n        for handler in self._handlers:\n            handler(*args)\n",
      tests: `def test_calls_every_handler_in_order():
    events = Events()
    seen = []
    events.subscribe(lambda step, loss: seen.append(("log", step, loss)))
    events.subscribe(lambda step, loss: seen.append(("save", step)))
    events.emit(1, 0.5)
    expect_equal(seen, [("log", 1, 0.5), ("save", 1)])


def test_unsubscribe():
    events = Events()
    seen = []
    stop = events.subscribe(seen.append)
    events.emit("a")
    stop()
    events.emit("b")
    stop()
    expect_equal(seen, ["a"])


def test_a_handler_that_unsubscribes_itself_skips_no_one():
    events = Events()
    seen = []

    def once(x):
        seen.append(("once", x))
        stop_once()

    stop_once = events.subscribe(once)
    events.subscribe(lambda x: seen.append(("always", x)))
    events.emit(1)
    events.emit(2)
    expect_equal(seen, [("once", 1), ("always", 1), ("always", 2)])


def test_each_events_object_has_its_own_handlers():
    a, b = Events(), Events()
    seen = []
    a.subscribe(seen.append)
    b.emit("x")
    expect_equal(seen, [])
`,
    },
    solution: `class Events:
    def __init__(self):
        self._handlers = []

    def subscribe(self, handler):
        self._handlers.append(handler)

        def unsubscribe():
            if handler in self._handlers:
                self._handlers.remove(handler)

        return unsubscribe

    def emit(self, *args):
        for handler in list(self._handlers):
            handler(*args)
`,
    hints: [
      "The function subscribe returns can be a closure over handler.",
      "Removing from a list while a for loop walks it makes the loop skip the next item.",
      "Loop over a copy: list(self._handlers).",
    ],
  }),

  // Dependency injection.
  written({
    id: "pt-di-name",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pt-injection",
    prompt:
      "`Trainer(clock=FakeClock())`: the trainer is handed its clock rather than making one itself. What is this called?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "dependency injection",
      accept: ["injection", "injecting a dependency", "injecting the dependency"],
    },
    wrong: ["inheritance", "monkeypatching", "a singleton"],
    explanation:
      "Handing code what it depends on, as an argument, is dependency injection. The trainer works with any clock it is given, so a test can give it one it controls.",
    hints: ["The clock is a dependency of the trainer.", "It is put in from outside."],
  }),
  written({
    id: "pt-root",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-injection",
    prompt:
      "In a program built with dependency injection, what is the one place near `main` called, where the real clock, client and files are made and handed down?",
    question: { kind: "word" },
    key: { kind: "word", expected: "the composition root", accept: ["composition root"] },
    wrong: ["the base class", "the factory", "the singleton"],
    explanation:
      "The composition root builds the real objects and composes the program from them. Everything below it is handed what it needs, so the root is the one function that shows everything the program touches.",
    hints: ["It is where the program is put together.", "It is at the root of the call tree."],
  }),
  written({
    id: "pt-frozen-default",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-injection",
    prompt: "What does this program print?",
    question: { kind: "output", code: FROZEN },
    key: { kind: "output", expected: "True" },
    wrong: ["False", "None", "TypeError"],
    explanation:
      "A default is worked out once, when the def runs, so now is the time the module was loaded, for every call that passes none. The default should be the function, now=time.time, called inside.",
    hints: ["When is time.time() in the def line called?", "Does the default change between calls?"],
  }),
  written({
    id: "pt-shared-default",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pt-injection",
    prompt: "What does this program print?",
    question: { kind: "output", code: SHARED },
    key: { kind: "output", expected: "1 1 1" },
    wrong: ["1 0 1", "1 0 0", "2 2 1"],
    explanation:
      "The default dict is made once, when the def runs, so a and b share it: putting x in a puts it in b's store too. c was handed its own dict, which holds y alone.",
    hints: ["How many dicts does store={} make?", "Which caches passed their own store?"],
  }),
  written({
    id: "pt-hidden-dependency",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-injection",
    prompt:
      "Besides its argument, what does `days_left` depend on that a test cannot control without patching a module?",
    question: { kind: "word", code: TODAY },
    key: {
      kind: "word",
      expected: "date.today()",
      accept: ["date.today", "today", "today's date", "the date", "the current date", "the clock"],
    },
    wrong: ["deadline", "the days attribute", "the datetime module"],
    explanation:
      "It reads today's date itself, so its answer changes from day to day and a test of it passes on one day and fails on another. Injected, as today=date.today, a test passes the date it wants.",
    hints: ["What changes between one run and the next?", "Which call reads the world outside the program?"],
  }),
  written({
    id: "pt-duck-fake",
    concept: "design.dependency-injection",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-injection",
    prompt: "What does this program print?",
    question: { kind: "output", code: DUCK },
    key: { kind: "output", expected: "[3, 2, 1]" },
    wrong: ["[1, 2, 3]", "AttributeError", "None"],
    explanation:
      "shuffled only calls rng.shuffle, so anything with a shuffle method will do. The fake reverses the copy, and the result is predictable, which is what a test needs from a random generator.",
    hints: ["What does shuffled ask of rng?", "Which shuffle is called?"],
  }),
  written({
    id: "pt-di-count",
    concept: "design.dependency-injection",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "pt-injection",
    prompt:
      "`Trainer` depends on six things: the model, the data, the log, a random generator, the clock and the checkpoint file. For how many of them can a test hand `Trainer` a fake, without patching a module?",
    question: { kind: "number", code: TRAINER },
    key: { kind: "number", value: 3 },
    explanation:
      "The model, the data and the log are handed in. The generator is made inside, so a test can choose its seed but not replace it; the clock and the file are reached for directly. Three, and the last three are worth injecting too.",
    hints: ["Which of the six arrive as arguments?", "A seed is not the generator itself."],
  }),
  written({
    id: "pt-retry",
    concept: "design.dependency-injection",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-injection",
    prompt: [
      "`retry` sleeps for real, so its tests would take seconds. Change it to `retry(action, attempts=3, delay=1.0, sleep=time.sleep)`, with the sleep injected.",
      "It calls `action()` and returns its result. If the call raises `ConnectionError`, it sleeps for `delay` seconds and tries again, doubling the delay each time, up to `attempts` calls in all; if the last call fails too, that error rises, with no sleep after it. Any other error rises at once.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "retry.py",
      starterCode:
        "import time\n\n\ndef retry(action, attempts=3, delay=1.0):\n    for attempt in range(attempts):\n        try:\n            return action()\n        except ConnectionError:\n            time.sleep(delay)\n",
      tests: `def flaky(failures, result="ok"):
    calls = []

    def action():
        calls.append(1)
        if len(calls) <= failures:
            raise ConnectionError("down")
        return result

    return action, calls


def test_returns_at_once_when_it_works():
    naps = []
    action, calls = flaky(0)
    expect_equal(retry(action, sleep=naps.append), "ok")
    expect_equal((len(calls), naps), (1, []))


def test_waits_longer_each_time():
    naps = []
    action, calls = flaky(2)
    expect_equal(retry(action, attempts=3, delay=0.5, sleep=naps.append), "ok")
    expect_equal((len(calls), naps), (3, [0.5, 1.0]))


def test_gives_up_with_the_last_error():
    naps = []
    action, calls = flaky(5)
    with expect_raises(ConnectionError):
        retry(action, attempts=4, delay=1.0, sleep=naps.append)
    expect_equal((len(calls), naps), (4, [1.0, 2.0, 4.0]))


def test_other_errors_are_not_retried():
    naps = []

    def broken():
        raise ValueError("bad request")

    with expect_raises(ValueError):
        retry(broken, sleep=naps.append)
    expect_equal(naps, [])


def test_sleeps_for_real_by_default():
    import inspect
    import time

    expect_equal(inspect.signature(retry).parameters["sleep"].default, time.sleep)
`,
    },
    solution: `import time


def retry(action, attempts=3, delay=1.0, sleep=time.sleep):
    for attempt in range(1, attempts + 1):
        try:
            return action()
        except ConnectionError:
            if attempt == attempts:
                raise
            sleep(delay)
            delay *= 2
`,
    hints: [
      "A test passes a list's append as sleep, and reads the delays from the list.",
      "After the last attempt, raise instead of sleeping.",
      "A bare raise inside except raises the error being handled again.",
    ],
  }),
  written({
    id: "pt-cooldown",
    concept: "design.dependency-injection",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-injection",
    prompt: [
      "`Cooldown` reads the real clock, so a test of it would have to wait. Change it to `Cooldown(seconds, clock=time.monotonic)`, where `clock` is a function that returns the time in seconds, and read the time only through it.",
      "`ready()` is true before the first `trigger()`, and afterwards once at least `seconds` have passed since the last one. `trigger()` raises `RuntimeError`, and changes nothing, if it is called when the cooldown is not ready.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "cooldown.py",
      starterCode:
        "import time\n\n\nclass Cooldown:\n    def __init__(self, seconds):\n        self._seconds = seconds\n        self._last = None\n\n    def ready(self):\n        return self._last is None or time.monotonic() - self._last >= self._seconds\n\n    def trigger(self):\n        self._last = time.monotonic()\n",
      tests: `class FakeClock:
    def __init__(self):
        self.now = 0.0

    def __call__(self):
        return self.now


def test_ready_at_first():
    expect_equal(Cooldown(5, clock=FakeClock()).ready(), True)


def test_waits_out_the_cooldown():
    clock = FakeClock()
    cooldown = Cooldown(5, clock=clock)
    cooldown.trigger()
    clock.now = 4.9
    expect_equal(cooldown.ready(), False)
    with expect_raises(RuntimeError):
        cooldown.trigger()
    clock.now = 5.0
    expect_equal(cooldown.ready(), True)
    cooldown.trigger()
    clock.now = 9.0
    expect_equal(cooldown.ready(), False)


def test_a_refused_trigger_changes_nothing():
    clock = FakeClock()
    cooldown = Cooldown(5, clock=clock)
    cooldown.trigger()
    clock.now = 3.0
    with expect_raises(RuntimeError):
        cooldown.trigger()
    clock.now = 5.0
    expect_equal(cooldown.ready(), True)


def test_reads_the_real_clock_by_default():
    import inspect
    import time

    expect_equal(inspect.signature(Cooldown).parameters["clock"].default, time.monotonic)
`,
    },
    solution: `import time


class Cooldown:
    def __init__(self, seconds, clock=time.monotonic):
        self._seconds = seconds
        self._now = clock
        self._last = None

    def ready(self):
        return self._last is None or self._now() - self._last >= self._seconds

    def trigger(self):
        if not self.ready():
            raise RuntimeError("still cooling down")
        self._last = self._now()
`,
    hints: [
      "Keep the clock function on the object, and call it wherever time.monotonic() was called.",
      "The default is the function time.monotonic itself, not a call of it.",
      "Check ready() before changing anything in trigger.",
    ],
  }),

  // Pure functions.
  written({
    id: "pt-which-pure",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-pure",
    prompt: "Which of these functions is pure?",
    question: { kind: "word", code: WHICH_PURE },
    key: { kind: "word", expected: "scale" },
    wrong: ["shuffle_rows", "record", "jitter"],
    explanation:
      "scale builds a new list from its arguments alone. shuffle_rows changes the list it was given, record changes a global, and jitter reads a random generator, so its answer differs from call to call.",
    hints: ["Which changes nothing outside itself?", "Which always gives the same answer for the same arguments?"],
  }),
  written({
    id: "pt-sorted",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pt-pure",
    prompt: "Which built-in function returns a new sorted list and leaves the list it was given as it was?",
    question: { kind: "word" },
    key: { kind: "word", expected: "sorted", accept: ["sorted()"] },
    wrong: ["list.sort", "reversed", "min"],
    explanation:
      "sorted(xs) is pure: it returns a new list. xs.sort() sorts the list in place and returns None, a side effect on its argument.",
    hints: ["One of the two ways of sorting is a method, the other a function.", "It is named as an adjective."],
  }),
  written({
    id: "pt-cache-safe",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "pt-pure",
    prompt:
      "`functools.cache` keeps each call's result and returns it again for the same arguments, without calling the function. For which kind of function is that always safe?",
    question: { kind: "word" },
    key: { kind: "word", expected: "a pure function", accept: ["pure", "pure functions", "a pure one"] },
    wrong: ["a function with no arguments", "a method", "a generator"],
    explanation:
      "Only a pure function's result is fixed by its arguments, so only for one is the kept result always the result a call would give. One that reads a clock or a global would go on returning a stale answer.",
    hints: ["When could a kept result be wrong?", "What must the result depend on, and nothing else?"],
  }),
  written({
    id: "pt-mutate-output",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pt-pure",
    prompt: "What does this program print?",
    question: { kind: "output", code: TAGS },
    key: { kind: "output", expected: "['ml', 'nlp', 'cv'] 3" },
    wrong: ["['ml', 'nlp'] 3", "['ml', 'nlp'] 1", "['ml', 'nlp', 'cv'] 1"],
    explanation:
      "add_tag changes the list it is given and returns that same list, so a, b and base are one list, which ends with all three tags. A pure version would return tags + [tag].",
    hints: ["Does add_tag make a new list?", "a, b and base: how many lists are there?"],
  }),
  written({
    id: "pt-replace-by-value",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pt-pure",
    prompt: "What does this program print?",
    question: { kind: "output", code: COUNTED },
    key: { kind: "output", expected: "15 30" },
    wrong: ["10 10", "15 15", "10 30"],
    explanation:
      "scaled changes a global and reads it, so each call answers differently: 5, then 10, then 15. So scaled(5) + scaled(5) is 15 and 2 * scaled(5) is 30. For a pure function the two would be equal.",
    hints: ["What is calls during each of the three calls?", "Work left to right."],
  }),
  written({
    id: "pt-core-shell",
    concept: "design.pure-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-shell",
    prompt:
      "A program keeps its decisions in pure functions and its reading, writing and printing in a thin layer around them. What is that design called?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "functional core, imperative shell",
      accept: ["functional core imperative shell", "functional core", "a functional core"],
    },
    wrong: ["model view controller", "dependency injection", "the strategy pattern"],
    explanation:
      "A functional core of pure functions, tested with calls and comparisons, inside an imperative shell that does the input and output and holds no decisions worth testing.",
    hints: ["The inside is pure, the outside is not.", "Two words for the inside, two for the outside."],
  }),
  written({
    id: "pt-impure-count",
    concept: "design.pure-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "pt-pure",
    prompt: "How many of these six functions are pure?",
    question: { kind: "number", code: SIX },
    key: { kind: "number", value: 3 },
    explanation:
      "clipped, mean and tokens depend on their arguments alone and change nothing. add changes the global totals, stamp reads the clock, and normalise divides the caller's own list in place. Three.",
    hints: ["For each, ask: does it read or change anything but its arguments?", "xs[i] /= total changes xs."],
  }),
  written({
    id: "pt-summarise",
    concept: "design.pure-functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-shell",
    prompt: [
      "This function mixes its decisions with reading and printing, so its only test is a file on disk:",
      "```\n" + REPORT + "\n```",
      "Split out a functional core. Write `summarise(rows)`, pure, which takes the file's lines, each `step,loss`, skips blank ones, and returns a dict with `steps`, the number of losses, `best`, the lowest, and `last`, the last. Write `describe(summary)`, pure, which returns the line `report` prints, such as `3 steps, best 0.410, last 0.450`. Neither may print, and `summarise` must not change the list it is given.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "summary.py",
      starterCode: `${REPORT}\n`,
      tests: `import contextlib
import io

ROWS = ["1,0.90\\n", "2,0.41\\n", "\\n", "3,0.45\\n"]


def test_summarise():
    expect_equal(summarise(ROWS), {"steps": 3, "best": 0.41, "last": 0.45})
    expect_equal(summarise(["7,1.5"]), {"steps": 1, "best": 1.5, "last": 1.5})


def test_summarise_changes_nothing():
    rows = list(ROWS)
    summarise(rows)
    expect_equal(rows, ROWS)


def test_describe():
    expect_equal(describe({"steps": 3, "best": 0.41, "last": 0.45}), "3 steps, best 0.410, last 0.450")


def test_neither_prints():
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        describe(summarise(ROWS))
    expect_equal(printed.getvalue(), "")
`,
    },
    solution: `def summarise(rows):
    losses = [float(row.split(",")[1]) for row in rows if row.strip()]
    return {"steps": len(losses), "best": min(losses), "last": losses[-1]}


def describe(summary):
    return f"{summary['steps']} steps, best {summary['best']:.3f}, last {summary['last']:.3f}"


def report(path):
    with open(path) as f:
        print(describe(summarise(f.readlines())))
`,
    hints: [
      "summarise is the middle of report, with the file reading taken off the top and the print off the bottom.",
      "describe returns the f-string instead of printing it.",
      "report, the shell, is then three lines that call the two.",
    ],
  }),
  written({
    id: "pt-apply-updates",
    concept: "design.pure-functions",
    mode: "reasoning",
    difficulty: 1,
    slot: "pt-pure",
    prompt: [
      'A run\'s state is a dict such as `{"version": 3, "counts": {"ok": 5}}`. Write `apply(state, updates)`, pure, where `updates` is a list of `(key, amount)` pairs.',
      "It returns a new state, whose `counts` has each amount added to its key's count (a missing key counts from 0) and whose `version` is one more, with any other keys of the state kept. The state it is given, and the `counts` dict inside it, must be left exactly as they were.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "state.py",
      starterCode:
        'def apply(state, updates):\n    for key, amount in updates:\n        state["counts"][key] = state["counts"].get(key, 0) + amount\n    state["version"] += 1\n    return state\n',
      tests: `def fresh():
    return {"version": 3, "counts": {"ok": 5}, "name": "run-7"}


def test_applies_the_updates():
    new = apply(fresh(), [("ok", 2), ("failed", 1), ("ok", 1)])
    expect_equal(new, {"version": 4, "counts": {"ok": 8, "failed": 1}, "name": "run-7"})


def test_leaves_the_old_state_alone():
    old = fresh()
    counts = old["counts"]
    apply(old, [("ok", 2), ("failed", 1)])
    expect_equal(old, fresh())
    expect_equal(counts, {"ok": 5})


def test_no_updates_still_moves_the_version():
    expect_equal(apply(fresh(), []), {"version": 4, "counts": {"ok": 5}, "name": "run-7"})


def test_old_and_new_share_no_counts():
    old = fresh()
    new = apply(old, [])
    new["counts"]["ok"] = 0
    expect_equal(old["counts"], {"ok": 5})
`,
    },
    solution: `def apply(state, updates):
    counts = dict(state["counts"])
    for key, amount in updates:
        counts[key] = counts.get(key, 0) + amount
    return {**state, "counts": counts, "version": state["version"] + 1}
`,
    hints: [
      "Copy the counts first, and change only the copy.",
      "{**state, ...} makes a new dict with state's keys, then the ones written after it.",
      "A shallow copy of state alone would still share its counts dict.",
    ],
  }),
];
