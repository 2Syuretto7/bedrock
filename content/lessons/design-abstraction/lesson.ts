import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-abstraction",
  title: "Abstraction and modules",
  dek: "A program too big to hold in your head can be changed safely only if each part can be understood alone. Learn to hide each decision that may change behind an interface, to count how tightly modules are tied to one another, and to prefer modules whose small interface hides a great deal.",
  minutes: 50,
  teaches: [
    {
      id: "design.abstraction",
      title:
        "Abstraction: hiding a decision behind an interface: the interface is everything a caller may rely on, its names, parameters, results, errors and promises, and the implementation is everything else; Parnas's rule divides a program by the decisions likely to change, a data format, a storage choice, an algorithm, and hides each inside one module; Python marks the implementation with a leading underscore, lists the interface in __all__, which from m import * follows, mangles a name with two leading underscores to _Class__name, and lets a stored attribute become a property without changing a caller; and Hyrum's law: with enough callers, every behaviour anyone can observe is relied on by somebody, promised or not",
    },
    {
      id: "design.coupling",
      title:
        "Cohesion and coupling, and deep modules: cohesion is how closely the parts of one module belong together, coupling how much one module must know about another, counted in the names, formats and orders they share; a module depends on every module it imports, directly or through others, and a cycle of imports ties its modules into one; a deep module hides much behind a small interface, as open, read, write and close hide a file system, and a shallow one's interface is nearly as complex as what it does; information leakage is one decision known in two modules, and a pass-through method that only forwards a call adds interface without depth",
    },
  ],
  requires: ["py.modules-packages", "py.classes", "py.properties"],
  revisits: ["py.protocols", "py.counters", "py.dicts", "py.imports", "test.doubles", "ds.topological-sort"],
  links: [
    {
      type: "applies",
      from: "py.properties",
      to: "design.abstraction",
      note: "A property lets a stored attribute become a computation without changing a single caller, which is what hiding a decision needs.",
    },
    {
      type: "applies",
      from: "ds.stacks-queues",
      to: "design.abstraction",
      note: "A stack is an abstraction: push and pop promise an order, and a list or a linked list may keep it behind them.",
    },
    {
      type: "applies",
      from: "ds.topological-sort",
      to: "design.coupling",
      note: "Modules that import one another form a directed graph: a topological order is an order to build them in, and a cycle means there is none.",
    },
    {
      type: "contrasts",
      from: "design.abstraction",
      to: "design.coupling",
      note: "Abstraction is what one module hides; coupling is what two modules still have to know about each other despite it.",
    },
  ],
  tries: [
    {
      id: "ab-try-temperature",
      fileName: "temperature.py",
      code: 'class Reading:\n    """A temperature reading. Callers use .celsius."""\n\n    def __init__(self, celsius):\n        self.celsius = celsius\n\n\nr = Reading(21.5)\nprint(r.celsius)\nr.celsius = 25\nprint(r.celsius + 1)\n',
    },
  ],
});
