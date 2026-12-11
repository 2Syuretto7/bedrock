import "server-only";
import { written } from "@/engine/learn/items";

/** The questions written for Inheritance and protocols, each served as written. */
export const questions = [
  // Inheritance.
  written({
    id: "ih-override",
    concept: "py.inheritance",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ih-inherit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

    def intro(self):
        return f"{self.name} says {self.speak()}"

class Dog(Animal):
    def speak(self):
        return "woof"

class Puppy(Dog):
    pass

class Cat(Animal):
    pass

print([a.intro() for a in [Dog("rex"), Puppy("bo"), Cat("tom")]])
`,
    },
    key: { kind: "output", expected: "['rex says woof', 'bo says woof', 'tom says ...']" },
    wrong: [
      "['rex says woof', 'bo says ...', 'tom says ...']",
      "['rex says ...', 'bo says ...', 'tom says ...']",
      "['rex says woof', 'bo says woof', 'tom says woof']",
    ],
    explanation:
      "intro is Animal's, but self.speak() looks speak up on the object's own class first. Dog overrides it; Puppy inherits Dog's; Cat has none of its own, so it gets Animal's.",
    hints: ["Where does Python look first for self.speak?", "Which class does Puppy inherit from?"],
  }),
  written({
    id: "ih-super-init",
    concept: "py.inheritance",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ih-inherit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

class Savings(Account):
    def __init__(self, owner, rate):
        super().__init__(owner, 100)
        self.rate = rate

s = Savings("asha", 0.05)
print(s.owner, s.balance, s.rate)
`,
    },
    key: { kind: "output", expected: "asha 100 0.05" },
    wrong: ["asha 0 0.05", "asha 0.05 0.05", "asha 100 0"],
    explanation:
      "super().__init__(owner, 100) runs Account's __init__ on the new object, setting owner and a balance of 100. Then Savings's own __init__ adds rate.",
    hints: ["What does super().__init__ run?", "Which balance does it pass?"],
  }),
  written({
    id: "ih-forgot-super",
    concept: "py.inheritance",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "ih-inherit",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

class Savings(Account):
    def __init__(self, owner, rate):
        self.rate = rate

s = Savings("asha", 0.05)
print(s.rate, s.owner)
`,
    },
    key: { kind: "word", expected: "AttributeError" },
    wrong: ["TypeError", "NameError", "KeyError"],
    explanation:
      "Savings's __init__ replaces Account's, and never calls it with super().__init__(owner), so owner is never set: AttributeError: 'Savings' object has no attribute 'owner'.",
    hints: ["Does Account's __init__ ever run?", "Which attributes does Savings's __init__ set?"],
    run: "error",
  }),
  written({
    id: "ih-isinstance",
    concept: "py.inheritance",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ih-inherit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Animal:
    pass

class Dog(Animal):
    pass

d = Dog()
print(isinstance(d, Animal), issubclass(Dog, Animal), type(d) == Animal)
`,
    },
    key: { kind: "output", expected: "True True False" },
    wrong: ["False True False", "True True True", "True False False"],
    explanation:
      "A Dog is an Animal too, so isinstance and issubclass are True. type(d) is exactly Dog, which is not the same class as Animal.",
    hints: ["Does isinstance count parent classes?", "What is type(d) exactly?"],
  }),
  written({
    id: "ih-mro",
    concept: "py.inheritance",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "ih-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class A:
    pass

class B(A):
    pass

class C(A):
    pass

class D(B, C):
    pass

print([k.__name__ for k in D.__mro__])
`,
    },
    key: { kind: "output", expected: "['D', 'B', 'C', 'A', 'object']" },
    wrong: ["['D', 'B', 'A', 'C', 'object']", "['D', 'C', 'B', 'A', 'object']", "['D', 'B', 'C', 'A']"],
    explanation:
      "The order puts each class before its bases, keeps D's bases in the order listed, B then C, and puts A only after both, since both are built on it. object, the base of every class, comes last.",
    hints: ["A comes after every class built on it.", "Does object appear?"],
  }),
  written({
    id: "ih-template",
    concept: "py.inheritance",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ih-inherit",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Report:
    def render(self):
        return self.header() + "|" + self.body()

    def header(self):
        return "REPORT"

    def body(self):
        return "empty"

class Sales(Report):
    def body(self):
        return "sales up"

class Short(Sales):
    def header(self):
        return "R"

print(Short().render(), Report().render())
`,
    },
    key: { kind: "output", expected: "R|sales up REPORT|empty" },
    explanation:
      "render is written once, in Report, but self.header() and self.body() are looked up on the object. A Short finds its own header and Sales's body; a plain Report finds Report's own.",
    hints: ["Which class's render runs for Short()?", "Where does self.body() look first?"],
  }),
  written({
    id: "ih-super-diamond",
    concept: "py.inheritance",
    mode: "reasoning",
    difficulty: 1.5,
    seconds: 90,
    slot: "ih-order",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class A:
    def hello(self):
        return ["A"]

class B(A):
    def hello(self):
        return ["B"] + super().hello()

class C(A):
    def hello(self):
        return ["C"] + super().hello()

class D(B, C):
    def hello(self):
        return ["D"] + super().hello()

print(D().hello(), B().hello())
`,
    },
    key: { kind: "output", expected: "['D', 'B', 'C', 'A'] ['B', 'A']" },
    explanation:
      "super() means the next class in the order of the object's own class. For a D that order is D, B, C, A, so B's super() reaches C. For a plain B the order is B, A, so the same line in B reaches A.",
    hints: [
      "Write out D's method resolution order.",
      "super() follows the object's order, not the class it is written in.",
    ],
  }),
  written({
    id: "ih-write-savings",
    concept: "py.inheritance",
    mode: "reasoning",
    difficulty: 1,
    slot: "ih-write",
    prompt:
      "`Account` is written for you. Write a subclass `Savings(owner, rate, minimum=100)`: it calls `Account`'s `__init__` with `super()`, keeps `rate` and `minimum`, adds a method `add_interest()` that adds `balance * rate` to the balance, and overrides `withdraw(amount)` so that it refuses, returning False and changing nothing, when the withdrawal would leave less than `minimum`, and otherwise does what `Account`'s does. Then make a Savings account for Asha at a rate of 0.1, deposit 500, add interest, try to withdraw 500, and print the balance.",
    question: {
      kind: "code",
      fileName: "savings.py",
      starterCode: `class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            return False
        self.balance -= amount
        return True
`,
      tests: `def test_is_an_account():
    s = Savings("ravi", 0.05)
    expect_equal(isinstance(s, Account), True)
    expect_equal(s.owner, "ravi")
    expect_equal(s.balance, 0)


def test_interest():
    s = Savings("ravi", 0.5)
    s.deposit(200)
    s.add_interest()
    expect_equal(s.balance, 300)


def test_minimum():
    s = Savings("ravi", 0.0, minimum=50)
    s.deposit(100)
    expect_equal(s.withdraw(60), False)
    expect_equal(s.balance, 100)
    expect_equal(s.withdraw(50), True)
    expect_equal(s.balance, 50)


def test_program():
    expect_equal(output(), "550.0\\n")
`,
    },
    solution: `class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            return False
        self.balance -= amount
        return True


class Savings(Account):
    def __init__(self, owner, rate, minimum=100):
        super().__init__(owner)
        self.rate = rate
        self.minimum = minimum

    def add_interest(self):
        self.balance += self.balance * self.rate

    def withdraw(self, amount):
        if self.balance - amount < self.minimum:
            return False
        return super().withdraw(amount)


mine = Savings("Asha", 0.1)
mine.deposit(500)
mine.add_interest()
mine.withdraw(500)
print(mine.balance)
`,
    hints: [
      "Start Savings's __init__ with super().__init__(owner).",
      "In withdraw, check the minimum first, then let super().withdraw(amount) do the rest.",
    ],
  }),

  // Protocols.
  written({
    id: "pt-duck",
    concept: "py.protocols",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pt-protocols",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `class Duck:
    def sound(self):
        return "quack"

class Robot:
    def sound(self):
        return "beep"

class Stone:
    pass

def chorus(things):
    return [t.sound() for t in things if hasattr(t, "sound")]

print(chorus([Duck(), Stone(), Robot()]))
`,
    },
    key: { kind: "output", expected: "['quack', 'beep']" },
    wrong: ["['quack']", "['quack', None, 'beep']", "['quack', 'beep', 'beep']"],
    explanation:
      "chorus cares only that a thing has a sound method, not what class it is: Duck and Robot share no base, and both work. The Stone has none, so hasattr leaves it out.",
    hints: ["Do Duck and Robot share a parent class?", "Which things have a sound attribute?"],
  }),
  written({
    id: "pt-abstract",
    concept: "py.protocols",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pt-protocols",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

    def describe(self):
        return f"area {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

print(Square(3).describe())
`,
    },
    key: { kind: "word", expected: "TypeError" },
    wrong: ["AttributeError", "NotImplementedError", "NameError"],
    explanation:
      "Square inherits area as an abstract method and does not define its own, so it cannot be made at all: TypeError: Can't instantiate abstract class Square without an implementation for abstract method 'area'.",
    hints: ["Does Square define area?", "When does an abstract class complain: at the call of area, or before?"],
    run: "error",
  }),
  written({
    id: "pt-checkable",
    concept: "py.protocols",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pt-protocols",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from typing import Protocol, runtime_checkable

@runtime_checkable
class Closeable(Protocol):
    def close(self): ...

class File:
    def close(self):
        return "closed"

class Note:
    def open(self):
        return "open"

print(isinstance(File(), Closeable), isinstance(Note(), Closeable), issubclass(File, Closeable))
`,
    },
    key: { kind: "output", expected: "True False True" },
    wrong: ["False False False", "True True True", "False False True"],
    explanation:
      "A Protocol asks only for its methods. File has close, so it counts as Closeable though it never names it; Note has none. runtime_checkable lets isinstance and issubclass check for the methods.",
    hints: ["Does File inherit from Closeable?", "What does a Protocol check for?"],
  }),
  written({
    id: "pt-duck-error",
    concept: "py.protocols",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pt-protocols",
    prompt: "This program stops with an error. What is the error's name?",
    question: {
      kind: "word",
      code: `class Stone:
    pass

def chorus(things):
    return [t.sound() for t in things]

print(chorus([Stone()]))
`,
    },
    key: { kind: "word", expected: "AttributeError" },
    wrong: ["TypeError", "NameError", "ValueError"],
    explanation:
      "Duck typing checks nothing in advance: the call t.sound() fails when it reaches a thing without one, with AttributeError: 'Stone' object has no attribute 'sound'.",
    hints: ["Does a Stone have a sound method?", "What kind of error is a missing attribute?"],
    run: "error",
  }),
  written({
    id: "pt-sized",
    concept: "py.protocols",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "pt-protocols",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from collections.abc import Iterable, Sized

class Box:
    def __len__(self):
        return 3

print(isinstance(Box(), Sized), isinstance(Box(), Iterable), isinstance("ab", Sized))
`,
    },
    key: { kind: "output", expected: "True False True" },
    wrong: ["False False True", "True True True", "False False False"],
    explanation:
      "The abstract classes in collections.abc recognise a class by its methods. Box has __len__, so it is Sized without inheriting from it; it has no __iter__, so it is not Iterable. A string has both.",
    hints: ["Which method makes something Sized?", "Which method makes something Iterable?"],
  }),
  written({
    id: "pt-describe",
    concept: "py.protocols",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pt-protocols",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

    def describe(self):
        return f"{type(self).__name__} of area {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

shapes = [Square(2), Square(3)]
print([s.describe() for s in shapes], isinstance(shapes[0], Shape))
`,
    },
    key: { kind: "output", expected: "['Square of area 4', 'Square of area 9'] True" },
    explanation:
      "Square defines area, so it can be made, and inherits describe, which calls the Square's own area and names its class. A Square is a Shape, so isinstance is True.",
    hints: ["Which class's describe runs?", "What does type(self).__name__ give for a Square?"],
  }),
  written({
    id: "pt-lengths",
    concept: "py.protocols",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "pt-protocols",
    prompt: "What number does `n` hold after this runs?",
    question: {
      kind: "number",
      code: `class Word:
    def __init__(self, text):
        self.text = text

    def __len__(self):
        return len(self.text.split("-"))

things = ["tea", [1, 2], Word("well-known-fact"), {"a": 1, "b": 2}, (0,)]
n = sum(len(t) for t in things)
`,
    },
    key: { kind: "number", value: 11 },
    explanation:
      "len works on anything with __len__, whatever its class: 3 letters, 2 items, the Word's 3 parts, 2 keys and 1 item. 3 + 2 + 3 + 2 + 1 = 11.",
    hints: ["What does the Word's __len__ count?", "What is the len of a dictionary?"],
    run: { value: "n" },
  }),
  written({
    id: "pt-write-storage",
    concept: "py.protocols",
    mode: "reasoning",
    difficulty: 1,
    slot: "ih-write",
    prompt:
      'Write an abstract class `Storage`, using `abc`, with two abstract methods, each marked `@abstractmethod`, `get(key)` and `put(key, value)`, and a method `get_or(key, default)` that returns `get(key)`, or `default` when `get` raises `KeyError`. Then write `MemoryStorage(Storage)`, which keeps its values in a dictionary of its own and raises `KeyError` from `get` for a key never put. Then put 3 under "a" and print `get_or` of "a" and of "b" with a default of 0.',
    question: {
      kind: "code",
      fileName: "storage.py",
      starterCode: `from abc import ABC, abstractmethod
`,
      tests: `def test_storage_is_abstract():
    with expect_raises(TypeError):
        Storage()


def test_both_methods_are_needed():
    class Half(Storage):
        def get(self, key):
            return 1

    with expect_raises(TypeError):
        Half()


def test_memory():
    m = MemoryStorage()
    m.put("x", 5)
    expect_equal(m.get("x"), 5)
    expect_equal(m.get_or("y", "none"), "none")
    with expect_raises(KeyError):
        m.get("y")
    expect_equal(MemoryStorage().get_or("x", 0), 0)
    expect_equal(isinstance(m, Storage), True)


def test_program():
    expect_equal(output(), "3 0\\n")
`,
    },
    solution: `from abc import ABC, abstractmethod


class Storage(ABC):
    @abstractmethod
    def get(self, key):
        pass

    @abstractmethod
    def put(self, key, value):
        pass

    def get_or(self, key, default):
        try:
            return self.get(key)
        except KeyError:
            return default


class MemoryStorage(Storage):
    def __init__(self):
        self.values = {}

    def get(self, key):
        return self.values[key]

    def put(self, key, value):
        self.values[key] = value


store = MemoryStorage()
store.put("a", 3)
print(store.get_or("a", 0), store.get_or("b", 0))
`,
    hints: [
      "Storage inherits from ABC, and each abstract method has @abstractmethod above it.",
      "A dictionary's [] already raises KeyError for a missing key.",
    ],
  }),
];
