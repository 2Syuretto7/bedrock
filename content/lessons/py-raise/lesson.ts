import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-raise",
  title: "Raising errors",
  dek: "Make your own functions refuse what they cannot use: raise an error with a message that says what was wrong, then follow it back up the calls, past every function that does not catch it, to the one that does.",
  minutes: 50,
  teaches: [
    { id: "py.raise", title: "raise: stopping a function with an error and a message when its input cannot be used" },
    {
      id: "py.propagation",
      title: "How an error travels up the calls until a try catches it, and what its traceback shows",
    },
  ],
  requires: ["py.try-except", "py.def", "py.return", "py.call-stack"],
  revisits: [
    "ex.exponential-equations",
    "py.early-return",
    "py.tracebacks",
    "py.else-finally",
    "py.comparisons",
    "py.composition",
    "py.split-join",
  ],
  links: [
    {
      type: "contrasts",
      from: "py.return",
      to: "py.raise",
      note: "A return hands a value back to the caller, which carries on; raise hands back an error instead, and the caller stops too unless it catches it.",
    },
    {
      type: "applies",
      from: "py.call-stack",
      to: "py.propagation",
      note: "An error leaves the frames of the call stack one at a time, from the newest call back towards the first, until one of them catches it.",
    },
  ],
  tries: [
    {
      id: "ra-try-doubling",
      fileName: "doubling.py",
      code: 'import math\n\n\ndef doubling_time(rate):\n    if rate <= 0:\n        raise ValueError("rate must be positive")\n    return math.log(2) / math.log(1 + rate)\n\n\nfor rate in [0.07, 0.5, 0, -0.1]:\n    try:\n        print(rate, round(doubling_time(rate), 2))\n    except ValueError as error:\n        print(rate, error)\n',
    },
  ],
});
