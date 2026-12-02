import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "ar-recall": {
    key: { kind: "output", expected: "3 + 4 = 7" },
    explanation:
      "The first value is text, printed as written. The second is a sum, worked out to 7. print puts a space between them.",
  },
  "ar-division": {
    key: { kind: "output", expected: "3.5\n2.0\n3\n1" },
    explanation:
      "`/` always gives a float, even when the division is exact, so 6 / 3 is 2.0. `//` gives the whole number of times 2 goes into 7, which is 3, and `%` gives what is left over, 1.",
  },
  "ar-batches": {
    key: { kind: "number", value: 40 },
    explanation: "64 goes into 1000 fifteen times, using 15 × 64 = 960 examples. That leaves 1000 − 960 = 40, which is 1000 % 64.",
  },
  "ar-precedence": {
    key: { kind: "output", expected: "14\n20\n512\n-4" },
    explanation:
      "`*` comes before `+`, so 2 + 12 = 14; brackets change that to 5 × 4 = 20. `**` works from the right, so 2 ** 3 ** 2 is 2 ** 9 = 512. And `**` binds more tightly than a minus sign in front, so -2 ** 2 is -(2 ** 2) = -4.",
  },
  "ar-type": {
    key: { kind: "choice", correct: 1, options: 4 },
    run: "stdout",
    explanation:
      "`/` always produces a float, so `6 / 3` is 2.0, and `type` reports the kind of value, not the value: <class 'float'>.",
  },
  "ar-zero": {
    key: { kind: "choice", correct: 3, options: 4 },
    run: "error",
    explanation:
      "% gives the remainder after dividing, and there is no dividing by zero, so % by 0 stops with ZeroDivisionError, just as / and // do.",
  },
  "ar-write-batches": { solution: "# 1000 examples, in batches of 64.\nprint(1000 // 64)\nprint(1000 % 64)\n" },
  "ar-write-speed": { solution: "print(150 / 2.5)\n" },
  "ar-write-minutes": { solution: 'print(200 // 60, "hours", 200 % 60, "minutes")\n' },
  "ar-write-interest": { solution: "print(round(10000 * 1.08 ** 3, 2))\n" },
});
