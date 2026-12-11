import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-decorators",
  title: "Decorators",
  dek: "An @ on the line above a def hands the function to another function and keeps what comes back: a wrapper that changes every call, or the same function recorded in a table. Then the tools functools gives for them: wraps, which keeps a function's name, cache and lru_cache, which remember answers, and decorators that take arguments of their own.",
  minutes: 50,
  teaches: [
    {
      id: "py.decorators",
      title:
        "Decorators: @d above a def means f = d(f), run once at the def, wrappers that pass on any arguments, and several in order",
    },
    {
      id: "py.decorator-tools",
      title: "functools.wraps, functools.cache and lru_cache, and decorators that take arguments",
    },
  ],
  requires: ["py.closures", "py.first-class", "py.star-args", "py.hashing", "py.recursion"],
  revisits: ["py.late-binding", "py.dicts", "py.try-except", "py.raise", "py.fixtures", "py.parametrize"],
  links: [
    {
      type: "applies",
      from: "py.closures",
      to: "py.decorators",
      note: "A wrapper is a closure: it keeps the function it wraps, from the decorator's call, long after that call has returned.",
    },
    {
      type: "applies",
      from: "py.hashing",
      to: "py.decorator-tools",
      note: "The cache decorator keeps a dictionary from each call's arguments to its answer, so the arguments must be hashable, and two calls share an answer only when their arguments are equal as keys.",
    },
  ],
  tries: [
    {
      id: "dk-try-traced",
      fileName: "traced.py",
      code: 'from functools import wraps\n\n\ndef traced(f):\n    @wraps(f)\n    def wrapper(*args):\n        print("calling", f.__name__, args)\n        answer = f(*args)\n        print(f.__name__, "returned", answer)\n        return answer\n    return wrapper\n\n\n@traced\ndef power(base, exp):\n    return base ** exp\n\n\nprint(power(2, 10))\n',
    },
  ],
});
