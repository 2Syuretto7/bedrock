import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-recursion",
  title: "Functions that call themselves",
  dek: "Solve a problem by calling the same function on a smaller copy of it, down to a case simple enough to answer at once. Then watch the calls pile up on the stack and come back down, and learn where the stack runs out.",
  minutes: 60,
  teaches: [
    { id: "py.recursion", title: "Recursion: a base case, and a call on a smaller case" },
    { id: "py.call-stack", title: "The call stack: each call waits for the one it made, and RecursionError" },
  ],
  requires: ["py.return", "py.early-return", "py.composition", "py.default-args"],
  revisits: [
    "py.scope",
    "py.keyword-args",
    "py.while",
    "py.loop-counting",
    "num.gcd",
    "num.division-algorithm",
    "num.binary",
  ],
  links: [
    {
      type: "applies",
      from: "num.gcd",
      to: "py.recursion",
      note: "Euclid's algorithm is recursive at heart: the greatest common divisor of a and b is that of b and the remainder of a by b, down to a and 0, so a recursive function writes it in three lines.",
    },
  ],
  tries: [
    {
      id: "rc-try-gcd",
      fileName: "euclid.py",
      code: "def gcd(a, b):\n    if b == 0:\n        return a\n    return gcd(b, a % b)\n\n\nprint(gcd(1071, 462))\n",
    },
  ],
});
