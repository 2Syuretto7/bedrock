import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Classes and objects, each served as written. */
export const questions = [
  // Classes.
  written({
    id: "cl-box",
    concept: "py.classes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cl-objects",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Box:
    def __init__(self, size):
        self.size = size
        self.items = []

    def add(self, item):
        if len(self.items) < self.size:
            self.items.append(item)
        return len(self.items)

b = Box(2)
b.add("pen")
b.add("cup")
print(b.add("key"), b.items)
`,
    },
    key: { kind: "output", expected: "2 ['pen', 'cup']" },
    wrong: ["3 ['pen', 'cup', 'key']", "2 ['pen', 'cup', 'key']", "3 ['pen', 'cup']"],
    explanation:
      "The box holds 2. The pen and the cup fit, so the key is not added, and add still returns how many items the box holds: 2.",
    hints: ["What is b.size?", "When is an item appended?"],
  }),
  written({
    id: "cl-lamps",
    concept: "py.classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cl-objects",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Lamp:
    def __init__(self):
        self.on = False

    def switch(self):
        self.on = not self.on

hall = Lamp()
porch = hall
stairs = Lamp()
porch.switch()
stairs.switch()
stairs.switch()
print(hall.on, stairs.on)
`,
    },
    key: { kind: "output", expected: "True False" },
    wrong: ["False False", "True True", "False True"],
    explanation:
      "porch is another name for the hall's lamp, so switching porch switches hall: True. The stairs lamp is a second object, switched on and off again: False.",
    hints: ["How many Lamp objects are there?", "Which names share an object?"],
  }),
  written({
    id: "cl-no-self",
    concept: "py.classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cl-objects",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Greeter:
    def __init__(self, name):
        self.name = name

    def hello():
        return "hello"

g = Greeter("Asha")
print(g.hello())
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["NameError", "AttributeError", "SyntaxError"],
    explanation:
      "g.hello() passes g as the first argument, but hello takes none: TypeError: Greeter.hello() takes 0 positional arguments but 1 was given.",
    hints: [
      "What does Python pass to a method before the arguments you write?",
      "How many parameters does hello have?",
    ],
    run: "error",
  }),
  written({
    id: "cl-team",
    concept: "py.classes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cl-state",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Team:
    members = []

    def __init__(self, name):
        self.name = name

    def join(self, person):
        self.members.append(person)

red = Team("red")
blue = Team("blue")
red.join("Asha")
blue.join("Ravi")
print(len(red.members))
`,
    },
    key: { kind: "output", expected: "2" },
    wrong: ["1", "0", "['Asha', 'Ravi']"],
    explanation:
      "members is made once, in the class body, so it belongs to the class and both teams append to that one list. It holds Asha and Ravi.",
    hints: ["Where is the list made?", "Does each team get a list of its own?"],
  }),
  written({
    id: "cl-unpaid",
    concept: "py.classes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cl-state",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Order:
    def __init__(self, item):
        self.item = item

    def pay(self, amount):
        self.paid = amount

order = Order("tea")
print(order.item, order.paid)
`,
    },
    key: { kind: "word", expected: "AttributeError" },
    wrong: ["NameError", "KeyError", "TypeError"],
    explanation:
      "paid is only made when pay runs, and pay is never called, so the object has no attribute paid: AttributeError: 'Order' object has no attribute 'paid'.",
    hints: ["Which method makes self.paid?", "Has it been called?"],
    run: "error",
  }),
  written({
    id: "cl-bound",
    concept: "py.classes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cl-objects",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Tally:
    def __init__(self):
        self.n = 0

    def add(self, k):
        self.n += k
        return self.n

t = Tally()
u = Tally()
steps = [t.add, u.add, t.add]
for i, f in enumerate(steps):
    f(i + 1)
print(t.n, u.n)
`,
    },
    key: { kind: "output", expected: "4 2" },
    explanation:
      "Each method in the list keeps the object it was taken from. The loop calls t.add(1), u.add(2) and t.add(3), so t.n is 1 + 3 = 4 and u.n is 2.",
    hints: ["t.add is a method with t bound to it.", "Which object does each call change, and by how much?"],
  }),
  written({
    id: "cl-rebind",
    concept: "py.classes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "cl-state",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Cell:
    def __init__(self, value):
        self.value = value

def bump(c):
    c.value += 1
    c = Cell(100)
    c.value += 1
    return c.value

x = Cell(5)
y = bump(x)
print(x.value, y)
`,
    },
    key: { kind: "output", expected: "6 101" },
    explanation:
      "c starts as a second name for x's object, so the first line makes x.value 6. Then c is made to name a new Cell, and the next change goes to that one, which returns 101. x is not touched again.",
    hints: ["Which object does c name at each line?", "Assigning to c changes the name, not the object."],
  }),
  written({
    id: "cl-write-inventory",
    concept: "py.classes",
    mode: "reasoning",
    difficulty: 1,
    slot: "cl-write",
    prompt:
      "Complete the class `Inventory`. Each inventory starts empty. `add(item, count=1)` adds that many of an item. `remove(item, count=1)` takes that many away and returns True, or, when there are fewer than that, changes nothing and returns False. `count(item)` returns how many of the item there are, 0 for one never added. Then make one inventory, add 3 apples, remove 2, and print its count of apples.",
    question: {
      kind: "code",
      fileName: "inventory.py",
      starterCode: `class Inventory:
    def __init__(self):
        pass

    def add(self, item, count=1):
        pass

    def remove(self, item, count=1):
        return False

    def count(self, item):
        return 0
`,
      tests: `def test_add_and_count():
    stock = Inventory()
    stock.add("pen", 2)
    stock.add("pen")
    expect_equal(stock.count("pen"), 3)
    expect_equal(stock.count("ink"), 0)


def test_remove():
    stock = Inventory()
    stock.add("cup", 2)
    expect_equal(stock.remove("cup", 3), False)
    expect_equal(stock.count("cup"), 2)
    expect_equal(stock.remove("cup"), True)
    expect_equal(stock.count("cup"), 1)


def test_each_inventory_is_its_own():
    a = Inventory()
    b = Inventory()
    a.add("tea", 5)
    expect_equal(b.count("tea"), 0)


def test_program():
    expect_equal(output(), "1\\n")
`,
    },
    solution: `class Inventory:
    def __init__(self):
        self.stock = {}

    def add(self, item, count=1):
        self.stock[item] = self.stock.get(item, 0) + count

    def remove(self, item, count=1):
        if self.stock.get(item, 0) < count:
            return False
        self.stock[item] -= count
        return True

    def count(self, item):
        return self.stock.get(item, 0)


inventory = Inventory()
inventory.add("apple", 3)
inventory.remove("apple", 2)
print(inventory.count("apple"))
`,
    hints: [
      "Keep a dictionary from item to count, made in __init__ so each inventory has its own.",
      "In remove, check the count before changing anything.",
    ],
  }),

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
    concept: "py.special-methods",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sm-dataclass",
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
    slot: "cl-write",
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
];
