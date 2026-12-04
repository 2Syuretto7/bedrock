import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-while",
  title: "Repeating with while",
  dek: "Run a block again and again for as long as a condition holds. Make sure the loop ends, take a number apart digit by digit, and keep a running total or a count as the loop goes round.",
  minutes: 55,
  teaches: [
    { id: "py.while", title: "Repeating a block while a condition holds" },
    { id: "py.accumulator", title: "Counters and running totals: the accumulator pattern" },
  ],
  requires: ["py.if", "py.comparisons", "py.assignment"],
  revisits: [
    "py.elif",
    "py.tracing",
    "py.operators",
    "py.int-float",
    "py.indexing",
    "py.membership",
    "py.f-strings",
    "num.division-algorithm",
    "num.gcd",
    "num.compound",
  ],
  tries: [
    {
      id: "wh-try-countdown",
      fileName: "countdown.py",
      code: 'n = 5\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Lift off")\n',
    },
  ],
});
