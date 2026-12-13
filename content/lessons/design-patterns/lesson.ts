import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "design-patterns",
  title: "Patterns that earn their place",
  dek: "A pattern is a named answer to a problem that keeps coming back. In Python many of the classic ones shrink to a function passed in or a dictionary of them. Learn the three that turn up everywhere in training code, how to hand a piece of code what it depends on so a test can hand it something else, and why the decisions belong in pure functions, with the reading and writing kept at the edges.",
  minutes: 55,
  teaches: [
    {
      id: "design.patterns",
      title:
        "Strategy, factory and observer, in Python: a strategy is a behaviour passed in, which in Python is usually a function, as sorted's key is; a factory makes an object of a class chosen at run time, often from a registry, a dictionary from names to classes filled by a decorator; an observer lets one object tell any number of others that something happened, through callbacks it holds in a list, without knowing who they are; and a pattern earns its place only when it removes a real repetition or makes room for a change that is coming, since one added for a change that never comes is cost with no return",
    },
    {
      id: "design.dependency-injection",
      title:
        "Dependency injection for testable code: a function or class is handed what it depends on, such as a clock, a random generator, a file system or a client, as an argument, rather than making it or reaching for a global; a default argument keeps ordinary callers simple, and must be the callable itself, time.time and not time.time(), and never a mutable object shared by every call; a test then hands in a fake it controls; and the real objects are built in one place near main, the composition root",
    },
    {
      id: "design.pure-functions",
      title:
        "Pure functions, with side effects kept at the edges: a pure function's result depends only on its arguments, and calling it changes nothing else, so it reads no clock, global or file, prints nothing and mutates none of its arguments; it can be tested with a call and a comparison, cached, and called in any order or in parallel; a program keeps its decisions in pure functions, its functional core, and its reading, writing and printing in a thin layer around them, its imperative shell",
    },
  ],
  requires: ["design.abstraction", "py.first-class", "py.closures", "test.doubles"],
  revisits: [
    "py.decorators",
    "py.late-binding",
    "py.default-args",
    "py.aliasing",
    "py.dicts",
    "py.inheritance",
    "design.coupling",
    "design.functions",
    "design.error-design",
  ],
  links: [
    {
      type: "applies",
      from: "py.first-class",
      to: "design.patterns",
      note: "A strategy in Python is usually a function passed as an argument, which is possible because functions are values.",
    },
    {
      type: "applies",
      from: "test.doubles",
      to: "design.dependency-injection",
      note: "A fake can only stand in for a dependency the code was handed; injection is what gives a test somewhere to put it.",
    },
    {
      type: "applies",
      from: "design.coupling",
      to: "design.dependency-injection",
      note: "Code that makes its own clock or client is tied to that one; code handed it depends only on what it is asked to do.",
    },
    {
      type: "contrasts",
      from: "design.dependency-injection",
      to: "design.pure-functions",
      note: "Injection makes a side effect replaceable; a pure function has no side effect to replace.",
    },
  ],
  tries: [
    {
      id: "pt-try-timer",
      fileName: "timer.py",
      code: "import time\n\n\nclass Timer:\n    def __init__(self, clock=time.perf_counter):\n        self._clock = clock\n        self._start = None\n\n    def start(self):\n        self._start = self._clock()\n\n    def elapsed(self):\n        return self._clock() - self._start\n\n\nticks = iter([10.0, 12.5])\ntimer = Timer(clock=lambda: next(ticks))\ntimer.start()\nprint(timer.elapsed())\n",
    },
  ],
});
