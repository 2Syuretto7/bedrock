import "server-only";
import { asModule, dependentsCount, dependsCount, importsCode, starCount } from "@/content/design";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const SHAPES = asModule(
  "shapes",
  [
    '__all__ = ["area", "Square", "UNIT"]',
    "",
    "UNIT = 1",
    "_SCALE = 2",
    "",
    "",
    "def area(side):",
    "    return _scaled(side) ** 2",
    "",
    "",
    "def _scaled(side):",
    "    return side * _SCALE",
    "",
    "",
    "def perimeter(side):",
    "    return 4 * side",
    "",
    "",
    "class Square:",
    "    pass",
  ],
  ["from shapes import *"],
);

const ACCOUNT = lines([
  "class Account:",
  "    def __init__(self, owner, balance):",
  "        self.owner = owner",
  "        self.__balance = balance",
  "",
  "    def deposit(self, amount):",
  "        self.__balance += amount",
  "",
  "",
  'a = Account("asha", 50)',
  "a.deposit(20)",
  "names = list(vars(a))",
]);

const SPEED = lines([
  "class Run:",
  "    def __init__(self, metres, seconds):",
  "        self._metres = metres",
  "        self.seconds = seconds",
  "",
  "    @property",
  "    def km(self):",
  "        return self._metres / 1000",
  "",
  "    @km.setter",
  "    def km(self, value):",
  "        self._metres = value * 1000",
  "",
  "",
  "r = Run(5000, 1500)",
  "r.km = r.km + 1",
  "print(r.km, r._metres, r.seconds / 60)",
]);

const FORMAT = lines([
  "# train.py",
  "def read_examples(path):",
  "    with open(path) as f:",
  '        return [line.rstrip("\\n").split(",") for line in f]',
  "",
  "# evaluate.py",
  "def accuracy(path, model):",
  "    rows = [line.split(",
  ") for line in open(path)]",
  "    return sum(model(r[0]) == r[3].strip() for r in rows) / len(rows)",
  "",
  "# report.py",
  "def label_counts(examples):",
  "    counts = {}",
  "    for text, label in examples:",
  "        counts[label] = counts.get(label, 0) + 1",
  "    return counts",
  "",
  "# clean.py",
  "def drop_empty(path, out):",
  '    with open(path) as f, open(out, "w") as g:',
  "        for line in f:",
  '            if line.split(",")[0].strip():',
  "                g.write(line)",
]);

const TIES = lines([
  "def top_words_v1(words):",
  "    counts = {}",
  "    for w in words:",
  "        counts[w] = counts.get(w, 0) + 1",
  "    return sorted(counts, key=lambda w: -counts[w])",
  "",
  "",
  "def top_words_v2(words):",
  "    counts = {}",
  "    for w in words:",
  "        counts[w] = counts.get(w, 0) + 1",
  "    return sorted(sorted(counts), key=lambda w: -counts[w])",
  "",
  "",
  'words = ["to", "be", "or", "not", "to", "be"]',
  "callers = [",
  "    lambda top: top[0],",
  "    lambda top: len(top),",
  "    lambda top: top[:2],",
  "    lambda top: sorted(top),",
  "    lambda top: top[-1],",
  "]",
  "changed = sum(c(top_words_v1(words)) != c(top_words_v2(words)) for c in callers)",
]);

const STORE = lines([
  "class Store:",
  "    def __init__(self, rows):",
  "        self._rows = rows",
  "",
  "    def get(self, key):",
  "        return self._rows.get(key)",
  "",
  "    def put(self, key, value):",
  "        self._rows[key] = value",
  "",
  "    def keys(self):",
  "        return self._rows.keys()",
  "",
  "    def newest(self, n):",
  '        return sorted(self._rows, key=lambda k: self._rows[k]["time"])[-n:]',
  "",
  "    def expire(self, before):",
  '        for k in [k for k, row in self._rows.items() if row["time"] < before]:',
  "            del self._rows[k]",
]);

const PROJECT = {
  train: ["models", "data", "config"],
  models: ["layers", "config"],
  layers: ["config"],
  data: ["tokenizer", "config"],
  tokenizer: [],
  config: [],
  report: ["metrics"],
  metrics: [],
};

