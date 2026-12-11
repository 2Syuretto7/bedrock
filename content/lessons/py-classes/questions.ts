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
    concept: "py.class-attributes",
    version: "2",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ca-shared",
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

  // Class attributes.
  written({
    id: "ca-lamp",
    concept: "py.class-attributes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ca-shared",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Lamp:
    watts = 60

a = Lamp()
b = Lamp()
a.watts = 100
Lamp.watts = 40
print(a.watts, b.watts, Lamp.watts)
`,
    },
    key: { kind: "output", expected: "100 40 40" },
    wrong: ["100 60 40", "40 40 40", "100 60 60"],
    explanation:
      "a.watts = 100 gives the object named a its own watts, which hides the class's. Lamp.watts = 40 changes the class's, which b, with none of its own, reads.",
    hints: ["Where does Python look first for a.watts?", "Which objects have a watts of their own?"],
  }),
  written({
    id: "ca-tax",
    concept: "py.class-attributes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ca-shared",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Rate:
    tax = 0.2

    def __init__(self, price):
        self.price = price

    def total(self):
        return self.price * (1 + self.tax)

x = Rate(100)
y = Rate(100)
Rate.tax = 0.5
y.tax = 0
print(x.total(), y.total())
`,
    },
    key: { kind: "output", expected: "150.0 100" },
    wrong: ["120.0 100", "150.0 150.0", "120.0 120.0"],
    explanation:
      "self.tax is read when total runs. x has no tax of its own, so it reads the class's, changed to 0.5: 150.0. y was given a tax of its own, 0, so its total is 100 × 1, the int 100.",
    hints: [
      "When is self.tax read: when the object is made, or when total runs?",
      "Which object has a tax of its own?",
    ],
  }),
  written({
    id: "ca-classmethod",
    concept: "py.class-attributes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ca-shared",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Date:
    def __init__(self, day, month, year):
        self.day = day
        self.month = month
        self.year = year

    @classmethod
    def from_text(cls, text):
        day, month, year = text.split("/")
        return cls(int(day), int(month), int(year))

d = Date.from_text("15/08/1947")
print(d.month + d.day, type(d).__name__)
`,
    },
    key: { kind: "output", expected: "23 Date" },
    wrong: ["0815 Date", "23 cls", "23 classmethod"],
    explanation:
      "A class method is given the class as cls, so cls(...) makes a Date from the three numbers. The month 8 and the day 15 are ints, and add to 23.",
    hints: ["What is cls inside from_text?", "Are day and month strings or numbers by the time they are added?"],
  }),
  written({
    id: "ca-vars",
    concept: "py.class-attributes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ca-shared",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Player:
    lives = 3

    def __init__(self, name):
        self.name = name

p = Player("asha")
q = Player("ravi")
p.lives -= 1
q.score = 10
n = len(vars(p)) + len(vars(q))
`,
    },
    key: { kind: "number", value: 4 },
    explanation:
      "vars shows an object's own attributes. p has name, and lives, which p.lives -= 1 gave it by reading the class's 3 and assigning 2 to p. q has name and score. So 2 + 2 = 4.",
    hints: ["Does p.lives -= 1 change the class or the object?", "vars counts only what the object holds itself."],
    run: { value: "n" },
  }),
  written({
    id: "ca-tickets",
    concept: "py.class-attributes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ca-shared",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Ticket:
    issued = 0

    def __init__(self):
        Ticket.issued += 1
        self.number = Ticket.issued

tickets = [Ticket() for _ in range(4)]
del tickets[1]
n = tickets[-1].number * 10 + Ticket.issued
`,
    },
    key: { kind: "number", value: 44 },
    explanation:
      "Each new ticket adds 1 to the class's count and keeps the count as its number: 1, 2, 3 and 4. Removing a ticket from the list changes neither, so the last ticket is still number 4, and 4 × 10 + 4 = 44.",
    hints: ["What does each ticket's number hold?", "Does deleting from the list change Ticket.issued?"],
    run: { value: "n" },
  }),
  written({
    id: "ca-constant",
    concept: "py.class-attributes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ca-shared",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Circle:
    PI = 3

    def __init__(self, r):
        self.r = r

    def area(self):
        return self.PI * self.r ** 2

a = Circle(2)
b = Circle(2)
b.PI = 4
Circle.PI = 5
print(a.area(), b.area())
`,
    },
    key: { kind: "output", expected: "20 16" },
    wrong: ["12 16", "20 20", "12 12"],
    explanation:
      "area reads self.PI when it runs. b was given a PI of its own, 4, so its area is 4 × 4 = 16. a has none, so it reads the class's, changed to 5 by then: 5 × 4 = 20.",
    hints: ["Which object has a PI of its own?", "When is self.PI read?"],
  }),
  written({
    id: "ca-rooms",
    concept: "py.class-attributes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ca-shared",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Room:
    rooms = []

    def __init__(self, name):
        self.name = name
        Room.rooms.append(name)

    @classmethod
    def count(cls):
        return len(cls.rooms)

a = Room("hall")
b = Room("study")
a.rooms = ["attic"]
c = Room("den")
n = Room.count() * 10 + len(a.rooms)
`,
    },
    key: { kind: "number", value: 31 },
    explanation:
      "Every new Room appends to the class's list: hall, study and den, so Room.count() is 3. a.rooms = [\"attic\"] gave the object a its own list, which hides the class's from a alone and holds 1 name. 30 + 1 = 31.",
    hints: ["Does a.rooms = [...] change the class's list?", "Which list does cls.rooms mean inside count?"],
    run: { value: "n" },
  }),
  written({
    id: "ca-write-orders",
    concept: "py.class-attributes",
    mode: "reasoning",
    difficulty: 1,
    slot: "cl-write",
    prompt:
      "Complete the class `Order`. A class attribute `next_number`, starting at 1, numbers the orders: each new order keeps the next number in its attribute `number`, so the first order made is 1, the next 2, and so on. A class attribute `tax`, 0.18, is the rate for every order, and `total()` returns `price * (1 + tax)` rounded to 2 places, reading the rate through `self`, so an order given a rate of its own, such as `order.tax = 0`, uses that. Then make an order of 100 and an order of 50, give the second no tax, and print both numbers and both totals on one line.",
    question: {
      kind: "code",
      fileName: "orders.py",
      starterCode: `class Order:
    def __init__(self, price):
        self.price = price

    def total(self):
        return 0
`,
      tests: `def test_numbers_count_up():
    start = Order.next_number
    x = Order(10)
    y = Order(20)
    expect_equal(y.number, x.number + 1)
    expect_equal(Order.next_number, start + 2)


def test_tax_is_shared_until_set():
    x = Order(200)
    expect_equal(x.total(), 236.0)
    Order.tax = 0.5
    expect_equal(x.total(), 300.0)
    Order.tax = 0.18
    x.tax = 0.1
    expect_equal(x.total(), 220.0)
    expect_equal(Order(200).total(), 236.0)


def test_program():
    expect_equal(output(), "1 2 118.0 50\\n")
`,
    },
    solution: `class Order:
    next_number = 1
    tax = 0.18

    def __init__(self, price):
        self.price = price
        self.number = Order.next_number
        Order.next_number += 1

    def total(self):
        return round(self.price * (1 + self.tax), 2)


first = Order(100)
second = Order(50)
second.tax = 0
print(first.number, second.number, first.total(), second.total())
`,
    hints: [
      "Change the count through the class, Order.next_number, never through self, or each order gets a count of its own.",
      "total reads self.tax: the order's own rate if it has one, the class's otherwise.",
    ],
  }),

  // Properties.
  written({
    id: "pr-area",
    concept: "py.properties",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pr-props",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    @property
    def area(self):
        return self.w * self.h

r = Rect(3, 4)
r.w = 5
print(r.area)
`,
    },
    key: { kind: "output", expected: "20" },
    wrong: ["12", "15", "9"],
    explanation:
      "A property runs its method each time it is read, so r.area is worked out from the width as it is now, 5 × 4 = 20.",
    hints: ["When does the area method run?", "What is r.w when r.area is read?"],
  }),
  written({
    id: "pr-no-setter",
    concept: "py.properties",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pr-props",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    @property
    def area(self):
        return self.w * self.h

r = Rect(3, 4)
r.area = 20
`,
    },
    key: { kind: "word", expected: "AttributeError" },
    wrong: ["TypeError", "ValueError", "NameError"],
    explanation:
      "area is a property with no setter, so it can be read but not assigned: AttributeError: property 'area' of 'Rect' object has no setter.",
    hints: ["Does area have a setter?", "What kind of error is about an attribute that cannot be set?"],
    run: "error",
  }),
  written({
    id: "pr-call",
    concept: "py.properties",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pr-props",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    @property
    def area(self):
        return self.w * self.h

r = Rect(3, 4)
print(r.area())
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["AttributeError", "NameError", "SyntaxError"],
    explanation:
      "Reading r.area already runs the method and gives the int 12. The brackets then try to call 12: TypeError: 'int' object is not callable.",
    hints: ["What is r.area on its own?", "What do the brackets then call?"],
    run: "error",
  }),
  written({
    id: "pr-check-init",
    concept: "py.properties",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pr-props",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Account:
    def __init__(self, balance):
        self.balance = balance

    @property
    def balance(self):
        return self._balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("balance cannot be negative")
        self._balance = value

a = Account(10)
a.balance -= 4
b = Account(-5)
`,
    },
    key: { kind: "word", expected: "ValueError" },
    wrong: ["AttributeError", "RecursionError", "TypeError"],
    explanation:
      "self.balance = balance in __init__ goes through the setter too, as does a.balance -= 4, which sets 6. So Account(-5) is checked, and stops with ValueError: balance cannot be negative.",
    hints: ["Does the assignment in __init__ go through the setter?", "Which line gives the setter a negative number?"],
    run: "error",
  }),
  written({
    id: "pr-fahrenheit",
    concept: "py.properties",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pr-props",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Temp:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32

    @fahrenheit.setter
    def fahrenheit(self, value):
        self.celsius = (value - 32) * 5 / 9

t = Temp(100)
t.fahrenheit = 50
print(t.celsius, t.fahrenheit)
`,
    },
    key: { kind: "output", expected: "10.0 50.0" },
    wrong: ["100 212.0", "10.0 212.0", "100 50"],
    explanation:
      "Setting fahrenheit runs the setter, which stores (50 − 32) × 5 / 9 = 10.0 in celsius. Reading fahrenheit works it out again from that: 10.0 × 9 / 5 + 32 = 50.0.",
    hints: ["What does the setter change?", "Is fahrenheit stored anywhere, or worked out each time?"],
  }),
  written({
    id: "pr-each-read",
    concept: "py.properties",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "pr-props",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Circle:
    def __init__(self, r):
        self.r = r

    @property
    def area(self):
        print("working")
        return 3 * self.r * self.r

c = Circle(2)
first = c.area
c.r = 3
print(first, c.area)
`,
    },
    key: { kind: "output", expected: "working\nworking\n12 27" },
    wrong: ["working\n12 27", "working\nworking\n12 12", "working\n12 12"],
    explanation:
      "A property's method runs every time it is read, and keeps nothing. first holds 12, worked out at the first read; the read inside print runs the method again, with r now 3, and gives 27.",
    hints: ["How many times is c.area read?", "Does first change when c.r does?"],
  }),
  written({
    id: "pr-volume",
    concept: "py.properties",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pr-props",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Volume:
    def __init__(self, level):
        self.level = level

    @property
    def level(self):
        return self._level

    @level.setter
    def level(self, value):
        self._level = max(0, min(10, value))

v = Volume(7)
v.level += 5
v.level -= 4
n = v.level
`,
    },
    key: { kind: "number", value: 6 },
    explanation:
      "v.level += 5 reads 7 and sets 12, which the setter keeps as 10. v.level -= 4 then reads 10 and sets 6. Each assignment is held to 0 to 10 as it happens, not once at the end.",
    hints: ["+= reads through the property and sets through the setter.", "Apply the limits after each step."],
    run: { value: "n" },
  }),
  written({
    id: "pr-snapshot",
    concept: "py.properties",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "pr-props",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Name:
    def __init__(self, first, last):
        self.first = first
        self.last = last

    @property
    def full(self):
        return self.first + " " + self.last

n = Name("Asha", "Rao")
full = n.full
n.last = "Iyer"
print(full, "|", n.full)
`,
    },
    key: { kind: "output", expected: "Asha Rao | Asha Iyer" },
    explanation:
      'full = n.full runs the property once and keeps the string it made, "Asha Rao". n.full read again later runs it again, with the new last name.',
    hints: ["What does the name full hold: the property, or a string?", "When is each n.full worked out?"],
  }),
  written({
    id: "pr-write-rectangle",
    concept: "py.properties",
    mode: "reasoning",
    difficulty: 1,
    slot: "cl-write",
    prompt:
      "Complete the class `Rectangle`. Its `width` and `height` are properties: reading one gives the value stored, and setting one to a number that is not more than 0 raises `ValueError`, in `__init__` as well as later. `area` is a read-only property, the width times the height. Then make a 3 by 4 rectangle, set its width to 5, and print its area.",
    question: {
      kind: "code",
      fileName: "rectangle.py",
      starterCode: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height
`,
      tests: `def test_area_follows_the_sides():
    r = Rectangle(2, 3)
    expect_equal(r.area, 6)
    r.height = 10
    expect_equal(r.area, 20)


def test_sides_are_checked():
    r = Rectangle(2, 3)
    with expect_raises(ValueError):
        r.width = 0
    with expect_raises(ValueError):
        r.height = -1
    with expect_raises(ValueError):
        Rectangle(-2, 3)
    expect_equal(r.width, 2)


def test_area_cannot_be_set():
    r = Rectangle(2, 3)
    with expect_raises(AttributeError):
        r.area = 100


def test_program():
    expect_equal(output(), "20\\n")
`,
    },
    solution: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @property
    def width(self):
        return self._width

    @width.setter
    def width(self, value):
        if value <= 0:
            raise ValueError("width must be more than 0")
        self._width = value

    @property
    def height(self):
        return self._height

    @height.setter
    def height(self, value):
        if value <= 0:
            raise ValueError("height must be more than 0")
        self._height = value

    @property
    def area(self):
        return self.width * self.height


box = Rectangle(3, 4)
box.width = 5
print(box.area)
`,
    hints: [
      "Store each side under another name, such as self._width, or the setter would call itself.",
      "A property with no setter cannot be assigned to.",
    ],
  }),
];
