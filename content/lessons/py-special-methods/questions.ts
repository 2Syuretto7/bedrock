import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Special methods and dataclasses, each served as written. */
export const questions = [
  // Special methods.
  written({
    id: "sm-str-repr",
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-print",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Temp:
    def __init__(self, c):
        self.c = c

    def __str__(self):
        return f"{self.c} degrees"

    def __repr__(self):
        return f"Temp({self.c})"

t = Temp(21)
print(t, [t])
`,
    },
    key: { kind: "output", expected: "21 degrees [Temp(21)]" },
    wrong: ["21 degrees [21 degrees]", "Temp(21) [Temp(21)]", "Temp(21) [21 degrees]"],
    explanation:
      "print shows t by its __str__: 21 degrees. A list shows its items by their __repr__, so inside the list it is Temp(21).",
    hints: ["Which method does print use for the object itself?", "Which does a list use for its items?"],
  }),
  written({
    id: "sm-eq",
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-print",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class P:
    def __init__(self, x):
        self.x = x

class Q:
    def __init__(self, x):
        self.x = x

    def __eq__(self, other):
        return self.x == other.x

print(P(1) == P(1), Q(1) == Q(1), Q(1) != Q(2))
`,
    },
    key: { kind: "output", expected: "False True True" },
    wrong: ["True True True", "False True False", "False False True"],
    explanation:
      "P has no __eq__, so == asks whether the two are one object, and they are not: False. Q compares x: True. != is the opposite of Q's ==, and 1 is not 2: True.",
    hints: ["What does == do for a class with no __eq__?", "Where does != come from?"],
  }),
  written({
    id: "sm-unhashable",
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "sm-print",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return self.name == other.name

tags = {Tag("new"), Tag("sale")}
print(len(tags))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["AttributeError", "ValueError", "KeyError"],
    explanation:
      "Defining __eq__ without __hash__ sets __hash__ to None, so a Tag cannot be hashed or kept in a set: TypeError: cannot use 'Tag' as a set element (unhashable type: 'Tag').",
    hints: ["What does a set need from each member?", "What happens to __hash__ when a class defines __eq__ alone?"],
    run: "error",
  }),
  written({
    id: "sm-playlist",
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-compare",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Playlist:
    def __init__(self, songs):
        self.songs = songs

    def __len__(self):
        return len(self.songs)

    def __add__(self, other):
        return Playlist(self.songs + other.songs)

a = Playlist(["x", "y"])
b = Playlist(["z"])
c = a + b + a
print(len(c), len(a))
`,
    },
    key: { kind: "output", expected: "5 2" },
    wrong: ["3 2", "5 5", "4 2"],
    explanation:
      "a + b is a new Playlist of x, y and z, and adding a again gives x, y, z, x and y: 5 songs. __add__ makes a new list each time, so a still has 2.",
    hints: ["What does each + return?", "Does __add__ change a?"],
  }),
  written({
    id: "sm-dataclass",
    concept: "py.dataclasses",
    version: "2",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dc-dataclass",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from dataclasses import dataclass

@dataclass
class Item:
    name: str
    price: int = 0

a = Item("pen", 10)
print(a, a == Item("pen", 10), Item("cup"))
`,
    },
    key: { kind: "output", expected: "Item(name='pen', price=10) True Item(name='cup', price=0)" },
    wrong: [
      "Item('pen', 10) True Item('cup', 0)",
      "Item(name='pen', price=10) False Item(name='cup', price=0)",
      "Item(name='pen', price=10) True Item(name='cup')",
    ],
    explanation:
      "@dataclass writes a __repr__ that names each field with the repr of its value, and an __eq__ that compares the fields, so the two pens are equal. The cup takes the default price, 0.",
    hints: ["What does the __repr__ that @dataclass writes look like?", "Does it write an __eq__?"],
  }),
  written({
    id: "sm-total-ordering",
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "sm-compare",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from functools import total_ordering

@total_ordering
class Mark:
    def __init__(self, score):
        self.score = score

    def __eq__(self, other):
        return self.score == other.score

    def __lt__(self, other):
        return self.score < other.score

a, b = Mark(70), Mark(85)
print(a <= b, a > b, a != b, max([a, b]).score)
`,
    },
    key: { kind: "output", expected: "True False True 85" },
    wrong: ["True False False 85", "False True True 70", "True True True 85"],
    explanation:
      "total_ordering writes <=, > and >= from __eq__ and __lt__, and Python gives != from __eq__. 70 <= 85 is True, 70 > 85 False, and they differ; max compares with > and finds the mark of 85.",
    hints: ["Which comparisons does total_ordering add?", "Where does != come from?"],
  }),
  written({
    id: "sm-longest-first",
    concept: "py.special-methods",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sm-compare",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Word:
    def __init__(self, text):
        self.text = text

    def __lt__(self, other):
        return len(self.text) > len(other.text)

    def __repr__(self):
        return self.text

print(sorted([Word("fig"), Word("banana"), Word("kiwi"), Word("plum")]))
`,
    },
    key: { kind: "output", expected: "[banana, kiwi, plum, fig]" },
    explanation:
      "sorted puts a before b when a < b, and this __lt__ says a word is less when it is longer, so the longest comes first. kiwi and plum are equally long, so they keep the order they came in, as the sort is stable. __repr__ shows each word without quotes.",
    hints: ["When is one Word less than another here?", "What happens to two words of the same length?"],
  }),
  written({
    id: "sm-keys",
    concept: "py.special-methods",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "sm-compare",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Key:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return self.name.lower() == other.name.lower()

    def __hash__(self):
        return hash(self.name.lower())

keys = {Key("Tab"), Key("tab"), Key("Esc"), Key("TAB"), Key("esc"), Key("Enter")}
n = len(keys)
`,
    },
    key: { kind: "number", value: 3 },
    explanation:
      "Keys are equal, and hash alike, when their names match ignoring case. So the three tabs are one member, the two escapes another, and Enter a third: 3.",
    hints: ["When are two Keys equal?", "Group the names that are equal."],
    run: { value: "n" },
  }),
  written({
    id: "sm-write-vector",
    concept: "py.special-methods",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-write",
    prompt:
      "Complete the class `Vec`, a vector with coordinates `x` and `y`, so that `+` adds two Vecs coordinate by coordinate, `v * k` multiplies each coordinate by the number `k`, `==` is true when both coordinates match, and `repr` gives text such as `Vec(1, 2)`. Then print `Vec(1, 2) + Vec(3, 4) * 2`.",
    question: {
      kind: "code",
      fileName: "vec.py",
      starterCode: `class Vec:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return self

    def __mul__(self, k):
        return self

    def __eq__(self, other):
        return False

    def __repr__(self):
        return "Vec"
`,
      tests: `def test_add_and_scale():
    expect_equal(repr(Vec(1, 2) + Vec(3, 5)), "Vec(4, 7)")
    expect_equal(repr(Vec(2, -1) * 3), "Vec(6, -3)")


def test_equality():
    expect_equal(Vec(1, 2) == Vec(1, 2), True)
    expect_equal(Vec(1, 2) == Vec(2, 1), False)
    expect_equal(Vec(1, 2) != Vec(1, 3), True)


def test_program():
    expect_equal(output(), "Vec(7, 10)\\n")
`,
    },
    solution: `class Vec:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vec(self.x + other.x, self.y + other.y)

    def __mul__(self, k):
        return Vec(self.x * k, self.y * k)

    def __eq__(self, other):
        return (self.x, self.y) == (other.x, other.y)

    def __repr__(self):
        return f"Vec({self.x}, {self.y})"


print(Vec(1, 2) + Vec(3, 4) * 2)
`,
    hints: ["Each of + and * returns a new Vec; neither changes self.", "* is worked out before +, as with numbers."],
  }),

  // Containers.
  written({
    id: "cp-len-truth",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-container",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Basket:
    def __init__(self, items):
        self.items = list(items)

    def __len__(self):
        return len(self.items)

empty = Basket([])
full = Basket("ab")
print(len(full), "yes" if empty else "no", bool(full))
`,
    },
    key: { kind: "output", expected: "2 no True" },
    wrong: ["2 yes True", "1 no True", "2 no False"],
    explanation:
      'len calls __len__, and list("ab") has 2 items. With no __bool__, Python decides whether an object is true by its __len__: an empty Basket is false and a full one true.',
    hints: ['What does list("ab") hold?', "How does Python decide whether an object with __len__ is true?"],
  }),
  written({
    id: "cp-getitem",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-container",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Deck:
    def __init__(self, cards):
        self.cards = cards

    def __getitem__(self, i):
        return self.cards[i]

d = Deck(["A", "K", "Q", "J"])
print(d[0], d[-1], d[1:3])
`,
    },
    key: { kind: "output", expected: "A J ['K', 'Q']" },
    wrong: ["A Q ['K', 'Q']", "A J ['K', 'Q', 'J']", "A J KQ"],
    explanation:
      "d[i] calls __getitem__ with i, which passes it on to the list. A slice is passed on too, as a slice object, so d[1:3] is the list's own slice.",
    hints: ["What does __getitem__ do with what it is given?", "What is a list's [1:3]?"],
  }),
  written({
    id: "cp-contains",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cp-container",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Span:
    def __init__(self, lo, hi):
        self.lo = lo
        self.hi = hi

    def __contains__(self, x):
        return self.lo <= x < self.hi

r = Span(1, 5)
print(3 in r, 5 in r, 7 not in r)
`,
    },
    key: { kind: "output", expected: "True False True" },
    wrong: ["True True True", "True False False", "False False True"],
    explanation:
      "in calls __contains__. 3 is in [1, 5), 5 is not, as the top is left out, and 7 not in r is the opposite of 7 in r.",
    hints: ["Which method does in call?", "Is the top of the span included?"],
  }),
  written({
    id: "cp-getitem-loop",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: 1,
    seconds: 50,
    slot: "cp-container",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Squares:
    def __init__(self, n):
        self.n = n

    def __getitem__(self, i):
        if i >= self.n:
            raise IndexError(i)
        return i * i

print(list(Squares(4)), 9 in Squares(4))
`,
    },
    key: { kind: "output", expected: "[0, 1, 4, 9] True" },
    wrong: ["[1, 4, 9, 16] True", "[0, 1, 4, 9] False", "[0, 1, 4, 9, 16] True"],
    explanation:
      "With no __iter__, Python loops over an object by calling __getitem__ with 0, 1, 2 and on until it raises IndexError: here 0, 1, 4 and 9. With no __contains__, in loops the same way looking for the value, and finds 9.",
    hints: [
      "How does Python loop over an object that has only __getitem__?",
      "With no __contains__, how can in answer?",
    ],
  }),
  written({
    id: "cp-no-len",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cp-container",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Shelf:
    def __init__(self, books):
        self.books = books

s = Shelf(["a", "b"])
print(len(s))
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["AttributeError", "ValueError", "NameError"],
    explanation:
      "len calls the object's __len__, and Shelf has none, though its list does: TypeError: object of type 'Shelf' has no len().",
    hints: ["Which method does len call?", "Does Shelf define it?"],
    run: "error",
  }),
  written({
    id: "cp-team",
    concept: "py.container-protocol",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cp-container",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Team:
    def __init__(self, *names):
        self.names = list(names)

    def __iter__(self):
        return iter(self.names)

    def __len__(self):
        return len(self.names)

t = Team("asha", "ravi", "mira")
n = len(t) + sum(len(name) for name in t) + ("ravi" in t)
`,
    },
    key: { kind: "number", value: 16 },
    explanation:
      "len(t) is 3. Looping over t uses __iter__, which hands out the names, of 4 letters each: 12. in has no __contains__, so it loops through the names too, finds ravi, and True counts as 1. 3 + 12 + 1 = 16.",
    hints: [
      "Which method does the loop in sum use?",
      "How does in answer without __contains__, and what is True as a number?",
    ],
    run: { value: "n" },
  }),
  written({
    id: "cp-iter-list",
    concept: "py.container-protocol",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 40,
    slot: "cp-container",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Basket:
    def __init__(self, *fruits):
        self.fruits = list(fruits)

    def __iter__(self):
        return self.fruits

for fruit in Basket("mango", "guava"):
    print(fruit)
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["AttributeError", "StopIteration", "ValueError"],
    explanation:
      "A for loop calls __iter__ and expects an iterator back, an object with __next__. A list is iterable but not an iterator, so the loop stops before printing anything: TypeError: iter() returned non-iterator of type 'list'.",
    hints: ["What must __iter__ give back?", "Does a list have a __next__ method?"],
    run: "error",
  }),
  written({
    id: "cp-grid",
    concept: "py.container-protocol",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cp-container",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Grid:
    def __init__(self):
        self.cells = {}

    def __getitem__(self, key):
        return self.cells.get(key, 0)

    def __setitem__(self, key, value):
        self.cells[key] = value

g = Grid()
g[0, 0] = 5
g[1, 2] = 3
g[0, 0] += 2
n = g[0, 0] + g[1, 2] + g[2, 2] + len(g.cells)
`,
    },
    key: { kind: "number", value: 12 },
    explanation:
      "g[0, 0] passes the tuple (0, 0) as the key. g[0, 0] += 2 reads 5 with __getitem__ and stores 7 with __setitem__. g[2, 2] was never set, so __getitem__ gives 0. Two cells are stored: 7 + 3 + 0 + 2 = 12.",
    hints: ["What key does g[0, 0] pass?", "+= calls both __getitem__ and __setitem__."],
    run: { value: "n" },
  }),
  written({
    id: "cp-write-bag",
    concept: "py.container-protocol",
    mode: "reasoning",
    difficulty: 1,
    slot: "sm-write",
    prompt:
      "Complete the class `Bag`, which holds items, each perhaps more than once. `add(item)` puts one more of the item in. `len(bag)` is how many items it holds in all, `item in bag` is True for an item added at least once, and looping over a bag gives each different item once, in the order each was first added. `bag[item]` is how many of the item it holds, 0 for one never added. Then add tea, milk and tea, and print the bag's length, whether milk is in it, its items as a list, and how many teas it holds, on one line.",
    question: {
      kind: "code",
      fileName: "bag.py",
      starterCode: `class Bag:
    def __init__(self):
        self.counts = {}

    def add(self, item):
        pass

    def __len__(self):
        return 0

    def __contains__(self, item):
        return False

    def __iter__(self):
        return iter([])

    def __getitem__(self, item):
        return 0
`,
      tests: `def test_counts():
    b = Bag()
    for x in ["a", "b", "a", "c", "a"]:
        b.add(x)
    expect_equal(len(b), 5)
    expect_equal(b["a"], 3)
    expect_equal(b["z"], 0)


def test_membership_and_order():
    b = Bag()
    for x in ["b", "a", "b"]:
        b.add(x)
    expect_equal("a" in b, True)
    expect_equal("z" in b, False)
    expect_equal(list(b), ["b", "a"])
    expect_equal(list(b), ["b", "a"])


def test_empty():
    expect_equal(len(Bag()), 0)
    expect_equal(list(Bag()), [])


def test_program():
    expect_equal(output(), "3 True ['tea', 'milk'] 2\\n")
`,
    },
    solution: `class Bag:
    def __init__(self):
        self.counts = {}

    def add(self, item):
        self.counts[item] = self.counts.get(item, 0) + 1

    def __len__(self):
        return sum(self.counts.values())

    def __contains__(self, item):
        return item in self.counts

    def __iter__(self):
        return iter(self.counts)

    def __getitem__(self, item):
        return self.counts.get(item, 0)


bag = Bag()
for item in ["tea", "milk", "tea"]:
    bag.add(item)
print(len(bag), "milk" in bag, list(bag), bag["tea"])
`,
    hints: [
      "A dictionary keeps its keys in the order they were first added.",
      "Each of len, in, the loop and [] calls one special method.",
    ],
  }),

  // Dataclasses.
  written({
    id: "dc-mutable-default",
    concept: "py.dataclasses",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dc-dataclass",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `from dataclasses import dataclass

@dataclass
class Cart:
    owner: str
    items: list = []

print(Cart("asha"))
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["TypeError", "AttributeError", "SyntaxError"],
    explanation:
      "A list as a field's default would be one list shared by every Cart, so dataclass refuses it as the class is made: ValueError: mutable default <class 'list'> for field items is not allowed: use default_factory.",
    hints: ["How many lists would a default of [] make?", "dataclass checks the defaults when the class is made."],
    run: "error",
  }),
  written({
    id: "dc-default-factory",
    concept: "py.dataclasses",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "dc-dataclass",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from dataclasses import dataclass, field

@dataclass
class Cart:
    owner: str
    items: list = field(default_factory=list)

a = Cart("asha")
b = Cart("ravi")
a.items.append("tea")
print(a.items, b.items, a == Cart("asha", ["tea"]))
`,
    },
    key: { kind: "output", expected: "['tea'] [] True" },
    wrong: ["['tea'] ['tea'] True", "['tea'] [] False", "['tea'] ['tea'] False"],
    explanation:
      "default_factory=list calls list() for each new Cart, so a and b have lists of their own. The == that dataclass writes compares the fields in order, and both are equal.",
    hints: ["When is default_factory called?", "What does a dataclass's == compare?"],
  }),
  written({
    id: "dc-order",
    concept: "py.dataclasses",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "dc-dataclass",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from dataclasses import dataclass

@dataclass(order=True)
class Player:
    score: int
    name: str

team = [Player(7, "mira"), Player(9, "asha"), Player(7, "dev")]
print([p.name for p in sorted(team)])
`,
    },
    key: { kind: "output", expected: "['dev', 'mira', 'asha']" },
    wrong: ["['mira', 'dev', 'asha']", "['asha', 'dev', 'mira']", "['asha', 'mira', 'dev']"],
    explanation:
      "order=True compares players as the tuple of their fields in the order listed, score first. The two 7s tie, so their names decide: dev before mira. 9 comes last.",
    hints: ["Which field is compared first?", "What breaks the tie between the two 7s?"],
  }),
  written({
    id: "dc-frozen",
    concept: "py.dataclasses",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "dc-dataclass",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
p.x = 5
`,
    },
    key: { kind: "word", expected: "FrozenInstanceError" },
    wrong: ["AttributeError", "TypeError", "ValueError"],
    explanation:
      "frozen=True makes every assignment to a field an error once the object is made: dataclasses.FrozenInstanceError: cannot assign to field 'x'.",
    hints: ["What does frozen=True forbid?", "The error is named after the frozen object."],
    run: "error",
  }),
  written({
    id: "dc-unhashable",
    concept: "py.dataclasses",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "dc-dataclass",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

seen = {Point(1, 2)}
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["ValueError", "AttributeError", "KeyError"],
    explanation:
      "A plain @dataclass writes __eq__ but not __hash__, because its fields can change, so its objects cannot go in a set: TypeError: cannot use 'Point' as a set element (unhashable type: 'Point').",
    hints: ["Does a plain dataclass write __hash__?", "What does a set need of its members?"],
    run: "error",
  }),
  written({
    id: "dc-post-init",
    concept: "py.dataclasses",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "dc-dataclass",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from dataclasses import dataclass, field

@dataclass
class Line:
    text: str
    words: int = field(init=False)

    def __post_init__(self):
        self.text = self.text.strip()
        self.words = len(self.text.split())

a = Line("  to be or not  ")
print(a)
`,
    },
    key: { kind: "output", expected: "Line(text='to be or not', words=4)" },
    explanation:
      "The __init__ that dataclass writes sets text and then calls __post_init__, which strips it and counts its 4 words. init=False leaves words out of __init__'s parameters, but the __repr__ still shows it.",
    hints: ["When does __post_init__ run?", "Is words shown by the __repr__?"],
  }),
  written({
    id: "dc-replace",
    concept: "py.dataclasses",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "dc-dataclass",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Config:
    rate: float
    steps: int = 100

base = Config(0.1)
fast = replace(base, rate=0.5)
print(base, fast == Config(0.5), fast is base)
`,
    },
    key: { kind: "output", expected: "Config(rate=0.1, steps=100) True False" },
    explanation:
      "replace makes a new object with the fields given changed and the rest copied, so base is untouched. fast has rate 0.5 and steps 100, equal to Config(0.5) field by field, but it is a different object from base.",
    hints: ["Does replace change base?", "What does == compare, and what does is?"],
  }),
];
