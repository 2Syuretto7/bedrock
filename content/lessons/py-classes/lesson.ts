import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-classes",
  title: "Classes and objects",
  dek: "Make your own kinds of value: a point, an account, a version number, each holding its own data with the functions that work on it. Then attributes that belong to the class and are shared by every object, where Python looks for an attribute, and properties, which look like attributes but run code to work a value out or check it.",
  minutes: 55,
  teaches: [
    {
      id: "py.classes",
      title:
        "Classes: class, __init__ and self, attributes on each object, methods, and objects shared by every name for them",
    },
    {
      id: "py.class-attributes",
      title:
        "Class attributes shared by every object, beside each object's own, where Python looks first, and class methods",
    },
    {
      id: "py.properties",
      title: "Properties: computed attributes, and setters that check a value on assignment",
    },
  ],
  requires: ["py.methods", "py.aliasing", "py.first-class", "py.dicts", "py.closures", "py.decorators", "py.raise"],
  revisits: ["py.tuples", "py.comprehensions", "py.default-args"],
  links: [
    {
      type: "contrasts",
      from: "py.closures",
      to: "py.classes",
      note: "A closure keeps state for one function, hidden inside it; an object keeps state for every method its class defines, as attributes anyone can read.",
    },
    {
      type: "applies",
      from: "py.decorators",
      to: "py.properties",
      note: "The @property decorator takes the method below it and returns an object that runs the method whenever the attribute is read.",
    },
    {
      type: "contrasts",
      from: "py.default-args",
      to: "py.class-attributes",
      note: "Both are worked out once and then shared: a list as a default is one list for every call, and a list as a class attribute is one list for every object.",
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
