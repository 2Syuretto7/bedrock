import type { CapstoneSpec } from "./types";
/**
 * Mini-capstone for Python in depth: six programs, each marked by its
 * tests, as the module's code questions are: a word index built and
 * searched with sets, a decorator that remembers answers, a class whose
 * special methods make it behave like a built-in value, generators that
 * read a log a line at a time, an account book of classes, properties,
 * a dataclass, inheritance, exceptions of its own and a context manager,
 * and a type-hinted checker of a project's requirements and modules.
 */
export const software1: CapstoneSpec = {
  id: "software-1",
  kind: "mini",
  title: "An index, a cache, a booking, a log, an account book and a checker",
  module: "software-1",
  closes: [
    "py.sets",
    "py.hashing",
    "py.counters",
    "py.first-class",
    "py.star-args",
    "py.key-functions",
    "py.closures",
    "py.late-binding",
    "py.decorators",
    "py.decorator-tools",
    "py.classes",
    "py.class-attributes",
    "py.properties",
    "py.special-methods",
    "py.container-protocol",
    "py.dataclasses",
    "py.inheritance",
    "py.protocols",
    "py.iterators",
    "py.generators",
    "py.itertools",
    "py.context-managers",
    "py.custom-exceptions",
    "py.type-hints",
    "py.static-checking",
    "py.modules-packages",
    "py.environments",
  ],
  minutes: 160,
  dek: "Write a word index that searches with sets, a decorator that remembers answers and counts its hits, a class for bookings that print, sort, hash and overlap like built-in values, generators that read a log a line at a time, an account book that takes a failed batch back, and a type-hinted checker of a project's requirements and modules.",
  brief: [
    "This mini-capstone closes the Python in depth module. It asks you to write, unaided, six programs that use what the module taught: sets, counters and what makes a value hashable, functions as values, key functions and functions that take any number of arguments, closures and decorators, classes with class attributes, properties, special methods and dataclasses, inheritance and protocols, iterators, generators and itertools, context managers and exceptions of your own, type hints and what a type checker reports, and modules, packages and the versions a project needs.",
    "There are six parts:",
    [
      "1. **A word index.** Documents indexed by their words with sets, searched by intersection, ranked with a sort key, and grouped by the frozenset of their words.",
      "2. **Functions that make functions.** `compose`, which takes any number of functions, and `memo`, a decorator that remembers answers and counts how often it could.",
      "3. **A booking.** A class for a booking in one day, with the special methods that let it print, compare, sort, hash and overlap like a built-in value.",
      "4. **A lazy log reader.** Generators that parse, filter and group a log a line at a time, and an iterator that can look one item ahead.",
      "5. **An account book.** Accounts and savings accounts with a balance worked out from frozen entries, errors of their own, and a context manager that takes back a batch of entries when it fails.",
      "6. **A requirements checker.** Type-hinted functions that read version specifiers and a pyproject.toml, find the newest version allowed, fix what a type checker reports, and list the modules a project's files make.",
    ].join("\n"),
    "Set aside about two hours and forty minutes. Your programs save as you write, so you can leave and come back. **Run tests** checks a part as often as you like. The tests call your functions and classes directly, so each must have exactly the name and parameters the part asks for.",
    "**How it is marked.** Submitting runs every part's tests again. It passes when every part passes.",
    "**If it does not pass yet.** You see which tests failed, and can submit twice more. After three tries it opens again three days later. The ideas behind a failed part come back in your reviews.",
    "**Help.** The tutor gives hints only, never code.",
  ].join("\n\n"),
  parts: [
    {
      id: "index",
      title: "A word index",
      prompt: [
        "Documents come as a dictionary from each document's name to its text. A word is anything `split()` gives, put in lower case. Define four functions.",
        "`build_index(docs)` returns a dictionary from each word to the set of names of the documents it appears in.",
        "`search(index, words)` takes an index and a list of words, in any case, and returns the set of names of the documents that contain every one of the words: an empty set when a word is in none of them, or when the list is empty. It must not change the index, nor hand back a set the index holds.",
        "`rank(index, words)` returns a list of the names of the documents that contain at least one of the words: those that contain more of the different words first, and those that tie in order of name. A word given twice, in any case, counts once.",
        "`twins(docs)` finds the documents that use exactly the same words, whatever their order, case and repeats. It returns a list of groups, each a sorted list of the names of two or more such documents, with the groups in sorted order.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "index.py",
        starterCode: `def build_index(docs):
    return {}


def search(index, words):
    return set()


def rank(index, words):
    return []


def twins(docs):
    return []
`,
        tests: `DOCS = {
    "a.txt": "the cat sat on the mat",
    "b.txt": "The dog sat",
    "c.txt": "mat on the cat sat",
    "d.txt": "a dog and a cat",
}


def test_build_index():
    index = build_index(DOCS)
    expect_equal(index["the"], {"a.txt", "b.txt", "c.txt"})
    expect_equal(index["dog"], {"b.txt", "d.txt"})
    expect_equal(index["a"], {"d.txt"})
    expect_equal(sorted(index), ["a", "and", "cat", "dog", "mat", "on", "sat", "the"])
    expect_equal(build_index({}), {})


def test_search():
    index = build_index(DOCS)
    expect_equal(search(index, ["cat", "sat"]), {"a.txt", "c.txt"})
    expect_equal(search(index, ["Dog"]), {"b.txt", "d.txt"})
    expect_equal(search(index, ["cat", "zebra"]), set())
    expect_equal(search(index, []), set())


def test_search_leaves_the_index_alone():
    index = build_index(DOCS)
    found = search(index, ["dog"])
    found.add("z.txt")
    expect_equal(index["dog"], {"b.txt", "d.txt"})
    search(index, ["cat", "dog"])
    expect_equal(index["cat"], {"a.txt", "c.txt", "d.txt"})


def test_rank():
    index = build_index(DOCS)
    expect_equal(rank(index, ["dog", "sat", "the"]), ["b.txt", "a.txt", "c.txt", "d.txt"])
    expect_equal(rank(index, ["cat", "CAT", "dog"]), ["d.txt", "a.txt", "b.txt", "c.txt"])
    expect_equal(rank(index, ["zebra"]), [])


def test_twins():
    expect_equal(twins(DOCS), [["a.txt", "c.txt"]])
    more = dict(DOCS)
    more["e.txt"] = "sat THE dog dog"
    expect_equal(twins(more), [["a.txt", "c.txt"], ["b.txt", "e.txt"]])
    expect_equal(twins({"x.txt": "hi"}), [])
`,
        concepts: ["py.sets", "py.hashing", "py.counters", "py.first-class", "py.key-functions"],
      },
      solution: `def build_index(docs):
    index = {}
    for name, text in docs.items():
        for word in text.lower().split():
            index.setdefault(word, set()).add(name)
    return index


def search(index, words):
    found = None
    for word in words:
        names = index.get(word.lower(), set())
        found = set(names) if found is None else found & names
    return found if found is not None else set()


def rank(index, words):
    counts = {}
    for word in {w.lower() for w in words}:
        for name in index.get(word, set()):
            counts[name] = counts.get(name, 0) + 1
    return sorted(counts, key=lambda name: (-counts[name], name))


def twins(docs):
    groups = {}
    for name, text in docs.items():
        groups.setdefault(frozenset(text.lower().split()), []).append(name)
    return sorted(sorted(names) for names in groups.values() if len(names) > 1)
`,
    },
    {
      id: "tools",
      title: "Functions that make functions",
      prompt: [
        "Define two functions that make functions.",
        "`compose(*functions)` takes any number of functions of one argument and returns one function of one argument that applies them from right to left: `compose(f, g, h)(x)` is `f(g(h(x)))`. With no functions, it returns its argument unchanged.",
        "`memo(f)` is a decorator. The function it returns gives the same answers as `f`, but keeps each answer in a cache of its own and answers a call it has seen before from the cache, without calling `f`. Two calls are the same when they have the same positional arguments and the same keyword arguments, in any order. A call with an argument that cannot be hashed, such as a list, calls `f` every time and is counted as neither a hit nor a miss.",
        "The function `memo` returns has three attributes: `hits`, how many calls the cache answered; `misses`, how many called `f` and kept its answer; and `clear`, a function that empties the cache and sets both counts back to 0 when called as `clear()`. A function is an object, so `wrapper.hits = 0` gives the function `wrapper` an attribute, which its body can change with `wrapper.hits += 1`. It keeps `f`'s name and docstring, as `functools.wraps` does.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "tools.py",
        starterCode: `import functools


def compose(*functions):
    def composed(x):
        return x

    return composed


def memo(f):
    return f
`,
        tests: `def test_compose():
    inc = lambda x: x + 1
    double = lambda x: x * 2
    expect_equal(compose(inc, double)(5), 11)
    expect_equal(compose(double, inc)(5), 12)
    expect_equal(compose(str, abs, inc)(-4), "3")
    expect_equal(compose(inc)(1), 2)
    expect_equal(compose()(7), 7)


def test_memo_answers_from_its_cache():
    calls = []

    @memo
    def square(x):
        calls.append(x)
        return x * x

    expect_equal([square(3), square(4), square(3), square(3)], [9, 16, 9, 9])
    expect_equal(calls, [3, 4])
    expect_equal((square.hits, square.misses), (2, 2))


def test_memo_keyword_arguments():
    calls = []

    @memo
    def area(w, h=1, unit="m"):
        calls.append((w, h, unit))
        return f"{w * h} {unit}"

    expect_equal(area(2, h=3, unit="cm"), "6 cm")
    expect_equal(area(2, unit="cm", h=3), "6 cm")
    expect_equal(area(2, h=4), "8 m")
    expect_equal(len(calls), 2)
    expect_equal((area.hits, area.misses), (1, 2))


def test_memo_unhashable_arguments():
    @memo
    def total(xs):
        return sum(xs)

    expect_equal([total([1, 2]), total([1, 2])], [3, 3])
    expect_equal((total.hits, total.misses), (0, 0))
    expect_equal([total((1, 2)), total((1, 2))], [3, 3])
    expect_equal((total.hits, total.misses), (1, 1))


def test_each_function_has_its_own_cache():
    @memo
    def plus_one(x):
        return x + 1

    @memo
    def plus_two(x):
        return x + 2

    expect_equal((plus_one(1), plus_two(1), plus_one(1)), (2, 3, 2))
    expect_equal((plus_one.hits, plus_one.misses, plus_two.hits, plus_two.misses), (1, 1, 0, 1))


def test_memo_keeps_the_name_and_clears():
    @memo
    def fib(n):
        "The nth Fibonacci number."
        return n if n < 2 else fib(n - 1) + fib(n - 2)

    expect_equal(fib(30), 832040)
    expect_equal((fib.hits, fib.misses), (28, 31))
    expect_equal((fib.__name__, fib.__doc__), ("fib", "The nth Fibonacci number."))
    fib.clear()
    expect_equal((fib.hits, fib.misses), (0, 0))
    expect_equal(fib(2), 1)
    expect_equal((fib.hits, fib.misses), (0, 3))
`,
        concepts: [
          "py.first-class",
          "py.star-args",
          "py.closures",
          "py.decorators",
          "py.decorator-tools",
          "py.hashing",
        ],
      },
      solution: `import functools


def compose(*functions):
    def composed(x):
        for f in reversed(functions):
            x = f(x)
        return x

    return composed


def memo(f):
    cache = {}

    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        key = (args, tuple(sorted(kwargs.items())))
        try:
            hash(key)
        except TypeError:
            return f(*args, **kwargs)
        if key in cache:
            wrapper.hits += 1
            return cache[key]
        wrapper.misses += 1
        answer = f(*args, **kwargs)
        cache[key] = answer
        return answer

    def clear():
        cache.clear()
        wrapper.hits = 0
        wrapper.misses = 0

    wrapper.hits = 0
    wrapper.misses = 0
    wrapper.clear = clear
    return wrapper
`,
    },
    {
      id: "booking",
      title: "A booking",
      prompt: [
        "A booking holds a room for part of one day. Define a class `Booking`, made as `Booking(start, end)` from two whole numbers of minutes after midnight, which it keeps as the attributes `start` and `end`. It raises ValueError unless `0 <= start < end <= 1440`. Give it special methods so that it behaves like a built-in value:",
        "- `repr(b)` is `Booking(540, 630)`, and `str(b)` is its clock times, `09:00-10:30`, with two digits each for the hours and the minutes.\n- `len(b)` is its length in minutes, and `m in b`, which calls the special method `__contains__(self, m)`, asks whether minute `m` is booked: from `start` up to, but not including, `end`.\n- Two bookings are equal when they have the same start and the same end, and a booking is never equal to anything that is not a booking. Equal bookings have the same hash, so bookings can go in a set and be the keys of a dictionary.\n- `a < b` orders bookings by their start, and then by their end, so that a list of them can be sorted.\n- `a & b`, which calls the special method `__and__(self, other)`, is their overlap, as a new booking, or None when they do not overlap. Two bookings that only touch, one ending as the other starts, do not overlap.",
        "Then define `clashes(bookings)`. For every two bookings at different places in the list that overlap, it finds their overlap, and it returns these overlaps sorted, each different one once.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "booking.py",
        starterCode: `class Booking:
    def __init__(self, start, end):
        self.start = start
        self.end = end


def clashes(bookings):
    return []
`,
        tests: `def test_make_and_show():
    b = Booking(540, 630)
    expect_equal((b.start, b.end), (540, 630))
    expect_equal(repr(b), "Booking(540, 630)")
    expect_equal(str(b), "09:00-10:30")
    expect_equal(str(Booking(0, 1440)), "00:00-24:00")
    expect_equal(str([Booking(65, 70)]), "[Booking(65, 70)]")


def test_bad_bookings():
    for start, end in [(600, 600), (600, 540), (-5, 30), (1400, 1441)]:
        with expect_raises(ValueError):
            Booking(start, end)


def test_length_and_minutes():
    b = Booking(540, 630)
    expect_equal(len(b), 90)
    expect_equal([539 in b, 540 in b, 600 in b, 629 in b, 630 in b], [False, True, True, True, False])


def test_equal_and_hashable():
    expect_equal(Booking(60, 120) == Booking(60, 120), True)
    expect_equal(Booking(60, 120) != Booking(60, 121), True)
    expect_equal(Booking(60, 120) == (60, 120), False)
    expect_equal(len({Booking(60, 120), Booking(60, 120), Booking(0, 30)}), 2)
    rooms = {Booking(60, 120): "Lab"}
    expect_equal(rooms[Booking(60, 120)], "Lab")


def test_order():
    day = [Booking(600, 660), Booking(540, 700), Booking(540, 600)]
    expect_equal(sorted(day), [Booking(540, 600), Booking(540, 700), Booking(600, 660)])
    expect_equal(min(day), Booking(540, 600))


def test_overlap():
    expect_equal(Booking(540, 630) & Booking(600, 700), Booking(600, 630))
    expect_equal(Booking(600, 700) & Booking(540, 630), Booking(600, 630))
    expect_equal(Booking(0, 1440) & Booking(60, 90), Booking(60, 90))
    expect_equal(Booking(540, 600) & Booking(600, 660) is None, True)
    expect_equal(Booking(540, 600) & Booking(700, 760) is None, True)


def test_clashes():
    day = [Booking(540, 630), Booking(600, 700), Booking(660, 720), Booking(800, 860), Booking(540, 630)]
    expect_equal(clashes(day), [Booking(540, 630), Booking(600, 630), Booking(660, 700)])
    expect_equal(clashes([Booking(0, 60), Booking(60, 120)]), [])
    expect_equal(clashes([]), [])
`,
        concepts: ["py.classes", "py.special-methods", "py.hashing", "py.protocols"],
      },
      solution: `class Booking:
    def __init__(self, start, end):
        if not 0 <= start < end <= 1440:
            raise ValueError("a booking must start before it ends, within one day")
        self.start = start
        self.end = end

    def __repr__(self):
        return f"Booking({self.start}, {self.end})"

    def __str__(self):
        return f"{clock(self.start)}-{clock(self.end)}"

    def __len__(self):
        return self.end - self.start

    def __contains__(self, minute):
        return self.start <= minute < self.end

    def __eq__(self, other):
        if not isinstance(other, Booking):
            return False
        return (self.start, self.end) == (other.start, other.end)

    def __hash__(self):
        return hash((self.start, self.end))

    def __lt__(self, other):
        return (self.start, self.end) < (other.start, other.end)

    def __and__(self, other):
        start = max(self.start, other.start)
        end = min(self.end, other.end)
        if start < end:
            return Booking(start, end)
        return None


def clock(minutes):
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def clashes(bookings):
    found = set()
    for i, first in enumerate(bookings):
        for second in bookings[i + 1 :]:
            overlap = first & second
            if overlap is not None:
                found.add(overlap)
    return sorted(found)
`,
    },
    {
      id: "logs",
      title: "A lazy log reader",
      prompt: [
        "Each line of a log is a level, a space and a message, such as `ERROR disk full`. A log can be too large to hold at once, so everything here must work a line at a time and read no further than it needs to: the tests hand your functions sources that fail if they are read too far.",
        'Define three generator functions. `parse(lines)` takes any iterable of lines and, for each, trims the spaces and newline from both ends and yields a pair `(level, message)`: the level is everything before the first space, the message everything after it. It skips blank lines and lines that start with `#`. `only(records, level)` yields the pairs whose level is `level`. `runs(records)` yields a pair `(level, count)` for each run of pairs in a row with the same level: pairs with the levels `INFO`, `INFO` and `ERROR` give `("INFO", 2)` and then `("ERROR", 1)`.',
        "Then define a class `Peekable`: an iterator, made as `Peekable(iterable)` from any iterable, that gives the same items in the same order and can look one ahead. `p.peek()` returns the next item without taking it, so that `next(p)` still gives it, or None when there are no more. It reads an item from the iterable only when `next` or `peek` needs it.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "logs.py",
        starterCode: `def parse(lines):
    return []


def only(records, level):
    return []


def runs(records):
    return []


class Peekable:
    def __init__(self, iterable):
        self.items = iter(iterable)

    def peek(self):
        return None
`,
        tests: `LOG = [
    "# written by the nightly job\\n",
    "INFO start\\n",
    "INFO loading config\\n",
    "\\n",
    "ERROR disk full\\n",
    "ERROR disk full\\n",
    "WARN retrying in 5 s\\n",
    "INFO done\\n",
]


def fails_after(items):
    yield from items
    raise RuntimeError("read further than it needed to")


def test_parse():
    expect_equal(
        list(parse(LOG)),
        [
            ("INFO", "start"),
            ("INFO", "loading config"),
            ("ERROR", "disk full"),
            ("ERROR", "disk full"),
            ("WARN", "retrying in 5 s"),
            ("INFO", "done"),
        ],
    )
    expect_equal(list(parse([])), [])


def test_only_and_runs():
    expect_equal(list(only(parse(LOG), "ERROR")), [("ERROR", "disk full"), ("ERROR", "disk full")])
    expect_equal(list(only(parse(LOG), "DEBUG")), [])
    expect_equal(list(runs(parse(LOG))), [("INFO", 2), ("ERROR", 2), ("WARN", 1), ("INFO", 1)])
    expect_equal(list(runs([])), [])


def test_each_is_an_iterator():
    for it in [parse(LOG), only(parse(LOG), "INFO"), runs(parse(LOG))]:
        expect_equal(iter(it) is it, True)
        expect_equal(next(it)[0], "INFO")
    lines = parse(LOG)
    expect_equal(len(list(lines)), 6)
    expect_equal(list(lines), [])


def test_each_reads_only_what_it_needs():
    expect_equal(next(parse(fails_after(["", "INFO a"]))), ("INFO", "a"))
    expect_equal(next(only(fails_after([("INFO", "a"), ("ERROR", "b")]), "ERROR")), ("ERROR", "b"))
    expect_equal(next(runs(fails_after([("INFO", "a"), ("INFO", "b"), ("ERROR", "c")]))), ("INFO", 2))
    expect_equal(next(only(parse(fails_after(["INFO a", "ERROR b"])), "ERROR")), ("ERROR", "b"))


def test_peekable():
    p = Peekable(parse(LOG))
    expect_equal(iter(p) is p, True)
    expect_equal(p.peek(), ("INFO", "start"))
    expect_equal(p.peek(), ("INFO", "start"))
    expect_equal(next(p), ("INFO", "start"))
    expect_equal(next(p), ("INFO", "loading config"))
    expect_equal(p.peek(), ("ERROR", "disk full"))
    expect_equal(len(list(p)), 4)
    expect_equal(p.peek(), None)
    with expect_raises(StopIteration):
        next(p)


def test_peekable_reads_only_what_it_needs():
    p = Peekable(fails_after([1, 2]))
    expect_equal(p.peek(), 1)
    expect_equal([next(p), next(p)], [1, 2])
    expect_equal(Peekable([]).peek(), None)
`,
        concepts: ["py.iterators", "py.generators", "py.itertools"],
      },
      solution: `def parse(lines):
    for line in lines:
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        level, _, message = line.partition(" ")
        yield level, message


def only(records, level):
    for record in records:
        if record[0] == level:
            yield record


def runs(records):
    current, count = None, 0
    for level, _ in records:
        if count and level == current:
            count += 1
        else:
            if count:
                yield current, count
            current, count = level, 1
    if count:
        yield current, count


class Peekable:
    def __init__(self, iterable):
        self.items = iter(iterable)
        self.waiting = []

    def __iter__(self):
        return self

    def __next__(self):
        if self.waiting:
            return self.waiting.pop()
        return next(self.items)

    def peek(self):
        if not self.waiting:
            try:
                self.waiting.append(next(self.items))
            except StopIteration:
                return None
        return self.waiting[0]
`,
    },
    {
      id: "ledger",
      title: "An account book",
      prompt: [
        "Money is kept as a whole number of paise. Define the following, in one file.",
        "`LedgerError`, an exception class for everything that goes wrong in the book, and `Overdrawn`, a kind of LedgerError, raised when a withdrawal would take an account below what it allows. An Overdrawn error is made as `Overdrawn(wanted, balance)` and keeps both as attributes of those names, and its message, what `str` gives, reads `wanted 500, have 300` for those numbers.",
        "`Entry`, a dataclass that cannot be changed once made, with the fields `what: str` and `paise: int`: a deposit's paise are positive, a withdrawal's negative. Entries with the same fields are equal and can be put in a set.",
        '`Account`, made as `Account(owner)`. `deposit(paise)` and `withdraw(paise)` each add an Entry, `"deposit"` or `"withdraw"`, and raise ValueError for an amount of 0 or less. `withdraw` raises Overdrawn, adding nothing, when the balance would fall below 0. `balance` is a property, the sum of the entries, which cannot be assigned to. `len(account)` is the number of entries, and a for loop over an account gives its entries in order. The class attribute `Account.opened` counts every account made, of any kind.',
        "`Savings`, a kind of Account that keeps a minimum, made as `Savings(owner, minimum)`. Its `withdraw` raises Overdrawn when the balance would fall below the minimum, and otherwise withdraws as an Account does, through `super()`.",
        "`batch(account)`, a context manager. The deposits and withdrawals made in a with block on it all stand if the block ends normally; if the block raises, every entry made inside it is taken back, and the error goes on.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "ledger.py",
        starterCode: `from contextlib import contextmanager
from dataclasses import dataclass


class LedgerError(Exception):
    pass


class Overdrawn(LedgerError):
    pass


@dataclass
class Entry:
    what: str
    paise: int


class Account:
    def __init__(self, owner):
        self.owner = owner


class Savings(Account):
    pass


@contextmanager
def batch(account):
    yield account
`,
        tests: `def test_entries_and_balance():
    a = Account("Asha")
    a.deposit(500)
    a.withdraw(200)
    expect_equal(a.balance, 300)
    expect_equal(len(a), 2)
    expect_equal([e.paise for e in a], [500, -200])
    expect_equal(list(a)[0], Entry("deposit", 500))
    with expect_raises(AttributeError):
        a.balance = 10
    with expect_raises(ValueError):
        a.deposit(0)
    with expect_raises(ValueError):
        a.withdraw(-5)


def test_entry_is_a_value():
    e = Entry("deposit", 100)
    expect_equal(e, Entry("deposit", 100))
    expect_equal(len({e, Entry("deposit", 100), Entry("withdraw", -100)}), 2)
    with expect_raises(AttributeError):
        e.paise = 5
    expect_equal(Entry.__annotations__, {"what": str, "paise": int})


def test_overdrawn():
    a = Account("Ravi")
    a.deposit(300)
    try:
        a.withdraw(500)
    except Overdrawn as error:
        expect_equal((error.wanted, error.balance), (500, 300))
        expect_equal(str(error), "wanted 500, have 300")
        expect_equal(isinstance(error, LedgerError), True)
    else:
        raise AssertionError("withdraw(500) from 300 should raise Overdrawn")
    expect_equal((a.balance, len(a)), (300, 1))


def test_savings():
    s = Savings("Mira", 1000)
    s.deposit(1500)
    s.withdraw(500)
    with expect_raises(Overdrawn):
        s.withdraw(1)
    expect_equal((s.balance, len(s)), (1000, 2))
    expect_equal(isinstance(s, Account), True)
    with expect_raises(ValueError):
        s.withdraw(-5)


def test_opened_counts_every_account():
    before = Account.opened
    Account("Kiran")
    Savings("Zoya", 0)
    expect_equal(Account.opened, before + 2)


def test_batch():
    a = Account("Dev")
    a.deposit(100)
    with batch(a):
        a.deposit(50)
        a.withdraw(30)
    expect_equal((a.balance, len(a)), (120, 3))
    try:
        with batch(a):
            a.deposit(1000)
            a.withdraw(2000)
    except Overdrawn:
        pass
    expect_equal((a.balance, len(a)), (120, 3))
    with expect_raises(KeyError):
        with batch(a):
            a.deposit(5)
            raise KeyError("stop")
    expect_equal((a.balance, len(a)), (120, 3))
`,
        concepts: [
          "py.classes",
          "py.class-attributes",
          "py.properties",
          "py.container-protocol",
          "py.dataclasses",
          "py.inheritance",
          "py.custom-exceptions",
          "py.context-managers",
        ],
      },
      solution: `from contextlib import contextmanager
from dataclasses import dataclass


class LedgerError(Exception):
    pass


class Overdrawn(LedgerError):
    def __init__(self, wanted, balance):
        super().__init__(f"wanted {wanted}, have {balance}")
        self.wanted = wanted
        self.balance = balance


@dataclass(frozen=True)
class Entry:
    what: str
    paise: int


class Account:
    opened = 0

    def __init__(self, owner):
        self.owner = owner
        self.entries = []
        Account.opened += 1

    @property
    def balance(self):
        return sum(e.paise for e in self.entries)

    def deposit(self, paise):
        if paise <= 0:
            raise ValueError("a deposit must be more than 0")
        self.entries.append(Entry("deposit", paise))

    def withdraw(self, paise):
        if paise <= 0:
            raise ValueError("a withdrawal must be more than 0")
        if self.balance - paise < 0:
            raise Overdrawn(paise, self.balance)
        self.entries.append(Entry("withdraw", -paise))

    def __len__(self):
        return len(self.entries)

    def __iter__(self):
        return iter(self.entries)


class Savings(Account):
    def __init__(self, owner, minimum):
        super().__init__(owner)
        self.minimum = minimum

    def withdraw(self, paise):
        if paise > 0 and self.balance - paise < self.minimum:
            raise Overdrawn(paise, self.balance)
        super().withdraw(paise)


@contextmanager
def batch(account):
    kept = len(account)
    try:
        yield account
    except BaseException:
        del account.entries[kept:]
        raise
`,
    },
    {
      id: "checker",
      title: "A requirements checker",
      prompt: [
        "A tool checks a project's requirements against the versions published, and lists its modules. Every function has the type hints the starter code gives it, and the tests read them.",
        '`version(text)` turns `"1.10.2"` into `(1, 10, 2)`.',
        "`clause(text)` turns one clause of a specifier, such as `>=1.26` or `~=2.31`, with or without spaces round it, into a function that takes a version and says whether it meets the clause. It handles `==`, `!=`, `>=`, `<=`, `>`, `<` and `~=`, where `~=1.4.2` means at least 1.4.2 and still 1.4.anything, and `~=1.4` at least 1.4 and still 1.anything. Versions compare as tuples of numbers, the shorter padded with zeros, so `2.0` and `2.0.0` are equal. Any other operator raises ValueError.",
        "`allows(spec, version)` is True when the version meets every clause of a specifier, the clauses separated by commas. Make the function for each clause first, then use them; an empty specifier allows any version.",
        '`newest(spec, versions)` returns the newest of the versions that the specifier allows, comparing them as numbers, or None when it allows none. mypy reports one error on the starter code: `Incompatible return value type (got "str | None", expected "str")  [return-value]`. Fix it.',
        '`requirements(pyproject)` reads the text of a pyproject.toml with `tomllib` and returns a dictionary from each package in its `dependencies`, its name in small letters, to its specifier, with every space taken out. A name is everything before the first character that is not a letter, a digit, `.`, `_` or `-`, so `"NumPy >= 1.26, <2"` gives `"numpy": ">=1.26,<2"`, and a requirement with no specifier gives `""`.',
        "`module_names(paths)` takes the paths of a project's files, with `/` between folders, and returns the sorted dotted names of the modules Python can import from the project's top folder: every `.py` file at the top, and every `.py` file in a package. A folder is a package when it holds an `__init__.py` and so does every folder above it, and a package's own name comes from its `__init__.py`.",
      ].join("\n\n"),
      answer: {
        kind: "code",
        fileName: "checker.py",
        starterCode: `import tomllib
from collections.abc import Callable


def version(text: str) -> tuple[int, ...]:
    return ()


def clause(text: str) -> Callable[[str], bool]:
    return lambda v: True


def allows(spec: str, version: str) -> bool:
    return True


def newest(spec: str, versions: list[str]) -> str:
    return max((v for v in versions if allows(spec, v)), key=version, default=None)


def requirements(pyproject: str) -> dict[str, str]:
    return {}


def module_names(paths: list[str]) -> list[str]:
    return []
`,
        tests: `import collections.abc
from typing import get_args, get_origin


def test_version():
    expect_equal(version("1.10.2"), (1, 10, 2))
    expect_equal(version("3"), (3,))


def test_clause():
    expect_equal(clause(">=1.26")("1.26.0"), True)
    expect_equal(clause(">=1.26")("1.9.9"), False)
    expect_equal(clause("<2")("1.99"), True)
    expect_equal(clause("==2.0")("2.0.0"), True)
    expect_equal(clause(" != 1.4.1 ")("1.4.1"), False)
    expect_equal(clause(">1.4")("1.4.0"), False)
    expect_equal(clause("<=1.4")("1.4.0"), True)
    expect_equal(clause("~=1.4.2")("1.4.9"), True)
    expect_equal(clause("~=1.4.2")("1.5.0"), False)
    expect_equal(clause("~=1.4")("1.9"), True)
    expect_equal(clause("~=1.4")("1.3.9"), False)
    expect_equal(clause("~=1.4")("2.0"), False)
    with expect_raises(ValueError):
        clause("=>1.0")


def test_allows():
    expect_equal(allows(">=1.26,<2", "1.26.4"), True)
    expect_equal(allows(">=1.26,<2", "2.0.0"), False)
    expect_equal(allows(">=1.26,<2", "1.25"), False)
    expect_equal(allows("!=1.5, >=1.4", "1.5"), False)
    expect_equal(allows("", "0.1"), True)


def test_newest():
    expect_equal(newest("~=2.31", ["2.30.0", "2.31.0", "2.40.1", "3.0.0", "2.9.9"]), "2.40.1")
    expect_equal(newest("", ["1.9", "1.10"]), "1.10")
    expect_equal(newest(">=5", ["1.0", "4.9"]), None)


def test_requirements():
    text = '[project]\\nname = "shop"\\ndependencies = ["NumPy >= 1.26, <2", "rich~=13.7", "tqdm"]\\n'
    expect_equal(requirements(text), {"numpy": ">=1.26,<2", "rich": "~=13.7", "tqdm": ""})
    expect_equal(requirements('[project]\\nname = "x"\\n'), {})


def test_module_names():
    paths = [
        "main.py",
        "README.md",
        "shop/__init__.py",
        "shop/prices.py",
        "shop/data/__init__.py",
        "shop/data/load.py",
        "shop/data/raw.csv",
        "shop/notes/todo.py",
        "scripts/run.py",
    ]
    expect_equal(module_names(paths), ["main", "shop", "shop.data", "shop.data.load", "shop.prices"])
    expect_equal(module_names([]), [])


def test_hints():
    expect_equal(version.__annotations__, {"text": str, "return": tuple[int, ...]})
    expect_equal(allows.__annotations__, {"spec": str, "version": str, "return": bool})
    expect_equal(newest.__annotations__, {"spec": str, "versions": list[str], "return": str | None})
    expect_equal(requirements.__annotations__, {"pyproject": str, "return": dict[str, str]})
    expect_equal(module_names.__annotations__, {"paths": list[str], "return": list[str]})
    made = clause.__annotations__["return"]
    expect_equal((get_origin(made), get_args(made)), (collections.abc.Callable, ([str], bool)))
`,
        concepts: [
          "py.type-hints",
          "py.static-checking",
          "py.environments",
          "py.modules-packages",
          "py.first-class",
          "py.late-binding",
          "py.key-functions",
        ],
      },
      solution: `import tomllib
from collections.abc import Callable

OPERATORS = ["~=", "==", "!=", ">=", "<=", ">", "<"]


def version(text: str) -> tuple[int, ...]:
    return tuple(int(part) for part in text.strip().split("."))


def padded(numbers: tuple[int, ...], size: int) -> tuple[int, ...]:
    return numbers + (0,) * (size - len(numbers))


def clause(text: str) -> Callable[[str], bool]:
    text = text.strip()
    for op in OPERATORS:
        if text.startswith(op):
            break
    else:
        raise ValueError(f"no operator I know in {text!r}")
    target = version(text[len(op) :])

    def meets(candidate: str) -> bool:
        size = max(len(target), len(version(candidate)))
        have, want = padded(version(candidate), size), padded(target, size)
        if op == "~=":
            kept = len(target) - 1
            return have >= want and have[:kept] == want[:kept]
        return {
            "==": have == want,
            "!=": have != want,
            ">=": have >= want,
            "<=": have <= want,
            ">": have > want,
            "<": have < want,
        }[op]

    return meets


def allows(spec: str, version: str) -> bool:
    checks = [clause(part) for part in spec.split(",") if part.strip()]
    return all(check(version) for check in checks)


def newest(spec: str, versions: list[str]) -> str | None:
    return max((v for v in versions if allows(spec, v)), key=version, default=None)


def requirements(pyproject: str) -> dict[str, str]:
    project = tomllib.loads(pyproject)["project"]
    found: dict[str, str] = {}
    for need in project.get("dependencies", []):
        text = need.replace(" ", "")
        cut = 0
        while cut < len(text) and (text[cut].isalnum() or text[cut] in "._-"):
            cut += 1
        found[text[:cut].lower()] = text[cut:]
    return found


def module_names(paths: list[str]) -> list[str]:
    files = set(paths)
    names = []
    for path in paths:
        if not path.endswith(".py"):
            continue
        folders = path.split("/")[:-1]
        if all("/".join(folders[: i + 1]) + "/__init__.py" in files for i in range(len(folders))):
            parts = path.removesuffix(".py").split("/")
            if parts[-1] == "__init__":
                parts.pop()
            names.append(".".join(parts))
    return sorted(names)
`,
    },
  ],
};
