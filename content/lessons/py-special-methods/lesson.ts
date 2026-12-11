import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-special-methods",
  title: "Special methods and dataclasses",
  dek: "The methods with two underscores either side, which Python calls itself: they let your objects be printed, compared, kept in sets and sorted, and act as containers, with len, indexing, in and for loops. Then dataclasses, a decorator that writes most of them for you from a list of fields.",
  minutes: 55,
  teaches: [
    {
      id: "py.special-methods",
      title:
        "Special methods: __repr__ and __str__ for printing, __eq__ and __hash__ for == and sets, __lt__ for sorting, and operators such as __add__",
    },
    {
      id: "py.container-protocol",
      title: "__len__, __getitem__, __setitem__, __contains__ and __iter__: objects that act as containers",
    },
    {
      id: "py.dataclasses",
      title: "Dataclasses, which write the special methods for you: order, frozen, field defaults and __post_init__",
    },
  ],
  requires: ["py.classes", "py.class-attributes", "py.properties", "py.hashing", "py.sets", "py.decorators"],
  revisits: ["py.decorator-tools", "py.key-functions", "py.tuples", "py.comprehensions", "py.default-args"],
  links: [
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
    {
      type: "applies",
      from: "py.decorator-tools",
      to: "py.dataclasses",
      note: "The dataclass decorator can take arguments, as in @dataclass(order=True, frozen=True): called with them, it returns the decorator that writes the class's methods.",
    },
  ],
  tries: [
    {
      id: "sm-try-money",
      fileName: "money.py",
      code: 'class Money:\n    def __init__(self, paise):\n        self.paise = paise\n\n    def __add__(self, other):\n        return Money(self.paise + other.paise)\n\n    def __str__(self):\n        return f"₹{self.paise // 100}.{self.paise % 100:02d}"\n\n    def __repr__(self):\n        return f"Money({self.paise})"\n\n\ntotal = Money(250) + Money(1999)\nprint(total, [total])\n',
    },
  ],
});
