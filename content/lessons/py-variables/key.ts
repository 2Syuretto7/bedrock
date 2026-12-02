import "server-only";
import { defineKey } from "@/content/types";

export const key = defineKey({
  "var-recall": {
    key: { kind: "output", expected: "-4 1" },
    explanation: "`//` rounds down, so −7 // 2 is −4, one step left of −3.5. And 7 is two 3s and 1 more, so 7 % 3 is 1.",
  },
  "var-trace": {
    key: { kind: "output", expected: "10 6" },
    explanation:
      "b = a * 2 works out a * 2 when that line runs, while a is 3, and gives b the value 6. Giving a a new value later does not reach back and change b.",
  },
  "var-update": {
    key: { kind: "number", value: 30 },
    run: { value: "x" },
    explanation: "x starts at 5, becomes 5 + 1 = 6, then 6 × 6 = 36, and `x -= 6` takes 6 away, leaving 30.",
  },
  "var-swap": {
    key: { kind: "output", expected: "2 2" },
    explanation:
      "After `a = b`, a is 2 and the 1 is gone: nothing refers to it any more. So `b = a` gives b the 2 as well. A swap needs somewhere to keep the old value first.",
  },
  "var-names": {
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "A name can hold letters, digits and underscores but cannot start with a digit, so `2nd_place` fails. `total-cost` reads as total minus cost. `class` is one of Python's reserved words. `learning_rate` is fine.",
  },
  "var-name-error": {
    key: { kind: "choice", correct: 2, options: 4 },
    run: "error",
    explanation: "Names are case-sensitive: total and Total are different names, and Total was never given a value, so Python stops with NameError.",
  },
  "var-write-celsius": {
    solution: "celsius = 37\nfahrenheit = celsius * 9 / 5 + 32\nprint(fahrenheit)\n",
  },
  "var-write-swap": {
    solution: 'a = "left"\nb = "right"\n# Swap a and b here.\nold_a = a\na = b\nb = old_a\nprint(a, b)\n',
  },
  "var-write-steps": {
    solution: "w = 2.0\ngrad = 0.5\nlr = 0.1\nw = w - lr * grad\nprint(w)\nw = w - lr * grad\nprint(w)\nw = w - lr * grad\nprint(w)\n",
  },
  "var-write-digits": {
    solution:
      "n = 4725\nones = n % 10\ntens = n // 10 % 10\nhundreds = n // 100 % 10\nthousands = n // 1000 % 10\nprint(thousands, hundreds, tens, ones)\n",
  },
});
