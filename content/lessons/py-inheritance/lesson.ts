import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-inheritance",
  title: "Inheritance and protocols",
  dek: "A class built on another inherits its methods, overrides the ones it needs to change, and reaches the old ones through super(). Then the order Python looks through a family of classes, and the other way Python code shares behaviour: protocols, which ask only that an object has the right methods, checked by duck typing, abstract base classes or typing.Protocol.",
  minutes: 50,
  teaches: [
    {
      id: "py.inheritance",
      title: "Inheritance: subclasses, overriding, super() and the method resolution order",
    },
    {
      id: "py.protocols",
      title: "Duck typing, abstract base classes and typing.Protocol",
    },
  ],
  requires: ["py.classes", "py.special-methods", "py.container-protocol", "py.class-attributes"],
  revisits: ["py.properties", "py.dataclasses", "py.try-except", "py.error-types"],
  links: [
    {
      type: "contrasts",
      from: "py.inheritance",
      to: "py.protocols",
      note: "Inheritance shares behaviour by naming a parent class; a protocol asks only for the right methods, so unrelated classes can stand in for each other without sharing a parent.",
    },
    {
      type: "applies",
      from: "py.container-protocol",
      to: "py.protocols",
      note: "The built-ins len and in, and for loops, are duck typing at work: they call __len__, __contains__ and __iter__ on any object at all, and collections.abc names those sets of methods as Sized, Container and Iterable.",
    },
  ],
  tries: [
    {
      id: "ih-try-staff",
      fileName: "staff.py",
      code: 'class Employee:\n    def __init__(self, name, pay):\n        self.name = name\n        self.pay = pay\n\n    def yearly(self):\n        return self.pay * 12\n\n    def summary(self):\n        return f"{self.name}: {self.yearly()}"\n\n\nclass Manager(Employee):\n    def __init__(self, name, pay, bonus):\n        super().__init__(name, pay)\n        self.bonus = bonus\n\n    def yearly(self):\n        return super().yearly() + self.bonus\n\n\nstaff = [Employee("asha", 100), Manager("ravi", 150, 500)]\nprint([s.summary() for s in staff])\n',
    },
  ],
});