const CYCLE = lines([
  "imports = {",
  '    "app": ["routes", "db"],',
  '    "routes": ["views"],',
  '    "views": ["db", "auth"],',
  '    "auth": ["routes"],',
  '    "db": ["config"],',
  '    "config": [],',
  "}",
]);

/** The questions written for Abstraction and modules, each served as written. */
export const questions = [
  // Abstraction: interfaces.
  written({
    id: "ab-interface-name",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "ab-interface",
    prompt:
      "A function's name, its parameters, what it returns, the errors it raises and any promise it makes about order: what is all of that together called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "interface", accept: ["its interface", "the interface"] },
    wrong: ["implementation", "abstraction", "signature"],
    explanation:
      "The interface is everything a caller may rely on, errors and promises included. A signature is only the name and parameters, and the implementation is everything the caller may not rely on.",
    hints: ["It is everything a caller may rely on.", "A signature covers only the name and the parameters."],
  }),
  written({
    id: "ab-parnas",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ab-interface",
    prompt:
      "Parnas compared two ways of splitting one program into modules. The way he recommended splits it by the steps it takes, by its files, by its functions, or by what?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "decisions",
      accept: ["its decisions", "design decisions", "the decisions", "decisions likely to change"],
    },
    wrong: ["steps", "files", "functions"],
    explanation:
      "Each module hides one decision likely to change, such as a data format or an algorithm, so a change to that decision is a change to one module. Splitting by steps spreads each decision across several.",
    hints: ["What is each module meant to keep secret?", "What changes when a data format changes?"],
  }),
  written({
    id: "ab-format-change",
    concept: "design.abstraction",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ab-interface",
    prompt:
      "These four functions sit in four files of one project. The examples file moves from commas to tabs between its fields. How many of the four functions must change?",
    question: { kind: "number", code: FORMAT },
    key: { kind: "number", value: 3 },
    explanation:
      "read_examples, accuracy and drop_empty each split lines on a comma themselves, so each knows the format and each must change. label_counts receives examples already split, so it does not: 3. One loader that hid the format would have made it 1.",
    hints: [
      "Which functions open the file or split its lines?",
      "A function that receives parsed examples never sees the separator.",
    ],
  }),
  written({
    id: "ab-two-stacks",
    concept: "design.abstraction",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ab-interface",
    prompt: [
      "Write two classes with one interface, so that a caller cannot tell them apart. `ListStack` keeps its items in a Python list; `LinkedStack` keeps them in a chain of nodes, each holding an item and the node below it.",
      "Each has `push(item)`, `pop()`, which removes and returns the top item and raises `IndexError` when empty, `peek()`, which returns the top item without removing it and also raises `IndexError` when empty, and `len()` working on it through `__len__`. Keep the list and the top node under names that start with an underscore. The tests run the same checks on both.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "stacks.py",
      starterCode:
        "class ListStack:\n    def __init__(self):\n        pass\n\n\nclass LinkedStack:\n    def __init__(self):\n        pass\n",
      tests: `def check_contract(make):
    s = make()
    expect_equal(len(s), 0)
    s.push(1)
    s.push("two")
    expect_equal(len(s), 2)
    expect_equal(s.peek(), "two")
    expect_equal(s.pop(), "two")
    expect_equal(s.pop(), 1)
    expect_equal(len(s), 0)
    with expect_raises(IndexError):
        s.pop()
    with expect_raises(IndexError):
        s.peek()


def test_list_stack_keeps_the_contract():
    check_contract(ListStack)


def test_linked_stack_keeps_the_contract():
    check_contract(LinkedStack)


def test_stacks_are_separate():
    for make in (ListStack, LinkedStack):
        a, b = make(), make()
        a.push(5)
        expect_equal(len(b), 0)


def test_nothing_public_but_the_interface():
    for make in (ListStack, LinkedStack):
        s = make()
        s.push(3)
        expect_equal([n for n in vars(s) if not n.startswith("_")], [])


def test_many_items():
    for make in (ListStack, LinkedStack):
        s = make()
        for i in range(100):
            s.push(i)
        expect_equal([s.pop() for _ in range(3)], [99, 98, 97])
        expect_equal(len(s), 97)
`,
    },
    solution: `class ListStack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        if not self._items:
            raise IndexError("pop from an empty stack")
        return self._items.pop()

    def peek(self):
        if not self._items:
            raise IndexError("peek at an empty stack")
        return self._items[-1]

    def __len__(self):
        return len(self._items)


class _Node:
    def __init__(self, item, below):
        self.item = item
        self.below = below


class LinkedStack:
    def __init__(self):
        self._top = None
        self._size = 0

    def push(self, item):
        self._top = _Node(item, self._top)
        self._size += 1

    def pop(self):
        if self._top is None:
            raise IndexError("pop from an empty stack")
        item = self._top.item
        self._top = self._top.below
        self._size -= 1
        return item

    def peek(self):
        if self._top is None:
            raise IndexError("peek at an empty stack")
        return self._top.item

    def __len__(self):
        return self._size
`,
    hints: [
      "Write ListStack first, then make LinkedStack pass the same checks.",
      "A node needs only two things: its item and the node below it.",
      "Keep a count in LinkedStack, so len does not walk the chain.",
    ],
  }),

  // Abstraction in Python.
  written({
    id: "ab-hyrum",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "ab-python",
    prompt:
      "With enough callers of an interface, every behaviour anyone can observe is relied on by somebody, whether it was promised or not. Whose law is that?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Hyrum's law", accept: ["Hyrum", "Hyrums law", "Hyrum's"] },
    wrong: ["Conway's law", "Postel's law", "Goodhart's law"],
    explanation:
      "Hyrum's law, named for Hyrum Wright at Google. Conway's law is about systems mirroring the teams that build them, Postel's about accepting liberally, and Goodhart's about measures that become targets.",
    hints: ["It is named after an engineer at Google.", "It is about behaviour nobody promised."],
  }),
  written({
    id: "ab-star-count",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ab-python",
    prompt: "How many names does the last line, `from shapes import *`, bring into the program?",
    question: { kind: "number", code: SHAPES },
    key: { kind: "number", value: 3 },
    run: { value: starCount("shapes") },
    wrong: ["4", "5", "6"],
    explanation:
      "When a module defines __all__, from shapes import * brings in exactly the names it lists: area, Square and UNIT, 3 in all. perimeter is public by its name but left out of __all__, so it stays behind.",
    hints: ["Does shapes define __all__?", "What does a star import do when __all__ exists?"],
  }),
  written({
    id: "ab-mangled",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "ab-python",
    prompt: "`names` holds two attribute names. One is `owner`. What is the other?",
    question: { kind: "word", code: ACCOUNT },
    key: { kind: "word", expected: "_Account__balance" },
    run: { value: "names[1]" },
    wrong: ["__balance", "_balance", "balance"],
    explanation:
      "A name inside a class that starts with two underscores and does not end with two is renamed to _Account__balance, the class's name in front, so that a subclass using __balance for something of its own cannot clash with it.",
    hints: ["Two leading underscores inside a class trigger a renaming.", "The class's name goes into the new name."],
  }),
  written({
    id: "ab-property-run",
    concept: "design.abstraction",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ab-python",
    prompt: "What does this program print?",
    question: { kind: "output", code: SPEED },
    key: { kind: "output", expected: "6.0 6000.0 25.0" },
    wrong: ["6.0 6000 25.0", "6 6000 25", "5.0 5000 25.0"],
    explanation:
      "km is a property: reading it divides _metres by 1000, giving 5.0, and setting it to 6.0 stores 6000.0 in _metres, a float since 6.0 * 1000 is one. seconds is a plain attribute: 1500 / 60 is 25.0.",
    hints: ["Reading r.km runs the method under @property.", "What type is 6.0 * 1000?"],
  }),
  written({
    id: "ab-hyrum-callers",
    concept: "design.abstraction",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ab-python",
    prompt:
      "Version 1 of `top_words` returns ties in the order words were first seen; version 2 returns ties in alphabetical order. Neither ever promised an order for ties. Five callers use the result. How many of them get a different answer from version 2, so `changed` holds that number?",
    question: { kind: "number", code: TIES },
    key: { kind: "number", value: 3 },
    run: { value: "changed" },
    explanation:
      "Counts are to 2, be 2, or 1 and not 1. Version 1 returns to, be, or, not; version 2 returns be, to, not, or. top[0], top[:2] and top[-1] all look at positions, so all three change. len(top) and sorted(top) do not depend on the order, so they agree: 3 callers break, though no promise was broken.",
    hints: [
      "Write out the order each version returns.",
      "Which callers look at positions, and which only at the set of words or its size?",
    ],
  }),
  written({
    id: "ab-duration",
    concept: "design.abstraction",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ab-python",
    prompt: [
      "`Duration` started life with a plain attribute, `minutes`, and callers read and set `d.minutes` everywhere. Rewrite it to keep one number inside, seconds, in an attribute `_seconds`, without changing any caller.",
      "`Duration(minutes)` makes one. `minutes` and `hours` are properties: reading them works the value out from `_seconds`, and setting either changes `_seconds` to match. `d1 + d2` gives a new `Duration` of the two together, and two durations are equal when they hold the same number of seconds.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "duration.py",
      starterCode: "class Duration:\n    def __init__(self, minutes):\n        self.minutes = minutes\n",
      tests: `def test_reads_as_before():
    d = Duration(90)
    expect_equal(d.minutes, 90)
    expect_equal(d.hours, 1.5)


def test_one_number_inside():
    d = Duration(2)
    expect_equal(vars(d), {"_seconds": 120})


def test_setting_minutes():
    d = Duration(10)
    d.minutes = 45
    expect_equal(vars(d), {"_seconds": 2700})
    expect_equal(d.hours, 0.75)


def test_setting_hours():
    d = Duration(0)
    d.hours = 2
    expect_equal(d.minutes, 120)


def test_adding_and_equality():
    total = Duration(30) + Duration(45)
    expect_equal(total.minutes, 75)
    expect_equal(Duration(60) == Duration(60), True)
    expect_equal(Duration(60) == Duration(61), False)
    expect_equal(isinstance(total, Duration), True)
`,
    },
    solution: `class Duration:
    def __init__(self, minutes):
        self._seconds = minutes * 60

    @property
    def minutes(self):
        return self._seconds / 60

    @minutes.setter
    def minutes(self, value):
        self._seconds = value * 60

    @property
    def hours(self):
        return self._seconds / 3600

    @hours.setter
    def hours(self, value):
        self._seconds = value * 3600

    def __add__(self, other):
        return Duration((self._seconds + other._seconds) / 60)

    def __eq__(self, other):
        return isinstance(other, Duration) and self._seconds == other._seconds
`,
    hints: [
      "The constructor stores minutes * 60 in _seconds and nothing else.",
      "Each property needs a getter and, under @name.setter, a setter.",
      "__add__ returns a new Duration; __eq__ compares the seconds.",
    ],
  }),
  written({
    id: "ab-public-names",
    concept: "design.abstraction",
    mode: "reasoning",
    difficulty: 1,
    slot: "ab-python",
    prompt: [
      "Write `public_names(source)`, which takes the source of a module as a string and returns, sorted, the names that `from module import *` would bring in.",
      "If the module defines `__all__`, those are exactly its names. Otherwise they are every name the module defines at its top level, by assignment, `def`, `class` or `import`, that does not start with an underscore. Running the source with `exec` into a dictionary of your own is one way to find them.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "public.py",
      starterCode: "def public_names(source):\n    return []\n",
      tests: `def test_without_all():
    source = "x = 1\\n_y = 2\\ndef f():\\n    pass\\nclass C:\\n    pass\\n"
    expect_equal(public_names(source), ["C", "f", "x"])


def test_with_all():
    source = "__all__ = ['g']\\ndef g():\\n    pass\\ndef h():\\n    pass\\n"
    expect_equal(public_names(source), ["g"])


def test_all_can_list_an_underscore_name():
    source = "__all__ = ['_hidden', 'shown']\\n_hidden = 1\\nshown = 2\\nother = 3\\n"
    expect_equal(public_names(source), ["_hidden", "shown"])


def test_imports_count():
    source = "import math\\nfrom os import path as _path\\nTAU = 2 * math.pi\\n"
    expect_equal(public_names(source), ["TAU", "math"])


def test_nothing_public():
    expect_equal(public_names("_a = 1\\n"), [])
`,
    },
    solution: `def public_names(source):
    namespace = {}
    exec(source, namespace)
    if "__all__" in namespace:
        return sorted(namespace["__all__"])
    return sorted(name for name in namespace if not name.startswith("_"))
`,
    hints: [
      "exec(source, namespace) fills the dictionary with the module's names, and __builtins__ too.",
      "Check for __all__ first.",
      "__builtins__ starts with an underscore, so the same rule leaves it out.",
    ],
  }),

  // Coupling and cohesion.
  written({
    id: "cp-low-cohesion",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ab-coupling",
    prompt:
      "`helpers.py` holds a tokenizer, a plotting style, a check on database passwords and a function that rounds money. Which of the module's qualities is low?",
    question: { kind: "word" },
    key: { kind: "word", expected: "cohesion", accept: ["its cohesion"] },
    wrong: ["coupling", "depth", "abstraction"],
    explanation:
      "Cohesion is how closely a module's parts belong together, and these share nothing but the file. Low cohesion also raises coupling, since every module ends up importing helpers for one thing and depending on all of it.",
    hints: ["Do the parts belong together?", "Which word is about the inside of one module?"],
  }),
  written({
    id: "cp-depends-on",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ab-coupling",
    prompt:
      "`imports` says which modules each module of a project imports. How many other modules does `train` depend on, directly or through the modules it imports?",
    question: { kind: "number", code: importsCode(PROJECT) },
    key: { kind: "number", value: 5 },
    run: { value: dependsCount("train") },
    wrong: ["3", "7", "4"],
    explanation:
      "train imports models, data and config; models brings in layers, and data brings in tokenizer. That is models, data, config, layers and tokenizer: 5. report and metrics are not reached.",
    hints: ["Start from train's own imports, then follow each one's.", "Count each module once."],
  }),
  written({
    id: "cp-cycle-import",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ab-coupling",
    prompt:
      "`models.py` starts with `from train import STEPS`, and `train.py` starts with `from models import Model`, then defines `STEPS = 100`. Which error stops `python train.py`?",
    question: { kind: "word" },
    key: { kind: "word", expected: "ImportError" },
    wrong: ["NameError", "ModuleNotFoundError", "RecursionError"],
    explanation:
      "train starts by importing models, which starts by importing train afresh, which imports models: models is already half made and has no Model yet, so from models import Model raises ImportError. The cycle ties the two files into one.",
    hints: [
      "Follow the imports in the order Python runs them.",
      "When the second import of models happens, how much of models has run?",
    ],
  }),
  written({
    id: "cp-dependents",
    concept: "design.coupling",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "ab-coupling",
    prompt:
      "`config` changes its interface. How many other modules depend on it, directly or through others, and so may be affected?",
    question: { kind: "number", code: importsCode(PROJECT) },
    key: { kind: "number", value: 4 },
    run: { value: dependentsCount("config") },
    explanation:
      "train, models, layers and data each import config directly, and train reaches it through models and data too, though it counts once. tokenizer, report and metrics never reach it: 4 modules may be affected.",
    hints: ["For each module, ask whether config can be reached from it.", "A module reached twice counts once."],
  }),
  written({
    id: "cp-cycle-line",
    concept: "design.coupling",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ab-coupling",
    prompt:
      "This project has a cycle of imports. Removing one module's name from one list breaks it. On which line of the code is the import that, removed, leaves no cycle and keeps the most other imports?",
    question: { kind: "number", code: CYCLE },
    key: { kind: "number", value: 5 },
    explanation:
      "The cycle is routes, views, auth, routes. Removing any one of its three edges breaks it: routes' import of views on line 3, views' import of auth on line 4, or auth's import of routes on line 5. auth needing routes is the odd one out, since a login module should not depend on the pages that use it, and line 5 holds nothing else, so removing it keeps every other import.",
    hints: [
      "Find the cycle first: follow the lists until you come back.",
      "Which of the cycle's lines holds only the import that closes it?",
    ],
  }),
  written({
    id: "cp-shallow",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "ab-deep",
    prompt:
      "A module's interface is nearly as complicated as what it does, so using it saves its callers little. What kind of module is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "shallow", accept: ["a shallow module", "shallow module"] },
    wrong: ["deep", "cohesive", "coupled"],
    explanation:
      "A shallow module costs nearly as much to learn as it gives. A deep one hides much behind a small interface.",
    hints: ["Picture it as a rectangle: top edge the interface, area what it does.", "The opposite of deep."],
  }),
  written({
    id: "cp-leakage",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "ab-deep",
    prompt:
      "`export.py` writes checkpoints in a byte layout of its own, and `serve.py` reads them by unpacking the same bytes itself. What is a design decision known in two modules like this called?",
    question: { kind: "word" },
    key: { kind: "word", expected: "information leakage", accept: ["leakage", "leaked information"] },
    wrong: ["pass-through", "low cohesion", "dependency injection"],
    explanation:
      "Information leakage: the byte layout is one decision, known in two places, so both change together. Putting the reading beside the writing, in one module, keeps the decision in one place.",
    hints: ["The decision has leaked out of one module into another.", "Two words, the second about leaking."],
  }),
  written({
    id: "cp-pass-through-count",
    concept: "design.coupling",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ab-deep",
    prompt:
      "A pass-through method only calls another method with the same arguments and returns its result. How many of `Store`'s methods, apart from `__init__`, are pass-through methods of the dictionary it keeps?",
    question: { kind: "number", code: STORE },
    key: { kind: "number", value: 2 },
    wrong: ["3", "5", "1"],
    explanation:
      "get and keys only forward to the dictionary's own get and keys: 2. put is close, but it uses item assignment rather than a method; newest and expire each do work of their own, sorting by time and deleting old rows.",
    hints: [
      "Which methods add nothing to the dictionary's own method?",
      "put uses square brackets, not a method of the same name.",
    ],
  }),
  written({
    id: "cp-depends",
    concept: "design.coupling",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ab-coupling",
    prompt: [
      "A project's imports are a dictionary from each module's name to the list of modules it imports.",
      "Write `depends_on(imports, module)`, which returns the set of other modules `module` depends on, directly or through others, and `on_cycles(imports)`, which returns the set of modules that lie on a cycle of imports, that is, that depend on themselves. A module may be named in a list without a key of its own: it imports nothing.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "graph.py",
      starterCode:
        "def depends_on(imports, module):\n    return set()\n\n\ndef on_cycles(imports):\n    return set()\n",
      tests: `PROJECT = {
    "train": ["models", "data"],
    "models": ["layers", "config"],
    "layers": ["config"],
    "data": ["config", "tokenizer"],
    "config": [],
}


def test_direct_and_through_others():
    expect_equal(depends_on(PROJECT, "train"), {"models", "data", "layers", "config", "tokenizer"})
    expect_equal(depends_on(PROJECT, "layers"), {"config"})


def test_nothing_imported():
    expect_equal(depends_on(PROJECT, "config"), set())
    expect_equal(depends_on(PROJECT, "tokenizer"), set())


def test_no_cycles():
    expect_equal(on_cycles(PROJECT), set())


def test_a_cycle():
    graph = {"a": ["b"], "b": ["c"], "c": ["a", "d"], "d": [], "e": ["a"]}
    expect_equal(on_cycles(graph), {"a", "b", "c"})
    expect_equal(depends_on(graph, "e"), {"a", "b", "c", "d"})


def test_not_itself_unless_on_a_cycle():
    graph = {"x": ["y"], "y": ["x"]}
    expect_equal(depends_on(graph, "x"), {"y"})
    expect_equal(on_cycles(graph), {"x", "y"})
`,
    },
    solution: `def _reach(imports, start):
    seen = set()
    todo = list(imports.get(start, []))
    while todo:
        m = todo.pop()
        if m not in seen:
            seen.add(m)
            todo.extend(imports.get(m, []))
    return seen


def depends_on(imports, module):
    return _reach(imports, module) - {module}


def on_cycles(imports):
    return {m for m in imports if m in _reach(imports, m)}
`,
    hints: [
      "Walk the graph from the module's own imports, keeping a set of modules seen.",
      "A module is on a cycle when the walk from it comes back to it.",
      "imports.get(m, []) handles a module with no key of its own.",
    ],
  }),
  written({
    id: "cp-settings",
    concept: "design.coupling",
    mode: "reasoning",
    difficulty: 1,
    slot: "ab-deep",
    prompt: [
      "Write a deep module: `Settings(text)`, with one method, `get(key, default=None)`, that hides everything about the settings file it is given as text.",
      "Each line is `key = value`, with any spaces around the key and the value. Blank lines, and lines whose first character other than a space is `#`, are skipped. `get` returns the value as an `int` if it is a whole number such as `-3`, as a `float` if `float()` reads it, as `True` or `False` for `true` or `false` in any case, and otherwise as text; for a key the file does not have, it returns `default`. A later line with the same key wins.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "settings.py",
      starterCode:
        "class Settings:\n    def __init__(self, text):\n        pass\n\n    def get(self, key, default=None):\n        return default\n",
      tests: `TEXT = """
# training run
steps = 1000
lr=0.003
  name =  small model
shuffle = True
debug = false

warmup = -3
steps = 2000
"""


def test_whole_numbers():
    s = Settings(TEXT)
    expect_equal(s.get("steps"), 2000)
    expect_equal(s.get("warmup"), -3)


def test_floats_and_text():
    s = Settings(TEXT)
    expect_equal(s.get("lr"), 0.003)
    expect_equal(s.get("name"), "small model")


def test_booleans():
    s = Settings(TEXT)
    expect_equal(s.get("shuffle"), True)
    expect_equal(s.get("debug"), False)


def test_missing_and_default():
    s = Settings(TEXT)
    expect_equal(s.get("seed"), None)
    expect_equal(s.get("seed", 7), 7)


def test_comments_are_not_keys():
    s = Settings("  # x = 1\\ny = 2\\n")
    expect_equal(s.get("# x"), None)
    expect_equal(s.get("y"), 2)
`,
    },
    solution: `class Settings:
    def __init__(self, text):
        self._values = {}
        for line in text.splitlines():
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            key, _, value = stripped.partition("=")
            self._values[key.strip()] = self._convert(value.strip())

    @staticmethod
    def _convert(value):
        if value.lower() in ("true", "false"):
            return value.lower() == "true"
        try:
            return int(value)
        except ValueError:
            pass
        try:
            return float(value)
        except ValueError:
            return value

    def get(self, key, default=None):
        return self._values.get(key, default)
`,
    hints: [
      "Parse the whole text once, in __init__, into a dictionary kept under an underscore name.",
      "partition('=') splits a line at its first equals sign.",
      "Try int before float, and check for true and false before either.",
    ],
  }),
  written({
    id: "cp-row-codec",
    concept: "design.coupling",
    mode: "reasoning",
    difficulty: 1,
    slot: "ab-deep",
    prompt: [
      "Two modules wrote and read rows of a file each in their own way, and broke whenever a field held a comma. Put the format in one place: write `encode_row(fields)`, which turns a list of strings into one line of text without a newline, and `decode_row(line)`, which turns such a line back into the same list.",
      "Fields are separated by commas. A comma inside a field is written as `\\,` and a backslash as `\\\\`, so that `decode_row(encode_row(fields)) == fields` for any list of strings, empty strings included.",
    ].join("\n\n"),
    question: {
      kind: "code",
      fileName: "rows.py",
      starterCode:
        'def encode_row(fields):\n    return ",".join(fields)\n\n\ndef decode_row(line):\n    return line.split(",")\n',
      tests: `def test_plain_fields():
    expect_equal(encode_row(["a", "b", "c"]), "a,b,c")
    expect_equal(decode_row("a,b,c"), ["a", "b", "c"])


def test_a_comma_inside_a_field():
    expect_equal(encode_row(["Pune, India", "7"]), "Pune\\\\, India,7")
    expect_equal(decode_row(encode_row(["Pune, India", "7"])), ["Pune, India", "7"])


def test_backslashes():
    fields = ["C:\\\\data\\\\", "x,y", "\\\\,"]
    expect_equal(decode_row(encode_row(fields)), fields)


def test_empty_fields():
    for fields in [[""], ["", ""], ["a", "", "b"]]:
        expect_equal(decode_row(encode_row(fields)), fields)


def test_no_newline():
    expect_equal("\\n" in encode_row(["a", "b"]), False)
`,
    },
    solution: `def encode_row(fields):
    escaped = [f.replace("\\\\", "\\\\\\\\").replace(",", "\\\\,") for f in fields]
    return ",".join(escaped)


def decode_row(line):
    fields, current = [], []
    escaping = False
    for ch in line:
        if escaping:
            current.append(ch)
            escaping = False
        elif ch == "\\\\":
            escaping = True
        elif ch == ",":
            fields.append("".join(current))
            current = []
        else:
            current.append(ch)
    fields.append("".join(current))
    return fields
`,
    hints: [
      "Escape backslashes before commas, so a backslash you add is never doubled again.",
      "Decode one character at a time, remembering whether the last one was a backslash.",
      "A field ends at a comma that is not escaped, and the last field ends with the line.",
    ],
  }),
];
