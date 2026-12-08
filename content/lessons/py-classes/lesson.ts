import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-classes",
  title: "Classes and objects",
  dek: "Make your own kinds of value: a point, an account, a version number, each holding its own data with the functions that work on it. Then the special methods that let Python print your objects, compare them, put them in sets and sort them, and the dataclass decorator that writes most of them for you.",
  minutes: 55,
  teaches: [
    {
      id: "py.classes",
      title:
        "Classes: class, __init__ and self, attributes on each object, methods, objects shared by every name for them, and class attributes shared by every object",
    },
    {
      id: "py.special-methods",
      title:
        "Special methods: __repr__ and __str__ for printing, __eq__ and __hash__ for == and sets, __lt__ for sorting, __len__ and __add__, and dataclasses that write them",
    },
  ],
  requires: [
    "py.methods",
    "py.aliasing",
    "py.first-class",
    "py.dicts",
    "py.closures",
    "py.decorators",
    "py.hashing",
    "py.sets",
  ],
  revisits: ["py.tuples", "py.comprehensions"],
  links: [
    {
      type: "contrasts",
      from: "py.closures",
      to: "py.classes",
      note: "A closure keeps state for one function, hidden inside it; an object keeps state for every method its class defines, as attributes anyone can read.",
    },
    {
      type: "applies",
      from: "py.hashing",
      to: "py.special-methods",
      note: "A set finds a member by its hash and then confirms it with ==, so a class that defines __eq__ must define __hash__ from the same fields.",
    },
    {
      type: "formalises",
      from: "py.special-methods",
      to: "dm.relations",
      note: "An __eq__ should be an equivalence relation and an __lt__ a strict order; sets, dictionaries and sorted all assume it, and go wrong quietly when it fails.",
    },
  ],
  tries: [
    {
      id: "cl-try-account",
      fileName: "account.py",
      code: 'class Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance += amount\n        return self.balance\n\n\nmine = Account("Asha")\nsame = mine\nmine.deposit(50)\nprint(same.balance, Account("Ravi").balance)\n',
    },
  ],
});
